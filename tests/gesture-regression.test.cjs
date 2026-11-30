const test = require('node:test');
const assert = require('node:assert/strict');
const {boot:bootRaw}=require('./helpers/dom.cjs');
function boot(options={}) { const app=bootRaw({initialDataset:'learning',...options}); app.change('view-mode','2d'); app.change('connection-scope','all'); if(app.node('spring-app')) app.node('spring-app').fire('keydown',{key:'Enter'}); return app; }

const position = app => app.node('react-ui').getAttribute('transform');
function start(app, pointerId = 17, target = app.node('react-ui')) {
  app.$('graph').fire('pointerdown', {target, pointerId, clientX: 100, clientY: 100});
}
function move(app, pointerId = 17) {
  app.$('graph').fire('pointermove', {pointerId, clientX: 180, clientY: 140});
}
function finish(app, pointerId = 17, type = 'pointerup') {
  app.$('graph').fire(type, {pointerId});
}

for (const [label, change] of [
  ['filter hides the dragged node', app => app.change('type', 'database')],
  ['dataset changes', app => app.change('dataset', 'devops')],
]) {
  test(`active drag is cancelled when ${label}`, () => {
    const app = boot();
    start(app);
    assert.equal(app.$('graph').hasPointerCapture(17), true);
    change(app);
    assert.doesNotThrow(() => move(app));
    assert.equal(app.$('graph').hasPointerCapture(17), false);
    const before = app.$('viewport').getAttribute('transform');
    start(app, 23, app.$('graph'));
    move(app, 23);
    assert.notEqual(app.$('viewport').getAttribute('transform'), before);
    finish(app, 23);
    assert.equal(app.$('graph').hasPointerCapture(23), false);
  });
}

test('a filter change cancels dragging even when the node remains visible', () => {
  const app = boot();
  start(app);
  app.change('search', 'React');
  const before = position(app);
  move(app);
  assert.equal(position(app), before);
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});

for (const kind of ['node', 'pan', 'orbit']) {
  test(`movement from another pointer cannot update an active ${kind} gesture`, () => {
    const app = boot();
    if (kind === 'orbit') app.change('view-mode', '3d');
    const read = kind === 'node' ? () => position(app)
      : kind === 'pan' ? () => app.$('viewport').getAttribute('transform')
      : () => app.$('camera-position').textContent;
    start(app, 17, kind === 'node' ? app.node('react-ui') : app.$('graph'));
    const before = read();
    move(app, 23);
    assert.equal(read(), before);
    move(app, 17);
    assert.notEqual(read(), before);
    finish(app);
    assert.equal(app.$('graph').hasPointerCapture(17), false);
  });
}

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  test(`${type} from another pointer cannot end the owner's gesture`, () => {
    const app = boot();
    start(app);
    const before = position(app);
    finish(app, 23, type);
    assert.equal(app.$('graph').hasPointerCapture(17), true);
    move(app);
    assert.notEqual(position(app), before);
    finish(app);
    assert.equal(app.$('graph').hasPointerCapture(17), false);
  });
}

test('the owning pointer can cancel its gesture and release capture', () => {
  const app = boot();
  start(app);
  const before = position(app);
  finish(app, 17, 'pointercancel');
  move(app);
  assert.equal(position(app), before);
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});

test('losing the owning pointer capture ends the gesture', () => {
  const app = boot();
  start(app);
  const before = position(app);
  app.$('graph').releasePointerCapture(17);
  finish(app, 17, 'lostpointercapture');
  move(app);
  assert.equal(position(app), before);
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});

test('a removed drag target ends safely without a null dereference', () => {
  const app = boot();
  start(app);
  app.$('nodes').replaceChildren();
  assert.doesNotThrow(() => move(app));
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});

test('changing view mode releases an active gesture capture', () => {
  const app = boot();
  start(app);
  app.change('view-mode', '3d');
  const before = app.$('camera-position').textContent;
  move(app);
  assert.equal(app.$('camera-position').textContent, before);
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});

test('resetting the layout cancels an active drag', () => {
  const app = boot();
  start(app);
  app.click('reset-layout');
  const before = position(app);
  move(app);
  assert.equal(position(app), before);
  assert.equal(app.$('graph').hasPointerCapture(17), false);
});
