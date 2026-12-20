// Side-scrolling portfolio: scroll (or arrow keys / swipe) and Dina walks through the levels.
// Each level's world is drawn in "art pixels" and scaled up to fit the screen.

const SPEED = 110;                 // max walking speed, art px per second
const PLAYER2_DESK = 640;          // where the empty desk stands in the last level (art px)
const STEP = 10;                   // art px walked per animation frame

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

// ---------- the levels, and the story told in each, in the order you walk past it ----------
const LEVELS = [
  {
    name: "MY GAMES",
    bg: "img/play/arcade.png",
    w: 768, h: 388,                // the arcade picture, with its front floor strip
    floorGirl: 372, floorCats: 380,
    start: 110, end: 744, range: 58,
    dark: { from: 470, to: 690, max: 0.72 },   // the lights die down on the way to Eleanor
    beside: 44,                    // bubbles sit beside each machine (half a machine's width away)
    calm: true,                    // a very colourful room: washed out more, so the game screens pop
    zones: [
      { x: 160, html: `<p>Hey! I'm Dina, a game developer from Malaysia. Here are the games I've made!</p>` },
      { x: 327, shot: "img/cloudnine.jpg", html: `<h3>Project Cloud Nine</h3>
        <p class="tags">Unity · 2D &amp; 3D · My first game</p>
        <p>My first Unity project: 2D and 3D scenes to explore, things to interact with, and my own
        day/night lighting script.</p>
        <div class="btns"><a class="btn" href="https://play.unity.com/en/games/17d52140-fad4-40cf-8eef-43e1c3bfe3f6/project-cloud-nine" target="_blank" rel="noopener">&#9654; Play it</a></div>` },
      { x: 562, shot: "img/heyjane.png", html: `<h3>Hey Jane!</h3>
        <p class="tags">Unity 6 · Psychological horror · 7 chapters</p>
        <p>A psychological horror game set inside a 2003 desktop computer. Read Jane's chats, emails and
        journal over seven chapters... and slowly realise someone is watching her.</p>
        <p class="role"><b>My role:</b> game design, the whole story and dialogue, art direction, testing.</p>
        <div class="btns">
          <a class="btn" href="https://play.unity.com/en/games/26f2dbdd-0545-4bc7-b43a-03a3aa4c2563/hey-jane" target="_blank" rel="noopener">&#9654; Play it</a>
          <a class="btn itch" href="https://dina-00.itch.io/hey-jane" target="_blank" rel="noopener">itch.io</a>
          <a class="btn" href="site.html?page=games&amp;devlog=1">How I made it</a>
        </div>` },
      { x: 686, dark: true, shot: "img/eleanor/title.jpg", html: `<h3>I Can Hear You, Eleanor</h3>
        <p class="tags">Unity 6 · 3D first-person horror · Chapter 1 demo</p>
        <p>Eleanor works at a small corner store and lives alone with her dog, Milo. <span style="white-space: nowrap">She left her ex months ago.</span><br>
        but it seems he never really left her...<br>
        and he's always a little closer than she thinks.</p>
        <p class="role"><b>My role:</b> game design, the whole story and dialogue, art direction, sound, testing.</p>
        <div class="btns"><a class="btn itch" href="https://dina-00.itch.io/i-can-hear-you-eleanor" target="_blank" rel="noopener">&#9654; Play the demo on itch.io</a></div>` },
    ],
    clear: "",
  },
  {
    name: "ITEM SHOP",
    bg: "img/play/shop.png",
    w: 768, h: 388,                // the shop picture, with its front floor strip
    floorGirl: 372, floorCats: 380,
    start: 70, end: 744, range: 62,
    // each shelf holds a few of the skills (the same items and words as the Skills page, from pixels.js)
    zones: [
      { x: 140, shelf: [0, 1, 2, 3, 4], intro: "Everything I bring to a game team. Hover or tap an item to take a look!", title: "Dev Tools" },
      { x: 275, shelf: [5, 6, 7, 8], title: "Story & Art" },
      { x: 410, shelf: [9, 10, 11, 12], title: "Testing & People" },
      { x: 552, shelf: [13, 14], title: "Details & Certificates" },
    ],
    clear: "",
  },
  {
    name: "MY ROOM",
    bg: "img/play/bedroom.png",
    w: 768, h: 388,                // the bedroom picture, with its front floor strip
    floorGirl: 372, floorCats: 380,
    start: 70, end: 744, range: 58,
    zones: [
      { x: 140, html: `<p>Welcome to my room! Outside of making games, I love cute things, cats, and pixel art; which
        makes it slightly ironic that both of my games turned out to be horror.</p>` },
      { x: 300, html: `<p>Before getting into game development, I worked in customer service and trained as a medical lab
        technician. Those experiences taught me patience, attention to detail, and the importance of
        understanding and listening to people.</p>` },
      { x: 440, photos: true, html: `<h3>Meet my cats</h3>
        <p><b>Billie</b> the silver one. Professional fish hunter.</p>
        <p><b>Angel</b> the brown tabby. Supervises everything from the couch.</p>` },
      { x: 570, html: `<p>I created <b>Hey Jane!</b> from the ground up, writing every line, directing its art, and testing
        each chapter until it was ready to publish. Working on the game showed me just how much I enjoy
        creating worlds, stories, and experiences that people can step into.</p>` },
      { x: 680, html: `<p>With <b>I Can Hear You, Eleanor</b>, I took it one step further and made my first 3D game.</p>` },
    ],
    clear: `<p>Now, I’m looking for my first opportunity in the games industry; whether that’s an internship or
      junior role, where I can continue learning, grow my skills, and help create games that people enjoy.</p>`,
  },
  {
    name: "A NEW PATH",
    bg: "img/play/street.png",
    w: 1536, h: 680,               // the street picture (768 x 340) shown at double size, so the doors are her size
    floorGirl: 632, floorCats: 642,
    start: 90, end: 1426, range: 100,
    zones: [
      { x: 200, html: `<h3>Why I Changed Career Paths</h3>
        <p>For the past few years, I found myself working towards a career that I knew, deep down, wasn't making
        me happy. Eventually, I realised that I didn't want to keep putting off something I had always wanted to
        pursue. I wanted to build a career around something I genuinely cared about.</p>` },
      { x: 460, html: `<p>I've wanted to become a game developer since I was 16. For a long time, though, I convinced myself that
        programming wasn't for me. I thought being a programmer meant being naturally good at mathematics, which
        was never my strongest subject, so I put that dream aside and chose a different path.</p>` },
      { x: 740, html: `<p>As I've grown older, I've become more willing to challenge the assumptions that once held me back. With
        so many resources, courses, communities, and tools available online today, I realised I didn't need to
        have everything figured out before I started. I just needed to start learning.</p>` },
      { x: 1020, html: `<p>My interest in games began through watching YouTubers and streamers play them and seeing how strongly
        people connected with the experiences they played. I became fascinated by the idea that something created
        by one person or a small team could bring people together, make them feel something, and become part of
        their lives.</p>` },
      { x: 1300, big: true, html: `<p>That's what I want to create.</p>` },
    ],
    clear: `<p>I'm still at the beginning of my journey, but I'm excited to keep learning, experimenting, and building
      towards the career I've wanted since I was 16.</p>`,
  },
];

