import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { expenseKeys } from '../src/finance.js';
import { contained, loadDossier, readJson, sourcePhoto, validateDossier } from '../src/storage.js';

export const project = fileURLToPath(new URL('../',import.meta.url));
export const privateDir = join(project,'private');
const reviewDir = join(privateDir,'review');
const approvalDir = join(project,'publication');
const widths = [['small',480],['large',1600]];
const assetPattern = /^photo-\d+$/;
const json = value => JSON.stringify(value,null,2) + '\n';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const fields = (item,keys) => Object.fromEntries(keys.filter(key => Object.hasOwn(item,key)).map(key => [key,item[key]]));
const object = (item,keys) => item == null ? null : fields(item,keys);
const entries = (items,transform) => items == null ? null : items.map(transform);
const series = items => entries(items,item => fields(item,['period','amount']));
const photo = item => object(item,['id','alt','asset','smallWidth','largeWidth','largeHeight']);

function evidence(items) {
  return items == null ? null : Object.fromEntries(Object.entries(items).map(([field,item]) =>
    [field,fields(item,['status','date','source'])]));
}

export function projectDossier(data) {
  const b = data.borrower;
  const s = data.settings;
  return {
    ...fields(data,['schemaVersion','updatedAt','outlook']),
    borrower:{
      ...fields(b,['name','introduction','experience','shortLetExperience','incomeStability','monthlyHouseholdExpenses','otherMonthlyDebt']),
      portrait:photo(b.portrait),
      employment:object(b.employment,['employer','role','contract','since','currency','monthlyNet','annualNet',
        'additionalMonthlyNet','additionalAnnualNet']),
      timeline:entries(b.timeline,item => fields(item,['date','title','description'])),
      evidence:evidence(b.evidence)
    },
    settings:{
      ...fields(s,['currency','rentalIncomeWeight','actualMonth','actualYear','forecastYear']),
      fx:object(s.fx,['eurPerChf','date','source'])
    },
    properties:entries(data.properties,p => ({
      ...fields(p,['id','name','location','type','currency','area','rooms','acquiredAt','description','features']),
      photos:entries(p.photos,photo),
      investment:object(p.investment,['price','notary','agency','works','furniture','equity']),
      valuation:object(p.valuation,['current','date','source']),
      loans:entries(p.loans,l => ({
        ...fields(l,['id','bank','reportedAmount','reportedMonthlyPayment','principal','rate','initialMonths',
          'remainingMonths','remainingPrincipal','monthlyPrincipalInterest','monthlyInsurance','endsAt']),
        balanceHistory:series(l.balanceHistory)
      })),
      rental:p.rental == null ? null : {
        ...fields(p.rental,['mode','type','occupancy','reportedMonthlyGross','actualMonthlyGross','actualAnnualGross',
          'forecastAnnualGross','monthlyDebtService','annualDebtService']),
        monthlyExpenses:object(p.rental.monthlyExpenses,expenseKeys),
        annualExpenses:object(p.rental.annualExpenses,expenseKeys),
        monthlyHistory:series(p.rental.monthlyHistory),
        annualHistory:series(p.rental.annualHistory)
      },
      evidence:evidence(p.evidence)
    })),
    documents:entries(data.documents,d => ({
      category:d.category,propertyId:d.propertyId ?? null,onRequest:d.onRequest === true
    })),
    review:object(data.review,['strengths','outlook','risks'])
  };
}

function photoList(data) {
  return [data.borrower.portrait,...(data.properties ?? []).flatMap(p => p.photos ?? [])].filter(Boolean);
}

function publicPhotos(data) {
  const items = photoList(data);
  const number = value => Number.isInteger(value) && value > 0;
  if (new Set(items.map(item => item.asset)).size !== items.length || items.some(item =>
    typeof item.asset !== 'string' || !assetPattern.test(item.asset) || !number(item.smallWidth) ||
    !number(item.largeWidth) || !number(item.largeHeight) || item.smallWidth > item.largeWidth)) {
    throw new Error('Références des photos publiables invalides.');
  }
  return items.flatMap(item => widths.map(([suffix]) => 'media/' + item.asset + '-' + suffix + '.webp'));
}

