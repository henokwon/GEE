// Historical context imagery. Define roi in the Code Editor before running.
// Raw Landsat scenes; no cloud masking or drought index is calculated.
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


