/* =========================================================
   STEWARD ($STEWARD) — main.js
   Edit CONFIG below when the token launches.
   ========================================================= */
const CONFIG = {
  ca: "", // paste the Solana contract address here, e.g. "7xKX...pump"
  links: {
    buy: "https://pump.fun",
    x: "https://x.com/stewardworld_",
    chart: "https://dexscreener.com/solana",
  },
};

document.documentElement.classList.add("js");

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------
   1. Clone hero content into the second world
   --------------------------------------------------------- */
(function cloneHero() {
  const src = $(".world--quahog .hero-content");
  const slot = $(".world--bikini .hero-slot");
  if (!src || !slot) return;
  const copy = src.cloneNode(true);
  copy.querySelector("h1")?.setAttribute("aria-hidden", "true");
  $$("a, button", copy).forEach((el) => el.setAttribute("tabindex", "-1"));
  slot.appendChild(copy);
})();

/* ---------------------------------------------------------
   2. Links + contract address
   --------------------------------------------------------- */
$$("[data-link]").forEach((a) => {
  const url = CONFIG.links[a.dataset.link];
  if (url) a.href = url;
});
if (CONFIG.ca) $$("[data-ca]").forEach((el) => (el.textContent = CONFIG.ca));

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

$$(".ca").forEach((btn) =>
  btn.addEventListener("click", async () => {
    if (!CONFIG.ca) {
      toast("No CA yet. Patience, peasant. Steward is still practising.");
      return;
    }
    try {
      await navigator.clipboard.writeText(CONFIG.ca);
      toast("Copied! Steward is mildly, MILDLY impressed.");
    } catch {
      toast(CONFIG.ca);
    }
  })
);

/* ---------------------------------------------------------
   3. Sound: a deeply mediocre clarinet synth
   --------------------------------------------------------- */
let actx = null;
let soundOn = true;
try { soundOn = localStorage.getItem("steward-sound") !== "off"; } catch {}

const soundBtn = $("#soundBtn");
function renderSoundBtn() { soundBtn.setAttribute("aria-pressed", String(soundOn)); }
renderSoundBtn();
soundBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  soundOn = !soundOn;
  try { localStorage.setItem("steward-sound", soundOn ? "on" : "off"); } catch {}
  renderSoundBtn();
  toast(soundOn ? "Sound on. You asked for this." : "Muted. Steward is offended.");
  if (soundOn) clarinet(392, 0.3);
});

function ac() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    actx = new C();
  }
  if (actx.state === "suspended") actx.resume();
  return actx;
}

function clarinet(freq, dur = 0.38, opts = {}) {
  if (!soundOn) return;
  const a = ac();
  if (!a) return;
  const { squeak = false, vol = 0.16, detune = 0 } = opts;
  const t = a.currentTime;

  const out = a.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(vol, t + 0.04);
  out.gain.setValueAtTime(vol * 0.85, t + dur * 0.6);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(freq * 5, 5000);
  lp.Q.value = 2;

  const o1 = a.createOscillator();
  o1.type = "square";
  o1.frequency.value = freq;
  o1.detune.value = detune;

  const o2 = a.createOscillator();
  o2.type = "triangle";
  o2.frequency.value = freq * 2.003;
  const g2 = a.createGain();
  g2.gain.value = 0.25;

  const lfo = a.createOscillator();
  lfo.frequency.value = 5.4;
  const lfoGain = a.createGain();
  lfoGain.gain.value = freq * 0.012;
  lfo.connect(lfoGain);
  lfoGain.connect(o1.frequency);
  lfoGain.connect(o2.frequency);

  o1.connect(lp);
  o2.connect(g2).connect(lp);
  lp.connect(out).connect(a.destination);

  [o1, o2, lfo].forEach((o) => { o.start(t); o.stop(t + dur + 0.05); });

  if (squeak) {
    const s = a.createOscillator();
    const sg = a.createGain();
    s.type = "sine";
    s.frequency.setValueAtTime(freq * 2.9, t + dur * 0.3);
    s.frequency.exponentialRampToValueAtTime(freq * 4.1, t + dur * 0.3 + 0.16);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.setValueAtTime(0.0001, t + dur * 0.3);
    sg.gain.exponentialRampToValueAtTime(0.09, t + dur * 0.3 + 0.03);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.3 + 0.2);
    s.connect(sg).connect(a.destination);
    s.start(t);
    s.stop(t + dur + 0.3);
  }
}

