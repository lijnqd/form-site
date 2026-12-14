/* førm — логика сайта. Данные моделей — ниже, в MODELS */

const EN = document.documentElement.lang === "en";
const L = (ru, en) => (EN ? en : ru);
const MODEL_PAGE = L("model-ru.html", "model.html");

const DESC = L("Этот жилой модуль оснащён встроенной солнечной электростанцией, умными системами безопасности и адаптивным нейромодулем.",
  "This living module comes with a built-in solar power station, smart security systems and an adaptive neuro-module.");
const VERANDA_DESC = L("Модуль с открытой верандой. Встроенная солнечная электростанция, умные системы безопасности и адаптивный нейромодуль.",
  "A module with an open veranda. Built-in solar power station, smart security systems and an adaptive neuro-module.");
const ROOMS = L(["студия", "кухня", "санузел", "техническая зона"], ["studio", "kitchen", "bathroom", "utility area"]);
const VERANDA = L("веранда", "veranda");
const m2 = v => L(`${v} м²`, `${v.replace(",", ".")} m²`);
const metres = v => L(`${v} м`, `${v.replace(/,/g, ".")} m`);
const usd = n => { const g = s => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, s); return L(`${g(" ")} $`, `$${g(",")}`); };
const about = v => L(`около ${m2(v)}`, `about ${m2(v)}`);

const MODELS = {
  "22": {
    name: "førm 22", price: usd(60000), area: m2("22,7"), size: metres("6,5 × 3,5 × 3"), areaFull: about("22,7"), desc: DESC,
    rooms: ROOMS,
    img: "module-22.webp", plan: "plan-22.webp", dims: { w: metres("6,5"), h: [[metres("3,5"), 3.5]] },
    zones: ["bed", "kitchen", "bath", "living"]
  },
  "35": {
    name: "førm 35", price: usd(66000), area: m2("35,75"), size: metres("6,5 × 5,5 × 3"), areaFull: about("35,75"), desc: VERANDA_DESC,
    rooms: [...ROOMS, VERANDA],
    img: "module-35.webp", plan: "plan-35.webp", dims: { w: metres("6,5"), h: [[metres("3,5"), 3.5], [metres("2"), 2]] },
    zones: ["bed", "kitchen", "bath", "living", "veranda"]
  },
  "36": {
    name: "førm 36", price: usd(66000), area: m2("36"), size: metres("10 × 3,5 × 3"), areaFull: about("36"), desc: DESC,
    rooms: ROOMS,
    img: "module-36.webp", plan: "plan-36.webp", dims: { w: metres("10"), h: [[metres("3,5"), 3.5]] },
    zones: ["bed", "kitchen", "bath", "living"]
  },
  "55": {
    name: "førm 55", price: usd(130000), area: m2("55"), size: metres("10 × 5,5 × 3"), areaFull: about("55"),
    desc: L("Самый большой модуль, с открытой верандой. Встроенная солнечная электростанция, умные системы безопасности и адаптивный нейромодуль.",
      "Our largest module, with an open veranda. Built-in solar power station, smart security systems and an adaptive neuro-module."),
    rooms: [...ROOMS, VERANDA],
    img: "module-55.webp", plan: "plan-55.webp", dims: { w: metres("10"), h: [[metres("3,5"), 3.5], [metres("2"), 2]] },
    zones: ["bed", "kitchen", "bath", "living", "veranda"]
  }
};
const ORDER = ["22", "35", "36", "55"];
const ZONES = EN ? {
  bed: ["Bedroom", "A cozy space to rest"],
  kitchen: ["Kitchen", "Everything within reach"],
  bath: ["Bathroom", "Compact and functional"],
  living: ["Living room", "Room to live and get together"],
  veranda: ["Veranda", "An open-air spot to unwind"]
} : {
  bed: ["Спальня", "Уютное пространство для отдыха"],
  kitchen: ["Кухня", "Всё необходимое под рукой"],
  bath: ["Ванная", "Компактная и функциональная"],
  living: ["Гостиная", "Простор для жизни и общения"],
  veranda: ["Веранда", "Пространство для отдыха на свежем воздухе"]
};
const SENSORS = [
  { x: 43.9, y: 26.4, t: L("Датчик качества воздуха", "Air quality sensor") },
  { x: 30.5, y: 28.6, t: L("Датчик присутствия mmWave", "mmWave presence sensor") },
  { x: 84.1, y: 61.5, t: L("Дым, пожар и температура", "Smoke, fire and temperature") }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => matchMedia("(min-width: 821px)").matches;

/* плавный скролл (Lenis): страница едет с инерцией, закреплённые сцены двигаются мягче */
let lenis = null;
if (window.Lenis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: 0 } });
  const loop = t => { lenis.raf(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.lenis = lenis;
}

/* ---------- меню и заявка ---------- */
function openLayer(id) { closeLayers(); const l = document.getElementById(id); if (!l) return; l.hidden = false; $$(".nav-list li", l).forEach((li, i) => { li.style.animationDelay = i * 60 + "ms"; const a = $("a", li); if (a && a.firstChild && a.firstChild.nodeType === 3) wrapFirst(a); setTimeout(() => scramble(a && a.firstChild, 420), i * 60); }); document.body.style.overflow = "hidden"; window.lenis && lenis.stop(); const f = l.querySelector("input, .x"); f && f.focus(); }
function closeLayers() { $$(".layer").forEach(l => (l.hidden = true)); document.body.style.overflow = ""; window.lenis && lenis.start(); }

document.addEventListener("click", e => {
  if (e.target.classList && e.target.classList.contains("layer")) { closeLayers(); return; }
  const t = e.target.closest("[data-open],[data-close],[data-go],[data-pick],[data-hot],[data-sw],[data-model],.nav-list a");
  if (!t) return;
  if (t.dataset.open) { e.preventDefault(); openLayer(t.dataset.open); }
  else if (t.hasAttribute("data-close")) closeLayers();
  else if (t.matches(".nav-list a")) closeLayers();
  else if (t.dataset.go) { e.preventDefault(); const el = document.getElementById(t.dataset.go); el && (window.lenis ? lenis.scrollTo(el) : el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })); }
  else if (t.dataset.pick) scrollToModel(t.dataset.pick);
  else if (t.dataset.model) {
    scrollToModel(t.dataset.model);
  }
  else if (t.dataset.hot) hot(+t.dataset.hot, t);
  else if (t.dataset.sw) { $$("[data-sw]").forEach(b => b.setAttribute("aria-pressed", String(b === t))); $("#sw-name").textContent = t.dataset.sw; }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLayers(); });

/* ---------- главная ---------- */
function initHome() {
  // шкала-альтиметр
  const g = $("#ticks g");
  if (g) {
    let s = "";
    for (let i = 0; i < 180; i++) {
      const a = i * 2 * Math.PI / 180, r1 = 48.6, r2 = i % 15 === 0 ? 46.2 : 47.4;
      s += `<line x1="${(50 + r1 * Math.cos(a)).toFixed(2)}" y1="${(50 + r1 * Math.sin(a)).toFixed(2)}" x2="${(50 + r2 * Math.cos(a)).toFixed(2)}" y2="${(50 + r2 * Math.sin(a)).toFixed(2)}"/>`;
    }
    g.innerHTML = s;
  }
  setupPreloader();
  setupSplit();
  // тяжёлую обложку запускаем после первого кадра прелоадера, чтобы он появлялся мгновенно
  window.__preOn ? requestAnimationFrame(() => setTimeout(setupHud, 0)) : setupHud();
  setupWhy();
  setupConcept();
  setupModelsScroll();
  setupReveal();
}

/* «Почему førm»: сцена закреплена. Стеклянная плашка с текстом и фото поднимаются снизу поверх заголовка,
   дальше на каждом шаге они плавно меняются местами по горизонтали, а новое фото
   проявляется снизу внутри своей рамки. Всё движение привязано к скроллу. */
function setupStack() {
  const scene = $(".why-scene");
  if (!scene) return;
  const stage = $(".why-stage", scene), panel = $(".w-panel", scene), photo = $(".w-photo", scene);
  const imgs = $$(".w-img", scene), texts = $$(".w-text", scene);
  const n = texts.length;
  const io = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // плавный разгон и торможение
  let active = -1;
  // скролл задаёт цель, а сцена догоняет её мягко, с инерцией
  let target = 0, curP = null, raf2 = 0;
  const measure = () => {
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - innerHeight;
    target = clamp(-rect.top / total) * n;            // 0..n: первый отрезок — подъём, дальше — смены
  };
  const tick = () => {
    raf2 = 0;
    if (curP === null || reduced) curP = target;
    curP += (target - curP) * 0.1;
    if (Math.abs(target - curP) < 0.0008) curP = target;
    render(curP);
    if (curP !== target) raf2 = requestAnimationFrame(tick);
  };
  const render = P => {
    const rise = io(clamp(P / 0.9));
    stage.style.transform = `translate3d(0, ${((1 - rise) * (window.__whyStart || stage.offsetHeight * 1.05)).toFixed(1)}px, 0)`;
    const s = clamp(P - 1, 0, n - 1);                  // 0..n-1: позиция между карточками
    const k = Math.min(n - 2, Math.floor(s)), f = io(clamp((s - k - 0.04) / 0.92));
    // сторона плашки: чётные шаги — слева, нечётные — справа
    const side = i => (i % 2 ? 1 : 0);
    const x = lerp(side(k), side(k + 1), f);
    if (desktop() && !reduced) {
      const shift = (stage.clientWidth + 8) / 2;
      panel.style.transform = `translate3d(${(x * shift).toFixed(1)}px,0,0)`;
      photo.style.transform = `translate3d(${((1 - x) * shift).toFixed(1)}px,0,0)`;
    } else { panel.style.transform = ""; photo.style.transform = ""; }
    imgs.forEach((im, i) => {
      if (!i) return;
      const r = io(clamp((s - (i - 1) - 0.04) / 0.92));
      im.style.clipPath = `inset(${((1 - r) * 100).toFixed(2)}% 0 0 0)`;
      const img = $("img", im); if (img) img.style.transform = `scale(${(1.12 - 0.12 * r).toFixed(3)})`;
    });
    const a = rise < 0.6 ? -1 : Math.min(n - 1, Math.round(s));
    if (a !== active) {
      active = a;
      texts.forEach((t, i) => { const on = i === a; t.classList.toggle("on", on); on ? reveal(t) : hide(t); });
    }
  };
  addScroll(() => { measure(); if (!raf2) raf2 = requestAnimationFrame(tick); });
}

/* прелоадер: «Metaball Loader» (Louis Studios) — восемь капель бегут по наклонному кольцу, слипаются в цепочку и
   снова рвутся. Рисуется WebGL-шейдером как поле расстояний с мягким минимумом. Когда страница готова, капли
   рассыпаются на точки: каждая точка дома стартует из пикселя капли и летит на своё место в обложке. */
