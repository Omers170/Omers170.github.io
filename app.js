/* =========================================================
   הגדרות – כאן משנים מחירים, מספר וואטסאפ ומוצרים
   ========================================================= */
const CONFIG = {
  whatsapp: "972500000000", // ← החליפו במספר שלכם (בלי 0 בהתחלה, עם 972)
};

const PRODUCTS = {
  rug:     { name: "שטיח",        sizes: [["60×90 ס״מ", 249], ["120×170 ס״מ", 549], ["160×230 ס״מ", 849]] },
  mug:     { name: "ספל קפה",     sizes: [["330 מ״ל", 69], ["450 מ״ל", 79]] },
  towel:   { name: "מגבת",        sizes: [["מגבת פנים 50×90", 89], ["מגבת גוף 70×140", 149]] },
  bedding: { name: "סט מצעים",    sizes: [["יחיד", 349], ["זוגי", 449], ["קינג", 549]] },
  pillow:  { name: "כרית נוי",    sizes: [["45×45 ס״מ", 119], ["50×70 ס״מ", 149]] },
  blanket: { name: "שמיכת פליז",  sizes: [["100×150 ס״מ", 199], ["150×200 ס״מ", 279]] },
};

const STYLES = {
  natural:    { name: "טבעי",        palette: ["#e8dccb", "#b5654a", "#8a9a82", "#d9b991", "#5f6b5a"] },
  watercolor: { name: "צבעי מים",    palette: ["#f3ece4", "#9cb7c9", "#e3a6a1", "#c9d6b8", "#f0d9a7"] },
  vintage:    { name: "וינטג׳",      palette: ["#efe2c8", "#a6533a", "#3f5a5a", "#d6a45c", "#7a5b44"] },
  minimal:    { name: "מינימליסטי",  palette: ["#f4f1ec", "#2b2622", "#bdb3a8", "#e1d9cf", "#6b6058"] },
  boho:       { name: "בוהו",        palette: ["#f1e4d3", "#c9744f", "#e0b46a", "#8e5a46", "#a7a382"] },
  pop:        { name: "פופ ארט",     palette: ["#fff3d6", "#ff5a5f", "#2ec4b6", "#ffbe0b", "#3a86ff"] },
};

/* =========================================================
   מצב
   ========================================================= */
const state = { product: "mug", style: "natural", mode: "upload", image: null, idea: "", size: 0, qty: 1 };

/* =========================================================
   יצירת עיצוב הדגמה מטקסט (במקום AI – עד שמחברים שירות אמיתי)
   ========================================================= */
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