// The last level: the empty desk is for Player 2 (the same contact links as the site's contact box)
function spriteSvg(name) { const s = sprites[name]; return Array.isArray(s) ? pixelSvg(s) : pixelSvg(s.rows, s.palette); }
const contacts = [
  { icon: "mail", label: "Email", href: "mailto:dinarazak66@gmail.com" },
  { icon: "linked", label: "LinkedIn", href: "https://linkedin.com/in/dinaashreen-abdul-razak-a42393277" },
  { icon: "github", label: "GitHub", href: "https://github.com/Dina-Razak00" },
  { icon: "whatsapp", label: "WhatsApp", href: "https://wa.me/60173505895" },
  { icon: "paper", label: "Resume", href: "resume.pdf" },
];
LEVELS.push({
  name: "PLAYER 2",
  bg: "img/play/studio.png",
  w: 768, h: 388,
  floorGirl: 372, floorCats: 380,
  start: 70, end: 744, range: 110,
  final: true,
  zones: [
    { x: PLAYER2_DESK, html: `<h3>PLAYER 2?</h3>
      <p>I'm just getting started, and I want to keep making games people love to play.
      If you'd like to create something together&hellip; <b style="white-space: nowrap">Player 2, join whenever you're ready.</b></p>
      <p class="tags">PRESS A BUTTON TO JOIN</p>
      <div class="btns contact">${contacts.map(c => `<a class="btn" href="${c.href}"${c.href.startsWith("http") || c.href.endsWith(".pdf") ? ` target="_blank" rel="noopener"` : ""}><span class="ico">${spriteSvg(c.icon)}</span>${c.label}</a>`).join("")}</div>` },
  ],
  clear: "",
});

