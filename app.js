let scale = 6,
  scales = [],
  W = {},
  wc = {};
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
function value(p) {
  return !p[9]
    ? null
    : scale === 4
      ? p[9][3].length
        ? mean(p[9][3])
        : null
      : p[9][1] === scale
        ? mean(p[9][2])
        : null;
}
function formatScore(p) {
  return mode === 3
    ? value(p).toFixed(2) + " / " + scale
    : mean(p[9][2]).toFixed(2) + " / " + p[9][1];
}
function scoreLabel(p) {
  return p[9]
    ? '<span style="float:right;color:var(--mint)">' +
        (mode === 3 && scale === 4 ? "Significance " : "Review ") +
        formatScore(p) +
        "</span>"
    : "";
}
function scoreDetails(p) {
  if (!p[9]) return "<p class=dim>No matched numeric reviewer ratings.</p>";
  let [id, max, v, s] = p[9];
  let block = (title, a, top) =>
    '<p><b style="color:var(--mint)">' +
    title +
    " · " +
    mean(a).toFixed(2) +
    " / " +
    top +
    "</b><br>" +
    a.length +
    " ratings &nbsp; " +
    a.map((n) => "<span class=tag>" + n + "</span>").join("") +
    "</p>";
  return (
    "<hr>" +
    block("Overall recommendation", v, max) +
    (s.length ? block("Significance", s, 4) : "") +
    link(
      "https://openreview.net/forum?id=" + encodeURIComponent(id),
      "Read reviews on OpenReview",
    )
  );
}
function scaleName(s) {
  return s === 4 ? "Significance · 1–4" : "Overall · 1–" + s;
}
function limits() {
  const v = zoom ? rows.map(value) : rates().map((r) => r[2]);
  return v.length ? [Math.min(...v), Math.max(...v)] : [0, 0];
}
function scorePanel() {
  const [lo, hi] = limits();
  const legend =
    !view && lo !== hi
      ? "<small>" +
        lo.toFixed(2) +
        ' <i style="display:inline-block;width:64px;height:9px;background:linear-gradient(90deg,#98aafa,#6ce7b2,#ffcd72)"></i> ' +
        hi.toFixed(2) +
        "</small>"
      : "";

  const choices = scales
    .map(
      (s) =>
        '<option value="' +
        s +
        '" ' +
        (scale === s ? "selected" : "") +
        ">" +
        scaleName(s) +
        "</option>",
    )
    .join("");
  return (
    '<div class="notice row" style="flex-wrap:wrap;padding:8px 12px"><select aria-label="Score scale" onchange="scale=Number(this.value);render()">' +
    choices +
    "</select><b>" +
    (rows.length
      ? mean(rows.map(value)).toFixed(2) + " / " + scale + " mean"
      : "No ratings") +
    "</b>" +
    legend +
    '<button class="link push" onclick="scoresTable()">Rank topics ↗</button></div>'
  );
}
function scoresTable() {
  show(
    "<div class=cap>" +
      year +
      " · " +
      scaleName(scale) +
      "</div><h2>Topic scores</h2><p>Each rated paper has equal weight. Select a topic for individual scores.</p>" +
      rates()
        .map(
          ([t, r, v], i) =>
            '<button class=key onclick="openRate(' +
            i +
            ')">' +
            esc(t) +
            '<span class=num style="white-space:nowrap">' +
            fmt(r.length) +
            " papers · " +
            v.toFixed(2) +
            "</span></button>",
        )
        .join(""),
  );
}
function sourceNotes() {
  return (
    "<h2>Reviewer ratings</h2><p>Public OpenReview ratings via " +
    link(
      "https://huggingface.co/datasets/papercopilot/paperlists/tree/main/nips",
      "Paper Copilot",
    ) +
    ". Matched by forum ID in 2026 and unique normalized title within the year plus track verification in 2021–25. Topic scores average the paper means. Missing ratings are excluded. Review rubrics differ by year and track. The separate significance measure is available for some 2025–26 papers.</p><h2>Workshops</h2><p>Selected organizer lists, " +
    link("https://proceedings.mlr.press/", "PMLR") +
    " and " +
    link(
      "https://github.com/Yeping-Hu/ai-workshop-tracker",
      "AI Workshop Tracker",
    ) +
    ". Coverage varies widely. A paper appearing in multiple venues can have multiple records. Some authors are missing.</p>"
  );
}

