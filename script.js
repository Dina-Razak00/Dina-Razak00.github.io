// The pixel-art pictures (colours, sprites, pixelSvg) and the skills list live in pixels.js, loaded first.

document.querySelectorAll("[data-sprite]").forEach(el => {
  const sprite = sprites[el.dataset.sprite];
  if (Array.isArray(sprite)) el.innerHTML = pixelSvg(sprite);
  else if (sprite) el.innerHTML = pixelSvg(sprite.rows, sprite.palette);
});

// ---------- Skills: the RPG inventory ----------

const invGrid = document.querySelector(".inv-grid");
skills.forEach((skill, i) => {
  const slot = document.createElement("button");
  slot.className = "slot";
  slot.title = skill.name;
  slot.innerHTML = `<span>${pixelSvg(sprites[skill.sprite])}</span>`;
  ["mouseenter", "focus", "click"].forEach(type => slot.addEventListener(type, () => pickSkill(i)));
  invGrid.appendChild(slot);
});

// Shows the item's name and description in the box under the slots
function pickSkill(index) {
  const skill = skills[index];
  invGrid.querySelectorAll(".slot").forEach((slot, i) => slot.classList.toggle("picked", i === index));
  document.querySelector(".inv-icon").innerHTML = pixelSvg(sprites[skill.sprite]);
  document.querySelector(".inv-name").textContent = skill.name;
  document.querySelector(".inv-desc").textContent = skill.desc;
}
pickSkill(0);

// ---------- photo viewer: click a cat photo to see it big ----------
// (also the pictures in "How I made it")
const viewer = document.querySelector(".viewer");
document.querySelectorAll(".cat-card img, .devlog .zoom, .game .zoom").forEach(photo => photo.addEventListener("click", () => {
  viewer.querySelector("img").src = photo.src;
  viewer.querySelector("img").alt = photo.alt;
  const card = photo.closest(".cat-card");
  viewer.querySelector("figcaption").textContent = card ? card.querySelector("b").textContent : photo.alt;
  viewer.classList.add("open");
}));
// closes with the X, by clicking outside the photo, or with Esc
viewer.addEventListener("click", e => { if (e.target === viewer || e.target.closest(".close")) viewer.classList.remove("open"); });

// ---------- "How I made it" window ----------
const devlog = document.querySelector(".devlog");
document.querySelector(".btn.more").addEventListener("click", e => {
  e.preventDefault();
  devlog.classList.add("open");
  devlog.querySelector(".win-body").scrollTop = 0;
});
devlog.addEventListener("click", e => { if (e.target === devlog || e.target.closest(".win-close")) devlog.classList.remove("open"); });

// Esc closes the photo first, then the window
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (viewer.classList.contains("open")) viewer.classList.remove("open");
  else devlog.classList.remove("open");
});

// ---------- the L / R menu ----------
const tabs = [...document.querySelectorAll(".tab")];
const names = { about: "About Me", games: "My Games", skills: "Skills" };
// For trying things out: site.html?theme=pink (or purple, pages) and &page=about (or games, skills)
const options = new URLSearchParams(location.search);
document.body.dataset.theme = options.get("theme") || "pages"; // Dina's pick: every page its own colour
let current = Math.max(0, tabs.findIndex(tab => tab.dataset.page === (options.get("page") || "games")));

// ---------- visitor counter (GoatCounter) ----------
// Each tab counts as its own page (/about, /games, /skills); link clicks count as events.
// GoatCounter ignores localhost and file:// so testing on this computer isn't counted.
function countVisit(path, title, event = false) {
  const send = () => window.goatcounter.count({ path, title, event });
  if (window.goatcounter && window.goatcounter.count) send();
  else {
    const script = document.querySelector("script[data-goatcounter]");
    if (script) script.addEventListener("load", send, { once: true });
  }
}

document.addEventListener("click", e => {
  const link = e.target.closest("a[href]");
  if (!link || link.getAttribute("href").startsWith("#")) return;
  const where = link.getAttribute("href").replace(/^(https?:\/\/|mailto:)/, "").replace(/^www\./, "");
  countVisit("click: " + where, link.textContent.trim() || where, true);
});