// Light for each level, over its dimmed background: <name>_lit.png keeps the light sources (lamps, windows,
// screens, neon) at full brightness, _light_under / _light_over add glows, light pools and sunbeams.
LEVELS.forEach(l => {
  const n = l.bg.replace("img/play/", "").replace(".png", "");
  l.lit = `img/play/${n}_lit.png`;
  l.lightUnder = `img/play/${n}_light_under.png`;
  l.lightOver = `img/play/${n}_light_over.png`;
});

// A shelf's box: its items as inventory slots, and the picked item's name and description underneath
function shelfHtml(z) {
  const slots = z.shelf.map(i => `<button class="slot" data-skill="${i}" title="${skills[i].name}">${pixelSvg(sprites[skills[i].sprite])}</button>`).join("");
  return `${z.intro ? `<p class="shop-intro">${z.intro}</p>` : ""}<h3>${z.title}</h3>
    <div class="inv">${slots}</div>
    <div class="inv-info"><b></b><p></p></div>`;
}
function pickSlot(box, i) {
  if (box.picked !== undefined && box.picked !== i) sound.pick();   // a chime each time a new item is picked
  box.picked = i;
  box.querySelectorAll(".slot").forEach(s => s.classList.toggle("picked", +s.dataset.skill === i));
  box.querySelector(".inv-info b").textContent = skills[i].name;
  box.querySelector(".inv-info p").textContent = skills[i].desc;
}
let L = LEVELS[0], levelIndex = 0;

// ---------- sprites ----------
function sprite(el, w, h) {
  return { el, w, h, floor: 0, x: 0, face: 1, dist: 0, frame: 0, moving: false };
}
const girl = sprite($(".girl"), 81, 137);
const billie = sprite($(".billie"), 83, 57);
const angel = sprite($(".angel"), 83, 57);
billie.behind = 130; billie.speed = SPEED * 1.25;
angel.behind = 66;  angel.speed = SPEED * 1.2;
let target = 0;                    // where the scroll wants her to be

// ---------- input ----------
if (matchMedia("(pointer: coarse), (max-width: 600px)").matches) $(".hint").innerHTML = "hold <b>&#9664; &#9654;</b> to walk";
let started = false, paused = false, viewing = false, keyDir = 0, walked = 0;

function push(delta) {
  if (!started || paused || viewing) return;
  target += delta;
  // never let the scroll run far ahead of her: she walks, she doesn't teleport
  target = Math.max(20, Math.min(L.end + 4, Math.max(girl.x - 110, Math.min(girl.x + 110, target))));
}

addEventListener("wheel", e => {
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1;
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
  push(d * 0.2);
  if (!started) start();
}, { passive: false });

