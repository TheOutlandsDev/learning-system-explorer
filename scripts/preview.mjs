/** Optional temporary preview. Fixed assets, loopback only; never a filesystem browser. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const manifest = new Map([
  ['/', ['index.html','text/html; charset=utf-8']],
  ['/index.html', ['index.html','text/html; charset=utf-8']],
  ['/styles.css', ['styles.css','text/css; charset=utf-8']],
  ['/model.js', ['model.js','text/javascript; charset=utf-8']],
  ['/fixture-data.js', ['fixture-data.js','text/javascript; charset=utf-8']],
  ['/status.js', ['status.js','text/javascript; charset=utf-8']],
  ['/app.js', ['app.js','text/javascript; charset=utf-8']]
]);
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; img-src 'none'; font-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
export async function serveViewer(req,res) {
    res.setHeader('Content-Security-Policy',csp);
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','no-store');
    const port = res.socket.localPort;
    if(req.headers.host !== `127.0.0.1:${port}`) { res.writeHead(403);res.end('Loopback host required');return; }
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end('Read-only preview');return;}
    const asset=manifest.get(req.url);
    if(!asset){res.writeHead(404);res.end('Not an allowlisted viewer asset');return;}
    try {
      const content=await readFile(new URL(`../dist/${asset[0]}`,import.meta.url));
      res.writeHead(200,{'Content-Type':asset[1],'Content-Length':content.byteLength});
      res.end(req.method==='HEAD'?undefined:content);
    } catch {res.writeHead(500);res.end('Viewer asset unavailable');}
}
export function createPreviewServer() {
  return createServer(serveViewer);
}
if(process.argv[1] === fileURLToPath(import.meta.url)) {
  const server=createPreviewServer();
  server.on('error',error=>{console.error(`Preview failed: ${error.code || error.message}. Stop; do not try another access route after a permission denial.`);process.exitCode=1;});
  server.listen(0,'127.0.0.1',()=>console.log(`Temporary local preview: http://127.0.0.1:${server.address().port}/\nFixed viewer assets only. Stop with Ctrl+C; no persistent service is installed.`));
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
