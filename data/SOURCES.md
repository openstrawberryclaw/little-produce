# Volume estimates and provenance

## Fetal volume

All values are approximate. `lib/pregnancy.ts` uses:

- **Weeks 10–14:** 50th-percentile embryo volumes, in mL, from Table 8 of Grantz et al., _Multiethnic Growth Standards for Fetal Body Composition and Organ Volumes Derived from 3D Ultrasonography_: 3.7, 7.4, 14.6, 23.6 and 36.7. [Primary study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11612034/).
- **Weeks 8–9:** editorial geometric backward estimates from week 10 (0.925 and 1.85 mL), not measured values.
- **Weeks 15–19:** geometric interpolation between the week-14 volume and the modeled week-20 volume, not measured values.
- **Weeks 20–42:** estimated volume = (weekly weight / 1.2083)^(1/0.9815). This algebraically inverts the MRI relationship published by Kacem et al., _Fetal Weight Estimation: Comparison of Two-dimensional US and MR Imaging Assessments_, whose study included 20+2 through 42+1 weeks. [Primary study](https://doi.org/10.1148/radiol.12121374). The coefficients and mL/g units are also tabulated in [Bouachba et al.](https://obgyn.onlinelibrary.wiley.com/doi/full/10.1002/uog.29234).
- Weekly weight inputs for the latter model retain the previous factual transcription from [UNSW Embryology](https://embryology.med.unsw.edu.au/embryology/index.php?title=Fetal_Development). Inverting a weight-prediction equation is an illustrative approximation; it is not a validated individual fetal-volume prediction.

Weeks 1–7 have no numeric volume comparison. Completed weeks are calculated from calendar dates. Weeks 41 and 42 have their own increasing estimates; the app clamps at week 42 after that.

## Whole produce volume

Measured whole-item volumes take precedence over dimension estimates in `lib/volume.ts`. Pineapple uses a **1,420 mL** reference. Shamsudin et al., [Some Engineering Properties of Pineapple Fruit](https://dergipark.org.tr/en/download/article-file/3441857), Table 1 (2023), report this mean by water displacement for five MD2 pineapples. The sample ranged from 1,300 to 1,600 mL. Mean length, width and thickness were 21.78, 13.29 and 13.27 cm. These are reference values for one variety. At week 42, 3,547.6 mL divided by 1,420 mL rounds to 2.5 pineapples.

The [whole-item references](references.ts) include 20 produce types. A study mean describes a sample or cultivar. It cannot predict a particular fruit.

- [Learning metric volume estimation of fruits and vegetables, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10073754/) provides individual means for apple, avocado, banana, carrot, cucumber, peach and pear. Multiply cubic decimeters by 1,000 to get mL. The other classes were measured in groups and are excluded.
- Strawberry averages the two means in [Aliasgarian et al., Table 3](https://doi.org/10.1515/ata-2015-0001). Blueberry uses the midpoint of [reported harvest means](https://www.sciencedirect.com/science/article/pii/S0925521423002910). Grape uses [a single berry mean](https://doi.org/10.1080/09064710.2017.1285959).
- The medium navel orange and Ponkan mandarin use total volume from [Table 4 of the citrus study](https://nodaiweb.university.jp/jafps/magazine/pdf/41-3.pdf#page=19).
- The other variety references use [Hayward kiwi](https://pubmed.ncbi.nlm.nih.gov/17710584/), [medium Spunta potato](https://www.researchgate.net/publication/371469921_SOME_PHYSICAL_MECHANICAL_AND_CHEMICAL_PROPERTIES_OF_POTATO_TUBERS_SPUNTA_VARIETY), [Alphonso mango, Table 3](https://krishikosh.egranth.ac.in/server/api/core/bitstreams/e4f0bb13-7620-4f6b-b29e-75c71a88d9ae/content#page=50), [dragon fruit trial T8](https://geneticsmr.com/index.php/gmr/article/download/4820/3069#page=4) and the midpoint of a [published watermelon range](https://bu.edu.eg/portal/uploads/Agriculture/Agricultural%20Engineering/1225/publications/Elsayed%20Gomaa%20Elsayed%20Khater_watermelon%20final%20MJ.pdf). That midpoint is a working estimate, not a reported mean.
- Loquat uses the average of six cultivar means for measured volume, or 43.01 mL, in [Table 1](https://www.mdpi.com/2311-7524/11/12/1445). Feijoa uses the midpoint of 41–55 mL, or 48 mL, from [a study of regional means](https://bsu.ge/text_files/ge_file_7602_2.pdf#page=60). The midpoint is an approximation.
- Tamarillo uses an ellipsoid with axes of 7, 4.5 and 4.5 cm, based on the midpoints of the [published ranges for tree tomato](https://www.sciencedirect.com/science/article/pii/S0308814615011656). That gives about 74 mL. It counts among the dimension estimates.

The remaining [profiles](produce-profiles.ts) use typical market dimensions and a shape-dependent fraction of the bounding box. For example, a roughly spherical fruit uses π/6, a tapered root 0.35 and a rounded cylinder 0.70. These factors and the test ranges are engineering estimates. Each catalog item has a regression range in mL. The tests catch large errors and mixed-up units but do not establish measurement accuracy.

For unfamiliar names the resolver estimates the normal range of mature dimensions in millimeters, the dimensions of one medium specimen in centimeters, displacement in mL and a volume ratio to a familiar item. The median of the last three volume estimates helps catch mixed units. The code computes a second geometric volume from the midpoint of each dimension in the market range. If the two geometric volumes agree within a factor of two and each is within threefold of the median, their geometric mean takes precedence over rounded guesses. When only one dimensional estimate passes this check, it is blended with the guarded value. These thresholds are heuristics. The cues come from one model and may share an error.

The app preserves the original dimensions separately so that saving and reloading the picture never compounds a size adjustment. The renderer rescales the axes to keep the ruler consistent with the resulting volume. A known shape supplies proportions if dimensions are unavailable. Values are bounded to 0.1–100,000 mL. No user measurements or editable overrides are accepted.

Legacy `grams` and USDA links in seed records are historical provenance only. They are no longer used to determine comparisons, and the resolver no longer calls USDA.

## Count and illustration

Count = estimated baby volume / estimated whole-item volume, rounded to a tenth below ten items and a whole item thereafter. Tiny quantities remain explicitly below 0.1. The renderer creates one individual instance per whole item, plus a partial instance when needed. A deterministic contact simulation places and depth-sorts most piles. Natural overlap can hide portions of pieces behind others.

Pineapple uses a fixed scale based on fruit width, with upright fruit at the back of a tray and any cut piece at the front. A slice depicts one tenth. Smaller pieces scale in three dimensions by the cube root of the volume ratio. A distinct half and cut faces on varying heights of rind depict larger portions. The drawings approximate shape and perspective. The numeric comparison uses the volume ratio throughout. Air between items and the container are not included in the summed produce volume.

For up to six pieces a shallow tray keeps them countable. The general pile model places objects using equivalent-volume spheres. At 350 or more items the renderer uses individual positions in irregular layers and draws each item directly into a canvas. The scale bar follows the scene scale. The camera projection, overlap and interior details are illustrative.

To find a cut, the build script measures each illustration’s opaque width at each height. It integrates squared widths from the base to approximate a solid of revolution, then records the nine tenth-volume cuts. It leaves the PNG untouched. Small pieces scale by the cube root of their share of a tenth. Each piece is drawn in front. The shape model determines the quantity independently of this visual approximation.
