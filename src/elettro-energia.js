// custom:casa-energia - consumo della casa, costi, circuiti, top consumo automatico.
// Nata dalle schede di Simonz82 (github.com/Simonz82/smart-home-cards),
// che le lascia libere: portata qui dentro il 18/09/2026 per non dipendere
// da un secondo file. Da qui in poi e' codice nostro.

import { laLingua, laLocale, scegliLingua, T, TH } from './lingua.js';
import {
  numero,
  unitaBella,
  disegnoDiScheda,
  fotoDiScheda,
  ICON_CHART,
  ICON_BOLT,
  ICON_EURO,
  ICON_TREND,
  STYLE,
  esc,
  meterSeverityColor,
  vestiFinestra, numeroVero, comeElenco } from './elettro-comune.js';
const ICON_SOLE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
import { contaNelTop, preseDiCasa } from './elettro-prepara.js';
import { righeInOrdine } from './elettro-righe-editor.js';
import { ConFinestrelle, guardaSeAnteprima } from './elettro-condivisi.js';
import { ConGrafico } from './elettro-grafico.js';

// Le righe che puo' avere il riquadro Oggi, con il nome che si vede nell'editor.
const ICON_ANDAMENTO =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>';
// lo scontrino: una ricevuta col bordo strappato in fondo
const ICON_SCONTRINO =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18l2-1.4 2 1.4 2-1.4 2 1.4 2-1.4 2 1.4V3l-2 1.4L13 3l-2 1.4L9 3 7 4.4z"/><line x1="8.5" y1="8.5" x2="15.5" y2="8.5"/><line x1="8.5" y1="12" x2="15.5" y2="12"/><line x1="8.5" y1="15.5" x2="13" y2="15.5"/></svg>';

export const RIGHE_OGGI = [
  { id: "consumo", nome: "Consumo (kWh presi dalla rete)", etichetta: "Consumo", colore: "#3fb4ea" },
  { id: "consumo_mese", nome: "Consumo del mese (kWh)", etichetta: "Consumo mese", colore: "#3f8fea" },
  { id: "energia_tasse", nome: "Energia + tasse (senza pannelli)", etichetta: "Energia + tasse", colore: "#f28c3c" },
  { id: "risparmio", nome: "Risparmio pannelli (oggi e mese)", etichetta: "Risparmio pannelli", colore: "#43b86a" },
  { id: "pv_tasse", nome: "Quello che paghi (tutto compreso)", etichetta: "Paghi", colore: "#e2ad1c" },
  { id: "energia", nome: "Energia attuale (senza tasse)", etichetta: "Energia attuale", colore: "#2fbfb0" },
  { id: "mese", nome: "Mese (+ tasse)", etichetta: "Mese (+ tasse)", colore: "#a283f2" },
  { id: "bolletta", nome: "Bolletta (mese o bimestre, kWh e €)", etichetta: "Bolletta", colore: "#e07b39" },
  { id: "fv_casa", nome: "kWh arrivati dal fotovoltaico, sole e batteria insieme (oggi, settimana, mese)", etichetta: "Dal fotovoltaico", colore: "#f2c53c" },
  { id: "consumo_vero", nome: "Consumo totale (rete + fotovoltaico)", etichetta: "Consumo totale", colore: "#2fbfb0" },
  { id: "top", nome: "Top consumo", etichetta: "Top consumo", colore: "#f06e82" },
];


// Le righe che ti sei aggiunto tu, messe nella stessa forma di quelle di
// serie: cosi' l'elenco delle righe e' uno solo e la spunta, l'ordine, il
// nome e il colore funzionano senza saperne niente.
// `righe_mie` = [{id, entita, nome, come}], `come` = kwh | euro | valore.
export function righeMie(cfg) {
  return ((cfg || {}).righe_mie || [])
    .filter((r) => r && r.id && r.entita)
    .map((r) => ({
      id: r.id,
      nome: (r.nome || r.entita) + " (tua)",
      etichetta: r.nome || r.entita,
      colore: r.colore || "#8ea1b8",
      mia: r,
    }));
}

export class CasaEnergia extends ConGrafico(ConFinestrelle(HTMLElement)) {
  // Tutte le righe che il riquadro puo' avere: quelle di serie piu' le tue.
  _elencoRighe() {
    return [...RIGHE_OGGI, ...righeMie(this._config)];
  }

  // Le righe del riquadro Oggi, nell'ordine della configurazione (`righe`).
  // Una riga che non e' nell'elenco non si vede.
  _righeOggi() {
    const R = {
      consumo: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#3fb4ea"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_BOLT}</span><small>Consumo</small></span><b class="dm-e-today-kwh">\u2014</b></div>`,
      consumo_mese: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#3f8fea"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_BOLT}</span><small>Consumo mese</small></span><b class="dm-e-month-kwh">—</b></div>`,
      energia_tasse: `${this._config.bill_today || comeElenco(this._config.periods).length ? `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#f28c3c"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_EURO}</span><small>Energia + tasse</small></span><b class="dm-e-senzafv">\u2014</b></div>` : ""}`,
      risparmio: `${this._config.bill_today || this._config.risparmio_oggi || comeElenco(this._config.periods).length ? `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#43b86a"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_SOLE}</span><small>Risparmio pannelli</small></span><b class="dm-e-fv">\u2014</b></div>` : ""}`,
      pv_tasse: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore dm-forte" style="--c:#e2ad1c"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_EURO}</span><small>Paghi</small></span><b class="dm-e-today-cost">\u2014</b></div>`,
      energia: `${this._config.bill_today || comeElenco(this._config.periods).length ? `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#2fbfb0"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_BOLT}</span><small>Energia attuale</small></span><b class="dm-e-solo">\u2014</b></div>` : ""}`,
      mese: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#a283f2"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_EURO}</span><small>Mese (+ tasse)</small></span><b class="dm-e-month-cost">\u2014</b></div>`,
      bolletta: `${this._config.bolletta_energia || this._config.bolletta_costo ? `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#e07b39"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_EURO}</span><small>Bolletta</small></span><b class="dm-e-bolletta">\u2014</b></div>` : ""}`,
      consumo_vero: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#2fbfb0"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_BOLT}</span><small>Consumo totale</small></span><b class="dm-e-consumo-vero">—</b></div>`,
      fv_casa: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#f2c53c"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_SOLE}</span><small>Dal fotovoltaico</small></span><b class="dm-e-fv-casa">—</b></div>`,
      top: `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:#f06e82"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_TREND}</span><small>Top consumo</small></span><b class="dm-e-top">\u2014</b></div>`,
    };
    // le tue: stessa scocca delle altre, il valore lo riempie il set hass
    righeMie(this._config).forEach((v) => {
      R[v.id] = `<div class="dm-ap-cycle-row dm-ap-cycle-row-b dm-colore" style="--c:${esc(v.colore)}"><span class="dm-ap-cycle-label"><span class="dm-ap-cycle-ic">${ICON_BOLT}</span><small>${esc(v.etichetta)}</small></span><b class="dm-e-mia" data-mia="${esc(v.id)}">\u2014</b></div>`;
    });
    return righeInOrdine(this._config, this._elencoRighe(), R, esc);
  }

  static getConfigElement() {
    return document.createElement("casa-energia-editor");
  }

  static getStubConfig(hass) {
    const st = (hass && hass.states) || {};
    const potenza = Object.keys(st).find((k) => k.startsWith("sensor.")
      && (st[k].attributes || {}).device_class === "power") || "";
    return { type: "custom:casa-energia", name: "Energia Casa", power_entity: potenza, top_auto: true };
  }

