# Kilbride Systems

**Find where major infrastructure can actually be built.**

Kilbride Systems is an open intelligence database of Scottish infrastructure
sites — grid, generation, storage, land and planning — with every fact
attached to its source and every uncertainty kept visible. It is not a
marketing site; it is a researcher's working file, made public.

This repository contains both the research data (machine-readable, in
`/data`) and the website that presents it (`/web`).

## Quick start — run the website locally

The site is fully static (no build step, no server-side code, no database
server). From the repository root:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000/web/index.html**.

(Any static file server works — `npx serve .`, `php -S localhost:8000`, etc.
The only requirement is that `/web` and `/data` are served from the same
root, since the frontend fetches `../data/...` relative to itself. Opening
`web/index.html` directly from disk with `file://` will not work, because
browsers block `fetch()` against local files for security reasons.)

The map tiles and the Leaflet mapping library are loaded from public CDNs, so
an internet connection is required to see the map — the search bar and the
site table work fully offline once the page itself has loaded.

## File structure

```
/data
  /schema/          Field-by-field documentation of the site record format
    SCHEMA.md        Human-readable schema reference
    site.schema.json JSON Schema (machine-readable)
  /sites/            One JSON file per KIB record — the actual research data
    KIB-0001.json    Hunterston
    KIB-0002.json    Whitelee
    KIB-0003.json    Spango Valley
  index.json         GENERATED manifest of all sites (do not hand-edit — see below)

/methodology
  README.md          Kilbride's research methodology and confidence-category rules

/research
  TRANSFER_LOG.md    Exactly what was transferred from prior research, and what wasn't (and why)
  OPEN_QUESTIONS.md  Aggregated "further investigation" items across all loaded sites

/scripts
  build_index.py     Regenerates /data/index.json from everything in /data/sites/

/web
  index.html         Homepage — map, search, site table
  site.html           Site detail page template (reads ?id=KIB-XXXX)
  methodology.html    Methodology, rendered
  about.html           About / roadmap
  /css/style.css      Shared stylesheet (light/dark, badges, layout)
  /js/data.js          Shared fetch + badge-rendering helpers
  /js/app.js           Homepage logic (map, search, table)
  /js/site.js          Site detail page logic
  /js/theme.js         Manual dark/light toggle
```

## Architecture

**The data is completely separate from the website.** The website contains
no hardcoded site content anywhere — every fact on every page is fetched at
runtime from `/data/sites/*.json`. This is the answer to the requirement that
new KIB records can be added without rebuilding the site:

1. `/data/sites/KIB-XXXX.json` — one file per site, the source of truth.
2. `/data/index.json` — a **generated** manifest (id, name, coordinates,
   status, and a flattened search-text blob per site) that the homepage
   reads to build the map and the search index, without needing to fetch
   every full site file up front. `scripts/build_index.py` builds this file
   by scanning `/data/sites/`.
3. The homepage (`web/index.html` + `web/js/app.js`) reads only
   `index.json`.
4. A site page (`web/site.html?id=KIB-0001` + `web/js/site.js`) fetches the
   one full record it needs, `data/sites/KIB-0001.json`, and renders every
   section of the schema dynamically.

There is no build tool, no compiler, no package manager dependency for the
website itself — it is plain HTML/CSS/JS, deliberately, so it stays easy to
maintain by hand. The only external dependency is the Leaflet mapping
library and OpenStreetMap tiles, loaded from public CDNs at runtime.

## Adding a new KIB record (e.g. KIB-0004 onward)

1. Create `data/sites/KIB-0004.json`, following the structure documented in
   `data/schema/SCHEMA.md` (and matching the shape of the existing
   `KIB-0001.json`–`KIB-0003.json` files, which are the clearest working
   examples). At minimum it needs `id`, `name`, `site_type`, `location`,
   `coordinates`, `current_status`, and `sources` — everything else is
   optional and should simply be omitted (not stubbed) if not yet
   researched.
2. Run:
   ```bash
   python3 scripts/build_index.py
   ```
   This regenerates `data/index.json`. It also prints a warning next to any
   site missing coordinates, since that site won't appear on the map (it
   will still be searchable and have its own page).
3. Refresh the website. No other step is required — the new site is now
   searchable, mapped (if it has coordinates), and has a working page at
   `site.html?id=KIB-0004`.
4. Commit both the new `data/sites/KIB-0004.json` and the regenerated
   `data/index.json`.

If you're unsure how to structure a field, copy the closest matching field
from an existing record rather than inventing a new shape — consistency
across records matters more than any single field being perfectly named.

### Adding source URLs later

The three records currently loaded do not have source URLs (see
`research/TRANSFER_LOG.md` for why — the original research passes didn't
capture them). To add one, set the `url` field on the relevant entry in that
site's `sources` array in its JSON file; the site page will automatically
turn it into a clickable link instead of showing "no URL on record".

## Data integrity model

Every fact in the database carries one of six confidence categories,
rendered as a coloured badge everywhere it appears:

| Badge | Meaning |
|---|---|
| **Verified** | Independently corroborated |
| **Developer claim** | Stated only by the project's own promoter |
| **Secondary source** | Not yet cross-checked against a primary document |
| **Conflicting sources** | Sources disagree — both versions are kept |
| **Derived by Kilbride** | Calculated/inferred, not stated by any source |
| **Unknown** | Not established by any source found |

See `methodology/README.md` and `data/schema/SCHEMA.md` for full definitions
and the rules that keep this distinction meaningful (e.g. why physical grid
infrastructure is never treated as evidence of confirmed available
capacity).

## Status of this build

- **3 KIB records loaded**: KIB-0001 Hunterston, KIB-0002 Whitelee, KIB-0003
  Spango Valley — the complete set of research supplied so far. No sites
  were invented to populate the map.
- See `research/TRANSFER_LOG.md` for a full account of what was transferred
  and what could not be (referenced-but-not-supplied sites, missing source
  URLs, etc).
- This is a deliberately minimal MVP proving the database concept — see
  `web/about.html` for the intelligence-layer roadmap (grid capacity,
  curtailment, fibre, water, environmental constraints, and more), which is
  explicitly *not* built yet.
