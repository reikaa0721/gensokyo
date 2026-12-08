import "./style.css";
import { icons } from "./icons.js";
import {
  art,
  landmarks,
  places,
  seasonCards,
  seasons,
  secrets,
} from "./world.js";
import { mountMap } from "./map.js";
import { createAmbience, mountWeather } from "./atmosphere.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const symbol = (name) => icons[name] || "";
const storageKey = "gensokyo.travel.v1";

function readJournal() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data))
      return new Set(
        places.filter((p) => data.includes(p.id)).map((p) => p.id),
      );
  } catch {
    // Exploration still works for visitors who disable browser storage.
  }
  return new Set();
}

const visited = readJournal();

function remember(id) {
  if (visited.has(id)) return false;
  visited.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...visited]));
  } catch {
    // Keep this visit in memory if persistence is unavailable.
  }
  return true;
}

for (const node of $$("[data-icon]"))
  node.innerHTML = symbol(node.dataset.icon);

const hero = $(".hero");
const heroArt = $(".hero-art");
const heroWeather = mountWeather($(".hero-particles"), 39);
const mapWeather = mountWeather($(".map-weather"), 26);
const ambience = createAmbience();
const mapViewport = $(".map-viewport");
const dialog = $(".detail-dialog");
const dialogBody = $(".dialog-body");
const roamButton = $(".roam");
const roamHint = $(".roam-hint");
const markerLayer = $(".markers");
let season = "summer";
let time = "day";
let visualSeason = "late";
let camera;
let toastTimer;
let dialogOpener;
let sceneVersion = 0;

const seasonButtons = new Map();
for (const [key, item] of Object.entries(seasons)) {
  const button = document.createElement("button");
  button.dataset.season = key;
  button.setAttribute("aria-label", item.name + "季");
  button.innerHTML = symbol(item.icon) + item.name;
  button.onclick = () => setSeason(key);
  $(".season-select").append(button);
  seasonButtons.set(key, button);
}

function showToast(message) {
  const toast = $(".toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function renderProgress() {
  const count = secrets.filter((place) => visited.has(place.id)).length;
  $(".progress-count").textContent = String(count).padStart(2, "0") + " / 04";
  $(".progress-track").setAttribute("aria-valuenow", count);
  $(".progress-track span").style.width = count * 25 + "%";
  $(".clue").textContent =
    count === secrets.length
      ? "四处秘境已全部载入手记。"
      : "同一条山路，在不同的时节会通往不同的地方。";
}

function matchesMoment(place) {
  return place.season === season && place.time === time;
}

function withinReach(place) {
  const { position } = camera;
  return Math.hypot(position.x - place.x, position.y - place.y) <= 8;
}

const markers = new Map();
for (const place of places) {
  const marker = document.createElement("button");
  marker.className = place.time ? "marker secret" : "marker";
  marker.style.left = place.x + "%";
  marker.style.top = place.y + "%";
  marker.dataset.place = place.id;
  const disk = document.createElement("span");
  disk.innerHTML = symbol(place.icon);
  const name = document.createElement("span");
  marker.append(disk, name);
  marker.onclick = () => {
    if (
      !place.time ||
      visited.has(place.id) ||
      (!marker.hidden && matchesMoment(place))
    ) {
      openPlace(place);
    }
  };
  markerLayer.append(marker);
  markers.set(place.id, { marker, name });
}

function renderMap(state) {
  camera = state;
  for (const place of places) {
    const { marker, name } = markers.get(place.id);
    const known = !place.time || visited.has(place.id);
    const exposed =
      place.time &&
      matchesMoment(place) &&
      (state.roaming ? withinReach(place) : state.scale >= 1.65);
    const label = known ? place.name : "异象";
    marker.hidden = !known && !exposed;
    marker.classList.toggle("unfound", !known);
    if (name.textContent !== label) {
      name.textContent = label;
      marker.setAttribute("aria-label", known ? label : "调查异象");
    }
  }
  if (state.roaming) {
    const near = secrets.find(
      (place) =>
        !visited.has(place.id) && matchesMoment(place) && withinReach(place),
    );
    const hint = near
      ? "附近出现了异象。轻触发光的标记，调查这处入口。"
      : "使用方向键、WASD 或地图方向按钮移动，也可以轻触地面前往。";
    if (roamHint.textContent !== hint) roamHint.textContent = hint;
  }
}

const map = mountMap(mapViewport, renderMap);

function updateSeasonText() {
  const seasonData = seasons[season];
  for (const [key, button] of seasonButtons)
    button.setAttribute("aria-pressed", key === season);
  for (const button of $$("[data-time]"))
    button.setAttribute("aria-pressed", button.dataset.time === time);
  $(".season-note").textContent = seasonData.note;
  $("[data-hero-season]").textContent =
    time === "night" ? seasonData.title + "  ·  山谷入夜" : seasonData.caption;
  hero.dataset.night = time === "night";
  $(".map-night").classList.toggle("is-night", time === "night");
  mapViewport.dataset.season = season;
  mapViewport.dataset.time = time;
  ambience.setScene(season, time === "night");
  heroWeather(season, time === "night");
  mapWeather(season, time === "night");
  renderMap(camera);
}

async function setSeason(key) {
  season = key;
  updateSeasonText();
  const version = ++sceneVersion;
  if (visualSeason === key) return;
  const scene = new Image();
  scene.src = art(key);
  scene.alt = "";
  scene.className = "hero-scene";
  try {
    await scene.decode();
    if (version !== sceneVersion) return;
    visualSeason = key;
    hero.dataset.season = key;
    heroArt.replaceChildren(scene);
  } catch {
    // Retain the base painting if the seasonal asset cannot load.
  }
}

for (const button of $$("[data-time]")) {
  button.onclick = () => {
    time = button.dataset.time;
    updateSeasonText();
  };
}

function showDialog() {
  map.stopMovement();
  if (!dialog.open) {
    dialogOpener = document.activeElement;
    dialog.showModal();
  }
  $(".dialog-close").focus();
}

function openPlace(place) {
  const isNew = remember(place.id);
  renderProgress();
  renderMap(camera);
  const moment = place.time ? place.clue : place.blurb;
  dialogBody.innerHTML = `
    <img class="dialog-art" src="${art(place.season)}" alt="">
    <div class="dialog-copy">
      <div class="section-index"><i></i> ${place.region}</div>
      <h2 id="dialog-title">${place.name}</h2>
      <p>${place.story}</p>
      <p class="detail-note">${isNew && place.time ? "已载入旅人手记。" : moment}</p>
      <button type="button" class="primary" data-walk-here>${symbol("footprints")} 从此地出发 ${symbol("arrow-right")}</button>
    </div>`;
  $("[data-walk-here]").onclick = () => {
    dialog.close();
    setRoaming(true, place);
  };
  showDialog();
}

function openJournal() {
  const found = secrets.filter((place) => visited.has(place.id)).length;
  const list = (items) =>
    items
      .map((place) => {
        const known = visited.has(place.id);
        const title = known
          ? `<button type="button" data-entry="${place.id}">${place.name}</button>`
          : place.time
            ? "尚未发现"
            : place.name;
        const copy = place.time && !known ? place.clue : place.region;
        return `<li><span>${title}</span><small>${copy}</small></li>`;
      })
      .join("");
  dialogBody.innerHTML = `<div class="dialog-copy">
    <div class="section-index"><i></i> TRAVEL JOURNAL</div>
    <h2 id="dialog-title">旅人手记</h2>
    <p>已发现 ${found} / ${secrets.length} 处秘境。旅途记录保存在此浏览器中。</p>
    <ul class="journal-list" aria-label="秘境线索">${list(secrets)}</ul>
    <ul class="journal-list" aria-label="拜访过的地标">${list(landmarks.filter((p) => visited.has(p.id)))}</ul>
  </div>`;
  for (const button of $$("[data-entry]")) {
    button.onclick = () =>
      openPlace(places.find((p) => p.id === button.dataset.entry));
  }
  showDialog();
}

for (const trigger of $$("[data-journal]")) trigger.onclick = openJournal;
$(".dialog-close").onclick = () => dialog.close();
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  if (
    dialogOpener?.isConnected &&
    !dialogOpener.hidden &&
    !mapViewport.contains(document.activeElement)
  ) {
    dialogOpener.focus({ preventScroll: true });
  }
});

