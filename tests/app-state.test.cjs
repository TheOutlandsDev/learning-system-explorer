const test=require('node:test');
const assert=require('node:assert/strict');
const {boot:bootRaw}=require('./helpers/dom.cjs');
function boot(options={}) { const app=bootRaw({initialDataset:'learning',...options}); app.change('view-mode','2d'); app.change('connection-scope','all'); if(app.node('spring-app')) app.node('spring-app').fire('keydown',{key:'Enter'}); return app; }
const pos=n=>n.getAttribute('transform').match(/translate\(([^ ]+) ([^)]+)\)/).slice(1).map(Number);
const scale=app=>Number(app.$('viewport').getAttribute('transform').match(/scale\(([^)]+)\)/)[1]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('offline event adapter: default 2D scene and dated detail semantics are retained',()=>{
  const app=boot();
  assert.equal(app.$('view-mode').value,'2d');assert.equal(app.$('camera-controls').hidden,true);
  assert.equal(app.$('nodes').children.length,8);assert.equal(app.$('edges').children.length,8);
  assert.deepEqual(pos(app.node('spring-app')),[510,140]);
  assert.match(app.$('details-content').textContent,/Spring application/);
  assert.match(app.$('details-content').textContent,/2026-10-20/);
  assert.match(app.$('origin-label').textContent,/NO LIVE CONNECTIONS/);
});
test('offline event adapter: 2D node dragging, edge updates, background pan and zoom regressions',()=>{
  const app=boot(),k=scale(app),edge=app.$('edges').children[0].children[0].getAttribute('d');
  app.drag(app.node('react-ui'),60,30);
  const moved=pos(app.node('react-ui'));near(moved[0],170+60/k);near(moved[1],140+30/k);
  assert.notEqual(app.$('edges').children[0].children[0].getAttribute('d'),edge);
  const before=app.$('viewport').getAttribute('transform');app.drag(app.$('graph'),25,40);
  assert.notEqual(app.$('viewport').getAttribute('transform'),before);
  app.click('zoom-in');near(scale(app),Math.min(2.5,k*1.2));
  app.click('reset-layout');assert.deepEqual(pos(app.node('react-ui')),[170,140]);
});
test('offline event adapter: switching 3D and back preserves selection, filters, dragged 2D layout and viewport',()=>{
  const app=boot();app.drag(app.node('java-rules'),45,-20);app.click('zoom-in');
  app.change('search','Java');
  app.$('component-list').children.find(n=>n.dataset.nodeId==='java-rules').fire('click');
  const ids=app.ids(),flat=pos(app.node('java-rules')),viewport=app.$('viewport').getAttribute('transform'),details=app.$('details-content').textContent;
  app.change('view-mode','3d');assert.equal(app.$('camera-controls').hidden,false);
  assert.equal(app.$('reset-layout').textContent,'Home view');
  assert.deepEqual(app.ids(),ids);assert.notDeepEqual(pos(app.node('java-rules')),flat);
  assert.equal(app.$('details-content').textContent,details);
  app.click('rotate-right');app.click('zoom-out');app.change('view-mode','2d');
  assert.equal(app.$('reset-layout').textContent,'Reset layout');
  assert.deepEqual(pos(app.node('java-rules')),flat);assert.equal(app.$('viewport').getAttribute('transform'),viewport);
  assert.equal(app.$('search').value,'Java');assert.deepEqual(app.ids(),ids);
  assert.equal(app.$('details-content').textContent,details);
});
test('offline event adapter: 3D orbit and Shift-pan are separate; selecting/dragging a 3D node cannot alter 2D positions',()=>{
  const app=boot(),flat=pos(app.node('go-worker'));
  app.change('view-mode','3d');const angle=app.$('camera-position').textContent,projected=pos(app.node('go-worker'));
  app.drag(app.$('graph'),100,40);assert.notEqual(app.$('camera-position').textContent,angle);
  assert.notDeepEqual(pos(app.node('go-worker')),projected);
  const orbit=app.$('camera-position').textContent,view=app.$('viewport').getAttribute('transform');
  app.drag(app.$('graph'),30,20,{shiftKey:true});assert.equal(app.$('camera-position').textContent,orbit);
  assert.notEqual(app.$('viewport').getAttribute('transform'),view);
  app.drag(app.node('go-worker'),150,70);assert.match(app.$('details-content').textContent,/Go summary worker/);
  app.change('view-mode','2d');assert.deepEqual(pos(app.node('go-worker')),flat);
});
test('offline event adapter: filters and empty Fit work identically in 2D/3D without inferred observations',()=>{
  const app=boot();
  for(const mode of ['2d','3d']){
    app.change('view-mode',mode);app.click('clear-filters');app.change('type','database');
    assert.deepEqual(app.ids(),['sql-store']);assert.equal(app.$('edges').children.length,0);
    app.change('state','observed');assert.equal(app.$('nodes').children.length,0);assert.equal(app.$('empty-state').hidden,false);
    app.click('fit');assert.doesNotMatch(app.$('viewport').getAttribute('transform'),/NaN|Infinity/);
  }
});
test('offline event adapter: catalog selection preserves unknown status and dated evidence in 3D',()=>{
  const app=boot();app.change('view-mode','3d');app.change('dataset','devops');
  assert.equal(app.$('view-mode').value,'3d');assert.equal(app.$('nodes').children.length,16);
  app.node('ollama').fire('keydown',{key:'Enter'});
  assert.match(app.$('details-content').textContent,/Unknown \/ unverified/);
  assert.match(app.$('details-content').textContent,/catalog-snapshot/);
  assert.match(app.$('origin-label').textContent,/LIVE HEALTH UNKNOWN/);
  assert.equal(app.document.activeElement.dataset.nodeId,'ollama');
});
test('offline event adapter: resetting the 3D camera preserves the edited 2D layout',()=>{
  const app=boot();app.drag(app.node('react-ui'),30,10);const flat=pos(app.node('react-ui'));
  app.change('view-mode','3d');const home=app.$('camera-position').textContent;
  app.click('rotate-left');app.click('tilt-down');assert.notEqual(app.$('camera-position').textContent,home);
  app.click('reset-camera');assert.equal(app.$('camera-position').textContent,home);
  app.change('view-mode','2d');assert.deepEqual(pos(app.node('react-ui')),flat);
});
test('offline event adapter: 3D renders every connection label in a separate box and includes them in Fit',()=>{
  const app=boot();app.change('view-mode','3d');app.change('dataset','devops');
  const before=app.$('viewport').getAttribute('transform');
  for(const edge of app.$('edges').children){
    const label=edge.children.find(n=>n.getAttribute('data-edge-label-id'));
    assert.ok(label);assert.equal(label.tagName,'rect');
    const text=edge.children.find(n=>n.tagName==='text');
    assert.equal(Number(text.getAttribute('textLength')),Number(label.getAttribute('width'))-20);
    assert.equal(text.getAttribute('lengthAdjust'),'spacingAndGlyphs');
    assert.ok(edge.children.some(n=>n.tagName==='line'));
  }
  const positions=app.$('nodes').children.map(n=>n.getAttribute('transform'));
  app.node('ollama').fire('keydown',{key:'Enter'});
  assert.deepEqual(app.$('nodes').children.map(n=>n.getAttribute('transform')),positions);
  assert.equal(app.$('viewport').getAttribute('transform'),before);
  app.click('rotate-right');app.click('fit');
  assert.doesNotMatch(app.$('viewport').getAttribute('transform'),/NaN|Infinity/);
  app.change('view-mode','2d');
  assert.ok(app.$('edges').children.every(g=>g.children.some(n=>n.getAttribute('data-edge-label-id'))));
});
// Mixed-schema publication is prevented by the installer maintenance gate and worker drain.