const MB = (() => {
  const LOOP = 12, LAPS = 2.5, CROWD = .12, CROWD_LAPS = .5, CROWD_AT = -1.96, TAU = Math.PI * 2;
  const RING = { x: .0115, y: -4e-4, a: .9542, b: .5154, tilt: -.7719 }, RING_RMS = Math.sqrt((RING.a * RING.a + RING.b * RING.b) / 2), VIEW = 1.25, SWELL = .57;
  const START = [-2.8303,-.0083,.2219,1.0739,-.3467,.14,-2.0853,.0182,.2663,1.1087,.0849,.1417,-1.3366,-.0178,.2831,1.0344,.3093,.2817,-.5366,.0082,.2022,1.2797,.9439,.1433,.3029,-.001,.1912,1.436,-.4578,.135,1.0609,-2e-4,.2401,1.1389,-.3306,.1183,1.7501,-.002,.2661,1.1877,.0899,.1317,2.5108,.0052,.242,1.1876,.0444,.1383];
  const N = START.length / 6;
  const pathSpeed = th => Math.hypot(RING.a * Math.sin(th), RING.b * Math.cos(th)) / RING_RMS;
  const wave = (at0, mean, amp, k, flip) => { const c = Math.max(amp, Math.abs(at0 - mean) * 1.05), s = Math.asin(Math.max(-1, Math.min(1, (at0 - mean) / c))); return { m: mean, c, k, p: flip ? Math.PI - s : s }; };
  const waveAt = (w, ph) => w.m + w.c * Math.sin(w.k * ph + w.p);
  const rng = seed => () => { seed = seed + 1831565813 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const BEADS = (() => { const r = rng(7), out = []; for (let i = 0; i < N; i++) { const [th, rho, size, aspect, turn, neck] = START.slice(i * 6, i * 6 + 6);
    const drift = [1, 2, 3].map(k => ({ a: (.01 + r() * .02) / k, k, p: r() * TAU }));
    let u = th; for (let n = 0; n < 24; n++) u -= (u + CROWD * Math.sin(u - CROWD_AT) - th) / (1 + CROWD * Math.cos(u - CROWD_AT));
    out.push({ th: u, base: size / Math.pow(pathSpeed(th), SWELL), drift, rho: wave(rho, 0, .012, 1 + Math.floor(r() * 2), r() < .5), breath: wave(1, 1, .05, 1 + Math.floor(r() * 3), r() < .5),
      aspect: wave(aspect, Math.max(1.08, (aspect + 1.02) / 2), .06, 1 + Math.floor(r() * 2), r() < .5), turn: wave(turn, 0, .15, 1, r() < .5), neck: wave(neck, Math.max(.15, (neck + .12) / 2), .035, 1 + Math.floor(r() * 3), r() < .5) }); } return out; })();
  const OVERLAP = .04, CUSHION = .04;
  const ORDER = BEADS.map((b, i) => [b.th, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const TH = new Float64Array(N), SIZE = new Float64Array(N), ASP = new Float64Array(N), TURN = new Float64Array(N), RHO = new Float64Array(N);
  function solve(t, pos, rad, neck) {
    const ph = TAU * ((t % LOOP + LOOP) % LOOP) / LOOP, tilt = RING.tilt + ph / 2, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < N; i++) { const b = BEADS[i]; let u = b.th + LAPS * ph; for (const d of b.drift) u += d.a * (Math.sin(d.k * ph + d.p) - Math.sin(d.p));
      TH[i] = u + CROWD * Math.sin(u - CROWD_AT - CROWD_LAPS * ph); SIZE[i] = b.base * waveAt(b.breath, ph); ASP[i] = Math.max(1, waveAt(b.aspect, ph)); TURN[i] = waveAt(b.turn, ph); RHO[i] = waveAt(b.rho, ph); }
    const reach = (k, th) => { const s = SIZE[k] * Math.pow(pathSpeed(th), SWELL), c = Math.cos(TURN[k]), sn = Math.sin(TURN[k]); return s / Math.hypot(c / Math.sqrt(ASP[k]), sn * Math.sqrt(ASP[k])); };
    for (let pass = 0; pass < 4; pass++) for (let n = 0; n < N; n++) { const i = ORDER[n], j = ORDER[(n + 1) % N], wrap = n === N - 1 ? TAU : 0;
      const tj = TH[j] + wrap + Math.round((TH[i] - TH[j] - wrap) / TAU) * TAU;
      const dx = (RING.a + RHO[j]) * Math.cos(tj) - (RING.a + RHO[i]) * Math.cos(TH[i]), dy = (RING.b + RHO[j]) * Math.sin(tj) - (RING.b + RHO[i]) * Math.sin(TH[i]);
      const deficit = reach(i, TH[i]) + reach(j, tj) - OVERLAP - Math.hypot(dx, dy); if (deficit <= -CUSHION) continue;
      const push = deficit >= CUSHION ? deficit : (deficit + CUSHION) * (deficit + CUSHION) / (4 * CUSHION), dth = push / (RING_RMS * pathSpeed((TH[i] + tj) / 2)) / 2; TH[i] -= dth; TH[j] += dth; }
    for (let i = 0; i < N; i++) { const th = TH[i], lx = (RING.a + RHO[i]) * Math.cos(th), ly = (RING.b + RHO[i]) * Math.sin(th), tx = -RING.a * Math.sin(th), ty = RING.b * Math.cos(th);
      const size = SIZE[i] * Math.pow(pathSpeed(th), SWELL), ang = Math.atan2(st * tx + ct * ty, ct * tx - st * ty) + TURN[i];
      pos[i * 4] = RING.x + ct * lx - st * ly; pos[i * 4 + 1] = RING.y + st * lx + ct * ly; pos[i * 4 + 2] = Math.cos(ang); pos[i * 4 + 3] = Math.sin(ang);
      rad[i * 2] = size * Math.sqrt(ASP[i]); rad[i * 2 + 1] = size / Math.sqrt(ASP[i]); neck[i] = waveAt(BEADS[i].neck, ph); }
  }
  const frag = der => `${der ? "#extension GL_OES_standard_derivatives : enable" : ""}
precision highp float;
uniform vec2 uRes; uniform vec4 uBead[${N}]; uniform vec2 uAxis[${N}]; uniform float uNeck[${N}]; uniform vec4 uColor;
float ellipse(vec2 p, vec4 b, vec2 r) { vec2 d = p - b.xy; vec2 q = vec2(b.z * d.x + b.w * d.y, -b.w * d.x + b.z * d.y); float k0 = length(q / r); float k1 = length(q / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-5); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
void main() {
  float unit = ${VIEW.toFixed(4)} / (0.5 * uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) * unit; p.y = -p.y;
  float d = ellipse(p, uBead[0], uAxis[0]);
  for (int i = 1; i < ${N}; i++) d = smin(d, ellipse(p, uBead[i], uAxis[i]), uNeck[i]);
  ${der ? "float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-6);" : "float w = unit;"}
  float a = clamp(0.5 - d / w, 0.0, 1.0);
  gl_FragColor = vec4(uColor.rgb, 1.0) * (uColor.a * a);
}`;
  return { N, solve, frag };
})();

function setupPreloader() {
  const pre = $("#pre"); if (!pre) return;
  let seen = false; try { seen = sessionStorage.getItem("form-pre") === "1"; } catch (e) {}
  if (reduced || seen) { pre.remove(); return; }
  try { sessionStorage.setItem("form-pre", "1"); } catch (e) {}
  const cv = $("canvas", pre), num = $(".pre-num", pre), hero = $(".hero.hud");
  const gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) { pre.remove(); return; }
  window.__preOn = true;
  document.documentElement.classList.add("pre-lock"); window.lenis && lenis.stop();
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const der = !!gl.getExtension("OES_standard_derivatives"), prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}")); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, MB.frag(der)));
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { pre.remove(); window.__preOn = false; document.documentElement.classList.remove("pre-lock"); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), uRes = U("uRes"), uBead = U("uBead"), uAxis = U("uAxis"), uNeck = U("uNeck"), uColor = U("uColor");
  const pos = new Float32Array(MB.N * 4), rad = new Float32Array(MB.N * 2), neck = new Float32Array(MB.N);
  const dpr = Math.min(2, window.devicePixelRatio || 1), SIZE = Math.round(Math.min(200, innerWidth * .32)), px = Math.round(SIZE * dpr);
  cv.width = cv.height = px; cv.style.width = cv.style.height = SIZE + "px"; gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0);
  // капли стоят там, где потом соберётся дом
  const place = () => { const r = hero ? hero.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    cv.style.left = (r.left + r.width / 2 - SIZE / 2) + "px"; cv.style.top = (r.top + r.height * (r.width < 700 ? .55 : .61) - SIZE / 2) + "px"; };
  place(); addEventListener("resize", place);
  let loaded = false; (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => (loaded = true)); setTimeout(() => (loaded = true), 900); // шрифты не дольше 0,9 с
  let prog_ = 0, t0 = performance.now(), last = t0, done = false;
  const MIN = 1.6; // капли успевают пробежать круг-другой
  const frame = now => {
    const dt = Math.min(.1, (now - last) / 1000), tt = (now - t0) / 1000; last = now;
    prog_ = Math.min(loaded ? 1 : .9, prog_ + dt / MIN);
    num.textContent = String(Math.round(prog_ * 100)).padStart(3, "0");
    MB.solve(tt * 1.4, pos, rad, neck);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uRes, px, px); gl.uniform4fv(uBead, pos); gl.uniform2fv(uAxis, rad); gl.uniform1fv(uNeck, neck);
    gl.uniform4f(uColor, 243 / 255, 242 / 255, 240 / 255, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (prog_ >= 1 && !done) {
      done = true;
      // читаем последний кадр: каждый закрашенный пиксель капель — стартовая точка для частиц дома
      const data = new Uint8Array(px * px * 4); gl.readPixels(0, 0, px, px, gl.RGBA, gl.UNSIGNED_BYTE, data);
      const r = cv.getBoundingClientRect(), pts = [];
      for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) if (data[((px - 1 - y) * px + x) * 4 + 3] > 128) pts.push(r.left + (x + .5) / dpr, r.top + (y + .5) / dpr);
      window.__housePts = pts; window.__startHouse && window.__startHouse(pts);
      cv.style.transition = "opacity .25s linear"; cv.style.opacity = "0";
      num.style.transition = "opacity .2s linear"; num.style.opacity = "0";
      pre.style.transition = "background-color .45s ease"; pre.style.backgroundColor = "rgba(11,12,13,0)";
      setTimeout(() => { pre.remove(); document.documentElement.classList.remove("pre-lock"); window.lenis && lenis.start(); dispatchEvent(new Event("resize")); }, 480);
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* курсор-прицел: рамка с перекрестием и живые координаты X/Y. Догоняет мышь с небольшой инерцией,
   над ссылками и кнопками увеличивается, цвет сам инвертируется на светлом и тёмном фоне. На тачах не включается. */
function setupCursor() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const c = document.createElement("div"); c.className = "cc"; c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<i class="cc-r"></i><i class="cc-h"></i><i class="cc-v"></i><span class="cc-t"></span>';
  document.body.appendChild(c); document.documentElement.classList.add("has-cc");
  const label = $(".cc-t", c), pad = v => String(Math.max(0, Math.round(v))).padStart(4, "0");
  let x = 0, y = 0, tx = 0, ty = 0, on = false;
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY; if (!on) { x = tx; y = ty; on = true; c.classList.add("on"); }
    const t = e.target; c.classList.toggle("big", !!(t && t.closest && t.closest("a, button, [role=slider], label, input")));
  }, { passive: true });
  document.addEventListener("mouseout", e => { if (!e.relatedTarget) { on = false; c.classList.remove("on"); } });
  const k = reduced ? 1 : .24;
  const loop = () => {
    x += (tx - x) * k; y += (ty - y) * k;
    c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    label.textContent = `X ${pad(tx)}  Y ${pad(ty + scrollY)}`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
setupCursor();

/* фон футера: топографическая карта. Рельеф — плавный шум (3 октавы), линии уровня строятся marching squares
   и медленно перетекают. Под курсором рельеф мягко поднимается «холмом». Линии еле заметные, каждая пятая чуть ярче. */
function setupContours() {
  const root = $(".foot");
  if (!root) return;
  const cv = document.createElement("canvas");
  cv.className = "foot-glyphs"; cv.setAttribute("aria-hidden", "true");
  root.prepend(cv);
  const ctx = cv.getContext("2d");
  // 3D value noise с квинтической интерполяцией
  const P = new Uint8Array(512); { const p = [...Array(256).keys()]; let sd = 7; for (let i = 255; i > 0; i--) { sd = (sd * 16807) % 2147483647; const j = sd % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
  const h = (x, y, z) => P[P[P[x & 255] + (y & 255)] + (z & 255)] / 255;
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
    return lerp(lerp(lerp(h(X, Y, Z), h(X + 1, Y, Z), u), lerp(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
                lerp(lerp(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), lerp(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); };
  const STEP = 8, LEVELS = 16, SC = .0042;
  let w = 0, hgt = 0, cols = 0, rows = 0, f = null, dpr = 1, t = 0, mx = -1e4, my = -1e4, sx = -1e4, sy = -1e4, lift = 0;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1); w = root.offsetWidth; hgt = root.offsetHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr); cv.style.width = w + "px"; cv.style.height = hgt + "px";
    cols = Math.ceil(w / STEP) + 1; rows = Math.ceil(hgt / STEP) + 1; f = new Float32Array(cols * rows);
    draw();
  };
  const field = () => {
    const R2 = 140 * 140;
    for (let j = 0; j < rows; j++) { const y = j * STEP;
      for (let i = 0; i < cols; i++) { const x = i * STEP;
        // лёгкое искривление пространства, чтобы линии не были «пятнами»
        const wx = x * SC + .6 * noise(x * SC * .5, y * SC * .5, t * .5 + 10), wy = y * SC + .6 * noise(x * SC * .5 + 5, y * SC * .5, t * .5 + 20);
        let v = noise(wx, wy, t) * .62 + noise(wx * 2.1, wy * 2.1, t * 1.3 + 3) * .27 + noise(wx * 4.3, wy * 4.3, t * 1.7 + 7) * .11;
        if (lift > .001) { const d2 = (x - sx) ** 2 + (y - sy) ** 2; if (d2 < R2 * 4) v += .16 * lift * Math.exp(-d2 / R2); }
        f[j * cols + i] = v; } }
  };
  const draw = () => {
    if (!f) return;
    field();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hgt);
    ctx.lineWidth = 1; ctx.lineJoin = "round";
    for (let k = 1; k < LEVELS; k++) {
      const lv = .22 + k / LEVELS * .56, major = k % 5 === 0;
      ctx.strokeStyle = major ? "rgba(243,242,240,.11)" : "rgba(243,242,240,.05)";
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = f[j * cols + i], b = f[j * cols + i + 1], c = f[(j + 1) * cols + i + 1], d = f[(j + 1) * cols + i];
        const idx = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
        if (idx === 0 || idx === 15) continue;
        const x = i * STEP, y = j * STEP;
        const T = [x + STEP * (lv - a) / (b - a), y], Rr = [x + STEP, y + STEP * (lv - b) / (c - b)], B = [x + STEP * (lv - d) / (c - d), y + STEP], L = [x, y + STEP * (lv - a) / (d - a)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (idx) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, Rr); break; case 3: case 12: seg(L, Rr); break; case 4: case 11: seg(Rr, B); break;
          case 5: seg(L, T); seg(Rr, B); break; case 6: case 9: seg(T, B); break; case 7: case 8: seg(L, B); break; case 10: seg(T, Rr); seg(L, B); break; }
      }
      ctx.stroke();
    }
  };
  resize(); new ResizeObserver(resize).observe(root);
  if (reduced) return;
  root.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = root.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (sx < -1e3) { sx = mx; sy = my; } }, { passive: true });
  root.addEventListener("pointerleave", () => { mx = my = -1e4; });
  let on = false, raf = 0, last = 0, acc = 0;
  const tick = now => {
    if (!on) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; acc += dt;
    if (acc < 1 / 30) return; // 30 кадров в секунду достаточно для медленного рельефа
    t += acc * .05;
    const inside = mx > -1e3; lift += ((inside ? 1 : 0) - lift) * Math.min(1, acc * 3);
    if (inside) { sx += (mx - sx) * Math.min(1, acc * 6); sy += (my - sy) * Math.min(1, acc * 6); }
    acc = 0; draw();
  };
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(tick); } }).observe(root);
}
setupContours();

