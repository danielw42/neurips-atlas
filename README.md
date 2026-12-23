# NeurIPS Paper Atlas

Explore 50,149 indexed records from 1987 through 2026. Open `index.html` in a browser, or serve this directory as a static site. No build step, server-side code, API keys or package installation is needed. A URL ending in `#2021` opens the 2021 edition.

## Exploring an edition

- **Topic** sizes tiles by the number of papers assigned to a primary topic. The topic filter also finds secondary tags.
- **Recognition** shows the share of oral and spotlight presentations among papers with known presentation formats. Award-winning oral papers count once.
- **Workshops** shows the share of records in each topic from indexed workshop lists. Coverage is partial and varies across years. Small samples and workshop-derived labels can yield high percentages.
- **Scores** opens a list sorted by mean reviewer rating. Select a paper for individual ratings and its review link. The optional map weights each topic by the average of its paper means. Compare ratings within a single scale and edition.

The other three modes start in Map. The CSV export follows the active selection.

## Sources and limitations

The [NeurIPS proceedings](https://proceedings.neurips.cc/) and [2026 conference program](https://neurips.cc/Conferences/2026) cover published or presented work. This snapshot does not cover every submission. Topic tags are inferred from titles, available program categories and selected workshop themes.

Selected workshops from 2006–2026 come from organizers, [PMLR](https://proceedings.mlr.press/) and [AI Workshop Tracker](https://github.com/Yeping-Hu/ai-workshop-tracker). The workshop directory links to the source lists. A work presented at multiple venues can have multiple records.

[Paper Copilot](https://huggingface.co/datasets/papercopilot/paperlists/tree/main/nips) supplies OpenReview ratings for 27,997 papers from 2021–2026. Matches use forum IDs for 2026 and unique normalized titles with track checks for prior years. Missing values are excluded. Some 2025 and 2026 papers also have significance ratings on a four-point scale.

## Files

- `index.html`, `styles.css`, and `app.js` implement the interface.
- `data/index.js` contains edition counts, workshop directories and topic groups.
- `data/YYYY.js` loads on demand. Each record stores title, authors, program category, track, source, distinction, workshop key, decision, topics and optional review data. Review data stores forum ID, scale maximum, individual recommendations and significance ratings.
- `THIRD_PARTY_NOTICES.txt` contains the AI Workshop Tracker license.

This is an independent visualization. Source links and attribution do not imply conference endorsement.
