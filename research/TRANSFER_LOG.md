# Research Transfer Log

This document records exactly what was transferred from the prior Kilbride
Systems research conversation into this repository, how it was transferred,
and — per the task requirements — what could **not** be transferred, and why.

## What was received

Three PDF exports, uploaded directly to this session on 2026-08-09:

| File | Site | KIB ID |
|---|---|---|
| `a2799640-KIB0001Hunterston.pdf` | Hunterston | KIB-0001 |
| `3f323b6f-KIB0002Whitelee.pdf` | Whitelee | KIB-0002 |
| `6252937e-KIB0003SpangoValley.pdf` | Spango Valley (former IBM site), Greenock | KIB-0003 |

Each PDF was a complete, structured research dossier (Identification, Why It
Matters, Land, Grid, Power/Generation, Planning, Connectivity, Water,
Community/Social Licence, Other Infrastructure, Development Activity Timeline,
Kilbride Derived Data, Opportunities, Constraints/Risks, Kilbride Intelligence
Summary, Source Register) ending with the marker `KIB-000X COMPLETE — WAITING
FOR NEXT SITE`.

## What was transferred

**All three records were transcribed in full, preserving every fact, status
label, source attribution, discrepancy, and unknown**, into:

- `data/sites/KIB-0001.json`
- `data/sites/KIB-0002.json`
- `data/sites/KIB-0003.json`

Nothing was simplified away, no unknown was converted into an assumption, and
every noted contradiction between sources was preserved as a contradiction
(not resolved, not averaged) — for example:

- KIB-0001: the 320-acre vs. "over 350 acres" Hunterston PARC land-area
  discrepancy; the 84ha vs 88.16ha Eneus Energy site-area discrepancy.
- KIB-0002: the 55km² vs 83km² Whitelee site-area discrepancy; the 124 vs 140
  turbine-count discrepancy for the repowering baseline.
- KIB-0003: the "IBM exited by 2016" vs "IBM left in 2017" discrepancy.

The site schema (`data/schema/SCHEMA.md`) and the confidence-category system
(VERIFIED / DEVELOPER CLAIM / SECONDARY-SOURCED / CONFLICTING SOURCES /
DERIVED BY KILBRIDE / UNKNOWN) were reverse-engineered directly from the
consistent structure and status labels used across all three source
documents, so the website's data model matches the original research's own
methodology rather than imposing a new one.

## What could NOT be transferred, and why

This transfer is **only as complete as the three files provided**. The
following are referenced *inside* the three transferred records but were not
themselves supplied, and so could not be transferred:

1. **KIB-0004 through KIB-0010 (and beyond).** The source documents refer
   repeatedly to a wider "batch" — e.g. KIB-0001's source register mentions
   cross-site naming-collision observations "flagged generically in the
   KIB-0001–0010 batch cross-site observations"; KIB-0002 references
   "Ravenscraig (KIB-0006)"; KIB-0003 references "Auchtertool, South Gyle,
   and Larbert" as sites with mass-objection patterns. These site IDs and
   names are known to exist in the wider Kilbride research, but **no
   dossier file for any of them was provided in this session**, so none of
   them could be transferred or added to this database. They are not
   invented or stubbed here — they simply do not appear on the site.