  connectedCallback() {
    guardaSeAnteprima(this);
  }

  setConfig(config) {
    // senza la presa la scheda NON si rompe: si fa vedere coi watt a zero e
    // l'editor dice cosa manca. Prima buttava un errore rosso in faccia, e la
    // gemella (casa-elettrodomestico) non lo fa.
    this._config = {
      name: "Energia Casa",
      artwork: "energy",
      max_power: 4500,
      periods: [],
      periods_prev: [],
      circuits: [],
      ...config,
    };
    vestiFinestra(this, this._config);
    this._root = this._root || this.attachShadow({ mode: "open" });
    this._heroId = "en" + Math.random().toString(36).slice(2, 8);
    const { hero, chip } = disegnoDiScheda(this._config, this._heroId, "energy");
    this._root.innerHTML = `<style>${STYLE}</style>` + TH(`
      <article class="dm-ap-card ${this._config.layout === "centrato" ? "centrato" : ""} is-run">
        <div class="dm-ap-top">
          <span class="dm-ap-chip">${chip}</span>
          <span class="dm-ap-headings">
            <span class="dm-ap-name"></span>
          </span>
          <span class="dm-ap-badge run"><i class="dm-ap-dot"></i><span class="dm-ap-badge-label">ONLINE</span></span>
          <span class="dm-ap-tools">
            <button type="button" class="dm-ap-tool dm-ap-andamento" title="Andamento">${ICON_ANDAMENTO}</button>
            <button type="button" class="dm-ap-tool dm-ap-stats" title="Statistiche">${ICON_CHART}</button>
            <button type="button" class="dm-ap-tool dm-ap-consumi" title="Consumi">${ICON_BOLT}</button>
            ${this._config.scontrino_entita
              ? `<button type="button" class="dm-ap-tool dm-ap-scontrino" title="Scontrino">${ICON_SCONTRINO}</button>`
              : ""}
          </span>
        </div>
        ${this._tastiHtml()}
        <div class="dm-ap-top-row">
          <div class="dm-ap-hero">${hero}</div>
          <div class="dm-ap-cycle-side">
            <span class="dm-ap-cycle-cap">Oggi</span>
            <div class="dm-ap-cycle-list">
              ${this._righeOggi()}
            </div>
          </div>
        </div>
        <div class="dm-ap-panel">
          <div class="dm-ap-meters"></div>
        </div>
      </article>`);
    this._root.querySelector(".dm-ap-name").textContent = this._config.name;

    // Le prime 4 voci di "circuits" (Generale/Prese/Luce/Cantina nel setup
    // reale) diventano le barre sul fronte, come CPU/RAM sulle altre card;
    // il resto compare solo nel popup Circuiti - stesso split usato per
    // Volume1/Volume2/USB sulla card NAS.
    const metersEl = this._root.querySelector(".dm-ap-meters");
    comeElenco(this._config.circuits).forEach((c, i) => {
      const div = document.createElement("div");
      div.className = "dm-ap-meter dm-c-meter-clickable";
      div.dataset.circuitIndex = i;
      div.innerHTML = `<div class="dm-ap-meter-row"><span class="dm-e-c-name">${esc(c.label)}</span><strong class="dm-e-c-val">0 W</strong></div>
        <div class="dm-ap-bar"><i class="dm-e-c-bar" style="width:0%"></i></div>`;
      div.addEventListener("click", (e) => {
        e.stopPropagation();
        // quale barra sia questa lo dico al momento del clic: l'ordine cambia
        const q = div._circuito || c;
        this._openMeterChart(q.entity, q.label, "#38bdf8");
      });
      metersEl.appendChild(div);
    });

    // i due interruttori della presa: quello grande e quello delle USB
    this._tastiAggancia();
    if (this._config.bill_today || this._config.bill_month) {
      const lato = this._root.querySelector(".dm-ap-cycle-side");
      lato.style.cursor = "pointer";
      lato.addEventListener("click", (e) => {
        e.stopPropagation();
        this._openConto();
      });
    }
    this._root.querySelector(".dm-ap-stats").addEventListener("click", (e) => {
      e.stopPropagation();
      this._ultimoTasto = e.currentTarget;
      this._openStats();
    });
    this._root.querySelector(".dm-ap-andamento").addEventListener("click", (e) => {
      e.stopPropagation();
      this._ultimoTasto = e.currentTarget;
      this._apriGrafico(this._curveDellaCasa(), "Andamento");
    });
    this._root.querySelector(".dm-ap-consumi").addEventListener("click", (e) => {
      e.stopPropagation();
      this._ultimoTasto = e.currentTarget;
      this._openConsumi();
    });
    // il tasto c'e' solo se gli hanno detto quale sensore guardare
    const tastoScontrino = this._root.querySelector(".dm-ap-scontrino");
    if (tastoScontrino) {
      tastoScontrino.addEventListener("click", (e) => {
        e.stopPropagation();
        this._ultimoTasto = e.currentTarget;
        this._openScontrino();
      });
    }
    this._root.querySelector(".dm-ap-hero").addEventListener("click", (e) => {
      e.stopPropagation();
      this._openConsumi();
    });
  }

  // Le curve del grafico: il Generale, poi i circuiti che hai gia' messo
  // nella scheda. Nessuna entita' nuova da indicare.
  _curveDellaCasa() {
    const cfg = this._config;
    const tinte = ["#f28c3c", "#43b86a", "#a283f2", "#3fb4ea", "#f06e82", "#2fbfb0"];
    // i tre contatori del Generale sono quelli della scheda: cosi' sotto al
    // grafico si leggono gli stessi numeri del riquadro, non un conto a parte
    const delPeriodo = (nome) => {
      const p = comeElenco(cfg.periods).find((x) =>
        String(x.label || "").trim().toLowerCase() === nome);
      return p ? p.energy : null;
    };
    // IL CONSUMO VERO, non la sola rete. Il sensore dei Watt della casa misura
    // quello che entra DALLA RETE: col fotovoltaico che copre quasi tutto quei
    // kWh sono piccolissimi e sembrano sbagliati. Sommo quello che il
    // fotovoltaico ha davvero mandato in casa - lo stesso conto della riga
    // "Consumo totale" - e lo scrivo sotto al nome.
    const conFv = (periodo, fv) => (cfg[fv] ? [periodo, cfg[fv]] : periodo);
    const fuori = [{ nome: cfg.power_label || "Generale", entity: cfg.power_entity,
      colore: "#0ea5e9", unita: "W",
      nota: cfg.fv_casa_oggi ? T("rete + fotovoltaico") : "",
      contatori: {
        oggi: conFv(delPeriodo("oggi"), "fv_casa_oggi"),
        settimana: conFv(delPeriodo("settimana"), "fv_casa_settimana"),
        mese: conFv(delPeriodo("mese"), "fv_casa_mese"),
      } }];
    comeElenco(cfg.circuits).forEach((c, i) => {
      if (!c || !c.entity) return;
      fuori.push({ nome: c.label || c.entity, entity: c.entity,
        colore: tinte[i % tinte.length], unita: "W" });
    });
    return fuori;
  }

  // questa scheda addolcisce la linea del grafico
  get _morbida() { return true; }

  // Quale prezzo apre l'ingranaggio: quello scelto nella scheda, se no la
  // prima riga delle impostazioni, se no il totale della bolletta.
  _statRow(label, value) {
    return this._row(label, `<span class="dm-ap-row-val">${esc(value)}</span>`);
  }

