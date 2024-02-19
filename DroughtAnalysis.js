var image = ee.ImageCollection("LANDSAT/LC08/C02/T1")
.filterDate('2013-09-01', '2014-10-01')
.filterBounds(roi)
.sort('CLOUD_COVER')
.first();

// 2. Define the visialization parameter for the Landsat 8 image
var visPaaramsTrue = {bands: ['B4', 'B3', 'B2'], min: 0.0, max: 30000.0, gamma:1.4};
Map.addLayer(image, visPaaramsTrue, 'Landsat 2013');
Map.addLayer(image.clip(roi), visPaaramsTrue, 'Landsat Bulehora');
Map.centerObject(roi, 10);


// 3. Export to Drive
Export.image.toDrive({
  image: image.int16(),
  description: 'Landsat2013bulehora0607',
  scale: 30,
  region: roi,
  maxPixels: 1e13
}); 
///SENTINEL

var image = ee.ImageCollection("LANDSAT/LE07/C02/T1")
.filterDate('2008-01-01', '2008-02-01')
.filterBounds(roi)
.sort('CLOUD_COVER')
.first();

// 2. Define the visialization parameter for the Landsat 8 image
var visPaaramsTrue = {bands: ['B3', 'B2', 'B1']};
//Map.addLayer(image, visPaaramsTrue, 'Landsat 2013');
Map.addLayer(image.clip(roi), visPaaramsTrue, 'Landsat7 Bulehora');
Map.centerObject(roi, 12);


// 3. Export to Drive
Export.image.toDrive({
  image: image.int16(),
  description: 'Landsat72008bulehora0102',
  scale: 30,
  region: roi,
  maxPixels: 1e13
}); 

///EXPORT IMAGES

var pdsiData = ee.ImageCollection("IDAHO_EPSCOR/TERRACLIMATE");
/***** End of imports. If edited, may not auto-convert in the playground. *****/
// Plot a time series of a band's value in regions of Somali.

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
var startDate = '1983-06-01';
var endDate = '2023-06-30';

// Define a list of places (features) to iterate over
var places = woreda.toList(woreda.size());

// Export images for each place
places.evaluate(function(placesList) {
  placesList.forEach(function(place) {
    var placeGeom = ee.Feature(place).geometry();
    var placeLabel = ee.Feature(place).get('label').getInfo();
  
    var filteredData = pdsiData.filterBounds(placeGeom)
      .filterDate(startDate, endDate)
      .select('pdsi');
  
    var image = filteredData.mean();
  
    var exportParams = {
      image: image,
      description: 'PDSI_' + 'SNNPR_'+ placeLabel,
      folder: 'GEE_exports',  // Specify the folder in your Google Drive where the images will be saved
      scale: 200,  // Adjust the scale as needed
      region: placeGeom
    };
  
    // Export the image to Google Drive
    Export.image.toDrive(exportParams);
  });
});