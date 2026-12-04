// Paste this entire file into the Earth Engine Code Editor.
// Dates must be month starts; endDate is exclusive. Exports are opt-in.
var config = {
  startDate: '2018-01-01',
  endDate: '2019-01-01',
  scale: 4638.3,
  createExports: false,
  exportFolder: 'GEE_exports'
};

// Original approximate study boxes, NOT official district boundaries.
// Coordinates: west, south, east, north (degrees).
var studyAreas = [
  {label: 'Amaro', bounds: [37.63, 5.70, 37.95, 5.91]},
  {label: 'Derashe', bounds: [37.15, 5.52, 37.37, 5.67]},
  {label: 'South Ari', bounds: [36.52, 5.86, 36.66, 5.96]},
  {label: 'Kochere', bounds: [38.19, 6.00, 38.29, 6.05]},
  {label: 'Yirgachefe', bounds: [38.16, 6.12, 38.28, 6.22]},
  {label: 'Kena', bounds: [37.31, 5.24, 37.52, 5.39]},
  {label: 'Alle', bounds: [37.17, 5.44, 37.30, 5.51]},
  {label: 'Boloso Sore', bounds: [37.57, 6.96, 37.77, 7.10]},
  {label: 'Silti', bounds: [38.02, 7.61, 38.48, 7.98]},
  {label: 'Malie', bounds: [36.78, 5.72, 36.85, 5.79]}
];

function monthIndex(date) {
  if (!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(date)) {
    throw new Error('Dates must be month starts: YYYY-MM-01.');
  }
  return Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
}

function validateInputs(settings, areas) {
  var months = monthIndex(settings.endDate) - monthIndex(settings.startDate);
  if (months <= 0) throw new Error('endDate must be after startDate.');
  if (typeof settings.scale !== 'number' || !isFinite(settings.scale) || settings.scale < 4638.3) {
    throw new Error('scale must be at least 4638.3 meters.');
  }
  if (typeof settings.createExports !== 'boolean' || !settings.exportFolder) {
    throw new Error('Specify createExports and an exportFolder.');
  }
  if (!areas.length) throw new Error('At least one study area is required.');
  var labels = [];
  areas.forEach(function(area) {
    var b = area.bounds;
    if (!/^[A-Za-z0-9 _-]+$/.test(area.label) || labels.indexOf(area.label) !== -1) {
      throw new Error('Study area labels must be unique and use letters, numbers, spaces, _ or -.');
    }
    labels.push(area.label);
    if (!b || b.length !== 4 || !b.every(function(n) {
      return typeof n === 'number' && isFinite(n);
    }) || b[0] < -180 || b[2] > 180 || b[1] < -90 || b[3] > 90 ||
        b[0] >= b[2] || b[1] >= b[3]) {
      throw new Error('Bounds must be ordered [west, south, east, north].');
    }
  });
  return months;
}

var expectedMonths = validateInputs(config, studyAreas);
var regions = ee.FeatureCollection(studyAreas.map(function(area) {
  return ee.Feature(ee.Geometry.Rectangle(area.bounds), {label: area.label});
}));
var pdsi = ee.ImageCollection('IDAHO_EPSCOR/TERRACLIMATE')
  .filterBounds(regions)
  .filterDate(config.startDate, config.endDate)
  .select('pdsi')
  .map(function(image) {
    // Convert stored integers to dimensionless PDSI BEFORE averaging.
    return image.multiply(0.01).copyProperties(image, ['system:time_start']);
  });

pdsi.size().evaluate(function(count, error) {
  if (error) {
    print('Could not load TerraClimate. Check project access and try again.', error);
    return;
  }
  if (count !== expectedMonths) {
    print('Incomplete monthly coverage; no outputs created.',
      {expected: expectedMonths, available: count});
    return;
  }

  var period = config.startDate + '_to_' + config.endDate;
  var mean = pdsi.mean();
  Map.centerObject(regions, 7);
  Map.addLayer(mean.clipToCollection(regions), {
    min: -4, max: 4, palette: ['a6611a', 'f5f5f5', '018571']
  }, 'Mean PDSI ' + period);
  Map.addLayer(regions, {color: '333333'}, 'Approximate study boxes');
  print(ui.Chart.image.seriesByRegion({
    imageCollection: pdsi, regions: regions, reducer: ee.Reducer.mean(),
    band: 'pdsi', scale: config.scale,
    xProperty: 'system:time_start', seriesProperty: 'label'
  }).setChartType('LineChart').setOptions({
    title: 'Monthly mean PDSI in approximate study boxes',
    hAxis: {title: 'Month'}, vAxis: {title: 'PDSI (dimensionless)'},
    interpolateNulls: false
  }));

  if (!config.createExports) {
    print('Set createExports to true to create Drive tasks. The end date is exclusive.');
    return;
  }
  studyAreas.forEach(function(area) {
    Export.image.toDrive({
      image: mean,
      description: 'PDSI_mean_' + area.label.replace(/ /g, '_') + '_' + period,
      folder: config.exportFolder, region: ee.Geometry.Rectangle(area.bounds),
      scale: config.scale, fileFormat: 'GeoTIFF', maxPixels: 1e9
    });
  });

  // List.map can return collections; ImageCollection.map must return images.
  var rows = ee.FeatureCollection(pdsi.toList(count).map(function(item) {
    var image = ee.Image(item);
    return regions.map(function(region) {
      var value = image.reduceRegion({
        reducer: ee.Reducer.mean(), geometry: region.geometry(),
        scale: config.scale, maxPixels: 1e9
      }).get('pdsi');
      return ee.Feature(null, {
        date: image.date().format('YYYY-MM'),
        region: region.get('label'), pdsi_mean: value
      });
    });
  })).flatten();
  Export.table.toDrive({
    collection: rows, description: 'PDSI_monthly_' + period,
    folder: config.exportFolder, fileFormat: 'CSV',
    selectors: ['date', 'region', 'pdsi_mean']
  });
});