  // come _statRow2, ma con la barretta e le scritte del colore della riga
  _statRow2c(colore, forte, label, aVal, bVal) {
    const html = this._statRow2(label, aVal, bVal);
    if (!colore) return html;
    return html.replace('class="dm-ap-row"', `class="dm-ap-row dm-colore${forte ? " dm-forte" : ""}" style="--c:${colore}"`);
  }

  _statRow2(label, aVal, bVal, nota) {
    return this._row(label, `<span class="dm-ap-row-val">${esc(aVal)}&nbsp;&nbsp;\u00b7&nbsp;&nbsp;${esc(bVal)}</span>`, nota);
  }

  // I WATT DELLA CASA, SEMPRE IN WATT. Il selettore dell'editor prende
  // qualunque sensore con device_class "power", e in giro ce ne sono in kW:
  // senza questa conversione "2,5 kW" diventava "3" nel disegno, il non
  // misurato si schiacciava a zero e partiva l'avviso del doppione per
  // niente. Le prese la conversione la fanno gia' da sole, in preseDiCasa().
  _wattCasa(hass) {
    const st = this._config.power_entity ? hass.states[this._config.power_entity] : null;
    if (!st) return NaN;
    const n = numeroVero(st.state);
    if (!Number.isFinite(n)) return NaN;
    const u = String((st.attributes || {}).unit_of_measurement || "").trim().toLowerCase();
    return u === "kw" ? n * 1000 : n;
  }

  // LA SECONDA FOTO, quella che si vede solo mentre lavora. L'HTML del
  // riquadro lo costruisce setConfig una volta sola, quindi qui non rifaccio
  // niente: cambio solo l'indirizzo dell'img, e solo se e' diverso da quello
  // che c'e' gia'. Senza questo la foto "accesa" promessa dall'editor non si
  // vedeva mai, perche' setConfig non sa se l'apparecchio sta lavorando.
  _aggiornaFoto(acceso) {
    const src = fotoDiScheda(this._config, acceso);
    if (!src) return;
    this._root.querySelectorAll(".dm-ap-hero img").forEach((img) => {
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    });
  }

  _val(hass, entityId, digits, attr) {
    const st = entityId ? hass.states[entityId] : null;
    if (!st) return "\u2014";
    const raw = attr ? st.attributes?.[attr] : st.state;
    const n = numeroVero(raw);
    const unit = unitaBella(st.attributes?.unit_of_measurement);
    // se l'attributo non c'e' ancora (contatore appena creato) meglio una
    // lineetta che la scritta "undefined"
    // "unknown" e "unavailable" non sono numeri: scriverli con l'unita'
    // appiccicata ("unknown kWh") e' peggio di una lineetta. Succede a ogni
    // riavvio di Home Assistant, su tutti i contatori insieme.
    if (raw === undefined || raw === null || raw === ""
        || raw === "unknown" || raw === "unavailable" || raw === "none") return "\u2014";
    const num = Number.isFinite(n) && digits != null ? (numero(n, digits) ?? n.toFixed(digits)) : raw;
    return `${num}${unit ? " " + unit : ""}`;
  }

  // Il grafico di una barra: lo stesso dell'Andamento, con una curva sola.
  // Prima era un disegno a parte - sei ore fisse, niente mirino, niente
  // minimo/media/massimo - e sulla stessa scheda si vedevano due stili.
  _openMeterChart(entityId, title, color) {
    if (!entityId) return;
    this._apriGrafico([{ nome: title || "", entity: entityId, colore: color || "#38bdf8" }],
                      title || "Andamento");
  }

  // --- Il conto voce per voce (aggiunta cash83) ------------------------
  _euro(v) {
    // `Number(null)` e `Number("")` fanno ZERO, e qui zero e non lo so non
    // sono la stessa cosa: un attributo che manca mostrava "0,00 €" come
    // se avessi speso niente. `numeroVero` li tratta per quello che sono.
    const n = numeroVero(v);
    return Number.isFinite(n) ? `${numero(n, 2)} €` : "—";
  }

  _contoHtml() {
    const cfg = this._config;
    const hass = this._hass;
    const a = (id) => (id && hass.states[id]?.attributes) || {};
    const oggi = a(cfg.bill_today);
    const mese = a(cfg.bill_month);
    const tot = (id) => this._euro(id ? hass.states[id]?.state : null);
    // ANCHE I kWh VOGLIONO IL TRATTINO. `oggi[k] ?? 0` scriveva "0,00 kWh"
    // quando l'attributo non c'e' per niente: si leggeva "kWh presi dalla
    // rete: 0,00" con la riga Totale qui sotto a "—". Zero e "non lo so" non
    // sono la stessa cosa, come gia' fa _euro().
    const kWh = (v) => {
      const n = Number(v);
      return v === null || v === undefined || v === "" || !Number.isFinite(n)
        ? "—" : `${numero(n, 2)} kWh`;
    };
    const riga = (label, k, euro = true, colore = null, forte = false) => this._statRow2c(colore, forte, label,
      euro ? this._euro(oggi[k]) : kWh(oggi[k]),
      euro ? this._euro(mese[k]) : kWh(mese[k]));
    return `
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Il conto, voce per voce &nbsp;(oggi &middot; mese)</div>
        ${riga("kWh presi dalla rete", "kwh", false, "#3fb4ea")}
        ${riga("Energia", "energia", true, "#2fbfb0")}
        ${riga("Rete e oneri", "rete_e_oneri", true, "#f28c3c")}
        ${riga("Accise", "accise", true, "#a283f2")}
        ${riga("Quota fissa", "quota_fissa", true, "#f06e82")}
        ${riga("IVA", "iva", true, "#8e98a4")}
        ${this._statRow2c("#e2ad1c", true, "Totale", tot(cfg.bill_today), tot(cfg.bill_month))}
      </div>
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Fotovoltaico</div>
        ${riga("Risparmio (energia che non hai comprato)", "risparmio_fotovoltaico", true, "#43b86a")}
      </div>`;
  }

  _openConto() {
    this._openDialog("Il conto della luce", this._contoHtml());
  }
  // --- fine aggiunta ----------------------------------------------------

  // La tariffa scritta nel riquadro "La tua tariffa". Gli aiutanti hanno un
  // nome fisso: li crea la scheda, e i conti si fanno qui senza sensori.
  _tariffa() {
    const n = (id) => numeroVero((this._hass.states[id] || {}).state);
    return {
      energia: n("input_number.prezzo_luce_energia"),
      totale: n("input_number.prezzo_energia"),
      quota: n("input_number.quota_fissa_energia_giorno"),
    };
  }

  // Quanti giorni durava il periodo appena finito. Non lo indovino dal nome:
  // lo dice il contatore, che sa quando si e' azzerato e quando lo rifara'.
  // Un mese pero' non dura sempre uguale, quindi quello lo conto all'indietro.
  _giorniDelPeriodo(entityId) {
    const a = (this._hass.states[entityId] || {}).attributes || {};
    if (!a.last_reset || !a.next_reset) return 0;
    const da = new Date(a.last_reset);
    const a_ = new Date(a.next_reset);
    if (isNaN(da) || isNaN(a_)) return 0;
    const giorni = (a_ - da) / 86400000;
    // Un mese non dura sempre uguale: lo conto all'indietro dal giorno in cui
    // il contatore si e' azzerato. Ma solo se e' un MESE: su un bimestre
    // (una sessantina di giorni) il giro all'indietro di un mese solo dava
    // mezza quota fissa.
    if (giorni >= 27 && giorni <= 40) {
      const prima = new Date(da);
      prima.setMonth(prima.getMonth() - 1);
      return Math.round((da - prima) / 86400000);
    }
    if (giorni > 40 && giorni <= 70) {
      const prima = new Date(da);
      prima.setMonth(prima.getMonth() - 2);
      return Math.round((da - prima) / 86400000);
    }
    return Math.round(giorni);
  }