/* размытие у верхнего края экрана, под хедером: контент, уходя наверх, плавно расплывается.
   Четыре слоя backdrop-filter с нарастающим блюром, каждый проявляется маской чуть ниже предыдущего */
(function setupEdgeBlur() {
  const el = document.createElement("div");
  el.className = "edge-blur"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = "<i></i><i></i><i></i><i></i>";
  document.body.appendChild(el);
})();

/* обложка: тысячи светящихся точек сначала текут по петле, потом собираются в дом.
   Клик по дому или кнопки 01–04 переключают модель, частицы перетекают в новую форму.
   Дом можно повернуть мышкой; рисуем в пиксельный буфер, чтобы десятки тысяч точек шли плавно. */
function setupHud() {
  const hero = $(".hero.hud"); if (!hero || !$(".hud-canvas", hero)) return;

const frame=hero,cv=$(".hud-canvas",hero),ctx=cv.getContext('2d'),stageEl={textContent:''},cta=$(".hud-cta",hero);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,DPR=1;
let img,px32,alpha,zb,PX,zb2=null;const BASE=(235<<16)|(242<<8)|246;
// рисуем в реальных пикселях экрана (на ретине ×2), иначе точки мыльные; на очень больших экранах ×1.5, чтобы не тормозило
const resize=()=>{const cw=frame.clientWidth,ch=frame.clientHeight,d=Math.min(2,window.devicePixelRatio||1);DPR=d;W=Math.round(cw*DPR);H=Math.round(ch*DPR);cv.width=W;cv.height=H;img=ctx.createImageData(W,H);px32=new Uint32Array(img.data.buffer);alpha=new Uint16Array(W*H);};
new ResizeObserver(resize).observe(frame);resize();

/* ---------- four models from the sketch (rounded shells, solar roof, door + lock, windows) ---------- */
const N=Math.round(Math.min(120000,Math.max(50000,innerWidth*80)));
const clampv=(v,a,b)=>Math.max(a,Math.min(b,v));
const MODELS=[
 {name:'førm 01',L:6.5,porch:false,door:[-2.35,-1.3],wins:[[-.15,2.85]]},
 {name:'førm 02',L:6.5,porch:true, door:[-2.25,-1.3],wins:[[-.55,2.55]]},
 {name:'førm 03',L:10, porch:false,door:[-.5,.5],   wins:[[-4.1,-1.4],[1.4,4.1]]},
 {name:'førm 04',L:10, porch:true, door:[-.5,.5],   wins:[[-4.1,-1.4],[1.4,4.1]]},
];
function buildModel(M){
  // у моделей с нишей корпус продлевается вперёд на 1 (ниша добавляется к дому), сам фасад остаётся на месте
  const hx=M.L/2,hy=1.5,hz=1.75,R=.55,zF=M.porch?hz+1:hz,zf=hz,hd=(hz+zF)/2,zc=(zF-hz)/2, Y0=-1.05,Y1=1.05;
  const rounded=(x,y,z)=>{const qx=clampv(x,-hx+R,hx-R),qy=clampv(y,-hy+R,hy-R),qz=clampv(z,-hz+R,zF-R);
    let nx=x-qx,ny=y-qy,nz=z-qz;const l=Math.hypot(nx,ny,nz)||1;return [qx+nx/l*R,qy+ny/l*R,qz+nz/l*R,nx/l,ny/l,nz/l];};
  const faces=[[4*hx*hy,'z+'],[4*hx*hy,'z-'],[4*hx*hd,'y+'],[4*hx*hd,'y-'],[4*hd*hy,'x+'],[4*hd*hy,'x-']];
  const tot=faces.reduce((s,f)=>s+f[0],0);
  const BW=[-hx+.75,-hx+1.35,-1.1,1.0];  // tall narrow back window near the service end
  const shell=()=>{for(;;){let r=Math.random()*tot,f;for(f of faces){if((r-=f[0])<=0)break;}
    const u=Math.random()*2-1,v=Math.random()*2-1;let p;
    switch(f[1]){case 'z+':p=[u*hx,v*hy,zF];break;case 'z-':p=[u*hx,v*hy,-hz];break;case 'y+':p=[u*hx,hy,zc+v*hd];break;case 'y-':p=[u*hx,-hy,zc+v*hd];break;case 'x+':p=[hx,v*hy,zc+u*hd];break;default:p=[-hx,v*hy,zc+u*hd];}
    if(f[1]==='z+'&&(M.porch||inOpen(p[0],p[1])))continue;
    if(f[1]==='z-'&&p[0]>BW[0]&&p[0]<BW[1]&&p[1]>BW[2]&&p[1]<BW[3])continue; return rounded(...p);}};
  const inOpen=(x,y)=>M.wins.some(w=>{if(!(x>w[0]&&x<w[1]&&y>Y0&&y<Y1))return false;const r=.28,cx=clampv(x,w[0]+r,w[1]-r),cy=clampv(y,Y0+r,Y1-r);return Math.hypot(x-cx,y-cy)<r;});
  const edge=(x0,x1,y0,y1,r=.28)=>{const w=x1-x0-2*r,h=y1-y0-2*r,arc=Math.PI*r/2,tot=2*w+2*h+4*arc;let p=Math.random()*tot;
    const seg=[[w,t=>[x0+r+t,y0]],[arc,t=>{const a=-Math.PI/2+t/r;return [x1-r+Math.cos(a)*r,y0+r+Math.sin(a)*r]}],[h,t=>[x1,y0+r+t]],[arc,t=>{const a=t/r;return [x1-r+Math.cos(a)*r,y1-r+Math.sin(a)*r]}],
      [w,t=>[x1-r-t,y1]],[arc,t=>{const a=Math.PI/2+t/r;return [x0+r+Math.cos(a)*r,y1-r+Math.sin(a)*r]}],[h,t=>[x0,y1-r-t]],[arc,t=>{const a=Math.PI+t/r;return [x0+r+Math.cos(a)*r,y0+r+Math.sin(a)*r]}]];
    for(const [l,f] of seg){if(p<=l)return f(p);p-=l;}return [x0+r,y0];};
  const out=[];
  const dc=(M.door[0]+M.door[1])/2;
  for(let i=0;i<N;i++){const k=Math.random();let p,kind=0;
    if(k<.13){const w=M.wins[i%M.wins.length],[x,y]=edge(w[0],w[1],Y0,Y1);p=[x,y,zf+.02];kind=1;}
    else if(k<.19){const [x,y]=edge(M.door[0],M.door[1],-1.25,1.05,.22);p=[x,y,zf+.02];kind=1;}
    else if(k<.21){const a=Math.random()*6.283;p=[dc+Math.cos(a)*.2,-.1+Math.sin(a)*.2,zf+.03];kind=2;}
    else if(k<.30){const cols=Math.round(M.L/.5);if(Math.random()<.5)p=[-hx+.45+Math.floor(Math.random()*cols)*((2*hx-.9)/(cols-1)),hy+.03,zc+(Math.random()*2-1)*(hd-.3)];
      else{const rows=Math.round((2*hd-.6)/.45)+1;p=[(Math.random()*2-1)*(hx-.45),hy+.03,-hz+.3+Math.floor(Math.random()*rows)*((2*hd-.6)/(rows-1))];}kind=3;}
    else if(k<.335){const z0=Math.random()<.5?-.6:.06,[zz,y]=edge(z0,z0+.54,-1.12,1.12,.12);p=[-hx-.02,y,zz];kind=4;}   // two service doors on the end wall
    else if(k<.35){const z0=Math.random()<.5?-.6:.06,row=Math.floor(Math.random()*6),yy=[.92,.82,.72,-.72,-.82,-.92][row];p=[-hx-.02,yy,z0+.06+Math.random()*.42];kind=4;}  // 3-slot grilles top and bottom
    else if(k<.37){const [x,y]=edge(BW[0],BW[1],BW[2],BW[3],.2);p=[x,y,-hz-.02];kind=5;}                    // back window
    else if(k<.43){const w=M.wins[i%M.wins.length];let x,y;do{x=w[0]+Math.random()*(w[1]-w[0]);y=Y0+Math.random()*(Y1-Y0);}while(!inOpen(x,y));p=[x,y,zf];kind=6;}  // tinted glass
    else if(M.porch&&k<.50){const [x,y]=edge(-hx+.08,hx-.08,-hy+.08,hy-.08,.5);p=[x,y,zF];kind=1;}             // porch frame rim
    else if(M.porch&&k<.62){let x,y;do{x=(Math.random()*2-1)*(hx-.3);y=(Math.random()*2-1)*(hy-.3);}while(inOpen(x,y));p=[x,y,zf];} // recessed front wall
    else if(M.porch&&k<.67){p=[(Math.random()*2-1)*(hx-.3),-hy+.3,zf+Math.random()*(zF-zf)];}              // porch floor
    let n=[0,0,1];
    if(kind===3)n=[0,1,0];else if(kind===4)n=[-1,0,0];else if(kind===5)n=[0,0,-1];
    else if(M.porch&&k>=.62&&k<.67)n=[0,1,0];
    if(!(k<.43||(M.porch&&k<.67))){const r=shell();p=r.slice(0,3);n=r.slice(3);}
    out.push({p,n,kind});}
  return out;
}
// группы точек для «трекера»: замок, решётка на торце, окна, кусок солнечной крыши
const GRP=(M,s)=>{const k=s.kind,x=s.p[0];if(k===2)return 1;if(k===4)return 2;if(k===6){const w=M.wins.findIndex(w=>x>=w[0]&&x<=w[1]);return w<0?0:3+w;}if(k===3&&Math.abs(x)<1.1)return 5;return 0;};
// сразу строим только первую модель, остальные три — потом, в паузах, чтобы страница открывалась быстро
const TG=MODELS.map((M,j)=>j?null:buildModel(M));
/* ---------- knot (trefoil) the cloud flows along before it becomes the house ---------- */
const knot=(t,o)=>{const x=Math.sin(t)+2*Math.sin(2*t),y=Math.cos(t)-2*Math.cos(2*t),z=-Math.sin(3*t);return [x*1.25+o[0],y*1.25+o[1],z*1.4+o[2]];};
let P=TG[0].map((t,i)=>{const a=Math.random()*6.283,rr=Math.pow(Math.random(),.6)*.55;
  return {st:[(Math.random()*2-1)*9,(Math.random()*2-1)*5,(Math.random()*2-1)*4],t:Math.random()*6.283,sp:.08+Math.random()*.12,off:[Math.cos(a)*rr,Math.sin(a)*rr,(Math.random()-.5)*.5],
    tg:[TG[0][i].p],nm:[TG[0][i].n],kd:[TG[0][i].kind],gr:[GRP(MODELS[0],TG[0][i])],red:Math.random()<.3,delay:Math.random()*.35,
    sw:[Math.random()*2-1,Math.random()*2-1,Math.random()*2-1],
    x:0,y:0,z:0,vx:0,vy:0,ph:Math.random()*6.283,s:.75+Math.random()*.7,ix:i};});
/* ---------- timeline: knot → 01, then 01 → 02 → 03 → 04 → 01 … ---------- */
const ensure=j=>{if(TG[j])return;const t=TG[j]=buildModel(MODELS[j]);for(let i=0;i<P.length;i++){const q=P[i],s=t[q.ix];q.tg[j]=s.p;q.nm[j]=s.n;q.kd[j]=s.kind;q.gr[j]=GRP(MODELS[j],s);}};
const idle=window.requestIdleCallback||(f=>setTimeout(f,200));
const later=j=>{if(j>=MODELS.length)return;idle(()=>{ensure(j);later(j+1);},{timeout:3000});};
const INTRO=0,ASM=1.3,MORPH=2;let cur=0,nxt=1,morphAt=-1,tNow=0,asmAt=window.__preOn?-1:0;if(asmAt===0)setTimeout(()=>later(1),(ASM+.3)*1000);
// прелоадер отдаёт экранные координаты своих белых пикселей: точки дома стартуют прямо из колец
window.__startHouse=pts=>{if(asmAt>=0)return;asmAt=tNow;setTimeout(()=>later(1),(ASM+.3)*1000);if(pts&&pts.length){const r=hero.getBoundingClientRect();for(const q of P){const k=(Math.random()*pts.length/2|0)*2;q.ss=[(pts[k]-r.left+(Math.random()-.5)*1.5)*DPR,(pts[k+1]-r.top+(Math.random()-.5)*1.5)*DPR];}}};
if(window.__housePts)window.__startHouse(window.__housePts);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let yaw=.5,pitch=-.06,dragYaw=0,dragging=null,mouse={x:-1e4,y:-1e4};
frame.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;dragging={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};frame.classList.add('drag');frame.setPointerCapture(e.pointerId);});
frame.addEventListener('pointermove',e=>{const r=frame.getBoundingClientRect();mouse.x=(e.clientX-r.left)*DPR;mouse.y=(e.clientY-r.top)*DPR;
  if(dragging){dragYaw+=(e.clientX-dragging.x)*.008;pitch=clampv(pitch+(e.clientY-dragging.y)*.004,-.9,.4);dragging.x=e.clientX;dragging.y=e.clientY;}});
