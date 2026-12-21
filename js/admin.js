/* ==========================================================
   YULE Cosméticos · Panel de administración

   IMPORTANTE: esta página es estática. El acceso con contraseña
   solo evita que alguien edite por error; no es seguridad real,
   porque el código es visible en el navegador. Lo que protege el
   catálogo es que los cambios NO se publican hasta que subes el
   archivo catalog.js a tu hosting.
   ========================================================== */
(() => {
  "use strict";

  /* Usuario y huella (SHA-256) de la contraseña.
     La contraseña inicial es la que venía en la versión anterior.
     Para cambiarla usa el recuadro «Contraseña» del panel. */
  const ADMIN_USER = "admin";
  const ADMIN_PASS_HASH = "c002c0458f2f14e48605c6e6a40ff8156f7746ed644757f6811cdbc3799f12a7";

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const formatCOP = (v) => money.format(v).replace(/\u00a0/g, " ");

  let toastTimer;
  const showToast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  };

  const sha256 = async (text) => {
    if (!window.crypto || !crypto.subtle) throw new Error("no-crypto");
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  /* ---------- Datos ---------- */
  let list = [];            /* borrador de trabajo */
  let currentImage = "";    /* foto (data URL) del formulario */

  const loadList = () => {
    list = readDraft() || getPublished();
  };

  const persist = () => {
    if (!writeDraft(list)) {
      showToast("No se pudo guardar el borrador: el navegador se quedó sin espacio. Prueba con fotos más livianas.");
      return false;
    }
    return true;
  };

  const sig = (p) => JSON.stringify(normalizeProduct(p));
  const diffCount = () => {
    const pub = new Map(getPublished().map((p) => [p.id, sig(p)]));
    let n = 0;
    list.forEach((p) => { if (pub.get(p.id) !== sig(p)) n += 1; });
    pub.forEach((_, id) => { if (!list.some((p) => p.id === id)) n += 1; });
    return n;
  };

  /* ---------- Acceso ---------- */
  const checkAuth = () => {
    const logged = isAdminSession();
    $("#adminLoginView").hidden = logged;
    $("#adminDashboardView").hidden = !logged;
    if (logged) {
      loadList();
      renderAll();
    }
  };

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#loginError");
    err.textContent = "";
    try {
      const hash = await sha256($("#loginPass").value);
      const ok = $("#loginUser").value.trim() === ADMIN_USER && hash === ADMIN_PASS_HASH;
      if (!ok) {
        await new Promise((r) => setTimeout(r, 700));
        err.textContent = "Usuario o contraseña incorrectos.";
        return;
      }
      startAdminSession();
      $("#loginPass").value = "";
      checkAuth();
    } catch (ex) {
      err.textContent = "Este navegador no permite validar la contraseña. Abre el panel desde https:// o desde un servidor local.";
    }
  });

  $("#logoutBtn").addEventListener("click", () => {
    endAdminSession();
    checkAuth();
  });

  /* ---------- Foto JPG (se reduce antes de guardar) ---------- */
  const MAX_SIDE = 1000;
  const processJpg = (file) =>
    new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad-image")); };
      img.src = url;
    });

  const showPreview = () => {
    $("#imagePreview").src = currentImage;
    $("#imagePreviewBox").hidden = !currentImage;
  };

  $("#prodImage").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isJpg = file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name);
    if (!isJpg) {
      showToast("Solo se permiten archivos JPG o JPEG.");
      e.target.value = "";
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      showToast("La foto pesa más de 12 MB. Elige una más liviana.");
      e.target.value = "";
      return;
    }
    try {
      currentImage = await processJpg(file);
      showPreview();
      showToast("Foto cargada y optimizada");
    } catch (ex) {
      showToast("No se pudo leer la imagen. Prueba con otro JPG.");
      e.target.value = "";
    }
  });

  $("#removeImgBtn").addEventListener("click", () => {
    currentImage = "";
    $("#prodImage").value = "";
    showPreview();
  });

  /* ---------- Render ---------- */
  const renderPublish = () => {
    const n = diffCount();
    const bar = $("#publishBar");
    bar.classList.toggle("clean", n === 0);
    $("#publishBtn").disabled = n === 0;
    $("#discardBtn").disabled = n === 0;
    $("#publishText").innerHTML =
      n === 0
        ? `<strong>Todo publicado.</strong> Lo que ves aquí es lo mismo que ven tus clientes.`
        : `<strong>${n} ${n === 1 ? "cambio" : "cambios"} sin publicar.</strong> Tus clientes todavía no los ven. Revisa con «Vista previa», pulsa «Publicar cambios» y reemplaza el archivo <code>js/catalog.js</code> en tu hosting por el que se descarga.`;
  };

  const renderList = () => {
    $("#statTotal").textContent = list.length;
    $("#statFeatured").textContent = list.filter((p) => p.featured).length;
    $("#statImages").textContent = list.filter((p) => p.image).length;

    const pubIds = new Set(getPublished().map((p) => p.id));
    const pubSig = new Map(getPublished().map((p) => [p.id, sig(p)]));

    $("#adminProductList").innerHTML = list.length
      ? list
          .map((p) => {
            const state = !pubIds.has(p.id) ? "Nuevo" : pubSig.get(p.id) !== sig(p) ? "Editado" : "";
            return `
        <tr>
          <td><div class="table-thumb" style="--tint:${p.tint}"><span class="art-slot">${ART.visual(p, 0)}</span></div></td>
          <td>
            <strong>${esc(p.name)}</strong>${state ? `<span class="tag">${state}</span>` : ""}
            <div class="row-meta">${esc(CATEGORIES[p.category])}${p.featured ? " · Destacado" : ""}</div>
          </td>
          <td>${formatCOP(p.price)}</td>
          <td>
            <div class="row-actions">
              <button class="btn btn-outline btn-sm" data-action="edit" data-id="${p.id}">Editar</button>
              <button class="btn btn-danger btn-sm" data-action="delete" data-id="${p.id}">Eliminar</button>
            </div>
          </td>
        </tr>`;
          })
          .join("")
      : `<tr><td colspan="4" style="color:var(--muted);padding:28px 12px">No hay productos. Crea el primero con el formulario.</td></tr>`;
  };

  const renderAll = () => {
    renderList();
    renderPublish();
  };

  /* ---------- Formulario ---------- */
  const resetForm = () => {
    $("#productForm").reset();
    $("#prodId").value = "";
    $("#formTitle").textContent = "Nuevo producto";
    $("#saveProdBtn").textContent = "Guardar en borrador";
    $("#cancelEditBtn").hidden = true;
    $("#formError").textContent = "";
    currentImage = "";
    showPreview();
  };
  $("#cancelEditBtn").addEventListener("click", resetForm);

  const parseShades = (text) => {
    const out = [];
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const m = line.match(/^(.*?)[\s,;:\-–]*(#[0-9a-f]{6})$/i);
      if (!m || !m[1].trim()) {
        return { error: `Revisa esta línea de tonos: «${line}». El formato es: Nombre #A1B2C3` };
      }
      out.push({ name: m[1].trim(), hex: m[2].toUpperCase() });
    }
    return { shades: out };
  };

  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#formError");
    err.textContent = "";

    const name = $("#prodName").value.trim();
    const price = Math.round(Number($("#prodPrice").value));
    const desc = $("#prodDesc").value.trim();
    if (!name || !desc) { err.textContent = "Completa el nombre y la descripción."; return; }
    if (!(price > 0)) { err.textContent = "Escribe un precio mayor a cero."; return; }

    const parsed = parseShades($("#prodShades").value);
    if (parsed.error) { err.textContent = parsed.error; return; }

    const payload = {
      name,
      category: $("#prodCategory").value,
      price,
      size: $("#prodSize").value.trim(),
      desc,
      shades: parsed.shades,
      featured: $("#prodFeatured").checked,
      image: currentImage
    };

    const idVal = $("#prodId").value;
    if (idVal) {
      const i = list.findIndex((p) => p.id === Number(idVal));
      if (i !== -1) {
        /* Se conserva lo que el formulario no toca (modo de uso, colores internos, etc.) */
        const old = list[i];
        const categoryChanged = old.category !== payload.category;
        list[i] = normalizeProduct({
          ...old,
          ...payload,
          short: "",
          art: categoryChanged ? CATEGORY_ART[payload.category] : old.art,
          tint: categoryChanged ? CATEGORY_TINT[payload.category] : old.tint
        });
      }
    } else {
      const id = list.length ? Math.max(...list.map((p) => p.id)) + 1 : 1;
      list.unshift(normalizeProduct({ id, ...payload }));
    }

    const wasEdit = Boolean(idVal);
    if (!persist()) return;
    resetForm();
    renderAll();
    showToast(wasEdit ? "Producto actualizado en el borrador" : "Producto agregado al borrador");
  });

  const editProduct = (id) => {
    const p = list.find((x) => x.id === id);
    if (!p) return;
    $("#prodId").value = p.id;
    $("#prodName").value = p.name;
    $("#prodCategory").value = p.category;
    $("#prodPrice").value = p.price;
    $("#prodSize").value = p.size;
    $("#prodDesc").value = p.desc;
    $("#prodShades").value = p.shades.map((s) => `${s.name} ${s.hex}`).join("\n");
    $("#prodFeatured").checked = p.featured;
    $("#prodImage").value = "";
    currentImage = p.image || "";
    showPreview();
    $("#formTitle").textContent = "Editar producto";
    $("#saveProdBtn").textContent = "Actualizar en borrador";
    $("#cancelEditBtn").hidden = false;
    $("#formError").textContent = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    $("#prodName").focus({ preventScroll: true });
  };

  const deleteProduct = (id) => {
    const p = list.find((x) => x.id === id);
    if (!p || !confirm(`¿Eliminar «${p.name}» del borrador? Seguirá visible en la tienda hasta que publiques.`)) return;
    list = list.filter((x) => x.id !== id);
    if (!persist()) return;
    if (Number($("#prodId").value) === id) resetForm();
    renderAll();
    showToast("Producto eliminado del borrador");
  };

  $("#adminProductList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.action === "edit") editProduct(id);
    if (b.dataset.action === "delete") deleteProduct(id);
  });

  /* ---------- Publicar, descartar, respaldo ---------- */
  const download = (name, text, type) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  $("#publishBtn").addEventListener("click", () => {
    if (!list.length) {
      showToast("No puedes publicar un catálogo vacío.");
      return;
    }
    const header = `/* ==========================================================
   YULE Cosméticos · Catálogo PUBLICADO
   Generado desde el panel el ${new Date().toLocaleString("es-CO")}.
   Reemplaza este archivo en la carpeta js/ de tu hosting.
   ========================================================== */

`;
    const code = `${header}const CATALOG = ${JSON.stringify(list, null, 2)};\n`;
    download("catalog.js", code, "text/javascript");
    const mb = code.length / (1024 * 1024);
    showToast(
      mb > 3
        ? `catalog.js pesa ${mb.toFixed(1)} MB: conviene usar menos fotos o más livianas. Súbelo a js/catalog.js.`
        : "Se descargó catalog.js. Súbelo a la carpeta js/ de tu hosting para publicar."
    );
  });

  $("#discardBtn").addEventListener("click", () => {
    if (!confirm("¿Descartar el borrador? Se perderán los cambios sin publicar y volverás al catálogo publicado.")) return;
    clearDraft();
    loadList();
    resetForm();
    renderAll();
    showToast("Borrador descartado");
  });

  $("#exportJsonBtn").addEventListener("click", () => {
    download("yule-catalogo-respaldo.json", JSON.stringify(list, null, 2), "application/json");
  });

  $("#importJson").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data) || !data.length || !data.every((p) => p && p.name && Number(p.id))) throw new Error("formato");
      if (!confirm(`Se cargarán ${data.length} productos en el borrador y reemplazarán los actuales. ¿Continuar?`)) return;
      list = data.map(normalizeProduct);
      if (!persist()) return;
      resetForm();
      renderAll();
      showToast("Respaldo cargado en el borrador");
    } catch (ex) {
      showToast("Ese archivo no es un respaldo válido del catálogo.");
    }
  });

  /* ---------- Cambiar contraseña ---------- */
  $("#hashBtn").addEventListener("click", async () => {
    const out = $("#hashOut");
    const pass = $("#newPass").value;
    if (pass.length < 8) {
      showToast("Usa una contraseña de al menos 8 caracteres.");
      return;
    }
    try {
      const h = await sha256(pass);
      out.textContent = `const ADMIN_PASS_HASH = "${h}";`;
      out.classList.add("show");
      $("#newPass").value = "";
    } catch (ex) {
      showToast("Este navegador no permite generar la huella.");
    }
  });

  /* Si se edita en otra pestaña */
  window.addEventListener("storage", (e) => {
    if (e.key === DRAFT_KEY && isAdminSession()) {
      loadList();
      renderAll();
    }
  });

  checkAuth();
})();

