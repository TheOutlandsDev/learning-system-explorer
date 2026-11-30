// Pure HTTP-handler tests. No socket: loopback bind was denied in this session.
const test=require('node:test');
const assert=require('node:assert/strict');

async function request(url,method='GET',host='127.0.0.1:45678') {
  const {serveViewer}=await import('../scripts/preview.mjs');
  const response={headers:{},socket:{localPort:45678},status:200,body:undefined,
    setHeader(name,value){this.headers[name.toLowerCase()]=value;},
    writeHead(status,headers={}){this.status=status;Object.entries(headers).forEach(([k,v])=>this.setHeader(k,v));},
    end(body){this.body=body;}
  };
  await serveViewer({url,method,headers:{host}},response);
  return response;
}
test('fixed preview handler serves only the explicit viewer assets',async()=>{
  const page=await request('/');assert.equal(page.status,200);assert.match(page.body.toString(),/System Atlas/);
  assert.match(page.headers['content-security-policy'],/connect-src 'none'/);
  assert.equal(page.headers['x-content-type-options'],'nosniff');
  for(const path of ['/index.html','/styles.css','/model.js','/fixture-data.js','/app.js'])assert.equal((await request(path)).status,200);
});
test('preview handler refuses traversal, raw source, documents, secrets and path parameters',async()=>{
  for(const path of ['/package.json','/examples/java/OrderSummary.java','/documents/00-START-HERE.md','/.env','/../etc/passwd','/%2e%2e/etc/passwd','/index.html?path=/etc/passwd'])assert.equal((await request(path)).status,404);
});
test('preview handler refuses writes and foreign Host; HEAD has no response body',async()=>{
  assert.equal((await request('/','POST')).status,405);
  assert.equal((await request('/','GET','example.invalid')).status,403);
  const head=await request('/','HEAD');assert.equal(head.status,200);assert.equal(head.body,undefined);
});
