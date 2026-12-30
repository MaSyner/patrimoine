import assert from 'node:assert/strict';
import { mkdir,mkdtemp,readFile,readdir,realpath,rm,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { after,before,test } from 'node:test';
import sharp from 'sharp';
import { approve,buildSite,prepare,projectDossier } from '../scripts/build.js';
import { consolidate } from '../src/finance.js';
import { renderPage } from '../src/site.js';
import { shell } from '../src/views/ui.js';
import { sampleDossier } from './fixtures/dossier.js';

let root,source,review,approved,output,projected;

before(async()=>{
  root = await mkdtemp(join(await realpath(tmpdir()),'patrimoine-static-'));
  source = join(root,'source');
  review = join(root,'review');
  approved = join(root,'approved');
  output = join(root,'dist');
  await mkdir(join(source,'photos'),{recursive:true});
  await mkdir(join(source,'documents'));
  const dossier = sampleDossier();
  dossier.borrower.employment.iban = 'MARQUEUR PRIVE';
  dossier.properties[0].photos[0].file = 'original.jpg';
  await writeFile(join(source,'dossier.json'),JSON.stringify(dossier));
  await writeFile(join(source,'documents','essai.pdf'),'%PDF-1.4\n% essai\n');
  await writeFile(join(source,'share-links.json'),'[]');
  const jpeg = join(source,'photos','original.jpg');
  await sharp({create:{width:900,height:500,channels:3,background:'#406065'}}).jpeg()
    .withExif({ IFD0:{ Copyright:'Marqueur EXIF fictif' } }).toFile(jpeg);
  assert.ok((await sharp(await readFile(jpeg)).metadata()).exif);
  projected = await prepare(source,review,root);
});

after(async()=>{
  if (root) await rm(root,{recursive:true,force:true});
});

test('la copie de revue conserve les calculs et exclut le contenu des justificatifs et champs privés',async()=>{
  const text = await readFile(join(review,'dossier.json'),'utf8');
  assert.doesNotMatch(text,/original\.jpg|essai\.pdf|MARQUEUR PRIVE|Document fictif|iban|share-links/);
  assert.equal(projected.properties[0].photos[0].asset,'photo-1');
  assert.equal(projected.documents[0].onRequest,true);
  assert.equal(consolidate(projected).reported.credit,45000);
  assert.equal(consolidate(projected).net,55000);
  assert.deepEqual(projectDossier(projected),projected);
});

test('la compilation prépare deux variantes WebP sans métadonnées et une galerie différée',async()=>{
  for (const [suffix,width] of [['small',480],['large',900]]) {
    const meta = await sharp(await readFile(join(review,'media','photo-1-' + suffix + '.webp'))).metadata();
    assert.equal(meta.width,width);
    assert.equal(meta.format,'webp');
    assert.equal(meta.exif,undefined);
    assert.equal(meta.xmp,undefined);
  }

  const [,page] = renderPage(projected,consolidate(projected),'/patrimoine/bien-test');
  assert.match(page,/\.\/media\/photo-1-large\.webp/);
  assert.match(page,/srcset="\.\/media\/photo-1-small\.webp 480w/);
  assert.match(page,/loading="lazy"/);
});

test('le déploiement exige une approbation et construit seulement les fichiers publics attendus',async()=>{
  await assert.rejects(buildSite(review,output,{release:true,root}),{code:'ENOENT'});
  await approve(review,approved,root);
  await buildSite(approved,output,{release:true,root});
  assert.deepEqual((await readdir(output)).sort(),['.nojekyll','404.html','CNAME','assets','data','index.html','media','robots.txt']);
  assert.deepEqual(await readdir(join(output,'data')),['dossier.json']);
  assert.match(await readFile(join(output,'index.html'),'utf8'),/content="noindex, nofollow"/);
  assert.match(await readFile(join(output,'404.html'),'utf8'),/content="noindex, nofollow"/);
  assert.equal((await readFile(join(output,'CNAME'),'utf8')).trim(),'patrimoine.syneria-studio.com');
  assert.deepEqual(JSON.parse(await readFile(join(output,'data','dossier.json'),'utf8')),projected);

  await writeFile(join(approved,'dossier.json'),JSON.stringify({...projected,updatedAt:'2026-08-01'}));
  await assert.rejects(buildSite(approved,output,{release:true,root}),/depuis sa validation/);
});

test('toutes les rubriques et l’impression A4 restent rendues sans routes serveur',async()=>{
  const c = consolidate(projected);
  for (const path of ['/','/profil','/patrimoine','/patrimoine/bien-test','/exploitation','/finances','/justificatifs','/synthese','/impression']) {
    const [,body] = renderPage(projected,c,path);
    assert.ok(body.length > 100,path);
    assert.doesNotMatch(body,/Page introuvable|essai\.pdf|\/media\/document\/|<form/);
  }
  const [,documents] = renderPage(projected,c,'/justificatifs');
  assert.match(documents,/Sur demande/);
  const [,print] = renderPage(projected,c,'/impression');
  assert.match(print,/data-print/);
  const html = shell({body:print,active:'/impression'});
  assert.match(html,/href="#\/patrimoine"/);
  assert.match(html,/href="#\/justificatifs"/);
  assert.match((await readFile(new URL('../public/site.css',import.meta.url),'utf8')),/@page\s*\{\s*size: A4/);
  const [missing] = renderPage(projected,c,'/fiche-inconnue');
  assert.equal(missing,'Page introuvable');
});

