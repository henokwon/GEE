// Plot a time series of a band's value in regions of SNNPR.

var COLOR = {
  CLR: 'ff0000'
};

var amaro = ee.Feature(    // Amaro.
    ee.Geometry.Rectangle(37.63, 5.91, 37.95, 5.70),
    {label: 'Amaro'});
var derashe = ee.Feature(  // Derashe
    ee.Geometry.Rectangle(37.15, 5.67, 37.37, 5.52),
    {label: 'Derashe'});
var southari = ee.Feature(  // South Ari
    ee.Geometry.Rectangle(36.52, 5.96, 36.66, 5.86),
    {label: 'South Ari'});
var kochere = ee.Feature(  // Gedeo Kochere
    ee.Geometry.Rectangle(38.19, 6.05, 38.29, 6.00),
    {label: 'Kochere'});
var yirgachefe = ee.Feature(  // Gedeo Yirgachefe
    ee.Geometry.Rectangle(38.16, 6.22, 38.28, 6.12),
    {label: 'Yirgachefe'});
var kena = ee.Feature(    // Konso Kena
    ee.Geometry.Rectangle(37.31, 5.39, 37.52, 5.24),
    {label: 'Kena'});
var alle = ee.Feature(  // Alle Alle Special
    ee.Geometry.Rectangle(37.17, 5.51, 37.30, 5.44),
    {label: 'Alle'});
var bolososore = ee.Feature(  // Wolaita Boloso Sore
    ee.Geometry.Rectangle(37.57, 7.10, 37.77, 6.96),
    {label: 'Boloso Sore'});
var silti = ee.Feature(  // Silti
    ee.Geometry.Rectangle(38.02, 7.98, 38.48, 7.61),
    {label: 'Silti'});
var malie = ee.Feature(  // South Omo Malie
    ee.Geometry.Rectangle(36.78, 5.79, 36.85, 5.72),
    {label: 'Malie'});
    
var woreda = new ee.FeatureCollection([amaro, derashe, southari, kochere, yirgachefe, kena, alle, bolososore, silti, malie]);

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

Map.addLayer(amaro, {color: COLOR.CLR});
Map.addLayer(derashe, {color: COLOR.CLR});
Map.addLayer(southari, {color: COLOR.CLR});
Map.addLayer(kochere, {color: COLOR.CLR});
Map.addLayer(yirgachefe, {color: COLOR.CLR});
Map.addLayer(kena, {color: COLOR.CLR});
Map.addLayer(alle, {color: COLOR.CLR});
Map.addLayer(bolososore, {color: COLOR.CLR});
Map.addLayer(silti, {color: COLOR.CLR});
Map.addLayer(malie, {color: COLOR.CLR});
Map.setCenter(38, 8, 5);