frame.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-1e4;});
const chips=[...hero.querySelectorAll('.hud-models button')];
const goTo=i=>{ensure(i);if(morphAt>=0||asmAt<0||tNow<asmAt+ASM||i===cur)return;nxt=i;morphAt=tNow;};
chips.forEach((b,i)=>b.addEventListener('click',()=>goTo(i)));
const up=e=>{if(dragging&&e.type==='pointerup'&&Math.hypot(e.clientX-dragging.sx,e.clientY-dragging.sy)<6&&morphAt<0&&asmAt>=0&&tNow>asmAt+ASM){goTo((cur+1)%MODELS.length);}dragging=null;frame.classList.remove('drag');};frame.addEventListener('pointerup',up);frame.addEventListener('pointercancel',up);

/* ---------- «трекер»: весь дом размыт, а рамки цепляются за детали (окна, замок, решётка, панели)
   и показывают их резко, как линзы; курсор получает свою рамку. Рамки связаны линиями, подписи печатаются. */
const blurCv=document.createElement('canvas');blurCv.className='hud-blur';blurCv.setAttribute('aria-hidden','true');cv.before(blurCv);const bctx=blurCv.getContext('2d');
const svgNS='http://www.w3.org/2000/svg',hudSvg=document.createElementNS(svgNS,'svg');hudSvg.setAttribute('class','hud-track');hudSvg.setAttribute('aria-hidden','true');cv.after(hudSvg);
const NAMES=L(['','замок','решётка','окно 01','окно 02','солнце','курсор'],['','lock','grille','window 01','window 02','solar','cursor']);
const BX=[...Array(7)].map(()=>({x:0,y:0,w:0,h:0,on:0,t:0,seen:false}));
const mn=new Float32Array(28);
function track(act,solid,pi,dt){
  const bw=Math.max(1,W>>2),bh=Math.max(1,H>>2);if(blurCv.width!==bw||blurCv.height!==bh){blurCv.width=bw;blurCv.height=bh;}
  bctx.clearRect(0,0,bw,bh);bctx.drawImage(cv,0,0,bw,bh);
  for(let g=0;g<7;g++){mn[g*4]=1e9;mn[g*4+1]=1e9;mn[g*4+2]=-1e9;mn[g*4+3]=-1e9;}
  for(let i=0,j=0;j<pi;i++,j+=4){const g=P[i].gr[act]||0;if(!g)continue;const x=PX[j],y=PX[j+1],o=g*4;
    if(x<mn[o])mn[o]=x;if(y<mn[o+1])mn[o+1]=y;if(x>mn[o+2])mn[o+2]=x;if(y>mn[o+3])mn[o+3]=y;}
  const live=solid>.95;
  for(let g=1;g<7;g++){const b=BX[g];let x0,y0,x1,y1,want;
    if(g===6){want=mouse.x>-1e3;const s=60*DPR;x0=mouse.x-s;y0=mouse.y-s;x1=mouse.x+s;y1=mouse.y+s;}
    else{const o=g*4;want=live&&mn[o]<1e8&&(mn[o+2]-mn[o])>4*DPR;const p=12*DPR;x0=mn[o]-p;y0=mn[o+1]-p;x1=mn[o+2]+p;y1=mn[o+3]+p;}
    if(want){const k=b.on<.01?1:Math.min(1,dt*(g===6?14:7));b.x+=(x0-b.x)*k;b.y+=(y0-b.y)*k;b.w+=(x1-x0-b.w)*k;b.h+=(y1-y0-b.h)*k;}
    b.on+=((want?1:0)-b.on)*Math.min(1,dt*6);if(want&&!b.seen){b.seen=true;b.t=0;}if(!want&&b.on<.02)b.seen=false;b.t+=dt;}
  // резкие области: clip-path на чёткий холст
  let d='',svg='';const pts=[],s=1/DPR;
  for(let g=1;g<7;g++){const b=BX[g];if(b.on<.05)continue;const x=b.x*s,y=b.y*s,w=b.w*s,h=b.h*s;
    d+=`M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z`;
    const op=b.on.toFixed(2),lab=g===6?'':`${NAMES[g]}  x ${String(Math.round(x+w/2)).padStart(4,'0')} y ${String(Math.round(y+h/2)).padStart(4,'0')}`,n=Math.min(lab.length,Math.floor(b.t*38));
    svg+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" opacity="${op}"/><text x="${x.toFixed(1)}" y="${(y-6).toFixed(1)}" opacity="${op}">${lab.slice(0,n)}</text>`;
    if(g!==6)pts.push([x+w/2,y+h/2,b.on]);}
  pts.sort((a,b)=>a[0]-b[0]);for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i];svg+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}" opacity="${(Math.min(a[2],c[2])*.6).toFixed(2)}"/>`;}
  cv.style.clipPath=d?`path("${d}")`:'inset(50%)';hudSvg.innerHTML=svg;
}
const t0=performance.now();let last=t0;let lastRaw=t0,fa=16,fc=0,thin=0;
function frameLoop(now){
  if(!onScreen){raf=0;return;}
  const dt=Math.min(.05,(now-last)/1000);last=now;const tt=(now-t0)/1000;tNow=tt;
  if(asmAt<0){raf=requestAnimationFrame(frameLoop);return;}  // пока идёт прелоадер, дом под ним не рисуем
  // слабая машина: если после сборки кадр стабильно дольше 24 мс, прореживаем точки (равномерно, чтобы не пропадали детали)
  if(asmAt>=0&&tt>asmAt+ASM+.5&&thin<1){fa=fa*.9+(now-lastRaw)*.1;if(++fc>90){if(fa>32){P=P.filter((_,i)=>i%4!==3);thin++;}fc=0;fa=16;}}lastRaw=now;
  // phase: intro, then hold the current model until a click starts the morph
  let mode,iA=cur,iB=nxt,u=0,label;
  if(RM){mode='hold';label=MODELS[cur].name;}
  else if(asmAt<0){mode='knot';label='поток';}
  else if(tt<asmAt+ASM){mode='asm';u=(tt-asmAt)/ASM;label='сборка';}
  else if(morphAt>=0){u=(tt-morphAt)/MORPH;if(u>=1){cur=nxt;morphAt=-1;mode='hold';iA=cur;label=MODELS[cur].name;}else{mode='morph';label=MODELS[cur].name+' → '+MODELS[nxt].name;}}
  else{mode='hold';label=MODELS[cur].name;}
  stageEl.textContent=label;
  const act=morphAt>=0?nxt:cur;chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===act)));if(cta&&chips[act])cta.href=`${cta.dataset.base}?m=${chips[act].dataset.m}`;
  const solid=mode==='knot'?0:mode==='asm'?u:1;
  yaw+=dt*.25*(1-solid);// дом собирается анфас, прямо в камеру; лёгкое покачивание начинается только после сборки
  const ts=asmAt<0?0:Math.max(0,tt-asmAt-ASM),sway=Math.sin(ts*.3)*.5*Math.min(1,ts/4);
  const ry=sway+dragYaw,cy=Math.cos(ry),sy=Math.sin(ry),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const nw_=W/DPR<700,scale=Math.min(W*(nw_?.1:.082),H*.125), cx=W*.5, cyy=H*(nw_?.55:.61), cam=16;
  alpha.fill(0);
  const GS=Math.round(4*DPR),gw=Math.ceil(W/GS),gh=Math.ceil(H/GS);if(!zb||zb.length!==gw*gh)zb=new Float32Array(gw*gh);zb.fill(-1e9);
  if(!PX||PX.length!==P.length*4)PX=new Float32Array(P.length*4);let pi=0;
  for(const q of P){
    q.t+=q.sp*dt*(1-solid*.9);
    const br=Math.sin(tt*1.3+q.ph)*.02;let x,y,z,hl,nv,nw;
    if(mode==='knot'||mode==='asm'){const k=q.ss?q.tg[0]:q.st,A=q.tg[0];
      const m=mode==='knot'?0:ease(clampv((u-q.delay)/(1-q.delay),0,1));
      x=k[0]+(A[0]-k[0])*m;y=k[1]+(A[1]-k[1])*m;z=k[2]+(A[2]-k[2])*m;hl=m>.8?q.kd[0]:0;nv=q.nm[0];nw=m;}
    else if(mode==='hold'){const A=q.tg[iA];x=A[0]*(1+br);y=A[1]*(1+br);z=A[2]*(1+br);hl=q.kd[iA];nv=q.nm[iA];nw=1;}
    else{const A=q.tg[iA],B=q.tg[iB],m=ease(clampv((u-q.delay*.5)/(1-q.delay*.5),0,1)),bl=Math.sin(Math.PI*m)*1.4;
      x=A[0]+(B[0]-A[0])*m+q.sw[0]*bl;y=A[1]+(B[1]-A[1])*m+q.sw[1]*bl;z=A[2]+(B[2]-A[2])*m+q.sw[2]*bl;hl=m<.5?q.kd[iA]:q.kd[iB];nv=m<.5?q.nm[iA]:q.nm[iB];nw=Math.abs(m-.5)*2;}
    // rotate
    let X=x*cy+z*sy, Z=-x*sy+z*cy; let Y=y*cp-Z*sp; Z=y*sp+Z*cp;
    const f=cam/(cam-Z), sx=cx+X*f*scale, syy=cyy-Y*f*scale;
    // cursor push
    const dx=sx-mouse.x, dy=syy-mouse.y, d2=dx*dx+dy*dy;
    const R2=4500*DPR*DPR;if(d2<R2){const g=(1-d2/R2)*1.6*DPR;q.vx+=dx/Math.sqrt(d2+1)*g;q.vy+=dy/Math.sqrt(d2+1)*g;}
    q.vx*=.72;q.vy*=.72;q.x+=q.vx;q.y+=q.vy;q.x*=.82;q.y*=.82;
    let px=sx+q.x, py=syy+q.y;
    if(mode==='asm'&&q.ss){const m=ease(clampv((u-q.delay)/(1-q.delay),0,1));px=q.ss[0]+(px-q.ss[0])*m;py=q.ss[1]+(py-q.ss[1])*m;}
    let nZ=-nv[0]*sy+nv[2]*cy;nZ=nv[1]*sp+nZ*cp;const fz=clampv((nZ+.35)/.6,0,1),vis=.4+.6*fz*fz*(3-2*fz);const a=((1-nw)+nw*vis)*(hl===1||hl===2?.3:hl&&hl!==6?1:.82);  // обводка окон и двери — приглушённая
    const sz=q.s*f, al=hl===6?a*.28:a;
    PX[pi]=px;PX[pi+1]=py;PX[pi+2]=Z;PX[pi+3]=al*(sz>1.6?-1:1);pi+=4;
    const gx=px/GS|0,gy=py/GS|0;if(gx>=0&&gy>=0&&gx<gw&&gy<gh){const c=gy*gw+gx;if(Z>zb[c])zb[c]=Z;}
  }
  const occ=solid>.6;
  // глубину расширяем на соседние ячейки: передняя стена закрывает всё, что за ней, даже в просветах между точками
  if(occ){if(!zb2||zb2.length!==zb.length)zb2=new Float32Array(zb.length);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let mx=-1e9;for(let yy=y-1;yy<=y+1;yy++){if(yy<0||yy>=gh)continue;const r=yy*gw;for(let xx=x-1;xx<=x+1;xx++){if(xx<0||xx>=gw)continue;const z=zb[r+xx];if(z>mx)mx=z;}}zb2[y*gw+x]=mx;}}
  const ZB=occ?zb2:zb;
  for(let j=0;j<pi;j+=4){const px=PX[j],py=PX[j+1],Z=PX[j+2];let al=PX[j+3];const big=al<0;if(big)al=-al;
    const gx=px/GS|0,gy=py/GS|0;if(gx<0||gy<0||gx>=gw||gy>=gh)continue;
    if(occ&&Z<ZB[gy*gw+gx]-.35)continue;
    // каждая точка — квадрат 2×2 (крупные 3×3): поверхность получается сплошнее
    const v=al*(DPR>1?170:120)|0,ix=px|0,iy=py|0,n=2+(big?1:0);  // на ретине точка = 1 css-пиксель: чётко
    for(let oy=0;oy<n;oy++){const yy=iy+oy;if(yy<0||yy>=H)continue;const row=yy*W;for(let ox=0;ox<n;ox++){const xx=ix+ox;if(xx<0||xx>=W)continue;alpha[row+xx]+=v;}}}
  for(let i=0,L=alpha.length;i<L;i++){const a=alpha[i];px32[i]=a?((a>255?255:a)<<24|BASE)>>>0:0;}
  ctx.putImageData(img,0,0);
  track(mode==='morph'?(u<.5?iA:iB):iA,solid,pi,dt);
  raf=requestAnimationFrame(frameLoop);
}
let onScreen=true,raf=requestAnimationFrame(frameLoop);
new IntersectionObserver(es=>{onScreen=es[0].isIntersecting;if(onScreen&&!raf){last=performance.now();raf=requestAnimationFrame(frameLoop);}}).observe(hero);

}

