# Changelog
All changes to this branch are logged here, newest first.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Rules: DOCS-STANDARD.md §9.

## [Unreleased]

### Added
- `tools/sync_spiderweb.py` — derived spiderweb cache (`data/spiderweb.json`) from the Cedwyn Spiderweb sourced nodes/edges: stats, response patterns, gap questions with settling-record prompts, sourced nodes/edges and settling-record candidates. Read-only; requires `SPIDERWEB_KEY` (or `CEDWYN_SPIDERWEB_KEY`); leaves the cache untouched on failure.
- Dashboard home gauge `SPIDERWEB GAPS` (count of spiderweb gap questions) with a detail modal listing each gap, its evidence level, settling-record prompt and source. Build copies `data/spiderweb.json` to `public/data/spiderweb.json`.

### Changed
- `build.py` now also copies `data/spiderweb.json` to the build output alongside `data/central.json`.

## [docs-0.7.0] - 2027-01-01

### Fixed
- Docs splash is gauges and bar graphs only: seven PDF/collection gauges (Documents, With PDF, Without PDF, Current PDFs, Archived Editions, Collections, Data/Stale) and five bar panels; every gauge and bar opens a modal listing its documents. Scatter plot and source line removed.
- Dashboard assets (`/docs/dashboard.js`, `/docs/dashboard.css`) are now inlined into the generated dashboard page (`_theme-docs/build.py` `dashboard_page`), so the gauges and bars render even when the separate asset files 404 on a stale or custom deployment.
- Removed an orphan CSS declaration block after `.dash-bar-value` in `_theme-docs/landing/dashboard.css`.
- Removed the unused scatter-plot keyboard branch (`circle[data-doc-id]`) from `_theme-docs/landing/dashboard.js`.

### Added
- `ghf_guides/witness_consentpacks` v0.1.0 (en) — new Guides segment; separate witness recording consent packs for Mary Godfrey and Branwen Sloper.
- `agent.md` — rigid SOP (PR only, no parallel PR/preview/redeploy, preview before deploy, CHANGELOG + README + agent.md in the same PR, re-release +0.0.1 after merge, 4 h idle auto-merge rule), rollback plan and blocker list.
- EV-0629: a dated research lead index for the 1792–1815 archival catalogue references. The entry records six catalogue links, the provisional Llandough location match, CP 40/3892 as a search hypothesis and EV-0215 as the 1841 tithe counter-check. No underlying archival item is presented as examined.

### Changed
- Docs home (`/docs/`) is now a metadata-only dashboard from `docs.json` and the read-only central cache; the former collection menu moves to `/browse/`.
- Selecting a gauge opens its metric breakdown; selecting a bar filters to its records; selecting a plot point opens that document's metadata. The generic Docs URL dialog is replaced by data-specific detail panels.
- Dashboard page no longer depends on external `dashboard.css`/`dashboard.js` files; styles and script are embedded in the generated HTML.

## [docs-0.6.0] - 2026-10-23

### Added
- Catalogue ID on every document (DOCS-STANDARD v1.5.0 §3.2): `"catalogue"` in doc.json, at the start of the title (H1, menus,
  sidebar) and in the PDF file names (§2.7) — EV-NNNN, MR-NNNN, WIKI-NNNN (the Legal Wiki page ID), RES-NNNN, TEST-NNNN.
  `build.py --check` checks the format, that each ID is used once and that the title starts with it.
- PDFs open in an in-page dialog (§7.4, `_static/docs-modal.js`, pdf.js): the red version buttons, "This version (PDF)", older
  versions and PDF links in the text. The files stay in wayback; "Open in new tab" sits beside the close button.

### Changed
- Current-version PDFs are published again under the new names, with the catalogue ID (same files, same bytes); the names they
  had before stay in wayback unchanged.

## [docs-0.5.0] - 2026-10-23

### Added
- `ghf_wiki` — Wiki pages: 268 Legal Wiki pages that are not evidence entries, one document each (`ghf_wiki/<group>_<page>`,
  v1.0.0, en), in bands: timelines and chronologies, title chain and history, people and organisations, legal analysis,
  institutional reviews, correspondence logs, reports, registers and indexes, questions and answers, other pages.
- `ghf_research` — Research: the 231 pages of research.bucklerfamily.estate that have no wiki twin (the media register
  entries MR-0001 to MR-0231, the media coverage list, the central chronology, correspondence 20–23 October 2026).
- `ghf_evidence/ev_0513` (from research.bucklerfamily.estate) and `ghf_evidence/ev_0900` (Legal Wiki page 8427).
- Each page is kept as published (verbatim record, DOCS-STANDARD §5.6): wiki links lead to the same path on
  research.bucklerfamily.estate and images are links to their files. Each is also a PDF in wayback (`pdf/docs-archive/…`).

### Changed
- `build.py`: one shared copy of the theme files at `/_static/` instead of one per document (DOCS-STANDARD v1.4.0 §10.7):
  about 9 files per document instead of 27, so the library stays far under Cloudflare Pages' 20,000-file cap.
