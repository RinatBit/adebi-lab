"use strict";

const { authors, works, publishers } = ADEBI;
const main = document.getElementById("main");
const topbar = document.getElementById("topbar");
const backLink = document.getElementById("back-link");
const bookmarkButton = document.getElementById("topbar-bookmark");
const homeMarkup = main.innerHTML;

// Phosphor Icons 2.1.1 (MIT). See media/Phosphor-LICENSE.txt.
const icons = {
  book: "<path d=\"M232,56V200H160a32,32,0,0,0-32,32V88a32,32,0,0,1,32-32Z\" opacity=\"0.2\"/><path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z\"/>",
  pen: "<path d=\"M215.8,119.6l-69.26,70.06a8,8,0,0,1-5.65,2.34H64.2V115.31a8,8,0,0,1,2.34-5.65L112.2,64.52V144l24-24Z\" opacity=\"0.2\"/><path d=\"M221.28,34.75a64,64,0,0,0-90.49,0L60.69,104A15.9,15.9,0,0,0,56,115.31v73.38L26.34,218.34a8,8,0,0,0,11.32,11.32L67.32,200H140.7A15.92,15.92,0,0,0,152,195.32l0,0,69.23-70A64,64,0,0,0,221.28,34.75ZM142.07,46.06A48,48,0,0,1,211.79,112H155.33l34.35-34.34a8,8,0,0,0-11.32-11.32L120,124.69V67.87ZM72,115.35l32-31.67v57l-32,32ZM140.7,184H83.32l56-56h56.74Z\"/>",
  school: "<path d=\"M192,80v96H104a32,32,0,1,0-32-32H64V80Z\" opacity=\"0.2\"/><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H53.39a8,8,0,0,0,7.23-4.57,48,48,0,0,1,86.76,0,8,8,0,0,0,7.23,4.57H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM80,144a24,24,0,1,1,24,24A24,24,0,0,1,80,144Zm136,56H159.43a64.39,64.39,0,0,0-28.83-26.16,40,40,0,1,0-53.2,0A64.39,64.39,0,0,0,48.57,200H40V56H216ZM56,96V80a8,8,0,0,1,8-8H192a8,8,0,0,1,8,8v96a8,8,0,0,1-8,8H176a8,8,0,0,1,0-16h8V88H72v8a8,8,0,0,1-16,0Z\"/>",
  layers: "<path d=\"M48,72h64V184H48ZM190.64,38.39a8,8,0,0,0-9.5-6.21l-46.81,10a8.07,8.07,0,0,0-6.15,9.57L139.79,107l62.46-13.42Z\" opacity=\"0.2\"/><path d=\"M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm6.62,31.47,46.82-10.05,3.34,15.9L146,97.53Zm6.64,31.57,46.82-10.06,13.3,63.24-46.82,10.06ZM216,197.94l-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm0,32h48v96H56Zm48,128H56V192h48v16Z\"/>",
  search: "<path d=\"M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z\"/>",
  filter: "<path d=\"M40,92H70.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24H137.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24Zm64-24A12,12,0,1,1,92,80,12,12,0,0,1,104,68Zm112,96H201.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24h94.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24Zm-48,24a12,12,0,1,1,12-12A12,12,0,0,1,168,188Z\"/>",
  bookmark: "<path d=\"M184,28H72A20,20,0,0,0,52,48V224a12,12,0,0,0,18.36,10.18l57.63-36,57.65,36A12,12,0,0,0,204,224V48A20,20,0,0,0,184,28Zm-4,174.35-45.65-28.53a12,12,0,0,0-12.72,0L76,202.35V52H180Z\"/>",
  bookmarkFilled: "<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z\"/>",
  calendar: "<path d=\"M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Zm92-76a16,16,0,1,1-16-16A16,16,0,0,1,144,128Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,192,128ZM96,176a16,16,0,1,1-16-16A16,16,0,0,1,96,176Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,144,176Zm48,0a16,16,0,1,1-16-16A16,16,0,0,1,192,176Z\"/>",
  idea: "<path d=\"M208,104a79.86,79.86,0,0,1-30.59,62.92A24.29,24.29,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6a24.11,24.11,0,0,0-9.3-19A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24A80,80,0,0,1,208,104Z\" opacity=\"0.2\"/><path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.5C39.74,56.83,78.26,17.15,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.64,71.64,0,0,0,27.64,56.3h0A32,32,0,0,1,96,186v6h24V147.31L90.34,117.66a8,8,0,0,1,11.32-11.32L128,132.69l26.34-26.35a8,8,0,0,1,11.32,11.32L136,147.31V192h24v-6a32.12,32.12,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Z\"/>",
  question: "<path d=\"M144,180a16,16,0,1,1-16-16A16,16,0,0,1,144,180Zm92-52A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128ZM128,64c-24.26,0-44,17.94-44,40v4a12,12,0,0,0,24,0v-4c0-8.82,9-16,20-16s20,7.18,20,16-9,16-20,16a12,12,0,0,0-12,12v8a12,12,0,0,0,23.73,2.56C158.31,137.88,172,122.37,172,104,172,81.94,152.26,64,128,64Z\"/>",
  quiz: "<path d=\"M208,48V216a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8H96a39.83,39.83,0,0,0-8,24v8h80V64a39.83,39.83,0,0,0-8-24h40A8,8,0,0,1,208,48Z\" opacity=\"0.2\"/><path d=\"M168,152a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,152Zm-8-40H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm56-64V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V48A16,16,0,0,1,56,32H92.26a47.92,47.92,0,0,1,71.48,0H200A16,16,0,0,1,216,48ZM96,64h64a32,32,0,0,0-64,0ZM200,48H173.25A47.93,47.93,0,0,1,176,64v8a8,8,0,0,1-8,8H88a8,8,0,0,1-8-8V64a47.93,47.93,0,0,1,2.75-16H56V216H200Z\"/>",
  headphones: "<path d=\"M80,144v40a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V128H64A16,16,0,0,1,80,144Zm112-16a16,16,0,0,0-16,16v40a16,16,0,0,0,16,16h16a16,16,0,0,0,16-16V128Z\" opacity=\"0.2\"/><path d=\"M201.89,54.66A104.08,104.08,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88,88,0,0,1,128,40h.67a87.71,87.71,0,0,1,87,80H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h16a24,24,0,0,0,24-24V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm152,48a8,8,0,0,1-8,8H192a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24Z\"/>",
  frame: "<path d=\"M104,104V208H40a8,8,0,0,1-8-8V104Z\" opacity=\"0.2\"/><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V96H40V56ZM40,112H96v88H40Zm176,88H112V112H216v88Z\"/>",
  check: "<path d=\"M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z\"/>",
  close: "<path d=\"M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z\"/>",
  magnify: "<path d=\"M156,112a12,12,0,0,1-12,12H124v20a12,12,0,0,1-24,0V124H80a12,12,0,0,1,0-24h20V80a12,12,0,0,1,24,0v20h20A12,12,0,0,1,156,112Zm76.49,120.49a12,12,0,0,1-17,0L168,185a92.12,92.12,0,1,1,17-17l47.54,47.53A12,12,0,0,1,232.49,232.49ZM112,180a68,68,0,1,0-68-68A68.08,68.08,0,0,0,112,180Z\"/>",
  print: "<path d=\"M214.67,68H204V40a12,12,0,0,0-12-12H64A12,12,0,0,0,52,40V68H41.33C25.16,68,12,80.56,12,96v80a12,12,0,0,0,12,12H52v28a12,12,0,0,0,12,12H192a12,12,0,0,0,12-12V188h28a12,12,0,0,0,12-12V96C244,80.56,230.84,68,214.67,68ZM76,52H180V68H76ZM180,204H76V172H180Zm40-40H204v-4a12,12,0,0,0-12-12H64a12,12,0,0,0-12,12v4H36V96c0-2.17,2.44-4,5.33-4H214.67c2.89,0,5.33,1.83,5.33,4Zm-16-44a16,16,0,1,1-16-16A16,16,0,0,1,204,120Z\"/>",
  back: "<path d=\"M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z\"/>",
  chevronLeft: "<path d=\"M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z\"/>",
  chevronRight: "<path d=\"M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z\"/>",
  chevronDown: "<path d=\"M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z\"/>",
  play: "<path d=\"M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z\"/>",
  pause: "<path d=\"M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z\"/>",
  rewind: "<path d=\"M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z\"/>",
  forward: "<path d=\"M244,56v48a12,12,0,0,1-12,12H184a12,12,0,1,1,0-24H201.1l-19-17.38c-.13-.12-.26-.24-.38-.37A76,76,0,1,0,127,204h1a75.53,75.53,0,0,0,52.15-20.72,12,12,0,0,1,16.49,17.45A99.45,99.45,0,0,1,128,228h-1.37A100,100,0,1,1,198.51,57.06L220,76.72V56a12,12,0,0,1,24,0Z\"/>",
  clock: "<path d=\"M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm68-84a12,12,0,0,1-12,12H128a12,12,0,0,1-12-12V72a12,12,0,0,1,24,0v44h44A12,12,0,0,1,196,128Z\"/>"
};

