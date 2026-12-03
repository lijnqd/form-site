/* førm — логика сайта
   Чтобы заявки уходили на почту, вставьте адрес формы (например Formspree: https://formspree.io/f/xxxxxx) */
const FORM_ENDPOINT = "";

const MODELS = {
  "22": {
    name: "førm 22", price: "60 000 $", area: "22,7 м²", size: "6,5 × 3,5 × 3 м", areaFull: "около 22,7 м²",
    desc: "Этот жилой модуль оснащён встроенной солнечной электростанцией, умными системами безопасности и адаптивным нейромодулем.",
    rooms: ["студия", "кухня", "санузел", "техническая зона"],
    img: "img/module-22.webp", plan: "img/plan-22.webp", dims: { w: "6,5 м", h: [["3,5 м", 3.5]] },
    zones: ["bed", "kitchen", "bath", "living"]
  },
  "35": {
    name: "førm 35", price: "66 000 $", area: "35,75 м²", size: "6,5 × 5,5 × 3 м", areaFull: "около 35,75 м²",
    desc: "Модуль с открытой верандой. Встроенная солнечная электростанция, умные системы безопасности и адаптивный нейромодуль.",
    rooms: ["студия", "кухня", "санузел", "техническая зона", "веранда"],
    img: "img/module-35.webp", plan: "img/plan-35.webp", dims: { w: "6,5 м", h: [["3,5 м", 3.5], ["2 м", 2]] },
    zones: ["bed", "kitchen", "bath", "living", "veranda"]
  },
  "27": { name: "førm 27", soon: true }
};
const ORDER = ["22", "35", "27"];
const ZONES = {
  bed: ["Спальня", "Уютное пространство для отдыха"],
  kitchen: ["Кухня", "Всё необходимое под рукой"],
  bath: ["Ванная", "Компактная и функциональная"],
  living: ["Гостиная", "Простор для жизни и общения"],
  veranda: ["Веранда", "Пространство для отдыха на свежем воздухе"]
};
const SENSORS = [
  { x: 43.9, y: 26.4, t: "Датчик качества воздуха" },
  { x: 30.5, y: 28.6, t: "Датчик присутствия mmWave" },
  { x: 84.1, y: 61.5, t: "Дым, пожар и температура" }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => matchMedia("(min-width: 821px)").matches;

/* ---------- меню и заявка ---------- */
function openLayer(id) { closeLayers(); const l = document.getElementById(id); if (!l) return; l.hidden = false; document.body.style.overflow = "hidden"; const f = l.querySelector("input, .x"); f && f.focus(); }
function closeLayers() { $$(".layer").forEach(l => (l.hidden = true)); document.body.style.overflow = ""; }

document.addEventListener("click", e => {
  if (e.target.classList && e.target.classList.contains("layer")) { closeLayers(); return; }
  const t = e.target.closest("[data-open],[data-close],[data-go],[data-pick],[data-hot],[data-sw],[data-model],.nav-list a");
  if (!t) return;
  if (t.dataset.open) { e.preventDefault(); openLayer(t.dataset.open); }
  else if (t.hasAttribute("data-close")) closeLayers();
  else if (t.matches(".nav-list a")) closeLayers();
  else if (t.dataset.go) { e.preventDefault(); const el = document.getElementById(t.dataset.go); el && el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
  else if (t.dataset.pick) pick(t.dataset.pick);
  else if (t.dataset.model) {
    $$(".thumbs [data-model]").forEach(b => b.setAttribute("aria-pressed", String(b === t)));
    pick(t.dataset.model);
    $("#models").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
  else if (t.dataset.hot) hot(+t.dataset.hot, t);
  else if (t.dataset.sw) { $$("[data-sw]").forEach(b => b.setAttribute("aria-pressed", String(b === t))); $("#sw-name").textContent = t.dataset.sw; }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLayers(); });

const form = $("#req-form");
if (form) {
  const note = $("#req-note");
  if (!FORM_ENDPOINT) note.textContent = "Отправка заявок пока не подключена: впишите адрес формы в js/main.js.";
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!FORM_ENDPOINT) { note.textContent = "Форма работает в демо-режиме: заявка никуда не ушла."; return; }
    note.textContent = "Отправляем…";
    try {
      const r = await fetch(FORM_ENDPOINT, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      $("#req-form-wrap").hidden = true; $("#req-done").hidden = false; form.reset();
    } catch (err) { note.textContent = "Не получилось отправить. Проверьте соединение и попробуйте ещё раз."; }
  });
}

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
  setupStack();
  setupConcept();
  setupReveal();
}