let touch = null;
addEventListener("touchstart", e => { touch = e.touches[0]; if (!started) start(); }, { passive: true });
addEventListener("touchmove", e => {
  const t = e.touches[0];
  if (touch) push(((touch.clientY - t.clientY) + (touch.clientX - t.clientX)) * 0.18);
  touch = t;
  e.preventDefault();
}, { passive: false });

addEventListener("keydown", e => {
  if (viewing) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") closeViewer(); return; }
  if (!started && (e.key === "Enter" || e.key === " " || e.key.startsWith("Arrow"))) { start(); return; }
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keyDir = 1;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keyDir = -1;
});
addEventListener("keyup", e => {
  if ((keyDir === 1 && (e.key === "ArrowRight" || e.key === "d" || e.key === "D")) ||
      (keyDir === -1 && (e.key === "ArrowLeft" || e.key === "a" || e.key === "A"))) keyDir = 0;
});

// on-screen arrows (phones): walk while held, stop on release
document.querySelectorAll(".walk-btn").forEach(b => {
  const dir = b.classList.contains("left") ? -1 : 1;
  b.addEventListener("pointerdown", e => {
    e.preventDefault();
    if (!started) { start(); return; }
    if (paused || viewing) return;
    keyDir = dir; b.classList.add("held");
  });
  const release = () => { if (keyDir === dir) keyDir = 0; b.classList.remove("held"); };
  ["pointerup", "pointerleave", "pointercancel"].forEach(t => b.addEventListener(t, release));
  b.addEventListener("contextmenu", e => e.preventDefault());
});

// paw cursor squish, like the main site (and any press lets the sound start: browsers need one)
addEventListener("pointerdown", () => { document.documentElement.classList.add("pressing"); if (started) sound.unlock(); });
addEventListener("keydown", () => { if (started) sound.unlock(); });
addEventListener("pointerup", () => document.documentElement.classList.remove("pressing"));

// ---------- visitor counter (GoatCounter, same account as the site) ----------
// The game counts as one page (/game); each level reached and each link clicked count as events.
// GoatCounter ignores localhost and file:// so testing on this computer isn't counted.
function countVisit(path, title, event = false) {
  const send = () => window.goatcounter.count({ path, title, event });
  if (window.goatcounter && window.goatcounter.count) send();
  else {
    const script = document.querySelector("script[data-goatcounter]");
    if (script) script.addEventListener("load", send, { once: true });
  }
}
countVisit("/game", "Game (front page)");
document.addEventListener("click", e => {
  const link = e.target.closest("a[href]");
  if (!link) return;
  const where = link.getAttribute("href").replace(/^(https?:\/\/|mailto:)/, "").replace(/^www\./, "");
  countVisit("click: " + where, link.textContent.trim() || where, true);
});

// ---------- loading screen ----------
const boot = $(".boot");
const pics = [...LEVELS.map(l => l.bg), ...["girl", "billie", "angel"].map(n => `img/play/${n}.png`)];
let loaded = 0, shown = 0;
const bootStart = performance.now();
pics.forEach(src => { const i = new Image(); i.onload = i.onerror = () => loaded++; i.src = src; });
(function tickBoot(now) {
  const real = loaded / pics.length * 100;
  const timed = Math.min(100, (now - bootStart) / 12);       // at least ~1.2 s, it's part of the fun
  shown = Math.min(real, timed);
  $(".boot-pct").textContent = Math.floor(shown);
  $(".boot-fill").style.width = shown + "%";
  if (shown >= 100) { boot.classList.add("ready"); return; }
  requestAnimationFrame(tickBoot);
})(bootStart);
boot.addEventListener("click", start);

function start() {
  if (started || !boot.classList.contains("ready")) return;
  started = true;
  boot.classList.add("gone");
  sound.coin();
  sound.startMusic();
  showLevelCard();
}

function levelLabel(i) { return "LEVEL " + String(i + 1).padStart(2, "0"); }
function showLevelCard() {
  const card = $(".level-card");
  card.querySelector("small").textContent = levelLabel(levelIndex);
  card.querySelector("b").textContent = L.name;
  card.classList.add("on");
  sound.jingle();
  clearTimeout(card.timer);
  card.timer = setTimeout(() => card.classList.remove("on"), 2200);
}