/* «Почему førm»: фото манифеста раскрывается на весь экран и гаснет, тёмный блок поднимается под ним,
   затем фото сжимается в центральную карточку ряда и переворачивается в красную «Почему førm?».
   Заголовок поднимается по словам, четыре карточки прилетают снизу. Всё привязано к скроллу. */
function setupWhy() {
  const scene = $(".why-scene"), photo = $(".say-photo");
  if (!scene) return;
  const slot = $(".why-slot", scene), cards = $$(".why-card", scene), words = $$(".why-h i", scene), row = $(".why-row", scene), head = $(".why-h", scene);
  const pimg = photo && $("img", photo);
  if (reduced || !photo || !pimg) return;
  const io = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), eo = t => 1 - Math.pow(1 - t, 3);
  const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
  const fly = document.createElement("div"); fly.className = "why-fly"; fly.setAttribute("aria-hidden", "true");
  fly.innerHTML = `<div class="in"><div class="fc"><img alt=""><i></i></div><div class="fc bk"></div></div>`;
  $("img", fly).src = pimg.currentSrc || pimg.src; $(".bk", fly).textContent = slot.textContent.trim();
  document.body.appendChild(fly);
  const inner = $(".in", fly);
  const from = [[-260, 560, -22], [-90, 640, 14], [90, 640, -14], [260, 560, 22]];
  const reset = () => {
    fly.style.display = "none"; photo.style.visibility = ""; slot.style.visibility = ""; row.style.transform = "";
    cards.forEach(c => { c.style.transform = ""; c.style.opacity = ""; }); words.forEach(w => (w.style.transform = ""));
  };
  const update = () => {
    if (!desktop()) return reset();
    const vh = innerHeight, vw = document.documentElement.clientWidth, y = scrollY;
    const pr = photo.getBoundingClientRect(), sr = scene.getBoundingClientRect();
    const S0 = pr.top + y + pr.height / 2 - vh / 2;          // фото встало по центру экрана
    const S1 = sr.top + y;                                    // тёмный блок дошёл до верха
    const P = clamp((y - S1) / Math.max(1, scene.offsetHeight - vh));
    // фото сразу уменьшается до карточки и по дороге переворачивается: путь от центра экрана до места в ряду
    const S2 = S1 + .22 * (scene.offsetHeight - vh);
    const e1 = io(clamp((y - S0) / Math.max(1, S2 - S0)));
    const f = io(clamp((e1 - .25) / .7));
    words.forEach((w, j) => { const t = eo(clamp((P - .04 - j * .05) / .16)); w.style.transform = `translateY(${((1 - t) * 110).toFixed(1)}%)`; });
    cards.forEach((c, j) => {
      const t = eo(clamp((P - .16 - j * .06) / .24)), [dx, dy, dr] = from[j];
      c.style.transform = t >= 1 ? "" : `translate(${(dx * (1 - t)).toFixed(1)}px,${(dy * (1 - t)).toFixed(1)}px) rotate(${(dr * (1 - t)).toFixed(2)}deg)`;
      c.style.opacity = t > 0 ? "1" : "0";
    });
    if (e1 <= 0) { fly.style.display = "none"; photo.style.visibility = ""; slot.style.visibility = "hidden"; return; }
    photo.style.visibility = "hidden";
    const A = { x: pr.left, y: (vh - pr.height) / 2, w: pr.width, h: pr.height }, V = { x: 0, y: 0, w: vw, h: vh };
    const b = slot.getBoundingClientRect(), B = { x: b.left, y: b.top, w: b.width, h: b.height };
    let R, dim, c, r;
    R = mix(A, B, e1); dim = 0; c = 40; r = lerp(12, 4, e1);
    const done = e1 >= 1;
    slot.style.visibility = done ? "" : "hidden";
    if (done) { fly.style.display = "none"; return; }
    fly.style.cssText = `display:block;width:${R.w.toFixed(1)}px;height:${R.h.toFixed(1)}px;transform:translate3d(${R.x.toFixed(1)}px,${R.y.toFixed(1)}px,0);--dim:${dim.toFixed(3)};--c:${c.toFixed(1)}px;--r:${r.toFixed(1)}px`;
    inner.style.transform = `rotateZ(${(-10 * Math.sin(Math.PI * e1)).toFixed(2)}deg) rotateY(${(180 * f).toFixed(1)}deg)`;
  };
  addScroll(update);
  addEventListener("resize", update);
  addEventListener("load", update);
  // картинки и шрифты догружаются и двигают блоки: пересчитываем, иначе фото может зависнуть поверх обложки
  if (window.ResizeObserver) new ResizeObserver(() => update()).observe(document.body);
}

/* концепт: полосы с принципами поднимаются снизу вверх через знак førm,
   и каждая полоса приносит свой материал — граница полосы режет знак ровно по линии */
function setupConcept() {
  const scene = $(".concept-scene");
  if (!scene) return;
  const pin = $(".concept-pin", scene), text = $(".concept-text", scene), base = $(".cs-base", scene), rows = $$(".cs-row", scene);
  const cards = rows.map(r => $(".pc", r));
  // на компьютере карточки живут в отдельном слое поверх заголовка и полос; на телефоне — внутри своих полос
  const layer = document.createElement("div"); layer.className = "cs-cards"; pin.appendChild(layer);
  const desk = matchMedia("(min-width: 821px)");
  let geo = null, target = 0, cur = null, raf2 = 0;
  const layout = () => {
    if (!desktop() || !desk.matches) {
      geo = null; scene.dataset.bottom = 0;
      cards.forEach((c, i) => { if (c.parentNode !== rows[i]) rows[i].appendChild(c); c.style.cssText = ""; });
      return;
    }
    cards.forEach(c => { if (c.parentNode !== layer) layer.appendChild(c); });
    const W = pin.clientWidth, H = pin.clientHeight, tb = text.offsetTop + text.offsetHeight;
    const L = Math.round(Math.min(W * .3, (H - tb) * .72));       // размер знака
    const gap = Math.max(24, ((H - tb) - L) / 4);                   // заголовок вдвое ближе к знаку
    const x0 = (W - L) / 2, y0 = tb + gap, cy = y0 + L / 2;
    const RH = L + 140;                                              // полоса выше знака
    geo = { W, H, L, x0, y0, cy, RH };
    base.style.cssText = `left:${x0}px;top:${y0}px;width:${L}px;height:${L}px`;
    rows.forEach((r, i) => {
      r.style.height = RH + "px";
      const lg = $(".cs-logo", r);
      lg.style.cssText = `left:${x0}px;width:${L}px;height:${L}px`;
      // карточки заезжают на знак примерно на треть, по очереди слева и справа и на разной высоте
      const card = cards[i], cw = Math.min((W - 24) / 4, L * .95), over = L * .3;
      const lt = (RH - L) / 2;                                       // верх знака внутри полосы в конце движения
      card.style.width = cw + "px";
      card.dataset.y = Math.min(RH - 182, lt + L * (i % 2 ? .22 : .56));
      card.style.top = "0px";
      card.style.left = (i % 2 ? x0 + L - over : x0 - cw + over) + "px";
    });
    scene.dataset.bottom = Math.max(0, H - (y0 + L));
  };
  const render = p => {
    if (!geo) return;
    const { H, y0, cy, RH } = geo, n = rows.length;
    // старт: первая полоса под нижним краем; финиш: последняя полоса ровно на знаке
    const end = cy - RH / 2 - H - (n - 1) * RH, ty = end * p;
    rows.forEach((r, i) => {
      const top = H + i * RH + ty;
      r.style.transform = `translate3d(0,${top.toFixed(1)}px,0)`;
      $(".cs-logo", r).style.transform = `translate3d(0,${(y0 - top).toFixed(1)}px,0)`;
      cards[i].style.transform = `translate3d(0,${(top + +cards[i].dataset.y).toFixed(1)}px,0)`;
    });
  };
  const tick = () => {
    raf2 = 0;
    if (cur === null || reduced) cur = target;
    cur += (target - cur) * 0.12;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    render(cur);
    if (cur !== target) raf2 = requestAnimationFrame(tick);
  };
  const onScroll = () => {
    const r = scene.getBoundingClientRect();
    target = clamp(-r.top / (scene.offsetHeight - innerHeight));
    if (!raf2) raf2 = requestAnimationFrame(tick);
  };
  const ro = new ResizeObserver(() => { layout(); cur = null; onScroll(); });
  ro.observe(pin);
  layout();
  addScroll(onScroll);
}

/* модели листаются скроллом: секция закреплена, каждая треть прокрутки — своя модель */
function setupModelsScroll() {
  const scene = $(".models-scene");
  if (!scene) return;
  const update = () => {
    if (!desktop()) return;
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - innerHeight;
    const p = clamp(-rect.top / total);
    $("#ticks").style.transform = `rotate(${(p * 150).toFixed(2)}deg)`;
    const idx = Math.min(ORDER.length - 1, Math.floor(p * ORDER.length));
    if (ORDER[idx] !== current) pick(ORDER[idx], true);
  };
  addScroll(update);
}
function scrollToModel(id) {
  const scene = $(".models-scene");
  if (!scene || !desktop()) { pick(id); scene && (window.lenis ? lenis.scrollTo(scene) : scene.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })); return; }
  const total = scene.offsetHeight - innerHeight;
  const idx = ORDER.indexOf(id);
  { const y = scene.offsetTop + total * (idx + 0.5) / ORDER.length; window.lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" }); }
}

