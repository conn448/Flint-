# Kilbride Systems — Site Record Schema

This document explains, in plain English, what every field in a KIB site record
(`/data/sites/KIB-XXXX.json`) means. It is written so that someone who has never
seen Kilbride Systems before can understand the data model and start reading or
adding records immediately.

## What a "KIB record" is

A KIB record is one dossier on one candidate site for major infrastructure
development in Scotland (data centres, grid storage, generation, industrial
reuse, etc). Each record is Kilbride's accumulated research on that site: what
is confirmed, what is claimed but unverified, what sources disagree on, and
what is simply not known yet.

**A KIB record is not a marketing profile.** It is intelligence. Uncertainty,
contradictions and gaps are first-class citizens of the schema — they are not
bugs to be cleaned up before publishing.

## Site IDs

Every site has a stable ID of the form `KIB-0001`, `KIB-0002`, etc., assigned in
the order the site was first researched. The ID never changes, even if the
official project name changes, a proposal is withdrawn, or a site turns out to
contain multiple distinct projects (see KIB-0001 Hunterston, which covers four
separately-owned developments under one place name — the record says so
explicitly rather than splitting or hiding that fact).

## Data integrity / confidence categories

Every factual claim in Kilbride carries a **status**. The website visually
distinguishes these categories rather than presenting all information as
equally certain. The categories used throughout the source research (and
therefore throughout this schema) are:

| Category | Meaning |
|---|---|
| **VERIFIED** | Corroborated by an independent, credible source (often a regulator, transmission owner, or cross-checked reference) — or by multiple independent sources agreeing. |
| **DEVELOPER CLAIM** | Stated only by the project's own developer/promoter. May well be true, but has not been independently corroborated. Always labelled as such, never silently upgraded to VERIFIED. |
| **SECONDARY-SOURCED** | Reported by a secondary source (trade press, campaign group, local news, Wikipedia, etc.) rather than a primary/regulatory source, or not yet cross-checked against a primary document. |
| **CONFLICTING SOURCES** | Two or more sources disagree on the same fact. Both/all versions are preserved and the discrepancy is stated explicitly — Kilbride does not average, guess, or silently pick one. |
| **DERIVED BY KILBRIDE** | Calculated or inferred by Kilbride from other data (e.g. a distance between two coordinates), not stated directly by any source. Always labelled as derived. |
| **UNKNOWN** | Not established by any source found. Displayed as "UNKNOWN — not yet researched" rather than omitted or guessed at. |

A single fact can carry a compound status, e.g. `"VERIFIED (permission) / DEVELOPER CLAIM (investment and jobs figures)"` — the schema preserves this instead of forcing one label onto a mixed claim.

## Top-level fields

| Field | Meaning |
|---|---|
| `id` | The stable KIB ID, e.g. `"KIB-0001"`. |
| `name` | Short display name used in navigation, search results and map markers. |
| `official_name` | The fuller/official project or site name, with caveats if the naming itself is contested or ambiguous. |
| `alternative_names` | Other names the site is known by in sources — important for search and for avoiding naming-collision errors (see KIB-0002, "Whitelee" vs "Whitelee Moor"). |
| `site_type` | What kind of site/project this is, in the researcher's own words. |
| `location` | `description` (free text), `local_authority`, `region` — used for search and grouping. |
| `coordinates.primary` | The single best lat/lng to place the main map marker at. |
| `coordinates.points` | Every named coordinate found in the research (individual assets/boundaries), each with its own label and status — because a multi-asset site (like Hunterston) does not have one true coordinate. |
| `site_area` | Free text plus status, because area figures frequently conflict between sources — this field is not a single number. |
| `current_status` | Plain-English current status of the site/project(s). |
| `owner` | Who owns the underlying land — may be split across multiple parties. |
| `developer_operator` | Who is developing/operating each project on the site. |
| `identification_confidence` | How confident Kilbride is that this record correctly and completely identifies the site — includes any corrections to earlier research passes. |
| `why_it_matters` | The researcher's own summary of why this site is analytically interesting to Kilbride's core question. |
| `sections` | The structured infrastructure categories — see below. |
| `timeline` | Chronological list of dated events, each with a source. |
| `derived_data` | Calculations Kilbride has made from underlying data, clearly labelled `DERIVED BY KILBRIDE`, including cases where a calculation was *not* possible and why. |
| `opportunities` | Development opportunities identified from evidence — not speculation. |
| `constraints` | Constraints/risks, each with a `type` (e.g. KNOWN CONSTRAINT, POTENTIAL CONSTRAINT, DATA QUALITY CONSTRAINT) and its evidentiary `basis`. |
| `intelligence_summary` | The researcher's own top-level synthesis: strongest facts, most important unknowns, what changed recently, what deserves further investigation, and an overall confidence rating for the record as a whole. |
| `sources` | The full source register for this site (see below). |

## `sections` — infrastructure categories

Each site record structures its infrastructure findings under fixed categories,
matching Kilbride's research methodology:

- **land** — ownership, area, designations, planning history of the land itself
- **grid** — transmission/distribution infrastructure, substations, connection status, capacity (physical infrastructure is always kept separate from *confirmed available capacity* — having a substation nearby is not the same as having spare capacity, and the schema never conflates the two)
- **power_generation** — generation/storage assets on or near the site
- **planning** — applications, consents, refusals, policy basis
- **connectivity** — fibre, road, rail, port
- **water** — supply, cooling/process water, flood risk
- **community** — independent/community evidence kept separate from developer claims
- **other_infrastructure** — anything not covered above (historical assets, etc.)

Each item within a section carries its own `status` and `source` — statuses are
not applied at the section level, because a single section routinely mixes
VERIFIED and UNKNOWN and DEVELOPER CLAIM facts side by side.

## `sources`

Each source has:

| Field | Meaning |
|---|---|
| `source_id` | Short ID (e.g. `S1`), referenced by facts elsewhere in the record. |
| `title` | Title of the document/page. |
| `organisation` | Publishing organisation. |
| `date` | Publication date, if known. |
| `classification` | Primary or Secondary, with a note on why (e.g. "Primary (regulator)", "Secondary (trade press)"). |
| `claims_supported` | What this source is cited for in the record. |
| `url` | Source URL. Not present in the original research pass (see the Transfer Log) — backfilled afterwards by independently searching for and verifying each source's real page. Left `null` where no confident match could be found; never guessed. |
| `url_confidence_note` | Optional. Present only when a backfilled `url` is a medium- (not high-) confidence match — e.g. matched by title/topic but not independently re-fetched to confirm. Shown in the UI as a caveat next to the source. |

## `/data/index.json`

This is a generated manifest, not a source of new information. It is built by
`scripts/build_index.py` from every file in `/data/sites/`, and lists each
site's id, name, coordinates, status, site type and a short search-relevant
summary. The website reads only `index.json` for the homepage map/search, and
fetches the full `KIB-XXXX.json` record only when a user opens that site's
page. Adding a new site means adding one JSON file and re-running the build
script — see the root `README.md` for the exact steps.
