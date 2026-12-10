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
    { k: "camara",   name: "Cámara y zoom" },
    { k: "bateria",  name: "Batería (rutas)" },
    { k: "pantalla", name: "Pantalla cómoda" },
    { k: "precio",   name: "Precio hoy" }
  ];

  const PRESETS = {
    balanced: { fluidez: 6, camara: 5, bateria: 4, pantalla: 3, precio: 2 },
    camera:   { fluidez: 4, camara: 10, bateria: 3, pantalla: 3, precio: 2 },
    battery:  { fluidez: 4, camara: 3, bateria: 10, pantalla: 4, precio: 1 },
    price:    { fluidez: 4, camara: 4, bateria: 3, pantalla: 2, precio: 10 }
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
  const PHONES = (window.CATALOG || []).map(p => {
    const pr = PRICES[p.id] || {};
    return Object.assign({}, p, {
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
    else if (maybe && maybe.price * (1 - MAX_DROP) <= BUDGET && t && t <= BUDGET) st = "wait";
    else st = "high";
    const shown = st === "ok" ? now : maybe || ref;
    let eff = shown ? shown.price : null;
    if (state.when !== "now" && st === "wait") eff = Math.max(t, maybe.price * (1 - EXPECTED_DROP));
    let penalty = state.when !== "now" ? ({ check: 0.1, wait: 0.15, restock: 0.35 }[st] || 0) : 0;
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

  function normWeights() {
    const sum = CRITERIA.reduce((s, c) => s + state.weights[c.k], 0);
    const out = {};
    CRITERIA.forEach(c => { out[c.k] = sum > 0 ? state.weights[c.k] / sum : 0.2; });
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

  function compute() {
    const nw = normWeights();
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
    return `<b>Hoy se pasa de 800 €</b> (${eur(o.price)}).`;
  }

  function scoreBarsHTML(x) {
    const rows = [
      ["Fluidez", x.p.scores.fluidez],
      ["Cámara", x.p.scores.camara],
      ["Batería", x.p.scores.bateria],
      ["Pantalla", x.p.scores.pantalla],
      ["Precio hoy", priceScore(x.pi.eff)]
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
            <button class="preset-btn ${state.preset === "battery" ? "active" : ""}" data-preset="battery" type="button">Priorizar batería y rutas</button>
            <button class="preset-btn ${state.preset === "price" ? "active" : ""}" data-preset="price" type="button">Priorizar precio hoy</button>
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
    const bestNow = active.pi.st !== "ok" ? shown.find(x => x.pi.st === "ok" && x.p.id !== active.p.id) : null;
    const topGallery = shown.slice(0, 4);
    const rest = shown.slice(4);

    resultsEl.innerHTML = `
      <div class="gallery-head">
        <span class="gallery-title">Mejores opciones según tus barras</span>
        <span class="gallery-count">${shown.length} de ${PHONES.length} móviles</span>
      </div>

      <div class="gallery">
        ${topGallery.map((x, idx) => `<button class="g-card ${x.p.id === active.p.id ? "active" : ""}" type="button" data-pick="${x.p.id}">
          <span class="g-rank">${idx === 0 ? "Top 1 · Tu mejor opción" : `Puesto ${idx + 1}`}</span>
          ${x.p.img ? `<img src="${x.p.img}" alt="${esc(x.p.name)}" />` : ""}
          <div class="g-name">${esc(x.p.name)}</div>
          <div class="g-score">${fmt(x.s)} <span>/ 10</span></div>
          <span class="g-w7 ${x.p.official ? "ok" : "warn"}">${x.p.official ? "Watch 7: OFICIAL" : "Watch 7: no oficial"}</span>
          <div class="g-price">${x.pi.shown ? eur(x.pi.shown.price) : "—"}</div>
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
        <span><b>¿Lo quieres hoy sin esperar?</b> El mejor disponible ya es el <b>${esc(bestNow.p.name)}</b> (${eur(bestNow.pi.shown.price)}).</span>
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
    `;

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