- Collection menus: bands follow the order of `collection.json` "groups", documents in title order (§10.8).
- Five very long documents have their PDF printed from the HTML build with headless Chromium, where rinohtype could not lay
  out their tables (§10.9).

## [docs-0.4.1] - 2026-10-23

### Fixed
- Collection menus: a document title longer than 48 characters (the evidence records) wraps inside the screen in a smaller
  size instead of running off it (the Evidence menu scrolled sideways at 390 px); every menu button now wraps
  inside the screen when it has to.

## [docs-0.4.0] - 2026-10-23

### Added
- `ghf_evidence` — the Evidence collection: one document per catalogue number of the Great House Farm evidence register
  (`ghf_evidence/ev_NNNN`, e.g. `ev_0031` = EV-0031), v1.0.0 (en), each carried over from its Legal Wiki evidence page.
  The record is kept as published; wiki links point to the same path on research.bucklerfamily.estate; images are links to
  their files on the wiki. Each version is also a PDF in wayback (`pdf/docs-archive/ghf_evidence/…`).
- `doc.json` `"record"` (catalogue, source, verbatim chapters) and `"pdf"` (the current version as PDF), both checked.
  DOCS-STANDARD.md v1.3.0 §5.6, §6.7, §10.6.
- `release.py --current` — the current version as one PDF per language at its wayback path; when the version is replaced
  that file becomes the archived edition instead of a rebuild.

### Changed
- Document menu: the current version's PDF is a red button right of the green **Latest**; HTML sidebar: "This version (PDF)".
- `build.py` builds documents side by side (one per CPU) and drops theme source maps from the output.

## [docs-0.3.1] - 2026-10-22

### Changed
- Day and night like every bucklerfamily.estate site: white ground by day, black by night, following the family toggle.
  Pages carry `<html data-ghf-native="auto">`, so they are no longer colour-inverted by day (the menus were a lavender
  inversion of the navy page). `library.css` draws both schemes with the same bands and buttons; Furo's light and dark
  variables use the family grounds; `docs.js` follows `data-ghf-mode` (it read the wrong attribute) and Furo's own toggle is
  hidden. DOCS-STANDARD.md v1.2.0 §10.5.
- The docs. accent pair (navy `#1C2E5C` / apricot `#FFB27A`) is the brand colour and a hint on band edges and focus rings.

## [docs-0.3.0] - 2026-10-22

### Changed
- The site is HTML only and follows the library's journey and look: home (categories) → collection (documents) → document
  (one row per language: green **Latest** = HTML, red older versions = PDF to its right). Menus are built from `docs.json`.
- Older versions are PDFs in the wayback archive (`wayback/pdf/docs-archive/…`); the deploy no longer builds PDFs, and old PDF
  addresses on docs redirect to the document's menu. `DOCS-STANDARD.md` v1.1.0 (§2.5–2.8, §6 archive SOP, §7.3 menus, §10).
- HTML sidebar: "Older versions (PDF)" in the page's language replaces the PDF link.
- `requirements.txt` drops rinohtype; `_theme-docs/requirements-release.txt` carries it for archiving.

### Added
- `_theme-docs/release.py` — archives the outgoing version of a document to wayback as one PDF per language and bumps `doc.json`.
- `doc.json` `"archive"` (checked by `build.py --check`); `collection.json` `subsidiary_title` and `groups` (menu band labels).
- `ghf_legalwiki/guide_readthedocs` — v1.0.1 (en) archived from the wiki page revision of 2026-10-18 23:45 UTC; current stays v1.1.0.
- `ghf_tests/specimen_loremipsum` — v0.0.1 (en, cy, es) archived; current stays v0.1.0; release notes list the older version.

### Removed
- Landing page `index.html`, `landing.js`, `landing.css` (replaced by the generated menus and `library.css`).

## [docs-0.2.0] - 2026-10-22

### Added
- `ghf_legalwiki/guide_readthedocs` v1.1.0 (en) — the Legal Wiki's "Read the Docs" guide, moved from the WordPress wiki as a document; every wiki link now points to the same page on research.bucklerfamily.estate.
- `ghf_legalwiki/collection.json` — the Legal Wiki collection (listed first on the homepage).

## [docs-0.1.1] - 2026-10-22

### Fixed
- Landing page: the version shows as `v0.1.0` in every language (the Welsh list read `f0.1.0`).

## [docs-0.1.0] - 2026-10-22

### Added
- `DOCS-STANDARD.md` v1.0.0 — the publishing rules, drawn from the library branch's paths, gettext languages and release notes.
- `_theme-docs/` build kit — Sphinx + Furo HTML, rinohtype PDF (no TeX), generated `docs.json`, landing page, `--check` rules.
- `ghf_tests/specimen_loremipsum` v0.1.0 (en, cy, es) — lorem ipsum specimen with headings, a table, a figure, a footnote and cross-references.
- `requirements.txt` with pinned build dependencies; `README.md`; this changelog.