/* ---------- буквы вспыхивают в случайном порядке (как на myrefactory.com) ---------- */
function split(el) {
  if (el.classList.contains("is-split")) return;
  const chars = [];
  const walk = node => {
    [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "w";
          [...part].forEach(c => { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; w.appendChild(s); chars.push(s); });
          frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
  };
  walk(el);
  const order = chars.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
  chars.forEach((c, i) => c.style.setProperty("--i", order[i]));
  // текст проявляется быстро: заголовок за ~0,25 с, абзац за ~0,16 с
  const h = el.dataset.split === "h";
  el.style.setProperty("--step", Math.min(h ? 5 : 2, (h ? 240 : 160) / Math.max(1, chars.length)).toFixed(2) + "ms");
  el.setAttribute("aria-label", el.textContent);
  el.classList.add("is-split");
}
function reveal(root) { $$("[data-split]", root).forEach(el => el.classList.add("is-in")); }
function hide(root) { $$("[data-split]", root).forEach(el => el.classList.remove("is-in")); }
function setupSplit() {
  if (reduced) return;
  const els = $$("[data-split]");
  els.forEach(split);
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-in")); return; }
  const io = new IntersectionObserver(es => es.forEach(en => {
    const el = en.target;
    if (el.closest(".why-stage")) return; // тексты «почему» проявляются при смене карточки
    // запускается, как только текст показался снизу, и сбрасывается, только когда он целиком ушёл вниз —
    // так анимация не обрывается на середине, если остановить скролл у края экрана
    if (en.isIntersecting) el.classList.add("is-in");
    else if (en.boundingClientRect.top >= en.rootBounds.bottom) el.classList.remove("is-in");
  }), { rootMargin: "0px 0px 0px 0px" });
  els.forEach(el => io.observe(el));
}
function replay(el) { if (!el || reduced) return; el.classList.remove("is-split", "is-in"); split(el); void el.offsetWidth; el.classList.add("is-in"); }

let scrollFns = [];
function addScroll(fn) {
  scrollFns.push(fn);
  if (scrollFns.length === 1) {
    let raf = 0;
    const run = () => { raf = 0; scrollFns.forEach(f => f()); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    addEventListener("resize", run);
  }
  fn();
}

/* смена модели в круге */
let current = "22", angle = 0;
function pick(id, fromScroll) {
  if (id === current) return;
  const m = MODELS[id]; if (!m) return;
  const dir = ORDER.indexOf(id) > ORDER.indexOf(current) ? 1 : -1;
  current = id;
  $$("[data-pick]").forEach(b => b.setAttribute("aria-current", String(b.dataset.pick === id)));
  if (!fromScroll || !desktop()) { angle += dir * 36; $("#ticks").style.transform = `rotate(${angle}deg)`; }

  const box = $("#m-img");
  $$("img", box).forEach(old => {
    old.classList.add("out");
    old.style.transform = `translateX(${-dir * 14}%) scale(.86)`;
    setTimeout(() => old.remove(), 900);
  });
  {
    const img = new Image();
    img.src = m.img; img.alt = L("Модуль ", "Module ") + m.name; img.className = "in";
    img.style.transform = `translateX(${dir * 14}%) scale(.86)`;
    box.appendChild(img);
    requestAnimationFrame(() => requestAnimationFrame(() => { img.classList.remove("in"); img.style.transform = ""; }));
  }

  const info = $("#m-info"), more = $("#m-more");
  info.classList.add("swap");
  setTimeout(() => {
    $("#m-ctr").textContent = `[ 0${ORDER.indexOf(id) + 1}/0${ORDER.length} ]`;
    $("#m-name").textContent = m.name;
    $("#m-desc").textContent = m.desc;
    $("#m-chips").innerHTML = `<span class="chip">${m.area}</span><span class="chip">${m.price}</span>`;
    more.setAttribute("href", `${MODEL_PAGE}?m=${id}`);
    info.classList.remove("swap");
    $("#m-name").dataset.split = "h"; $("#m-desc").dataset.split = "p";
    replay($("#m-name")); replay($("#m-desc"));
  }, 320);
}

function hot(i, btn) {
  const s = SENSORS[i];
  $$("[data-hot]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  const c = $("#callout"); c.style.left = s.x + "%"; c.style.top = s.y + "%";
  $("#callout-t").textContent = s.t;
}

function setupReveal() {
  if (!("IntersectionObserver" in window) || reduced) return;
  const els = $$(".rv").filter(el => el.getBoundingClientRect().top > innerHeight);
  els.forEach(el => el.classList.add("pre"));
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  els.forEach(el => io.observe(el));
}

/* ---------- страница модели ---------- */
function initModel() {
  let id = new URLSearchParams(location.search).get("m") || "22";
  if (!MODELS[id]) id = "22";
  const m = MODELS[id];
  const ids = ORDER;
  const next = ids[(ids.indexOf(id) + 1) % ids.length];
  const total = m.dims.h.reduce((a, b) => a + b[1], 0);
  document.title = `${m.name} — førm`;
  $("#mp").innerHTML = `
    <div class="mp-left">
      <h1>${m.name.replace("førm", "FØRM")}</h1>
      <div class="pair" style="margin-top:20px">
        <p class="mono" style="margin:0;line-height:1.25">${m.desc}</p>
        <div class="kv"><div class="k">${L("Цена", "Price")}</div><div class="v">${m.price}</div></div>
      </div>
      <h2>${L("Характеристики", "Specifications")}</h2>
      <div class="pair">
        <div style="display:grid;gap:32px">
          <div class="kv"><div class="k">${L("Размер модуля", "Module size")}</div><div class="v">${m.size}</div></div>
          <div class="kv"><div class="k">${L("Общая площадь", "Total area")}</div><div class="v">${m.areaFull}</div></div>
        </div>
        <div class="kv"><div class="k">${L("Количество комнат", "Rooms")}</div><ul>${m.rooms.map(r => `<li>${r}</li>`).join("")}</ul></div>
      </div>
      <h2>${L("Планировка", "Floor plan")}</h2>
      <div class="plan-wrap">
        <img src="${m.plan}" alt="${L("Планировка", "Floor plan of")} ${m.name}">
        <div class="dim-v">${m.dims.h.map(([t, f]) => `<span style="--f:${f / total}">${t}</span>`).join("")}</div>
        <div class="dim-h">${m.dims.w}</div>
      </div>
      <div class="rooms">${m.zones.map(z => `<div class="room rv"><div class="h"><svg viewBox="0 0 40 40"><use href="#r-${z}"/></svg>${ZONES[z][0]}</div><p>${ZONES[z][1]}</p></div>`).join("")}</div>
    </div>
    <div class="mp-right">
      <div class="stage cut">
        <img src="${m.img}" alt="${L("Модуль", "Module")} ${m.name}">
        <span class="swatch-name" id="sw-name">Titanium Silver</span>
        <div class="swatches" role="group" aria-label="${L("Цвет корпуса", "Body colour")}">
          <button style="background:#aaa49a" aria-pressed="true" data-sw="Titanium Silver" aria-label="Titanium Silver"></button>
          <button style="background:#141414" aria-pressed="false" data-sw="Obsidian Black" aria-label="Obsidian Black"></button>
          <button style="background:#fff;border:1px solid #282626" aria-pressed="false" data-sw="Glacier White" aria-label="Glacier White"></button>
        </div>
      </div>
      <a class="btn" href="${MODEL_PAGE}?m=${next}"><span class="t">${L("Следующая модель", "Next model")}</span><span class="i"><svg width="16" height="16"><use href="#i-plus"/></svg></span></a>
    </div>`;
  setupReveal();
}

/* ---------- кнопки: текст перебирается символами при наведении (как в FLYDO) ---------- */
const GLYPHS = L("АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ", "ABCDEFGHIJKLMNOPQRSTUVWXYZ") + "0123456789#/%+=<>[]";
function scramble(el, dur = 380) {
  if (reduced || !el) return;
  const orig = el.dataset.orig || (el.dataset.orig = el.textContent);
  if (el._scr) cancelAnimationFrame(el._scr);
  const t0 = performance.now();
  const step = now => {
    const k = clamp((now - t0) / dur);
    const keep = Math.floor(k * orig.length);
    el.textContent = [...orig].map((c, i) => (i < keep || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (k < 1) el._scr = requestAnimationFrame(step); else { el.textContent = orig; el._scr = 0; }
  };
  el._scr = requestAnimationFrame(step);
}
function setupScramble() {
  const SEL = ".btn, .menu-btn, .nav-list a, .back, .m-list button, .foot-meta a";
  document.addEventListener("mouseover", e => {
    const host = e.target.closest(SEL);
    if (!host || (e.relatedTarget && host.contains(e.relatedTarget))) return;
    let t = host.matches(".btn") ? $(".t", host) : host.matches(".menu-btn") ? $("span", host) : host;
    if (host.matches(".nav-list a, .m-list button")) t = host.firstChild && host.firstChild.nodeType === 3 ? wrapFirst(host) : host.firstElementChild;
    scramble(t);
  });
}
function wrapFirst(btn) {
  const n = btn.firstChild; if (!n || n.nodeType !== 3) return null;
  const s = document.createElement("span"); s.className = "nt"; s.textContent = n.textContent; n.replaceWith(s); return s;
}

setupScramble();
/* переключатель языка: на странице модели ведёт на ту же модель */
if (document.body.dataset.page === "model") $$(".lang a").forEach(a => { a.href = (a.lang === "en" ? "model.html" : "model-ru.html") + location.search; });


if (document.body.dataset.page === "model") initModel(); else initHome();

/* «Как это происходит»: закреплённая тёмная панель, линейный рисунок модуля проходит четыре шага */
function setupSteps() {
  if (!document.getElementById("hw")) return;

const svg = document.getElementById("hw-svg");
const steps = [...document.querySelectorAll(".hw-step")];
const bars = [...document.querySelectorAll(".hw-bars b")];
const chip = document.getElementById("hw-chip"), c1 = document.getElementById("hw-c1"), c2 = document.getElementById("hw-c2");
const scene = document.getElementById("hw");
const BG = "#0b0c0d", HI = "#e9e7e2", MID = "#8a8780", LO = "#46443f", FAINT = "#26272a";
const MODELS = [
  { n: "førm 01", a: L("22,7 м²", "22.7 m²"), L: 6.5, W: 3.5 },
  { n: "førm 02", a: L("35 м²", "35 m²"), L: 6.5, W: 3.5, porch: 1 },
  { n: "førm 03", a: L("36 м²", "36 m²"), L: 10, W: 3.5 },
  { n: "førm 04", a: L("55 м²", "55 m²"), L: 10, W: 3.5, porch: 1 }
];
const H = 3;
const hcl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const hlerp = (a, b, t) => a + (b - a) * t;
const hseg = (p, a, b) => hcl((p - a) / (b - a));
const f1 = v => v.toFixed(1);

let W = 0, Ht = 0, k = 30, ox = 0, oy = 0;
const C = Math.cos(Math.PI / 6);
const P = (x, y, z) => [ox + (x - y) * C * k, oy + (x + y) * .5 * k - z * k];

// многоугольник с мягко скруглёнными углами (радиус в пикселях)
function rpath(pts, r) {
  const n = pts.length, cut = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ra = Math.min(r, da / 2), rb = Math.min(r, db / 2);
    cut.push([[p[0] + (a[0] - p[0]) * ra / (da || 1), p[1] + (a[1] - p[1]) * ra / (da || 1)], p, [p[0] + (b[0] - p[0]) * rb / (db || 1), p[1] + (b[1] - p[1]) * rb / (db || 1)]]);
  }
  let d = `M${f1(cut[0][2][0])} ${f1(cut[0][2][1])}`;
  for (let i = 1; i <= n; i++) { const c = cut[i % n]; d += `L${f1(c[0][0])} ${f1(c[0][1])}Q${f1(c[1][0])} ${f1(c[1][1])} ${f1(c[2][0])} ${f1(c[2][1])}`; }
  return d + "Z";
}
// фигура: заливка фоном, тонкий контур, прорисовка от 0 до 1
function shape(pts, o = {}) {
  const r = o.r ?? Math.max(2, k * .16), f = o.draw ?? 1, d = rpath(pts, r);
  let s = "";
  if (o.fill !== "none") s += `<path d="${d}" fill="${o.fill || BG}" opacity="${o.fillOp ?? 1}"/>`;
  if (f > 0) s += `<path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - f).toFixed(3)}" fill="none" stroke="${o.stroke || HI}" stroke-width="${o.sw || 1}" stroke-linejoin="round" opacity="${o.op ?? 1}"/>`;
  return s;
}
const line = (a, b, stroke = LO, sw = 1, dash = "", op = 1) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linecap="round" opacity="${op}"/>`;
// прямоугольник в плоскости грани
const quad = (F, u0, v0, u1, v1) => [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)];

// коробка: три видимые грани, все углы скруглены одинаково
function box(x0, y0, z0, L, Wd, h, o = {}) {
  const p = (x, y, z) => P(x0 + x, y0 + y, z0 + z);
  const d = o.draw ?? 1, st = o.stroke || HI, sw = o.sw || 1.1, r = o.r;
  return shape([p(0, Wd, 0), p(L, Wd, 0), p(L, Wd, h), p(0, Wd, h)], { draw: d, stroke: st, sw, r }) +
         shape([p(L, 0, 0), p(L, Wd, 0), p(L, Wd, h), p(L, 0, h)], { draw: d, stroke: st, sw, r }) +
         shape([p(0, 0, h), p(L, 0, h), p(L, Wd, h), p(0, Wd, h)], { draw: d, stroke: st, sw, r });
}
// дом førm по новым эскизам: скруглённый корпус-«труба», сплошная сетка солнечных панелей на крыше.
// Короткий модуль: дверь слева, большое окно справа. Длинный: окна по краям, дверь по центру.
// porch: фасад утоплен внутрь корпуса, края корпуса выступают рамкой (модели 02 и 04).
let clipN = 0;
function house(x0, y0, z0, L, Wd, o = {}) {
  const b = o.build ?? 1, det = o.detail ?? 1, sol = o.solar ?? 1, g = o.glow ?? 0, porch = o.porch ?? 0, long = hcl((L - 7) / 2.5);
  let s = "";
  if (o.shadow) { const c = P(x0 + L / 2, y0 + (Wd + porch) / 2, 0); s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] + 6)}" rx="${f1((L + Wd) * C * k * .5)}" ry="${f1((L + Wd) * .25 * k * .5)}" fill="#000" opacity="${.35 * o.shadow}"/>`; }
  // ниша добавляется к дому: корпус продлевается вперёд на dp, стена с окнами остаётся на прежнем месте
  const dp = porch * 1, Wo = Wd + dp;
  s += box(x0, y0, z0, L, Wo, H, { draw: b, sw: 1.2, r: k * .5 });
  if (det <= 0) return s;
  const F = (u, v) => P(x0 + u, y0 + Wo, z0 + v);                       // передний край корпуса
  const Fi = (u, v) => P(x0 + u, y0 + Wd, z0 + v);                      // стена с окнами и дверью
  const E = (u, v) => P(x0 + L, y0 + u, z0 + v), T = (u, v) => P(x0 + u, y0 + v, z0 + H);
  let face = "";
  if (porch > .02) {
    // проём в корпусе и глубина: видимые рёбра от проёма к утопленной стене
    const rim = .28, op = quad(F, rim, rim, L - rim, H - rim), id = `hwc${clipN++}`;
    s += `<defs><clipPath id="${id}"><path d="${rpath(op, k * .38)}"/></clipPath></defs>`;
    s += shape(op, { fill: "#101113", stroke: HI, sw: 1, r: k * .38, draw: det, op: porch });
    face += shape(quad(Fi, rim, rim, L - rim, H - rim), { fill: "none", stroke: LO, sw: .9, r: k * .3, draw: det, op: porch });
    [[rim, H - rim], [L - rim, H - rim], [rim, rim]].forEach(([u, v]) => face += line(F(u, v), Fi(u, v), LO, .9, "", det * porch));
    s += `<g clip-path="url(#${id})">`;
  }
  // дверь с круглым замком
  const dc = hlerp(1.35, L / 2, long), d0 = dc - .45, d1 = dc + .45;
  face += shape(quad(Fi, d0, .4, d1, H - .5), { fill: "none", stroke: HI, sw: .9, r: k * .18, draw: det });
  const cc = Fi(dc, H * .55), rr = .2 * k;
  face += `<ellipse cx="${f1(cc[0])}" cy="${f1(cc[1])}" rx="${f1(rr * .9)}" ry="${f1(rr)}" transform="rotate(-30 ${f1(cc[0])} ${f1(cc[1])})" fill="${HI}" opacity="${det * .85}"/>`;
  // окна: тёмное стекло, вечером тёплый свет
  const wins = long > .5 ? [[.75, d0 - .55], [d1 + .55, L - .75]] : [[d1 + .55, L - .7]];
  wins.forEach(([a, c]) => {
    const w = quad(Fi, a, .55, c, H - .6);
    face += `<path d="${rpath(w, k * .2)}" fill="${g > 0 ? "url(#warm)" : "#1e1f22"}" opacity="${g > 0 ? .35 + .65 * g : det}"/>`;
    face += shape(w, { fill: "none", stroke: HI, sw: 1, r: k * .2, draw: det });
  });
  s += face + (porch > .02 ? "</g>" : "");
  // торец: вентиляционная решётка
  for (let u = .7; u < Wd - .6; u += .22) s += line(E(u, .9), E(u, H - .9), LO, .8, "", det);
  const Wr = Wo;
  // крыша: сплошная сетка панелей
  if (sol > 0) {
    const m0 = .3, nx = Math.max(6, Math.round((L - 2 * m0) / .42)), ny = Math.max(4, Math.round((Wr - 2 * m0) / .42));
    const aw = (L - 2 * m0) / nx, ah = (Wr - 2 * m0) / ny, shown = sol * (nx + ny);
    s += shape(quad(T, m0, m0, L - m0, Wr - m0), { fill: "#141517", stroke: MID, sw: .8, r: k * .2, op: hcl(sol * 3) });
    for (let i = 1; i < nx; i++) { const f = hcl(shown - i); if (f > 0) s += line(T(m0 + i * aw, m0), T(m0 + i * aw, Wr - m0), LO, .7, "", f); }
    for (let j = 1; j < ny; j++) { const f = hcl(shown - nx - j); if (f > 0) s += line(T(m0, m0 + j * ah), T(L - m0, m0 + j * ah), LO, .7, "", f); }
  }
  return s;
}
function veranda(x0, y0, L, D, op) {
  let s = `<g opacity="${op}">` + box(x0, y0, 0, L, D, .25, { stroke: MID, sw: .9, r: k * .15 });
  for (let u = .5; u < L; u += .5) s += line(P(x0 + u, y0, .25), P(x0 + u, y0 + D, .25), FAINT, .8);
  return s + "</g>";
}
// пол из точек, как на чертеже
function dots(x0, x1, y0, y1, step, op) {
  let s = "";
  for (let x = x0; x <= x1 + 1e-6; x += step) for (let y = y0; y <= y1 + 1e-6; y += step) { const q = P(x, y, 0); s += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r=".9" fill="${LO}"/>`; }
  return `<g opacity="${op}">${s}</g>`;
}
function truck(x0, y0, L, Wd, op, part) {
  let s = "";
  const wheel = x => { const c = P(x0 + x, y0 + Wd + .05, .4); return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(.36 * k)}" ry="${f1(.42 * k)}" transform="rotate(-30 ${f1(c[0])} ${f1(c[1])})" fill="${BG}" stroke="${HI}" stroke-width="1"/>`; };
  if (part === "bed") { s += box(x0 - .4, y0 - .1, .5, L + .8, Wd + .2, .4, { stroke: MID, sw: 1, r: k * .12 }); [.7, 1.8, L - 1.6, L - .5].forEach(x => s += wheel(x)); }
  else {
    s += box(x0 + L + .6, y0, .45, 2.2, Wd, 2.2, { sw: 1.1, r: k * .3 });
    const F = (u, v) => P(x0 + L + .6 + u, y0 + Wd, .45 + v);
    s += shape(quad(F, 1.1, 1.1, 1.9, 1.9), { fill: "none", stroke: MID, sw: .9, r: 3 });
    [L + 1.2, L + 2.3].forEach(x => s += wheel(x));
  }
  return `<g opacity="${op}">${s}</g>`;
}
function road(op, shift) {
  let s = line(P(-50, 7, 0), P(50, 7, 0), MID, 1) + line(P(-50, -1.6, 0), P(50, -1.6, 0), MID, 1);
  for (let x = -50; x < 50; x += 3) { const a = x - (shift % 3); s += line(P(a, 2.7, 0), P(a + 1.4, 2.7, 0), LO, 1.2); }
  return `<g opacity="${op}">${s}</g>`;
}
function pads(L, Wd, op) {
  let s = "";
  [[.6, .5], [L - 1.2, .5], [.6, Wd - 1.1], [L - 1.2, Wd - 1.1]].forEach(([x, y]) => s += box(x, y, 0, .6, .6, .3, { stroke: MID, sw: .9, r: 3 }));
  return `<g opacity="${op}">${s}</g>`;
}
function guides(L, Wd, z, op) {
  // пунктирные направляющие от опор к модулю, как на схеме
  let s = "";
  [[.9, .8], [L - .9, .8], [L - .9, Wd - .8]].forEach(([x, y]) => s += line(P(x, y, .3), P(x, y, z), MID, .8, "2 4", op));
  return s;
}

function frame(p) {
  const r = svg.getBoundingClientRect(); W = r.width; Ht = r.height;
  const st = Math.min(3, Math.floor(p)), t = p - st;
  steps.forEach((el, i) => el.classList.toggle("on", i === st));
  bars.forEach((b, i) => b.style.transform = `scaleX(${hcl(p - i)})`);
  const base = Math.min(W, Ht * 1.4);
  let s = `<defs><linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8" stop-opacity=".9"/><stop offset="1" stop-color="#d9773a" stop-opacity=".75"/></linearGradient></defs>`;
  let L = 6.5, Wd = 3.5;
  const centre = (zoom, dy = 0) => { k = base / zoom; ox = W * .5 - (L - Wd) * C * k * .5; oy = Ht * (.5 + dy) - (L + Wd) * .25 * k + 1.6 * k; };
  chip.style.opacity = st === 0 ? 1 : 0;

  if (st === 0) {
    const f = t * 3.999, i = Math.floor(f), m = MODELS[i], n = MODELS[Math.min(3, i + 1)];
    const tt = hease(hcl((f - i - .55) / .45));
    L = hlerp(m.L, n.L, tt); Wd = hlerp(m.W, n.W, tt); const porch = hlerp(m.porch || 0, n.porch || 0, tt);
    const cur = tt > .5 ? n : m; c1.textContent = cur.n; c2.textContent = cur.a;
    centre(24);
    s += dots(-2, 12, -2, 9, 1, 1);
    s += house(0, 0, 0, L, Wd, { shadow: 1, porch });
  } else if (st === 1) {
    centre(21);
    s += dots(-3, 10, -3, 7, 1, 1);
    const gx = hlerp(-1, L + 1, hease(hseg(t, .05, .9)));
    s += line(P(gx, -2.5, 0), P(gx, -2.5, H + 1.8), MID, 1);
    s += house(0, 0, 0, L, Wd, { build: hease(hseg(t, 0, .45)), detail: hease(hseg(t, .45, .72)), solar: hseg(t, .72, .98), shadow: hseg(t, .3, .6) });
    s += line(P(gx, Wd + 1.5, 0), P(gx, Wd + 1.5, H + 1.8), MID, 1) + line(P(gx, -2.5, H + 1.8), P(gx, Wd + 1.5, H + 1.8), MID, 1);
    const hy = hlerp(.3, Wd - .3, (Math.sin(t * 16) + 1) / 2);
    s += box(gx - .25, hy - .25, H + 1.6, .5, .5, .25, { stroke: HI, sw: 1, r: 2 });
    s += line(P(gx, hy, H + 1.6), P(gx, hy, H + .2), HI, 1, "2 3");
  } else if (st === 2) {
    centre(hlerp(21, 30, hease(hseg(t, 0, .4))), .03);
    const go = hease(hseg(t, .1, 1)), tx = hlerp(-1.5, 1.5, go), op = hseg(t, .05, .3);
    s += dots(-3, 10, -3, 7, 1, 1 - hseg(t, 0, .25));
    s += road(hseg(t, .05, .35), go * 18);
    s += truck(tx, 0, L, Wd, op, "bed");
    s += house(tx, 0, .9 * op, L, Wd, {});
    s += truck(tx, 0, L, Wd, op, "cab");
  } else {
    centre(hlerp(30, 22, hease(hseg(t, 0, .5))), .04);
    s += dots(-3, 10, -3, 7, 1, hseg(t, 0, .4));
    s += pads(L, Wd, hseg(t, .05, .3));
    const drop = hlerp(3.2, .3, hease(hseg(t, .1, .6)));
    s += guides(L, Wd, drop, 1 - hseg(t, .55, .65));
    s += house(0, 0, drop, L, Wd, { glow: hease(hseg(t, .65, .95)), shadow: hlerp(.3, 1, hseg(t, .1, .6)) });
  }
  svg.innerHTML = s;
}

let raf = 0;
function update() {
  raf = 0;
  const r = scene.getBoundingClientRect();
  frame(reduced ? 3.999 : hcl(-r.top / (r.height - innerHeight), 0, .9999) * 4);
}
addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
const ro = new ResizeObserver(update); ro.observe(svg);
update();

}
if (document.body.dataset.page !== "model") setupSteps();

/* ---------- расстояния между блоками ----------
   Закреплённые сцены держат контент по центру экрана, поэтому пустота внутри них
   добавлялась к отступу. Здесь считаем, где реально начинается и кончается видимый
   контент каждого блока, и подбираем margin-top так, чтобы между ними было ровно 150 px. */
const GAP = 150;
function inkBox(el) {
  // где внутри строки начинаются буквы и где их базовая линия
  const cs = getComputedStyle(el), c = document.createElement("canvas").getContext("2d");
  c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = c.measureText(el.textContent.trim() || "H"), fs = parseFloat(cs.fontSize);
  const lh = cs.lineHeight === "normal" ? fs * 1.2 : parseFloat(cs.lineHeight);
  const asc = m.fontBoundingBoxAscent ?? fs * .9, desc = m.fontBoundingBoxDescent ?? fs * .25;
  const base = (lh - (asc + desc)) / 2 + asc;
  return { top: base - (m.actualBoundingBoxAscent ?? fs * .72), base };
}
function fixGaps() {
  const main = $("main.wrap"); if (!main) return;
  const secs = [...main.children].filter(el => el.tagName === "SECTION" && el.id !== "hw");
  const foot = $(".foot");
  const all = [...secs, foot].filter(Boolean);
  all.forEach(s => (s.style.marginTop = ""));
  if (!desktop()) { window.__whyStart = 0; return; }
  const H = innerHeight;
  const inset = s => {
    let top = 0, bottom = 0;
    if (s.classList.contains("why-scene")) {
      const pin = $(".why-pin", s), row = $(".why-row", s);
      top = 0; bottom = pin.clientHeight - (row.offsetTop + row.offsetHeight); // до следующего блока считаем от низа карточек
    } else if (s.classList.contains("concept-scene")) {
      const text = $(".concept-text", s), p = $("p", text);
      top = text.offsetTop + inkBox(p).top;
      bottom = +s.dataset.bottom || 0;
    } else if (s.classList.contains("models-scene")) {
      const pin = $(".models-pin", s), m = $(".models", s);
      top = m.offsetTop; bottom = pin.clientHeight - (m.offsetTop + m.offsetHeight);
    } else if (s.classList.contains("who-scene")) {
      const h = $(".who-head p", s), pin = $(".who-pin", s), pn = $(".who-grid", s); top = $(".who-head", s).offsetTop + inkBox(h).top; bottom = pin.clientHeight - (pn.offsetTop + pn.offsetHeight);
    } else if (s.classList.contains("hw-intro") || s.classList.contains("say") || s.classList.contains("future") || s.classList.contains("life")) {
      const p = $("p", s); top = p ? inkBox(p).top : 0;
    }
    return { top, bottom };
  };
  let prevBottom = 0; // у обложки снизу пусто не бывает
  const order = [...secs, $("#hw"), foot].filter(Boolean);
  order.forEach(s => {
    const ins = inset(s);
    if (s.id === "hw") { prevBottom = 0; return; } // панель «как это происходит» идёт вплотную к своему заголовку
    s.style.marginTop = (GAP - prevBottom - ins.top).toFixed(1) + "px";
    prevBottom = ins.bottom;
  });
}
if (document.body.dataset.page !== "model") {
  fixGaps();
  addEventListener("resize", fixGaps);
  document.fonts && document.fonts.ready.then(() => { fixGaps(); scrollFns.forEach(f => f()); });
}

/* обложка: курсор оставляет пиксельный след — под ним фото распадается на крупные квадраты, след дрожит и тает */
function setupPixelTrail() {
  const hero = $(".hero"), img = $(".hero > img.cover");
  if (!hero || !img || !matchMedia("(hover: hover) and (pointer: fine)").matches || reduced) return;
  const cv = document.createElement("canvas");
  cv.className = "px-trail"; cv.setAttribute("aria-hidden", "true");
  img.after(cv);
  const ctx = cv.getContext("2d");
  const CELL = 14;                      // размер «пикселя» на экране
  let W = 0, H = 0, cols = 0, rows = 0, dpr = 1, heat = null, thr = null, colr = null, ready = false;
  let mx = -1e4, my = -1e4, px = -1e4, py = -1e4, raf = 0, alive = false;

  // цвета ячеек: фото, уменьшенное до сетки (средний цвет каждого квадрата)
  function sample() {
    if (!img.complete || !img.naturalWidth) return;
    const s = document.createElement("canvas"); s.width = cols; s.height = rows;
    const c = s.getContext("2d", { willReadFrequently: true });
    const iw = img.naturalWidth, ih = img.naturalHeight, k = Math.max(W / iw, H / ih);
    const dw = iw * k, dh = ih * k, dx = (W - dw) / 2, dy = (H - dh) / 2;
    c.imageSmoothingQuality = "high";
    c.drawImage(img, dx / CELL, dy / CELL, dw / CELL, dh / CELL);
    let d; try { d = c.getImageData(0, 0, cols, rows).data; } catch (e) { ready = true; return; }
    colr = new Array(cols * rows);
    const q = v => Math.max(0, Math.min(255, Math.round(v)));
    for (let i = 0; i < cols * rows; i++) {
      let r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      const l = (r + g + b) / 3;                            // чуть больше насыщенности
      r = l + (r - l) * 1.05; g = l + (g - l) * 1.05; b = l + (b - l) * 1.05;
      colr[i] = [q(r), q(g), q(b)];
    }
    ready = true;
  }
  function resize() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
    heat = new Float32Array(cols * rows);
    thr = new Float32Array(cols * rows).map(() => .08 + Math.random() * .55); // у каждой ячейки свой порог — рваный край
    sample();
  }
  function stamp(x, y, power) {
    const R = 7, cx = x / CELL, cy = y / CELL;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(rows - 1, Math.ceil(cy + R)); j++)
      for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(cols - 1, Math.ceil(cx + R)); i++) {
        const d = Math.hypot(i + .5 - cx, j + .5 - cy) / R;
        if (d < 1) { const n = j * cols + i; heat[n] = Math.min(1.4, heat[n] + power * (1 - d * d) * (.6 + Math.random() * .6)); }
      }
  }
  function frame() {
    raf = 0;
    if (!ready) sample();
    // мазок по линии от прошлой позиции курсора к новой
    if (mx > -1e3) {
      const dist = Math.hypot(mx - px, my - py), steps = Math.max(1, Math.ceil(dist / (CELL * .8)));
      if (px > -1e3) for (let s = 1; s <= steps; s++) stamp(px + (mx - px) * s / steps, py + (my - py) * s / steps, .7);
      px = mx; py = my;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    let any = false;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const n = j * cols + i, h = heat[n];
      if (h < .01) continue;
      any = true;
      heat[n] = h * .968 - .003;                                 // след тает
      // соседние горячие ячейки «перетекают», как облако
      if (h > .5 && Math.random() < .04) { const m = n + (Math.random() < .5 ? 1 : cols) * (Math.random() < .5 ? -1 : 1); if (m >= 0 && m < heat.length) heat[m] = Math.min(1.2, heat[m] + .25); }
      if (h < thr[n] || !colr) continue;
      const c = colr[n], lift = Math.min(1, (h - thr[n]) * 1.6);
      ctx.globalAlpha = .55 + .45 * lift;
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.fillRect(i * CELL, j * CELL, CELL, CELL);
    }
    ctx.globalAlpha = 1;
    alive = any || mx > -1e3;
    if (alive) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; kick(); });
  hero.addEventListener("pointerleave", () => { mx = my = px = py = -1e4; kick(); });
  img.complete ? resize() : img.addEventListener("load", resize, { once: true });
  addEventListener("resize", () => { resize(); kick(); });
}
// пиксельный след на обложке выключен
// if (document.body.dataset.page !== "model") setupPixelTrail();