// ---------- speech bubbles ----------
const bubbleLayer = $(".bubbles");

function buildBubbles() {
  bubbleLayer.innerHTML = "";
  L.zones.forEach(z => {
    const b = document.createElement("div");
    b.className = "bubble box" + (z.big ? " big" : "") + (z.dark ? " dark" : "") + (z.shelf ? " shelf" : "") + (z.shot ? " showcase" : "");
    b.innerHTML = (z.shot ? `<img class="shot" src="${z.shot}" alt="">` : "") + (z.shelf ? shelfHtml(z) : z.html) + `<span class="tail"></span>`;
    bubbleLayer.appendChild(b);
    z.el = b;
    if (z.shelf) {
      // shop shelves show at once (no typing), and the first item starts picked
      b.querySelectorAll(".slot").forEach(s => ["mouseenter", "focus", "click"].forEach(t =>
        s.addEventListener(t, () => pickSlot(b, +s.dataset.skill))));
      pickSlot(b, z.shelf[0]);
      z.texts = []; z.total = 0; z.typed = 0;
      setTyped(z, 0);
      return;
    }
    // remember every bit of text so it can be typed out (buttons just appear once the typing is done)
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT,
      { acceptNode: n => n.parentElement.closest(".btns") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    z.texts = [];
    while (walker.nextNode()) z.texts.push({ node: walker.currentNode, full: walker.currentNode.textContent.replace(/\s+/g, " ") });
    z.total = z.texts.reduce((n, t) => n + t.full.length, 0);
    z.typed = 0;
    setTyped(z, 0);
  });
}

function setTyped(z, n) {
  let left = Math.floor(n);
  for (const t of z.texts) {
    const take = Math.max(0, Math.min(t.full.length, left));
    t.node.textContent = t.full.slice(0, take);
    left -= t.full.length;
  }
  z.el.classList.toggle("done", n >= z.total);
}

let active = null;

// ---------- switching level ----------
function loadLevel(i) {
  levelIndex = i; L = LEVELS[i];
  const world = $(".world"), bg = $(".bg");
  world.style.width = bg.style.width = L.w + "px";
  world.style.height = bg.style.height = L.h + "px";
  bg.src = L.bg;
  for (const [el, src] of [[$(".lit"), L.lit], [$(".light-under"), L.lightUnder], [$(".light-over"), L.lightOver]]) {
    el.classList.toggle("on", !!src);
    if (src) el.src = src;
    el.style.width = L.w + "px"; el.style.height = L.h + "px";
  }
  document.documentElement.classList.toggle("calm", !!L.calm);
  girl.floor = L.floorGirl; billie.floor = angel.floor = L.floorCats;
  girl.x = target = L.start; girl.face = 1;
  angel.x = girl.x - angel.behind; billie.x = girl.x - billie.behind;
  angel.face = billie.face = 1;
  active = null;
  buildBubbles();
  snapCam = true;
  document.querySelectorAll(".menu-list button[data-level]").forEach((b, n) => b.classList.toggle("here", n === i));
}

// ---------- main loop ----------
let last = performance.now(), cam = 0, snapCam = false, flicker = 0;
const darkLayer = $(".dark-layer");
const tint = $(".tint"), footShadows = document.querySelectorAll(".foot-shadow");

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (started && !paused) {
    if (keyDir && !viewing) target = Math.max(20, Math.min(L.end + 4, girl.x + keyDir * 30));
    walk(girl, target, SPEED, dt);

    // the cats trail behind whichever way she faces
    for (const c of [angel, billie]) {
      const want = girl.x - girl.face * c.behind;
      walk(c, want, c.speed, dt, 1.5);
      if (!c.moving) c.face = girl.x >= c.x ? 1 : -1;
    }

    if (girl.moving) { walked += 1; if (walked > 20) $(".hint").classList.add("gone"); }
    if (girl.x >= L.end - 1 && !paused) levelClear();
  }

  layout(dt);
  sound.update(dt);
  requestAnimationFrame(frame);
}

