# Currency Wars data sources

## Current snapshot
- Game mode: Honkai: Star Rail — Currency Wars
- Season: Voyage Into the Canvas
- Version label in source snapshot: 4.7
- Snapshot date: 2026-12-18
- Scope: 60 named characters and 34 Bonds (12 faction, 11 school, 11 independent)

## Sources from the imported research snapshot
- [AstraVoy — Currency Wars Bonds](https://astravoy.net/hsr/currency-wars) — roster, recruitment costs, Bond descriptions, and thresholds.
- [Icy Veins — Currency Wars Bonds Guide](https://www.icy-veins.com/honkai-star-rail/currency-wars-bonds) — secondary cross-check.
- [HoYoLAB — season announcement](https://www.hoyolab.com/article/47271769?reply=1) — official season/update context.
- [BitTopup — Currency Wars overview](https://bittopup.ru/en/article/currency-wars-voyage-into-the-canvas-bond-link) — secondary context.

## Important data quality caveats
This dataset was imported from a research snapshot. It is a starting point, not a guarantee that every detail matches the live game client.
- Verify roster, costs, Bond membership, and thresholds against the current game before relying on them.
- Some source descriptions provide incomplete numerical effects. Missing values were not inferred.
- Some independent Bonds have a fixed character roster and appear in the Bond filters. Other independent Bonds have no fixed roster and are not currently simulated.
- Bond activation in the planner currently uses listed roster membership and threshold counts. It does not simulate every special Bond mechanic.
- Keep source URLs and the snapshot date updated whenever the dataset is refreshed.

## Data format
The app loads `public/data/currency-wars.json.gz.b64`. Decode the Base64 text and decompress gzip to inspect the JSON. The normalized data contains:
- `characters[]`: stable `id`, `name`, `cost`, and Bond ID list.
- `bonds[]`: stable `id`, `name`, `type`, `members`, `thresholds`, and effect descriptions.

The runtime currently downloads this small static text asset and decompresses it with the browser's native `DecompressionStream` API.
