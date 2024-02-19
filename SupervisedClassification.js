//var point = ee.Geometry.Point([-122.4439, 37.7538])
//point = ee.Geometry.Point([-87.7719, 41.8799])
var countries = ee.FeatureCollection('USDOS/LSIB_SIMPLE/2017');
var roi = countries.filter(ee.Filter.eq('country_na','Ethiopia'));
var image = (
    ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(roi)
    .filterDate('2018-01-01', '2019-01-01')
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
    .median()
)

var vis_params = {'min': 0, 'max': 2500, 'gamma': 1.1, 'bands': ['B4', 'B3', 'B2']}

Map.centerObject(roi, 5)
Map.addLayer(image.clip(roi), vis_params, "SENTINEL")
//train
var trainingData = extremelyWet.merge(veryWet).merge(moderatelyWet).merge(nearNormal).merge(moderateDrought).merge(severeDrought).merge(extremeDrought);
//print(trainingData);
var label = 'Class';
var bands = ['B2','B3','B4','B8'];
var input = image.select(bands);
// overlay the points on the imagery
var trainImage = input.sampleRegions({
  collection: trainingData,
  properties: [label],
  scale: 30
});

var trainingData = trainImage.randomColumn();
var trainSet = trainingData.filter(ee.Filter.lessThan('random', 0.8));
var testSet = trainingData.filter(ee.Filter.greaterThanOrEquals('random', 0.2));
//Classification Model

var classifier = ee.Classifier.smileKNN().train(trainSet, label, bands)

var classified = input.classify(classifier);
var droughtPalette = [
  '8b1a1a', 'de2929', 'f3641d',
  '9afa94', '12adf3', '1771de', '00008b'
  ];
  
  Map.addLayer(classified.clip(roi),{palette: droughtPalette, min:0, max:6}, 'CART Classification');
  
  var confusionMatrix = ee.ConfusionMatrix(testSet.classify(classifier)
  .errorMatrix({
    actual: 'Class',
    predicted: 'classification'
  }));
  
  print('Confusion Matrix:', confusionMatrix);
  print('Overall Accuracy:', confusionMatrix.accuracy());
  
  Export.image.toDrive({
    image: classified,
    description: "SENTINEL",
    scale: 10,
    region: roi,
    maxPixels: 1e13
  });