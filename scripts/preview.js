import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname,join,resolve } from 'node:path';
import { buildSite,prepare,privateDir,project } from './build.js';
import { contained } from '../src/storage.js';

const types = {
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.txt':'text/plain; charset=utf-8'
};

async function main() {
  const mode = process.argv[2] ?? 'local';
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port de prévisualisation invalide.');
  let root = join(project,'dist');
  if (mode === 'local' || mode === 'review') {
    const source = join(privateDir,mode === 'review' ? 'review' : 'preview-input');
    if (mode === 'local') await prepare(privateDir,source);
    root = join(privateDir,'preview-site');
    await buildSite(source,root);
  } else if (mode !== 'release') {
    throw new Error('Mode de prévisualisation inconnu.');
  }

  const notFound = await readFile(join(root,'404.html'));
  const server = createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405,{ Allow:'GET, HEAD' }).end();
      return;
    }
    try {
      const url = new URL(req.url,'http://127.0.0.1');
      const filename = decodeURIComponent(url.pathname).replace(/^\/+/,'') || 'index.html';
      const target = resolve(root,filename);
      const type = types[extname(target)];
      if (!type || !contained(root,target)) throw new Error('Introuvable');
      const bytes = await readFile(target);
      res.writeHead(200,{ 'Content-Type':type }).end(req.method === 'HEAD' ? undefined : bytes);
    } catch {
      res.writeHead(404,{ 'Content-Type':types['.html'] }).end(req.method === 'HEAD' ? undefined : notFound);
    }
  });
  server.listen(port,'127.0.0.1',() => console.log('Prévisualisation locale sur http://127.0.0.1:' + port));
  server.on('error',() => {
    console.error('Port de prévisualisation indisponible.');
    process.exitCode = 1;
  });
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