/* карточки «Почему førm»: каждая следующая наезжает на предыдущую */
function setupStack() {
  const cards = $$(".scard");
  if (!cards.length || reduced) return;
  const update = () => {
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) { c.style.transform = ""; c.style.filter = ""; return; }
      const h = c.offsetHeight;
      const covered = clamp(1 - (next.getBoundingClientRect().top - 12) / h);
      c.style.transform = `scale(${1 - covered * 0.06})`;
      c.style.filter = `brightness(${1 - covered * 0.35})`;
    });
  };
  addScroll(update);
}

/* принципы: лесенка → едут через текст → собираются в ряд над текстом */
function setupConcept() {
  const scene = $(".concept-scene");
  if (!scene) return;
  const pin = $(".concept-pin", scene), text = $(".concept-text", scene), cards = $$(".pc", scene);
  const update = () => {
    if (!desktop() || reduced) { cards.forEach(c => (c.style.transform = "")); text.style.transform = ""; text.style.filter = ""; text.style.opacity = ""; return; }
    const W = pin.clientWidth, cw = (W - 24) / 4, ch = 250;
    cards.forEach(c => { c.style.width = cw + "px"; });
    const top = 40;
    const textH = text.offsetHeight;
    const startBase = top + textH + 56;
    const endText = top + ch + 56;
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - innerHeight;
    const p = clamp(-rect.top / total);
    cards.forEach((c, i) => {
      const t = ease(clamp((p - i * 0.07) / 0.5));
      const y = lerp(startBase + i * 140, top, t);
      c.style.transform = `translate3d(${i * (cw + 8)}px, ${y}px, 0)`;
      c.style.zIndex = 2 + i;
    });
    const tp = ease(clamp((p - 0.1) / 0.55));
    const mid = Math.sin(Math.PI * clamp((p - 0.03) / 0.7));
    text.style.transform = `translate3d(0, ${lerp(top, endText, tp)}px, 0)`;
    text.style.filter = `blur(${(mid * 6).toFixed(2)}px)`;
    text.style.opacity = (1 - mid * 0.45).toFixed(3);
  };
  addScroll(update);
}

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
function pick(id) {
  if (id === current) return;
  const m = MODELS[id]; if (!m) return;
  const dir = ORDER.indexOf(id) > ORDER.indexOf(current) ? 1 : -1;
  current = id;
  $$("[data-pick]").forEach(b => b.setAttribute("aria-current", String(b.dataset.pick === id)));
  angle += dir * 48;
  $("#ticks").style.transform = `rotate(${angle}deg)`;
  $("#ring").classList.toggle("is-soon", !!m.soon);

  const box = $("#m-img");
  $$("img", box).forEach(old => {
    old.classList.add("out");
    old.style.transform = `translateX(${-dir * 14}%) scale(.86)`;
    setTimeout(() => old.remove(), 900);
  });
  if (!m.soon) {
    const img = new Image();
    img.src = m.img; img.alt = "Модуль " + m.name; img.className = "in";
    img.style.transform = `translateX(${dir * 14}%) scale(.86)`;
    box.appendChild(img);
    requestAnimationFrame(() => requestAnimationFrame(() => { img.classList.remove("in"); img.style.transform = ""; }));
  }

  const info = $("#m-info"), more = $("#m-more");
  info.classList.add("swap");
  setTimeout(() => {
    $("#m-ctr").textContent = `[ 0${ORDER.indexOf(id) + 1}/03 ]`;
    $("#m-name").textContent = m.name;
    if (m.soon) {
      $("#m-desc").textContent = "Модель в разработке. Оставьте заявку — расскажем первыми.";
      $("#m-chips").innerHTML = `<span class="chip">[ площадь ]</span><span class="chip">[ цена ]</span>`;
      more.setAttribute("href", "#"); more.dataset.open = "request"; $(".t", more).textContent = "Узнать первым";
    } else {
      $("#m-desc").textContent = m.desc;
      $("#m-chips").innerHTML = `<span class="chip">${m.area}</span><span class="chip">${m.price}</span>`;
      more.setAttribute("href", `model.html?m=${id}`); delete more.dataset.open; $(".t", more).textContent = "Смотреть больше";
    }
    info.classList.remove("swap");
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
  if (!MODELS[id] || MODELS[id].soon) id = "22";
  const m = MODELS[id];
  const ids = ORDER.filter(k => !MODELS[k].soon);
  const next = ids[(ids.indexOf(id) + 1) % ids.length];
  const total = m.dims.h.reduce((a, b) => a + b[1], 0);
  document.title = `${m.name} — førm`;
  $("#mp").innerHTML = `
    <div class="mp-left">
      <h1>${m.name.replace("førm", "FØRM")}</h1>
      <div class="pair" style="margin-top:20px">
        <p class="mono" style="margin:0;line-height:1.25">${m.desc}</p>
        <div class="kv"><div class="k">Цена</div><div class="v">${m.price}</div></div>
      </div>
      <h2>Характеристики</h2>
      <div class="pair">
        <div style="display:grid;gap:32px">
          <div class="kv"><div class="k">Размер модуля</div><div class="v">${m.size}</div></div>
          <div class="kv"><div class="k">Общая площадь</div><div class="v">${m.areaFull}</div></div>
        </div>
        <div class="kv"><div class="k">Количество комнат</div><ul>${m.rooms.map(r => `<li>${r}</li>`).join("")}</ul></div>
      </div>
      <h2>Планировка</h2>
      <div class="plan-wrap">
        <img src="${m.plan}" alt="Планировка ${m.name}">
        <div class="dim-v">${m.dims.h.map(([t, f]) => `<span style="--f:${f / total}">${t}</span>`).join("")}</div>
        <div class="dim-h">${m.dims.w}</div>
      </div>
      <div class="rooms">${m.zones.map(z => `<div class="room rv"><div class="h"><svg viewBox="0 0 40 40"><use href="#r-${z}"/></svg>${ZONES[z][0]}</div><p>${ZONES[z][1]}</p></div>`).join("")}</div>
    </div>
    <div class="mp-right">
      <div class="stage cut">
        <img src="${m.img}" alt="Модуль ${m.name}">
        <span class="swatch-name" id="sw-name">Titanium Silver</span>
        <div class="swatches" role="group" aria-label="Цвет корпуса">
          <button style="background:#aaa49a" aria-pressed="true" data-sw="Titanium Silver" aria-label="Titanium Silver"></button>
          <button style="background:#141414" aria-pressed="false" data-sw="Obsidian Black" aria-label="Obsidian Black"></button>
          <button style="background:#fff;border:1px solid #282626" aria-pressed="false" data-sw="Glacier White" aria-label="Glacier White"></button>
        </div>
      </div>
      <a class="btn" href="model.html?m=${next}"><span class="t">Следующая модель</span><span class="i"><svg width="16" height="16"><use href="#i-plus"/></svg></span></a>
    </div>`;
  const sel = $("#f-model"); if (sel) sel.value = m.name;
  setupReveal();
}

if (document.body.dataset.page === "model") initModel(); else initHome();
