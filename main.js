import { product, showDevice } from "./wearable";
import { intros } from "./actions";
let intro = false,
  layer = 1;
import { paths } from "./muscles";
import "./style.css";
import {
  createIcons,
  Box,
  House,
  Library,
  Layers,
  UserRound,
  CircleDot,
  ArrowUp,
  AudioLines,
  ChevronLeft,
  ChevronDown,
  ShieldAlert,
  RotateCcw,
  Check,
  Microscope,
  Info,
  Watch,
  BookOpen,
  CircleHelp,
  Search,
  Plus,
  Minus,
  Scan,
  Rotate3d,
  SkipBack,
  SkipForward,
  Pause,
  Play,
  Activity,
  ChevronRight,
  Lightbulb,
  ArrowUpRight,
  Utensils,
  Wind,
  HeartPulse,
  Moon,
  Eye,
  CloudSun,
  Droplets,
  ArrowDownToLine,
  ShowerHead,
  Brain,
  Footprints,
  Bandage,
} from "lucide";
const icons = {
  Box,
  House,
  Library,
  Layers,
  UserRound,
  CircleDot,
  ArrowUp,
  AudioLines,
  ChevronLeft,
  ChevronDown,
  ShieldAlert,
  RotateCcw,
  Check,
  Microscope,
  Info,
  Watch,
  BookOpen,
  CircleHelp,
  Search,
  Plus,
  Minus,
  Scan,
  Rotate3d,
  SkipBack,
  SkipForward,
  Pause,
  Play,
  Activity,
  ChevronRight,
  Lightbulb,
  ArrowUpRight,
  Utensils,
  Wind,
  HeartPulse,
  Moon,
  Eye,
  CloudSun,
  Droplets,
  ArrowDownToLine,
  ShowerHead,
  Brain,
  Footprints,
  Bandage,
};
import { topics } from "./data";
import { model } from "./scene";
const $ = (s) => document.querySelector(s),
  btn = (s, fn) => ($(s).onclick = fn),
  icon = (n) => '<i data-lucide="' + n + '"></i>',
  refresh = () => createIcons({ icons });
import { myths } from "./data";
import { atlas } from "./atlas";
let page,
  id,
  view,
  step = 0,
  time = 0,
  steps = [],
  running = false,
  filter = "",
  links = [],
  search = $("label input"),
  duration = 5600;
const sourceNames = [
  "",
  "NIDDK · Digestion",
  "NIDDK · Urinary tract",
  "NHLBI · Lungs",
  "NHLBI · Heart",
  "NHLBI · Sleep",
  "MedlinePlus · Sneezing",
  "National Eye Institute",
  "NINDS · Brain",
  "American Academy of Dermatology",
  "NCI · Reproductive glands",
  "Apple Support",
  "WHOOP",
  "WHO · Physical activity",
  "NIDDK · Gas",
  "MedlinePlus · Hiccups",
  "MedlinePlus · Vomiting",
  "NHLBI · Heart attack",
  "National Cancer Institute",
  "NHLBI · Bleeding disorders",
  "NCI · Cancer myths",
  "OpenStax · Anatomy and Physiology",
  "India · Emergency response",
  "MedlinePlus · Bleeding",
  "NCI · Male reproductive system",
  "NIDDK · Acid reflux",
  "CDC · Coughs and sneezes",
  "NHS · Toilet posture",
  "MedlinePlus · Checking a pulse",
  "NCI · Sperm transport",
  "NHLBI · Heart attack symptoms",
  "Apple Watch · India",
  "Temple · Product",
  "Temple · Research",
];
const source = (i) =>
  '<a class="source" target="_blank" rel="noopener" href="' +
  links[i - 1] +
  '">' +
  sourceNames[i] +
  icon("arrow-up-right") +
  "</a>";