let P = [],
  tags = [],
  year;
const editions = Object.keys(archive)
  .map(Number)
  .sort((a, b) => b - a);
function go(y) {
  if (!archive[y]) return;
  $("modal").close();
  location.hash = y;
}
function choose() {
  show(
    "<div class=cap>1987 – 2026</div><h2>Choose a yearly atlas</h2><div class=years>" +
      editions
        .map(
          (y) =>
            '<button class="' +
            (year === y ? "selected" : "") +
            '" onclick="go(' +
            y +
            ')"><b>' +
            y +
            "</b><small>" +
            fmt(archive[y].length) +
            " records</small></button>",
        )
        .join("") +
      "</div><p class=dim>Each edition has its own map, search and filters. Selected workshop collections are indexed for 2006–2026. Review scores cover 2021–2026.</p>",
  );
}
let requestNumber = 0;
function loadYear() {
  const key = location.hash.slice(1);
  const target = Object.hasOwn(archive, key) ? Number(key) : editions[0];
  const request = ++requestNumber;
  if (Array.isArray(archive[target])) return activate(target);
  const script = document.createElement("script");
  script.src = "data/" + target + ".js";
  $("chart").innerHTML = "<div class=empty>Loading " + target + "…</div>";
  document.querySelector("main").inert = true;
  script.onload = () => {
    if (request === requestNumber) activate(target);
  };
  script.onerror = () => {
    if (request === requestNumber) {
      document.querySelector("main").inert = false;
      $("chart").innerHTML =
        "<div class=empty>Could not load " +
        target +
        '. <button class=link onclick="loadYear()">Retry</button></div>';
    }
  };
  document.head.append(script);
}
function activate(target) {
  document.querySelector("main").inert = false;
  year = target;
  P = archive[year];
  W = directories[year];
  wc = Object.fromEntries(
    group(
      P.filter((p) => p[6]),
      (p) => p[6],
    ).map(([k, v]) => [k, v.length]),
  );
  scales = [6, 10, 4].filter((s) =>
    P.some((p) => p[9] && (s === 4 ? p[9][3].length : p[9][1] === s)),
  );
  scale = scales[0];
  $("modes").children[3].hidden = !scale;
  document.title = "NeurIPS " + year + " · Paper Atlas";
  $("edition").textContent = year + (editions.length > 1 ? " ▾" : "");
  $("edition").disabled = editions.length === 1;
  $("prev").disabled = !archive[year - 1];
  $("nextYear").disabled = !archive[year + 1];
  $("prev").hidden = $("nextYear").hidden = editions.length === 1;
  $("wsbtn").hidden = $("modes").children[2].hidden = !Object.keys(wc).length;
  $("modes").children[1].hidden = $("decision").hidden = year < 2020;
  $("scope").textContent = Object.keys(wc).length
    ? "Program and selected workshop lists."
    : "Published proceedings · " + year;
  $("track").innerHTML =
    '<option value="">All tracks</option>' +
    [...new Set(P.map((p) => p[3]))]
      .sort()
      .map((t) => "<option>" + t + "</option>")
      .join("");
  $("decision").innerHTML =
    year === 2026
      ? decisions
      : '<option value="">All presentations</option>' +
        rank
          .filter((r) => P.some((p) => p[5] === r))
          .map((r) => "<option>" + r + "</option>")
          .join("");
  P.forEach((p, i) => {
    p.id = i;
    p.key = [p[0], p[1], p[2], ...p[8], W[p[6]]?.[0] || ""]
      .join(" ")
      .toLowerCase();
  });
  tags = [...new Set(P.flatMap((p) => p[8]))].sort();
  $("tag").innerHTML =
    '<option value="">All topics · incl. overlaps</option>' +
    tags.map((t) => "<option>" + esc(t) + "</option>").join("");

  resetAll();
}
function historyData() {
  const extra =
    year === 2021
      ? link(
          "https://datasets-benchmarks-proceedings.neurips.cc/paper/2021",
          "Datasets & Benchmarks",
        )
      : year === 2025
        ? link(
            "https://proceedings.neurips.cc/paper_files/paper/2025/vol38-main-conference",
            "Main conference",
          )
        : "";
  show(
    "<div class=cap>NeurIPS " +
      year +
      "</div><h2>About this edition</h2><p>" +
      fmt(P.filter((p) => !p[6]).length) +
      " published records from the " +
      link(
        "https://proceedings.neurips.cc/paper_files/paper/" + year,
        "official proceedings",
      ) +
      " " +
      extra +
      ". The index excludes rejected and withdrawn papers.</p><h2>Topic map</h2><p>Topic area reflects paper count. Recognition area follows each topic’s oral or spotlight percentage. We infer topics from titles and add program categories where matched. Each record has one primary tile. The topic filter includes secondary tags. Older terminology can lead to missed or imperfect matches. Unclassified means no matching topic was found.</p><h2>Presentation formats</h2><p>" +
      (year < 2020
        ? "No presentation labels were imported for this year."
        : "Records are matched by normalized title to the " +
          link(
            "https://neurips.cc/static/virtual/data/neurips-" +
              year +
              "-orals-posters.json",
            "conference program",
          ) +
          ". " +
          (year === 2020 || year === 2022
            ? "Labels reflect scheduled presentations."
            : "Labels reflect program decisions.") +
          " Unrated means no matching format. Colors show the oral or spotlight share of known formats. Selection practices vary by year.") +
      "</p>" +
      sourceNotes(),
  );
}