function walk(s, to, speed, dt, deadzone = 0.5) {
  const d = to - s.x;
  if (Math.abs(d) <= deadzone) {
    s.idle = (s.idle || 0) + dt;
    if (s.idle > 0.08) s.moving = false;
    return;
  }
  const step = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
  s.x += step;
  s.face = Math.sign(d);
  s.dist += Math.abs(step);
  s.moving = true;
  s.idle = 0;
}

function layout(dt) {
  const vw = innerWidth, vh = innerHeight;
  const scale = Math.max(vh / 358, vw / 600);
  const viewW = vw / scale;
  const top = Math.round(vh - L.h * scale);          // keep the floor at the bottom of the screen

  const want = Math.max(0, Math.min(L.w - viewW, girl.x - viewW * 0.42));
  cam += (want - cam) * Math.min(1, dt * 6);
  if (!started || snapCam) { cam = want; snapCam = false; }

  $(".world").style.transform = `translate(${-Math.round(cam * scale)}px, ${top}px) scale(${scale})`;

  // lights going down (Level 3, on the way to Eleanor): a dark room with a little light around her
  let dk = 0;
  if (L.dark) {
    dk = Math.max(0, Math.min(1, (girl.x - L.dark.from) / (L.dark.to - L.dark.from))) * L.dark.max;
    if (dk > 0.3 && !reduceMotion) {
      if (flicker <= 0 && Math.random() < dt * 0.5) { flicker = 0.08 + Math.random() * 0.12; sound.buzz(); }   // now and then the lights flicker
      if (flicker > 0) { flicker -= dt; dk = Math.min(0.95, dk + 0.25); }
    }
    const gx = (girl.x - cam) * scale, gy = top + (girl.floor - girl.h * 0.55) * scale;
    darkLayer.style.background = `radial-gradient(circle at ${gx}px ${gy}px, rgba(14,6,12,0) ${85 * scale}px, rgba(14,6,12,0.97) ${230 * scale}px)`;
  }
  darkLayer.style.opacity = dk.toFixed(3);
  sound.dark(L.dark && started ? Math.max(0, Math.min(1, (girl.x - L.dark.from) / (L.dark.to - L.dark.from))) : 0);

  for (const s of [girl, angel, billie]) {
    const f = s.moving ? 1 + Math.floor(s.dist / STEP) % 8 : 0;
    s.el.style.backgroundPosition = `${-f * s.w}px 0`;
    // a footstep each time one of her feet lands (frames 3 and 7 of the walk)
    if (s === girl && f !== s.lastFrame && (f === 3 || f === 7)) sound.step(L.name === "A NEW PATH");
    s.lastFrame = f;
    s.el.style.transform = `translate(${(s.x - s.w / 2).toFixed(2)}px, ${s.floor - s.h}px) scaleX(${s.face})`;
  }

  // a soft light around her in the dimmed room, and a shadow under each of them
  tint.style.background = `radial-gradient(circle at ${girl.x}px ${girl.floor - girl.h * 0.5}px, rgba(24,16,30,0) 70px, rgba(24,16,30,0.42) 190px)`;
  [girl, angel, billie].forEach((s, n) => {
    footShadows[n].style.width = (s.w * 0.64) + "px";
    footShadows[n].style.transform = `translate(${(s.x - s.w * 0.32).toFixed(2)}px, ${s.floor - 5}px)`;
  });

  // which part of the story is she standing at?
  let near = null;
  for (const z of L.zones) if (Math.abs(girl.x - z.x) < L.range) near = z;
  if (!started || paused) near = null;
  if (near !== active) {
    if (active) { active.el.classList.remove("on"); active.typed = 0; setTyped(active, 0); }
    active = near;
    if (active) { active.el.classList.add("on"); setTyped(active, active.typed); sound.pop(); }
  }
  if (active) {
    if (active.typed < active.total) {
      const before = Math.floor(active.typed / 3);
      active.typed = reduceMotion ? active.total : Math.min(active.total, active.typed + dt * 70);
      setTyped(active, active.typed);
      if (Math.floor(active.typed / 3) !== before) sound.blip(active.dark);   // a little blip as the words type out
    }
    placeBubble(active, scale, top);
  }
  document.documentElement.classList.toggle("focus", !!(active && active.shot));   // a game's box is open
  const showPhotos = !!(active && active.photos);
  photos.classList.toggle("on", showPhotos);
  if (showPhotos) placePhotos(active.el);
}

