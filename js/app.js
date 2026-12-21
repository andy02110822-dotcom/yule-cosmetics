/* ==========================================================
   YULE Cosméticos · Tienda
   ========================================================== */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const formatCOP = (v) => money.format(v).replace(/\u00a0/g, " ");
  const normalize = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  /* ---------- Estado ---------- */
  const CART_KEY = "yule.bag.v2";
  let PRODUCTS = getProducts();
  const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));

  const state = {
    cart: [],            /* { id, shade, qty } */
    coupon: null,
    category: "todos",
    search: "",
    sort: "destacados",
    shade: {},           /* id -> índice de tono elegido */
    quiz: { step: 0, answers: {} },
    modalId: null
  };

  const loadCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "null");
      if (saved && Array.isArray(saved.cart)) {
        state.cart = saved.cart
          .filter((l) => byId(l.id) && l.qty > 0)
          .map((l) => ({ id: Number(l.id), shade: Number(l.shade) || 0, qty: Math.min(20, Number(l.qty)) }));
        state.coupon = COUPONS[saved.coupon] ? saved.coupon : null;
      }
    } catch (e) { /* almacenamiento no disponible */ }
  };
  const saveCart = () => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify({ cart: state.cart, coupon: state.coupon }));
    } catch (e) { /* almacenamiento no disponible */ }
  };

  /* ---------- Utilidades de interfaz ---------- */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer;
  const showToast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  };

  const waLink = (text) => {
    const n = String(STORE.whatsapp).replace(/\D/g, "");
    const configured = n && !/0{7,}/.test(n);
    return `https://wa.me/${configured ? n : ""}?text=${encodeURIComponent(text)}`;
  };

  const fillStoreData = () => {
    $$("[data-fill]").forEach((el) => {
      const k = el.dataset.fill;
      if (k === "freeShip") el.textContent = formatCOP(STORE.freeShippingMin);
      if (k === "count") el.textContent = PRODUCTS.length;
      if (k === "min10") el.textContent = formatCOP(COUPONS.YULE10.min);
      if (k === "schedule") el.textContent = STORE.schedule;
      if (k === "email") {
        el.textContent = STORE.email;
        if (el.tagName === "A") el.href = `mailto:${STORE.email}`;
      }
      if (k === "whatsapp") {
        el.textContent = STORE.whatsappDisplay;
        if (el.tagName === "A") el.href = waLink("Hola YULE, quisiera más información.");
      }
    });
  };

  /* ---------- Navegación (con hash, funciona el botón Atrás) ---------- */
  const VIEWS = {
    inicio: "YULE Cosméticos · Alta cosmética botánica",
    catalogo: "Catálogo · YULE Cosméticos",
    rutinas: "Diagnóstico de piel · YULE Cosméticos",
    nosotros: "Nosotros · YULE Cosméticos",
    promociones: "Beneficios y códigos · YULE Cosméticos",
    contacto: "Contacto · YULE Cosméticos"
  };

  const showView = (id) => {
    if (!VIEWS[id]) id = "inicio";
    $$(".view-section").forEach((s) => s.classList.toggle("active", s.id === `view-${id}`));
    $$(".nav-link").forEach((l) => {
      const on = l.dataset.nav === id;
      l.classList.toggle("active", on);
      if (on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    document.title = VIEWS[id];
    closeMobileNav();
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const navigateTo = (id) => {
    if (location.hash === `#${id}`) showView(id);
    else location.hash = id;
  };

  window.addEventListener("hashchange", () => showView(location.hash.slice(1)));

  const closeMobileNav = () => {
    $("#mainNav").classList.remove("open");
    $("#mobileMenuBtn").setAttribute("aria-expanded", "false");
  };

  /* ---------- Tarjetas de producto ---------- */
  const shadeIndex = (p) => Math.min(state.shade[p.id] || 0, Math.max(0, p.shades.length - 1));

  const swatchesHTML = (p) => {
    if (p.shades.length < 2) return "";
    const idx = shadeIndex(p);
    return `
      <div class="swatches" role="group" aria-label="Tonos de ${esc(p.name)}">
        ${p.shades
          .map(
            (s, i) => `<button type="button" class="swatch${i === idx ? " selected" : ""}" style="--c:${s.hex}"
              data-action="shade" data-id="${p.id}" data-shade="${i}"
              aria-label="${esc(s.name)}" aria-pressed="${i === idx}" title="${esc(s.name)}"></button>`
          )
          .join("")}
        <span class="shade-name">${esc(p.shades[idx].name)}</span>
      </div>`;
  };

  const cardHTML = (p) => `
    <article class="product-card" data-id="${p.id}">
      <button type="button" class="product-art" style="--tint:${p.tint}" data-action="quick" data-id="${p.id}"
        aria-label="Ver detalles de ${esc(p.name)}">
        <span class="art-slot">${ART.visual(p, shadeIndex(p))}</span>
        <span class="art-hint">Vista rápida</span>
      </button>
      <div class="product-info">
        <p class="product-cat">${esc(CATEGORIES[p.category])}${p.size ? ` · ${esc(p.size)}` : ""}</p>
        <h3 class="product-title">${esc(p.name)}</h3>
        <p class="product-short">${esc(p.short)}</p>
        <p class="product-price">${formatCOP(p.price)}</p>
        ${swatchesHTML(p)}
        <button type="button" class="btn btn-primary btn-block" data-action="add" data-id="${p.id}">Agregar a la bolsa</button>
      </div>
    </article>`;

  const renderFeatured = () => {
    const list = PRODUCTS.filter((p) => p.featured);
    $("#featuredGrid").innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="empty-note">Pronto verás aquí nuestros favoritos.</p>`;
  };

  const renderCategories = () => {
    const tiles = Object.keys(CATEGORIES)
      .map((key) => {
        const items = PRODUCTS.filter((p) => p.category === key);
        if (!items.length) return "";
        const rep = items.find((p) => p.featured) || items[0];
        return `
          <button type="button" class="category-tile" data-goto-cat="${key}">
            <span class="category-art" style="--tint:${rep.tint}"><span class="art-slot">${ART.visual(rep, 0)}</span></span>
            <span class="category-label">${esc(CATEGORIES[key])}</span>
            <span class="category-count">${items.length} ${items.length === 1 ? "producto" : "productos"}</span>
          </button>`;
      })
      .join("");
    $("#categoryGrid").innerHTML = tiles;
  };

  const renderCatalog = () => {
    const q = normalize(state.search.trim());
    let list = PRODUCTS.filter((p) => {
      const okCat = state.category === "todos" || p.category === state.category;
      const okText = !q || normalize(`${p.name} ${p.desc} ${CATEGORIES[p.category]}`).includes(q);
      return okCat && okText;
    });

    const sorters = {
      destacados: (a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id,
      "precio-asc": (a, b) => a.price - b.price,
      "precio-desc": (a, b) => b.price - a.price,
      nombre: (a, b) => a.name.localeCompare(b.name, "es")
    };
    list = list.sort(sorters[state.sort] || sorters.destacados);

    $("#resultCount").textContent = `${list.length} ${list.length === 1 ? "producto" : "productos"}`;
    $("#catalogGrid").innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<div class="empty-note">
           <p>No encontramos productos con ese criterio.</p>
           <button type="button" class="link-btn" data-action="clear-filters">Limpiar filtros</button>
         </div>`;
  };

  const syncFilterButtons = () => {
    $$(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === state.category));
  };

  /* Cambia el tono en todas las tarjetas visibles y en la vista rápida */
  const refreshShade = (id) => {
    const p = byId(id);
    if (!p) return;
    const idx = shadeIndex(p);
    $$(`.product-card[data-id="${p.id}"]`).forEach((card) => {
      $(".art-slot", card).innerHTML = ART.visual(p, idx);
      $$(".swatch", card).forEach((b, i) => {
        b.classList.toggle("selected", i === idx);
        b.setAttribute("aria-pressed", String(i === idx));
      });
      const name = $(".shade-name", card);
      if (name) name.textContent = p.shades[idx].name;
    });
    if (state.modalId === p.id) renderModal(p);
  };

  /* ---------- Vista rápida ---------- */
  let lastFocus = null;
  const lockScroll = (on) => document.body.classList.toggle("no-scroll", on);

  const renderModal = (p) => {
    const idx = shadeIndex(p);
    $("#modalBody").innerHTML = `
      <div class="quick">
        <div class="quick-art" style="--tint:${p.tint}"><span class="art-slot">${ART.visual(p, idx)}</span></div>
        <div class="quick-info">
          <p class="eyebrow">${esc(CATEGORIES[p.category])}</p>
          <h2 id="modalTitle">${esc(p.name)}</h2>
          <p class="quick-price">${formatCOP(p.price)}</p>
          <p class="quick-desc">${esc(p.desc)}</p>
          ${p.shades.length > 1 ? swatchesHTML(p) : ""}
          ${
            p.pans && p.pans.length
              ? `<div class="pans"><span>Tonos incluidos</span>${p.pans.map((c) => `<i style="background:${c}"></i>`).join("")}</div>`
              : ""
          }
          <dl class="quick-meta">
            ${p.size ? `<div><dt>Presentación</dt><dd>${esc(p.size)}</dd></div>` : ""}
            ${p.use ? `<div><dt>Modo de uso</dt><dd>${esc(p.use)}</dd></div>` : ""}
          </dl>
          <button type="button" class="btn btn-primary btn-block" data-action="add" data-id="${p.id}" data-close-modal="1">Agregar a la bolsa</button>
        </div>
      </div>`;
  };

  const openModal = (id) => {
    const p = byId(id);
    if (!p) return;
    lastFocus = document.activeElement;
    state.modalId = p.id;
    renderModal(p);
    $("#productModal").hidden = false;
    lockScroll(true);
    $(".modal-panel").focus();
  };

  const closeModal = () => {
    if ($("#productModal").hidden) return;
    $("#productModal").hidden = true;
    state.modalId = null;
    if (!isCartOpen()) lockScroll(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  /* ---------- Bolsa ---------- */
  const isCartOpen = () => $("#cartDrawer").classList.contains("open");

  const openCart = () => {
    if (isCartOpen()) return;
    lastFocus = document.activeElement;
    const d = $("#cartDrawer");
    d.classList.add("open");
    d.setAttribute("aria-hidden", "false");
    $("#drawerOverlay").hidden = false;
    lockScroll(true);
    $("#closeCartBtn").focus();
  };

  const closeCart = () => {
    if (!isCartOpen()) return;
    const d = $("#cartDrawer");
    d.classList.remove("open");
    d.setAttribute("aria-hidden", "true");
    $("#drawerOverlay").hidden = true;
    lockScroll(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  const lineKey = (l) => `${l.id}:${l.shade}`;

  const addToCart = (id, shade) => {
    const p = byId(id);
    if (!p) return;
    const sh = shade ?? shadeIndex(p);
    const line = state.cart.find((l) => l.id === p.id && l.shade === sh);
    if (line) line.qty = Math.min(20, line.qty + 1);
    else state.cart.push({ id: p.id, shade: sh, qty: 1 });
    renderCart();
    showToast(`${p.name} se agregó a tu bolsa`);
  };

  const changeQty = (key, delta) => {
    const line = state.cart.find((l) => lineKey(l) === key);
    if (!line) return;
    line.qty = Math.min(20, line.qty + delta);
    if (line.qty <= 0) state.cart = state.cart.filter((l) => l !== line);
    renderCart();
  };

  const cartMath = () => {
    let subtotal = 0;
    state.cart.forEach((l) => {
      const p = byId(l.id);
      if (p) subtotal += p.price * l.qty;
    });
    const c = state.coupon ? COUPONS[state.coupon] : null;
    const discount = c ? Math.round(subtotal * c.pct) : 0;
    return { subtotal, discount, total: subtotal - discount, freeShip: subtotal >= STORE.freeShippingMin };
  };

  const setCouponMsg = (msg, ok) => {
    const el = $("#couponMsg");
    el.textContent = msg || "";
    el.classList.toggle("ok", Boolean(ok));
  };

  const renderCart = () => {
    state.cart = state.cart.filter((l) => byId(l.id));
    const count = state.cart.reduce((n, l) => n + l.qty, 0);
    $("#cartCount").textContent = count;
    $("#openCartBtn").setAttribute("aria-label", `Abrir bolsa de compras, ${count} ${count === 1 ? "producto" : "productos"}`);

    const itemsEl = $("#cartItems");
    const totalsEl = $("#cartTotals");
    const shipEl = $("#shippingBar");
    const hasItems = state.cart.length > 0;

    $("#cartFooter").classList.toggle("is-empty", !hasItems);

    if (!hasItems) {
      state.coupon = null;
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <p>Tu bolsa está vacía.</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="close-cart-go" data-nav="catalogo">Ver catálogo</button>
        </div>`;
      totalsEl.innerHTML = "";
      shipEl.innerHTML = `<p>Envío cortesía desde ${formatCOP(STORE.freeShippingMin)}</p>`;
      setCouponMsg("");
      saveCart();
      return;
    }

    /* Si ya no se cumple el mínimo del código, se retira */
    let subtotalNow = 0;
    state.cart.forEach((l) => { subtotalNow += byId(l.id).price * l.qty; });
    if (state.coupon && subtotalNow < COUPONS[state.coupon].min) {
      setCouponMsg(`El código ${state.coupon} se retiró: aplica desde ${formatCOP(COUPONS[state.coupon].min)}.`);
      state.coupon = null;
    }

    itemsEl.innerHTML = state.cart
      .map((l) => {
        const p = byId(l.id);
        const shade = p.shades.length > 1 ? p.shades[l.shade] : null;
        const key = lineKey(l);
        return `
          <div class="cart-item">
            <div class="cart-thumb" style="--tint:${p.tint}"><span class="art-slot">${ART.visual(p, l.shade)}</span></div>
            <div class="cart-item-body">
              <p class="cart-item-name">${esc(p.name)}</p>
              ${shade ? `<p class="cart-item-shade"><i style="background:${shade.hex}"></i>${esc(shade.name)}</p>` : ""}
              <div class="qty-controls">
                <button type="button" data-action="qty" data-key="${key}" data-delta="-1" aria-label="Quitar una unidad">−</button>
                <span aria-label="Cantidad">${l.qty}</span>
                <button type="button" data-action="qty" data-key="${key}" data-delta="1" aria-label="Agregar una unidad">+</button>
              </div>
            </div>
            <div class="cart-item-side">
              <span>${formatCOP(p.price * l.qty)}</span>
              <button type="button" class="link-btn" data-action="remove" data-key="${key}">Quitar</button>
            </div>
          </div>`;
      })
      .join("");

    const m = cartMath();
    const remaining = STORE.freeShippingMin - m.subtotal;
    const pct = Math.min(100, Math.round((m.subtotal / STORE.freeShippingMin) * 100));
    shipEl.innerHTML = `
      <p>${remaining <= 0 ? "Tienes envío cortesía en este pedido." : `Te faltan ${formatCOP(remaining)} para el envío cortesía.`}</p>
      <div class="ship-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>`;

    $("#couponBlock").classList.toggle("has-coupon", Boolean(state.coupon));
    totalsEl.innerHTML = `
      <div><span>Subtotal</span><span>${formatCOP(m.subtotal)}</span></div>
      ${
        state.coupon
          ? `<div class="discount"><span>Código ${esc(state.coupon)} <button type="button" class="link-btn" data-action="remove-coupon">Quitar</button></span><span>−${formatCOP(m.discount)}</span></div>`
          : ""
      }
      <div><span>Envío</span><span>${m.freeShip ? "Cortesía" : "Se confirma al pedir"}</span></div>
      <div class="total"><span>Total</span><span>${formatCOP(m.total)}</span></div>`;
    saveCart();
  };

  const applyCoupon = () => {
    const input = $("#couponInput");
    const code = input.value.trim().toUpperCase();
    const c = COUPONS[code];
    if (!code) return setCouponMsg("Escribe un código.");
    if (!c) return setCouponMsg("Ese código no es válido.");
    if (!state.cart.length) return setCouponMsg("Agrega productos para usar un código.");
    const { subtotal } = cartMath();
    if (subtotal < c.min) {
      return setCouponMsg(`${code} aplica desde ${formatCOP(c.min)}. Te faltan ${formatCOP(c.min - subtotal)}.`);
    }
    state.coupon = code;
    input.value = "";
    renderCart();
    setCouponMsg(`Código ${code} aplicado: ${Math.round(c.pct * 100)}% de descuento.`, true);
  };

  const checkout = () => {
    if (!state.cart.length) return showToast("Agrega al menos un producto");
    const m = cartMath();
    const lines = state.cart.map((l) => {
      const p = byId(l.id);
      const sh = p.shades.length > 1 ? ` · ${p.shades[l.shade].name}` : "";
      return `• ${l.qty} × ${p.name}${sh} — ${formatCOP(p.price * l.qty)}`;
    });
    const msg = [
      "Hola YULE, quiero hacer este pedido:",
      "",
      ...lines,
      "",
      `Subtotal: ${formatCOP(m.subtotal)}`,
      ...(state.coupon ? [`Descuento (${state.coupon}): −${formatCOP(m.discount)}`] : []),
      `Envío: ${m.freeShip ? "cortesía" : "por confirmar"}`,
      `Total: ${formatCOP(m.total)}`,
      "",
      "Nombre:",
      "Ciudad y dirección de envío:"
    ].join("\n");
    window.open(waLink(msg), "_blank", "noopener");
    showToast("Abrimos WhatsApp con tu pedido listo para enviar");
  };

  /* ---------- Diagnóstico ---------- */
  const QUIZ = [
    {
      key: "tipo",
      title: "¿Cómo describirías la tendencia principal de tu piel?",
      options: [["seca", "Seca o deshidratada"], ["mixta", "Mixta o con brillo en zona T"], ["sensible", "Sensible o reactiva"]]
    },
    {
      key: "meta",
      title: "¿Cuál es tu objetivo prioritario en este momento?",
      options: [
        ["luminosidad", "Luminosidad e hidratación profunda"],
        ["color", "Acabado de maquillaje natural y elegante"],
        ["calma", "Calmar y fortalecer la barrera cutánea"]
      ]
    },
    {
      key: "momento",
      title: "¿Qué momento del día priorizas para tu ritual?",
      options: [["dia", "Mañana: frescura y protección"], ["noche", "Noche: reparación intensiva"], ["ambos", "Ambos momentos"]]
    }
  ];

  /* ids de producto por objetivo y momento */
  const RITUALES = {
    luminosidad: { dia: [8, 6], noche: [1, 5], ambos: [8, 1, 6] },
    color: { dia: [3, 6, 2], noche: [4, 7, 2], ambos: [3, 4, 2] },
    calma: { dia: [8, 3], noche: [1, 8], ambos: [8, 1, 5] }
  };
  const CONSEJO = {
    seca: "Con piel seca, prioriza texturas cremosas y repite la hidratación por la noche.",
    mixta: "Con piel mixta conviene usar capas ligeras y poner más producto en las zonas secas.",
    sensible: "Si tu piel es reactiva, prueba un producto nuevo a la vez y primero en una zona pequeña."
  };
  const CHIPS = {
    tipo: { seca: "Piel seca", mixta: "Piel mixta", sensible: "Piel sensible" },
    meta: { luminosidad: "Luminosidad", color: "Maquillaje natural", calma: "Calma" },
    momento: { dia: "Mañana", noche: "Noche", ambos: "Mañana y noche" }
  };

  const quizPicks = () => {
    const a = state.quiz.answers;
    let ids = (RITUALES[a.meta] && RITUALES[a.meta][a.momento] || []).slice();
    if (a.tipo === "seca" && ids.length < 3 && !ids.includes(5)) ids.push(5);
    if (a.tipo === "sensible" && ids.length < 3 && !ids.includes(8)) ids.push(8);
    let picks = ids.map(byId).filter(Boolean);
    if (!picks.length) picks = PRODUCTS.filter((p) => p.featured).slice(0, 2);
    return picks;
  };

  const renderQuiz = () => {
    const q = state.quiz;
    const box = $("#quizContainer");

    if (q.step < QUIZ.length) {
      const s = QUIZ[q.step];
      box.innerHTML = `
        <div class="quiz-top">
          <p class="quiz-progress">Paso 0${q.step + 1} / 0${QUIZ.length}</p>
          ${q.step > 0 ? `<button type="button" class="link-btn" data-action="quiz-back">← Volver</button>` : ""}
        </div>
        <div class="quiz-bar" aria-hidden="true"><span style="width:${(q.step / QUIZ.length) * 100}%"></span></div>
        <h3>${s.title}</h3>
        <div class="quiz-options">
          ${s.options
            .map(
              ([v, l]) =>
                `<button type="button" class="quiz-opt${q.answers[s.key] === v ? " selected" : ""}" data-action="quiz-opt" data-key="${s.key}" data-val="${v}">${l}</button>`
            )
            .join("")}
        </div>`;
      return;
    }

    const a = q.answers;
    const picks = quizPicks();
    const total = picks.reduce((n, p) => n + p.price, 0);
    box.innerHTML = `
      <div class="quiz-top"><p class="quiz-progress">Tu recomendación</p>
        <button type="button" class="link-btn" data-action="quiz-back">← Volver</button></div>
      <div class="quiz-bar" aria-hidden="true"><span style="width:100%"></span></div>
      <h3>Tu ritual YULE</h3>
      <div class="chips">
        <span>${CHIPS.tipo[a.tipo]}</span><span>${CHIPS.meta[a.meta]}</span><span>${CHIPS.momento[a.momento]}</span>
      </div>
      <ul class="rec-list">
        ${picks
          .map(
            (p) => `
          <li class="rec-item">
            <div class="cart-thumb" style="--tint:${p.tint}"><span class="art-slot">${ART.visual(p, 0)}</span></div>
            <div><p class="rec-name">${esc(p.name)}</p><p class="rec-why">${esc(p.short)}</p></div>
            <span class="rec-price">${formatCOP(p.price)}</span>
          </li>`
          )
          .join("")}
      </ul>
      <p class="rec-tip">${CONSEJO[a.tipo]}</p>
      <div class="quiz-actions">
        <button type="button" class="btn btn-primary" data-action="quiz-add">Agregar ritual · ${formatCOP(total)}</button>
        <button type="button" class="btn btn-outline" data-action="quiz-restart">Repetir diagnóstico</button>
      </div>`;
  };

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    const goCat = e.target.closest("[data-goto-cat]");
    if (goCat) {
      state.category = goCat.dataset.gotoCat;
      state.search = "";
      $("#searchInput").value = "";
      syncFilterButtons();
      renderCatalog();
      navigateTo("catalogo");
      return;
    }

    const el = e.target.closest("[data-action]");
    const nav = e.target.closest("[data-nav]");

    if (el && el.dataset.action === "close-cart-go") closeCart();

    if (nav) {
      e.preventDefault();
      navigateTo(nav.dataset.nav);
      return;
    }
    if (!el) return;

    const { action, id, key } = el.dataset;
    switch (action) {
      case "quick": openModal(id); break;
      case "add":
        addToCart(Number(id));
        if (el.dataset.closeModal) closeModal();
        break;
      case "shade":
        state.shade[Number(id)] = Number(el.dataset.shade);
        refreshShade(id);
        break;
      case "qty": changeQty(key, Number(el.dataset.delta)); break;
      case "remove":
        state.cart = state.cart.filter((l) => lineKey(l) !== key);
        renderCart();
        break;
      case "remove-coupon":
        state.coupon = null;
        renderCart();
        setCouponMsg("");
        break;
      case "clear-filters":
        state.category = "todos";
        state.search = "";
        $("#searchInput").value = "";
        syncFilterButtons();
        renderCatalog();
        break;
      case "quiz-opt":
        state.quiz.answers[key] = el.dataset.val;
        state.quiz.step += 1;
        renderQuiz();
        break;
      case "quiz-back":
        state.quiz.step = Math.max(0, state.quiz.step - 1);
        renderQuiz();
        break;
      case "quiz-restart":
        state.quiz = { step: 0, answers: {} };
        renderQuiz();
        break;
      case "quiz-add":
        quizPicks().forEach((p) => addToCart(p.id, 0));
        openCart();
        break;
    }
  });

  $("#mobileMenuBtn").addEventListener("click", () => {
    const nav = $("#mainNav");
    const open = nav.classList.toggle("open");
    $("#mobileMenuBtn").setAttribute("aria-expanded", String(open));
  });

  $("#filterTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.category = btn.dataset.category;
    syncFilterButtons();
    renderCatalog();
  });

  $("#searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderCatalog();
  });
  $("#sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  $("#openCartBtn").addEventListener("click", openCart);
  $("#closeCartBtn").addEventListener("click", closeCart);
  $("#drawerOverlay").addEventListener("click", closeCart);
  $("#closeModalBtn").addEventListener("click", closeModal);
  $("#productModal").addEventListener("click", (e) => {
    if (e.target.id === "productModal") closeModal();
  });

  $("#applyCouponBtn").addEventListener("click", applyCoupon);
  $("#couponInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyCoupon();
  });
  $("#checkoutBtn").addEventListener("click", checkout);
  $("#clearCartBtn").addEventListener("click", () => {
    state.cart = [];
    state.coupon = null;
    renderCart();
  });

  /* Teclado: Escape cierra, Tab se queda dentro del diálogo abierto */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#productModal").hidden) closeModal();
      else if (isCartOpen()) closeCart();
      else closeMobileNav();
      return;
    }
    if (e.key !== "Tab") return;
    const layer = !$("#productModal").hidden ? $(".modal-panel") : isCartOpen() ? $("#cartDrawer") : null;
    if (!layer) return;
    const f = $$("button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])", layer).filter(
      (n) => n.offsetParent !== null
    );
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === layer)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* Copiar códigos de descuento */
  $$(".copy-code-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.code;
      try {
        await navigator.clipboard.writeText(code);
      } catch (err) {
        const t = document.createElement("textarea");
        t.value = code;
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        try { document.execCommand("copy"); } catch (e2) { /* sin permiso */ }
        t.remove();
      }
      const small = $("small", btn);
      if (small) {
        small.textContent = "Copiado";
        setTimeout(() => (small.textContent = "Copiar"), 1800);
      }
      showToast(`Código ${code} copiado`);
    });
  });

  /* Contacto: arma el mensaje y abre WhatsApp */
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.reportValidity();
    const msg = [
      "Hola YULE, les escribo desde la página web.",
      "",
      `Nombre: ${form.name.value.trim()}`,
      `Correo: ${form.email.value.trim()}`,
      "",
      form.message.value.trim()
    ].join("\n");
    window.open(waLink(msg), "_blank", "noopener");
    $("#contactFeedback").textContent = "Abrimos WhatsApp con tu mensaje listo. Solo falta que lo envíes.";
    form.reset();
  });

  window.addEventListener("scroll", () => {
    $("#siteHeader").classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  /* Si el borrador cambia en otra pestaña (vista previa) */
  window.addEventListener("storage", (e) => {
    if (e.key === DRAFT_KEY && isPreview()) {
      PRODUCTS = getProducts();
      renderAll();
    }
  });

  /* ---------- Inicio ---------- */
  const renderAll = () => {
    renderFeatured();
    renderCategories();
    renderCatalog();
    renderCart();
    renderQuiz();
  };

  fillStoreData();
  $("#heroArt").innerHTML = ART.hero();
  if (isPreview()) $("#previewBanner").hidden = false;
  loadCart();
  renderAll();
  showView(location.hash.slice(1));
  if (prefersReduced) document.documentElement.classList.add("reduce-motion");
})();