function icon(name) {
  const aliases = { headphone: "headphones", zoom: "magnify" };
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 256 256" fill="currentColor">${icons[aliases[name] ?? name] ?? ""}</svg>`;
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, mark => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[mark]);
}

function catalogPath(publisher) {
  return "#/baspa/" + publisher.id;
}

function workPath(publisher, id, step = "", extra = "") {
  const chapter = step && step !== "author" ? "/" + step : "";
  return catalogPath(publisher) + "/" + id + chapter + (extra && chapter ? "/" + extra : "");
}

function teacherPath(publisher, id, page = "") {
  return "#/mugalim" + (publisher ? "/" + publisher.id : "") + (id ? "/" + id : "") + (id && page ? "/" + page : "");
}

function linkToSource([label, url]) {
  return `<a class="source-link" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(label)}</a>`;
}

const progressKey = "adebi-lab-progress-v1";
const lastWorkKey = "adebi-lab-last-work-v1";
const bookmarkKey = "adebi-lab-bookmarks-v1";

function readStored(key, fallback = {}) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function storeValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Progress is still available in the open tab.
  }
}

const progress = readStored(progressKey);
const bookmarks = readStored(bookmarkKey);

function isBookmarked(id) {
  return Object.hasOwn(bookmarks, id) && bookmarks[id] === true;
}

