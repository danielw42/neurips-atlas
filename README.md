# NeurIPS Paper Atlas

Explore 50,148 indexed records from 1987 through 2026. Open `index.html` in a browser, or serve this directory as a static site. No build step, server-side code, API keys or package installation is needed. A URL ending in `#2021` opens the 2021 edition.

## Exploring an edition

- **Topic** sizes tiles by the number of papers assigned to a primary topic. The topic filter also finds secondary tags.
- **Scores** opens a list sorted by mean reviewer rating. Select a paper for individual ratings and its review link. The optional map weights each topic by the average of its paper means. Compare ratings within a single scale and edition.
- **Recognition** shows the share of oral and spotlight presentations among papers with known presentation formats. Award-winning oral papers count once. For 2006–2019, presentation data is unavailable, so the map shows the share of conference papers receiving awards or honorable mentions. Choose **All paper awards** and **List** to see the recipients.
- **Workshops** shows the share of records in each topic from indexed workshop lists. Coverage is partial and varies across years. Small samples and workshop-derived labels can yield high percentages.

The other three modes start in Map. The CSV export follows the active selection.

## Sources and limitations

The [NeurIPS proceedings](https://proceedings.neurips.cc/) and [2026 conference program](https://neurips.cc/Conferences/2026) cover published or presented work. This snapshot does not cover every submission. Topic tags are inferred from titles, available program categories and selected workshop themes.

Selected workshops from 2006–2026 come from organizers, [PMLR](https://proceedings.mlr.press/) and [AI Workshop Tracker](https://github.com/Yeping-Hu/ai-workshop-tracker). The workshop directory links to the source lists. A work presented at multiple venues can have multiple records.

[Paper Copilot](https://huggingface.co/datasets/papercopilot/paperlists/tree/main/nips) supplies OpenReview ratings for 28,187 papers from 2021–2026. The Atlas includes 28,050 papers with overall recommendations and 13,345 with four-point significance ratings. In 2026, 137 Position papers have significance only. Their recommendation scale is null and the recommendation list is empty. Missing values are excluded from averages.

Review matches use forum IDs for 2026 and titles with track checks for earlier years. For 53 changed titles, matches also use author lists and program metadata. Presentation labels follow program decisions or scheduled events, with Paper Copilot supplying 2021 Datasets and Benchmarks poster labels. The 2026 program includes one award talk with a separate URL for the same paper. The Atlas keeps its reviewed paper record once.

## Files

- `index.html`, `styles.css`, and `app.js` implement the interface.
- `data/awards.js` maps proceedings filenames to official paper awards for 2006–2025 and links each announcement. The 2012 Loh and Wainwright paper is matched by authors and subject because its published title changed. The 2026 records include awards directly. Earlier years have no award data in this index.
- `data/index.js` contains edition counts, workshop directories and topic groups.
- `data/YYYY.js` loads on demand. Each record stores title, authors, program category, track, source, distinction, workshop key, decision, topics and optional review data. Review data stores forum ID, scale maximum, individual recommendations and significance ratings.
- `vendor/katex/` contains KaTeX 0.19.1, its WOFF2 fonts and its license. Titles render offline. CSV exports retain the original notation.
- `THIRD_PARTY_NOTICES.txt` contains the AI Workshop Tracker license.

This is an independent visualization. Source links and attribution do not imply conference endorsement.