function noiseBurst(dur = 0.3, vol = 0.07) {
  if (!soundOn) return;
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  src.connect(g).connect(a.destination);
  src.start();
}

function boing() {
  if (!soundOn) return;
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime;
  o.type = "triangle";
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(520, t + 0.12);
  o.frequency.exponentialRampToValueAtTime(180, t + 0.32);
  g.gain.setValueAtTime(0.2, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.45);
}

const SCALE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];

/* ---------------------------------------------------------
   4. FX: notes on click, bubbles underwater
   --------------------------------------------------------- */
const fx = $("#fx");
const NOTE_COLORS = ["#ffd23f", "#ff8dc7", "#a9ecf7", "#c9f07d", "#ff6b6b"];

function spawnNotes(x, y, n = 3) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("span");
    el.className = "fx-note";
    el.textContent = pick(["♪", "♫", "♬", "♩"]);
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.setProperty("--c", pick(NOTE_COLORS));
    el.style.setProperty("--dx", rand(-70, 70) + "px");
    el.style.setProperty("--r", rand(-50, 50) + "deg");
    el.style.animationDelay = i * 60 + "ms";
    fx.appendChild(el);
    setTimeout(() => el.remove(), 1400 + i * 60);
  }
}

function spawnBubble(x, y) {
  if (reduceMotion) return;
  const el = document.createElement("span");
  const s = rand(8, 22);
  el.className = "fx-bub";
  el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`;
  el.style.setProperty("--dx", rand(-20, 20) + "px");
  fx.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

document.addEventListener("click", (e) => {
  if (e.target.closest(".key, #lever, .knob, #nextGag, #masterpiece, #soundBtn, .char-frame")) return;
  spawnNotes(e.clientX, e.clientY, 3);
  clarinet(pick(SCALE) * pick([1, 1, 0.5]), 0.22, { squeak: Math.random() < 0.3, vol: 0.1, detune: rand(-40, 40) });
});

/* ---------------------------------------------------------
   5. HERO: the wobbly seam between two worlds
   --------------------------------------------------------- */
const hero = $(".hero");
const bikini = $(".world--bikini");
const seam = $(".seam");
const seamOut = $(".seam-out");
const seamIn = $(".seam-in");
const knob = $(".seam-knob");
let W = 0, H = 0;
let split = 0.5, target = 0.5;
let lastMove = -1e9;
let dragging = false;
let heroVisible = true;
let pointerX = -1, pointerInHero = false;

function sizeHero() {
  W = hero.clientWidth;
  H = hero.clientHeight;
  seam.setAttribute("viewBox", `0 0 ${W} ${H}`);
}
sizeHero();
window.addEventListener("resize", sizeHero);
new ResizeObserver(sizeHero).observe(hero);

hero.addEventListener("pointermove", (e) => {
  const r = hero.getBoundingClientRect();
  pointerX = e.clientX - r.left;
  pointerInHero = true;
  if (e.pointerType === "mouse" || dragging) {
    target = Math.min(0.94, Math.max(0.06, pointerX / W));
    lastMove = performance.now();
  }
});
hero.addEventListener("pointerleave", () => { pointerInHero = false; });

knob.addEventListener("pointerdown", (e) => {
  dragging = true;
  knob.setPointerCapture(e.pointerId);
  e.preventDefault();
});
knob.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const r = hero.getBoundingClientRect();
  target = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / W));
  lastMove = performance.now();
});
const stopDrag = () => { dragging = false; };
knob.addEventListener("pointerup", stopDrag);
knob.addEventListener("pointercancel", stopDrag);
knob.addEventListener("click", () => { boing(); });
knob.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") { target = Math.max(0.06, target - 0.08); lastMove = performance.now(); }
  if (e.key === "ArrowRight") { target = Math.min(0.94, target + 0.08); lastMove = performance.now(); }
});

new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }, { threshold: 0 }).observe(hero);

const SEGS = 28;
function frame(now) {
  requestAnimationFrame(frame);
  if (!heroVisible || !W) return;
  const idle = now - lastMove > 2600;
  if (idle && !dragging) target = 0.5 + (reduceMotion ? 0 : 0.2 * Math.sin(now / 1900));
  split += (target - split) * (idle ? 0.04 : 0.12);

  const amp = Math.min(18, W * 0.02);
  const t = reduceMotion ? 0 : now / 650;
  const pts = [];
  for (let i = 0; i <= SEGS; i++) {
    const y = (H * i) / SEGS;
    const x = split * W + Math.sin(y / 85 + t) * amp + Math.sin(y / 31 - t * 1.7) * amp * 0.25;
    pts.push([x, y]);
  }
  const poly = pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",");
  bikini.style.clipPath = `polygon(${poly}, ${W + 40}px ${H}px, ${W + 40}px 0px)`;
  const d = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
  seamOut.setAttribute("d", d);
  seamIn.setAttribute("d", d);

  // knob sits on the seam, roughly at the character's height
  const ky = Math.min(H - 60, Math.max(120, window.innerHeight * 0.55 - hero.getBoundingClientRect().top));
  const kx = split * W + Math.sin(ky / 85 + t) * amp + Math.sin(ky / 31 - t * 1.7) * amp * 0.25;
  knob.style.left = kx + "px";
  knob.style.top = ky + "px";

  // bubbles when the mouse is on the underwater side
  if (pointerInHero && pointerX > split * W && Math.random() < 0.12) {
    const r = hero.getBoundingClientRect();
    spawnBubble(pointerX + r.left + rand(-6, 6), lastPointerY + rand(-6, 6));
  }
}
let lastPointerY = 0;
window.addEventListener("pointermove", (e) => { lastPointerY = e.clientY; }, { passive: true });
requestAnimationFrame(frame);

/* bubbles in the underwater sections too */
let bubThrottle = 0;
$$('[data-world="bikini"]').forEach((sec) =>
  sec.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - bubThrottle < 90) return;
    bubThrottle = now;
    spawnBubble(e.clientX + rand(-6, 6), e.clientY + rand(-6, 6));
  })
);

/* ---------------------------------------------------------
   6. Poke Steward
   --------------------------------------------------------- */
const LINES = [
  "Blast! Another green candle I didn't buy.",
  "Kindly lower your voice. I'm practising.",
  "Brain the size of a beach ball. Bag the size of a pea.",
  "Phase one: clarinet. Phase two: ???. Phase three: moon.",
  "Do NOT call me cute. I am adorable AND menacing.",
  "Ugh. Holders. So many of them. So loud.",
  "One day I shall rule the world. Today I shall play scales. Badly.",
  "Who put a baby in my tentacles? Oh. It's me.",
  "Stop poking me. I bite. With what? I'll figure it out.",
  "Sell? With these suction cups? Physically impossible.",
  "I've seen better charts drawn by a starfish.",
  "Mother must never know about my portfolio.",
  "Fine. FINE. Buy the dip. See if I care. (I care.)",
  "My clarinet and I would like to be left alone. Forever.",
];
let lineIdx = -1;
$$(".char-frame").forEach((f) =>
  f.addEventListener("click", (e) => {
    let i;
    do { i = Math.floor(Math.random() * LINES.length); } while (i === lineIdx);
    lineIdx = i;
    $$(".bubble").forEach((b) => {
      b.textContent = LINES[i];
      b.classList.remove("pop");
      void b.offsetWidth;
      b.classList.add("pop");
    });
    $$(".char-frame").forEach((c) => {
      c.classList.remove("poked");
      void c.offsetWidth;
      c.classList.add("poked");
    });
    spawnNotes(e.clientX, e.clientY, 4);
    clarinet(pick(SCALE), 0.45, { squeak: true, vol: 0.13 });
  })
);

/* ---------------------------------------------------------
   7. Lab: blueprint pins + fusion machine
   --------------------------------------------------------- */
function highlight(n, on) {
  $$(`.pin[data-n="${n}"], .notes li[data-n="${n}"]`).forEach((el) => el.classList.toggle("hl", on));
}
$$(".pin, .notes li").forEach((el) => {
  el.addEventListener("mouseenter", () => highlight(el.dataset.n, true));
  el.addEventListener("mouseleave", () => highlight(el.dataset.n, false));
  el.addEventListener("focus", () => highlight(el.dataset.n, true));
  el.addEventListener("blur", () => highlight(el.dataset.n, false));
});
$$(".pin").forEach((p) =>
  p.addEventListener("click", () => {
    const li = $(`.notes li[data-n="${p.dataset.n}"]`);
    highlight(p.dataset.n, true);
    setTimeout(() => highlight(p.dataset.n, false), 1600);
    boing();
    if (window.matchMedia("(max-width: 900px)").matches) li?.scrollIntoView({ behavior: "smooth", block: "center" });
  })
);

const machine = $("#machine");
const mStatus = $("#mStatus");
const STEPS = [
  "Calibrating football-shaped skull...",
  "Extracting disdain...",
  "Adding tentacles (4)...",
  "Installing clarinet (out of tune)...",
  "Removing joy...",
  "Deploying to Solana...",
];
let machineBusy = false;
$("#lever").addEventListener("click", () => {
  if (machineBusy) return;
  if (machine.classList.contains("done")) {
    machine.classList.remove("done");
    mStatus.textContent = "Reset. Ready to do it all again. Sigh.";
    boing();
    return;
  }
  machineBusy = true;
  machine.classList.add("running");
  boing();
  let i = 0;
  mStatus.textContent = STEPS[0];
  const iv = setInterval(() => {
    i++;
    if (i < STEPS.length) {
      mStatus.textContent = STEPS[i];
      clarinet(SCALE[i % SCALE.length] * 0.5, 0.18, { vol: 0.08, squeak: i === 3 });
    }
  }, 480);
  noiseBurst(0.4, 0.03);
  setTimeout(() => {
    clearInterval(iv);
    machine.classList.remove("running");
    machine.classList.add("done");
    machineBusy = false;
    mStatus.textContent = "IT'S ALIVE. AND IT HATES IT HERE.";
    const fl = document.createElement("div");
    fl.className = "flash";
    document.body.appendChild(fl);
    setTimeout(() => fl.remove(), 800);
    const r = $(".tank--out").getBoundingClientRect();
    spawnNotes(r.left + r.width / 2, r.top + r.height / 2, 8);
    [523.25, 659.25, 783.99].forEach((f, k) => setTimeout(() => clarinet(f, 0.3, { vol: 0.12, squeak: k === 2 }), k * 140));
  }, STEPS.length * 480 + 400);
});

/* ---------------------------------------------------------
   8. Cutaway TV
   --------------------------------------------------------- */
const GAGS = [
  ["FLASHBACK", "Remember when Steward rugged his own lemonade stand? Neither does the lemonade."],
  ["FLASHBACK", "This is like the time Steward sold the bottom, bought the top, and blamed the clarinet."],
  ["ALSO A FLASHBACK", "Worse than the time Steward tried to stake his pacifier. The APY was a nap."],
  ["CONCERT FOOTAGE", "Remember Steward's recital at the whale's birthday party? The whale left. It was his own party."],
  ["FLASHBACK", "Like that time Steward read the whitepaper. It was a drawing of a clarinet. He bought more."],
  ["NEIGHBOUR CAM", "Remember when Steward explained Solana to his neighbour? The neighbour moved. To land."],
  ["CLASSIFIED", "This is like when Steward set a limit order for world domination. Still pending."],
  ["ART CLASS", "Remember Steward's first chart? Drawn in crayon. Still more accurate than your TA."],
  ["COOKING SHOW", "Like the time Steward tried to make a krabby... no. Legal said no. We move on."],
  ["NATURE DOC", "Here we see the wild Steward in his natural habitat: refreshing the chart at 3am, sighing."],
];
let gagIdx = 0;
let channel = 1;
const gagText = $("#gagText");
const gagKicker = $("#gagKicker");
const tvCh = $("#tvCh");
const staticCanvas = $("#static");
const sctx = staticCanvas.getContext("2d");
let knobRot = 0;

function drawStatic() {
  const img = sctx.createImageData(staticCanvas.width, staticCanvas.height);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  sctx.putImageData(img, 0, 0);
}

let changing = false;
function changeChannel() {
  if (changing) return;
  changing = true;
  channel = channel % 99 + 1 + Math.floor(rand(0, 6));
  knobRot += 60;
  $$(".knob").forEach((k) => k.style.setProperty("--rot", knobRot + "deg"));
  staticCanvas.classList.add("on");
  noiseBurst(0.35, 0.06);
  const start = performance.now();
  (function loop(now) {
    drawStatic();
    if (now - start < 380) requestAnimationFrame(loop);
    else {
      staticCanvas.classList.remove("on");
      changing = false;
    }
  })(start);
  setTimeout(() => {
    gagIdx = (gagIdx + 1) % GAGS.length;
    const [kick, text] = GAGS[gagIdx];
    const ch = String(Math.min(channel, 99)).padStart(2, "0");
    tvCh.textContent = ch;
    gagKicker.textContent = `CH ${ch} · ${kick}`;
    gagText.textContent = text;
    const g = $(".gag");
    g.classList.remove("swap");
    void g.offsetWidth;
    g.classList.add("swap");
  }, 200);
}
$("#nextGag").addEventListener("click", changeChannel);
$("#knob").addEventListener("click", changeChannel);
$("#knob2").addEventListener("click", changeChannel);

/* ---------------------------------------------------------
   9. Clarinet recital
   --------------------------------------------------------- */
const KEYS = ["A", "S", "D", "F", "G", "H", "J", "K"];
const KEY_X = [24, 31.5, 39, 46.5, 56.5, 64, 71.5, 79];
const keysWrap = $("#keys");
KEYS.forEach((k, i) => {
  const b = document.createElement("button");
  b.className = "key";
  b.type = "button";
  b.dataset.k = k;
  b.dataset.i = i;
  b.style.setProperty("--x", KEY_X[i] + "%");
  b.setAttribute("aria-label", `Play note ${i + 1} (key ${k})`);
  keysWrap.appendChild(b);
});

const FANS = ["#ffd23f", "#ff8dc7", "#a9ecf7", "#c9f07d", "#ffa24d", "#b9a6f5", "#ff6b6b"];
const audience = $("#audience");
FANS.forEach((c, i) => {
  const d = document.createElement("div");
  d.className = "fan" + (i < FANS.length / 2 ? " flip" : "");
  d.style.animationDelay = `${-i * 0.37}s`;
  d.innerHTML = `<span class="react"></span><svg viewBox="0 0 124 84" style="color:${c}"><use href="#fish"/></svg>`;
  audience.appendChild(d);
});

const REACTIONS = ["BOO!", "zzz", "*one clap*", "my ears!", "encore? no.", "MOM?!", "why", "*leaves*", "is it over?", "bravo..?", "ow", "refund!"];
const MOODS = [
  [0, "Polite", "#6dbe45"],
  [5, "Uneasy", "#c9f07d"],
  [11, "Restless", "#ffd23f"],
  [18, "Hostile", "#ffa24d"],
  [26, "Throwing produce", "#e63946"],
];
let annoyance = 0;
const moodEl = $("#mood");
const moodBar = $("#moodBar");
const bellOut = $("#bellOut");
const bigClar = $("#bigClar");
const recital = $("#recital");
const tomatoes = $("#tomatoes");

function updateMood() {
  let m = MOODS[0];
  for (const row of MOODS) if (annoyance >= row[0]) m = row;
  moodEl.textContent = m[1];
  moodBar.style.width = Math.min(100, 6 + (annoyance / 30) * 94) + "%";
  moodBar.style.background = m[2];
}

function react() {
  const fans = $$(".fan");
  const f = pick(fans);
  const r = f.querySelector(".react");
  r.textContent = pick(REACTIONS);
  r.classList.add("show");
  f.classList.add("mad");
  clearTimeout(f._t);
  f._t = setTimeout(() => { r.classList.remove("show"); f.classList.remove("mad"); }, 1100);
}

function throwTomato() {
  if (reduceMotion) return;
  const sr = recital.getBoundingClientRect();
  const cr = bigClar.getBoundingClientRect();
  const fans = $$(".fan");
  const from = pick(fans).getBoundingClientRect();
  const x0 = from.left + from.width / 2 - sr.left;
  const y0 = from.top - sr.top;
  const x1 = cr.left - sr.left + cr.width * rand(0.25, 0.8);
  const y1 = cr.top - sr.top + cr.height / 2;
  const t = document.createElement("div");
  t.className = "tomato";
  t.innerHTML = '<svg viewBox="0 0 60 60"><use href="#tomato"/></svg>';
  tomatoes.appendChild(t);
  const peak = Math.min(y0, y1) - 140;
  const anim = t.animate(
    [
      { transform: `translate(${x0 - 23}px, ${y0 - 23}px) rotate(0deg)` },
      { transform: `translate(${(x0 + x1) / 2 - 23}px, ${peak}px) rotate(260deg)`, offset: 0.5 },
      { transform: `translate(${x1 - 23}px, ${y1 - 23}px) rotate(520deg)` },
    ],
    { duration: 750, easing: "cubic-bezier(.3,.1,.7,1)" }
  );
  anim.onfinish = () => {
    t.remove();
    const s = document.createElement("div");
    s.className = "splat";
    s.style.left = x1 + "px";
    s.style.top = y1 + "px";
    tomatoes.appendChild(s);
    setTimeout(() => s.remove(), 2300);
    noiseBurst(0.12, 0.12);
    bigClar.classList.remove("honk");
    void bigClar.offsetWidth;
    bigClar.classList.add("honk");
  };
}

function playKey(i, { quiet = false } = {}) {
  const key = $$(".key")[i];
  if (!key) return;
  const sour = Math.random() < 0.35;
  clarinet(SCALE[i], 0.42, { squeak: Math.random() < 0.18, detune: sour ? rand(-60, 60) : rand(-12, 12) });
  key.classList.add("on");
  setTimeout(() => key.classList.remove("on"), 160);
  const br = bellOut.getBoundingClientRect();
  spawnNotes(br.left, br.top, 2);
  if (quiet) return;
  annoyance++;
  updateMood();
  if (Math.random() < 0.45) react();
  if (annoyance >= 26 && Math.random() < 0.5) throwTomato();
  else if (annoyance >= 18 && Math.random() < 0.15) throwTomato();
}

keysWrap.addEventListener("pointerdown", (e) => {
  const k = e.target.closest(".key");
  if (k) { e.preventDefault(); playKey(+k.dataset.i); }
});
keysWrap.addEventListener("keydown", (e) => {
  const k = e.target.closest(".key");
  if (k && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); playKey(+k.dataset.i); }
});

window.addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.matches("input, textarea")) return;
  const i = KEYS.indexOf(e.key.toUpperCase());
  if (i < 0) return;
  const r = recital.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  playKey(i);
});

let performing = false;
$("#masterpiece").addEventListener("click", () => {
  if (performing) return;
  performing = true;
  toast("Steward presents: 'Opus No. 1 in Pain Minor'");
  const seq = [];
  let idx = 4;
  for (let n = 0; n < 18; n++) {
    idx = Math.max(0, Math.min(7, idx + pick([-2, -1, -1, 1, 1, 2, 3, -3])));
    seq.push([idx, pick([160, 220, 220, 300, 440])]);
  }
  let tt = 0;
  seq.forEach(([i, d], n) => {
    setTimeout(() => {
      playKey(i, { quiet: n % 3 !== 0 });
      if (n % 4 === 0) react();
    }, tt);
    tt += d;
  });
  setTimeout(() => {
    clarinet(SCALE[7] * 2, 0.9, { squeak: true, vol: 0.12, detune: 80 });
    annoyance = Math.max(annoyance, 27);
    updateMood();
    for (let k = 0; k < 5; k++) setTimeout(throwTomato, 120 + k * 170);
    $$(".fan").forEach((f, k) => setTimeout(() => {
      const r = f.querySelector(".react");
      r.textContent = pick(["BOO!", "REFUND!", "NOOO", "my fins!", "*throws tomato*"]);
      r.classList.add("show");
      setTimeout(() => r.classList.remove("show"), 1600);
    }, k * 90));
    setTimeout(() => {
      toast("Standing ovation! (They were standing up to leave.)");
      performing = false;
      setTimeout(() => { annoyance = 0; updateMood(); }, 4000);
    }, 1300);
  }, tt + 100);
});

/* ---------------------------------------------------------
   10. Episode guide
   --------------------------------------------------------- */
const EPISODES = [
  ["S01E01", "Pilot (Fish)", "Steward is born in a lab accident and immediately files a noise complaint against the lab.", 2],
  ["S01E02", "Paper Tentacles", "Steward sells at the very bottom. Again. Learns absolutely nothing. Again.", 1],
  ["S01E03", "The Clarinet Incident", "A four-hour recital is scheduled. Three hours and fifty minutes in, everyone has left except the chart, which went up.", 4],
  ["S01E04", "Diamond Suckers", "Steward refuses to sell, mostly because suction cups physically cannot let go of anything.", 5],
  ["S01E05", "Blessed Be The Rug", "Steward suspects a rug pull. It turns out to be a doormat. He holds anyway, out of spite.", 3],
  ["S01E06", "Brain vs. Brine", "Steward's evil-genius half and grumpy half argue about a market order for 22 minutes. The candle moves without them.", 3],
  ["S01E07", "Moon Unit", "Steward builds a rocket out of a clarinet case and a dream. Against all physics, it works.", 5],
  ["S01E08", "To Be Continued", "Season finale. Cliffhanger. Steward stares at the chart. The chart stares back. Pending liquidity.", 4],
];
const eps = $("#eps");
EPISODES.forEach(([code, title, plot, stars]) => {
  const b = document.createElement("button");
  b.className = "ep";
  b.type = "button";
  b.setAttribute("data-reveal", "");
  b.setAttribute("aria-label", `${code}: ${title}. ${plot}`);
  b.innerHTML = `
    <span class="ep-inner">
      <span class="ep-face ep-front">
        <span class="ep-deco" aria-hidden="true"></span>
        <span class="ep-code">${code}</span>
        <span class="ep-title">${title}</span>
        <span class="ep-meta">22 min of suffering · TV-STW</span>
        <span class="ep-flipme">flip for the plot →</span>
      </span>
      <span class="ep-face ep-back">
        <p>${plot}</p>
        <span class="stars">${"★".repeat(stars)}${"☆".repeat(5 - stars)} <small>(Steward gave it 1)</small></span>
      </span>
    </span>`;
  b.addEventListener("click", () => { b.classList.toggle("flipped"); boing(); });
  eps.appendChild(b);
});

/* ---------------------------------------------------------
   11. Reveal on scroll
   --------------------------------------------------------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }),
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
$$("[data-reveal]").forEach((el, i) => {
  if (el.classList.contains("ep")) el.style.transitionDelay = (i % 4) * 70 + "ms";
  io.observe(el);
});

/* ---------------------------------------------------------
   12. Loader
   --------------------------------------------------------- */
(function loader() {
  const L = $("#loader");
  const bar = $("#loaderBar");
  const sub = $("#loaderSub");
  const QUIPS = ["please hold. or don't. he doesn't care.", "finding the right reed...", "squeak test 1, 2...", "almost... (squeak)"];
  let p = 0;
  let loaded = document.readyState === "complete";
  window.addEventListener("load", () => { loaded = true; });
  const start = performance.now();
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    bar.style.width = "100%";
    L.classList.add("done");
    setTimeout(() => L.classList.add("gone"), 1000);
  }
  L.addEventListener("click", finish);
  (function tick() {
    if (finished) return;
    const elapsed = performance.now() - start;
    const cap = loaded ? 100 : 92;
    p = Math.min(cap, p + rand(2, 7));
    bar.style.width = p + "%";
    sub.textContent = QUIPS[Math.min(QUIPS.length - 1, Math.floor(p / 26))];
    if ((p >= 100 && elapsed > 1300) || elapsed > 6000) finish();
    else setTimeout(tick, 70);
  })();
})();
