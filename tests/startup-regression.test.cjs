const test = require('node:test');
const assert = require('node:assert/strict');
const {boot:bootRaw}=require('./helpers/dom.cjs');
function boot(options={}) { const app=bootRaw({initialDataset:'learning',...options}); app.change('view-mode','2d'); app.change('connection-scope','all'); if(app.node('spring-app')) app.node('spring-app').fire('keydown',{key:'Enter'}); return app; }
const fixtures = require('../dist/fixture-data.js');

test('a valid one-node initial dataset starts, switches views and can be reselected', () => {
  const data = structuredClone(fixtures);
  data.datasets[0].nodes = [data.datasets[0].nodes[0]];
  data.datasets[0].edges = [];
  const app = boot({data});
  assert.deepEqual(app.ids(), ['react-ui']);
  assert.equal(app.$('edges').children.length, 0);
  assert.match(app.$('details-content').textContent, /React \+ TypeScript UI/);
  app.change('view-mode', '3d');
  assert.deepEqual(app.ids(), ['react-ui']);
  assert.doesNotMatch(app.$('viewport').getAttribute('transform'), /NaN|Infinity/);
  app.change('dataset', 'devops');
  assert.equal(app.ids().length, 16);
  app.change('dataset', 'learning');
  assert.deepEqual(app.ids(), ['react-ui']);
  assert.match(app.$('details-content').textContent, /React \+ TypeScript UI/);
});

test('an empty initial dataset is still rejected by model validation', () => {
  const data = structuredClone(fixtures);
  data.datasets[0].nodes = [];
  data.datasets[0].edges = [];
  assert.throws(() => boot({data}), /Graph size out of bounds/);
});
