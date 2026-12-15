// Sounds for the game: Dina's lofi music (the same tracks as the site's player) plus little retro
// sounds made on the fly with Web Audio (no sound files), in the same style as the site's beeps.
const sound = (() => {
  let on = localStorage.getItem("dina-game-sound") !== "off";
  let ctx = null, master = null;

  // ---- music: the lofi tracks, one after another ----
  const tracks = ["music/lofi1.mp3", "music/lofi2.mp3", "music/lofi3.mp3"];
  const MUSIC = 0.3;                 // normal music volume
  let track = 0, wantMusic = false, duck = 1;
  const music = new Audio(tracks[0]);
  music.preload = "none";
  music.volume = 0;
  music.addEventListener("ended", () => { track = (track + 1) % tracks.length; music.src = tracks[track]; playMusic(); });
  function playMusic() { if (on && wantMusic) music.play().catch(() => {}); }

  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // one beep: a pitch that slides from -> to, fading out
  function beep(from, to, len, type = "square", loud = 0.05, delay = 0) {
    if (!on) return;
    const c = ac();
    if (c.state !== "running") return;   // not allowed yet (no click or key yet): skip it rather than pile them up
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + len + 0.02);
  }

  // a soft knock of noise (footsteps), darker or brighter with the filter
  function tap(len, freq, loud) {
    if (!on) return;
    const c = ac();
    if (c.state !== "running") return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = loud;
    s.connect(f).connect(g).connect(master); s.start(t);
  }

  // ---- background sound: the hum in Eleanor's corner ----
  let hum = null;
  function makeHum() {
    const c = ac(), g = c.createGain(), f = c.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 180; g.gain.value = 0;
    [55, 58.3].forEach(hz => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz; o.connect(f); o.start(); });
    f.connect(g).connect(master);
    return g;
  }
  let humWanted = 0;

  function update(dt) {
    // music follows the wanted volume smoothly (and dips in the dark)
    const want = on && wantMusic ? MUSIC * duck : 0;
    music.volume = Math.max(0, Math.min(1, music.volume + (want - music.volume) * Math.min(1, dt * 3)));
    if (!ctx) return;
    if (on && humWanted > 0 && !hum) hum = makeHum();
    const t = ctx.currentTime;
    if (hum) hum.gain.setTargetAtTime(on ? humWanted : 0, t, 0.3);
  }

  const notes = (list, gap, len, type, loud) => list.forEach((hz, i) => beep(hz, hz, len, type, loud, i * gap));

  return {
    get on() { return on; },
    toggle() {
      on = !on;
      localStorage.setItem("dina-game-sound", on ? "on" : "off");
      if (on) { ac(); playMusic(); } else music.pause();
      return on;
    },
    // browsers only allow sound after a click or key press: call this from one
    unlock() { if (on) { ac(); playMusic(); } },
    startMusic() { wantMusic = true; playMusic(); },
    update,

    // 0 = lights on, 1 = Eleanor's corner
    dark(amount) { duck = 1 - 0.85 * amount; humWanted = amount * 0.07; },

    // the little sounds
    coin: () => { beep(988, 988, 0.08, "square", 0.05); beep(1319, 1319, 0.35, "square", 0.05, 0.08); },
    step: (stone) => tap(0.07, stone ? 1900 : 750, stone ? 0.16 : 0.3),
    blip: (low) => { const hz = low ? 150 + Math.random() * 20 : 540 + Math.random() * 70; beep(hz, hz, 0.035, "square", low ? 0.03 : 0.016); },
    pop: () => beep(520, 880, 0.08, "square", 0.035),
    tick: () => beep(1200, 1500, 0.04, "square", 0.025),
    pick: () => { beep(660, 990, 0.06, "triangle", 0.08); beep(990, 1320, 0.08, "triangle", 0.08, 0.06); },
    mew: () => { beep(700, 1200, 0.12, "triangle", 0.12); beep(1200, 750, 0.22, "triangle", 0.12, 0.11); },
    jingle: () => notes([523, 659, 784, 1047], 0.1, 0.16, "triangle", 0.09),
    fanfare: () => { notes([392, 523, 659, 784], 0.08, 0.1, "square", 0.04); beep(1047, 1047, 0.5, "square", 0.045, 0.34); beep(784, 784, 0.5, "triangle", 0.06, 0.34); },
    whoosh: () => beep(900, 140, 0.45, "triangle", 0.06),
    buzz: () => { beep(62, 58, 0.18, "sawtooth", 0.05); tap(0.12, 400, 0.15); },
  };
})();
