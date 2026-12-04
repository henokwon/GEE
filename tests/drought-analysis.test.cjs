const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'DroughtAnalysis.js'), 'utf8');

// Small numerical fixtures exercise the Code Editor entry point offline.
// This does not emulate Earth Engine projections, masks or remote execution.
function run({ exports = false, missing = false, empty = false, error = null, masked = false } = {}) {
  const output = { images: [], tables: [], charts: [], layers: [], prints: [] };
  class Image {
    constructor(value, time) { this.value = value; this.time = time; }
    multiply(factor) { return new Image(this.value === null ? null : this.value * factor); }
    copyProperties(other, names) {
      assert.ok(names.includes('system:time_start'));
      this.time = other.time;
      return this;
    }
    clipToCollection() { return this; }
    date() { return { format: () => this.time.slice(0, 7) }; }
    reduceRegion(options) {
      assert.equal(options.scale, 4638.3);
      return { get: band => { assert.equal(band, 'pdsi'); return this.value; } };
    }
  }
  class Features {
    constructor(items) { this.items = items; }
    map(fn) { return new Features(this.items.map(fn)); }
    flatten() { return new Features(this.items.flatMap(item => item.items)); }
  }
  const fixture = [new Image(9999, '2017-12-01')];
  for (let month = 1; month <= 12; month++) {
    if (missing && month === 6) continue;
    fixture.push(new Image(masked ? null : month % 2 ? 200 : -100,
      `2018-${String(month).padStart(2, '0')}-01`));
  }
  fixture.push(new Image(9999, '2019-01-01'));
  function collection(items) {
    return {
      filterBounds() { return this; },
      filterDate(start, end) { return collection(items.filter(i => i.time >= start && i.time < end)); },
      select(band) { assert.equal(band, 'pdsi'); return this; },
      map(fn) { return collection(items.map(fn)); },
      size() { return { evaluate: fn => fn(items.length, error) }; },
      mean() {
        const valid = items.filter(i => i.value !== null);
        return new Image(valid.length ? valid.reduce((s, i) => s + i.value, 0) / valid.length : null);
      },
      toList(count) { return items.slice(0, count); }
    };
  }
  const chart = { setChartType() { return this; }, setOptions() { return this; } };
  const context = {
    ee: {
      ImageCollection: id => {
        assert.equal(id, 'IDAHO_EPSCOR/TERRACLIMATE');
        return collection(empty ? [] : fixture);
      },
      Image: item => item,
      FeatureCollection: items => new Features(items),
      Feature: (geometry, properties) => ({
        geometry: () => geometry, get: key => properties[key], properties
      }),
      Geometry: { Rectangle: bounds => bounds },
      Reducer: { mean: () => 'mean' }
    },
    Map: { centerObject() {}, addLayer: (...args) => output.layers.push(args) },
    Export: {
      image: { toDrive: options => output.images.push(options) },
      table: { toDrive: options => output.tables.push(options) }
    },
    ui: { Chart: { image: { seriesByRegion: options => {
      output.charts.push(options);
      return chart;
    } } } },
    print: (...args) => output.prints.push(args)
  };
  vm.createContext(context);
  vm.runInContext(source.replace('createExports: false', `createExports: ${exports}`), context);
  return { output, context };
}

test('default run charts 12 months and creates no Drive tasks', () => {
  const { output, context } = run();
  assert.equal(context.expectedMonths, 12);
  assert.equal(output.charts.length, 1);
  assert.equal(output.layers[0][0].value, 0.5);
  assert.equal(output.images.length + output.tables.length, 0);
});

test('exports scaled mean rasters and monthly values with timestamps', () => {
  const { output } = run({ exports: true });
  assert.equal(output.images.length, 10);
  for (const image of output.images) {
    assert.equal(image.image.value, 0.5);
    assert.equal(image.scale, 4638.3);
    assert.equal(image.fileFormat, 'GeoTIFF');
    assert.match(image.description, /2018-01-01_to_2019-01-01$/);
    assert.equal(image.region.length, 4);
  }
  const rows = output.tables[0].collection.items.map(row => row.properties);
  assert.equal(rows.length, 120);
  assert.equal(new Set(rows.map(row => row.region)).size, 10);
  assert.equal(rows[0].date, '2018-01');
  assert.equal(rows[0].pdsi_mean, 2);
  assert.equal(rows[10].date, '2018-02');
  assert.equal(rows[10].pdsi_mean, -1);
  assert.equal(rows.at(-1).date, '2018-12');
  assert.equal(Array.from(output.tables[0].selectors).join(','), 'date,region,pdsi_mean');
});

test('empty collections, missing months and server errors create no charts or tasks', () => {
  for (const options of [{ empty: true }, { missing: true }, { error: 'permission denied' }]) {
    const { output } = run({ exports: true, ...options });
    assert.equal(output.images.length + output.tables.length + output.charts.length, 0);
    assert.equal(output.prints.length, 1);
  }
});

test('masked regional values stay null instead of becoming zero', () => {
  const { output } = run({ exports: true, masked: true });
  assert.ok(output.tables[0].collection.items.every(row => row.properties.pdsi_mean === null));
});

test('invalid dates, sub-source resolution and malformed study boxes are rejected', () => {
  const { context } = run();
  for (const override of [
    { startDate: '2018-02-30' }, { endDate: '2017-01-01' },
    { startDate: '2018-13-01' }, { scale: 200 }, { scale: Infinity },
    { createExports: 'yes' }
  ]) {
    assert.throws(() => context.validateInputs({ ...context.config, ...override }, context.studyAreas));
  }
  for (const areas of [[], [{ label: 'Bad', bounds: [38, 6, 37, 5] }],
    [context.studyAreas[0], context.studyAreas[0]]]) {
    assert.throws(() => context.validateInputs(context.config, areas));
  }
});
