# Earth Engine study scripts

JavaScript experiments for drought indices and imagery in Ethiopia. Start with
**DroughtAnalysis.js**: it defines its inputs and uses only public TerraClimate
data. The other scripts are historical experiments with the requirements below.

## Run the PDSI example

1. Sign in to the [Earth Engine Code Editor](https://code.earthengine.google.com/)
   with access to a [registered Earth Engine project](https://developers.google.com/earth-engine/guides/access).
2. Paste the entire contents of `DroughtAnalysis.js` into a new script. No asset
   imports or service-account key files are required.
3. Review `config` and `studyAreas`, then click **Run**. Defaults cover January
   through December 2018: start inclusive, end exclusive. Dates must be month
   starts. The previous script averaged June 1983 through June 2023; use
   `1983-06-01` and `2023-07-01` to request that full interval explicitly.
4. Inspect the monthly chart and period-mean map. The ten boxes preserve the
   original coordinate extents; their labels are study identifiers, not verified
   administrative boundaries.
5. To export, set `createExports: true` and run again. In **Tasks**, start the ten
   mean-image GeoTIFF tasks and one monthly CSV task, authorizing Drive access
   when prompted. Task creation does not start an export automatically.

The CSV has `date`, `region`, `pdsi_mean` columns and 120 rows for the default
12 months and ten boxes. Each raster contains the per-pixel temporal mean for
one box; the CSV contains a spatial mean for each box in each month. Missing
pixels remain masked, and regions without valid pixels have null statistics.
The coverage guard checks the number of monthly images, not valid pixel coverage.

## Units and interpretation

The [TerraClimate catalog](https://developers.google.com/earth-engine/datasets/catalog/IDAHO_EPSCOR_TERRACLIMATE)
specifies a `0.01` scale factor for stored `pdsi` values. This script applies it
before averaging: stored values of 200 and -100 become 2 and -1, with a mean of
0.5. PDSI is dimensionless; negative values indicate drier conditions and positive
values wetter conditions. Map colors span -4 to 4 for display; they do not classify
or constrain exported values.

The default analysis/export scale is approximately the catalog pixel size,
4638.3 meters. Finer settings are rejected because they add no source detail.
This specifies a nominal working scale, not exact alignment with the source grid.
Boxes can contain very few pixels; use suitable boundaries and assess coverage
before drawing conclusions. TerraClimate combines observations and modeling;
regional validation is necessary. This example is not a drought forecast, trend
assessment, or validation of district-level conditions. Cite the dataset and its
Abatzoglou et al. (2018) publication as linked in the catalog when using results.

## Script inventory

| Script | Dataset and requirements | Status |
| --- | --- | --- |
| `DroughtAnalysis.js` | Public `IDAHO_EPSCOR/TERRACLIMATE`, scaled PDSI; explicit boxes/dates | Standalone Code Editor example; offline tests below |
| `Afar.js`, `Amhara.js`, `AmharaII.js`, `Oromia.js`, `SNNPR.js` | Require a `pdsiData` TerraClimate collection import | Legacy charts; raw PDSI values and 200 m settings need correction before use |
| `PDSI.js` | TerraClimate; private `projects/ee-ets054511seng/assets/woreda` boundary | Legacy 2018 mosaic, not annual mean; exports rendered RGB rather than numeric PDSI |
| `SPEI.js` | Public `CSIC/SPEI/2_9`, `SPEI_12_month`; private `projects/ee-ets054511seng/assets/eth_country` | Legacy mosaic; RGB export; task name incorrectly says 1 month |
| `SupervisedClassification.js` | Sentinel-2 SR Harmonized; seven externally defined labeled training collections with `Class` property | Needs training data and review: overlapping train/test selections invalidate accuracy estimates; KNN is labeled CART |
| `Somali.js` | None | Empty placeholder |
| `legacy/LandsatImagery.js` | Landsat 8 and 7 Collection 2 Tier 1 raw scenes; requires a user-defined `roi` | Preserved from the old drought script; no cloud masking or drought calculation |

Private asset access is not granted by cloning this repository. Supply your own
authorized data or replace those assets before running the historical scripts.

## Verification

With Node.js 22 or later, run from the repository root:

```sh
node --test tests/drought-analysis.test.cjs
```

These offline numerical fixtures check scaling, date bounds, export defaults,
missing-month/error guards, timestamp preservation and null values. They do not
execute Google's service or validate spatial calculations, access permissions,
chart rendering or Drive exports.

For live verification, run the default example in your own authorized project:
confirm a 12-month chart, inspect the ten boxes, then enable exports and check
that eleven tasks appear. Run them, inspect the CSV dates/row count and compare
an exported numeric value against the same region/month in the Code Editor.
Record project permissions and any server errors before treating this example
as verified against Earth Engine.
