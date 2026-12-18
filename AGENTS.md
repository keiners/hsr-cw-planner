# HSR Currency Wars Planner — Agent Guide

## Project purpose
A personal, client-side lineup planner for Honkai: Star Rail Currency Wars. The primary workflow is to filter the available character roster by one or more Bonds, then add characters to one lineup and inspect live Bond progress.

## Product scope (v1)
- One lineup only. Do not add starting, mid-game, or final stages.
- Character roster is part of the lineup builder, not a separate character-browser product.
- Multi-select Bond filters are a core feature. Filters include faction, school, and independent Bonds that have an explicit character roster.
- Bond filter matching supports ANY (default) and ALL.
- Recruitment-cost filters and name search are included.
- Lineup has 4 on-field positions and 9 off-field positions.
- Add characters by click or drag-and-drop. Characters can move between lanes and be removed.
- Show live Bond counts, activation thresholds, and the effect text for the highest reached threshold.
- Use CSS character placeholders. Do not generate or fetch character portraits for v1.
- No backend, accounts, export/import, or cloud sync.
- Keep persistence out of the critical path. Local storage can be added as a later quality-of-life feature.

## Future-proofing: Emblems
Emblems are items that grant an additional Bond to a character. They are not part of v1 UI or gameplay.
- The domain types reserve an `Emblem` entity with an ID, name, and granted `bondId`.
- A lineup slot reserves `emblemIds?: string[]` for equipped Emblems.
- When Emblems are implemented, calculate effective Bonds as the union of the character's native Bonds and the Bond IDs granted by equipped Emblems.
- Keep Bond calculation centralized. Do not hard-code Bond membership checks throughout UI components.
- Emblem-granted Bonds must count toward Bond filters and activation thresholds once implemented.
- An Emblem can grant a Bond that the character does not natively possess. Do not mutate the shared character dataset when a user equips an Emblem.

## Tech stack
- React 18 + TypeScript (strict mode) + Vite.
- Plain CSS. No component library or CSS framework.
- No backend. Game data is loaded locally from `public/data/`.
- Use browser-native drag and drop. Avoid adding dependencies without a clear need.

## Repository structure
- `src/App.tsx`: Main planner UI and local lineup/filter state.
- `src/data.ts`: Loads the static JSON game dataset.
- `src/types.ts`: Shared domain types. Extend these for new game concepts.
- `src/styles.css`: Application styling and responsive layout.
- `public/data/currency-wars.json`: Editable game dataset.
- `index.html`: Vite entry HTML.

## Game data
The current dataset describes Currency Wars version 4.7, season "Voyage Into the Canvas". See `docs/DATA_SOURCES.md` for the source snapshot and verification caveats.
The editable dataset is `public/data/currency-wars.json`. It contains `version`, `season`, `characters[]`, and `bonds[]`.
- Character IDs and Bond IDs are stable lowercase slugs.
- Character `bonds[]` stores Bond IDs.
- Bond `members[]` stores character IDs.
- Character cost can be a number or an array of possible costs.
- Some independent Bonds have no fixed roster. Those are intentionally omitted from roster filters and roster-count activation until their special mechanics are modeled.
- Some source descriptions or thresholds have incomplete effect details. Do not invent missing mechanics.

## Domain rules and implementation notes
- Count each selected character once per Bond.
- A Bond threshold is active when selected member count is greater than or equal to its threshold count.
- The active effect is the effect attached to the highest reached threshold, if one exists.
- Do not assume every Bond is a simple roster-count mechanic. Some special/independent Bonds need explicit mechanics later.
- Keep all membership and threshold logic in reusable domain helpers when the logic grows.
- Preserve source attribution and update dates when refreshing the game dataset.

## Development
```bash
npm install
npm run dev
npm run build
npm run preview
```

## Agent workflow
1. Read this file before making changes.
2. Inspect the existing types and dataset before changing domain logic.
3. Keep v1 focused on the single-lineup workflow.
4. Run `npm run build` after code changes.
5. Do not claim a build passed unless it was actually run.
6. Update this file when architecture, product scope, data format, or domain rules change.
7. Keep changes small and explain any assumptions about game mechanics.
8. Do not add credentials, secrets, or private account data to the repository.

## Known limitations / follow-up work
- The current data set should be verified against the live game before treating it as authoritative.
- Bond activation currently uses the listed character roster and threshold counts. Conditional independent Bond mechanics are not simulated.
- Emblem UI and Emblem data are deferred. The type model reserves the extension points.
- Browser storage persistence is not yet implemented.
- Character portraits are placeholders by design.


## Character positioning metadata
- Characters can have `positioning: "onField" | "offField" | "both" | "unknown"`.
- This value describes where the character must be placed to retain Currency Wars Character Empowerment.
- The UI uses two stacked squares: top filled = on-field, bottom filled = off-field, both filled = either lane.
- Never infer this value from normal HSR roles or general team-building advice. It is Currency Wars-specific.
- Positioning is mode-specific. For the version 4.7 "Voyage Into the Canvas" dataset, use the `入画奇航` (In-Paint Journey) section on each character's Currency Wars wiki page.
- Do not copy the `零和博弈` (Zero-Sum Game) position. The same character can have different positions between modes.
- Map `前台` to `onField`, `后台` to `offField`, and `前后台` to `both`.
- Use `unknown` until a current In-Paint Journey character record or reliable source verifies the position.
- Keep the indicator visible on roster cards and selected lineup cards.


## Character hover details and role metadata
- Hovering or keyboard-focusing a character in the roster or lineup reveals all native Bonds assigned to that character.
- Each Bond detail shows its type, description, and listed threshold effects.
- Keep the detail panel data-driven. Do not duplicate Bond descriptions in character records.
- The optional `Character.roles` field reserves future classification values: `DPS`, `Support`, and `Heal`.
- A character can have one or two roles. Do not populate role data until classifications are verified.
- The hover detail layout has a separate Roles section that appears only when role data exists.