function updateBookmarkButton(id) {
  const saved = isBookmarked(id);
  bookmarkButton.setAttribute("aria-pressed", String(saved));
  bookmarkButton.innerHTML = icon(saved ? "bookmarkFilled" : "bookmark");
}

function getProgress(id) {
  return progress[id];
}

function recordProgress(id, score) {
  const best = Math.max(Number(progress[id]?.best) || 0, score);
  progress[id] = { done: true, best };
  storeValue(progressKey, progress);
  return progress[id];
}

function choosePublisher() {
  const recent = readStored(lastWorkKey).publisher;
  return {
    title: "Баспаны таңда",
    back: "#/",
    className: "flow--chooser",
    content: `<header class="page-head chooser-head">
        <div class="ornament-rule" aria-hidden="true"></div>
        <h1>Баспаны таңда</h1>
        <div class="ornament-rule" aria-hidden="true"></div>
      </header>
      <ul class="publisher-list" aria-label="Баспалар">
        ${publishers.map(publisher => `<li>
          <a class="publisher-option theme-${publisher.color}${recent === publisher.id ? " is-recent" : ""}" href="${catalogPath(publisher)}">
            <span class="publisher-symbol">${icon(publisher.icon)}</span>
            <span class="publisher-label">${safe(publisher.name)}<span class="publisher-arrow">${icon("chevronRight")}</span></span>
          </a>
        </li>`).join("")}
      </ul>`
  };
}

const genres = [
  ["all", "Барлық жанр"],
  ["folk", "Ауыз әдебиеті"],
  ["verse", "Өлең мен мысал"],
  ["prose", "Проза"]
];
const catalogStates = new Map();
const worksPerPage = 5;

