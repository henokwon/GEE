// Retrieve the last date from the SPEI dataset.
var dataset = ee.ImageCollection("CSIC/SPEI/2_9")
  .filterDate('2018-01-01', '2019-01-01');

// Select the 12-month analysis.
var spei12 = dataset.select('SPEI_12_month');

// Merge all images in the collection into a single image.
var spei12Merged = spei12.mosaic();

// Define legend colors and labels for SPEI categories.
var legendColors = [
  '8b1a1a', 'de2929', 'f3641d',
  '9afa94', '12adf3', '1771de', '00008b'
];
var legendLabels = [
  'Extreme Drought', 'Severe Drought', 'Moderate Drought',
  'Near Normal',  'Moderately Wet', 'Severely Wet', 'Extremely Wet'
];
 
// Create a custom legend.
var legend = ui.Panel({
  style: {
    position: 'bottom-right',
    padding: '8px 15px'
  }
});

// Add legend entries.
for (var i = 0; i < legendColors.length; i++) {
  var legendEntry = ui.Panel({
    style: {
      backgroundColor: '#' + legendColors[i],
      padding: '5px',
      margin: '2px 0',
      color: 'black'
    }
  });
  var legendLabel = ui.Label({
    value: legendLabels[i],
    style: { fontSize: '12px' }
  });
  legendEntry.add(legendLabel);
  legend.add(legendEntry);
}

// Add legend to the map.
Map.add(legend);

// Set the visualization ranges and color palette.
var visParams = {
  min: -2.00,
  max:  2.00,
  palette: legendColors
};

// Load Ethiopia boundary shapefile.
var ethiopiaBoundary = ee.FeatureCollection("projects/ee-ets054511seng/assets/eth_country");

// Clip the SPEI 12-month visualization to Ethiopia's boundary.
var spei12Clipped = spei12Merged.clipToCollection(ethiopiaBoundary);

// Set the map center to Ethiopia's location.
Map.setCenter(39, 8, 5);

// Display the clipped SPEI 12-month layer.
Map.addLayer(spei12Clipped, visParams, 'SPEI 1 month');

// Export the clipped visualization as a PNG image.
Export.image.toDrive({
  image: spei12Clipped.visualize(visParams),
  description: 'SPEI_1_month_visualization_Ethiopia_with_legend',
  region: ethiopiaBoundary,
  scale: 1000,
  maxPixels: 1e9
});
