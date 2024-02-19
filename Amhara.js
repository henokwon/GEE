// Plot a time series of a band's value in regions of somali.

var COLOR = {
  CLR: 'ff0000'
};

var beyeda = ee.Feature(    // North Gondar Beyeda.
    ee.Geometry.Rectangle(38.37, 13.25, 38.50, 13.12),
    {label: 'Beyeda'});
var dahana = ee.Feature(  // Wag Hamra Dahana
    ee.Geometry.Rectangle(39.66, 10.00, 39.69, 9.96),
    {label: 'Dahana'});
var eastbelesa = ee.Feature(  // Central Gondar East Belesa
    ee.Geometry.Rectangle(38.06, 12.41, 38.10, 12.39),
    {label: 'East Belesa'});
var ibnat = ee.Feature(  // South Gondar Ibnat
    ee.Geometry.Rectangle(38.02, 12.14, 38.07, 12.10),
    {label: 'Ibnat'});
var gidan = ee.Feature(  // North Wollo Gidan
    ee.Geometry.Rectangle(39.14, 12.28, 39.20, 12.24),
    {label: 'Gidan'});
var legambo = ee.Feature(    // South Wollo Legambo
    ee.Geometry.Rectangle(39.15, 10.90, 39.20, 10.85),
    {label: 'Legambo'});
var menzegeramidir = ee.Feature(  // North Shewa Menze Gera Midir
    ee.Geometry.Rectangle(39.57, 10.43, 39.64, 10.38),
    {label: 'Menze Gera Midir'});
var metema = ee.Feature(  // West Gondar Metema
    ee.Geometry.Rectangle(36.15, 12.96, 36.17, 12.94),
    {label: 'Metema'});
var rayakobo = ee.Feature(  // North Wollo Raya Kobo
    ee.Geometry.Rectangle(39.59, 12.18, 39.67, 12.12),
    {label: 'Raya Kobo'});
var werebabu = ee.Feature(  // South Wello Were Babu
    ee.Geometry.Rectangle(39.73, 11.68, 39.77, 11.66),
    {label: 'Were Babu'});
    
var woreda = new ee.FeatureCollection([beyeda, dahana, eastbelesa, ibnat, gidan, legambo, menzegeramidir, metema, rayakobo, werebabu]);

// Get pdsi data for 40 years.

var filteredData = pdsiData.filterBounds(woreda)
    .filterDate('1983-06-25', '2023-06-25')
    .select('pdsi');

var pdsiTimeSeries = ui.Chart.image.seriesByRegion({
  imageCollection: filteredData,
  regions: woreda,
  reducer: ee.Reducer.mean(),
  band: 'pdsi',
  scale: 200,
  xProperty: 'system:time_start',
  seriesProperty: 'label'
});
pdsiTimeSeries.setChartType('ScatterChart');
pdsiTimeSeries.setOptions({
  title: 'PDSI over time',
  vAxis: {
    title: 'Palmer Drought Severity Index'
  },
  lineWidth: 1,
  pointSize: 4
});

print(pdsiTimeSeries);

Map.addLayer(beyeda, {color: COLOR.CLR});
Map.addLayer(dahana, {color: COLOR.CLR});
Map.addLayer(eastbelesa, {color: COLOR.CLR});
Map.addLayer(ibnat, {color: COLOR.CLR});
Map.addLayer(gidan, {color: COLOR.CLR});
Map.addLayer(legambo, {color: COLOR.CLR});
Map.addLayer(menzegeramidir, {color: COLOR.CLR});
Map.addLayer(metema, {color: COLOR.CLR});
Map.addLayer(rayakobo, {color: COLOR.CLR});
Map.addLayer(werebabu, {color: COLOR.CLR});
Map.setCenter(38, 8, 5);
