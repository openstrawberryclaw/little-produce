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

For other produce, editorial estimates cover typical outer dimensions in centimeters, including the peel and pit but excluding protruding leaves or stems. The default volume approximation is π × length × width × depth / 6, an ellipsoid. Curved and irregular shapes can differ considerably from this approximation.

For new produce names, Workers AI supplies approximate dimensions. The app validates those dimensions and falls back to a known-name or shape-based estimate if they are missing or invalid. It never asks the user to measure anything. All resulting volumes are bounded to 0.1–100,000 mL. Existing custom weights are ignored when migrating preferences.

Legacy `grams` and USDA links in seed records are historical provenance only. They are no longer used to determine comparisons, and the resolver no longer calls USDA.

## Count and illustration

Count = estimated baby volume / estimated whole-item volume, rounded to a tenth below ten items and a whole item thereafter. Tiny quantities remain explicitly below 0.1. The renderer creates one individual instance per whole item, plus a partial instance when needed. A deterministic contact simulation places and depth-sorts most piles. Natural overlap can hide portions of pieces behind others.

Pineapple uses a fixed scale based on fruit width, with upright fruit at the back of a tray and any cut piece at the front. A slice depicts one tenth. Smaller pieces scale in three dimensions by the cube root of the volume ratio. A distinct half and cut faces on varying heights of rind depict larger portions. The drawings approximate shape and perspective. The numeric comparison uses the volume ratio throughout. Air between items and the container are not included in the summed produce volume.

The pile contact model uses equivalent-volume spheres; each illustrated item is sized using its estimated longest outer dimension. The approximate scale bar follows that same scene scale. Actual produce has a different shape and varies in size. Sources checked 2026-11-26.
