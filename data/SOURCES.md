# Starter produce data

Verified against the USDA FoodData Central API on 2026-11-24. All records are SR Legacy. These are representative household portions, not universal weights for the produce.

**The weights describe edible portions.** For example, a banana is weighed without its peel, an avocado without skin or pit, and an apple excludes refuse such as its core. The UI must disclose this basis. Artwork depicts the recognizable produce, not a literal weighing measurement. Broccoli is one stalk, not one whole head or bunch.

USDA data are public domain / CC0 1.0. Source: U.S. Department of Agriculture, Agricultural Research Service, FoodData Central. The project’s artwork and code have separate licensing.

- [API guide and licensing](https://fdc.nal.usda.gov/api-guide/)
- [Portion and weight documentation](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/)

| Item           | Grams per item | Original USDA household portion                  | FDC record                                                   |
| -------------- | -------------: | ------------------------------------------------ | ------------------------------------------------------------ |
| strawberry     |             18 | 1 large (1-3/8" dia): 18 g                       | [167762](https://fdc.nal.usda.gov/food-search/?query=167762) |
| blueberry      |           1.36 | 50 berries: 68 g                                 | [171711](https://fdc.nal.usda.gov/food-search/?query=171711) |
| apple          |            182 | 1 medium (3" dia): 182 g                         | [171688](https://fdc.nal.usda.gov/food-search/?query=171688) |
| banana         |            118 | 1 medium (7" to 7-7/8" long): 118 g              | [173944](https://fdc.nal.usda.gov/food-search/?query=173944) |
| orange         |            131 | 1 fruit (2-5/8" dia): 131 g                      | [169097](https://fdc.nal.usda.gov/food-search/?query=169097) |
| carrot         |             61 | 1 medium: 61 g                                   | [170393](https://fdc.nal.usda.gov/food-search/?query=170393) |
| potato         |            213 | 1 Potato medium (2-1/4" to 3-1/4" dia): 213 g    | [170026](https://fdc.nal.usda.gov/food-search/?query=170026) |
| mango          |            336 | 1 fruit without refuse: 336 g                    | [169910](https://fdc.nal.usda.gov/food-search/?query=169910) |
| broccoli stalk |            151 | 1 stalk: 151 g                                   | [170379](https://fdc.nal.usda.gov/food-search/?query=170379) |
| grape          |            4.9 | 10 grapes: 49 g                                  | [174683](https://fdc.nal.usda.gov/food-search/?query=174683) |
| avocado        |            201 | 1 avocado, NS as to Florida or California: 201 g | [171705](https://fdc.nal.usda.gov/food-search/?query=171705) |
| artichoke      |            128 | 1 artichoke, medium: 128 g                       | [169205](https://fdc.nal.usda.gov/food-search/?query=169205) |

Blueberries use 68 g / 50 berries = 1.36 g per berry. Grapes use 49 g / 10 grapes = 4.9 g per grape. No cup-to-item conversion was used.

The starter catalog intentionally labels portion size rather than pretending that all produce has one exact weight. Synonyms resolve to these documented portions; unfamiliar cultivars and sizes should be clarified or supplied as a custom weight.

USDA’s current direct food-detail URLs returned HTTP 404 during verification. Source links therefore use the working Food Search page with the exact FDC ID. Values above were retrieved directly from the primary USDA `/fdc/v1/foods` API, not scraped from third-party nutrition sites.