function placeBubble(z, scale, top) {
  const b = z.el;
  const bw = b.offsetWidth, bh = b.offsetHeight;
  const girlX = (girl.x - cam) * scale;
  const headY = top + (girl.floor - girl.h) * scale;
  let left = (z.x - cam) * scale - bw * 0.35;
  if (L.beside) {
    // next to the machine rather than over it, so its screen stays in view
    left = (z.x + L.beside - cam) * scale;
    if (left + bw > innerWidth - 12) left = (z.x - L.beside - cam) * scale - bw;
  }
  let y = headY - 26 - bh;
  y = Math.max(70, y);
  // keep clear of the level list in the corner
  let minLeft = 12;
  if (innerWidth > 600 && !levelMenu.classList.contains("shut")) { const r = levelMenu.getBoundingClientRect(); if (y < r.bottom + 10) minLeft = r.right + 14; }
  left = Math.max(minLeft, Math.min(innerWidth - bw - 12, left));
  b.style.left = Math.round(left) + "px";
  b.style.top = Math.round(y) + "px";
  const tail = b.querySelector(".tail");
  tail.style.left = Math.round(Math.max(16, Math.min(bw - 36, girlX - left - 4))) + "px";
}

// ---------- cat photos ----------
const photos = $(".photos"), viewer = $(".viewer");

