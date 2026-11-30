const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../dist/model.js');
const data=M.validate(structuredClone(require('../dist/fixture-data.js')));
const boxes=nodes=>nodes.map(n=>({...n,width:260,height:96}));
const overlap=(a,b,gap=0)=>Math.abs(a.x-b.x)<(a.width+b.width)/2+gap-1e-6 && Math.abs(a.y-b.y)<(a.height+b.height)/2+gap-1e-6;
function checkScene(dataset,camera){
  const nodes=M.nodesForView(dataset.nodes,'3d',camera),cards=boxes(nodes);
  const labels=M.overviewLabels(dataset.edges,nodes),all=[...cards,...labels];
  for(let i=0;i<all.length;i++)for(let j=0;j<i;j++)
    assert.ok(!overlap(all[i],all[j],12),`${dataset.id}: ${all[i].id} overlaps ${all[j].id}; ${JSON.stringify(camera)}`);
  const view=M.fitOverview(nodes,labels);
  for(const b of all){
    assert.ok((b.x-b.width/2)*view.k+view.x>=44.99);
    assert.ok((b.x+b.width/2)*view.k+view.x<=1235.01);
    assert.ok((b.y-b.height/2)*view.k+view.y>=44.99);
    assert.ok((b.y+b.height/2)*view.k+view.y<=695.01);
  }
  return {nodes,labels,view};
}
test('all three datasets have clear cards and labels over 375 camera scenes',()=>{
  for(const d of data.datasets.slice(0,3))for(let yaw=-180;yaw<=180;yaw+=15)for(const pitch of [-60,-30,0,30,60])
    checkScene(d,{yaw:yaw*Math.PI/180,pitch:pitch*Math.PI/180});
});
test('home layout is deterministic and independent of input order without losing evidence or depth',()=>{
  for(const d of data.datasets.slice(0,3)){
    const before=JSON.stringify(d),camera=M.createViewState().camera,a=checkScene(d,camera);
    const b=M.nodesForView(d.nodes.slice().reverse(),'3d',camera);
    assert.deepEqual(a.nodes,b);
    assert.deepEqual(a.labels,M.overviewLabels(d.edges.slice().reverse(),b));
    for(const n of a.nodes){const original=d.nodes.find(x=>x.id===n.id);assert.equal(n.evidence,original.evidence);assert.equal(n.references,original.references);}
    assert.ok(a.nodes.every((n,i)=>i===0||n.depth>=a.nodes[i-1].depth));
    assert.equal(JSON.stringify(d),before);
  }
});
test('forty coincident nodes separate, while 2D keeps exact identity and coordinates',()=>{
  const nodes=Array.from({length:40},(_,i)=>({id:'node-'+String(i).padStart(2,'0'),type:'application',x:500,y:500}));
  const result=boxes(M.nodesForView(nodes,'3d',{yaw:Math.PI/2,pitch:0}));
  for(let i=0;i<result.length;i++)for(let j=0;j<i;j++)assert.ok(!overlap(result[i],result[j],24));
  assert.equal(M.nodesForView(nodes,'2d',null),nodes);
  assert.deepEqual(M.fitOverview([],[]),{x:0,y:0,k:1});
});
test('both 2D maps keep captions clear of cards and each other, including after a node drag',()=>{
  const {boot}=require('./helpers/dom.cjs');
  const scene=app=>{
    const cards=app.$('nodes').children.map(g=>{
      const [x,y]=g.getAttribute('transform').match(/translate\(([^ ]+) ([^)]+)\)/).slice(1).map(Number);
      return {id:g.dataset.nodeId,x,y,width:260,height:96};
    });
    const labels=app.$('edges').children.map(g=>{
      const r=g.children.find(n=>n.getAttribute('data-edge-label-id'));
      assert.ok(r,'2D caption must reserve a box');
      const width=Number(r.getAttribute('width')),height=Number(r.getAttribute('height'));
      return {id:r.getAttribute('data-edge-label-id'),x:Number(r.getAttribute('x'))+width/2,y:Number(r.getAttribute('y'))+height/2,width,height};
    });
    for(let i=0;i<labels.length;i++)for(const other of [...cards,...labels.slice(0,i)])
      assert.ok(!overlap(labels[i],other,12),`${labels[i].id} overlaps ${other.id}`);
    app.click('fit');
    const [x,y,k]=app.$('viewport').getAttribute('transform').match(/translate\(([^ ]+) ([^)]+)\) scale\(([^)]+)\)/).slice(1).map(Number);
    for(const b of [...cards,...labels]){
      assert.ok((b.x-b.width/2)*k+x>=44.99);assert.ok((b.x+b.width/2)*k+x<=1235.01);
      assert.ok((b.y-b.height/2)*k+y>=44.99);assert.ok((b.y+b.height/2)*k+y<=695.01);
    }
    return labels;
  };
  for(const d of data.datasets.slice(0,3)){
    const app=boot();app.change('dataset',d.id);app.change('view-mode','2d');app.change('connection-scope','all');
    const before=scene(app);app.drag(app.node(d.nodes[0].id),160,100);
    assert.notDeepEqual(scene(app),before,'captions follow moved endpoints');
  }
});