const study = () => page == "anatomy";
function selectPage() {
  page = location.hash.slice(1);
  if (!["home", "anatomy", "wearables"].includes(page)) page = "home";
  search.value = "";
  filter = "All";
  for (let a of document.querySelectorAll("nav a"))
    a.classList.toggle("selected", a.hash == "#" + page);
  $("h2").textContent = study()
    ? "Anatomy atlas"
    : page == "home"
      ? "Body explorer"
      : "Wearables";
  search.placeholder = study()
    ? "Find a body part"
    : page == "home"
      ? "Search activities"
      : "Search devices";
  const filters = study()
    ? ["All", "Organs", "Muscles", "Cells", "Structures"]
    : page == "home"
      ? ["All", "Daily", "Health"]
      : [];
  $("#filter").innerHTML = filters
    .map((n) => "<button>" + n + "</button>")
    .join("");
  for (let b of $("#filter").children)
    b.onclick = () => {
      filter = b.textContent;
      list();
    };
  open(page == "wearables" ? 12 : 0);
}
function list() {
  for (let b of $("#filter").children)
    b.classList.toggle("on", b.textContent == filter);
  let l = $("#list");
  l.innerHTML = "";
  const order = study()
    ? atlas
        .map((_, i) => i)
        .sort((a, b) => atlas[a].name.localeCompare(atlas[b].name))
    : page == "home"
      ? [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11]
      : [12, 13, 22];
  for (let i of order) {
    let [title, ic] = study()
      ? [
          atlas[i].name,
          {
            Organs: "heart-pulse",
            Muscles: "activity",
            Cells: "microscope",
            Structures: "layers",
          }[atlas[i].kind],
        ]
      : topics[i];
    let kind = study() ? atlas[i].kind : i < 12 ? "Daily" : "Health";
    let synonyms = {
      0: "digestion",
      7: "excretion",
      6: "urination",
      9: "thinking solving work",
      15: "farts flatulence",
      11: "semen",
      21: "heartburn",
    };
    if (
      (filter != "All" && kind != filter) ||
      !(title + " " + (study() ? kind : synonyms[i] || ""))
        .toLowerCase()
        .includes(search.value.trim().toLowerCase())
    )
      continue;
    let b = document.createElement("button");
    b.innerHTML = icon(ic) + title + (i == id ? icon("chevron-right") : "");
    b.classList.toggle("chosen", i == id);
    b.onclick = () => open(i);
    l.append(b);
  }
  if (!l.children.length) l.textContent = "No matches in this category.";
  refresh();
}
function open(i) {
  $("#layers").hidden = study() && atlas[i].kind == "Cells";
  id = i;
  document
    .querySelector("main")
    .classList.toggle("with-focus", page === "home");
  document.querySelector("main").classList.remove("expanded");
  product(study() ? -1 : i, links);
  intro = !study() && !!intros[topics[i][0]];

  step = 0;
  time = 0;
  running = !study();
  setLayer(layer);
  list();
  $("#list .chosen")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  let a = $("article");
  if (study()) {
    let t = atlas[id];
    steps = [[paths[t.name] ? t.name : t.region]];
    a.innerHTML =
      '<div class="system">' +
      icon("book-open") +
      t.kind +
      "</div><h1>" +
      t.name +
      '</h1><div class="points">' +
      t.lines
        .map(
          (s, j) =>
            "<div><strong>" +
            ["Location", "Structure", "Function", "Key detail"][j] +
            "</strong><p>" +
            s +
            ".</p></div>",
        )
        .join("") +
      '</div><div class="fact">' +
      icon("info") +
      (t.kind == "Cells" ? "Cell model" : "Location guide") +
      "<p>" +
      (t.kind == "Cells"
        ? "Rotate this simplified cell to inspect its shape. Structures are not drawn to scale."
        : paths[t.name]
          ? "The colored overlay shows the approximate muscle location on both sides."
          : t.region == t.name
            ? "The model marks this structure."
            : "The marker shows a nearby or related structure (" +
              t.region.toLowerCase() +
              "), not a separate model of the " +
              t.name.toLowerCase() +
              ".") +
      "</p></div>" +
      source(21);
  } else {
    let [name, , system, src, fact, ...raw] = topics[i];
    steps = raw.map((s) => s.split("|"));
    if (intro) steps.unshift(intros[name]);
    let m = myths[i];
    a.innerHTML =
      '<div class="system">' +
      icon("activity") +
      system +
      "</div><h1>" +
      name +
      "</h1>" +
      (page == "wearables"
        ? '<div id="instrument" aria-label="Rotatable 3D device and sensor diagram"><small></small></div>'
        : "") +
      ([18, 20].includes(i)
        ? '<div class="alert">' +
          icon("shield-alert") +
          (i == 18
            ? "Suspected heart attack? Call emergency services now. Do not drive yourself."
            : "Severe bleeding? Call emergency services and apply firm pressure now.") +
          " In India, dial 112.</div>"
        : "") +
      (page === "home"
        ? `<div id="focus"><div class="focus-top"><strong></strong><button id="enlarge" aria-label="Expand close-up" title="Expand close-up"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5"/></svg></button></div><small></small><div class="focus-tools"><button data-factor=".8" title="Zoom out of close-up" aria-label="Zoom out of close-up">${icon("minus")}</button><button data-factor="1.25" title="Zoom into close-up" aria-label="Zoom into close-up">${icon("plus")}</button><button data-factor="0" title="Reset close-up" aria-label="Reset close-up">${icon("rotate-ccw")}</button></div></div><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Scrub current step">`
        : "") +
      '<div class="row"><span id="count"></span><button id="motion"></button></div><div id="bars">' +
      steps
        .map((s, j) => '<button aria-label="' + s[1] + '"><i></i></button>')
        .join("") +
      '</div><div id="explain"><h3></h3><p></p></div><div class="foot"><button id="prev" aria-label="Previous stage">' +
      icon("chevron-left") +
      '</button><strong id="part"></strong><button id="next" aria-label="Next stage">' +
      icon("chevron-right") +
      "</button></div>" +
      '<div class="fact">' +
      icon("lightbulb") +
      "Did you know?<p>" +
      fact +
      "</p></div>" +
      "<details><summary>" +
      icon("book-open") +
      "Myths & facts" +
      icon("chevron-down") +
      "</summary>" +
      [0, 2]
        .map(
          (k) =>
            "<strong>" +
            (k ? "India · A familiar claim" : "Common myth") +
            '</strong><p class="claim">“' +
            m[k] +
            "”</p><p>" +
            m[k + 1] +
            "</p>",
        )
        .join("") +
      "</details>" +
      source(src) +
      (
        {
          2: [28],
          5: [26],
          7: [27],
          11: [10, 29],
          18: [30, 22],
          19: [20],
          12: [31],
          22: [33],
          20: [19, 22],
        }[i] || []
      )
        .map(source)
        .join("");
    if (page === "home") {
      btn("#enlarge", () => {
        const on = $("main").classList.toggle("expanded");
        const b = $("#enlarge");
        b.title = on ? "Restore close-up" : "Expand close-up";
        b.setAttribute("aria-label", b.title);
        b.innerHTML = on
          ? "×"
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5"/></svg>';
        if (on && innerWidth < 906)
          $("article").scrollIntoView({ block: "start" });
      });
      $("#seek").oninput = (e) => {
        time = (duration * Number(e.target.value)) / 1000;
        running = false;
        motion();
      };
    }
    btn("#prev", () => jump(step - 1));
    btn("#next", () => jump(step + 1));
    Array.from($("#bars").children).forEach(
      (b, j) => (b.onclick = () => jump(j)),
    );
    btn("#motion", () => {
      if (time >= duration) {
        jump(0);
        return;
      }
      running = !running;
      motion();
    });
  }
  a.scrollTop = 0;
  jump(0, true);
  refresh();
}
function motion() {
  let b = $("#motion");
  if (b) {
    b.innerHTML =
      time >= duration
        ? icon("rotate-ccw") + "Repeat"
        : running
          ? icon("pause") + "Pause"
          : "Resume";
    refresh();
  }
}
function jump(j, reset = false) {
  step = (j + steps.length) % steps.length;
  time = 0;
  running = !study();
  if (!study()) {
    $("#count").textContent =
      intro && step == 0
        ? "Movement"
        : "Step " +
          (step + 1 - Number(intro)) +
          " of " +
          (steps.length - Number(intro));
    $("h3").textContent = steps[step][1];
    $("#explain p").textContent = steps[step][2];
    $("#part").textContent = steps[step][0];
    motion();
  }
  view?.select(
    steps.slice(+intro).map((a) => a[0]),
    Math.max(0, step - Number(intro)),
    reset,
    study() ? "Atlas" : topics[id][0],
    study() && atlas[id].kind == "Cells" ? atlas[id].name : null,
    step,
  );
}
function setLayer(k) {
  layer = k;
  view?.layer(k);
  for (let [id, val] of [
    ["inside", 1],
    ["outside", 0],
  ]) {
    let b = $("#" + id);
    b.classList.toggle("on", k === val);
    b.setAttribute("aria-pressed", k === val);
  }
}
btn("#inside", () => setLayer(1));
btn("#outside", () => setLayer(0));
for (let [n, k] of [
  ["plus", 1.25],
  ["minus", 0.8],
  ["reset", 0],
])
  btn("#" + n, () => view?.scale(k));