let lastTracked = null;

function show(index) {
  current = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => tab.classList.toggle("active", i === current));
  const page = tabs[current].dataset.page;
  document.body.dataset.page = page;
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === page));
  document.querySelector(".page-name").textContent = names[page];
  if (page !== lastTracked) { lastTracked = page; countVisit("/" + page, names[page]); }
}

tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));
document.querySelectorAll(".shoulder").forEach(button =>
  button.addEventListener("click", () => show(current + Number(button.dataset.step))));

document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();
  if (key === "l" || key === "arrowleft") { show(current - 1); sfx.pop(); }
  if (key === "r" || key === "arrowright") { show(current + 1); sfx.pop(); }
});

show(current);
setTimeout(() => document.body.classList.add("ready"), 200); // so the first colour doesn't fade in

// ---------- click sounds (little chiptune blips made in code, no sound files) ----------
// They follow the player's volume and mute
let audioCtx;
let volume = Number(localStorage.getItem("dina-volume") || 0.4);
let muted = localStorage.getItem("dina-muted") === "on";

function beep(from, to, length, type = "square", loudness = 0.05) {
  if (muted || volume === 0) return;
  audioCtx = audioCtx || new AudioContext();
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(loudness * volume / 0.4, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + length);
}

const sfx = {
  pop: () => beep(520, 880, 0.08),
  tick: () => beep(1200, 1500, 0.04, "square", 0.03),
  pick: () => { beep(660, 990, 0.06, "triangle", 0.1); setTimeout(() => beep(990, 1320, 0.08, "triangle", 0.1), 60); },
  mew: () => {
    beep(700, 1200, 0.12, "triangle", 0.12);
    setTimeout(() => beep(1200, 750, 0.22, "triangle", 0.12), 110);
  },
};

// A pink heart that floats up from where a cat was clicked
function floatHeart(x, y) {
  const heart = document.createElement("span");
  heart.className = "float-heart";
  heart.innerHTML = pixelSvg(sprites.heart);
  heart.style.left = x + "px";
  heart.style.top = y + "px";
  document.body.appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove());
}

document.addEventListener("click", e => {
  if (e.target.closest(".cat, .nymeria, .mini")) { sfx.mew(); floatHeart(e.clientX, e.clientY); }
  else if (e.target.closest(".slot")) sfx.pick();
  else if (e.target.closest(".tab, .shoulder, .player button")) sfx.pop();
  else if (e.target.closest("a, button")) sfx.tick();
});

// The paw squishes while the mouse button is held down
document.addEventListener("pointerdown", () => document.documentElement.classList.add("pressing"));
["pointerup", "pointercancel"].forEach(type =>
  document.addEventListener(type, () => document.documentElement.classList.remove("pressing")));

// ---------- music player ----------
const tracks = [
  { name: "Sunrise", file: "music/lofi1.mp3" },
  { name: "Pure Clouds", file: "music/lofi2.mp3" },
  { name: "Magic Lotus", file: "music/lofi3.mp3" },
];
const player = document.querySelector(".player");
const audio = player.querySelector("audio");
const bar = player.querySelector(".bar");
const playBtn = player.querySelector(".play");
const shuffleBtn = player.querySelector(".shuffle");
const repeatBtn = player.querySelector(".repeat");
const muteBtn = player.querySelector(".mute");
const foldBtn = player.querySelector(".fold");
let track = 0;
let shuffle = false;

const icon = name => pixelSvg(sprites[name], { k: "currentColor" });
player.querySelectorAll("[data-icon]").forEach(el => el.innerHTML = icon(el.dataset.icon));
const setIcon = (button, name) => button.querySelector("span").innerHTML = icon(name);

const time = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";

function load(index, autoplay) {
  track = (index + tracks.length) % tracks.length;
  audio.src = tracks[track].file;
  player.querySelector(".song-name").textContent = tracks[track].name;
  localStorage.setItem("dina-track", track);
  if (autoplay) audio.play();
}