function generatePattern(text, styleKey) {
  const pal = STYLES[styleKey].palette;
  const r = rng(hash(text + styleKey));
  const c = document.createElement("canvas");
  c.width = c.height = 600;
  const ctx = c.getContext("2d");
  ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, 600, 600);

  // קשתות בסגנון בוהו
  for (let i = 0; i < 7; i++) {
    const x = r() * 600, y = 200 + r() * 450, rad = 80 + r() * 200;
    ctx.fillStyle = pal[1 + Math.floor(r() * (pal.length - 1))];
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(x, y, rad, Math.PI, 0); ctx.lineTo(x + rad, 700); ctx.lineTo(x - rad, 700); ctx.fill();
  }
  // עיגולים (שמש / פירות)
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = pal[1 + Math.floor(r() * (pal.length - 1))];
    ctx.beginPath(); ctx.arc(r() * 600, r() * 600, 12 + r() * 50, 0, Math.PI * 2); ctx.fill();
  }
  // עלים
  ctx.globalAlpha = 1;
  for (let i = 0; i < 14; i++) {
    ctx.save();
    ctx.translate(r() * 600, r() * 600); ctx.rotate(r() * Math.PI * 2);
    ctx.fillStyle = pal[1 + Math.floor(r() * (pal.length - 1))];
    ctx.beginPath(); ctx.ellipse(0, 0, 8 + r() * 10, 26 + r() * 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return c.toDataURL("image/jpeg", 0.9);
}

/* =========================================================
   פילטרים לפי סגנון (על תמונה שהועלתה)
   ========================================================= */
function filterDef(id, style) {
  const m = {
    natural: `<feColorMatrix type="matrix" values="1.05 0 0 0 0.02  0 1 0 0 0.01  0 0 .92 0 0  0 0 0 1 0"/>`,
    watercolor: `<feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" result="n"/>
                 <feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d"/>
                 <feGaussianBlur in="d" stdDeviation="1.2" result="b"/>
                 <feColorMatrix in="b" type="saturate" values="0.75" result="s"/>
                 <feComponentTransfer in="s"><feFuncR type="linear" slope=".85" intercept=".15"/><feFuncG type="linear" slope=".85" intercept=".15"/><feFuncB type="linear" slope=".85" intercept=".15"/></feComponentTransfer>`,
    vintage: `<feColorMatrix type="matrix" values=".39 .77 .19 0 0  .35 .69 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0"/>
              <feComponentTransfer><feFuncR type="linear" slope=".95" intercept=".06"/><feFuncB type="linear" slope=".85"/></feComponentTransfer>`,
    minimal: `<feColorMatrix type="saturate" values="0"/>
              <feComponentTransfer><feFuncR type="discrete" tableValues="0.17 0.5 0.85 0.96"/><feFuncG type="discrete" tableValues="0.15 0.47 0.82 0.95"/><feFuncB type="discrete" tableValues="0.13 0.43 0.78 0.93"/></feComponentTransfer>`,
    boho: `<feColorMatrix type="matrix" values="1.1 .1 0 0 .03  .05 .95 0 0 .02  0 .05 .75 0 0  0 0 0 1 0"/>`,
    pop: `<feColorMatrix type="saturate" values="2.2"/>
          <feComponentTransfer><feFuncR type="discrete" tableValues="0 .5 1"/><feFuncG type="discrete" tableValues="0 .5 1"/><feFuncB type="discrete" tableValues="0 .5 1"/></feComponentTransfer>`,
  };
  return `<filter id="${id}" color-interpolation-filters="sRGB">${m[style]}</filter>`;
}

/* =========================================================
   הדמיות מוצר ב-SVG
   ========================================================= */
let uidCounter = 0;
function productSVG(type, href, style, useFilter) {
  const u = "p" + (uidCounter++);
  const f = useFilter ? `filter="url(#f${u})"` : "";
  const img = (x, y, w, h) => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${f} clip-path="url(#c${u})"/>`;
  const defs = (clip) => `<defs>
      <clipPath id="c${u}">${clip}</clipPath>
      ${useFilter ? filterDef("f" + u, style) : ""}
      <linearGradient id="g${u}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <linearGradient id="v${u}" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
      <filter id="s${u}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#2b2622" flood-opacity=".22"/></filter>
    </defs>`;
  const wrap = (inner) => `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;

  switch (type) {
    case "mug": {
      const clip = `<rect x="72" y="72" width="136" height="168" rx="12"/>`;
      return wrap(defs(clip) + `<g filter="url(#s${u})">
        <path d="M206 112 h18 a34 34 0 0 1 0 68 h-18" fill="none" stroke="#f1ede7" stroke-width="16"/>
        <path d="M206 112 h18 a34 34 0 0 1 0 68 h-18" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="16"/>
        <rect x="72" y="72" width="136" height="168" rx="12" fill="#fbfaf8"/>
        ${img(72, 72, 136, 168)}
        <rect x="72" y="72" width="136" height="168" rx="12" fill="url(#g${u})"/>
        <ellipse cx="140" cy="74" rx="68" ry="9" fill="#f4f0ea" stroke="#000" stroke-opacity=".06"/>
        <ellipse cx="140" cy="76" rx="60" ry="6" fill="#3b2a20" opacity=".85"/>
      </g>`);
    }
    case "rug": {
      const clip = `<rect x="46" y="54" width="208" height="192" rx="4"/>`;
      let fringe = "";
      for (let y = 60; y <= 240; y += 7) fringe += `<line x1="46" y1="${y}" x2="32" y2="${y + 2}"/><line x1="254" y1="${y}" x2="268" y2="${y + 2}"/>`;
      return wrap(defs(clip) + `<g filter="url(#s${u})" transform="rotate(-4 150 150)">
        <g stroke="#e9e1d5" stroke-width="2.4" stroke-linecap="round">${fringe}</g>
        <rect x="46" y="54" width="208" height="192" rx="4" fill="#f4efe8"/>
        ${img(46, 54, 208, 192)}
        <rect x="54" y="62" width="192" height="176" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
        <rect x="46" y="54" width="208" height="192" rx="4" fill="url(#v${u})"/>
      </g>`);
    }
    case "towel": {
      const clip = `<rect x="84" y="62" width="132" height="200" rx="4"/>`;
      return wrap(defs(clip) + `
        <rect x="58" y="52" width="184" height="8" rx="4" fill="#a69481"/>
        <g filter="url(#s${u})">
          <rect x="84" y="56" width="132" height="206" rx="4" fill="#f7f3ee"/>
          ${img(84, 62, 132, 200)}
          <rect x="84" y="236" width="132" height="8" fill="#fff" opacity=".55"/>
          <rect x="84" y="248" width="132" height="3" fill="#fff" opacity=".55"/>
          <rect x="84" y="56" width="132" height="206" rx="4" fill="url(#g${u})" opacity=".7"/>
          <path d="M84 56 h132 v10 h-132z" fill="#000" opacity=".08"/>
        </g>`);
    }
    case "bedding": {
      const clip = `<path d="M28 132 Q150 118 272 132 L280 262 Q150 272 20 262 Z"/>`;
      return wrap(defs(clip) + `<g filter="url(#s${u})">
        <rect x="24" y="38" width="252" height="110" rx="12" fill="#cdbfae"/>
        <rect x="46" y="84" width="96" height="54" rx="14" fill="#fbf9f6"/>
        <rect x="158" y="84" width="96" height="54" rx="14" fill="#fbf9f6"/>
        <path d="M28 132 Q150 118 272 132 L280 262 Q150 272 20 262 Z" fill="#f4efe8"/>
        ${img(18, 118, 264, 156)}
        <path d="M28 132 Q150 118 272 132 L276 160 Q150 148 24 160 Z" fill="#fff" opacity=".5"/>
        <path d="M28 132 Q150 118 272 132 L280 262 Q150 272 20 262 Z" fill="url(#v${u})"/>
      </g>`);
    }
    case "pillow": {
      const shape = `M62 66 Q150 46 238 66 Q258 150 238 234 Q150 254 62 234 Q42 150 62 66Z`;
      return wrap(defs(`<path d="${shape}"/>`) + `<g filter="url(#s${u})">
        <path d="${shape}" fill="#f4efe8"/>
        ${img(42, 46, 216, 208)}
        <path d="${shape}" fill="url(#g${u})" opacity=".8"/>
        <path d="${shape}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
      </g>`);
    }
    case "blanket": {
      const clip = `<path d="M40 48 H260 V196 L196 252 H40 Z"/>`;
      return wrap(defs(clip) + `<g filter="url(#s${u})" transform="rotate(3 150 150)">
        <path d="M40 48 H260 V196 L196 252 H40 Z" fill="#f4efe8"/>
        ${img(40, 48, 220, 204)}
        <path d="M260 196 L196 252 L204 196 Z" fill="#e8dfd3"/>
        <path d="M260 196 L196 252 L204 196 Z" fill="#000" opacity=".12"/>
        <path d="M40 48 H260 V196 L196 252 H40 Z" fill="url(#v${u})"/>
        <path d="M40 48 H260 V196 L196 252 H40 Z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5"/>
      </g>`);
    }
  }
}

/* =========================================================
   רינדור עמוד
   ========================================================= */
const $ = (id) => document.getElementById(id);
const fmt = (n) => `₪${n.toLocaleString("he-IL")}`;

function renderStatic() {
  const sample = (seed, style) => generatePattern(seed, style);

  // Hero
  $("heroVisual").innerHTML =
    `<div class="tile">${productSVG("bedding", sample("olive", "natural"), "natural", false)}</div>
     <div class="tile">${productSVG("mug", sample("sun", "boho"), "boho", false)}</div>
     <div class="tile">${productSVG("pillow", sample("sea", "watercolor"), "watercolor", false)}</div>`;

  // קטגוריות
  const seeds = { rug: ["terra", "boho"], mug: ["lemon", "natural"], towel: ["wave", "watercolor"], bedding: ["field", "natural"], pillow: ["retro", "vintage"], blanket: ["night", "minimal"] };
  $("catGrid").innerHTML = Object.entries(PRODUCTS).map(([k, p]) => {
    const [seed, st] = seeds[k];
    return `<button class="cat" data-product="${k}">
      <div class="cat__img">${productSVG(k, sample(seed, st), st, false)}</div>
      <div class="cat__body"><h3>${p.name}</h3><span>החל מ-${fmt(p.sizes[0][1])}</span></div>
    </button>`;
  }).join("");
  document.querySelectorAll(".cat").forEach((el) => el.addEventListener("click", () => {
    setProduct(el.dataset.product);
    $("studio").scrollIntoView({ behavior: "smooth" });
  }));

  // מתנות
  $("giftVisual").innerHTML = productSVG("blanket", sample("gift", "pop"), "pop", false);

  // צ'יפים
  $("productChips").innerHTML = Object.entries(PRODUCTS).map(([k, p]) => `<button class="chip" data-product="${k}">${p.name}</button>`).join("");
  $("styleChips").innerHTML = Object.entries(STYLES).map(([k, s]) => `<button class="chip" data-style="${k}">${s.name}</button>`).join("");
  document.querySelectorAll("#productChips .chip").forEach((el) => el.addEventListener("click", () => setProduct(el.dataset.product)));
  document.querySelectorAll("#styleChips .chip").forEach((el) => el.addEventListener("click", () => { state.style = el.dataset.style; update(); }));
}

function setProduct(k) { state.product = k; state.size = 0; update(); }

function currentDesign() {
  if (state.mode === "upload" && state.image) return { href: state.image, filter: true };
  const seed = state.mode === "idea" && state.idea ? state.idea : "studio-bayit";
  return { href: generatePattern(seed, state.style), filter: false };
}

function update() {
  document.querySelectorAll("#productChips .chip").forEach((el) => el.classList.toggle("active", el.dataset.product === state.product));
  document.querySelectorAll("#styleChips .chip").forEach((el) => el.classList.toggle("active", el.dataset.style === state.style));

  const d = currentDesign();
  $("preview").innerHTML = productSVG(state.product, d.href, state.style, d.filter);

  const p = PRODUCTS[state.product];
  $("sizeSelect").innerHTML = p.sizes.map(([n, pr], i) => `<option value="${i}" ${i === state.size ? "selected" : ""}>${n} – ${fmt(pr)}</option>`).join("");
  const price = p.sizes[state.size][1] * state.qty;
  $("orderName").textContent = `${p.name} · ${STYLES[state.style].name}`;
  $("orderPrice").textContent = fmt(price);
  $("qty").textContent = state.qty;

  const msg = [
    "היי! אשמח להזמין מוצר בעיצוב אישי:",
    `מוצר: ${p.name}`,
    `מידה: ${p.sizes[state.size][0]}`,
    `סגנון: ${STYLES[state.style].name}`,
    `כמות: ${state.qty}`,
    state.mode === "idea" && state.idea ? `הרעיון שלי: ${state.idea}` : "את התמונה אצרף כאן בהודעה",
    `סה״כ: ${fmt(price)}`,
  ].join("\n");
  $("orderBtn").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/* =========================================================
   אירועים
   ========================================================= */
document.querySelectorAll(".mode__card").forEach((el) => el.addEventListener("click", () => {
  state.mode = el.dataset.mode;
  document.querySelectorAll(".mode__card").forEach((c) => c.classList.toggle("active", c === el));
  $("panelUpload").classList.toggle("hidden", state.mode !== "upload");
  $("panelIdea").classList.toggle("hidden", state.mode !== "idea");
  update();
}));

$("fileInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { state.image = reader.result; $("uploadLabel").textContent = `✓ ${file.name}, לחצו להחלפה`; update(); };
  reader.readAsDataURL(file);
});

$("ideaBtn").addEventListener("click", () => { state.idea = $("ideaInput").value.trim(); update(); });
$("sizeSelect").addEventListener("change", (e) => { state.size = +e.target.value; update(); });
$("qtyMinus").addEventListener("click", () => { state.qty = Math.max(1, state.qty - 1); update(); });
$("qtyPlus").addEventListener("click", () => { state.qty = Math.min(20, state.qty + 1); update(); });
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => $("nav").classList.remove("open")));

renderStatic();
update();
