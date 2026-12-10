/* Catálogo de móviles: fichas verificadas el 10/12/2026 (research/catalogo_verificado.json).
   Los precios NO están aquí: van en prices.js, por tienda, y la web elige según dónde quiere comprar.
   scores (0–10), nota propia contrastada con análisis:
     fluidez  = potencia, RAM y años de actualizaciones de seguridad que le quedan
     camara   = calidad general, con peso extra para el zoom óptico (paisajes lejanos)
     bateria  = autonomía real en uso con GPS (mAh y eficiencia del procesador)
     pantalla = tamaño, calidad y brillo para leer al sol
   La nota de precio se calcula en la web a partir del precio real en las tiendas elegidas. */
window.CATALOG_IMAGES = ["s25plus", "s26", "s26plus", "s26fe", "s25fe", "s24plus", "s24ultra", "s25ultra", "a57",
  "xiaomi17tpro", "xiaomi15tpro", "xiaomi15", "xiaomi17", "pixel10", "pixel10pro", "pixel11", "oneplus15", "oneplus13", "honormagic7pro"];

const SAMSUNG_OS = "https://images.samsung.com/is/content/samsung/assets/at/business/enterprise-edition/10-2026/2_ubersicht_SMR_OS_Policy.pdf";
const WATCH_NO = "Tensión del reloj no oficial: depende de que Ángel consiga activarla.";

