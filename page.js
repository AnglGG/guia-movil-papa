(() => {
  const BUDGET = 800;
  const BIG_FROM = 6.6;
  const MAX_DROP = 0.12;
  const EXPECTED_DROP = 0.10;

  const STORES = {
    mediamarkt:    { name: "MediaMarkt",      physical: true },
    elcorteingles: { name: "El Corte Inglés", physical: true },
    carrefour:     { name: "Carrefour",       physical: true },
    fnac:          { name: "Fnac",            physical: true },
    amazon:        { name: "Amazon",          physical: false },
    pccomponentes: { name: "PcComponentes",   physical: false },
    powerplanet:   { name: "Powerplanet",     physical: true },
    oficial:       { name: "Tienda oficial",  physical: false },
    idealo:        { name: "Otros vendedores", physical: false }
  };
  const TRUSTABLE = ["mediamarkt", "elcorteingles", "carrefour", "fnac", "amazon", "pccomponentes", "powerplanet", "oficial"];

  const CRITERIA = [
    { k: "fluidez",  name: "Fluidez y años" },
    { k: "camara",   name: "Cámara (general)" },
    { k: "bateria",  name: "Batería (uso mixto)" },
    { k: "pantalla", name: "Pantalla cómoda" },
    { k: "opinion",  name: "Opinión de los análisis" },
    { k: "precio",   name: "Precio" }
  ];

  const PRESETS = {
    balanced: { fluidez: 6, camara: 5, bateria: 4, pantalla: 3, opinion: 5, precio: 2 },
    camera:   { fluidez: 4, camara: 10, bateria: 3, pantalla: 3, opinion: 4, precio: 2 },
    battery:  { fluidez: 4, camara: 3, bateria: 10, pantalla: 4, opinion: 4, precio: 1 },
    price:    { fluidez: 4, camara: 4, bateria: 3, pantalla: 2, opinion: 4, precio: 10 }
  };

  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const fmt = n => n.toFixed(1).replace(".", ",");
  const eur = n => (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + "\u00a0€";
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fdate = d => { if (!d) return ""; const [y, m, dd] = d.split("-"); return dd ? `${Number(dd)} ${MONTHS[Number(m) - 1]} ${y}` : m ? `${MONTHS[Number(m) - 1]} ${y}` : y; };

  function levelLabel(v) {
    if (v === 0) return "No me importa";
    if (v <= 2) return "Poca";
    if (v <= 4) return "Media";
    if (v <= 6) return "Importante";
    if (v <= 8) return "Muy importante";
    return "Máxima prioridad";
  }

  const PRICES = window.PRICES || {};
  const EVIDENCE = window.EVIDENCE || {};
  const PHONES = (window.CATALOG || []).map(p => {
    const pr = PRICES[p.id] || {};
    const ev = EVIDENCE[p.id];
    return Object.assign({}, p, {
      scores: ev ? ev.scores : Object.assign({ opinion: 7 }, p.scores), // notas basadas en evidencia (research/build_scores.py)
      ev: ev || null,
      img: (window.CATALOG_IMAGES || []).includes(p.id) ? `img/${p.id}.webp` : null,
      offers: (pr.offers || []).filter(o => o.price > 0 && STORES[o.store]),
      hist: pr.hist || {},
      target: pr.target || null,
      targetWhy: pr.targetWhy || ""
    });
  });

  const state = {
    watch: "any",
    size: "any",
    where: "trusted",
    when: "wait",
    stores: TRUSTABLE.slice(),
    weights: Object.assign({}, PRESETS.balanced),
    preset: "balanced",
    selectedId: null
  };

  function okStore(o) {
    if (state.where === "cheap") return true;
    if (!o.direct) return false;
    if (state.where === "physical") return STORES[o.store].physical;
    return state.stores.includes(o.store);
  }
  const cheapest = list => list.reduce((a, b) => (!a || b.price < a.price ? b : a), null);

  // Un mínimo histórico solo cuenta si fue sin cupones, ≤ 800 €, versión europea o venta directa,
  // y (salvo «Todas») en una de las tiendas elegidas.
  function histOk(h) {
    if (!h || h.cond || h.price > BUDGET || h.eu === false) return false;
    if (!(h.eu === true || h.direct === true)) return false;
    if (state.where === "cheap") return true;
    return !!(h.store && STORES[h.store] && okStore({ store: h.store, direct: h.direct !== false }));
  }

  // El mínimo histórico más bajo que cuenta para lo que ha marcado (global o por tienda).
  function histBest(p) {
    const h = p.hist || {};
    const cands = [h.min].concat(Object.entries(h.byStore || {}).map(([store, v]) => Object.assign({ store }, v)));
    return cands.filter(histOk).reduce((a, b) => (!a || b.price < a.price ? b : a), null);
  }

  function priceInfo(p) {
    const mine = p.offers.filter(o => okStore(o) && !o.cond);
    const now = cheapest(mine.filter(o => o.stock === true));
    const maybe = cheapest(mine.filter(o => o.stock !== false));
    const ref = cheapest(mine);
    const anywhere = cheapest(p.offers.filter(o => o.stock !== false && !o.cond));
    const t = p.target;
    let st;
    if (!ref) st = "none";
    else if (now && now.price <= BUDGET) st = "ok";
    else if (maybe && maybe.price <= BUDGET) st = "check";
    else if (!maybe && ref.price <= BUDGET) st = "restock";
    else if (maybe && maybe.price * (1 - EXPECTED_DROP) <= BUDGET && t && t <= BUDGET) st = "wait"; // con una rebaja normal (≤ 10 %) entra en 800 €
    else if (state.when !== "now" && histBest(p)) st = "hist"; // hoy caro, pero ya bajó de 800 € sin cupones en tiendas que valen
    else st = "high";
    const shown = st === "ok" ? now : maybe || ref;
    let eff = shown ? shown.price : null;
    if (state.when !== "now" && st === "wait") eff = Math.max(t, maybe.price * (1 - EXPECTED_DROP));
    let penalty = state.when !== "now" ? ({ check: 0.1, wait: 0.15, restock: 0.35 }[st] || 0) : 0;
    if (st === "hist") {
      // Se valora al precio al que ya bajó (o al objetivo si es mayor) y resta según la rebaja que necesita hoy.
      const today = (maybe || ref).price;
      eff = Math.max(histBest(p).price, Math.min(t || BUDGET, BUDGET));
      penalty = 0.15 + 0.6 * Math.max(0, (today - BUDGET) / today);
    }
    if (shown && !shown.direct && shown.eu !== true) penalty += 0.1;
    let alt = null;
    if (st === "ok" && state.when !== "now" && maybe && maybe.price < now.price) {
      alt = { shown: maybe, st: "check", eff: maybe.price, penalty: 0.1 + (!maybe.direct && maybe.eu !== true ? 0.1 : 0), confirmed: now };
    }
    return { now, maybe, ref, anywhere, shown, st, eff, penalty, alt, confirmed: null };
  }

  function priceScore(eff) {
    if (!eff) return 3;
    return Math.max(2, Math.min(10, 10 - (eff - 400) * 0.009));
  }

  function normWeights(w) {
    w = w || state.weights;
    const sum = CRITERIA.reduce((s, c) => s + w[c.k], 0);
    const out = {};
    CRITERIA.forEach(c => { out[c.k] = sum > 0 ? w[c.k] / sum : 1 / CRITERIA.length; });
    return out;
  }

  function scoreOf(x, nw) {
    const base = CRITERIA.reduce((s, c) => s + (c.k === "precio" ? priceScore(x.pi.eff) : x.p.scores[c.k]) * nw[c.k], 0);
    return base - x.pi.penalty;
  }

  function whyOut(x) {
    const { p, pi } = x;
    if (state.watch === "official" && !p.official) return "tensión no oficial";
    if (state.size === "big" && p.inches < BIG_FROM) return "pantalla pequeña";
    if (state.size === "small" && p.inches >= BIG_FROM) return "demasiado grande";
    if (pi.st === "none") return "no disponible en tus tiendas";
    if (state.when === "now" && pi.st !== "ok") return "no disponible hoy a ≤ 800 €";
    if (state.when === "wait" && pi.st === "high") return "por encima del presupuesto";
    return null;
  }

  function compute(w) {
    const nw = normWeights(w);
    const all = PHONES.map(p => {
      let x = { p, pi: priceInfo(p) };
      x.s = scoreOf(x, nw);
      if (x.pi.alt) {
        const y = { p, pi: Object.assign({}, x.pi, x.pi.alt) };
        y.s = scoreOf(y, nw);
        if (y.s > x.s) x = y;
      }
      x.out = whyOut(x);
      return x;
    });
    const byScore = (a, b) => (b.s - a.s) || ((a.pi.eff || 1e9) - (b.pi.eff || 1e9));
    return {
      shown: all.filter(x => !x.out).sort(byScore),
      hidden: all.filter(x => x.out).sort(byScore)
    };
  }

  const storeName = o => o.store === "idealo"
    ? (o.seller ? `${o.seller} (Idealo)` : "otro vendedor")
    : STORES[o.store].name + (o.direct ? "" : ` (vendedor externo${o.seller ? ": " + o.seller : ""})`);

  function shortAdvice(x) {
    const { p, pi } = x, o = pi.shown;
    if (!o) return "No lo vende ninguna de las tiendas elegidas.";
    const goal = p.target ? Math.min(BUDGET, p.target) : null;
    const bargain = goal && o.price <= goal;
    if (pi.st === "ok") {
      if (bargain) return `<b>Buen momento para comprar:</b> ya está por debajo de su precio objetivo (${eur(goal)}).`;
      return `<b>Disponible hoy</b> por ${eur(o.price)}, aunque no es una ganga.${goal ? ` Si no tienes prisa, espera a <b>${eur(goal)} o menos</b>.` : ""}`;
    }
    if (pi.st === "check") return `<b>Buen precio (${eur(o.price)})</b>, pero la tienda no confirma stock: compruébalo antes de comprar.`;
    if (pi.st === "wait") return `<b>Mejor esperar una rebaja:</b> hoy cuesta ${eur(o.price)}${goal ? `; un buen precio sería <b>${eur(goal)} o menos</b>` : ""}.`;
    if (pi.st === "restock") return `<b>Agotado ahora</b> (último precio: ${eur(o.price)}). Pon una alerta si te interesa.`;
    if (pi.st === "hist") { const hb = histBest(p); return `<b>Hoy está caro (${eur(o.price)}), pero ya bajó a ${eur(hb.price)}</b>${hb.date ? " en " + fdate(hb.date) : ""}${hb.store && STORES[hb.store] ? " (" + STORES[hb.store].name + ")" : ""}. Pon una alerta en Idealo a <b>${eur(Math.min(BUDGET, goal || BUDGET))} o menos</b>: no es seguro que vuelva a bajar.`; }
    return `<b>Hoy se pasa de 800 €</b> (${eur(o.price)}).`;
  }

  function scoreBarsHTML(x) {
    const rows = [
      ["Fluidez", x.p.scores.fluidez],
      ["Cámara (general)", x.p.scores.camara],
      ["Batería (uso mixto)", x.p.scores.bateria],
      ["Pantalla", x.p.scores.pantalla],
      ["Opinión de análisis", x.p.scores.opinion],
      ["Precio", priceScore(x.pi.eff)]
    ];
    return `<div class="s-bars">${rows.map(([label, val]) => {
      const cls = val >= 8.5 ? "high" : val < 7.0 ? "low" : "";
      const pct = Math.max(8, Math.min(100, val * 10));
      return `<div class="s-bar">
        <span class="s-bar-name">${label}</span>
        <div class="s-bar-track"><div class="s-bar-fill ${cls}" style="width:${pct}%"></div></div>
        <span class="s-bar-val">${fmt(val)}</span>
      </div>`;
    }).join("")}</div>`;
  }

  const CRIT_TXT = { fluidez: "Fluidez y años", camara: "Cámara (general)", bateria: "Batería (uso mixto)", pantalla: "Pantalla", opinion: "Opinión de los análisis" };
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
  function evidenceSummary(p) {
    const ev = p.ev;
    if (!ev) return "¿Por qué esta nota?";
    const c = ev.counts || {};
    return `¿Por qué esta nota? · ${ev.reviews.length} análisis (${c.positiva || 0} a favor, ${c.mixta || 0} con reservas, ${c.negativa || 0} en contra)`;
  }
  const POST = { positiva: "A favor", mixta: "Mixto", negativa: "En contra" };
  function evidenceHTML(p) {
    const ev = p.ev;
    if (!ev) return "<p>Sin datos de análisis para este móvil.</p>";
    const rows = Object.keys(CRIT_TXT).map(k => {
      const w = ev.why[k] || {};
      const srcs = (w.src || []).map(s => link(s.u, s.l)).join(" · ");
      return `<li><b>${CRIT_TXT[k]} · <span class="ev-n">${fmt(p.scores[k])}</span>${w.est ? `<span class="ev-est">${k === "opinion" ? "incierta" : "estimada"}${w.lo != null ? ` (entre ${fmt(w.lo)} y ${fmt(w.hi)})` : w.m ? " ± " + fmt(w.m) : ""}</span>` : ""}</b><span>${esc(w.t || "")}${srcs ? " · " + srcs : ""}</span></li>`;
    }).join("");
    const order = { negativa: 0, mixta: 1, positiva: 2 };
    const revs = ev.reviews.slice().sort((a, b) => (order[a.p] ?? 3) - (order[b.p] ?? 3)).map(r =>
      `<div class="ev-rev${r.dup ? " dup" : ""}"><span>${link(r.url, r.m || "análisis")} <span class="ev-g ${r.p === "negativa" ? "alta" : r.p === "mixta" ? "media" : "baja"}">${POST[r.p] || ""}</span>${r.dup ? ' <span class="ev-est">seguimiento: se promedia con su análisis principal</span>' : ""}${r.sp ? ` <span class="ev-est">${r.po ? "su única pega es el precio de lanzamiento: cuenta a favor" : "su única pega es el precio de lanzamiento"}</span>` : ""}${r.unv ? ' <span class="ev-est">sin verificar: no se pudo volver a leer</span>' : ""}</span><b>${r.n ? esc(r.n) : "sin nota"}</b>${r.v ? `<span class="ev-read">Nuestro resumen: ${esc(r.v)}</span>` : ""}</div>`).join("");
    const KX = { usuario: "Usuario", usuarios: "Usuarios", divulgador: "Divulgador", "análisis": "Análisis" };
    const xs = (ev.x || []).map(q => `<li><span class="ev-est">${KX[q.k] || ""}</span> ${esc(q.t)} · ${link(q.url, "ver en X")}</li>`).join("");
    const users = (ev.users || []).filter(u => u.stars).map(u => `<li>${link(u.url, u.tienda)} · <b>${String(u.stars).replace(".", ",")}★</b> (${(u.n || 0).toLocaleString("es-ES")} opiniones)${u.nota ? ` · <small>${esc(u.nota)}</small>` : ""}</li>`).join("");
    const probs = (ev.problems || []).map(q => `<div class="ev-prob"><span class="ev-g ${esc(q.g || "")}">${esc(q.g || "")}</span>${esc(q.t || "")}${q.url ? " · " + link(q.url, "fuente") : ""}</div>`).join("");
    const meta = window.EVIDENCE_META || {};
    return `<p class="ev-note">${esc(meta.estimates || "")} <a href="#como-se-calcula">Cómo se calcula cada nota</a></p>
      <ul class="ev-list">${rows}</ul>
      ${ev.si || ev.no ? `<div class="ev-sum">${ev.si ? `<div><b>Por qué sí:</b> ${esc(ev.si)}</div>` : ""}${ev.no ? `<div><b>Por qué no:</b> ${esc(ev.no)}</div>` : ""}</div>` : ""}
      ${revs ? `<div class="ev-h">Todos los análisis (primero los críticos)</div>${revs}` : ""}
      ${xs ? `<div class="ev-h">Qué se dice en X (experiencias sueltas: no dicen cuánta gente lo sufre; no cuentan en la nota)</div><ul class="ev-x">${xs}</ul>` : ""}
      ${users ? `<div class="ev-h">Compradores (se enseñan, no cuentan en la nota)</div><ul class="ev-x">${users}</ul>` : ""}
      ${probs ? `<div class="ev-h">Problemas conocidos (ya pesan en los análisis; no restan aparte)</div>${probs}` : ""}`;
  }

  function histHTML(p) {
    const h = p.hist || {};
    const boxes = [];
    if (h.min) boxes.push(`<div class="hist-box"><dt>Mínimo visto</dt><dd>${eur(h.min.price)}<small>${esc(h.min.storeName || (STORES[h.min.store]?.name || ""))} ${fdate(h.min.date)}</small></dd></div>`);
    if (h.minCond) boxes.push(`<div class="hist-box"><dt>Con cupón / promo</dt><dd>${eur(h.minCond.price)}<small>${esc(h.minCond.cond || "")}</small></dd></div>`);
    if (p.target) boxes.push(`<div class="hist-box tgt"><dt>Buen precio objetivo</dt><dd>≤ ${eur(Math.min(BUDGET, p.target))}<small>${esc(p.targetWhy || "")}</small></dd></div>`);
    return boxes.length ? `<dl class="hist-row">${boxes.join("")}</dl>` : "";
  }

  function offersTableHTML(p) {
    if (!p.offers.length) return "<p>Sin precios comprobados en estas tiendas.</p>";
    const rows = p.offers.slice().sort((a, b) => a.price - b.price).map(o => {
      const counts = okStore(o) && !o.cond;
      const tags = [];
      if (!counts) tags.push('<span class="otag">No cuenta</span>');
      if (!o.direct) tags.push('<span class="otag warn">Vendedor externo</span>');
      if (o.stock === false) tags.push('<span class="otag bad">Agotado</span>');
      else if (o.stock == null) tags.push('<span class="otag warn">Stock sin confirmar</span>');
      if (o.cond) tags.push(`<span class="otag warn">${esc(o.cond)}</span>`);
      return `<tr class="${counts ? "" : "dim"}">
        <td><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(storeName(o))}</a><div>${tags.join("")}</div></td>
        <td class="oprice">${eur(o.price)}</td>
      </tr>`;
    }).join("");
    return `<table class="offers"><tbody>${rows}</tbody></table>`;
  }

  const controlsEl = document.getElementById("controls");
  const resultsEl = document.getElementById("results");

  function updateSliderLabels() {
    const nw = normWeights();
    CRITERIA.forEach(c => {
      const pctEl = document.getElementById(`pct-${c.k}`);
      const lvlEl = document.getElementById(`lvl-${c.k}`);
      if (pctEl) pctEl.textContent = `${Math.round(nw[c.k] * 100)} %`;
      if (lvlEl) lvlEl.textContent = levelLabel(state.weights[c.k]);
    });
  }

  function renderControls() {
    const nw = normWeights();
    controlsEl.innerHTML = `
      <div class="weights-panel">
        <div class="weights-top">
          <div>
            <div class="weights-title">¿Qué importancia le das a cada apartado?</div>
            <div class="weights-sub">Ajusta cada barra o elige un perfil rápido:</div>
          </div>
          <div class="preset-row" role="group" aria-label="Perfiles rápidos">
            <button class="preset-btn ${state.preset === "balanced" ? "active" : ""}" data-preset="balanced" type="button">Equilibrado</button>
            <button class="preset-btn ${state.preset === "camera" ? "active" : ""}" data-preset="camera" type="button">Priorizar cámara</button>
            <button class="preset-btn ${state.preset === "battery" ? "active" : ""}" data-preset="battery" type="button">Priorizar batería</button>
            <button class="preset-btn ${state.preset === "price" ? "active" : ""}" data-preset="price" type="button">Priorizar precio</button>
          </div>
        </div>
        <div class="sliders-grid">
          ${CRITERIA.map(c => `
            <div class="slider-card">
              <div class="slider-head">
                <span class="slider-name">${c.name}</span>
                <span class="slider-pct" id="pct-${c.k}">${Math.round(nw[c.k] * 100)} %</span>
              </div>
              <input class="slider-input" id="sl-${c.k}" data-sl="${c.k}" type="range" min="0" max="10" step="1" value="${state.weights[c.k]}" />
              <div class="slider-lvl" id="lvl-${c.k}">${levelLabel(state.weights[c.k])}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="watch-bar">
        <div class="watch-bar-left">
          <img class="watch-mini-img" src="img/watch.webp" alt="Samsung Galaxy Watch 7" />
          <div>
            <div class="watch-bar-title">¿Y tu Galaxy Watch 7?</div>
            <div class="watch-bar-desc">En <b>Samsung</b> la tensión arterial es oficial; en el resto no es oficial y queda por ver si Ángel logra activarla manualmente.</div>
          </div>
        </div>
        <div class="mode-switch" role="group" aria-label="Modo Watch 7">
          <button class="mode-btn ${state.watch === "any" ? "active" : ""}" data-k="watch" data-v="any" type="button">No penalizar otras marcas</button>
          <button class="mode-btn ${state.watch === "official" ? "active green" : ""}" data-k="watch" data-v="official" type="button">Solo Watch 7 oficial</button>
        </div>
      </div>

      <div class="controls">
        <div class="ctrl-grid">
          <div>
            <div class="ctrl-label">Tamaño</div>
            <div class="seg" role="radiogroup">
              <button type="button" role="radio" data-k="size" data-v="any" aria-checked="${state.size === "any"}">Todos</button>
              <button type="button" role="radio" data-k="size" data-v="big" aria-checked="${state.size === "big"}">Grande</button>
              <button type="button" role="radio" data-k="size" data-v="small" aria-checked="${state.size === "small"}">6,3"</button>
            </div>
          </div>
          <div>
            <div class="ctrl-label">Tiendas</div>
            <div class="seg" role="radiogroup">
              <button type="button" role="radio" data-k="where" data-v="trusted" aria-checked="${state.where === "trusted"}">Fiables</button>
              <button type="button" role="radio" data-k="where" data-v="physical" aria-checked="${state.where === "physical"}">Físicas</button>
              <button type="button" role="radio" data-k="where" data-v="cheap" aria-checked="${state.where === "cheap"}">Todas</button>
            </div>
          </div>
          <div>
            <div class="ctrl-label">Cuándo</div>
            <div class="seg" role="radiogroup">
              <button type="button" role="radio" data-k="when" data-v="wait" aria-checked="${state.when === "wait"}">Esperar</button>
              <button type="button" role="radio" data-k="when" data-v="now" aria-checked="${state.when === "now"}">Ya ≤800 €</button>
              <button type="button" role="radio" data-k="when" data-v="all" aria-checked="${state.when === "all"}">Ver caros</button>
            </div>
          </div>
        </div>

        ${state.where === "trusted" ? `
        <details class="store-more">
          <summary>Elegir tiendas concretas (${state.stores.length} marcadas)</summary>
          <div class="store-chips">
            ${TRUSTABLE.map(s => `<button type="button" class="store-chip" data-store="${s}" aria-pressed="${state.stores.includes(s)}">${STORES[s].name}</button>`).join("")}
          </div>
        </details>` : ""}
      </div>
    `;

    controlsEl.querySelectorAll("[data-sl]").forEach(sl => sl.addEventListener("input", () => {
      state.weights[sl.dataset.sl] = Number(sl.value);
      state.preset = null;
      controlsEl.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
      updateSliderLabels();
      renderResults();
    }));

    controlsEl.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.preset;
      state.preset = k;
      state.weights = Object.assign({}, PRESETS[k]);
      renderAll();
    }));

    controlsEl.querySelectorAll("[data-k]").forEach(b => b.addEventListener("click", () => {
      state[b.dataset.k] = b.dataset.v;
      state.selectedId = null;
      renderAll();
    }));

    controlsEl.querySelectorAll("[data-store]").forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.store;
      if (state.stores.includes(s)) {
        if (state.stores.length > 1) state.stores = state.stores.filter(x => x !== s);
      } else {
        state.stores.push(s);
      }
      renderAll();
    }));
  }

  // ¿Es firme el ganador? Ganadores si cada barra se mueve ±2 (dentro de 0–10).
  function sensitivity() {
    const winners = new Set();
    CRITERIA.forEach(c => [-2, 2].forEach(d => {
      const w = Object.assign({}, state.weights);
      w[c.k] = Math.max(0, Math.min(10, w[c.k] + d));
      const top = compute(w).shown[0];
      if (top) winners.add(top.p.id);
    }));
    return winners;
  }
  // ¿Cambia el ganador si las notas estimadas fallan dentro de su margen (±)? Rival al alza, ganador a la baja.
  function estRivals(shown) {
    const nw = normWeights(state.weights);
    const adj = (x, sign) => scoreOf({ p: Object.assign({}, x.p, { scores: Object.fromEntries(Object.entries(x.p.scores).map(([k, v]) => {
      const w = x.p.ev && x.p.ev.why[k];
      if (!w || !w.est) return [k, v];
      // extremos calculados en las unidades del laboratorio (nunca fuera de 0–10)
      if (w.lo != null && w.hi != null) return [k, sign > 0 ? w.hi : w.lo];
      return [k, Math.max(0, Math.min(10, v + sign * (w.m || 0)))];
    })) }), pi: x.pi }, nw);
    const topLow = adj(shown[0], -1);
    return shown.slice(1).filter(x => adj(x, 1) > topLow).sort((a, b) => adj(b, 1) - adj(a, 1));
  }
  const CRIT_SHORT = { fluidez: "fluidez y años", camara: "cámara", bateria: "batería", pantalla: "pantalla", opinion: "opinión de los análisis", precio: "precio" };
  // Diferencias de al menos 0,3 entre dos móviles (sin contar precio)
  function diffs(x, y) {
    const ks = CRITERIA.filter(c => c.k !== "precio").map(c => c.k);
    const isEst = (z, k) => z.p.ev && z.p.ev.why[k] && z.p.ev.why[k].est && z.p.ev.why[k].m >= 0.3;
    const lab = k => CRIT_SHORT[k] + (isEst(x, k) || isEst(y, k) ? " (estimada)" : "");
    const better = ks.filter(k => x.p.scores[k] - y.p.scores[k] >= 0.3).map(lab);
    const worse = ks.filter(k => y.p.scores[k] - x.p.scores[k] >= 0.3).map(lab);
    const ex = x.pi.eff || 1e9, ey = y.pi.eff || 1e9;
    if (ey - ex >= 30) better.push("precio"); else if (ex - ey >= 30) worse.push("precio");
    return { better, worse };
  }
  const PRICE_NOTE = { hist: " · hay que esperar a que baje", wait: " · mejor esperar una rebaja", restock: " · agotado ahora", check: " · stock sin confirmar" };
  // Mejor compra posible HOY: cada móvil puntuado con su oferta confirmada (con stock, ≤ 800 €), aunque en la lista
  // aparezca con otra oferta más barata pendiente de confirmar.
  function bestBuyableNow(shown, exceptId) {
    const nw = normWeights(state.weights);
    return shown.filter(x => x.p.id !== exceptId).map(x => {
      if (x.pi.st === "ok") return x;
      const now = x.pi.st === "check" && x.pi.confirmed ? x.pi.confirmed : x.pi.now;
      if (!now || now.price > BUDGET) return null;
      const pi = Object.assign({}, x.pi, { shown: now, st: "ok", eff: now.price, penalty: !now.direct && now.eu !== true ? 0.1 : 0, alt: null });
      return { p: x.p, pi, s: scoreOf({ p: x.p, pi }, nw) };
    }).filter(Boolean).sort((a, b) => b.s - a.s)[0] || null;
  }
  // Precio máximo (nuevo, con stock, tienda elegida) al que el ganador sigue por delante del mejor disponible hoy.
  function winPrice(top, rival) {
    const nw = normWeights(state.weights);
    let best = null;
    for (let P = 400; P <= 1300; P += 1) {
      if (scoreOf({ p: top.p, pi: { eff: P, penalty: 0 } }, nw) >= rival.s) best = P; else break;
    }
    return best;
  }
  function conditionHTML(top, shown) {
    if (top.pi.st === "ok") return "";
    const nowBest = bestBuyableNow(shown);
    const rivalNow = bestBuyableNow(shown, top.p.id);
    const today = top.pi.shown ? ` (hoy ${eur(top.pi.shown.price)})` : "";
    let cond;
    if (["hist", "wait", "high"].includes(top.pi.st)) {
      const wp = rivalNow ? winPrice(top, rivalNow) : null;
      const lim = Math.min(BUDGET, wp || BUDGET);
      const hb = histBest(top.p);
      const goal = top.p.target ? Math.min(BUDGET, top.p.target) : null;
      const why = wp && wp > BUDGET ? "tu límite; por nota ganaría incluso algo más caro" : wp ? "por encima de eso ya gana el mejor disponible hoy" : "";
      cond = `si lo encuentras nuevo y con stock a <b>${eur(lim)} o menos</b>${why ? ` (${why})` : ""}. Hoy cuesta ${top.pi.shown ? eur(top.pi.shown.price) : "—"}` +
        `; ${hb ? `ya bajó a ${eur(hb.price)}${hb.date ? " en " + fdate(hb.date) : ""}` : ""}${goal && goal < lim ? `${hb ? "; " : ""}un buen precio para esperarlo es ${eur(goal)}` : ""}`;
    } else cond = { restock: "si vuelve a haber stock", check: "si la tienda confirma que hay stock" }[top.pi.st] || "si el precio acompaña";
    return `<p class="cc-cond"><b>Recomendación condicionada:</b> el ${esc(top.p.name)} gana ${cond}.${nowBest ? (nowBest.p.id === top.p.id
      ? ` Si no, lo puedes comprar ya con stock confirmado a ${eur(nowBest.pi.shown.price)} (${esc(storeName(nowBest.pi.shown))}; nota ${fmt(nowBest.s)}), y sigue siendo la mejor compra de hoy.`
      : ` Si no, el mejor disponible hoy es el <button type="button" data-pick="${nowBest.p.id}">${esc(nowBest.p.name)}</button> (${eur(nowBest.pi.shown.price)}, ${fmt(nowBest.s)}).`) : ""}</p>`;
  }
  function closeCallHTML(shown) {
    const top = shown[0];
    const near = shown.slice(1, 4).filter(x => top.s - x.s < 0.3);
    const alts = [...sensitivity()].filter(id => id !== top.p.id).map(id => shown.find(x => x.p.id === id)).filter(Boolean);
    const estAlts = estRivals(shown);
    const estIds = new Set(estAlts.map(x => x.p.id));
    const list = [...new Map([...near, ...alts, ...estAlts.slice(0, 2)].map(x => [x.p.id, x])).values()].slice(0, 5);
    const cond = conditionHTML(top, shown);
    if (!list.length) return `<div class="close-call firm"><b>${top.pi.st === "ok" ? "Ganador claro" : "Primero con estas barras"}:</b> el ${esc(top.p.name)} sigue primero aunque muevas un poco cualquier barra y aunque las notas estimadas fallen dentro de su margen.${cond}</div>`;
    const hasEst = y => y.p.ev && Object.values(y.p.ev.why).some(w => w.est && w.m);
    const second = list[0];
    const d0 = diffs(top, second);
    const topTxt = [d0.better.length ? `mejor en ${d0.better.join(", ")}` : "", d0.worse.length ? `peor en ${d0.worse.join(", ")}` : ""].filter(Boolean).join("; ");
    return `<div class="close-call"><b>Casi empatados:</b> con pequeños cambios en tus barras, o si algún dato estimado falla, podría ganar otro. Esto es lo que los separa:
      <ul><li><button type="button" data-pick="${top.p.id}">${esc(top.p.name)}</button> · ${fmt(top.s)} — frente al ${esc(second.p.name)}: ${topTxt || "sin diferencias de 0,3 o más"}${PRICE_NOTE[top.pi.st] || ""}</li>
      ${list.map(x => {
        const d = diffs(x, top);
        const txt = [d.better.length ? `mejor en ${d.better.join(", ")}` : "", d.worse.length ? `peor en ${d.worse.join(", ")}` : ""].filter(Boolean).join("; ") || "sin diferencias de 0,3 o más";
        const estNote = estIds.has(x.p.id) && !near.includes(x) && !alts.includes(x)
          ? (hasEst(x) ? " · podría ganar si sus datos estimados resultan mejores de lo calculado" : ` · podría ganar si los datos estimados del ${esc(top.p.name)} resultan peores`) : "";
        return `<li><button type="button" data-pick="${x.p.id}">${esc(x.p.name)}</button> · ${fmt(x.s)} — frente al ${esc(top.p.name)}: ${txt}${estNote}${PRICE_NOTE[x.pi.st] || ""}</li>`;
      }).join("")}</ul>${cond}</div>`;
  }

  function renderResults() {
    const { shown } = compute();
    if (!shown.length) {
      resultsEl.innerHTML = `<div class="empty-box">
        <h2>Ningún móvil cumple todos esos filtros a la vez</h2>
        <p>Prueba a cambiar «Cuándo» a «Esperar» o ampliar las tiendas.</p>
        <button class="btn-cta" id="relaxBtn" type="button">Cambiar a «Esperar»</button>
      </div>`;
      document.getElementById("relaxBtn").addEventListener("click", () => { state.when = "wait"; renderAll(); });
      return;
    }

    const active = shown.find(x => x.p.id === state.selectedId) || shown[0];
    const activeRank = shown.findIndex(x => x.p.id === active.p.id) + 1;
    const o = active.pi.shown;
    const priceCls = active.pi.st === "ok" ? "good" : active.pi.st === "high" || active.pi.st === "none" ? "bad" : "warn";
    const bestNow = active.pi.st !== "ok" ? bestBuyableNow(shown) : null;
    const topGallery = shown.slice(0, 4);
    const rest = shown.slice(4);

    resultsEl.innerHTML = `
      <div class="gallery-head">
        <span class="gallery-title">Mejores opciones según tus barras</span>
        <span class="gallery-count">${shown.length} de ${PHONES.length} móviles</span>
      </div>
      ${closeCallHTML(shown)}

      <div class="gallery">
        ${topGallery.map((x, idx) => `<button class="g-card ${x.p.id === active.p.id ? "active" : ""}" type="button" data-pick="${x.p.id}">
          <span class="g-rank">${idx === 0 ? "Top 1 · Tu mejor opción" : `Puesto ${idx + 1}`}</span>
          ${x.p.img ? `<img src="${x.p.img}" alt="${esc(x.p.name)}" />` : ""}
          <div class="g-name">${esc(x.p.name)}</div>
          <div class="g-score">${fmt(x.s)} <span>/ 10</span></div>
          <span class="g-w7 ${x.p.official ? "ok" : "warn"}">${x.p.official ? "Watch 7: OFICIAL" : "Watch 7: no oficial"}</span>
          <div class="g-price">${x.pi.st === "hist" ? `Hoy ${eur(x.pi.shown.price)}<small>ya bajó a ${eur(histBest(x.p).price)}</small>` : x.pi.st === "restock" ? `${eur(x.pi.shown.price)}<small>agotado ahora</small>` : x.pi.st === "check" ? `${eur(x.pi.shown.price)}<small>stock sin confirmar</small>` : x.pi.shown ? eur(x.pi.shown.price) : "—"}</div>
        </button>`).join("")}
      </div>

      <article class="detail-card">
        <div class="detail-top">
          <div class="d-left">
            <div class="d-stage">
              ${active.p.img ? `<img src="${active.p.img}" alt="${esc(active.p.name)}" />` : ""}
              <div class="d-score"><b>${fmt(active.s)}</b>/ 10</div>
            </div>
            ${scoreBarsHTML(active)}
          </div>
          <div>
            <div class="d-eyebrow">${activeRank === 1 ? "Tu mejor opción" : `Puesto ${activeRank} de ${shown.length}`}</div>
            <h2 class="d-name">${esc(active.p.name)}</h2>
            <div class="d-variant">${esc(active.p.variant)}</div>
            <p class="d-why">${esc(active.p.why)}</p>
            <div class="d-facts">
              <div>
                <div class="df-k">Precio</div>
                <div class="df-v ${priceCls}">${o ? eur(o.price) : "—"}<small>${o ? esc(storeName(o)) : ""}</small></div>
              </div>
              <div>
                <div class="df-k">Tensión reloj</div>
                <div class="df-v ${active.p.official ? "good" : "warn"}">${active.p.official ? "Oficial" : "No garantizada"}<small>${active.p.official ? "Funciona de serie" : "Depende de Ángel"}</small></div>
              </div>
            </div>
            <p class="d-advice">${shortAdvice(active)}</p>
            ${o && o.url ? `<a class="btn-cta" href="${esc(o.url)}" target="_blank" rel="noopener">Ver en tienda ↗</a>` : ""}
          </div>
        </div>

        <div class="d-pc">
          <div>
            <h4 class="good">Lo mejor</h4>
            <ul class="good-ul">${active.p.pros.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>
          <div>
            <h4 class="bad">A tener en cuenta</h4>
            <ul class="bad-ul">${active.p.cons.slice(0, 2).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>
        </div>

        <div class="d-more">
          <details>
            <summary>${esc(evidenceSummary(active.p))}</summary>
            <div class="d-more-body">${evidenceHTML(active.p)}</div>
          </details>
          <details>
            <summary>Precios por tienda y mínimos históricos</summary>
            <div class="d-more-body">
              ${histHTML(active.p)}
              ${offersTableHTML(active.p)}
            </div>
          </details>
          <details>
            <summary>Características técnicas</summary>
            <div class="d-more-body">
              <dl class="specs-grid">
                ${active.p.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
              </dl>
            </div>
          </details>
        </div>
      </article>

      ${bestNow ? `<div class="now-alt">
        <span><b>¿Lo quieres hoy sin esperar?</b> ${bestNow.p.id === active.p.id ? `Este mismo, con stock confirmado a <b>${eur(bestNow.pi.shown.price)}</b> (${esc(storeName(bestNow.pi.shown))}).` : `El mejor disponible ya es el <b>${esc(bestNow.p.name)}</b> (${eur(bestNow.pi.shown.price)}).`}</span>
        <button type="button" data-pick="${bestNow.p.id}">Ver este móvil</button>
      </div>` : ""}

      ${rest.length ? `
      <details class="rest-list">
        <summary>Ver los otros ${rest.length} móviles que encajan</summary>
        <div class="rest-rows">
          ${rest.map(x => `<button class="mini-row" type="button" data-pick="${x.p.id}">
            ${x.p.img ? `<img src="${x.p.img}" alt="" />` : ""}
            <span>${esc(x.p.name)} · ${x.pi.shown ? eur(x.pi.shown.price) : "—"}</span>
            <b>${fmt(x.s)}</b>
          </button>`).join("")}
        </div>
      </details>` : ""}

      <details class="rest-list how" id="como-se-calcula">
        <summary>Cómo se calcula cada nota</summary>
        <ul class="ev-list">${((window.EVIDENCE_META || {}).scales || []).map(([k, t]) => `<li><b>${esc(k)}</b><span>${esc(t)}</span></li>`).join("")}
          ${(() => { const m = (window.EVIDENCE_META || {}).measured || []; return m.length ? `<li><b>Datos medidos que se usan</b><span>Notebookcheck v8, cámara y rendimiento en apps: ${m.map(r => `${link(r[3], r[0])} ${r[1] != null ? r[1] + " %" : "—"} / ${r[2] != null ? r[2] + " %" : "—"}`).join(" · ")}</span></li>` : ""; })()}
          <li><b>Precio</b><span>Precio más bajo de hoy en las tiendas elegidas, con envío y sin cupones ni financiación (400 € = 10; cada 100 € más resta 0,9). Si toca esperar, cuenta el precio objetivo y resta un poco por el riesgo de que no baje.</span></li>
          <li><b>Nota final</b><span>Media de las seis notas con el peso de tus barras. «Estimada» = ese laboratorio no lo midió; lleva margen (±) y arriba se avisa si el ganador cambiaría dentro de él.</span></li>
        </ul>
      </details>
    `;

    resultsEl.querySelectorAll('a[href="#como-se-calcula"]').forEach(a => a.addEventListener("click", () => { document.getElementById("como-se-calcula").open = true; }));
    resultsEl.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
      state.selectedId = b.dataset.pick;
      renderResults();
    }));
  }

  function renderAll() {
    renderControls();
    renderResults();
  }

  renderAll();
})();
