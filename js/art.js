/* ==========================================================
   YULE Cosméticos · Ilustraciones de producto (SVG)
   Cada dibujo usa un lienzo de 240 × 240 y toma el color del
   tono elegido. Los degradados (#cyl, #gold, #ground) están
   definidos una sola vez en index.html.
   ========================================================== */

const ART = (() => {
  const SERIF = "Cormorant Garamond, Georgia, serif";
  const SANS = "Jost, Arial, sans-serif";

  const shadow = (cx = 120, rx = 54) =>
    `<ellipse cx="${cx}" cy="208" rx="${rx}" ry="7" fill="url(#ground)"/>`;

  const label = (cx, y, name) => `
    <text x="${cx}" y="${y}" text-anchor="middle" font-family="${SERIF}" font-size="13" font-weight="600" letter-spacing="3" fill="#3A1A49">YULE</text>
    <line x1="${cx - 13}" y1="${y + 6}" x2="${cx + 13}" y2="${y + 6}" stroke="#B58B5A" stroke-width=".8"/>
    <text x="${cx}" y="${y + 17}" text-anchor="middle" font-family="${SANS}" font-size="5" letter-spacing="1" fill="#6A6270">${name}</text>`;

  const draw = {
    serum: () => `
      ${shadow(120, 56)}
      <path d="M108 80V54c0-14 6-22 12-22s12 8 12 22v26z" fill="#17131A"/>
      <path d="M108 80V54c0-14 6-22 12-22s12 8 12 22v26z" fill="url(#cyl)"/>
      <rect x="100" y="78" width="40" height="16" rx="3" fill="url(#gold)"/>
      <rect x="106" y="92" width="28" height="12" fill="#3A1A49"/>
      <rect x="86" y="102" width="68" height="104" rx="16" fill="#4B2260"/>
      <rect x="86" y="102" width="68" height="104" rx="16" fill="url(#cyl)"/>
      <rect x="95" y="138" width="50" height="50" rx="4" fill="#F7F1EA"/>
      ${label(120, 160, "SÉRUM")}
      <rect x="93" y="110" width="5" height="82" rx="2.5" fill="#fff" opacity=".2"/>`,

    lipstick: (c) => `
      ${shadow(120, 46)}
      <rect x="96" y="132" width="48" height="74" rx="5" fill="#17131A"/>
      <rect x="96" y="132" width="48" height="74" rx="5" fill="url(#cyl)"/>
      <rect x="96" y="124" width="48" height="14" fill="url(#gold)"/>
      <rect x="100" y="102" width="40" height="24" fill="url(#gold)"/>
      <path d="M103 104V70q0-6 6-8.5l22-9q7-3 7 4V104z" fill="${c}"/>
      <path d="M103 104V70q0-6 6-8.5l22-9q7-3 7 4V104z" fill="url(#cyl)"/>
      <path d="M110 100V70" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>
      <text x="120" y="176" text-anchor="middle" font-family="${SERIF}" font-size="15" font-weight="600" letter-spacing="3" fill="#D8BC8E">YULE</text>`,

    foundation: (c) => `
      ${shadow(120, 58)}
      <rect x="114" y="54" width="12" height="26" fill="#17131A"/>
      <path d="M104 54h32a4 4 0 0 1 4 4v6H100v-6a4 4 0 0 1 4-4z" fill="#17131A"/>
      <rect x="134" y="57" width="26" height="7" rx="3" fill="#17131A"/>
      <rect x="100" y="78" width="40" height="22" rx="3" fill="#17131A"/>
      <rect x="100" y="78" width="40" height="22" rx="3" fill="url(#cyl)"/>
      <rect x="86" y="98" width="68" height="108" rx="16" fill="${c}"/>
      <rect x="86" y="98" width="68" height="108" rx="16" fill="url(#cyl)"/>
      <rect x="95" y="146" width="50" height="38" rx="4" fill="#fff" fill-opacity=".9"/>
      ${label(120, 162, "BASE FLUIDA")}
      <rect x="93" y="106" width="5" height="34" rx="2.5" fill="#fff" opacity=".3"/>`,

    palette: (_, o) => {
      const pans = (o && o.pans) || ["#111114", "#5B2C6F", "#A992B5", "#E5E2DC"];
      const pos = [[68, 104], [124, 104], [68, 142], [124, 142]];
      return `
      ${shadow(120, 70)}
      <g transform="rotate(-5 120 150)">
        <rect x="54" y="88" width="132" height="116" rx="10" fill="#17131A"/>
        <rect x="54" y="88" width="132" height="116" rx="10" fill="none" stroke="url(#gold)" stroke-width="1.5"/>
        ${pos.map((p, i) => `
          <rect x="${p[0]}" y="${p[1]}" width="48" height="32" rx="6" fill="${pans[i] || "#999"}"/>
          <rect x="${p[0]}" y="${p[1]}" width="48" height="32" rx="6" fill="#fff" opacity="${i === 3 ? 0 : .06}"/>
          <rect x="${p[0]}" y="${p[1]}" width="48" height="32" rx="6" fill="none" stroke="#fff" stroke-opacity=".12"/>`).join("")}
        <text x="120" y="194" text-anchor="middle" font-family="${SERIF}" font-size="11" font-weight="600" letter-spacing="4" fill="#D8BC8E">YULE</text>
        <path d="M54 98h132" stroke="#fff" stroke-opacity=".05"/>
      </g>`;
    },

    balm: (c) => `
      ${shadow(120, 62)}
      <path d="M70 140v48a50 9 0 0 0 100 0v-48z" fill="#F4EAF2"/>
      <path d="M70 140v48a50 9 0 0 0 100 0v-48z" fill="url(#cyl)"/>
      <path d="M66 116v22a54 10 0 0 0 108 0v-22z" fill="${c}"/>
      <path d="M66 116v22a54 10 0 0 0 108 0v-22z" fill="url(#cyl)"/>
      <ellipse cx="120" cy="116" rx="54" ry="10" fill="${c}"/>
      <ellipse cx="120" cy="116" rx="54" ry="10" fill="#fff" opacity=".28"/>
      <ellipse cx="120" cy="116" rx="54" ry="10" fill="none" stroke="#B58B5A" stroke-width="1"/>
      ${label(120, 170, "BÁLSAMO")}`,

    blush: (c) => `
      ${shadow(120, 70)}
      <circle cx="120" cy="98" r="50" fill="#241B29"/>
      <circle cx="120" cy="98" r="50" fill="none" stroke="url(#gold)" stroke-width="2"/>
      <circle cx="120" cy="98" r="40" fill="#EDE6F2"/>
      <path d="M92 76a40 40 0 0 1 36-18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
      <path d="M58 150v26a62 12 0 0 0 124 0v-26z" fill="#17131A"/>
      <path d="M58 150v26a62 12 0 0 0 124 0v-26z" fill="url(#cyl)"/>
      <ellipse cx="120" cy="150" rx="62" ry="12" fill="#17131A"/>
      <ellipse cx="120" cy="150" rx="62" ry="12" fill="none" stroke="url(#gold)" stroke-width="1.5"/>
      <ellipse cx="120" cy="150" rx="50" ry="8.5" fill="${c}"/>
      <ellipse cx="108" cy="148" rx="24" ry="3" fill="#fff" opacity=".22"/>`,

    liner: () => `
      ${shadow(120, 74)}
      <g transform="rotate(-52 120 120)">
        <rect x="108" y="30" width="24" height="124" rx="7" fill="#17131A"/>
        <rect x="108" y="30" width="24" height="124" rx="7" fill="url(#cyl)"/>
        <rect x="108" y="64" width="24" height="7" fill="url(#gold)"/>
        <rect x="108" y="146" width="24" height="10" fill="url(#gold)"/>
        <path d="M111 156h18l-6 40q-3 4-6 0z" fill="#2B2330"/>
        <path d="M116 190l4 12 4-12z" fill="#000"/>
        <text x="120" y="108" text-anchor="middle" font-family="${SERIF}" font-size="9" font-weight="600" letter-spacing="2" fill="#D8BC8E" transform="rotate(90 120 108)">YULE</text>
      </g>`,

    mist: () => `
      ${shadow(120, 54)}
      <rect x="107" y="44" width="26" height="9" rx="3" fill="#17131A"/>
      <rect x="104" y="52" width="32" height="26" rx="6" fill="#17131A"/>
      <rect x="104" y="52" width="32" height="26" rx="6" fill="url(#cyl)"/>
      <rect x="132" y="56" width="22" height="8" rx="3" fill="#17131A"/>
      <rect x="108" y="76" width="24" height="14" fill="url(#gold)"/>
      <rect x="90" y="88" width="60" height="118" rx="14" fill="#DCCBE6"/>
      <rect x="90" y="88" width="60" height="118" rx="14" fill="url(#cyl)"/>
      <rect x="99" y="132" width="42" height="40" rx="4" fill="#fff" fill-opacity=".92"/>
      ${label(120, 150, "BRUMA")}
      <rect x="96" y="96" width="5" height="100" rx="2.5" fill="#fff" opacity=".3"/>`
  };

  const inner = (key, color, opts) => (draw[key] ? draw[key](color, opts) : "");

  /* Ramita decorativa, estilo línea (hereda la marca) */
  const sprig = (x, y, rot, s, col = "#5B2C6F") => {
    const leaves = [[0, -34, -28], [0, -34, 28], [0, -62, -32], [0, -62, 32], [0, -90, -36], [0, -90, 36]];
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="none" stroke="${col}" stroke-width="1.2" stroke-linecap="round" opacity=".55">
      <path d="M0 0C-2 -40 2 -80 0 -120"/>
      ${leaves.map((l) => `<path transform="translate(${l[0]} ${l[1]}) rotate(${l[2]})" d="M0 0C-9 -8 -9 -22 0 -30C9 -22 9 -8 0 0Z" fill="${col}" fill-opacity=".1"/>`).join("")}
      <path d="M0 -120C-6 -128 -4 -138 0 -144C4 -138 6 -128 0 -120Z" fill="${col}" fill-opacity=".14"/>
    </g>`;
  };

  /* Composición de portada: tres productos sobre un pedestal */
  const place = (key, cx, floor, s, color, opts) =>
    `<g transform="translate(${(cx - 120 * s).toFixed(1)} ${(floor - 206 * s).toFixed(1)}) scale(${s})">${inner(key, color, opts)}</g>`;

  const hero = () => `
    <svg viewBox="0 0 400 500" role="img" aria-label="Sérum, labial y bruma YULE sobre un pedestal" preserveAspectRatio="xMidYMax meet">
      <circle cx="200" cy="215" r="128" fill="#fff" opacity=".38"/>
      <circle cx="200" cy="215" r="92" fill="none" stroke="#5B2C6F" stroke-opacity=".14"/>
      ${sprig(46, 420, -14, 1.5)}
      ${sprig(356, 420, 16, 1.25)}
      <rect x="28" y="404" width="344" height="96" fill="#fff" opacity=".5"/>
      <rect x="28" y="404" width="344" height="1.5" fill="#5B2C6F" opacity=".25"/>
      ${place("mist", 108, 404, 1.38)}
      ${place("lipstick", 306, 404, 1.34, "#5A2149")}
      ${place("serum", 204, 410, 1.78)}
    </svg>`;

  const escHTML = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Foto JPG subida desde el panel, o la ilustración con el tono elegido */
  const visual = (p, shadeIdx = 0) => {
    if (p.image) {
      return `<img class="art-img" src="${escHTML(p.image)}" alt="${escHTML(p.name)}" loading="lazy">`;
    }
    const shade = p.shades && p.shades[shadeIdx] ? p.shades[shadeIdx].hex : "#5B2C6F";
    return `<svg class="art-svg" viewBox="24 22 192 196" role="img" aria-label="${escHTML(p.name)}">${inner(p.art, shade, { pans: p.pans })}</svg>`;
  };

  return { inner, hero, visual };
})();