function modal(title, body) {
  running = false;
  motion();
  $("dialog div").innerHTML = "<h2>" + title + "</h2>" + body;
  $("dialog").showModal();
  refresh();
}
btn("#help", () =>
  modal(
    "Exploring Health Synk",
    "<p>Select an activity to start its animation. Tap a label or a segment to revisit a step. Drag sideways to rotate, drag vertically to pan, and use − to see the whole body.</p><p>Skin and Cutaway share the same movement and timeline. Switch between them without losing your place. The close-up isolates the active structure in both views. Drag it to rotate, use the corners icon to enlarge, or move the slider to pause and inspect a moment. The moving marker represents a location, material or signal. Time and scale are simplified.</p><p>Anatomy is a selection of " +
      atlas.length +
      " entries. Many entries use regional markers. This independent educational guide is not a diagnostic tool.</p>",
  ),
);
btn("#sources", () =>
  modal(
    "Sources & scope",
    "<p>Independent educational illustrations. Timings, colors and organ shapes are approximate. Myth examples are discussion prompts, not survey findings or claims about what all Indians believe. Links provide background reading, not validation of each illustration or claim.</p>" +
      sourceNames
        .slice(1)
        .map((_, i) => source(i + 1))
        .join("") +
      "<p>Male body adapted from MakeHuman (CC0). Product photos come from Apple India, WHOOP and Temple. The 3D diagrams are independent illustrations. No health data is collected.</p>",
  ),
);
btn("#close", () => $("dialog").close());
function choose(n) {
  let j = steps.findIndex((s, k) => (!intro || k > 0) && s[0] == n);
  if (study() && atlas[id].kind == "Cells") return;
  if (!study() && j >= 0) return jump(j);
  let i = atlas.findIndex((a) => a.name == n);
  if (i >= 0) {
    if (!study()) history.pushState(null, "", "#anatomy");
    selectPage();
    open(i);
  }
}
search.oninput = list;
window.onhashchange = selectPage;
let last = 0;
function tick(t) {
  let dt = Math.min(250, t - last);
  last = t;
  if (running && !document.hidden) {
    time += dt;
    if (time >= duration) {
      if (step < steps.length - 1) jump(step + 1);
      else {
        time = duration;
        running = false;
        motion();
      }
    }
  }
  if (!study())
    Array.from($("#bars").children).forEach(
      (b, j) =>
        (b.firstChild.style.width =
          (j < step ? 100 : j == step ? (time / duration) * 100 : 0) + "%"),
    );
  if (page === "home") {
    const slider = $("#seek");
    slider.value = (1000 * time) / duration;
    slider.style.setProperty("--elapsed", (100 * time) / duration + "%");
  }
  view?.frame(dt, study() ? 1800 : (8000 * time) / duration);
  if (page === "home") view?.focus();
  if (page == "wearables") showDevice(id, step, time / duration, layer);
  requestAnimationFrame(tick);
}
async function boot() {
  links = (await fetch("./links.txt").then((r) => r.text())).trim().split("\n");
  selectPage();
  try {
    view = await model($("#stage"), choose);
    jump(step, true);
  } catch (e) {
    console.error(e);
    $("#stage").textContent = "WebGL 2 is required for the 3D view.";
  }
  requestAnimationFrame(tick);
}
boot();

window.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    $("main").classList.contains("expanded") &&
    !$("dialog").open
  )
    $("#enlarge").click();
});