const $ = (id) => document.getElementById(id),
  fmt = (x) => x.toLocaleString("en-US"),
  pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "—"),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  link = (url, label) =>
    '<a target="_blank" rel="noopener" href="' +
    esc(url) +
    '">' +
    esc(label) +
    " ↗</a>";
const colors = [
    "#74ddb3",
    "#bd9bf3",
    "#83b9fc",
    "#ffb56f",
    "#f58d96",
    "#efd574",
    "#64cbd7",
    "#dba0c5",
    "#aaca7c",
    "#a1aaba",
  ],
  areas = [...new Set(Object.values(F))],
  color = (t) => colors[areas.indexOf(F[t])],
  rank = [
    "Best paper",
    "Runner-up",
    "Oral",
    "Spotlight",
    "Poster",
    "Other",
    "Unrated",
  ],
  rc = [
    "#ffe26d",
    "#ffb767",
    "#fc8f93",
    "#c39afa",
    "#7cb2e5",
    "#afb9c4",
    "#737f91",
  ];
let mode = 0,
  view = 0,
  area = "",
  zoom = "",
  ws = "",
  source = "",
  rows = [],
  groups = [],
  limit = 80;
const decisions = $("decision").innerHTML;
function bind(id, fn) {
  [...$(id).children].forEach(
    (b, i) =>
      (b.onclick = () => {
        fn(i);
        render();
      }),
  );
}
bind("modes", (i) => {
  mode = i;
  view = i === 3 ? 1 : 0;
  if (i === 3 && year === 2025 && $("track").value === "Position") scale = 10;
});
bind("views", (i) => (view = i));
function clearFilters() {
  for (let k of ["q", "tag", "track", "decision"]) $(k).value = "";
  area = zoom = ws = source = "";
}
function resetAll() {
  clearFilters();
  mode = view = 0;
  render();
}
for (let k of ["q", "track", "decision", "tag"])
  $(k).oninput = () => {
    if (k == "track") {
      ws = source = "";
      if (mode === 3 && $("track").value === "Workshop") {
        mode = 2;
        view = 0;
      }
      if (year === 2025 && scale !== 4)
        scale = $("track").value === "Position" ? 10 : 6;
    }
    if (k == "tag") area = "";
    zoom = "";
    render();
  };
