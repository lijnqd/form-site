/* førm — логика сайта. Данные моделей — ниже, в MODELS */

const EN = document.documentElement.lang === "en";
const L = (ru, en) => (EN ? en : ru);
const MODEL_PAGE = L("model.html", "model-en.html");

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

/* ---------- меню и заявка ---------- */
function openLayer(id) { closeLayers(); const l = document.getElementById(id); if (!l) return; l.hidden = false; $$(".nav-list li", l).forEach((li, i) => { li.style.animationDelay = i * 60 + "ms"; const a = $("a", li); if (a && a.firstChild && a.firstChild.nodeType === 3) wrapFirst(a); setTimeout(() => scramble(a && a.firstChild, 420), i * 60); }); document.body.style.overflow = "hidden"; const f = l.querySelector("input, .x"); f && f.focus(); }
function closeLayers() { $$(".layer").forEach(l => (l.hidden = true)); document.body.style.overflow = ""; }

document.addEventListener("click", e => {
  if (e.target.classList && e.target.classList.contains("layer")) { closeLayers(); return; }
  const t = e.target.closest("[data-open],[data-close],[data-go],[data-pick],[data-hot],[data-sw],[data-model],.nav-list a");
  if (!t) return;
  if (t.dataset.open) { e.preventDefault(); openLayer(t.dataset.open); }
  else if (t.hasAttribute("data-close")) closeLayers();
  else if (t.matches(".nav-list a")) closeLayers();
  else if (t.dataset.go) { e.preventDefault(); const el = document.getElementById(t.dataset.go); el && el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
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
  setupSplit();
  setupStack();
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
  const update = () => {
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - innerHeight;
    const P = clamp(-rect.top / total) * n;           // 0..n: первый отрезок — подъём, дальше — смены
    const rise = io(clamp(P / 0.9));
    stage.style.transform = `translate3d(0, ${((1 - rise) * 105).toFixed(2)}%, 0)`;
    const s = clamp(P - 1, 0, n - 1);                  // 0..n-1: позиция между карточками
    const k = Math.min(n - 2, Math.floor(s)), f = io(clamp((s - k - 0.12) / 0.76));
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
      const r = io(clamp((s - (i - 1) - 0.12) / 0.76));
      im.style.clipPath = `inset(${((1 - r) * 100).toFixed(2)}% 0 0 0)`;
      const img = $("img", im); if (img) img.style.transform = `scale(${(1.12 - 0.12 * r).toFixed(3)})`;
    });
    const a = rise < 0.6 ? -1 : Math.min(n - 1, Math.round(s));
    if (a !== active) {
      active = a;
      texts.forEach((t, i) => { const on = i === a; t.classList.toggle("on", on); on ? reveal(t) : hide(t); });
    }
  };
  addScroll(update);
}

/* принципы: стеклянные плашки вылетают снизу из разных мест и ложатся в ряд прямо на текст;
   текст под ними расплывается за счёт стекла, между плашками остаётся чётким */
function setupConcept() {
  const scene = $(".concept-scene");
  if (!scene) return;
  const pin = $(".concept-pin", scene), text = $(".concept-text", scene), cards = $$(".pc", scene);
  const scatter = [0.06, 0.62, 0.3, 0.84];
  const update = () => {
    if (!desktop() || reduced) { cards.forEach(c => { c.style.transform = ""; c.style.width = ""; }); text.style.transform = ""; return; }
    const W = pin.clientWidth, H = pin.clientHeight, cw = (W - 24) / 4, ch = 250;
    const textH = text.offsetHeight;
    const textY = Math.max(24, (H - textH) / 2);
    text.style.transform = `translate3d(0, ${textY}px, 0)`;
    const rowY = textY + textH / 2 - ch / 2;
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - innerHeight;
    const p = clamp(-rect.top / total);
    cards.forEach((c, i) => {
      c.style.width = cw + "px";
      const t = clamp((p - 0.05 - i * 0.12) / 0.45);
      const e = ease(t);
      const x = lerp(scatter[i] * (W - cw), i * (cw + 8), ease(clamp((t - 0.3) / 0.7)));
      const y = lerp(H + 40, rowY, 1 - Math.pow(1 - t, 2.4));
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${((1 - e) * (i % 2 ? 3 : -3)).toFixed(2)}deg)`;
      c.style.zIndex = 2 + i;
    });
  };
  addScroll(update);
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
  if (!scene || !desktop()) { pick(id); scene && scene.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); return; }
  const total = scene.offsetHeight - innerHeight;
  const idx = ORDER.indexOf(id);
  scrollTo({ top: scene.offsetTop + total * (idx + 0.5) / ORDER.length, behavior: reduced ? "auto" : "smooth" });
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
  // текст проявляется быстро: заголовок за ~0,5 с, абзац за ~0,3 с
  const h = el.dataset.split === "h";
  el.style.setProperty("--step", Math.min(h ? 8 : 3, (h ? 420 : 260) / Math.max(1, chars.length)).toFixed(2) + "ms");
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
    if (en.isIntersecting) el.classList.add("is-in");
    else if (en.boundingClientRect.top > 0) el.classList.remove("is-in");
  }), { rootMargin: "0px 0px -8% 0px" });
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
if (document.body.dataset.page === "model") $$(".lang a").forEach(a => { a.href = (a.lang === "en" ? "model-en.html" : "model.html") + location.search; });

/* шапка всегда на экране; над тёмными блоками логотип становится светлым */
(() => {
  const bar = $(".bar"); if (!bar) return;
  const dark = () => $$(".foot, .how .dark");
  addScroll(() => {
    const y = bar.getBoundingClientRect().top + 20;
    bar.classList.toggle("on-dark", dark().some(el => { const r = el.getBoundingClientRect(); return r.top < y && r.bottom > y && r.left < 200; }));
  });
})();

if (document.body.dataset.page === "model") initModel(); else initHome();