2. **A list of Scotland's existing small data-centre operators**
   (referenced in KIB-0003 as "DataVita, Asanti & Atos, Pulsant, IOmart,
   CenterServ, Lumen — are all located elsewhere per earlier batch
   research") — mentioned but not supplied as its own record or dataset.
3. **Source URLs.** None of the three source registers in the supplied PDFs
   included hyperlinks — only title, organisation, date, and
   primary/secondary classification. Every `url` field in
   `data/sites/KIB-000X.json` was therefore `null` on initial transfer. This
   has since been **backfilled**: each of the 52 sources across the three
   records was independently searched for and its real URL verified against
   title/organisation/date before being added, rather than transferred from
   the original PDFs (which never had them). 51 of 52 were matched with
   high or medium confidence; medium-confidence matches carry a visible
   `url_confidence_note` in the record and on the site page. One source
   (KIB-0001 S2, "Hunterston A / B nuclear power station") was deliberately
   left `url: null` because no single Wikipedia article corresponds to that
   combined title — separate A and B articles exist, and picking one would
   misrepresent what the record cites.
4. **An original, standalone methodology/schema document**, if one exists in
   the other conversation. None was supplied. `data/schema/SCHEMA.md` and
   `methodology/README.md` in this repository are **reconstructions**,
   inferred from the consistent patterns, section structure, and explicit
   in-text rules ("per the schema rule," "per the 'never hide uncertainty'
   rule") repeated across all three supplied records — not a verbatim copy
   of an original methodology file, because none was received.
5. **Any images, maps, GIS shapefiles, or diagrams.** The three PDFs were
   text/table content only; no visual assets were included.
6. **Any site records beyond KIB-0003** that may exist in the other
   conversation but were not exported/attached to this session.

## Second transfer batch (KIB-0005, KIB-0006, KIB-0007)

Three further PDF dossiers were supplied and transcribed in full, following
the same rules as the first batch — no invented values, no resolved
contradictions, no coordinates guessed where only a postcode or grid
reference was sourced:

- `data/sites/KIB-0005.json` — Auchtertool (Cato Data Centre), Fife. The
  best-documented single application in the dataset so far: a live planning
  reference (26/01243/PPP), a developer-claimed Gate 2 grid position and
  600MW capacity figure (both flagged as unverified developer claims, not
  upgraded), and extensive sourced community opposition.
- `data/sites/KIB-0006.json` — Haspielaw Farm Data Centre, South
  Lanarkshire. Deliberately the thinnest record in the dataset: a precise
  postcode and a named developer (Apatura) are essentially all that is
  known. The ~250MW figure is explicitly a campaign group's own outside
  estimate, not a developer claim, and is labelled as such.
- `data/sites/KIB-0007.json` — Coalburn BESS Cluster, South Lanarkshire.
  Three separately-owned, separately-consented battery storage projects
  (Coalburn 1, Coalburn 2, Carlisle Road BESS) grouped under one KIB record
  because they share a grid cluster — following the same multi-project
  handling used for KIB-0001 Hunterston. Includes a Kilbride-derived finding
  that this cluster's combined ~1.2GW committed capacity likely accounts for
  most or all of the 1,030MW grid headroom referenced in the (not yet
  transferred) KIB-0004 record.

None of these three records include precise site coordinates — the source
dossiers themselves only had a postcode (Cato, Haspielaw) or an OS National
Grid reference for one of three Coalburn sub-projects (Carlisle Road BESS).
Rather than approximate or invent a lat/lng, `coordinates.primary` is left
`null` for all three, consistent with the schema rule that geographic
precision is never fabricated. This means these three sites will not appear
as markers on the homepage map, but do appear in search and the site table.
The raw OS grid reference for Carlisle Road BESS (NT 79334 41139) is
preserved as sourced text rather than converted to decimal coordinates, to
avoid introducing an unverified coordinate-transformation error.

All three records reference other KIB IDs not present in this database
(KIB-0004, KIB-0012) as grid-context cross-references from the original
research batch. These are referenced but not transferred, for the same
reason given above: no dossier file for them was supplied to this session.

## What this means for the live database

The website now contains six sites: **KIB-0001 Hunterston, KIB-0002
Whitelee, KIB-0003 Spango Valley, KIB-0005 Auchtertool, KIB-0006 Haspielaw,
KIB-0007 Coalburn BESS Cluster.** No other sites were invented to populate
the map or the database, per the task's explicit instruction not to do so.
KIB-0004 is referenced by name in KIB-0007 but was never supplied to this
session, so it does not exist in this database.

When further KIB dossiers are exported and supplied, follow the "Adding a
new KIB record" instructions in the root `README.md` — the architecture
requires no rebuild, only a new JSON file plus one script run.
