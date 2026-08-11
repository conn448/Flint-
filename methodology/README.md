# Kilbride Systems — Research Methodology

## What Kilbride Systems is

Kilbride Systems is an infrastructure intelligence database. Its core product
question is:

> **"Find where major infrastructure can actually be built."**

Scotland has a lot of public and semi-public information about grid capacity,
land, generation, planning history and community reaction to major
developments (data centres, battery storage, wind, nuclear decommissioning,
ports, and more) — but it is scattered across regulator filings, developer
press releases, trade press, local news, campaign groups and council records.
Kilbride's job is to pull that together per site, keep every claim attached to
its source, and be explicit about what is actually confirmed versus merely
claimed, versus simply unknown.

Kilbride is **not** a lead-generation or marketing site for developers. It is
closer to an open-source intelligence (OSINT) product: a researcher's working
file, made public, with its uncertainty intact.

## The problem it solves

Anyone trying to answer "where could a large new electricity load (or a large
new generation/storage asset) actually be sited in Scotland?" currently has to:

1. Know that a site exists at all (many proposals are not yet widely reported).
2. Separate what a developer *says* about grid/water/land availability from
   what is independently confirmed.
3. Reconcile disagreeing figures (site areas, turbine counts, exit dates) that
   different sources report differently, without either paper covering it up
   or arbitrarily picking one number.
4. Track a site's status over time — a research pass done today can be wrong
   tomorrow, or was wrong yesterday because a proposal existed but wasn't
   found (see KIB-0001 Hunterston's identification note: an earlier pass
   stated no data centre proposal existed at the site; a later, deeper pass
   found one — an explicit correction, not silently overwritten).

Kilbride's database exists to do this work once, transparently, per site, and
keep doing it as sites change.

## Confidence categories (the core methodology)

Every fact in a Kilbride record carries one of the following statuses. See
`/data/schema/SCHEMA.md` for the full definitions used throughout the site
records. In summary:

- **VERIFIED** — independently corroborated.
- **DEVELOPER CLAIM** — stated only by the project's own promoter.
- **SECONDARY-SOURCED** — from a secondary source, not yet cross-checked
  against a primary/regulatory document.
- **CONFLICTING SOURCES** — two or more sources disagree; both are kept.
- **DERIVED BY KILBRIDE** — calculated/inferred by Kilbride, not stated
  directly by any source.
- **UNKNOWN** — not established by any source found. Displayed as such, never
  guessed at or silently omitted.

## Core rules that shape every record

These rules recur explicitly throughout the underlying research and are
treated as binding methodology, not just style:

1. **Never hide uncertainty.** If a research pass corrects an earlier one,
   the record says so explicitly (see KIB-0001), rather than quietly
   overwriting the earlier claim.
2. **Physical infrastructure ≠ confirmed available capacity.** A site having
   a 400kV substation nearby does not mean a new development has, or will
   get, a connection to it. Every grid section separates "infrastructure
   that exists" from "capacity confirmed as available," and marks the
   latter UNKNOWN when it hasn't been established.
3. **Developer claims are labelled, not upgraded.** Even highly specific,
   technical, internally-consistent developer figures (e.g. Highview's own
   storage specs) are kept labelled as developer-sourced unless
   independently corroborated — the record may note that a claim is
   *treated as high-confidence* because of its specificity, without
   re-labelling it VERIFIED.
4. **Conflicts are shown, not resolved by guessing.** Where sources disagree
   (site areas, exit dates, turbine counts), both figures are recorded along
   with a note on the disagreement, rather than averaging or silently
   picking one.
5. **Geographic proximity is not evidence of resource availability.**
   Coastal proximity is not treated as evidence of usable water supply;
   nearby transmission infrastructure is not treated as evidence of spare
   capacity. This distinction is stated explicitly in multiple records.
6. **Derived data is always labelled `DERIVED BY KILBRIDE`**, including when
   a derivation was *not* possible — the record states why (usually:
   coordinates for one of the two points are unknown), rather than omitting
   the line entirely.
7. **A record documents what changed and what deserves further
   investigation.** Every record ends with an intelligence summary: what is
   known, what is still unknown, what changed since the last pass, and a
   ranked (max 5) list of what to investigate next.

## Site identification and IDs

Every candidate site is assigned a stable ID (`KIB-0001`, `KIB-0002`, …) in
the order it was first researched. The ID never changes. A record may cover
multiple legally and physically distinct projects under one place name (see
KIB-0001 Hunterston: nuclear decommissioning + port/marine yard + LDES +
proposed data centre, under four different ownership/developer structures) —
when that happens, the record says so explicitly rather than silently
picking one project to represent the site, because collapsing them risks
exactly the kind of conflation Kilbride's own research has caught external
trackers making (see KIB-0001, source S25).

Naming collisions with unrelated places are also flagged explicitly where
found (see KIB-0002 Whitelee vs. "Whitelee Moor," an unrelated nature reserve
150 miles away in Northumberland).

## Source classification

Every source cited in a record is classified Primary or Secondary, with a
brief note on why (e.g. "Primary (regulator)", "Secondary (trade press)",
"Secondary (campaign group, but sources primary planning-stage facts)").
Primary does not automatically mean more reliable for every purpose — a
developer's own site is a primary source for what the developer claims, but
not for whether that claim is independently true. The schema keeps these two
questions (source classification vs. claim status) separate for this reason.

## What this methodology deliberately does not do

- It does not average conflicting figures into a single "best guess" number.
- It does not treat "no evidence of opposition found" as "no opposition
  exists" — the difference is stated explicitly wherever it matters (see
  KIB-0001, Highview community section).
- It does not fill an UNKNOWN field with an inferred plausible value. Where
  Kilbride does make an inference (e.g. KIB-0002's note that Whitelee's
  curtailment history suggests the same underlying condition its thesis
  tests for may be present, even absent a confirmed co-location proposal),
  the record states plainly that this is an inference, not a sourced claim.
