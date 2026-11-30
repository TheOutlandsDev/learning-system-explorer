const assert = require('node:assert/strict');
const test = require('node:test');
const { boot } = require('./helpers/dom.cjs');
const expected = require('./fixtures/viewer-expected.json');

test('frozen graph and connection counts match both fictional maps', () => {
  const app = boot();
  for (const [id, totals] of Object.entries(expected.maps)) {
    app.change('dataset', id);
    app.change('connection-scope', 'all');
    assert.equal(app.$('nodes').children.length, totals.nodes);
    assert.equal(app.$('edges').children.length, totals.edges);
  }
});

test('frozen search and filter results survive 2D and 3D switching', () => {
  const app = boot({ initialDataset: 'learning' });
  app.change('search', expected.search.query);
  assert.deepEqual(app.ids(), expected.search.ids);
  assert.ok(app.$('details-content').textContent.includes(expected.search.title));
  app.click('clear-filters');
  app.change('type', expected.filter.type);
  for (const mode of ['2d', '3d', '2d']) {
    app.change('view-mode', mode);
    assert.deepEqual(app.ids(), expected.filter.ids);
    assert.equal(app.$('camera-controls').hidden, mode === '2d');
    assert.ok(app.$('details-content').textContent.includes(expected.filter.title));
  }
});
