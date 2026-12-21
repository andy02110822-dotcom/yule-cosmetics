/* ==========================================================
   YULE Cosméticos · Catálogo PUBLICADO
   Este es el archivo que ven los clientes. No lo edites a mano:
   desde admin.html usa "Publicar cambios", descarga el catalog.js
   nuevo y reemplaza este archivo en la carpeta js/ de tu hosting.
   ========================================================== */

/* art: ilustración (ver js/art.js) · tint: color de fondo de la tarjeta
   shades: tonos que el cliente puede elegir (si hay más de uno)
   pans: colores internos de la paleta (no se eligen) */
const CATALOG = [
  {
    id: 1,
    name: "Sérum Nocturno de Orquídea",
    category: "cuidado",
    price: 89000,
    featured: true,
    art: "serum",
    tint: "#E7DAEE",
    size: "30 ml",
    short: "Reparación nocturna con ácido hialurónico.",
    desc: "Concentrado reparador con extracto botánico de orquídea y ácido hialurónico de bajo peso molecular.",
    use: "Por la noche, 3 a 4 gotas sobre el rostro limpio y seco. Masajea hasta que se absorba.",
    shades: []
  },
  {
    id: 2,
    name: "Labial Mate Ciruela Velvet",
    category: "labios",
    price: 54000,
    featured: true,
    art: "lipstick",
    tint: "#F0DCE4",
    size: "3,5 g",
    short: "Color intenso en una sola pasada, acabado aterciopelado.",
    desc: "Pigmentación intensa en una sola pasada con acabado aterciopelado que no reseca.",
    use: "Aplica desde el centro del labio hacia los bordes. Para más definición, repite en el contorno.",
    shades: [
      { name: "Ciruela Velvet", hex: "#4A1F3D" },
      { name: "Mora", hex: "#6F2D55" },
      { name: "Noche", hex: "#2B1423" }
    ]
  },
  {
    id: 3,
    name: "Base Fluida Segunda Piel",
    category: "rostro",
    price: 96000,
    featured: true,
    art: "foundation",
    tint: "#F2E4D8",
    size: "30 ml",
    short: "Cobertura modulable, acabado satinado natural.",
    desc: "Cobertura modulable de acabado satinado natural con niacinamida calmante.",
    use: "Una a dos gotas por zona. Difumina con brocha, esponja o con los dedos desde el centro del rostro.",
    shades: [
      { name: "Marfil 01", hex: "#E8CBB0" },
      { name: "Beige 02", hex: "#D1A988" },
      { name: "Canela 03", hex: "#A97D5C" },
      { name: "Cacao 04", hex: "#785038" }
    ]
  },
  {
    id: 4,
    name: "Paleta Mineral Nocturna",
    category: "ojos",
    price: 112000,
    featured: true,
    art: "palette",
    tint: "#E3DCEA",
    size: "4 sombras · 8 g",
    short: "Cuatro sombras minerales, mate y perlado sutil.",
    desc: "Cuatro sombras minerales de alta adherencia en acabados mate y perlado sutil.",
    use: "Aplica el tono claro en todo el párpado, el ciruela en la cuenca y el negro para intensificar la mirada.",
    shades: [],
    pans: ["#111114", "#5B2C6F", "#A992B5", "#E5E2DC"]
  },
  {
    id: 5,
    name: "Bálsamo Labial Reparador",
    category: "labios",
    price: 38000,
    featured: false,
    art: "balm",
    tint: "#EEE2F0",
    size: "10 g",
    short: "Karité y vitamina E para labios suaves.",
    desc: "Manteca de karité y vitamina E para restaurar la suavidad de los labios.",
    use: "Aplica cuando lo necesites y por la noche antes de dormir.",
    shades: [
      { name: "Natural", hex: "#E9D6EC" },
      { name: "Orquídea", hex: "#B894BD" }
    ]
  },
  {
    id: 6,
    name: "Rubor en Crema Seda",
    category: "rostro",
    price: 62000,
    featured: false,
    art: "blush",
    tint: "#F4E0E3",
    size: "6 g",
    short: "Rubor cremoso y translúcido, fácil de difuminar.",
    desc: "Fórmula cremosa fácil de difuminar que deja un rubor translúcido y saludable.",
    use: "Toca con los dedos y difumina sobre las mejillas con golpecitos suaves. Se puede construir por capas.",
    shades: [
      { name: "Ciruela Rosada", hex: "#8E5172" },
      { name: "Palo de Rosa", hex: "#B56F7D" }
    ]
  },
  {
    id: 7,
    name: "Delineador Tinta Carbón",
    category: "ojos",
    price: 45000,
    featured: false,
    art: "liner",
    tint: "#E6E1E9",
    size: "0,8 ml",
    short: "Punta de precisión en negro profundo.",
    desc: "Punta de precisión ultrasuave en negro profundo de larga duración.",
    use: "Traza desde el centro del párpado hacia afuera. Deja secar unos segundos antes de abrir el ojo.",
    shades: [{ name: "Carbón", hex: "#111114" }]
  },
  {
    id: 8,
    name: "Bruma Botánica Calmante",
    category: "cuidado",
    price: 58000,
    featured: false,
    art: "mist",
    tint: "#E0E8E4",
    size: "100 ml",
    short: "Hidrolato refrescante para antes o después del maquillaje.",
    desc: "Hidrolato refrescante para preparar la piel antes del maquillaje o revitalizarla durante el día.",
    use: "Rocía a 20 cm del rostro con los ojos cerrados. Úsala antes del maquillaje o cuando quieras refrescarte.",
    shades: []
  }
];