function drawCatalogResults(root, publisher, state) {
  const search = state.query.trim().toLocaleLowerCase("kk").normalize("NFC");
  const matches = publisher.works.filter(id => {
    const work = works[id];
    const searchable = (work.title + " " + authors[work.author].name).toLocaleLowerCase("kk");
    return (state.genre === "all" || state.genre === work.group) &&
      (!state.saved || isBookmarked(id)) && searchable.includes(search);
  });
  const pages = Math.max(1, Math.ceil(matches.length / worksPerPage));
  state.page = Math.max(1, Math.min(state.page, pages));
  const start = (state.page - 1) * worksPerPage;
  const visible = matches.slice(start, start + worksPerPage);
  root.querySelector("#catalog-status").textContent = matches.length
    ? `${start + 1}–${start + visible.length} / ${matches.length} шығарма`
    : "";
  root.querySelector("#catalog-results").innerHTML = visible.length
    ? `<ul class="catalog-list">${visible.map(id => {
      const work = works[id];
      const done = getProgress(id)?.done;
      const saved = isBookmarked(id);
      return `<li><a class="catalog-row" href="${workPath(publisher, id)}">
        <img src="./media/tile-${id}.webp" alt="" width="168" height="124" loading="lazy">
        <span class="catalog-entry"><strong>${safe(work.title)}</strong>
          <span>${safe(authors[work.author].name)}</span></span>
        ${saved || done ? `<span class="catalog-marks">
          ${saved ? `<span class="catalog-bookmark" title="Белгіленген">${icon("bookmarkFilled")}<span class="sr-only">Белгіленген</span></span>` : ""}
          ${done ? `<span class="catalog-done" title="Тест аяқталды">${icon("check")}<span class="sr-only">Тест аяқталды</span></span>` : ""}
        </span>` : ""}
      </a></li>`;
    }).join("")}</ul>`
    : '<p class="catalog-empty">Шығарма табылмады. Іздеу сөзін немесе сүзгіні өзгертіп көр.</p>';
  const navigation = root.querySelector("#catalog-pages");
  navigation.hidden = pages === 1;
  navigation.querySelector('[data-page="-1"]').disabled = state.page === 1;
  navigation.querySelector('[data-page="1"]').disabled = state.page === pages;
}

function chooseWork(publisher) {
  if (!catalogStates.has(publisher.id)) {
    catalogStates.set(publisher.id, { query: "", genre: "all", saved: false, page: 1, optionsOpen: false });
  }
  const state = catalogStates.get(publisher.id);
  return {
    title: publisher.name,
    back: "#/baspa",
    className: "flow--catalog",
    content: `<header class="page-head"><h1>Шығарманы таңда</h1><p>${safe(publisher.name)}</p></header>
      <details class="catalog-tools" ${state.optionsOpen ? "open" : ""}>
        <summary>${icon("search")} <span>Іздеу және сүзгі</span>${icon("filter")}</summary>
        <div class="catalog-inputs">
          <label class="form-field">Шығарма немесе автор
            <input type="search" id="catalog-query" value="${safe(state.query)}" maxlength="100" autocomplete="off">
          </label>
          <label class="form-field">Жанр
            <select id="catalog-genre">${genres.map(([key, text]) => `<option value="${key}" ${key === state.genre ? "selected" : ""}>${text}</option>`).join("")}</select>
          </label>
          <label class="catalog-saved"><input type="checkbox" id="catalog-saved" ${state.saved ? "checked" : ""}> Белгіленген шығармалар</label>
        </div>
      </details>
      <div class="catalog-count-row">
        <p class="catalog-status" id="catalog-status" role="status"></p>
        <div class="ornament-rule" aria-hidden="true"></div>
      </div>
      <div id="catalog-results"></div>
      <nav class="catalog-pages" id="catalog-pages" aria-label="Шығармалар беттері" hidden>
        <button class="button button--outline" type="button" data-page="-1">${icon("chevronLeft")} Алдыңғы</button>
        <div class="ornament-rule" aria-hidden="true"></div>
        <button class="button button--primary" type="button" data-page="1">Келесі ${icon("chevronRight")}</button>
      </nav>
      <details class="catalog-secondary">
        <summary>Оқулық туралы</summary>
        <p>${safe(publisher.edition)}</p>
        <p>${safe(publisher.description)}</p>
        <div class="catalog-credits">
          ${linkToSource(publisher.source)}
          <a class="text-link" href="#/derekkoz?baspa=${publisher.id}">Дереккөздер</a>
        </div>
      </details>`,
    mount(root) {
      const redraw = () => drawCatalogResults(root, publisher, state);
      root.querySelector(".catalog-tools").addEventListener("toggle", event => {
        state.optionsOpen = event.currentTarget.open;
      });
      root.querySelector("#catalog-query").addEventListener("input", event => {
        state.query = event.target.value;
        state.page = 1;
        redraw();
      });
      root.querySelector("#catalog-genre").addEventListener("change", event => {
        state.genre = event.target.value;
        state.page = 1;
        redraw();
      });
      root.querySelector("#catalog-saved").addEventListener("change", event => {
        state.saved = event.target.checked;
        state.page = 1;
        redraw();
      });
      root.querySelector("#catalog-pages").addEventListener("click", event => {
        const button = event.target.closest("[data-page]");
        if (!button || button.disabled) return;
        state.page += Number(button.dataset.page);
        redraw();
        root.querySelector(".catalog-row")?.focus();
      });
      redraw();
    }
  };
}

