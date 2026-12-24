// Whole item mL only. See SOURCES.md for sample selection and derivations.
// No portions in grams, juice volumes, serving sizes, bunches or packed cups.
const scan = "https://pmc.ncbi.nlm.nih.gov/articles/PMC10073754/";
const citrus =
  "https://nodaiweb.university.jp/jafps/magazine/pdf/41-3.pdf#page=19";
const reference = (ml: number, label: string, url: string) => ({
  ml,
  label,
  url,
});
const single = (ml: number) =>
  reference(ml, "Single-item study mean, Table 2", scan);
export const references = new Map(
  Object.entries({
    pineapple: reference(
      1420,
      "Shamsudin et al. (2023), Table 1, water displacement",
      "https://dergipark.org.tr/en/download/article-file/3441857",
    ),
    apple: single(187),
    avocado: single(222),
    banana: single(210),
    carrot: single(49),
    cucumber: single(391),
    peach: single(124),
    pear: single(157),
    feijoa: reference(
      48,
      "Midpoint of regional fruit volume means, Graph 6",
      "https://bsu.ge/text_files/ge_file_7602_2.pdf#page=60",
    ),
    loquat: reference(
      43.01,
      "Mean of six cultivar volumes, Table 1",
      "https://www.mdpi.com/2311-7524/11/12/1445",
    ),
    strawberry: reference(
      12.38,
      "Mean of two strawberry cultivar means, Table 3",
      "https://doi.org/10.1515/ata-2015-0001",
    ),
    blueberry: reference(
      1.2,
      "Midpoint of harvest means, Table 3",
      "https://www.sciencedirect.com/science/article/pii/S0925521423002910",
    ),
    grape: reference(
      4.15,
      "Mean volume of a single berry",
      "https://doi.org/10.1080/09064710.2017.1285959",
    ),
    orange: reference(172.7, "Medium navel, Table 4", citrus),
    mandarin: reference(131.6, "Medium Ponkan, Table 4", citrus),
    kiwi: reference(
      66.52,
      "Hayward cultivar mean",
      "https://pubmed.ncbi.nlm.nih.gov/17710584/",
    ),
    potato: reference(
      112.96,
      "Medium Spunta tuber, Table 2",
      "https://www.researchgate.net/publication/371469921_SOME_PHYSICAL_MECHANICAL_AND_CHEMICAL_PROPERTIES_OF_POTATO_TUBERS_SPUNTA_VARIETY",
    ),
    mango: reference(
      246.16,
      "Alphonso, Table 3",
      "https://krishikosh.egranth.ac.in/server/api/core/bitstreams/e4f0bb13-7620-4f6b-b29e-75c71a88d9ae/content#page=50",
    ),
    watermelon: reference(
      8391.67,
      "Midpoint of observed watermelon volume range",
      "https://bu.edu.eg/portal/uploads/Agriculture/Agricultural%20Engineering/1225/publications/Elsayed%20Gomaa%20Elsayed%20Khater_watermelon%20final%20MJ.pdf",
    ),
    "dragon-fruit": reference(
      309.77,
      "Dragon fruit trial T8, Table 3",
      "https://geneticsmr.com/index.php/gmr/article/download/4820/3069#page=4",
    ),
  }),
);
