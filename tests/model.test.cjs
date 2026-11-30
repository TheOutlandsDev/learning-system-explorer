const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const M=require('../dist/model.js');
const original=require('../dist/fixture-data.js');
const copy=()=>JSON.parse(JSON.stringify(original));

test('fixed datasets validate and freeze without any external lookup',()=>{
  const data=M.validate(copy());
  assert.equal(data.datasets[0].nodes.length,8);
  assert.equal(data.datasets[1].nodes.length,16);
  assert.ok(Object.isFrozen(data.datasets[0].nodes[0].evidence));
  assert.equal(data.datasets[0].origin,'fixture');
});
test('schema rejects extra fields including raw file content',()=>{
  for(const mutate of [d=>d.files=[],d=>d.datasets[0].nodes[0].contents='raw',d=>d.datasets[0].nodes[0].evidence.health='healthy']){
    const d=copy();mutate(d);assert.throws(()=>M.validate(d),/fields/);
  }
});
test('references reject traversal, absolute paths, URLs, hidden and private names',()=>{
  for(const unsafe of ['/etc/passwd','examples/../file.txt','examples/.env','examples/secrets.txt','examples/personal.txt','examples/credentials.json','https://example.com','examples/a%2fb','examples/a\\b','examples//file.txt']){
    const d=copy();d.datasets[0].nodes[0].references[0].path=unsafe;assert.throws(()=>M.validate(d));
  }
});
test('references must match their declared role',()=>{
  const d=copy();d.datasets[0].nodes[0].references[0].path='catalog/PROJECT-INDEX.md';assert.throws(()=>M.validate(d),/kind mismatch/);
});
test('reject invalid types, states, dates, origins and fixture observation claims',()=>{
  for(const [field,value] of [['type','shell'],['state','healthy']]){
    const d=copy();d.datasets[0].nodes[0][field]=value;assert.throws(()=>M.validate(d));
  }
  for(const date of ['now','2026-02-30','2026-10-20T15:00:00Z']){const d=copy();d.datasets[0].nodes[0].evidence.asOf=date;assert.throws(()=>M.validate(d));}
  const d=copy();d.datasets[0].nodes[0].state='observed';assert.throws(()=>M.validate(d),/cannot assert/);
  const e=copy();e.datasets[0].nodes[0].evidence.basis='catalog-snapshot';assert.throws(()=>M.validate(e),/Origin mismatch/);
});
test('reject duplicate nodes and dangling/duplicate edges',()=>{
  for(const mutate of [d=>d.datasets[0].nodes[1].id=d.datasets[0].nodes[0].id,d=>d.datasets[0].edges[0].to='missing',d=>d.datasets[0].edges[1].id=d.datasets[0].edges[0].id]){
    const d=copy();mutate(d);assert.throws(()=>M.validate(d));
  }
});
test('all component kinds and evidence states are represented',()=>{
  const nodes=original.datasets.flatMap(d=>d.nodes);
  assert.deepEqual([...new Set(nodes.map(n=>n.type))].sort(),M.TYPES.slice().sort());
  assert.deepEqual([...new Set(nodes.map(n=>n.state))].sort(),M.STATES.slice().sort());
});
test('search matches technologies and only returns edges within visible nodes',()=>{
  const result=M.filter(original.datasets[0],'JAVA');
  assert.equal(result.nodes.length,3); // Literal substring search also matches JavaScript in the UI role.
  assert.deepEqual(result.edges.map(e=>e.id),['ui-spring','spring-java']);
  assert.equal(M.filter(original.datasets[0],'examples/sql').nodes.length,1);
});
test('component, evidence and connection filters compose',()=>{
  assert.equal(M.filter(original.datasets[0],'','database').nodes.length,1);
  assert.equal(M.filter(original.datasets[0],'','all','observed').nodes.length,0);
  const result=M.filter(original.datasets[0],'','all','all','dependency');
  assert.equal(result.edges.length,1);
  assert.ok(result.edges.every(e=>e.type==='dependency'));
});
test('empty and literal hostile-looking searches are harmless',()=>{
  assert.deepEqual(M.filter(original.datasets[0],'<script>'),{nodes:[],edges:[]});
  assert.equal(M.filter(original.datasets[0],'   ').nodes.length,8);
});
test('zoom keeps the cursor anchor and enforces bounds',()=>{
  const view={x:30,y:20,k:1},point={x:200,y:100};
  const next=M.zoomAt(view,1.2,point);
  assert.equal((point.x-view.x)/view.k,(point.x-next.x)/next.k);
  assert.equal(M.zoomAt(view,100,point).k,2.5);
  assert.equal(M.zoomAt(view,.001,point).k,.35);
});
test('fit handles empty data and fits the catalog within the viewport',()=>{
  assert.deepEqual(M.fit([]),{x:0,y:0,k:1});
  const fit=M.fit(original.datasets[1].nodes);
  for(const n of original.datasets[1].nodes){assert.ok(n.x*fit.k+fit.x>=0 && n.x*fit.k+fit.x<=1280);assert.ok(n.y*fit.k+fit.y>=0 && n.y*fit.k+fit.y<=740);}
});
test('viewer has a restrictive CSP, local classic assets, and no host/network content APIs',()=>{
  const dist=path.join(__dirname,'../dist');
  const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
  assert.match(html,/connect-src 'self'/);
  assert.doesNotMatch(html,/<(?:iframe|form)|type="file"|https?:\/\//);
  assert.match(html,/src="fixture-data.js"/);
  const app=fs.readFileSync(path.join(dist,'app.js'),'utf8');
  assert.doesNotMatch(app,/\b(XMLHttpRequest|WebSocket|EventSource|eval|showOpenFilePicker|localStorage|indexedDB)\s*[.(]|innerHTML|node:fs|require\(/);
  assert.match(app,/textContent/);
});
