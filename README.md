# HSR Currency Wars Planner

A personal lineup planner for Honkai: Star Rail Currency Wars.

## Current features
- One lineup with 4 on-field and 9 off-field slots.
- Search characters by name.
- Filter by recruitment cost.
- Select multiple Bond filters with ANY / ALL matching.
- Add characters by click or drag-and-drop.
- Move characters between on-field and off-field.
- Live Bond counts, threshold progress, and available effect descriptions.
- Responsive dark interface inspired by the in-game Currency Wars UI.

## Development
Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Validate the game data:

\`\`\`bash
npm run validate:data
\`\`\`

Create a production build (includes data validation):

```bash
npm run build
npm run preview
```

## Data notes
The initial dataset targets Currency Wars version 4.7. The game data is stored as a gzip-compressed Base64 text file in `public/data/currency-wars.json.gz.b64` and decompressed in the browser.

The current Bond calculations cover Bonds with explicit character rosters and count thresholds. Special conditional Bonds without a fixed roster are not simulated yet. Verify game data against the live game before relying on it as authoritative.

See [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) for source links and data-quality caveats.

## Future
Emblem support is anticipated. The domain types reserve optional Emblem-granted Bonds on characters and lineup slots. Emblems can be added later without redesigning the lineup model.