function group(arr, key) {
  let m = new Map();
  for (let p of arr) {
    let k = key(p);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(p);
  }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
const dot = (c) => '<i class=dot style="background:' + c + '"></i>',
  key = (c, t, n, fn, act = false) =>
    '<button class="key ' +
    (act ? "active" : "") +
    '" onclick="' +
    fn +
    '">' +
    dot(c) +
    esc(t) +
    "<span class=num>" +
    fmt(n) +
    "</span></button>";
function setArea(i) {
  area = area == areas[i] ? "" : areas[i];
  zoom = "";
  render();
}
function setDecision(i) {
  $("decision").value = rank[i];
  zoom = "";
  render();
}
function setTrack(w) {
  $("track").value = w ? "Workshop" : "";
  ws = "";
  source = w ? "" : "Conference";
  render();
}
function render() {
  $("tip").hidden = true;
  limit = 80;
  for (let [k, i] of [
    ["views", view],
    ["modes", mode],
  ])
    [...$(k).children].forEach((b, j) => b.classList.toggle("active", i == j));
  const terms = $("q").value.toLowerCase().trim().split(/\s+/),
    d = $("decision").value,
    t = $("tag").value,
    tr = $("track").value;
  rows = P.filter(
    (p) =>
      (mode !== 3 || value(p) !== null) &&
      (!source || !p[6]) &&
      (!ws || p[6] == ws) &&
      (!tr || tr == p[3]) &&
      (!t || p[8].includes(t)) &&
      (!area || F[p[8][0]] == area) &&
      (!zoom || p[8][0] == zoom) &&
      (!d ||
        (d == "awards"
          ? rank.indexOf(p[5]) < 2
          : d == "oral"
            ? rank.indexOf(p[5]) < 3
            : p[5] == d)) &&
      terms.every((s) => p.key.includes(s)),
  );
  if (mode === 3) rows.sort((a, b) => value(b) - value(a));
  groups = group(rows, (p) => p[8][0]);
  let n = rows.length,
    w = rows.filter((p) => p[6]).length,
    h = rows.filter((p) => rank.indexOf(p[5]) < 4).length,
    eligible = rows.filter((p) => rank.indexOf(p[5]) < 5).length;
  $("count").textContent = fmt(n);
  $("summary").textContent = Object.keys(wc).length
    ? fmt(n - w) + " conference · " + fmt(w) + " workshop"
    : "published records · " + year;
  $("keytitle").textContent = [
    "Research areas",
    "Distinctions",
    "Source",
    "Rated papers",
  ][mode];
  let lg =
    mode == 0 || mode === 3
      ? group(rows, (p) => F[p[8][0]]).map(([a, r]) => [
          colors[areas.indexOf(a)],
          a,
          r.length,
          "setArea(" + areas.indexOf(a) + ")",
          area == a,
        ])
      : mode == 1
        ? rank.map((r, i) => [
            rc[i],
            r,
            rows.filter((p) => p[5] == r).length,
            "setDecision(" + i + ")",
          ])
        : [
            ["#7fb4f0", "Conference", n - w, "setTrack(0)"],
            ["#f5b366", "Workshop", w, "setTrack(1)"],
          ];
  $("legend").innerHTML =
    "<div class=bar>" +
    lg
      .filter((x) => x[2])
      .map(
        ([c, , v]) =>
          '<i style="background:' + c + ";width:" + (100 * v) / n + '%"></i>',
      )
      .join("") +
    "</div>" +
    lg.map((x) => key(...x)).join("");
  const msg =
    mode === 1
      ? "Oral or spotlight share among papers with a known format"
      : "Workshop share among all records in each topic · Partial coverage";
  $("info").innerHTML =
    mode === 3
      ? scorePanel()
      : mode && !zoom
        ? "<div class=notice><b>" +
          msg +
          '</b> <button class=link onclick="rateTable()">All percentages ↗</button></div>'
        : "";
  $("crumb").innerHTML = [
    ["source", source],
    ["area", area],
    ["zoom", zoom],
    ["ws", W[ws]?.[0]],
  ]
    .filter((x) => x[1])
    .map(
      ([k, v]) =>
        '<button class=outline onclick="' +
        k +
        "='';render()\">" +
        esc(v) +
        " ×</button>",
    )
    .join("");
  if (zoom && !view)
    $("crumb").insertAdjacentHTML(
      "beforeend",
      '<button class="link" onclick="view=1;render()">Read ' +
        fmt(n) +
        " titles →</button>",
    );
  $("help").textContent =
    mode === 3
      ? view
        ? "Highest rated first · Select a paper for reviewer details."
        : zoom
          ? "Area = mean paper rating."
          : "Area = mean topic rating. Only papers on the selected scale are included."
      : view
        ? "Select a paper for details and source links."
        : zoom
          ? "Each tile is one paper. Select it to inspect the record."
          : mode
            ? "Area = topic percentage. Zero and unknown rates appear in All percentages."
            : "Area = paper count by primary topic. Select a tile to zoom in.";
  draw();
}
function measure([name, r]) {
  if (mode === 3) return [name, r, mean(r.map(value)), r.length, r.length];
  const den =
    mode === 1 ? r.filter((p) => rank.indexOf(p[5]) < 5).length : r.length;
  const num =
    mode === 1
      ? r.filter((p) => rank.indexOf(p[5]) < 4).length
      : r.filter((p) => p[6]).length;
  return [name, r, den ? num / den : 0, num, den];
}
function rates() {
  return groups.map(measure).sort((a, b) => b[2] - a[2] || b[4] - a[4]);
}
function openRate(i) {
  zoom = rates()[i][0];
  $("modal").close();
  view = 1;
  render();
}
function rateTable() {
  show(
    "<div class=cap>" +
      year +
      " · " +
      (mode === 1
        ? "Oral or spotlight / known formats"
        : "Workshop / all records") +
      "</div><h2>Topic percentages</h2><p>Counts show the sample behind each rate. A dash means no known format. Select a row to inspect its papers.</p>" +
      rates()
        .map(
          ([t, r, v, k, e], i) =>
            '<button class="key" onclick="openRate(' +
            i +
            ')">' +
            esc(t) +
            '<span class=num style="white-space:nowrap">' +
            k +
            " / " +
            e +
            " · " +
            pct(k, e) +
            "</span></button>",
        )
        .join(""),
  );
}
function split(items, x, y, w, h, fn) {
  if (!items.length) return;
  if (items.length == 1) return fn(items[0], x, y, w, h);
  const weight = (v) => v[2] ?? v[1].length;
  let total = items.reduce((s, v) => s + weight(v), 0),
    i = 1,
    a = weight(items[0]);
  while (
    i < items.length - 1 &&
    Math.abs(total / 2 - a) > Math.abs(total / 2 - a - weight(items[i]))
  )
    a += weight(items[i++]);
  let wide = w >= h,
    z = ((wide ? w : h) * a) / total;
  split(items.slice(0, i), x, y, wide ? z : w, wide ? h : z, fn);
  split(
    items.slice(i),
    wide ? x + z : x,
    wide ? y : y + z,
    wide ? w - z : w,
    wide ? h : h - z,
    fn,
  );
}
function blend(a, b, t) {
  return (
    "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",") + ")"
  );
}
function draw() {
  const root = $("chart");
  root.replaceChildren();
  root.classList.toggle("list", !!view);
  root.scrollTop = 0;
  if (!rows.length) {
    root.innerHTML =
      "<div class=empty>" +
      (mode === 3
        ? "No matched scores for these filters."
        : "No matching papers.") +
      '<br><button class=link onclick="resetAll()">Clear filters</button></div>';
    return;
  }
  if (view) {
    more(0);
    return;
  }
  const [lo, hi] = mode === 3 ? limits() : [0, 0];
  let box = document.createDocumentFragment(),
    width = root.clientWidth,
    height = root.clientHeight;
  function tile([title, r], x, y, w, h) {
    let p = r[0],
      n = r.length,
      topic = p[8][0],
      c = color(topic),
      d = rank.indexOf(p[5]),
      f = r.filter((a) => a[6]).length,
      k = r.filter((a) => rank.indexOf(a[5]) < 4).length,
      e = r.filter((a) => rank.indexOf(a[5]) < 5).length;
    let sub = fmt(n),
      detail = fmt(n) + " papers · " + pct(n, rows.length) + " of selection";
    if (mode == 1) {
      c = zoom
        ? rc[d]
        : e
          ? blend([98, 151, 207], [255, 216, 99], Math.min(1, (5 * k) / e))
          : "#8994a4";
      sub = e ? pct(k, e) : "—";
      detail += "<br>" + k + " oral or spotlight / " + e + " known formats";
    }
    if (mode == 2) {
      c = blend([127, 180, 240], [245, 179, 102], f / n);
      sub = pct(f, n);
      detail += "<br>" + f + " workshop records";
    }

    if (mode === 3) {
      const v = mean(r.map(value));
      sub = v.toFixed(2);
      const z = hi === lo ? 0.5 : (v - lo) / (hi - lo);
      c =
        z < 0.5
          ? blend([152, 170, 250], [108, 231, 178], 2 * z)
          : blend([108, 231, 178], [255, 205, 114], 2 * z - 1);
      detail = fmt(n) + " rated papers · " + scaleName(scale);
    }
    let el = document.createElement("button"),
      gap = w < 22 || h < 22 ? 1 : 3;
    el.className = "tile";
    el.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;width:" +
      w +
      "px;height:" +
      h +
      "px;box-shadow:inset 0 0 0 " +
      gap / 2 +
      "px #101216;background:" +
      c +
      ";padding:0 " +
      (w < 25 ? 0 : 4) +
      "px";
    el.dataset.topic = title;
    el.setAttribute(
      "aria-label",
      title + " " + (zoom && mode !== 3 ? p[5] : sub),
    );
    let fullTitle = title;
    let short = {
      "Retrieval-augmented generation": "RAG",
      "Language reasoning": "LLM reasoning",
      "Vision-language-action": "VLA",
      "Vision-language models": "VLMs",
      "Differential privacy": "DP",
      "Mechanistic interpretability": "Mechanistic interp.",
      "Reinforcement learning": "RL",
      Quantization: "Quantization",
      Recommendation: "Recommenders",
      "General Machine Learning · general": "General ML",
      "Deep Learning · general": "Deep learning",
      "Agent evaluation": "Agent evals",
      "Multi-agent systems": "Multi-agent",
      "Representation learning": "Representations",
      "Chain of thought": "CoT",
      Interpretability: "Interp.",
    };
    if (!zoom && short[title] && w < 120) title = short[title];
    let size = Math.min(
      22,
      Math.floor(Math.sqrt((w * h) / (title.length * 0.76 + 12))),
      Math.floor(
        w / (Math.max(...title.split(" ").map((t) => t.length)) * 0.55 + 1),
      ),
      Math.floor(h / 2.6),
    );
    if (size >= 9) {
      el.style.fontSize = Math.max(10, size) + "px";
      el.innerHTML =
        "<b>" +
        esc(title) +
        "</b>" +
        (zoom && mode !== 3 ? "" : "<span>" + sub + "</span>");
    } else if (w > 36 && h > 21) {
      el.style.fontSize = "11px";
      el.textContent = zoom && mode !== 3 ? "#" + (rows.indexOf(p) + 1) : sub;
    }
    let tip = $("tip");
    el.onpointermove = (ev) => {
      if (ev.pointerType == "touch") return;
      tip.innerHTML =
        "<small>" +
        esc(F[topic]) +
        "</small><b>" +
        esc(fullTitle) +
        (mode && (!zoom || mode === 3) ? " · " + sub : "") +
        "</b><br>" +
        (zoom ? esc(p[3] + " · " + p[5]) : detail) +
        "<small>" +
        (zoom ? "Open record" : "Explore topic →") +
        "</small>";
      tip.hidden = false;
      tip.style.left =
        Math.min(innerWidth - tip.offsetWidth - 8, ev.clientX + 14) + "px";
      tip.style.top =
        Math.min(innerHeight - tip.offsetHeight - 8, ev.clientY + 14) + "px";
    };
    el.onpointerleave = () => (tip.hidden = true);
    el.onclick = () => {
      tip.hidden = true;
      if (zoom || n === 1) paper(p.id);
      else {
        zoom = topic;
        render();
      }
    };
    box.append(el);
  }
  if (zoom)
    split(
      rows.map((p) => [p[0], [p], mode === 3 ? value(p) : 1]),
      0,
      0,
      width,
      height,
      tile,
    );
  else if (mode) {
    const positive = rates().filter((v) => v[2] > 0);
    if (!positive.length) {
      root.innerHTML =
        '<div class=empty>No positive rates for this selection.<br><button class=link onclick="rateTable()">See zero and unknown rates</button> · <button class=link onclick="view=1;render()">Browse papers</button></div>';
      return;
    }
    split(positive, 0, 0, width, height, tile);
  } else
    split(
      group(rows, (p) => F[p[8][0]]),
      0,
      0,
      width,
      height,
      ([a, r], x, y, w, h) =>
        split(
          group(r, (p) => p[8][0]),
          x,
          y,
          w,
          h,
          tile,
        ),
    );
  root.append(box);
  for (let b of root.children) {
    if (!b.firstChild) continue;
    const tooBig = () =>
      b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1;
    if (tooBig() && b.lastElementChild?.tagName == "SPAN") {
      if (mode) b.textContent = b.lastElementChild.textContent;
      else b.lastElementChild.remove();
    }
    if (tooBig()) b.style.fontSize = "10px";
    if (tooBig()) b.textContent = "";
  }
}
function more(start) {
  $("next")?.remove();
  $("chart").insertAdjacentHTML(
    "beforeend",
    rows
      .slice(start, start + 80)
      .map(
        (p, i) =>
          '<button class=paper onclick="paper(' +
          p.id +
          ')"><small>' +
          scoreLabel(p) +
          dot(color(p[8][0])) +
          " " +
          year +
          " · " +
          esc(p[8][0]) +
          " · " +
          p[3] +
          (year >= 2020 ? " · " + p[5] : "") +
          "</small><b>" +
          esc(p[0]) +
          "</b><small>" +
          esc(p[1] || W[p[6]]?.[0] || "") +
          "</small></button>",
      )
      .join("") +
      (start + 80 < rows.length
        ? '<button id=next class="outline wide" onclick="more(' +
          (start + 80) +
          ')">Show more papers ↓</button>'
        : ""),
  );
}
function show(s) {
  $("tip").hidden = true;
  $("bodytext").innerHTML = s;
  if (!$("modal").open) $("modal").showModal();
  $("modal").scrollTop = 0;
}
function byTag(i) {
  $("modal").close();
  area = zoom = "";
  $("tag").value = tags[i];
  render();
}
function chip(t, n = "") {
  return (
    '<button class=tag onclick="byTag(' +
    tags.indexOf(t) +
    ')">' +
    esc(t) +
    " " +
    n +
    "</button>"
  );
}
function paper(i) {
  let p = P[i];
  show(
    "<div class=cap>NeurIPS " +
      year +
      " · " +
      p[3] +
      (year >= 2020 ? " · " + p[5] : "") +
      "</div><h2>" +
      esc(p[0]) +
      "</h2><p>" +
      esc(p[1] || "Author list unavailable in this index") +
      "</p>" +
      (p[6] ? link(W[p[6]][1], W[p[6]][0]) : "") +
      "<hr><div class=cap>Topics · primary first</div><p>" +
      p[8].map((t) => chip(t)).join("") +
      "</p>" +
      (p[2]
        ? "<p>Program category · " + esc(p[2].replace("->", " / ")) + "</p>"
        : "") +
      "<p>Program decision · " +
      esc(p[7] || "Unavailable") +
      "</p>" +
      scoreDetails(p) +
      "<hr>" +
      link(
        p[4],
        p[6]
          ? "Open workshop source"
          : year !== 2026
            ? "View paper in proceedings"
            : p[4].includes("openreview.net")
              ? "Paper & discussion on OpenReview"
              : "View source",
      ) +
      "<p class=dim>Topic tags are inferred from title patterns and program categories. Click a tag to include secondary matches.</p>",
  );
}
function toggleOverlap() {
  let counts = new Map();
  for (let p of rows)
    for (let t of p[8])
      if (t !== zoom && t !== $("tag").value)
        counts.set(t, (counts.get(t) || 0) + 1);
  show(
    "<h2>Overlapping topics</h2><p>Across " +
      fmt(rows.length) +
      " selected records, " +
      pct(rows.filter((p) => p[8].length > 1).length, rows.length) +
      " have multiple tags. Counts include secondary topics. Choose a tag to replace the topic filter.</p>" +
      [...counts]
        .sort((a, b) => b[1] - a[1])
        .map(([t, n]) => chip(t, n))
        .join(""),
  );
}
function workshop(n) {
  clearFilters();
  mode = 0;
  view = 0;
  ws = n;
  $("track").value = "Workshop";
  $("modal").close();
  render();
}

