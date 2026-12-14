import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
if (process.argv.includes('--build')) await import('./build.mjs');
createServer(async (req,res)=>{
  const file = req.url==='/' ? '/preview/index.html' : req.url.split('?')[0];
  if (!/^\/(preview\/index\.html|assets\/generated\/[\w-]+\.svg)$/.test(file)) return res.writeHead(404).end();
  try {
    const bytes = await readFile('.'+file);
    res.writeHead(200,{'Content-Type':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8'}).end(bytes);
  } catch { res.writeHead(404).end(); }
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'));