// beside the "Meet my cats" box if there is room, otherwise above it
function placePhotos(b) {
  const left = parseFloat(b.style.left), top = parseFloat(b.style.top);
  const bw = b.offsetWidth, pw = photos.offsetWidth, ph = photos.offsetHeight;
  let x, y = top + 4;
  if (left + bw + 24 + pw <= innerWidth - 12) x = left + bw + 24;
  else if (left - 24 - pw >= 12) x = left - 24 - pw;
  else { x = Math.max(12, Math.min(innerWidth - pw - 12, left)); y = Math.max(64, top - ph - 20); }
  photos.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

photos.querySelectorAll(".photo").forEach(p => p.addEventListener("click", () => {
  viewer.querySelector("img").src = p.dataset.src;
  viewer.querySelector("img").alt = p.querySelector("img").alt;
  viewer.querySelector("figcaption").textContent = p.dataset.caption;
  viewer.classList.add("open");
  sound.pick();
  viewing = true; keyDir = 0; target = girl.x;
}));
function closeViewer() { viewer.classList.remove("open"); viewing = false; }
viewer.addEventListener("click", e => { if (e.target === viewer || e.target.closest(".close")) closeViewer(); });

// ---------- level clear ----------
const clearBox = $(".clear");
function levelClear() {
  paused = true; keyDir = 0;
  sound.fanfare();
  const hasNext = levelIndex + 1 < LEVELS.length;
  clearBox.querySelector("h2").textContent = L.final ? "THANKS FOR PLAYING!" : levelLabel(levelIndex) + " CLEAR!";
  clearBox.querySelector(".clear-text").innerHTML = L.clear;
  clearBox.querySelector(".next").textContent = hasNext || L.final ? "" : levelLabel(levelIndex + 1) + " coming soon...";
  clearBox.querySelector(".go-next").hidden = !hasNext;
  clearBox.querySelector(".go-again").hidden = !L.final;
  clearBox.querySelector(".go-site").hidden = hasNext;
  clearBox.classList.add("on");
}

// fade to black, swap level, she walks in from the left
function goToLevel(i) {
  countVisit("game: " + levelLabel(i).toLowerCase(), levelLabel(i) + " · " + LEVELS[i].name, true);
  clearBox.classList.remove("on");
  sound.whoosh();
  const fade = $(".fade");
  fade.classList.add("on");
  setTimeout(() => {
    loadLevel(i);
    girl.x = -40; angel.x = girl.x - angel.behind; billie.x = girl.x - billie.behind;
    fade.classList.remove("on");
    paused = false;
    showLevelCard();
  }, reduceMotion ? 0 : 600);
}
clearBox.querySelector(".go-again").addEventListener("click", () => goToLevel(0));
clearBox.querySelector(".back").addEventListener("click", () => {
  clearBox.classList.remove("on");
  paused = false;
  target = girl.x - 90;
});
clearBox.querySelector(".go-next").addEventListener("click", () => goToLevel(levelIndex + 1));

// ---------- level list (top left): jump to any level ----------
const levelMenu = $(".level-menu");
const menuHead = levelMenu.querySelector(".menu-head");
levelMenu.querySelector(".menu-list").innerHTML = LEVELS.map((l, n) =>
  `<li><button data-level="${n}"><span class="num">${String(n + 1).padStart(2, "0")}</span>${l.name}</button></li>`).join("") +
  // phones: the sound switch and the Portfolio link live in this menu too, to keep the screen clear
  `<li class="menu-extra"><button class="menu-sound"></button></li>
   <li class="menu-extra"><a class="menu-portfolio" href="site.html">PORTFOLIO &#9656;</a></li>`;
function foldMenu(shut) { levelMenu.classList.toggle("shut", shut); menuHead.setAttribute("aria-expanded", String(!shut)); }
foldMenu(innerWidth <= 600);                       // folded on phones, open on big screens
menuHead.addEventListener("click", () => foldMenu(!levelMenu.classList.contains("shut")));
levelMenu.querySelectorAll(".menu-list button[data-level]").forEach(b => b.addEventListener("click", () => {
  if (innerWidth <= 600) foldMenu(true);
  goToLevel(+b.dataset.level);
}));

// ---------- sound on / off (remembered) ----------
const soundBtn = $(".sound-btn");
function showSound() {
  soundBtn.innerHTML = "&#9835;<span class=\"sound-word\"> SOUND " + (sound.on ? "ON" : "OFF") + "</span>";
  soundBtn.title = sound.on ? "Sound on" : "Sound off";
  soundBtn.setAttribute("aria-pressed", String(sound.on));
  menuSound.innerHTML = "&#9835; SOUND " + (sound.on ? "ON" : "OFF");
}
const menuSound = $(".menu-sound");
showSound();
soundBtn.addEventListener("click", () => { sound.toggle(); showSound(); });
menuSound.addEventListener("click", () => { sound.toggle(); showSound(); });

// little clicks for buttons and links; a mew for the cats
document.addEventListener("click", e => {
  if (e.target.closest(".sound-btn, .menu-sound, .photo, .slot, .walk-btn")) return;
  if (e.target.closest("a, button")) sound.tick();
});
[billie, angel].forEach(c => c.el.addEventListener("click", () => sound.mew()));

// index.html?level=2&x=300 jumps straight to that spot (handy for checking a part of a level)
const params = new URLSearchParams(location.search);
loadLevel(Math.max(0, Math.min(LEVELS.length - 1, (+params.get("level") || 1) - 1)));
const jump = params.get("x");
if (jump !== null) {
  started = true;
  boot.classList.add("ready", "gone");
  boot.style.display = "none";
  document.documentElement.classList.add("still");   // no fades, so screenshots show the end state
  snapCam = true;
  girl.x = target = +jump || L.start;
  angel.x = girl.x - angel.behind; billie.x = girl.x - billie.behind;
  L.zones.forEach(z => z.typed = z.total);
}

requestAnimationFrame(frame);
