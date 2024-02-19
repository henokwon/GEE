// Plot a time series of a band's value in regions of somali.

var COLOR = {
  CLR: 'ff0000'
};

var gubalafto = ee.Feature(    // North Wello Guba Lafto.
    ee.Geometry.Rectangle(39.32, 12.01, 39.35, 11.98),
    {label: 'Guba Lafto'});
var habru = ee.Feature(  // North Wello Habru
    ee.Geometry.Rectangle(39.71, 11.62, 39.84, 11.58),
    {label: 'Habru'});
var jama = ee.Feature(  // South Wello Jama
    ee.Geometry.Rectangle(39.11, 10.72, 39.19, 10.64),
    {label: 'Jama'});
var meket = ee.Feature(  // North Wello
    ee.Geometry.Rectangle(38.64, 12.05, 38.82, 11.87),
    {label: 'Meket'});
var simada = ee.Feature(  // South Gondar Simada
    ee.Geometry.Rectangle(38.19, 11.55, 38.51, 11.29),
    {label: 'Simada'});
var tenta = ee.Feature(    // South Wollo Tenta
    ee.Geometry.Rectangle(39.20, 11.38, 39.31, 11.26),
    {label: 'Tenta'});
var wadla = ee.Feature(  // North Wello Wadla
    ee.Geometry.Rectangle(38.81, 11.70, 39.09, 11.45),
    {label: 'wadla'});
    
var woreda = new ee.FeatureCollection([gubalafto, habru, jama, meket, simada, tenta, wadla]);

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

Map.addLayer(gubalafto, {color: COLOR.CLR});
Map.addLayer(habru, {color: COLOR.CLR});
Map.addLayer(jama, {color: COLOR.CLR});
Map.addLayer(meket, {color: COLOR.CLR});
Map.addLayer(simada, {color: COLOR.CLR});
Map.addLayer(tenta, {color: COLOR.CLR});
Map.addLayer(wadla, {color: COLOR.CLR});
Map.setCenter(38, 8, 5);