window.CATALOG = [
  /* ---------------- Samsung (tensión oficial) ---------------- */
  {
    id: "s25plus", brand: "Samsung", name: "Galaxy S25+", variant: "12 GB · 256 GB", inches: 6.7, official: true,
    tag: "Equilibrado, ligero y el reloj va de serie",
    why: "El Samsung grande más redondo: rápido, ligero y con la tensión del reloj de serie.",
    scores: { fluidez: 9.4, camara: 8.6, bateria: 8.6, pantalla: 9.6 },
    specs: [["Pantalla", "6,7\" QHD+"], ["Peso", "190 g"], ["Batería", "4.900 mAh · 45 W"], ["Potencia", "Snapdragon 8 Elite · 12 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2032"]],
    pros: ["Tensión arterial oficial en tu Watch 7 (versión España/UE).", "Pantalla de 6,7\" excelente y solo 190 g: cómodo para leer y caminar.", "Procesador muy potente para que vaya fluido muchos años."],
    cons: ["Menos batería que los Xiaomi T y OnePlus.", "Zoom de 3×, más justo para montañas lejanas."],
    sources: [["Ficha Samsung", "https://www.samsung.com/es/business/smartphones/galaxy-s/galaxy-s25-plus-sm-s936bzdgeub/"], ["Análisis Tom's Guide", "https://www.tomsguide.com/phones/samsung-phones/samsung-galaxy-s25-plus-review-no-mans-land"], ["Actualizaciones Samsung", SAMSUNG_OS]]
  },
  {
    id: "s26", brand: "Samsung", name: "Galaxy S26", variant: "12 GB · 256 GB", inches: 6.3, official: true,
    tag: "El Samsung más nuevo, en pequeño",
    why: "El Samsung más moderno y con más años de actualizaciones, en tamaño de bolsillo.",
    scores: { fluidez: 9.2, camara: 8.6, bateria: 7.6, pantalla: 8.0 },
    specs: [["Pantalla", "6,3\""], ["Peso", "167 g"], ["Batería", "4.300 mAh · 25 W"], ["Potencia", "Exynos 2600 · 12 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2033"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "El que más años de actualizaciones tiene (seguridad hasta 2033).", "Pequeño y muy ligero (167 g) para el bolsillo."],
    cons: ["Pantalla de 6,3\": se lee peor que en los grandes.", "La batería más pequeña del grupo (4.300 mAh) y carga lenta."],
    sources: [["Análisis Xataka", "https://www.xataka.com/analisis/samsung-galaxy-s26-caracteristicas-precio-especificaciones/amp"], ["Anuncio Samsung", "https://news.samsung.com/es/samsung-anuncia-galaxy-s26-series-el-smartphone-con-ia-de-galaxy-mas-intuitivo-hasta-la-fecha"]]
  },
  {
    id: "s26plus", brand: "Samsung", name: "Galaxy S26+", variant: "12 GB · 256 GB", inches: 6.7, official: true,
    tag: "El S26 en grande",
    why: "Lo más nuevo de Samsung con pantalla grande y actualizaciones hasta 2033.",
    scores: { fluidez: 9.5, camara: 8.6, bateria: 8.6, pantalla: 9.6 },
    specs: [["Pantalla", "6,7\""], ["Peso", "190 g"], ["Batería", "4.900 mAh · 45 W"], ["Potencia", "Exynos 2600 · 12 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2033"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Pantalla grande y actualizaciones hasta 2033.", "Muy rápido para muchos años."],
    cons: ["Mejora poco al S25+.", "Zoom de 3×."],
    sources: [["Especificaciones Samsung", "https://www.samsungmobilepress.com/media-assets/galaxy-s26?tab=specs"]]
  },
  {
    id: "s26fe", brand: "Samsung", name: "Galaxy S26 FE", variant: "8 GB · 256 GB", inches: 6.7, official: true,
    tag: "Samsung grande y reciente, más asequible",
    why: "Pantalla grande, tensión oficial y actualizaciones hasta 2033 por menos dinero.",
    scores: { fluidez: 8.4, camara: 8.0, bateria: 8.6, pantalla: 9.2 },
    specs: [["Pantalla", "6,7\""], ["Peso", "193 g"], ["Batería", "4.900 mAh · 45 W"], ["Potencia", "Exynos 2500 · 8 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2033"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Pantalla grande de 6,7\" y buena batería.", "Actualizaciones de seguridad hasta 2033."],
    cons: ["8 GB de RAM y algún tirón puntual según Xataka.", "Las cámaras secundarias son más flojas."],
    sources: [["Análisis Xataka", "https://www.xataka.com/analisis/samsung-galaxy-s26-fe-analisis-caracteristicas-precio-especificaciones?render=menu"], ["Ficha Samsung", "https://www.samsung.com/es/smartphones/galaxy-s/galaxy-s26-fe-graphite-256gb-sm-s741bzkgeub/"]]
  },
  {
    id: "s25fe", brand: "Samsung", name: "Galaxy S25 FE", variant: "8 GB · 256 GB", inches: 6.7, official: true,
    tag: "Samsung grande al precio más bajo",
    why: "La forma más barata de tener un Samsung grande de la serie S con la tensión de serie.",
    scores: { fluidez: 7.9, camara: 7.9, bateria: 8.4, pantalla: 9.0 },
    specs: [["Pantalla", "6,7\""], ["Peso", "190 g"], ["Batería", "4.900 mAh · 45 W"], ["Potencia", "Exynos 2400 · 8 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2032"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Pantalla grande y buena batería.", "Zoom 3× que no tienen los Samsung A."],
    cons: ["Menos potencia que los S de gama alta.", "Un año más antiguo que el S26 FE."],
    sources: [["Anuncio Samsung", "https://news.samsung.com/es/samsung-presenta-el-galaxy-s25-fe-la-puerta-de-entrada-a-galaxy-ai-y-a-las-funciones-esenciales-de-los-modelos-insignia"]]
  },
  {
    id: "s24plus", brand: "Samsung", name: "Galaxy S24+", variant: "12 GB · 256 GB", inches: 6.7, official: true,
    tag: "Pantalla top del año pasado",
    why: "Pantalla excelente y 12 GB de RAM, pero gasta más batería y le quedan menos años.",
    scores: { fluidez: 8.0, camara: 8.3, bateria: 7.4, pantalla: 9.4 },
    specs: [["Pantalla", "6,7\" QHD+"], ["Peso", "196 g"], ["Batería", "4.900 mAh · 45 W"], ["Potencia", "Exynos 2400 · 12 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "2031"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Pantalla QHD+ muy buena y 12 GB de RAM."],
    cons: ["Consumo alto navegando en exterior según DXOMARK: peor para rutas.", "Menos años de actualizaciones (seguridad hasta 2031)."],
    sources: [["Prueba de batería DXOMARK", "https://www.dxomark.com/samsung-galaxy-s24-plus-battery-test/"], ["Ficha Samsung", "https://www.samsung.com/es/business/smartphones/galaxy-s/galaxy-s24-plus-sm-s926bzkdeub/"]]
  },
  {
    id: "s25ultra", brand: "Samsung", name: "Galaxy S25 Ultra", variant: "12 GB · 256 GB", inches: 6.9, official: true,
    tag: "Lo mejor de Samsung",
    why: "El Samsung más completo: la mejor cámara con doble zoom y pantalla enorme.",
    scores: { fluidez: 9.6, camara: 9.6, bateria: 9.0, pantalla: 9.5 },
    specs: [["Pantalla", "6,9\""], ["Peso", "218 g"], ["Batería", "5.000 mAh · 45 W"], ["Potencia", "Snapdragon 8 Elite · 12 GB"], ["Zoom óptico", "3× y 5×"], ["Seguridad hasta", "2032"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "La mejor cámara de Samsung, con zoom 3× y 5×.", "Pantalla enorme y muy brillante para leer al sol."],
    cons: ["Grande y pesado (218 g) para el bolsillo.", "Muy por encima del presupuesto salvo una rebaja grande."],
    sources: [["Ficha Samsung", "https://www.samsung.com/es/business/smartphones/galaxy-s/galaxy-s25-ultra-sm-s938bzsdeub/"]]
  },
  {
    id: "s24ultra", brand: "Samsung", name: "Galaxy S24 Ultra", variant: "12 GB · 256 GB", inches: 6.8, official: true,
    tag: "Cámara top del año pasado",
    why: "Fotos excelentes con doble zoom y pantalla antirreflejos, pero pesado y difícil de encontrar nuevo.",
    scores: { fluidez: 8.8, camara: 9.4, bateria: 8.8, pantalla: 9.3 },
    specs: [["Pantalla", "6,8\" antirreflejos"], ["Peso", "232 g"], ["Batería", "5.000 mAh · 45 W"], ["Potencia", "Snapdragon 8 Gen 3 · 12 GB"], ["Zoom óptico", "3× y 5×"], ["Seguridad hasta", "2031"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Doble zoom (3× y 5×) para paisajes lejanos.", "Pantalla antirreflejos, muy buena al sol."],
    cons: ["Pesa 232 g y es grande.", "Casi no quedan unidades nuevas: abundan desprecintados y reacondicionados."],
    sources: [["Ficha Samsung", "https://www.samsung.com/es/business/smartphones/galaxy-s/galaxy-s24-ultra-sm-s928bzvgeub/"]]
  },
  {
    id: "a57", brand: "Samsung", name: "Galaxy A57", variant: "8 GB · 256 GB", inches: 6.7, official: true,
    tag: "El Samsung de ahorro",
    why: "La opción barata con la tensión del reloj de serie, pero de gama media.",
    scores: { fluidez: 7.0, camara: 6.8, bateria: 8.8, pantalla: 8.6 },
    specs: [["Pantalla", "6,7\""], ["Peso", "179 g"], ["Batería", "5.000 mAh · 45 W"], ["Potencia", "Exynos 1680 · 8 GB"], ["Zoom óptico", "No tiene"], ["Seguridad hasta", "marzo 2032"]],
    pros: ["Tensión arterial oficial en tu Watch 7.", "Pantalla grande, ligero y buena batería."],
    cons: ["Gama media: puede ir más lento con los años.", "Sin zoom óptico: peor para paisajes lejanos."],
    sources: [["Anuncio Samsung", "https://news.samsung.com/uk/samsung-unveils-galaxy-a57-5g-and-galaxy-a37-5g-packing-pro-level-features-at-awesome-price"]]
  },

  /* ---------------- Xiaomi ---------------- */
  {
    id: "xiaomi17tpro", brand: "Xiaomi", name: "Xiaomi 17T Pro", variant: "12 GB · 512 GB", inches: 6.83, official: false,
    tag: "Batería enorme, 512 GB y cámara Leica",
    why: "Gama alta de verdad, con batería enorme, 512 GB y zoom 5× para paisajes.",
    scores: { fluidez: 9.0, camara: 9.0, bateria: 9.2, pantalla: 9.2 },
    specs: [["Pantalla", "6,83\""], ["Peso", "219 g"], ["Batería", "7.000 mAh · 100 W"], ["Potencia", "Dimensity 9500 · 12 GB"], ["Zoom óptico", "5× Leica"], ["Seguridad hasta", "junio 2032"]],
    pros: ["Batería de 7.000 mAh y carga rapidísima (100 W).", "Zoom 5× Leica: ideal para montañas y paisajes lejanos.", "512 GB: no tendrás que borrar fotos."],
    cons: [WATCH_NO, "Pesa 219 g, gran angular más flojo y trae apps de serie que conviene quitar."],
    sources: [["Análisis TechRadar", "https://www.techradar.com/phones/xiaomi-phones/xiaomi-17t-pro-review"], ["Ficha oficial", "https://www.mi.com/es/product/xiaomi-17t-pro/specs/"]]
  },
  {
    id: "xiaomi15tpro", brand: "Xiaomi", name: "Xiaomi 15T Pro", variant: "12 GB · 512 GB", inches: 6.83, official: false,
    tag: "Casi un 17T Pro, con menos batería",
    why: "Muy parecido al 17T Pro, con zoom 5× Leica y 512 GB, pero menos batería.",
    scores: { fluidez: 8.8, camara: 8.8, bateria: 8.6, pantalla: 9.2 },
    specs: [["Pantalla", "6,83\""], ["Peso", "210 g"], ["Batería", "5.500 mAh · 90 W"], ["Potencia", "Dimensity 9400+ · 12 GB"], ["Zoom óptico", "5× Leica"], ["Seguridad hasta", "septiembre 2031"]],
    pros: ["Zoom 5× Leica y pantalla grande.", "512 GB de memoria."],
    cons: [WATCH_NO, "Menos batería que el 17T Pro y un año menos de actualizaciones."],
    sources: [["Análisis TechRadar", "https://www.techradar.com/phones/xiaomi-phones/xiaomi-15t-pro-review"], ["Ficha oficial", "https://www.mi.com/es/product/xiaomi-15t-pro/specs/"]]
  },
  {
    id: "xiaomi15", brand: "Xiaomi", name: "Xiaomi 15", variant: "12 GB · 256 GB", inches: 6.36, official: false,
    tag: "Gama alta pequeño",
    why: "Gama alta de verdad en tamaño pequeño, con cámara Leica.",
    scores: { fluidez: 9.0, camara: 8.8, bateria: 8.6, pantalla: 7.8 },
    specs: [["Pantalla", "6,36\""], ["Peso", "191 g"], ["Batería", "5.240 mAh · 90 W"], ["Potencia", "Snapdragon 8 Elite · 12 GB"], ["Zoom óptico", "2,6×"], ["Seguridad hasta", "febrero 2031"]],
    pros: ["Muy potente en tamaño manejable.", "Buena batería para su tamaño (5.240 mAh)."],
    cons: [WATCH_NO, "Pantalla pequeña para leer y zoom corto (2,6×)."],
    sources: [["Análisis Android Authority", "https://www.androidauthority.com/xiaomi-15-review-3520250/"], ["Ficha oficial", "https://www.mi.com/es/product/xiaomi-15/specs/"]]
  },
  {
    id: "xiaomi17", brand: "Xiaomi", name: "Xiaomi 17", variant: "12 GB · 256 GB", inches: 6.3, official: false,
    tag: "Pequeño con batería enorme",
    why: "Compacto, muy potente y con una batería enorme para su tamaño.",
    scores: { fluidez: 9.4, camara: 8.8, bateria: 9.4, pantalla: 8.0 },
    specs: [["Pantalla", "6,3\""], ["Peso", "191 g"], ["Batería", "6.330 mAh · 100 W"], ["Potencia", "Snapdragon 8 Elite Gen 5 · 12 GB"], ["Zoom óptico", "2,6×"], ["Seguridad hasta", "febrero 2032"]],
    pros: ["Batería de 6.330 mAh en un móvil pequeño.", "Muy potente."],
    cons: [WATCH_NO, "Pantalla de 6,3\" y zoom corto (2,6×)."],
    sources: [["Ficha oficial", "https://www.mi.com/es/product/xiaomi-17/specs/"]]
  },

  /* ---------------- Google ---------------- */
  {
    id: "pixel10", brand: "Google", name: "Pixel 10", variant: "12 GB · 256 GB", inches: 6.3, official: false,
    tag: "Fotos fáciles y Android sencillo",
    why: "Fotos muy buenas sin complicarse y el Android más sencillo, con zoom 5×.",
    scores: { fluidez: 8.6, camara: 9.0, bateria: 8.2, pantalla: 8.0 },
    specs: [["Pantalla", "6,3\""], ["Peso", "204 g"], ["Batería", "4.970 mAh · 30 W"], ["Potencia", "Tensor G5 · 12 GB"], ["Zoom óptico", "5×"], ["Actualizaciones hasta", "agosto 2032"]],
    pros: ["Muy fácil de usar, sin apps basura y 7 años de actualizaciones.", "Zoom 5× para paisajes."],
    cons: [WATCH_NO, "Pantalla de 6,3\" y carga lenta (30 W)."],
    sources: [["Ficha Google", "https://store.google.com/es/product/pixel_10_specs?hl=es"], ["Actualizaciones Pixel", "https://support.google.com/pixelphone/answer/4457705?hl=es"]]
  },
  {
    id: "pixel10pro", brand: "Google", name: "Pixel 10 Pro", variant: "16 GB · 256 GB", inches: 6.3, official: false,
    tag: "La mejor cámara y el Android más sencillo",
    why: "Las mejores fotos del grupo y el móvil más fácil de usar, sin apps de sobra.",
    scores: { fluidez: 9.0, camara: 9.6, bateria: 8.2, pantalla: 8.2 },
    specs: [["Pantalla", "6,3\""], ["Peso", "207 g"], ["Batería", "4.870 mAh · 30 W"], ["Potencia", "Tensor G5 · 16 GB"], ["Zoom óptico", "5×"], ["Actualizaciones hasta", "agosto 2032"]],
    pros: ["La mejor cámara: gran angular de 48 MP y zoom 5×.", "Muy fácil de usar, sin apps basura y 7 años de actualizaciones."],
    cons: [WATCH_NO, "Pantalla más pequeña (6,3\") y carga lenta (30 W)."],
    sources: [["Análisis Tom's Guide", "https://www.tomsguide.com/phones/google-pixel-phones/google-pixel-10-pro-review-a-great-phone-but-it-doesnt-feel-like-much-of-an-upgrade"], ["Ficha Google", "https://store.google.com/es/product/pixel_10_pro_specs?hl=es&pli=1"]]
  },
  {
    id: "pixel11", brand: "Google", name: "Pixel 11", variant: "12 GB · 256 GB", inches: 6.3, official: false,
    tag: "El Pixel más nuevo",
    why: "El Pixel más nuevo: fotos muy buenas, zoom 5× y actualizaciones hasta 2033.",
    scores: { fluidez: 9.1, camara: 9.2, bateria: 8.3, pantalla: 8.0 },
    specs: [["Pantalla", "6,3\""], ["Peso", "197 g"], ["Batería", "4.985 mAh · 30 W"], ["Potencia", "Tensor G6 · 12 GB"], ["Zoom óptico", "5×"], ["Actualizaciones hasta", "agosto 2033"]],
    pros: ["El que más años de actualizaciones tiene de Google (hasta 2033).", "Zoom 5× y Android muy sencillo."],
    cons: [WATCH_NO, "Pantalla de 6,3\"; mejora poco al Pixel 10."],
    sources: [["Análisis Tom's Guide", "https://www.tomsguide.com/phones/google-pixel-phones/google-pixel-11-review"], ["Ficha Google", "https://store.google.com/es/product/pixel_11_specs?hl=es&ucbcb=1"]]
  },

  /* ---------------- OnePlus y Honor ---------------- */
  {
    id: "oneplus15", brand: "OnePlus", name: "OnePlus 15", variant: "12 GB · 256 GB (europeo)", inches: 6.78, official: false,
    tag: "La batería más grande para rutas largas",
    why: "La batería más grande de todos: para olvidarte del cargador en las rutas.",
    scores: { fluidez: 9.2, camara: 8.0, bateria: 9.8, pantalla: 9.4 },
    specs: [["Pantalla", "6,78\""], ["Peso", "211 g"], ["Batería", "7.300 mAh · 120 W"], ["Potencia", "Snapdragon 8 Elite Gen 5 · 12 GB"], ["Zoom óptico", "3,5×"], ["Seguridad hasta", "noviembre 2031"]],
    pros: ["Batería enorme: 25 horas navegando en la prueba de Tom's Guide.", "Muy fluido y pantalla grande."],
    cons: [WATCH_NO, "Cámara un paso por detrás; cuidado con la versión china (PLK110), más barata."],
    sources: [["Análisis Tom's Guide", "https://www.tomsguide.com/phones/oneplus-phones/i-tested-the-oneplus-15-for-a-month-heres-my-pros-and-cons"], ["Cámara en PetaPixel", "https://petapixel.com/2025/11/18/oneplus-15-review-camera-conundrum/"]]
  },
  {
    id: "oneplus13", brand: "OnePlus", name: "OnePlus 13", variant: "12 GB · 256 GB (europeo)", inches: 6.82, official: false,
    tag: "Batería y pantalla enormes",
    why: "Batería de 6.000 mAh, pantalla enorme y cámaras Hasselblad.",
    scores: { fluidez: 8.8, camara: 8.8, bateria: 9.4, pantalla: 9.4 },
    specs: [["Pantalla", "6,82\""], ["Peso", "213 g"], ["Batería", "6.000 mAh · 100 W"], ["Potencia", "Snapdragon 8 Elite · 12 GB"], ["Zoom óptico", "3×"], ["Seguridad hasta", "enero 2031"]],
    pros: ["Batería de 6.000 mAh.", "Pantalla grande y muy buena."],
    cons: [WATCH_NO, "Menos años de actualizaciones que los más nuevos."],
    sources: [["Ficha OnePlus", "https://www.oneplus.com/global/13/specs"]]
  },
  {
    id: "honormagic7pro", brand: "Honor", name: "Honor Magic7 Pro", variant: "12 GB · 512 GB", inches: 6.8, official: false,
    tag: "Muy buena cámara y 512 GB",
    why: "Cámara muy buena, pantalla grande y 512 GB.",
    scores: { fluidez: 9.0, camara: 9.2, bateria: 8.8, pantalla: 9.2 },
    specs: [["Pantalla", "6,8\""], ["Peso", "223 g"], ["Batería", "5.270 mAh · 100 W"], ["Potencia", "Snapdragon 8 Elite · 12 GB"], ["Zoom óptico", "3×"], ["Actualizaciones hasta", "2032"]],
    pros: ["Cámara muy buena.", "Pantalla grande y 512 GB."],
    cons: [WATCH_NO, "Pesado (223 g)."],
    sources: [["Ficha Honor", "https://www.honor.com/es/phones/honor-magic7-pro/buy/"], ["Actualizaciones Honor", "https://www.honor.com/global/news/android-os-security-honor/"]]
  }
];