/* «Для кого»: слева плашка с номерами, заголовком и текстом, справа фото. Сцена закреплена, скролл листает три пункта.
   Новое фото выезжает снизу поверх старого, старое чуть уходит вверх; заголовок и текст сменяются через маску строки. */
function setupWho() {
  const scene = $(".who-scene");
  if (!scene) return;
  const pin = $(".who-pin", scene), grid = $(".who-grid", scene), items = $$(".wi", scene), imgs = $$(".who-img img", scene), tabs = $$(".who-tabs button", scene);
  if (!grid || !items.length) return;
  // все фото декодируем заранее, чтобы на смене не было рывка
  // фото грузим заранее, но только когда блок уже близко, а не вместе с первым экраном
  new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect(); imgs.forEach(im => { im.loading = "eager"; im.decode && im.decode().catch(() => {}); }); }, { rootMargin: "800px 0px" }).observe(scene);
  const n = items.length, EASE = "cubic-bezier(.7,0,.2,1)";
  let cur = 0, z = 1;
  const slide = (el, from, to, o = {}) => { el.getAnimations().forEach(a => a.cancel()); el.style.transform = to; return reduced ? null : el.animate([{ transform: from }, { transform: to }], { duration: 800, easing: EASE, ...o }); };
  const show = k => {
    if (k === cur) return;
    const dir = k > cur ? 1 : -1, a = cur, b = k; cur = k;
    tabs.forEach((t, i) => t.setAttribute("aria-pressed", String(i === k)));
    // текст: старый уходит за край маски, новый въезжает с другой стороны
    const [ha, pa] = [$("h3 span", items[a]), $(".wm p", items[a])], [hb, pb] = [$("h3 span", items[b]), $(".wm p", items[b])];
    items.forEach((it, i) => it.classList.toggle("on", i === b));
    slide(ha, "translateY(0)", `translateY(${-dir * 110}%)`, { duration: 300 });
    slide(pa, "translateY(0)", `translateY(${-dir * 110}%)`, { duration: 300 });
    slide(hb, `translateY(${dir * 110}%)`, "translateY(0)", { duration: 450, delay: 80, fill: "backwards" });
    slide(pb, `translateY(${dir * 110}%)`, "translateY(0)", { duration: 450, delay: 120, fill: "backwards" });
  };
  // фото меняется только по кнопкам: новое выезжает снизу поверх старого (назад — старое уезжает вниз)
  const swap = (a, b, dir) => {
    const ia = imgs[a], ib = imgs[b];
    imgs.forEach(im => { if (im !== ia && im !== ib) { im.classList.remove("on"); im.getAnimations().forEach(x => x.cancel()); im.style.transform = ""; } });
    ib.classList.add("on");
    const done = () => { if (imgs[cur] !== ia) { ia.classList.remove("on"); ia.style.transform = ""; } };
    ia.style.zIndex = dir > 0 ? 1 : 2; ib.style.zIndex = dir > 0 ? 2 : 1;
    slide(ib, dir > 0 ? "translate3d(0,100%,0)" : "translate3d(0,-22%,0)", "translate3d(0,0,0)", { duration: 900 });
    const an = slide(ia, "translate3d(0,0,0)", dir > 0 ? "translate3d(0,-22%,0)" : "translate3d(0,100%,0)", { duration: 900 });
    an ? (an.onfinish = done) : done();
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => { const a = cur; if (i === a) return; show(i); swap(a, i, i > a ? 1 : -1); }));
  const ro = new ResizeObserver(() => { scene.dataset.bottom = Math.max(0, pin.clientHeight - (grid.offsetTop + grid.offsetHeight)); });
  ro.observe(pin);
}
if (document.body.dataset.page !== "model") setupWho();