function setRoaming(active, place) {
  map.setRoaming(active, place);
  roamButton.setAttribute("aria-pressed", active);
  roamButton.children[1].textContent = active ? "结束漫游" : "徒步漫游";
  roamHint.hidden = !active;
  $(".map-help").classList.toggle("walking", active);
  $(".map-help").textContent = active
    ? "轻触地面或用方向键移动"
    : "拖动平移 · 滚轮缩放";
  if (active) {
    mapViewport.focus({ preventScroll: true });
    mapViewport.scrollIntoView({ block: "center" });
  }
}

roamButton.onclick = () =>
  setRoaming(roamButton.getAttribute("aria-pressed") !== "true");

for (const place of seasonCards) {
  const button = document.createElement("button");
  button.className = "place-card";
  button.dataset.card = place.id;
  button.innerHTML = `<span class="place-image"><img src="${art(place.season)}" alt="" loading="lazy" width="760" height="505"><span class="place-tag">${seasons[place.season].name} · ${seasons[place.season].title}</span></span>
    <span class="place-content"><span class="place-title">${place.name}${symbol("arrow-up-right")}</span><small>${place.blurb}</small></span>`;
  button.onclick = () => {
    setSeason(place.season);
    openPlace(place);
  };
  $(".place-grid").append(button);
}

const sound = $(".sound");
sound.onclick = async () => {
  sound.disabled = true;
  try {
    const enabled = await ambience.toggle();
    sound.setAttribute("aria-pressed", enabled);
    sound.setAttribute("aria-label", enabled ? "关闭环境音" : "开启环境音");
    sound.firstElementChild.innerHTML = symbol(
      enabled ? "volume-2" : "volume-x",
    );
  } catch {
    showToast("这个浏览器暂时无法播放环境音。");
  } finally {
    sound.disabled = false;
  }
};

const navLinks = $$(".main-nav a");
for (const link of navLinks) {
  link.onclick = () => {
    for (const item of navLinks) item.removeAttribute("aria-current");
    link.setAttribute("aria-current", "location");
  };
}
renderProgress();
updateSeasonText();