function next() {
  if (!shuffle) return load(track + 1, true);
  let pick;
  do pick = Math.floor(Math.random() * tracks.length); while (pick === track);
  load(pick, true);
}

function paintProgress() {
  const part = audio.duration ? audio.currentTime / audio.duration : 0;
  player.querySelector(".bar .fill").style.width = part * 100 + "%";
  player.querySelector(".now").textContent = time(audio.currentTime);
}

playBtn.addEventListener("click", () => audio.paused ? audio.play() : audio.pause());
player.querySelector(".next").addEventListener("click", next);
player.querySelector(".prev").addEventListener("click", () => {
  if (audio.currentTime > 3) audio.currentTime = 0; // like Spotify: back once restarts the song
  else load(track - 1, true);
});
shuffleBtn.addEventListener("click", () => shuffleBtn.classList.toggle("on", shuffle = !shuffle));
repeatBtn.addEventListener("click", () => repeatBtn.classList.toggle("on", audio.loop = !audio.loop));

// Volume: click the speaker to mute, click or drag the little bar to change how loud
function paintVolume() {
  audio.volume = volume;
  audio.muted = muted;
  player.querySelector(".vol-bar .fill").style.width = (muted ? 0 : volume * 100) + "%";
  setIcon(muteBtn, muted || volume === 0 ? "mute" : "speaker");
  muteBtn.title = muted ? "Unmute" : "Mute";
  localStorage.setItem("dina-volume", volume);
  localStorage.setItem("dina-muted", muted ? "on" : "off");
}
muteBtn.addEventListener("click", () => { muted = !muted; paintVolume(); });

// Fold the player down to just the play button (and back)
function setFolded(folded) {
  player.classList.toggle("folded", folded);
  setIcon(foldBtn, folded ? "unfold" : "fold");
  foldBtn.title = folded ? "Open the player" : "Make the player small";
}
foldBtn.addEventListener("click", () => {
  setFolded(!player.classList.contains("folded"));
  localStorage.setItem("dina-folded", player.classList.contains("folded") ? "on" : "off");
});

audio.addEventListener("play", () => { setIcon(playBtn, "pause"); playBtn.title = "Pause"; localStorage.setItem("dina-music", "on"); });
audio.addEventListener("pause", () => { setIcon(playBtn, "play"); playBtn.title = "Play"; localStorage.setItem("dina-music", "off"); });
audio.addEventListener("ended", next); // plays all three songs round and round (repeat keeps one song)
audio.addEventListener("loadedmetadata", () => player.querySelector(".total").textContent = time(audio.duration));
audio.addEventListener("timeupdate", paintProgress);

// Click or drag a bar: tells onPart how far along it (0 to 1)
function dragBar(el, onPart) {
  let down = false;
  const go = e => {
    const box = el.getBoundingClientRect();
    onPart(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)));
  };
  el.addEventListener("pointerdown", e => { down = true; el.setPointerCapture(e.pointerId); go(e); });
  el.addEventListener("pointermove", e => { if (down) go(e); });
  el.addEventListener("pointerup", () => down = false);
}
dragBar(bar, part => {
  if (audio.duration) audio.currentTime = part * audio.duration;
  paintProgress();
});
dragBar(player.querySelector(".vol-bar"), part => {
  volume = Math.round(part * 100) / 100;
  muted = false;
  paintVolume();
});

load(Number(localStorage.getItem("dina-track")) || 0, false);
paintVolume();
// Remembers if it was folded; on a first visit with a smaller screen it starts folded so it doesn't cover the page
const savedFold = localStorage.getItem("dina-folded");
setFolded(savedFold ? savedFold === "on" : window.innerWidth < 1320);
// Browsers won't start music by themselves, so if it was on last time, it comes back on the first click
if (localStorage.getItem("dina-music") === "on") {
  document.addEventListener("pointerdown", e => {
    if (!e.target.closest(".player")) audio.play().catch(() => {});
  }, { once: true });
}

// site.html?page=games&devlog=1 opens "How I made it" straight away (the game level links here)
if (options.get("devlog")) devlog.classList.add("open");
