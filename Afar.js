// Plot a time series of a band's value in regions of Afar.

var COLOR = {
  CLR: 'ff0000'
};

var dalol = ee.Feature(    // Kilbati/Zone2 Dalol.
    ee.Geometry.Rectangle(40.23, 14.31, 40.39, 14.15),
    {label: 'Dalol'});
var berhale = ee.Feature(  // Kilbati/Zone2 Berhale
    ee.Geometry.Rectangle(39.94, 13.91, 40.10, 13.78),
    {label: 'Berhale'});
var koneba = ee.Feature(  // Kilbati/Zone2 Koneba
    ee.Geometry.Rectangle(39.85, 13.99, 39.89, 13.97),
    {label: 'Koneba'});
var chifra = ee.Feature(  // Awsi/Zone 1 Chifra
    ee.Geometry.Rectangle(39.97, 11.63, 40.05, 11.55),
    {label: 'Chifra'});
var teru = ee.Feature(  // Fanti /Zone 4 Teru
    ee.Geometry.Rectangle(40.28, 12.78, 40.41, 12.67),
    {label: 'Teru'});
var elidar = ee.Feature(    // Awsi /Zone 1 Eli Dar
    ee.Geometry.Rectangle(41.87, 12.09, 41.96, 12.01),
    {label: 'Eli Dar'});
var garani = ee.Feature(  // Awsi /Zone 1 Garani
    ee.Geometry.Rectangle(41.04, 11.25, 41.20, 11.09),
    {label: 'Garani'});
var erepti = ee.Feature(  // Kilbati /Zone2 Erepti
    ee.Geometry.Rectangle(39.94, 13.33, 40.18, 13.11),
    {label: 'Erepti'});
var dubti = ee.Feature(  // Awsi /Zone 1 Dubti
    ee.Geometry.Rectangle(41.06, 11.75, 41.13, 11.69),
    {label: 'Dubti'});
var bedu = ee.Feature(  // Kilbati /Zone2 Bedu
    ee.Geometry.Rectangle(40.91, 13.06, 41.37, 12.78),
    {label: 'Malie'});
    
var woreda = new ee.FeatureCollection([dalol, berhale, koneba, chifra, teru, elidar, garani, erepti, dubti, bedu]);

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

Map.addLayer(dalol, {color: COLOR.CLR});
Map.addLayer(berhale, {color: COLOR.CLR});
Map.addLayer(koneba, {color: COLOR.CLR});
Map.addLayer(chifra, {color: COLOR.CLR});
Map.addLayer(teru, {color: COLOR.CLR});
Map.addLayer(elidar, {color: COLOR.CLR});
Map.addLayer(garani, {color: COLOR.CLR});
Map.addLayer(erepti, {color: COLOR.CLR});
Map.addLayer(dubti, {color: COLOR.CLR});
Map.addLayer(bedu, {color: COLOR.CLR});
Map.setCenter(38, 8, 5);