function readRoute() {
  const [pathname, rawQuery = ""] = location.hash.replace(/^#/, "").split("?");
  const [area, publisherId, id, step, extra] = pathname.split("/").filter(Boolean);
  const publisher = publishers.find(candidate => candidate.id === publisherId);
  const params = new URLSearchParams(rawQuery);
  return { area, publisher, id: publisher?.works.includes(id) ? id : undefined, step, extra, params };
}

let unmountView;

function display(view, key, fromNavigation) {
  if (typeof unmountView === "function") unmountView();
  document.body.dataset.view = key;
  document.body.dataset.theme = view.workId ? "lesson" : "browse";
  main.dataset.route = key;
  main.className = ("flow " + (view.className ?? "")).trim();
  topbar.hidden = !view.back;
  if (view.back) backLink.href = view.back;
  bookmarkButton.hidden = !view.workId;
  bookmarkButton.dataset.work = view.workId ?? "";
  updateBookmarkButton(view.workId);
  main.innerHTML = view.content;
  document.title = view.title && view.title !== "Әдеби LAB" ? view.title + " | Әдеби LAB" : "Әдеби LAB";
  unmountView = view.mount?.(main);
  window.scrollTo(0, 0);
  if (fromNavigation) {
    const heading = main.querySelector("h1") ?? main;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

function render(fromNavigation = false) {
  const route = readRoute();
  const { area, publisher, id, step, extra, params } = route;
  if (area === "baspa") {
    if (id && publisher) {
      storeValue(lastWorkKey, { publisher: publisher.id, id });
      if (step === "komekshi") {
        display(renderHelper({ publisher, id, params }), "komekshi", fromNavigation);
      } else {
        const chapter = step === "quotes" ? "komiks" : lessonSteps.find(item => item.id === step)?.id ?? "author";
        if (step === "quotes") history.replaceState(history.state, "", workPath(publisher, id, "komiks"));
        const knownExtra =
          (chapter === "audio" && ["matin", "suraq", "tapsyrma"].includes(extra)) ||
          (chapter === "komiks" && extra === "korset");
        display(renderLesson({ publisher, id, step: chapter, extra: knownExtra ? extra : "", params }),
          chapter + (knownExtra ? "/" + extra : ""), fromNavigation);
      }
    } else if (publisher) {
      display(chooseWork(publisher), "catalog", fromNavigation);
    } else {
      display(choosePublisher(), "publishers", fromNavigation);
    }
  } else if (area === "mugalim") {
    display(renderTeacher({ publisher, id, page: step, params }), "teacher", fromNavigation);
  } else if (area === "derekkoz") {
    display(renderSources({ params }), "sources", fromNavigation);
  } else if (area === "komekshi") {
    const last = readStored(lastWorkKey);
    const previousPublisher = publishers.find(candidate => candidate.id === last.publisher);
    const currentPublisher = previousPublisher ?? publishers.find(candidate => candidate.id === "atamura");
    const currentId = currentPublisher.works.includes(last.id) ? last.id : currentPublisher.works[0];
    display(renderHelper({ publisher: currentPublisher, id: currentId, params }), "komekshi", fromNavigation);
  } else {
    display({ title: "Әдеби LAB", className: "flow--home", content: homeMarkup }, "home", fromNavigation);
  }
}

document.getElementById("back-icon").innerHTML = icon("back");
document.getElementById("book-icon").innerHTML = icon("book");
bookmarkButton.addEventListener("click", () => {
  const id = bookmarkButton.dataset.work;
  if (!Object.hasOwn(works, id)) return;
  if (isBookmarked(id)) delete bookmarks[id];
  else bookmarks[id] = true;
  storeValue(bookmarkKey, bookmarks);
  updateBookmarkButton(id);
});
document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => render(true));
render();
