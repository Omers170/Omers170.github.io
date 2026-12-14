/* =========================================================
   פרטי העסק: ממלאים כאן פעם אחת, וזה מתעדכן בכל האתר
   (כולל התקנון, מדיניות הפרטיות והצהרת הנגישות)
   ========================================================= */
const SITE = {
  brand: "Studio Bayit",
  legalName: "[שם העסק / שם בעל העסק]",
  businessId: "[מספר עוסק / ח.פ]",
  address: "[כתובת העסק]",
  email: "[כתובת מייל לפניות]",
  phoneDisplay: "[מספר טלפון]",
  whatsapp: "972500000000",          // ← מספר וואטסאפ בפורמט בינלאומי, בלי 0 בהתחלה
  accessibilityContact: "[שם רכז/ת הנגישות]",
  updated: "14 בדצמבר 2026",
};

/* ---------- סגנונות עיצוב ---------- */
const STYLES = {
  natural:    { name: "טבעי",       filter: "saturate(.95) sepia(.08)",                       palette: ["#e8dccb", "#b5654a", "#8a9a82", "#d9b991", "#5f6b5a"] },
  watercolor: { name: "צבעי מים",   filter: "saturate(.75) brightness(1.08) contrast(.88) blur(.4px)", palette: ["#f3ece4", "#9cb7c9", "#e3a6a1", "#c9d6b8", "#f0d9a7"] },
  vintage:    { name: "וינטג׳",     filter: "sepia(.6) contrast(.95) saturate(.9)",          palette: ["#efe2c8", "#a6533a", "#3f5a5a", "#d6a45c", "#7a5b44"] },
  minimal:    { name: "מינימליסטי", filter: "grayscale(1) contrast(1.15)",                    palette: ["#f4f1ec", "#2b2622", "#bdb3a8", "#e1d9cf", "#6b6058"] },
  boho:       { name: "בוהו",       filter: "sepia(.3) saturate(1.2) hue-rotate(-8deg)",      palette: ["#f1e4d3", "#c9744f", "#e0b46a", "#8e5a46", "#a7a382"] },
  pop:        { name: "פופ ארט",    filter: "saturate(2) contrast(1.3)",                      palette: ["#fff3d6", "#ff5a5f", "#2ec4b6", "#ffbe0b", "#3a86ff"] },
};

/* ---------- איזו תמונה לשער, ואיפה העיצוב יושב על תמונת ההדמיה ----------
   cover = מספר תמונת השער, mock = תמונה לבנה להדמיה,
   box = [x, y, רוחב, גובה] באחוזים מהתמונה, r = עיגול פינות */
const LOOKS = {
  478:   { cover: 4, mock: 4, box: [35, 36, 34, 43] },
  635:   { cover: 3, mock: 2, box: [23, 25, 46, 55] },
  12780: { cover: 1, mock: 1, box: [23, 30, 47, 40] },
  438:   { cover: 4, mock: 1, box: [7, 19, 88, 61] },
  254:   { cover: 1, mock: 1, box: [12, 25, 78, 48], r: "9%" },
  352:   { cover: 1, mock: 1, box: [10, 28, 86, 30] },
  797:   { cover: 5, mock: 1, box: [29, 12, 44, 76] },
  1003:  { cover: 2, mock: 1, box: [29, 16, 43, 74] },
  296:   { cover: 2, mock: 1, box: [13, 13, 74, 76] },
  1590:  { cover: 3, mock: 1, box: [11, 26, 80, 50], r: "4%" },
  220:   { cover: 3, mock: null, mockSrc: "img/products/223-1.jpg", box: [16, 13, 69, 73], r: "12%" },
  223:   { cover: 1, mock: 1, box: [16, 13, 69, 73], r: "12%" },
  538:   { cover: 1, mock: 2, box: [11, 24, 79, 50], r: "10%" },
  522:   { cover: 3, mock: 1, box: [21, 16, 63, 78] },
  238:   { cover: 3, mock: null, mockSrc: "img/products/522-1.jpg", box: [21, 16, 63, 78] },
  1626:  { cover: 1, mock: 3, box: [15, 15, 74, 69] },
  235:   { cover: 2, mock: 1, box: [22, 14, 58, 66] },
  418:   { cover: 1, mock: 1, box: [35, 30, 33, 52] },
};

const OPTION_NAMES = { size: "מידה", color: "צבע", material: "חומר", finish: "סוג הדפסה" };

