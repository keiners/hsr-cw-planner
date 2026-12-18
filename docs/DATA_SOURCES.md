# Currency Wars data sources

## Current snapshot
- Game mode: Honkai: Star Rail â€” Currency Wars
- Season: Voyage Into the Canvas
- Version label in source snapshot: 4.7
- Snapshot date: 2026-12-18
- Scope: 60 named characters and 34 Bonds (12 faction, 11 school, 11 independent)

## Sources from the imported research snapshot
- [AstraVoy â€” Currency Wars Bonds](https://astravoy.net/hsr/currency-wars) â€” roster, recruitment costs, Bond descriptions, and thresholds.
- [Icy Veins â€” Currency Wars Bonds Guide](https://www.icy-veins.com/honkai-star-rail/currency-wars-bonds) â€” secondary cross-check.
- [HoYoLAB â€” season announcement](https://www.hoyolab.com/article/47271769?reply=1) â€” official season/update context.
- [BitTopup â€” Currency Wars overview](https://bittopup.ru/en/article/currency-wars-voyage-into-the-canvas-bond-link) â€” secondary context.

## Important data quality caveats
This dataset was imported from a research snapshot. It is a starting point, not a guarantee that every detail matches the live game client.
- Verify roster, costs, Bond membership, and thresholds against the current game before relying on them.
- Some source descriptions provide incomplete numerical effects. Missing values were not inferred.
- Some independent Bonds have a fixed character roster and appear in the Bond filters. Other independent Bonds have no fixed roster and are not currently simulated.
- Bond activation in the planner currently uses listed roster membership and threshold counts. It does not simulate every special Bond mechanic.
- Keep source URLs and the snapshot date updated whenever the dataset is refreshed.

## Data format
The app loads `public/data/currency-wars.json` as plain JSON. Keep this file readable and editable.
- `characters[]`: stable `id`, `name`, `cost`, Bond ID list, and optional `positioning`.
- `positioning`: `onField`, `offField`, `both`, or `unknown`. These values describe valid Currency Wars positions.
- `bonds[]`: stable `id`, `name`, `type`, `members`, `thresholds`, and effect descriptions.

## Positioning source
- [Bilibili HSR Wiki â€” Currency Wars character list](https://wiki.biligame.com/sr/è§’è‰²ä¸€è§ˆï¼ˆè´§å¸ï¼‰) â€” character-by-character position assignments. The imported values map å‰å° to `onField`, åŽå° to `offField`, and å‰åŽå° to `both`.
- Characters absent from that table remain without a positioning value. Do not infer missing assignments.