  // Il costo di un periodo finito quando nessun sensore se l'e' segnato:
  // i kWh per il prezzo, piu' la quota fissa dei giorni che e' durato.
  // Il costo di un periodo finito, quando il sensore del costo non tiene il
  // periodo precedente: i kWh per il prezzo pieno, piu' la quota fissa dei
  // giorni che il periodo e' durato.
  //
  // Ma se i kWh sono ZERO il periodo non c'e' stato: e' il contatore creato a
  // meta' mese, che di mese scorso non ne ha uno. Li' la quota fissa da sola
  // inventava un numero dal niente - "0,00 kWh - 7,05 EUR" - e sembrava vero.
  // Zero kWh in una casa vuol dire che quel periodo non esiste, non che hai
  // consumato niente pagando il fisso.
  _costoRicavato(p) {
    const st = p.energy ? this._hass.states[p.energy] : null;
    if (!st) return "\u2014";
    const k = numeroVero(p.energy_attr ? (st.attributes || {})[p.energy_attr] : st.state);
    const t = this._tariffa();
    if (!(k > 0) || !(t.totale > 0)) return "\u2014";
    return this._euro(k * t.totale + (t.quota || 0) * this._giorniDelPeriodo(p.energy));
  }

  // LE ORE DI OGGI. Il contatore "Ora" si ricorda solo l'ora appena finita:
  // le altre stanno nelle statistiche a lungo termine, un secchiello per ora.
  // Chiedo i kWh della rete e quelli del fotovoltaico arrivato in casa, e per
  // ogni ora dico il consumo vero (la somma) e quanto e' costato (la sola
  // rete per il prezzo: il sole non si paga).
  async _oreDiOggi() {
    const cfg = this._config;
    const c_e = (this._hass || {}).states || {};
    // Il SENSORE prima del contatore. Un contatore di utenza si azzera, si
    // tara e si ricrea, e ogni volta lascia un gradino nelle statistiche che
    // finisce tutto dentro a un'ora sola; il sensore che sale sempre no.
    const sorgente = (v, riserva) => {
      const primo = Array.isArray(v) ? v[0] : v;
      return (primo && c_e[primo]) ? primo : riserva;
    };
    const rete = ((comeElenco(cfg.periods).find((p) =>
      String(p.label || "").trim().toLowerCase() === "oggi") || {}).energy) || null;
    const fv = sorgente(cfg.fv_casa_entita, cfg.fv_casa_oggi || null);
    const quali = [rete, fv].filter(Boolean);
    if (!quali.length) return null;
    const ora = new Date();
    const mezzanotte = new Date(ora.getFullYear(), ora.getMonth(), ora.getDate());
    let risposta;
    try {
      risposta = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: mezzanotte.toISOString(),
        statistic_ids: quali,
        period: "hour",
        types: ["change"],
      });
    } catch (e) { return null; }
    const perOra = new Map();
    const metti = (eid, campo) => {
      ((risposta || {})[eid] || []).forEach((g) => {
        const q = typeof g.start === "number" ? g.start : Date.parse(g.start);
        const v = Number(g.change);
        if (!Number.isFinite(v)) return;
        const riga = perOra.get(q) || { quando: new Date(q), rete: 0, fv: 0 };
        riga[campo] += v;
        perOra.set(q, riga);
      });
    };
    if (rete) metti(rete, "rete");
    if (fv) metti(fv, "fv");
    return [...perOra.values()].sort((a, b) => b.quando - a.quando);
  }

  // L'elenco disegnato. Lo riempio DOPO aver aperto la finestra, perche' le
  // statistiche arrivano dalla rete: prima c'e' il posto, poi i numeri.
  _scriviOre(righe) {
    const posto = this._root.querySelector(".dm-e-ore");
    if (!posto) return;
    if (!righe || !righe.length) {
      posto.innerHTML = `<div class="dm-ap-vuoto">${T("Per ora non c'e' niente da mostrare.")}</div>`;
      return;
    }
    const t = this._tariffa();
    const quando = (d) => d.toLocaleTimeString(laLocale(), { hour: "2-digit", minute: "2-digit" });
    posto.innerHTML = righe.map((r) => {
      const tot = r.rete + r.fv;
      const euro = t.totale > 0 ? this._euro(r.rete * t.totale) : "\u2014";
      return this._statRow2(quando(r.quando), numero(tot, 2) + " kWh", euro);
    }).join("");
  }

  // Quante voci per colonna. La sinistra si riempie per prima: la meta'
  // arrotondata per ECCESSO, cosi' con 11 voci fa 6 e 5 e il vuoto - se c'e'
  // - resta in fondo a destra. Le conto dal disegno e non dalla
  // configurazione, perche' certe righe si disegnano solo se hanno i loro
  // sensori: contando le chiavi ne conterei anche di invisibili.
  _sistemaColonne() {
    const lista = this._root && this._root.querySelector(".dm-ap-cycle-list");
    if (!lista) return;
    const quante = lista.children.length;
    const perColonna = Math.max(1, Math.ceil(quante / 2));
    if (lista._perColonna === perColonna) return;
    lista._perColonna = perColonna;
    lista.style.setProperty("--righe", perColonna);
  }

  _openStats() {
    const hass = this._hass;
    const cfg = this._config;
    const val = (id, digits, attr) => this._val(hass, id, digits, attr);

    // dal piu' corto al piu' lungo: nella configurazione stanno nell'ordine
    // in cui sono nati (Oggi, Mese, Ora, Settimana) e l'Ora in mezzo sembrava
    // un errore. Quelli che non riconosco restano in fondo, come stavano.
    const QUANTO_DURA = ["ora", "oggi", "settimana", "mese", "bimestre", "bolletta"];
    const quanto = (p) => {
      const i = QUANTO_DURA.indexOf(String(p.label || "").trim().toLowerCase());
      return i < 0 ? QUANTO_DURA.length : i;
    };
    const periodsHtml = comeElenco(cfg.periods)
      .map((p, i) => [p, i])
      .sort((a, b) => quanto(a[0]) - quanto(b[0]) || a[1] - b[1])
      .map(([p]) => this._statRow2(p.label, val(p.energy, 2), val(p.cost, 2),
        this._daQuando(p.energy)))
      .join("");

    const prevHtml = comeElenco(cfg.periods_prev)
      .map((p) => {
        // se il sensore del costo non tiene il periodo precedente, lo ricavo
        const costo = val(p.cost, 2, p.cost_attr);
        return this._statRow2(p.label, val(p.energy, 2, p.energy_attr),
          costo === "\u2014" ? this._costoRicavato(p) : costo);
      })
      .join("");

    this._openDialog("Statistiche", `
      ${cfg.bill_today || cfg.bill_month ? this._contoHtml() : ""}
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Consumi per periodo</div>${periodsHtml}</div>
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Oggi, ora per ora</div>
        <div class="dm-ap-sec-nota">${T("i kWh sono il consumo vero, gli euro la sola parte presa dalla rete")}</div>
        <div class="dm-e-ore"><div class="dm-ap-vuoto">${T("Caricamento...")}</div></div></div>
      ${prevHtml ? `<div class="dm-ap-sec"><div class="dm-ap-sec-cap">Periodo precedente</div>${prevHtml}</div>` : ""}
    `);
    // le ore arrivano dalla rete: la finestra e' gia' aperta, i numeri ci
    // entrano dentro quando ci sono
    this._oreDiOggi().then((r) => this._scriviOre(r)).catch(() => this._scriviOre(null));
    const overlay = this._root.querySelector(".dm-ap-overlay");
    const chartBtn = document.createElement("button");
    chartBtn.type = "button";
    chartBtn.className = "dm-ap-action-btn";
    chartBtn.style.width = "100%";
    chartBtn.style.marginTop = "2px";
    chartBtn.textContent = T("Andamento");
    chartBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this._apriGrafico(this._curveDellaCasa(), "Andamento");
    });
    overlay.querySelector(".dm-ap-dialog-body").appendChild(chartBtn);
  }

  // --- Top consumo automatico (aggiunta cash83) -----------------------
  // Tutti i sensori con device_class "power" in W/kW, tranne il totale casa e
  // quelli che contengono una delle parole di top_exclude (produzione, batterie...).
  // L'ELENCO delle prese, tenuto da parte. preseDiCasa() passa su TUTTE le
  // entita' della casa e poi le ordina: `set hass` scatta a ogni cambio di
  // stato di qualunque cosa, e _topText + _barre facevano due scansioni
  // complete ogni volta. L'elenco pero' cambia di rado (un'entita' nuova, la
  // configurazione cambiata): me lo ricordo e rileggo solo i watt, che invece
  // cambiano sempre. Lo rifaccio quando cambia il numero di entita', quando
  // cambia la configurazione, e comunque ogni mezzo minuto - se no una presa
  // tornata leggibile dopo un riavvio (preseDiCasa scarta chi non e' un
  // numero) sarebbe rimasta fuori per sempre.
  _elencoPrese(hass) {
    const quante = Object.keys(hass.states || {}).length;
    const adesso = Date.now();
    if (this._prese && this._preseQuante === quante && this._preseCfg === this._config
        && adesso - this._preseQuando < 30000) return this._prese;
    const cfg = this._config;
    // il nome scritto nella scheda vince su quello dell'entita'
    const miei = cfg.nomi_prese || {};
    this._prese = preseDiCasa(hass)
      .filter((x) => contaNelTop(cfg, x.entity))
      .map((x) => ({ label: miei[x.entity] || x.nome, entity: x.entity }));
    this._preseQuante = quante;
    this._preseCfg = this._config;
    this._preseQuando = adesso;
    return this._prese;
  }

  // I watt che il fotovoltaico sta mandando in casa adesso, dal sensore
  // scelto nell'editor ("Fotovoltaico in casa"). Puo' essere uno o piu' di
  // uno: li sommo. Se non si sa niente torna NaN.
  _wattFotovoltaico(hass) {
    const sorgenti = comeElenco(this._config.fv_casa_entita).filter(Boolean);
    if (!sorgenti.length) return NaN;
    let somma = NaN;
    sorgenti.forEach((eid) => {
      const st = hass.states[eid];
      if (!st) return;
      let n = numeroVero(st.state);
      if (!Number.isFinite(n)) return;
      const u = String((st.attributes || {}).unit_of_measurement || "").trim().toLowerCase();
      if (u === "kw") n *= 1000;
      somma = (Number.isFinite(somma) ? somma : 0) + Math.max(0, n);
    });
    return somma;
  }

  _autoLoads(hass) {
    const cfg = this._config;
    // i watt di adesso, dall'elenco che mi sono tenuto; l'ordine lo rifaccio
    // qui, perche' chi consuma di piu' cambia di continuo
    const loads = this._elencoPrese(hass).map((x) => {
      const st = hass.states[x.entity];
      let w = st ? numeroVero(st.state) : NaN;
      const u = String(((st || {}).attributes || {}).unit_of_measurement || "").trim().toLowerCase();
      if (u === "kw") w *= 1000;
      return { label: x.label, entity: x.entity, live: Number.isFinite(w) ? Math.max(0, w) : 0 };
    }).sort((a, b) => b.live - a.live);
    const tot = this._wattCasa(hass);
    const misurato = loads.reduce((t, l) => t + l.live, 0);
    // RETE PIU' SOLE. power_entity misura solo quello che entra DALLA RETE
    // (sta scritto in _curveDellaCasa), mentre le prese misurano il consumo
    // vero, che il sole lo paga lui. Con il fotovoltaico che produce il
    // confronto "prese contro casa" era truccato: il non misurato si
    // schiacciava a zero e partiva l'avviso del doppione ogni ora di sole,
    // invitando a smontare una configurazione sana.
    const fv = this._wattFotovoltaico(hass);
    const casa = Number.isFinite(tot) ? tot + (Number.isFinite(fv) ? fv : 0) : NaN;
    const non = Number.isFinite(casa) ? Math.max(0, casa - misurato) : null;
    // Se le prese sommate superano la casa, da qualche parte c'e' un doppione:
    // quasi sempre un sensore che e' il TOTALE di altri gia' contati. Non posso
    // saperlo da solo (nessuno me lo dice), ma posso dirlo invece di far finta
    // che il non misurato sia zero. Lo dico solo se la differenza NON si
    // spiega col fotovoltaico: se c'e' un impianto ma non so quanto sta
    // dando in questo momento, sto zitto.
    const fvIgnoto = !Number.isFinite(fv)
      && !!(cfg.fv_casa_entita || cfg.fv_casa_oggi || cfg.fv_casa_settimana || cfg.fv_casa_mese);
    const doppione = Number.isFinite(casa) && !fvIgnoto
      && misurato > casa + Math.max(20, casa * 0.05);
    return { loads, non, tot, casa, doppione, misurato };
  }


  // Quali barre far vedere adesso: o quelle scritte nell'editor, o - se hai
  // scelto "le piu' accese" - le prime della casa in questo momento.
  // le scatole delle barre, quante ne servono
  _rifaiBarre(quante) {
    const metersEl = this._root.querySelector(".dm-ap-meters");
    if (!metersEl) return;
    metersEl.innerHTML = "";
    for (let i = 0; i < quante; i++) {
      const div = document.createElement("div");
      div.className = "dm-ap-meter dm-c-meter-clickable";
      div.dataset.circuitIndex = i;
      div.innerHTML = `<div class="dm-ap-meter-row"><span class="dm-e-c-name"></span><strong class="dm-e-c-val">0 W</strong></div>
        <div class="dm-ap-bar"><i class="dm-e-c-bar" style="width:0%"></i></div>`;
      div.addEventListener("click", (e) => {
        e.stopPropagation();
        const q = div._circuito;
        if (q) this._openMeterChart(q.entity, q.label, "#38bdf8");
      });
      metersEl.appendChild(div);
    }
  }

  // `auto` arriva da fuori: `set hass` fa il conto una volta sola e lo passa
  // qui e a _topText, invece di farne fare una scansione per uno.
  _barre(hass, auto) {
    const cfg = this._config;
    if (cfg.barre_vive) {
      const quante = Number(cfg.barre_quante) || 6;
      const { loads } = auto || this._autoLoads(hass);
      const scala = (w) => Math.min(3500, Math.max(500, Math.ceil((w || 0) * 1.3 / 500) * 500));
      // il fondo scala me lo ricordo: se no la barra si riscala mentre guardi
      this._scale = this._scale || {};
      return loads.slice(0, quante).map((l, ordine) => {
        const m = Math.max(this._scale[l.entity] || 0, scala(l.live));
        this._scale[l.entity] = m;
        return { c: { label: l.label, entity: l.entity, max: m }, ordine, live: l.live };
      });
    }
    const lista = comeElenco(cfg.circuits).map((c, ordine) => {
      const v = numeroVero(hass.states[c.entity]?.state);
      return { c, ordine, live: Number.isFinite(v) ? Math.max(0, v) : 0 };
    });
    if (cfg.barre_in_ordine !== false) lista.sort((a, b) => b.live - a.live || a.ordine - b.ordine);
    return lista;
  }

  _topText(hass, auto) {
    const cfg = this._config;
    if (!cfg.top_auto) return "—";
    const { loads, non } = auto || this._autoLoads(hass);
    const min = cfg.top_min_w ?? 5;
    let best = loads[0] && loads[0].live >= min ? loads[0] : null;
    if (non !== null && non >= min && (!best || non > best.live)) {
      best = { label: cfg.unmeasured_label || "Non misurato", live: non };
    }
    return best ? `${best.label}: ${Math.round(best.live)} W` : "Nessuno";
  }

  // LO SCONTRINO. Rifa' le righe della bolletta leggendole da UN sensore:
  // lo stato e' il totale, e ogni attributo che si chiama `voce_qualcosa`
  // diventa una riga. Cosi' la scheda non sa niente di accise e canoni -
  // le voci le decide chi scrive il sensore, e domani possono cambiare
  // senza toccare qui.
  _openScontrino() {
    const id = this._config.scontrino_entita;
    if (!this._hass) {
      this._openDialog("Scontrino", `<div class="dm-ap-reset-note">
        I dati non sono ancora arrivati.</div>`);
      return;
    }
    const st = this._hass.states[id];
    if (!st) {
      this._openDialog("Scontrino", `<div class="dm-ap-reset-note">
        Manca il sensore dello scontrino${id ? ` (<b>${esc(id)}</b>)` : ""}.
        Si indica con <code>scontrino_entita</code>.</div>`);
      return;
    }
    const a = st.attributes || {};
    // un valore che non e' un numero (il sensore e' `unavailable`, l'attributo
    // e' nullo, qualcuno ci ha messo una lista) diventa un trattino: scrivere
    // "null €" o "[object Object]" e' peggio che non scrivere niente
    const conUnita = (v, cifre, unita) => {
      const n = numeroVero(v);
      return Number.isFinite(n) ? `${numero(n, cifre)} ${unita}` : "—";
    };
    const euro = (v) => conUnita(v, 2, "€");
    // le voci, nell'ordine in cui il sensore le elenca
    const voci = Object.keys(a)
      .filter((k) => k.indexOf("voce_") === 0)
      .map((k) => {
        // `voce_` da sola lascerebbe la riga senza etichetta
        const nome = k.slice(5).replace(/_+/g, " ").trim();
        return this._statRow(
          nome ? nome.replace(/^./, (c) => c.toUpperCase()) : "Voce",
          euro(a[k])
        );
      }).join("");
    const dettagli = [
      a.consumi_kwh !== undefined ? this._statRow("Energia consumata", conUnita(a.consumi_kwh, 1, "kWh")) : "",
      a.prezzo_al_kwh !== undefined ? this._statRow("Al kWh, tutto compreso", conUnita(a.prezzo_al_kwh, 4, "€")) : "",
      a.prezzo_solo_energia !== undefined ? this._statRow("di cui la sola energia", conUnita(a.prezzo_solo_energia, 5, "€")) : "",
    ].join("");
    // il totale va in risalto: `_statRow` fa l'escape, quindi un <b> dentro
    // al testo si vedrebbe scritto. Si usa la classe che hanno le altre
    // righe forti della scheda.
    const totale = this._statRow("Totale", euro(st.state))
      .replace('class="dm-ap-row"', 'class="dm-ap-row dm-colore dm-forte" style="--c:#e2ad1c"');
    const date = [
      a.emissione_stimata ? this._statRow("Arriva verso il", String(a.emissione_stimata)) : "",
      a.pagamento_stimato ? this._statRow("Si paga verso il", String(a.pagamento_stimato)) : "",
    ].join("");
    this._openDialog("Scontrino", `
      <div class="dm-ap-sec">
        <div class="dm-ap-sec-cap">${esc(a.periodo || "Periodo in corso")}</div>
        ${dettagli}${voci}
        ${totale}
      </div>
      ${date ? `<div class="dm-ap-sec"><div class="dm-ap-sec-cap">Quando</div>${date}</div>` : ""}
      ${a.nota ? `<div class="dm-ap-reset-note">${esc(a.nota)}</div>` : ""}
    `);
  }

  _openConsumi() {
    const cfg = this._config;
    if (!cfg.top_auto) return this._openConsumiOriginale();
    const hass = this._hass;
    const auto = this._autoLoads(hass);
    const { loads, non, tot, casa, doppione, misurato } = auto;
    const righe = loads.slice();
    if (non !== null) righe.push({ label: cfg.unmeasured_label || "Non misurato", live: non, non: true });
    righe.sort((x, y) => y.live - x.live);
    const rows = righe.map((c) => this._statRow(c.label, `${numero(c.live, 0)} W`)).join("");
    // se le prese sommate superano la casa c'e' un doppione (di solito un
    // sensore che e' gia' la somma di altri): dirlo, invece di mostrare un
    // "Non misurato" schiacciato a zero che sembra giusto e non lo e'
    // nel messaggio ci va il consumo VERO (rete + sole), che e' quello con cui
    // ho fatto il confronto: scriverci la sola rete non tornava con i conti
    const avviso = doppione
      ? `<div class="dm-ap-reset-note">Le prese sommate fanno ${Math.round(misurato)} W ma la casa
         ne misura ${Math.round(casa)}: qualcuna è contata due volte, di solito un sensore che
         è già la somma di altri. Si toglie dall'editor, togliendole la spunta
         in «Top consumo».</div>`
      : "";
    this._openDialog("Consumi", `
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">In evidenza</div>${this._statRow("Top consumo", this._topText(hass, auto))}${Number.isFinite(tot) ? this._statRow("Totale casa", `${tot.toFixed(0)} W`) : ""}</div>
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Tutte le prese e i sensori (live)</div>${rows}${avviso}</div>
    `);
  }
  // --- fine aggiunta ----------------------------------------------------

  _openConsumiOriginale() {
    const hass = this._hass;
    const cfg = this._config;
    const circuits = comeElenco(cfg.circuits)
      .map((c) => ({ ...c, live: numeroVero(hass.states[c.entity]?.state) || 0 }))
      .sort((a, b) => b.live - a.live);

    const rows = circuits.map((c) => this._statRow(c.label, `${numero(c.live, 0)} W`)).join("");
    this._openDialog("Circuiti", `
      <div class="dm-ap-sec"><div class="dm-ap-sec-cap">Tutti i circuiti (live)</div>${rows}</div>
    `);
  }

  set hass(hass) {
    this._hass = hass;
    scegliLingua(hass);
    if (!this._config) return;
    // Il disegno lo facciamo in setConfig, che Home Assistant chiama PRIMA di
    // darci hass: la prima volta la lingua non la sapevamo ancora. Adesso la
    // sappiamo: se non e' quella di prima, rifaccio il disegno una volta sola.
    if (this._linguaDisegnata !== laLingua()) {
      this._linguaDisegnata = laLingua();
      this.setConfig(this._config);
    }
    // Home Assistant passa di qui a ogni cambio di stato di TUTTA la casa.
    // Invece di rifare tutto il disegno per ognuno, i cambi che arrivano
    // insieme li raggruppo: disegno una volta sola, con l'ultimo valore.
    const adesso = Date.now();
    if (this._ultimoGiro && adesso - this._ultimoGiro < 150) {
      if (!this._giroDopo) {
        this._giroDopo = setTimeout(() => {
          this._giroDopo = 0;
          // `|| this._root` annullava il controllo: _root c'e' sempre dopo
          // setConfig, quindi una scheda tolta dalla pagina rifaceva tutto
          // il giro scrivendo in uno shadow DOM morto.
          if (this.isConnected) this.hass = this._hass;
        }, 150);
      }
      return;
    }
    this._ultimoGiro = adesso;

    const cfg = this._config;

    const watt = this._wattCasa(hass);
    const wattVal = Number.isFinite(watt) ? Math.max(0, watt) : 0;
    // La tariffa: gli aiutanti hanno un nome fisso, li creo io dal riquadro
    // "La tua tariffa". Servono a fare i conti qui, senza sensori in mezzo.
    const tariffa = (() => {
      const n = (id) => numeroVero((hass.states[id] || {}).state);
      return {
        energia: n("input_number.prezzo_luce_energia"),
        totale: n("input_number.prezzo_energia"),
        quota: n("input_number.quota_fissa_energia_giorno"),
      };
    })();
    const wattText = this._root.querySelector(".dm-e-watt");
    if (wattText) wattText.textContent = numero(wattVal, 0);
    // la seconda foto, quella "mentre lavora": qui la casa sta consumando
    this._aggiornaFoto(wattVal > 0);

    // Il sensore del costo comanda, MA solo se dice davvero qualcosa: prima
    // bastava che ESISTESSE, e se era unavailable/unknown _val tornava "—" e
    // il ramo che sa fare il conto (kWh x prezzo) non veniva mai preso. La
    // gemella lo risolve cosi' in elettro-elettrodomestico ("se quel sensore
    // e' rotto NON deve lasciare il trattino").
    const costoBuono = (eid) => {
      const st = eid ? hass.states[eid] : null;
      if (!st || ["unavailable", "unknown", "none", ""].includes(st.state)) return false;
      return Number.isFinite(numeroVero(st.state));
    };

    // I periodi si cercano per NOME: se l'elenco ne ha meno di quattro (un
    // contatore cancellato, uno non creato) le posizioni slittano e la
    // casella mostrerebbe la settimana chiamandola "oggi".
    const periodo = (nome, posto) => {
      const l = comeElenco(cfg.periods);
      return l.find((p) => String(p.label || "").trim().toLowerCase() === nome) || l[posto];
    };
    const pOggi = periodo("oggi", 1);
    const pMese = periodo("mese", 3);
    if (pOggi) {
      { const x = this._root.querySelector(".dm-e-today-kwh"); if (x) x.textContent = this._val(hass, pOggi.energy, 2); }
      { const x = this._root.querySelector(".dm-e-today-cost");
        if (x) {
          const k = numeroVero((hass.states[pOggi.energy] || {}).state);
          x.textContent = costoBuono(pOggi.cost) ? this._val(hass, pOggi.cost, 2)
            : (Number.isFinite(k) && tariffa.totale > 0
              ? this._euro(k * tariffa.totale + (tariffa.quota || 0)) : "\u2014");
        } }
    }
    if (pMese) {
      { const x = this._root.querySelector(".dm-e-month-cost");
        if (x) {
          const k = numeroVero((hass.states[pMese.energy] || {}).state);
          x.textContent = costoBuono(pMese.cost) ? this._val(hass, pMese.cost, 2)
            : (Number.isFinite(k) && tariffa.totale > 0
              ? this._euro(k * tariffa.totale + (tariffa.quota || 0) * new Date().getDate()) : "\u2014");
        } }
      { const x = this._root.querySelector(".dm-e-month-kwh"); if (x) x.textContent = this._val(hass, pMese.energy, 2); }
    }
    {
      // la riga della bolletta: il periodo della bolletta (mese o bimestre),
      // kWh e euro insieme
      const x = this._root.querySelector(".dm-e-bolletta");
      if (x) {
        const kwh = cfg.bolletta_energia ? this._val(hass, cfg.bolletta_energia, 1) : "";
        // il contatore degli euro si chiama "EUR": lo scrivo col simbolo
        // anche qui il sensore deve DIRE qualcosa: se e' unavailable _euro()
        // tornava "—", che e' pieno, e il conto qui sotto non partiva piu'
        let euro = costoBuono(cfg.bolletta_costo)
          ? this._euro(hass.states[cfg.bolletta_costo].state) : "";
        if (!euro && cfg.bolletta_energia && tariffa.totale > 0) {
          const st = hass.states[cfg.bolletta_energia];
          const k = numeroVero(st?.state);
          // I GIORNI DAL CALENDARIO, NON DA last_reset. Il contatore del
          // bimestre, se lo rinomini, riazzera last_reset e giura di avere
          // due settimane quando il bimestre ne ha cinque: i kWh restano
          // giusti, la quota fissa no (misurato in casa: 35 giorni invece di
          // 55, cioe' 10,84 EUR in meno). E' lo stesso errore che i template
          // che creo io hanno gia' pagato una volta. Il bimestre comincia il
          // primo del mese dispari, come li scrivo in creaSensoriBase.
          //
          // MESE O BIMESTRE lo dice il contatore stesso: da un azzeramento al
          // prossimo passa un mese o due. Dal 01/11/2026 in casa la bolletta
          // e' MENSILE, e contare il bimestre metteva 45 giorni di quota fissa
          // invece di 15 (52,99 EUR invece di 36,68). Mi fido della durata solo
          // se l'ultimo azzeramento e' quello vero, a mezzanotte del primo del
          // mese: uno rinominato a meta' periodo racconta una durata falsa, e
          // allora resta il bimestre come prima.
          const oggi = new Date();
          const att = (st && st.attributes) || {};
          const azzerato = new Date(att.last_reset);
          const durata = (new Date(att.next_reset) - azzerato) / 86400000;
          const mensile = Number.isFinite(durata) && durata > 0 && durata <= 32
            && azzerato.getDate() === 1 && azzerato.getHours() === 0 && azzerato.getMinutes() < 5;
          const inizio = mensile ? new Date(oggi.getFullYear(), oggi.getMonth(), 1)
            : new Date(oggi.getFullYear(), oggi.getMonth() - (oggi.getMonth() % 2), 1);
          const gg = Math.max(1, Math.round((new Date(oggi.getFullYear(), oggi.getMonth(),
            oggi.getDate()) - inizio) / 86400000) + 1);
          if (Number.isFinite(k)) euro = this._euro(k * tariffa.totale + (tariffa.quota || 0) * gg);
        }
        x.textContent = [kwh, euro].filter(Boolean).join(" \u00b7 ") || "\u2014";
      }
    }
    this._sistemaColonne();
    // UNA SOLA VOLTA per giro: il conto delle prese serve al Top consumo e
    // alle barre, e prima ognuno dei due se lo rifaceva da capo
    const auto = cfg.top_auto || cfg.barre_vive ? this._autoLoads(hass) : null;
    { const x = this._root.querySelector(".dm-e-top"); if (x) x.textContent = this._topText(hass, auto); }
    // LE RIGHE TUE: quello che dice l'entita', scritto come hai scelto.
    // "valore" lascia fare a Home Assistant (numero e unita' sua), cosi' va
    // bene anche per i gradi, l'umidita' o una percentuale.
    righeMie(cfg).forEach((v) => {
      const x = this._root.querySelector(`.dm-e-mia[data-mia="${v.id}"]`);
      if (!x) return;
      const st = hass.states[v.mia.entita];
      if (!st || ["unknown", "unavailable"].includes(st.state)) { x.textContent = "\u2014"; return; }
      const n = numeroVero(st.state);
      // "come sta": i decimali che ha davvero (al massimo due), se no una
      // percentuale diventava "74,00 %" e i gradi "21,40 gradi"
      const dec = Math.min(2, (String(st.state).split(".")[1] || "").length);
      x.textContent = v.mia.come === "euro" ? this._euro(st.state)
        : v.mia.come === "kwh" ? (Number.isFinite(n) ? numero(n, 2) + " kWh" : "\u2014")
        : this._val(hass, v.mia.entita, Number.isFinite(n) ? dec : null);
      x.title = st.attributes?.friendly_name || v.mia.entita;
    });
    // I kWh arrivati dal fotovoltaico: oggi / settimana / mese. Faccio
    // vedere i periodi che esistono davvero, non tre trattini.
    [[".dm-e-fv-casa", "fv_casa"]].forEach(([sel, chi]) => {
      const x = this._root.querySelector(sel);
      if (!x) return;
      const n = (e) => {
        const st = e ? hass.states[e] : null;
        const v = st ? numeroVero(st.state) : NaN;
        return Number.isFinite(v) ? numero(v, 2) : null;
      };
      const quali = [["oggi", n(cfg[chi + "_oggi"])], ["settimana", n(cfg[chi + "_settimana"])],
        ["mese", n(cfg[chi + "_mese"])]].filter(([, v]) => v !== null);
      x.textContent = quali.length ? quali.map(([, v]) => v).join(" / ") + " kWh" : "\u2014";
      x.title = quali.map(([k]) => k).join(" / ");
    });
    // IL CONSUMO VERO: quello preso dalla rete piu' quello che il
    // fotovoltaico ha davvero mandato in casa. Non sommo pannelli e
    // batteria: si sovrappongono, perche' i kWh che il sole manda in
    // batteria e la batteria rende poi alla casa li conterei due volte.
    // Senza il contatore di "arrivato in casa" la riga non compare, invece
    // di far vedere una somma sbagliata.
    const veroEl = this._root.querySelector(".dm-e-consumo-vero");
    if (veroEl) {
      const kwh = (e) => {
        const st = e ? hass.states[e] : null;
        const v = st && !["unknown", "unavailable"].includes(st.state)
          ? numeroVero(st.state) : NaN;
        return Number.isFinite(v) ? v : null;
      };
      // il periodo si cerca per NOME, come fa tutto il resto del file: il
      // tasto "Crea contatori" scrive l'elenco in ordine Ora, Oggi, ... e
      // periods[0] era l'ULTIMA ORA sommata al sole di tutta la giornata.
      const rete = kwh((periodo("oggi", 1) || {}).energy);
      const dalFv = kwh(cfg.fv_casa_oggi);
      veroEl.textContent = (rete !== null && dalFv !== null)
        ? numero(rete + dalFv, 2) + " kWh" : "—";
      veroEl.title = (rete !== null && dalFv !== null)
        ? numero(rete, 2) + " " + T("dalla rete") + " + " + numero(dalFv, 2)
          + " " + T("dal fotovoltaico") : "";
    }
    const fvEl = this._root.querySelector(".dm-e-fv");
    if (fvEl) {
      // due numeri in una riga stretta: un simbolo solo e la barra a dividerli
      // (prima era "- 0,37 EUR . 9,58 EUR mese" e non ci stava mai)
      // Number("unavailable") || 0 faceva zero, e "- 0,00" si legge come
      // "oggi i pannelli non hanno risparmiato niente": non lo so, non lo dico.
      const n = (v) => { const x = numeroVero(v); return Number.isFinite(x) ? numero(x, 2) : "\u2014"; };
      // prima i contatori del risparmio, se la scheda ce li ha; se no gli
      // attributi del conto della bolletta, come si faceva prima
      const daContatore = cfg.risparmio_oggi || cfg.risparmio_mese;
      const oggiFv = daContatore ? hass.states[cfg.risparmio_oggi]?.state
        : hass.states[cfg.bill_today]?.attributes?.risparmio_fotovoltaico;
      const meseFv = daContatore ? hass.states[cfg.risparmio_mese]?.state
        : hass.states[cfg.bill_month]?.attributes?.risparmio_fotovoltaico;
      fvEl.textContent = (daContatore ? cfg.risparmio_mese : cfg.bill_month)
        ? `− ${n(oggiFv)} / ${n(meseFv)} €`
        : this._euro(oggiFv);
      fvEl.title = T("risparmio di oggi / del mese");
    }
    const kwhOggi = pOggi ? numeroVero((hass.states[pOggi.energy] || {}).state) : NaN;
    const senzaEl = this._root.querySelector(".dm-e-senzafv");
    if (senzaEl) {
      const b = hass.states[cfg.bill_today];
      if (b) {
        const a = b.attributes || {};
        senzaEl.textContent = this._euro(numeroVero(b.state) + numeroVero(a.risparmio_fotovoltaico || 0));
      } else if (costoBuono(pOggi && pOggi.cost) || (Number.isFinite(kwhOggi) && tariffa.totale > 0)) {
        // quello che pagheresti oggi se i pannelli non ci fossero: il costo di
        // oggi piu' il risparmio. Il costo lo prendo dal suo sensore quando
        // c'e' (fa la bolletta vera, con le accise del mese); kWh per il
        // prezzo tutto compreso e' solo il ripiego. Prima si faceva sempre il
        // ripiego, e la riga non tornava con "Oggi" qui accanto.
        const risp = numeroVero((hass.states[cfg.risparmio_oggi] || {}).state) || 0;
        const base = costoBuono(pOggi && pOggi.cost)
          ? numeroVero(hass.states[pOggi.cost].state)
          : kwhOggi * tariffa.totale + (tariffa.quota || 0);
        senzaEl.textContent = this._euro(base + risp);
      } else senzaEl.textContent = "\u2014";
    }
    const soloEl = this._root.querySelector(".dm-e-solo");
    if (soloEl) {
      const b = hass.states[cfg.bill_today];
      soloEl.textContent = b ? this._euro(b.attributes?.energia)
        : (Number.isFinite(kwhOggi) && tariffa.energia > 0 ? this._euro(kwhOggi * tariffa.energia) : "\u2014");
    }

    // Le barre si riordinano da sole: chi consuma di piu' sta in cima. A parita'
    // resta l'ordine che hai messo tu nell'editor, se no ballerebbero a vuoto.
    const barre = this._barre(hass, auto);
    const metersEl = this._root.querySelector(".dm-ap-meters");
    if (metersEl && metersEl.children.length !== barre.length) this._rifaiBarre(barre.length);
    barre.forEach(({ c, live }, i) => {
      const el = this._root.querySelector(`[data-circuit-index="${i}"]`);
      if (!el) return;
      el._circuito = c;
      const nome = el.querySelector(".dm-e-c-name");
      if (nome && nome.textContent !== c.label) nome.textContent = c.label;
      el.querySelector(".dm-e-c-val").textContent = `${numero(live, 0)} W`;
      // senza un fondo scala suo la barra restava a zero con i watt scritti
      // accanto: ripiego su quello di serie della scheda, come fa la gemella
      const fondo = numeroVero(c.max) || numeroVero(cfg.max_power) || 1000;
      const pct = Math.min(100, (live / fondo) * 100);
      const bar = el.querySelector(".dm-e-c-bar");
      bar.style.width = `${pct}%`;
      bar.style.background = meterSeverityColor(pct);
    });

    this._tastiAggiorna(hass);

  }

}
