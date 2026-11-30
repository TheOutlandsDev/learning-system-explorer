const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../dist/model.js');
const data=M.validate(structuredClone(require('../dist/fixture-data.js')));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('2D is always the fresh view default; cameras and saved views are independent',()=>{
  const a=M.createViewState(),b=M.createViewState();
  assert.equal(a.mode,'2d');assert.deepEqual(a.views,{'2d':null,'3d':null});
  a.camera.yaw=1;a.views['2d']={x:1,y:2,k:1};
  assert.notEqual(b.camera.yaw,1);assert.equal(b.views['2d'],null);
  assert.throws(()=>M.createViewState('live'),/mode/);
});
test('2D projection path preserves exact coordinates, order and object identity',()=>{
  const nodes=data.datasets[0].nodes.map(n=>({...n,x:n.x-70,y:n.y+25}));
  assert.equal(M.nodesForView(nodes,'2d',null),nodes);
  assert.deepEqual(M.nodesForView(nodes,'2d',null).map(n=>[n.id,n.x,n.y]),nodes.map(n=>[n.id,n.x,n.y]));
});
test('orthographic zero-angle projection has known centered coordinates and type depth',()=>{
  const nodes=[{id:'a',type:'application',x:100,y:100},{id:'b',type:'model',x:300,y:500}];
  const p=M.project3D(nodes,{yaw:0,pitch:0});
  assert.deepEqual(p.map(n=>[n.id,n.x,n.y,n.depth]),[['a',540,170,-180],['b',740,570,260]]);
});
test('quarter-turn yaw projects depth onto x and sorts far-to-near',()=>{
  const p=M.project3D([{id:'a',type:'application',x:100,y:100},{id:'b',type:'model',x:300,y:500}],{yaw:Math.PI/2,pitch:0});
  assert.deepEqual(p.map(n=>n.id),['b','a']);
  close(p[0].x,900);close(p[0].y,570);close(p[0].depth,-100);
  close(p[1].x,460);close(p[1].depth,100);
});
test('pitch changes vertical projection without changing identity or evidence',()=>{
  const n=data.datasets[0].nodes;
  const p=M.project3D(n,{yaw:0,pitch:.5});
  const original=n.find(x=>x.id===p[0].id);
  assert.equal(p[0].evidence,original.evidence);assert.equal(p[0].references,original.references);
  assert.equal(p[0].state,original.state);assert.equal(p[0].type,original.type);
  assert.notDeepEqual(p.map(x=>[x.id,x.y]),M.project3D(n,{yaw:0,pitch:0}).map(x=>[x.id,x.y]));
});
test('projection never mutates frozen fixture/catalog data and produces finite geometry',()=>{
  const before=JSON.stringify(data);
  for(const d of data.datasets)for(const camera of [{yaw:0,pitch:0},{yaw:3,pitch:1},{yaw:-2,pitch:-1}]){
    const result=M.nodesForView(d.nodes,'3d',camera);
    assert.equal(result.length,d.nodes.length);
    assert.ok(result.every(n=>[n.x,n.y,n.depth].every(Number.isFinite)));
    assert.ok(result.every((n,i)=>i===0||n.depth>=result[i-1].depth));
    const fit=M.fit(result);assert.ok([fit.x,fit.y,fit.k].every(Number.isFinite));
  }
  assert.equal(JSON.stringify(data),before);
});
test('empty scenes, bad cameras and unsupported nodes have defined behavior',()=>{
  assert.deepEqual(M.project3D([],{yaw:0,pitch:0}),[]);
  for(const camera of [null,{yaw:NaN,pitch:0},{yaw:0,pitch:Infinity}])assert.throws(()=>M.project3D([],camera),/camera/);
  assert.throws(()=>M.project3D([{id:'a',type:'shell',x:1,y:1}],{yaw:0,pitch:0}),/node/);
  assert.throws(()=>M.project3D([{id:'a',type:'model',x:NaN,y:1}],{yaw:0,pitch:0}),/node/);
  assert.throws(()=>M.nodesForView([],'live',null),/mode/);
});
test('orbit wraps yaw, clamps tilt and rejects non-finite deltas',()=>{
  const c=M.orbitCamera({yaw:0,pitch:0},20*Math.PI,100);
  close(c.yaw,0);close(c.pitch,Math.PI/3);
  close(M.orbitCamera(c,0,-100).pitch,-Math.PI/3);
  assert.throws(()=>M.orbitCamera(c,Infinity,0),/camera/);
  assert.throws(()=>M.orbitCamera(c,0,NaN),/camera/);
});
test('view switching saves each viewport without mutating the prior state',()=>{
  const a=M.createViewState(),before=structuredClone(a),flat={x:70,y:22,k:.8};
  const b=M.changeViewMode(a,'3d',flat);
  assert.deepEqual(a,before);assert.equal(b.mode,'3d');assert.deepEqual(b.views['2d'],flat);
  flat.x=99;assert.equal(b.views['2d'].x,70);
  const spatial={x:-10,y:30,k:1.4},c=M.changeViewMode(b,'2d',spatial);
  assert.deepEqual(c.views['2d'],{x:70,y:22,k:.8});assert.deepEqual(c.views['3d'],spatial);
  assert.deepEqual(c.camera,a.camera);
  assert.throws(()=>M.changeViewMode(c,'bad',spatial),/mode/);
  assert.throws(()=>M.changeViewMode(c,'3d',{x:0,y:0,k:0}),/viewport/);
});
test('filters keep the same IDs, edge types and evidence in both view modes',()=>{
  for(const d of data.datasets){
    const filtered=M.filter(d,'','all','unknown','data-flow');
    const allowed=new Set(filtered.nodes.map(n=>n.id));
    for(const mode of ['2d','3d']){
      const shown=M.nodesForView(d.nodes,mode,M.createViewState().camera).filter(n=>allowed.has(n.id));
      assert.deepEqual(shown.map(n=>n.id).sort(),[...allowed].sort());
      assert.ok(shown.every(n=>n.state==='unknown'&&n.evidence.asOf===d.nodes.find(source=>source.id===n.id).evidence.asOf));
      assert.ok(filtered.edges.every(e=>allowed.has(e.from)&&allowed.has(e.to)&&e.type==='data-flow'));
    }
  }
});