function directory() {
  show(
    "<h2>Workshop directory</h2><p>" +
      Object.keys(wc).length +
      " of " +
      Object.keys(W).length +
      " workshops have records here. Counts reflect indexed papers only. Follow the links to check the organizers’ full lists.</p>" +
      Object.entries(W)
        .sort(([a], [b]) => (wc[b] || 0) - (wc[a] || 0))
        .map(
          ([n, [t, u]]) =>
            "<hr>" +
            link(u, t) +
            "<br>" +
            (wc[n]
              ? "<button class=link onclick=\"workshop('" +
                encodeURIComponent(n) +
                "')\">" +
                wc[n] +
                " records →</button>"
              : "<small>Not indexed</small>"),
        )
        .join(""),
  );
}
function about() {
  if (year !== 2026) return historyData();
  show(
    "<h2>About the data</h2>" +
      sourceNotes() +
      '<p>December 22, 2026 snapshot. The <a href="https://neurips.cc/static/virtual/data/neurips-2026-orals-posters.json" target="_blank">NeurIPS program</a> includes 9,273 entries. Removing 36 Bridging the Future program items and merging repeated OpenReview links leaves 9,105 records. The atlas adds ' +
      fmt(P.length - 9105) +
      ' records from selected public workshop lists. Separate submissions with the same title can appear more than once. Workshop author lists are incomplete. Rejected and withdrawn submissions are outside this index.</p><button class=link onclick="directory()">See workshop coverage →</button><hr><h2>How to read the map</h2><p>Topic area follows paper count. Recognition and Workshops use each topic’s percentage as its weight, so a small sample can produce a large tile. Use All percentages to check denominators, zero rates and missing data. We match title patterns and add the program category or workshop theme where available. A workshop theme is a context tag and may be broader than the paper itself. Specific matches generally take priority over broad ones. The first tag sets placement. This heuristic can miss or misclassify papers. Use the topic filter to include secondary matches.</p><h2>Recognition</h2><p>NeurIPS reviewers consider significance, originality and quality.  Oral and spotlight shares are program selections, not impact scores. <a href="https://neurips.cc/Conferences/2026/ReviewerGuidelines" target="_blank">Review criteria ↗</a> All nine <a href="https://blog.neurips.cc/2026/12/08/neurips-2026-best-paper-awards/" target="_blank">award and runner-up papers</a> were orals. Other means no specific format in the decision. Unrated means no comparable workshop decision was imported.</p><hr>Treemap inspired by ' +
      link("https://karpathy.ai/jobs/", "Karpathy’s US Job Market Visualizer"),
  );
}
function downloadCSV() {
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  let csv = [
    "Title,Authors,Program category,Track,Source,Recognition,Workshop,Decision,Topics,Year,Review scale maximum,Individual ratings,Mean rating,Significance ratings,Mean significance,Review link",
    ...rows.map((p) =>
      [
        ...p.slice(0, 6),
        W[p[6]]?.[0] || "",
        p[7],
        p[8].join(" | "),
        year,
        p[9]?.[1] || "",
        p[9]?.[2].join(" | ") || "",
        p[9] ? mean(p[9][2]) : "",
        p[9]?.[3].join(" | ") || "",
        p[9]?.[3].length ? mean(p[9][3]) : "",
        p[9] ? "https://openreview.net/forum?id=" + p[9][0] : "",
      ]
        .map(quote)
        .join(","),
    ),
  ].join("\r\n");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv" }),
  );
  a.download = "neurips-" + year + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
window.addEventListener("hashchange", loadYear);
loadYear();
new ResizeObserver(() => {
  if (year && !document.querySelector("main").inert) draw();
}).observe($("chart"));