/* фото обложки при скролле уменьшается и перетекает на место фото в манифесте */
function setupMorph() {
  const hero = $(".hero"), hImg = $(".hero > img.cover"), box = $(".say-photo");
  if (!hero || !hImg || !box || reduced) return;
  const m = document.createElement("div"); m.className = "morph";
  const mi = document.createElement("img"); mi.src = hImg.currentSrc || hImg.src; mi.alt = ""; m.appendChild(mi);
  document.body.appendChild(m);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const update = () => {
    if (!desktop()) { m.style.display = "none"; document.body.classList.remove("is-morphing"); $$(".hero h1, .hero .bar, #manifest > .label, #manifest > p").forEach(el => el.style.opacity = ""); return; }
    const a = hero.getBoundingClientRect(), b = box.getBoundingClientRect();
    // движение заканчивается, когда весь манифест (подпись, текст и фото) целиком на экране
    const sec = box.closest("section").getBoundingClientRect();
    const end = sec.top + scrollY - Math.max(24, (innerHeight - sec.height) / 2);
    const p = clamp(scrollY / Math.max(1, end));
    const fade = String(clamp(1 - p * 4));                       // заголовок и шапка уходят в начале движения
    $$(".hero h1, .hero .bar").forEach(el => el.style.opacity = fade);
    // текст манифеста проявляется, когда фото почти встало на место, и не путается с ним по дороге
    $$("#manifest > .label, #manifest > p").forEach(el => el.style.opacity = String(clamp((p - .7) / .3)));
    if (p <= 0 || p >= 1) { m.style.display = "none"; document.body.classList.remove("is-morphing"); return; }
    const t = ease(p);
    const x = lerp(a.left, b.left, t), y = lerp(a.top, b.top, t), w = lerp(a.width, b.width, t), h = lerp(a.height, b.height, t);
    const cut = 40 * t;
    m.style.cssText = `display:block;width:${w}px;height:${h}px;transform:translate3d(${x}px,${y}px,0);border-radius:12px;clip-path:polygon(0 0,100% 0,100% calc(100% - ${cut}px),calc(100% - ${cut}px) 100%,0 100%)`;
    document.body.classList.add("is-morphing");
  };
  addScroll(update);
  addEventListener("resize", update);
  update();
}
// перетекание обложки в манифест выключено: между ними теперь стоит «Концепт»
// if (document.body.dataset.page !== "model") setupMorph();