/* ---------- כלי עזר ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = (n) => `${n.toLocaleString("he-IL")} ₪`;
const productById = (id) => PRODUCTS.find((p) => p.id === +id);
const coverOf = (p) => p.images[(LOOKS[p.id]?.cover || 1) - 1] || p.images[0];
const mockOf = (p) => { const l = LOOKS[p.id] || {}; return l.mockSrc || p.images[(l.mock || 1) - 1]; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- עיצוב הדגמה מטקסט (עד שמחברים AI אמיתי) ---------- */
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function generatePattern(text, styleKey) {
  const pal = STYLES[styleKey].palette, r = rng(hash(text + styleKey));
  const c = document.createElement("canvas"); c.width = c.height = 600;
  const ctx = c.getContext("2d");
  const pick = () => pal[1 + Math.floor(r() * (pal.length - 1))];
  ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, 600, 600);
  for (let i = 0; i < 7; i++) {
    const x = r() * 600, y = 200 + r() * 450, rad = 80 + r() * 200;
    ctx.fillStyle = pick(); ctx.globalAlpha = .85;
    ctx.beginPath(); ctx.arc(x, y, rad, Math.PI, 0); ctx.lineTo(x + rad, 700); ctx.lineTo(x - rad, 700); ctx.fill();
  }
  for (let i = 0; i < 9; i++) { ctx.globalAlpha = .9; ctx.fillStyle = pick(); ctx.beginPath(); ctx.arc(r() * 600, r() * 600, 12 + r() * 50, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 14; i++) {
    ctx.save(); ctx.translate(r() * 600, r() * 600); ctx.rotate(r() * 7); ctx.fillStyle = pick();
    ctx.beginPath(); ctx.ellipse(0, 0, 8 + r() * 10, 26 + r() * 24, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  return c.toDataURL("image/jpeg", .9);
}

/* ---------- הדמיה: העיצוב על תמונת המוצר האמיתית ---------- */
function mockupHTML(p, designUrl, styleKey, filterOn) {
  const l = LOOKS[p.id] || { box: [20, 20, 60, 60] };
  const [x, y, w, h] = l.box;
  const f = filterOn ? STYLES[styleKey].filter : "none";
  return `<div class="mock">
    <img src="${mockOf(p)}" alt="הדמיה של ${esc(p.name)} עם העיצוב שלכם">
    <div class="mock__print" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;border-radius:${l.r || "2px"};background-image:url('${designUrl}');filter:${f}"></div>
  </div>`;
}

/* ---------- כותרת ותחתית משותפות ---------- */
function renderChrome() {
  if (!$("#siteHeader") || !$("#siteFooter")) return;
  const here = location.pathname.split("/").pop() || "index.html";
  const link = (href, text) => `<a href="${href}" ${here === href ? 'aria-current="page"' : ""}>${text}</a>`;
  $("#siteHeader").innerHTML = `
    <a class="skip" href="#main">דילוג לתוכן</a>
    <div class="announce">משלוח חינם עד הבית · כלול במחיר · תצוגה מקדימה בחינם לכל עיצוב</div>
    <header class="header">
      <div class="container header__inner">
        <a href="index.html" class="logo" aria-label="${SITE.brand}, לדף הבית">Studio <span>Bayit</span></a>
        <nav class="nav" id="nav" aria-label="ניווט ראשי">
          ${link("index.html#shop", "המוצרים")}
          ${link("index.html#how", "איך זה עובד")}
          ${link("shipping.html", "משלוחים")}
          ${link("prices.html", "מחירון")}
          ${link("index.html#faq", "שאלות")}
        </nav>
        <a href="index.html#shop" class="btn btn--small">לעצב עכשיו</a>
        <button class="nav-toggle" aria-label="פתיחת תפריט" aria-expanded="false" aria-controls="nav">☰</button>
      </div>
    </header>`;
  const tg = $(".nav-toggle");
  tg.addEventListener("click", () => { const o = $("#nav").classList.toggle("open"); tg.setAttribute("aria-expanded", o); });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => $("#nav").classList.remove("open")));

  $("#siteFooter").innerHTML = `
    <footer class="footer">
      <div class="container footer__grid">
        <div>
          <a href="index.html" class="logo">Studio <span>Bayit</span></a>
          <p>מוצרים לבית בעיצוב אישי</p>
          <p class="small">${esc(SITE.legalName)} · ${esc(SITE.businessId)}</p>
        </div>
        <div><h4>קנייה</h4>
          <a href="index.html#shop">כל המוצרים</a><a href="prices.html">מחירון</a><a href="shipping.html">משלוחים וזמני אספקה</a><a href="returns.html">ביטולים והחזרות</a>
        </div>
        <div><h4>מידע</h4>
          <a href="terms.html">תקנון האתר</a><a href="privacy.html">מדיניות פרטיות</a><a href="accessibility.html">הצהרת נגישות</a><a href="index.html#faq">שאלות נפוצות</a>
        </div>
        <div><h4>יצירת קשר</h4>
          <a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">וואטסאפ</a>
          <span>${esc(SITE.email)}</span><span>${esc(SITE.phoneDisplay)}</span>
        </div>
      </div>
      <div class="container footer__copy">© 2026 ${SITE.brand}. כל הזכויות שמורות.</div>
    </footer>`;

  // מילוי פרטי העסק בעמודים המשפטיים
  $$("[data-site]").forEach((el) => { el.textContent = SITE[el.dataset.site]; });
}

document.addEventListener("DOMContentLoaded", renderChrome);
