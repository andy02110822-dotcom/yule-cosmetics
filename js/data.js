/* ==========================================================
   YULE Cosméticos · Configuración y acceso al catálogo
   Los productos publicados están en js/catalog.js
   ========================================================== */

const STORE = {
  name: "YULE Cosméticos",
  /* Número de WhatsApp SIN signos: país + número. Ej: 573001234567 */
  whatsapp: "573000000000",
  whatsappDisplay: "+57 300 000 0000",
  email: "hola@yulecosmeticos.com",
  schedule: "Lunes a sábado, 9:00 a.m. – 6:00 p.m.",
  freeShippingMin: 150000
};

/* Un solo código por pedido. "min" es el subtotal mínimo para usarlo. */
const COUPONS = {
  YULE15: { pct: 0.15, min: 0 },
  YULE10: { pct: 0.10, min: 120000 }
};

const CATEGORIES = {
  rostro: "Rostro",
  labios: "Labios",
  ojos: "Ojos",
  cuidado: "Cuidado"
};

/* Valores por defecto para productos creados desde el panel */
const CATEGORY_TINT = {
  rostro: "#F2E4D8",
  labios: "#F0DCE4",
  ojos: "#E3DCEA",
  cuidado: "#E7DAEE"
};
const CATEGORY_ART = {
  rostro: "foundation",
  labios: "lipstick",
  ojos: "palette",
  cuidado: "serum"
};

/* ---------- Borrador del panel (solo en el navegador de quien administra) ---------- */
const DRAFT_KEY = "yule_catalog_draft_v2";
const LEGACY_KEY = "yule_products_v1"; /* versión anterior del CMS */
const ADMIN_SESSION_KEY = "yule_admin_logged_in";

const HEX_RE = /^#[0-9a-f]{6}$/i;

function normalizeProduct(p) {
  const category = CATEGORIES[p.category] ? p.category : "cuidado";
  const shades = Array.isArray(p.shades)
    ? p.shades.filter((s) => s && typeof s.name === "string" && HEX_RE.test(s.hex || ""))
    : [];
  const desc = String(p.desc || "");
  return {
    id: Number(p.id),
    name: String(p.name || "Producto"),
    category,
    price: Math.max(0, Number(p.price) || 0),
    featured: Boolean(p.featured),
    art: p.art || CATEGORY_ART[category],
    tint: HEX_RE.test(p.tint || "") ? p.tint : CATEGORY_TINT[category],
    size: String(p.size || ""),
    short: String(p.short || (desc.length > 70 ? desc.slice(0, 67).trimEnd() + "…" : desc)),
    desc,
    use: String(p.use || ""),
    shades,
    pans: Array.isArray(p.pans) ? p.pans.filter((c) => HEX_RE.test(c)) : undefined,
    image: typeof p.image === "string" ? p.image : ""
  };
}

/* Convierte el catálogo de la versión anterior del panel */
function migrateLegacy(old) {
  return old
    .filter((p) => p && p.name)
    .map((p) => {
      const base = (typeof CATALOG !== "undefined" ? CATALOG : []).find((c) => c.id === p.id) || {};
      return {
        ...base,
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        desc: p.desc,
        featured: p.featured,
        image: p.image || ""
      };
    });
}

function readDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list.map(normalizeProduct);
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy);
      if (Array.isArray(old) && old.length) return migrateLegacy(old).map(normalizeProduct);
    }
  } catch (e) {
    console.warn("No se pudo leer el borrador:", e);
  }
  return null;
}

function writeDraft(list) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    return false; /* cuota llena o almacenamiento bloqueado */
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch (e) { /* sin acceso a almacenamiento */ }
}

/* La sesión vale 8 horas y se comparte entre pestañas (necesario para la vista previa) */
function isAdminSession() {
  try {
    return Number(localStorage.getItem(ADMIN_SESSION_KEY)) > Date.now();
  } catch (e) {
    return false;
  }
}

function startAdminSession() {
  try { localStorage.setItem(ADMIN_SESSION_KEY, String(Date.now() + 8 * 60 * 60 * 1000)); } catch (e) { /* sin almacenamiento */ }
}

function endAdminSession() {
  try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) { /* sin almacenamiento */ }
}

/* Los clientes siempre ven el catálogo publicado.
   Quien administra puede ver su borrador con index.html?preview=1 */
function isPreview() {
  return isAdminSession() && /[?&]preview=1/.test(location.search);
}

function getPublished() {
  return CATALOG.map(normalizeProduct);
}

function getProducts() {
  if (isPreview()) {
    const draft = readDraft();
    if (draft) return draft;
  }
  return getPublished();
}