async function resetOutput(root,destination) {
  const target = resolve(destination);
  const base = await realpath(root);
  if (!contained(base,target)) throw new Error('Dossier généré hors du répertoire prévu.');
  try {
    if (await realpath(target) !== target) throw new Error('Lien de répertoire généré refusé.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await rm(target,{ recursive:true, force:true });
  await mkdir(join(target,'media'),{ recursive:true });
}

export async function prepare(source,destination,root = project) {
  const data = await loadDossier(source);
  const originals = photoList(data);
  const imagePaths = await Promise.all(originals.map(async image => {
    const file = await sourcePhoto(source,image.file);
    if (!file) throw new Error('Photographie référencée absente ou non prise en charge.');
    return file.path;
  }));
  await resetOutput(root,destination);
  for (const [index,image] of originals.entries()) {
    const asset = 'photo-' + (index + 1);
    const original = sharp(await readFile(imagePaths[index])).autoOrient();
    const [small,large] = await Promise.all(widths.map(([suffix,width]) => original.clone()
      .resize({ width,withoutEnlargement:true }).webp({ quality:84 })
      .toFile(join(destination,'media',asset + '-' + suffix + '.webp'))));
    Object.assign(image,{ asset,smallWidth:small.width,largeWidth:large.width,largeHeight:large.height });
  }
  const normalized = projectDossier(data);
  await writeFile(join(destination,'dossier.json'),json(normalized));
  return normalized;
}

async function reviewed(dir) {
  const root = await realpath(dir);
  const dossierPath = join(root,'dossier.json');
  if (await realpath(dossierPath) !== dossierPath) throw new Error('Lien de fichier JSON refusé.');
  const data = await readJson(dossierPath);
  if (!isDeepStrictEqual(data,projectDossier(data))) throw new Error('La copie contient des champs hors du modèle publiable.');
  const images = publicPhotos(data);
  const input = structuredClone(data);
  for (const item of photoList(input)) item.file = item.asset + '.webp';
  input.documents = entries(input.documents,(doc) => ({...doc,title:'Justificatif',id:'justificatif'}));
  input.documents?.forEach((doc,index) => { doc.id += '-' + (index + 1); });
  if (validateDossier(input).length) throw new Error('Données publiables invalides. Vérifiez le modèle.');
  for (const path of images) {
    const target = await realpath(join(dir,path));
    if (target !== join(root,path)) throw new Error('Lien de fichier média refusé.');
    const metadata = await sharp(await readFile(target)).metadata();
    if (metadata.format !== 'webp' || metadata.exif || metadata.xmp || metadata.iptc || metadata.icc ||
        metadata.width > 1600 || (metadata.pages ?? 1) !== 1) throw new Error('Photo publiable invalide.');
  }
  return { data,images };
}

async function manifest(dir,files) {
  return Object.fromEntries(await Promise.all(files.map(async file =>
    [file,hash(await readFile(join(dir,file)))])));
}

export async function approve(candidate,publication,root = project) {
  const { data,images } = await reviewed(candidate);
  await resetOutput(root,publication);
  await writeFile(join(publication,'dossier.json'),json(data));
  for (const path of images) await copyFile(join(candidate,path),join(publication,path));
  const files = await manifest(publication,['dossier.json',...images]);
  await writeFile(join(publication,'approval.json'),json({ version:1,files }));
}

const assets = [
  ['public/index.html','index.html'],['public/404.html','404.html'],['public/site.css','assets/site.css'],
  ['public/robots.txt','robots.txt'],['CNAME','CNAME'],['src/site.js','assets/site.js'],
  ['src/finance.js','assets/finance.js'],['src/model.js','assets/model.js'],
  ['src/views/ui.js','assets/views/ui.js'],['src/views/dossier.js','assets/views/dossier.js']
];

export async function buildSite(source,destination,{ release = false,root = project } = {}) {
  const approval = release ? await readJson(join(source,'approval.json')) : null;
  const { data,images } = await reviewed(source);
  if (release && (approval?.version !== 1 || !isDeepStrictEqual(approval.files,
    await manifest(source,['dossier.json',...images])))) {
    throw new Error('La copie publique a changé depuis sa validation.');
  }
  await resetOutput(root,destination);
  for (const dir of ['assets/views','data']) await mkdir(join(destination,dir),{ recursive:true });
  for (const [from,to] of assets) await copyFile(join(project,from),join(destination,to));
  for (const path of images) await copyFile(join(source,path),join(destination,path));
  await writeFile(join(destination,'data','dossier.json'),json(data));
  await writeFile(join(destination,'.nojekyll'),'');
}

async function main() {
  const [action,flag] = process.argv.slice(2);
  if (action === 'review') {
    await prepare(privateDir,reviewDir);
    console.log('Copie de revue créée dans private/review. Vérifiez le JSON et les photos.');
  } else if (action === 'approve' && flag === '--confirm-public') {
    await approve(reviewDir,approvalDir);
    console.log('Copie validée dans publication. Vérifiez les fichiers avant le commit.');
  } else if (action === 'release') {
    await buildSite(approvalDir,join(project,'dist'),{ release:true });
    console.log('Site statique prêt dans dist.');
  } else {
    throw new Error('Utilisation : build.js review | approve --confirm-public | release');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error.code === 'ENOENT' ? 'Copie requise absente. Consultez le guide de publication.' : error.message);
    process.exitCode = 1;
  });
}


