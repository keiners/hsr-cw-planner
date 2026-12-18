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
- [Bilibili HSR Wiki — Currency Wars character list](https://wiki.biligame.com/sr/角色一览（货币）) — use the **入画奇航 (In-Paint Journey)** section for this version 4.7 season.
- Each character page has separate positioning for 入画奇航 and 零和博弈 (Zero-Sum Game). Never use the Zero-Sum Game value for this dataset.
- Map 前台 to `onField`, 后台 to `offField`, and 前后台 to `both`.
- The main roster page has had stale snapshots. Prefer the character-specific page and verify the section heading before copying a position.
- Characters without a verifiable In-Paint Journey position remain without a positioning value.

## Character role source
- [Bilibili HSR Wiki — Currency Wars character list](https://wiki.biligame.com/sr/角色一览（货币）) — per-character tags `输出` (DPS), `辅助` (Support), and `治疗` (Healer). The current indexed snapshot is dated 2026-11-13.
- `护盾` (Shield) is a separate source category and is not represented in the current role model.
- Character `roles[]` contains one or two of `DPS`, `Support`, and `Healer`. Characters with only the Shield category have no `roles` value.


## Conditional Bonds and summoned characters
- `selectableBonds[]` lists Bond options that a player can assign to a character. These are not native Bonds and must not count as simultaneously active memberships.
- `summonedBy` links an automatically generated character to its selectable character. Characters with this field are not independent roster selections and do not consume a lineup slot.
- Dan Heng • Imbibitor Lunae can select Summon, Combo, Heal, or Counter. Dan Heng • Permansor Terrae is summoned by him and retains the Twin Dragons' Call membership.
- Character roles include `Shield` alongside `DPS`, `Support`, and `Healer`. Aventurine and Imbibitor Lunae have both `DPS` and `Shield`.
