// Plot a time series of a band's value in regions of oromia.

var COLOR = {
  CLR: 'ff0000'
};

var moyale = ee.Feature(    // Bale Moyale.
    ee.Geometry.Polygon(39.03, 3.58, 39.03, 3.52, 39.08, 3.53),
    {label: 'Moyale'});
var guchi = ee.Feature(  // Bale Guchi
    ee.Geometry.Rectangle(38.86, 3.97, 39.03, 3.71),
    {label: 'Guchi'});
var gelana = ee.Feature(  // Guji Gelana
    ee.Geometry.Rectangle(39.19, 6.10, 39.44, 5.89),
    {label: 'Gelana'});
var kercha = ee.Feature(  // Gujji Kercha
    ee.Geometry.Rectangle(38.38, 5.80, 38.45, 5.75),
    {label: 'Kercha'});
var bulehora = ee.Feature(  // Gujji Bule Hora
    ee.Geometry.Rectangle(38.17, 5.72, 38.29, 5.60),
    {label: 'Bule Hora'});
var hambelawamena = ee.Feature(    // Hambela Wamena
    ee.Geometry.Polygon(38.42, 6.05, 38.42, 5.83, 38.68, 5.84),
    {label: 'Hambela Wamena'});
var girawa = ee.Feature(  // East Hararge Girawa
    ee.Geometry.Rectangle(41.60, 8.94, 41.70, 8.86),
    {label: 'Girawa'});
var bedeno = ee.Feature(  // East Hararge Bedeno
    ee.Geometry.Rectangle(41.60, 9.13, 41.67, 9.09),
    {label: 'Bedeno'});
var deder = ee.Feature(  // East Hararge Deder
    ee.Geometry.Rectangle(41.41, 9.35, 41.49, 9.27),
    {label: 'Deder'});
var haromaya = ee.Feature(  // East Hararge Haro Maya
    ee.Geometry.Rectangle(41.99, 9.46, 42.07, 9.38),
    {label: 'Haro Maya'});
    
var woreda = new ee.FeatureCollection([moyale, guchi, gelana, kercha, bulehora, girawa, bedeno, hambelawamena, deder, haromaya]);

// Get pdsi data for 40 years.

var pdsiData = landsat8Toa.filterBounds(woreda)
    .filterDate('1983-06-25', '2023-06-25')
    .select('pdsi');

var pdsiTimeSeries = ui.Chart.image.seriesByRegion({
  imageCollection: pdsiData,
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

Map.addLayer(moyale, {color: COLOR.CLR});
Map.addLayer(guchi, {color: COLOR.CLR});
Map.addLayer(gelana, {color: COLOR.CLR});
Map.addLayer(kercha, {color: COLOR.CLR});
Map.addLayer(bulehora, {color: COLOR.CLR});
Map.addLayer(hambelawamena, {color: COLOR.CLR});
Map.addLayer(girawa, {color: COLOR.CLR});
Map.addLayer(bedeno, {color: COLOR.CLR});
Map.addLayer(deder, {color: COLOR.CLR});
Map.addLayer(haromaya, {color: COLOR.CLR});
Map.setCenter(38, 8, 5);
