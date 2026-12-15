// L'editor a clic di custom:casa-energia.
// Sopra: le impostazioni (ha-form di Home Assistant). Sotto: le righe del
// riquadro Oggi, da accendere/spegnere, trascinare in ordine e rinominare.
// I circuiti si scelgono come elenco di entita': il nome lo prendo dal
// sensore, e chi li ha gia' configurati a mano li ritrova come erano.

import { RIGHE_OGGI, righeMie } from './elettro-energia.js';
import { VERSIONE } from './versione.js';
import { ConEditor } from './elettro-condivisi.js';
import { numero, tastiDi, NOMI_DISEGNI as DISEGNI, comeElenco } from './elettro-comune.js';
import { T, TH, traduciSchema } from './lingua.js';
import { STILE_FOTO, STILE_DISEGNI } from './editor-foto.js';
import { contaNelTop, preseDiCasa } from './elettro-prepara.js';
import { STILE_EDITOR, confermaDoppia, disegnaRighe, disegnaTasti, titoloSez, haIlFuoco, dentroIlimiti } from './elettro-righe-editor.js';
import { creaFonte, creaRisparmio, ID_TOTALE, prezzoDellaCasa, idDellaVoce, VOCI_TARIFFA, scriviTariffa, creaSensoriBase } from './elettro-crea.js';

// quello che si legge sotto al campo. L'etichetta dice come si chiama
// l'impostazione; qui sotto c'e' a cosa serve - che e' la domanda vera.
const AIUTI = {
  finestra_righe: "Quanto coprono quello che c'e' dietro: 100 = pieni, 0 = si vede la foto attraverso. Serve quando hai messo una foto di sfondo e le scritte non si leggono.",
};

// il campo tiene una lista: quello che c'era prima (un'entita' sola) vale uguale
const lista = (v) => (Array.isArray(v) ? v : (v ? [v] : []));

const ETICHETTE = {
  name: "Nome della scheda",
  power_entity: "Potenza della casa (W) - obbligatoria",
  artwork: "Icona",
  interruttore: "Tasto \u23fb nella barra in alto: cosa accende e spegne",
  interruttore_usb: "Secondo tasto per le prese USB (se ci sono)",
  oggi_energia: "Contatore dei kWh di OGGI (aiutante «contatore di utenza», ciclo giornaliero)",
  oggi_costo: "Sensore degli EURO di oggi (i kWh per il prezzo)",
  mese_energia: "Contatore dei kWh del MESE (stesso aiutante, ciclo mensile)",
  mese_costo: "Sensore degli EURO del mese",
  max_power: "Fondo scala della barra (W, es. 3300 con 3 kW)",
  top_auto: "Top consumo automatico (cerca da solo tutte le prese che misurano)",
  top_min_w: "Sotto questi W non e' «top»",
  unmeasured_label: "Nome della voce «Non misurato»",
  top_include: "Prese da contare sempre (anche se escluse qui sotto)",
  top_exclude: "Parole che fanno escludere un sensore (batterie, inverter...)",
  bill_today: "Conto di oggi voce per voce (es. sensor.costi_luce_oggi)",
  bill_month: "Conto del mese voce per voce (es. sensor.costi_luce_mese)",
  fv_casa_oggi: "Contatore dei kWh arrivati in casa dal fotovoltaico, oggi (serve alla riga «Consumo totale»)",
  bolletta_energia: "Contatore dei kWh del periodo della bolletta (bimestre)",
  bolletta_costo: "Contatore degli euro dello stesso periodo",
  layout: "Disposizione della scheda",
  tema: "Chiaro o scuro (questa scheda soltanto)",
  finestra_apertura: "Come si apre il pop-up",
  finestra_apertura_durata: "Quanto dura l'apertura",
  finestra_largo: "Larghezza del pop-up (vuoto = 560)",
  finestra_immagine: "Foto di sfondo del pop-up (indirizzo)",
  finestra_sfondo: "Pop-up: la tinta della finestra (vuoto = come le schede)",
  finestra_trasparenza: "Pop-up: quanto e' trasparente la finestra",
  finestra_scritta: "Pop-up: il colore delle scritte",
  finestra_righe: "Pop-up: i riquadri delle scritte",
  velo_scuro: "Pop-up: quanto scurisce quello che c'e' dietro",
  velo_sfoca: "Pop-up: quanto sfoca quello che c'e' dietro",
};


const SCHEMA_TUTTO = [
  { name: "name", selector: { text: {} } },
  { name: "power_entity", required: true, selector: { entity: { domain: "sensor", device_class: "power" } } },
  { name: "g_aspetto", type: "expandable", flatten: true, title: "Aspetto e finestra del pop-up", schema: [
    { name: "layout", selector: { select: { mode: "dropdown", options: [
      { value: "classico", label: "Classico - la foto a sinistra" },
      { value: "centrato", label: "Centrato - la foto in mezzo, i numeri sotto" },
    ] } } },
    { name: "tema", selector: { select: { mode: "dropdown", options: [
      { value: "auto", label: "Automatico - come Home Assistant" },
      { value: "chiaro", label: "Sempre chiaro" },
      { value: "scuro", label: "Sempre scuro" },
    ] } } },
    { name: "finestra_apertura", selector: { select: { mode: "dropdown", options: [
      { value: "sfuma", label: "Sale e sfuma - discreta" },
      { value: "sboccia", label: "Sboccia dal tondino che hai premuto" },
      { value: "basso", label: "Entra dal basso, come un cassetto" },
      { value: "niente", label: "Nessuna animazione" },
    ] } } },
    { name: "finestra_apertura_durata",
      selector: { number: { min: 80, max: 2000, step: 20, mode: "slider", unit_of_measurement: "ms" } } },
    { name: "finestra_largo",
      selector: { number: { min: 400, max: 1400, step: 20, mode: "slider", unit_of_measurement: "px" } } },
    { name: "finestra_sfondo", selector: { color_rgb: {} } },
    { name: "finestra_trasparenza", selector: { number: { min: 0, max: 90, step: 5, mode: "slider", unit_of_measurement: "%" } } },
    { name: "finestra_scritta", selector: { color_rgb: {} } },
    { name: "finestra_righe", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
    { name: "velo_scuro", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
    { name: "velo_sfoca", selector: { number: { min: 0, max: 30, step: 1, mode: "slider", unit_of_measurement: "px" } } },
  ] },
];

// Appena apri vedi solo questi tre. Il resto sta in fondo, dietro a "Mostra
// tutte le impostazioni": e' un secondo modulo, cosi' i tre di sopra non si
// muovono e non si perde di vista quello che conta.
const SEMPLICI = ["name", "power_entity", "artwork"];
const SCHEMA_SEMPLICE = SEMPLICI
  .map((n) => SCHEMA_TUTTO.find((x) => x.name === n))
  .filter(Boolean);
// i campi lisci, senza il cassetto dell'ha-form: il cassetto lo faccio io,
// cosi' sta in riga con gli altri riquadri invece di vestirsi da solo
const SCHEMA_RESTO = SCHEMA_TUTTO
  .filter((x) => !SEMPLICI.includes(x.name))
  .flatMap((x) => (Array.isArray(x.schema) ? x.schema : [x]));


// Come si riconosce ogni tendina quando e' chiusa: icona, striscia di colore
// e una riga che dice cosa c'e' dentro. Le stesse regole dell'editor degli
// elettrodomestici: i disegni e il titolo li fa `elettro-righe-editor.js`.
const VESTITO = {
  tariffa: ["contatore", "#2fbfb0", "quanto paghi la luce, voce per voce"],
  contatori: ["contatore", "#7cc4ff", "i kWh della casa, e i costi che ne vengono"],
  tasti: ["accensione", "#43b86a", "le prese e le luci che accendi dalla scheda"],
  righe: ["lista", "#e2ad1c", "quali numeri si vedono nel riquadro, e in che ordine"],
  top: ["tachimetro", "#f06e82", "chi sta consumando di piu' in questo momento"],
  barre: ["barre", "#4fb0d8", "le barre dei circuiti sotto alla scheda"],
  aspetto: ["tavolozza", "#f06e82", "colori, trasparenza e velo della finestrella"],
};


// Le righe dei periodi dopo il tasto "Crea contatori e costi": una riga che
// avevi gia' e che funziona (contatore vivo) resta com'e', al massimo le metto
// il costo se non l'aveva; le righe che il tasto non fa ("Mese scorso")
// restano; quelle nuove si aggiungono in fondo. L'ordine e' il tuo.
function tieniLeRighe(patch, prima, viva) {
  const fuori = { ...patch };
  ["periods", "periods_prev"].forEach((k) => {
    if (!Array.isArray(fuori[k]) || !Array.isArray(prima[k])) return;
    const nuove = fuori[k];
    const righe = prima[k].filter(Boolean).map((v) => {
      const n = nuove.find((x) => x && x.label === v.label);
      if (!n) return v;
      if (!viva(v.energy)) return n;
      return viva(v.cost) || !n.cost ? v : { ...v, cost: n.cost };
    });
    nuove.forEach((n) => { if (n && !righe.some((x) => x.label === n.label)) righe.push(n); });
    fuori[k] = righe;
  });
  return fuori;
}

export class CasaEnergiaEditor extends ConEditor(HTMLElement) {
  // i quattro sensori dei conti stanno dentro `periods`: li tiro fuori per
  // nome, cosi' l'ordine nell'elenco non conta
  _periodo(nome) {
    return comeElenco(this._config.periods).find(
      (x) => String(x.label || "").trim().toLowerCase() === nome) || {};
  }

  // `top_auto` NON si mette nei dati del modulo: non sta in nessuno schema di
  // questo editor, quindi nessuno lo rimetterebbe a posto, e `ha-form` lo
  // rimanda indietro a ogni singola modifica (nome, potenza, tema...).
  // Com'era calcolato - assente diventava `false` - bastava rinominare la
  // scheda per spegnere da sola la spunta «Cerca da sola tutte le prese»:
  // l'elenco delle prese spariva e il Top consumo non cercava piu' niente.
  // Assente vuol dire ACCESO (la scheda legge `top_auto !== false`), e con lo
  // spread qui sotto il valore vero, quando c'e', passa com'e'.
  _datiForm() {
    const c = this._config;
    return { ...c,
      oggi_energia: this._periodo("oggi").energy || "",
      oggi_costo: this._periodo("oggi").cost || "",
      mese_energia: this._periodo("mese").energy || "",
      mese_costo: this._periodo("mese").cost || "",
      finestra_sfondo: this._versoRgb(c.finestra_sfondo),
      finestra_scritta: this._versoRgb(c.finestra_scritta) };
  }

  // rimette i quattro sensori dentro periods/periods_prev. "Ieri" e "mese
  // scorso" non sono altri sensori: sono l'attributo last_period di questi.
  _rimettiPeriodi(c, v) {
    const chiavi = ["oggi_energia", "oggi_costo", "mese_energia", "mese_costo"];
    // le quattro chiavi NON stanno in configurazione: sono solo le caselle
    const adesso = (k) => {
      const pezzi = k.split("_");
      return this._periodo(pezzi[0])[pezzi[1] === "energia" ? "energy" : "cost"] || "";
    };
    chiavi.forEach((k) => delete c[k]);
    // `_datiForm` mette SEMPRE queste quattro chiavi nei dati del modulo, e
    // `ha-form` le rimanda indietro tutte a ogni modifica: guardare se la
    // chiave c'e' non bastava, la guardia passava sempre e i periodi si
    // riscrivevano anche cambiando soltanto il tema. Qui conta solo se il
    // valore e' DAVVERO cambiato.
    const cambiate = chiavi.filter((k) => k in v && String(v[k] || "") !== adesso(k));
    if (!cambiate.length) return;
    const val = (k) => (cambiate.includes(k) ? String(v[k] || "") : adesso(k));
    const oggiE = val("oggi_energia"), oggiC = val("oggi_costo");
    const meseE = val("mese_energia"), meseC = val("mese_costo");
    // quali delle MIE voci restano in piedi: svuotate le caselle, vanno via
    const resta = { oggi: !!(oggiE || oggiC), mese: !!(meseE || meseC) };
    const restaPrima = { ieri: resta.oggi, "mese scorso": resta.mese };
    const miei = [];
    if (resta.oggi) miei.push({ label: "Oggi", energy: oggiE, cost: oggiC });
    if (resta.mese) miei.push({ label: "Mese", energy: meseE, cost: meseC });
    const mieiPrima = [];
    if (resta.oggi) mieiPrima.push({ label: "Ieri", energy: oggiE, energy_attr: "last_period", cost: oggiC, cost_attr: "last_period" });
    if (resta.mese) mieiPrima.push({ label: "Mese scorso", energy: meseE, energy_attr: "last_period", cost: meseC, cost_attr: "last_period" });
    const eti = (x) => String((x && x.label) || "").trim().toLowerCase();
    // Rimette le MIE voci dove erano, lasciando stare tutte le altre.
    // Prima l'elenco si riscriveva con Oggi e Mese davanti a tutto, e
    // Ora/Settimana/Bolletta cambiavano posto a ogni modifica; e quando qui
    // non c'era ne' «Oggi» ne' «Mese» (etichette diverse, o aiutanti
    // cancellati) il `delete` portava via anche quelle, che non sono mie.
    const fondi = (vecchi, nuovi, mie) => {
      const dentro = vecchi
        .filter((x) => !(eti(x) in mie) || mie[eti(x)])
        .map((x) => nuovi.find((n) => eti(n) === eti(x)) || x);
      return dentro.concat(nuovi.filter((n) => !dentro.some((x) => eti(x) === eti(n))));
    };
    const tutti = fondi(comeElenco(c.periods), miei, resta);
    if (tutti.length) c.periods = tutti; else delete c.periods;
    const prima = comeElenco(c.periods_prev);
    if (!prima.length) {
      // non c'era: lo scrivo io, com'e' sempre stato
      if (mieiPrima.length) c.periods_prev = mieiPrima;
    } else {
      // c'era: un `periods_prev` scritto a mano e' una scelta, non si
      // riscrive d'ufficio. Aggiorno solo le voci che ci sono gia'.
      const quelleLi = mieiPrima.filter((n) => prima.some((x) => eti(x) === eti(n)));
      const dopo = fondi(prima, quelleLi, restaPrima);
      if (dopo.length) c.periods_prev = dopo; else delete c.periods_prev;
    }
  }

  _cambiatoForm(v) {
    // le terne del selettore tornano esadecimali (e un colore che il
    // selettore non sapeva far vedere non si cancella: vedi _coloriDalForm)
    this._coloriDalForm(v, ["finestra_sfondo", "finestra_scritta"]);
    const c = { ...this._config };
    Object.keys(v).forEach((k) => {
      if (v[k] === "" || v[k] === undefined || v[k] === null) delete c[k];
      else c[k] = v[k];
    });
    // gli interruttori del pop-up: la scheda li vuole come {entity, label}
    this._rimettiPeriodi(c, v);
    this._config = c;
    this._emetti();
    // i moduli tengono una copia dei dati e la rimandano indietro TUTTA alla
    // modifica dopo: senza questo rinfresco, in quella finestra una modifica
    // fatta altrove (la griglia dei disegni, una spunta) tornava indietro
    this._rinfrescaModuli();
  }

  _disegnaRighe() {
    if (!this._righe) return;
    disegnaRighe(this._righe, [...RIGHE_OGGI, ...righeMie(this._config)], this._config, (c, come) => {
      this._config = c;
      this._emetti();
      // un cambio di NOME non rifa' l'elenco: `change` su una casella di
      // testo parte durante il mousedown che le toglie il fuoco, cioe' prima
      // del mouseup, e rifacendolo adesso il clic in corso andrebbe perso
      if (!come || come.ridisegna !== false) this._disegnaRighe();
      this._riassunti();
    });
    this._disegnaMie();
    { const sc = this.querySelector(".ce-mia-nuova");
      if (sc && this._hass) {
        sc.hass = this._hass;
        sc.includeDomains = ["sensor", "input_number", "counter", "number"];
      } }
    { const v = this.querySelector(".ce-barre-vive");
      if (v) v.checked = !!this._config.barre_vive;
      const q = this.querySelector(".ce-barre-quante");
      // `dataset.tocco` su questo campo non lo scriveva nessuno (lo scrive
      // solo `_disegnaTariffa`, sui campi .ce-t-*): la guardia era morta e il
      // numero appena digitato veniva sostituito mentre lo si scriveva.
      // Quello che serve e' sapere se il campo ha il fuoco ADESSO.
      if (q && !haIlFuoco(q)) q.value = this._config.barre_quante || 6;
      this._mostraQuante(); }
    { const sc = this.querySelector(".ce-barra-nuova");
      if (sc && this._hass) {
        sc.hass = this._hass;
        sc.includeDomains = ["sensor"];
        sc.entityFilter = (e) => {
          const id = typeof e === "string" ? e : e.entity_id;
          const a = ((this._hass.states[id] || {}).attributes) || {};
          const u = String(a.unit_of_measurement || "").toLowerCase();
          return a.device_class === "power" && (u === "w" || u === "kw");
        };
      } }
    { const o = this.querySelector(".ce-barre-ordine");
      if (o) o.checked = this._config.barre_in_ordine !== false; }
    { const fs = this.querySelector(".ce-barre-max");
      // `document.activeElement`, da dentro l'ombra di hui-card-element-editor,
      // torna l'host piu' esterno e MAI questo input: il confronto era sempre
      // vero e il campo si riscriveva mentre ci si scriveva dentro
      if (fs && !haIlFuoco(fs)) fs.value = this._config.max_power || ""; }
    this._disegnaCircuiti();
  }

  // i nomi e il fondo scala delle barre dei circuiti
  _disegnaCircuiti() {
    const box = this._circuiti;
    if (!box) return;
    const circ = this._config.circuits || [];
    box.innerHTML = circ.length ? "" : "<div class='ce-aiuto'>Nessun circuito: sceglili qui sopra.</div>";
    circ.forEach((c, k) => {
      const riga = document.createElement("div");
      riga.className = "ce-riga";
      riga.draggable = true;
      riga.innerHTML = `<span class="ce-presa" title="Trascina per spostarla">\u2807</span>`
        + `<span class="ent"></span><input type="text" class="nome"><input type="number" class="max" min="100" step="100" title="Fondo scala (W)"> W`
        + `<button type="button" class="ce-via" title="Togli questa barra">\u00d7</button>`;
      riga.querySelector(".ent").textContent = this._nomeDi(c.entity);
      // trascinare per cambiare l'ordine
      riga.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", String(k));
        riga.classList.add("ce-presa-su");
      });
      riga.addEventListener("dragend", () => riga.classList.remove("ce-presa-su"));
      riga.addEventListener("dragover", (e) => e.preventDefault());
      riga.addEventListener("drop", (e) => {
        e.preventDefault();
        const da = Number(e.dataTransfer.getData("text/plain"));
        if (!Number.isFinite(da) || da === k) return;
        const n = [...(this._config.circuits || [])];
        const [preso] = n.splice(da, 1);
        n.splice(k, 0, preso);
        this._config = { ...this._config, circuits: n };
        this._emetti();
        this._disegnaCircuiti();
      });
      riga.querySelector(".ce-via").addEventListener("click", () => {
        const n = [...(this._config.circuits || [])];
        n.splice(k, 1);
        this._config = { ...this._config, circuits: n };
        this._emetti();
        this._disegnaCircuiti();
      });
      const nome = riga.querySelector(".nome");
      nome.value = c.label || "";
      nome.placeholder = this._nomeDi(c.entity);
      const max = riga.querySelector(".max");
      max.value = c.max || 2500;
      const scrivi = () => {
        const n = [...(this._config.circuits || [])];
        n[k] = { ...n[k], label: nome.value.trim() || this._nomeDi(c.entity), max: Number(max.value) || 2500 };
        this._config = { ...this._config, circuits: n };
        this._emetti();
      };
      nome.addEventListener("change", scrivi);
      max.addEventListener("change", scrivi);
      box.appendChild(riga);
    });
  }

  // Qui c'era `_disegnaPrezzo()`: cercava .ce-prezzo-ent e .ce-prezzo, che in
  // QUESTO editor non esistono (stanno in quello dell'elettrodomestico),
  // quindi usciva alla seconda riga. La casa il prezzo lo prende dagli
  // aiutanti della tariffa, che hanno un nome fisso.

  // DIVERSA DI PROPOSITO da quella dell'elettrodomestico: per la casa voglio
  // solo contatori in kWh e che siano un totale (total / total_increasing)
  _kWhPossibili() {
    const st = (this._hass && this._hass.states) || {};
    return Object.keys(st).filter((id) => {
      if (!id.startsWith("sensor.")) return false;
      const a = st[id].attributes || {};
      return a.device_class === "energy" && String(a.unit_of_measurement || "").toLowerCase() === "kwh"
        && (a.state_class === "total" || a.state_class === "total_increasing");
    }).sort();
  }

  // Quello che arriva in casa dal fotovoltaico. Va bene sia un sensore in kWh
  // sia uno in Watt: i kWh me li calcolo io.
  // LE RIGHE TUE: una riga per ognuna, con nome, come scriverla e il cestino.
  // L'id se lo tiene: e' quello che finisce in `righe`, nei nomi e nei colori,
  // e non deve cambiare quando ne togli una di mezzo.
  _disegnaMie() {
    const box = this.querySelector(".ce-mie");
    if (!box) return;
    const mie = this._config.righe_mie || [];
    box.innerHTML = "";
    mie.forEach((r, i) => {
      const riga = document.createElement("div");
      riga.className = "ce-riga";
      riga.innerHTML = `<span class="ent"></span>
        <input type="text" class="nome" style="flex:1 1 120px;min-width:0">
        <select class="come">
          <option value="valore">${T("come sta")}</option>
          <option value="kwh">kWh</option>
          <option value="euro">€</option>
        </select>
        <button type="button" class="via" title="${T("Togli questa riga")}">✕</button>`;
      riga.querySelector(".ent").textContent = this._nomeDi(r.entita);
      riga.querySelector(".ent").title = r.entita;
      const nome = riga.querySelector(".nome");
      nome.placeholder = this._nomeDi(r.entita);
      nome.value = r.nome || "";
      nome.addEventListener("change", () => this._cambiaMia(i, { nome: nome.value.trim() }));
      const come = riga.querySelector(".come");
      come.value = r.come || "valore";
      come.addEventListener("change", () => this._cambiaMia(i, { come: come.value }));
      riga.querySelector(".via").addEventListener("click", () => this._togliMia(i));
      box.appendChild(riga);
    });
  }

  _cambiaMia(i, pezzo) {
    const mie = [...(this._config.righe_mie || [])];
    if (!mie[i]) return;
    mie[i] = { ...mie[i], ...pezzo };
    this._config = { ...this._config, righe_mie: mie };
    this._emetti();
    this._disegnaMie();
    this._disegnaRighe();
  }

  // togliendo una riga si toglie anche dall'ordine, dai nomi e dai colori:
  // se no resta un id fantasma in `righe` che non disegna piu' niente
  _togliMia(i) {
    const mie = [...(this._config.righe_mie || [])];
    const via = (mie[i] || {}).id;
    mie.splice(i, 1);
    const c = { ...this._config, righe_mie: mie };
    if (Array.isArray(c.righe)) c.righe = c.righe.filter((x) => x !== via);
    ["nomi_righe", "colori_righe"].forEach((k) => {
      if (c[k] && c[k][via] !== undefined) { c[k] = { ...c[k] }; delete c[k][via]; }
    });
    this._config = c;
    this._emetti();
    this._disegnaMie();
    this._disegnaRighe();
  }

  _aggiungiMia(entita) {
    if (!entita) return;
    const mie = [...(this._config.righe_mie || [])];
    // un id che non si ripete mai, nemmeno dopo aver tolto e rimesso
    let n = 1;
    while (mie.some((x) => x.id === "mia_" + n)) n += 1;
    const id = "mia_" + n;
    const st = (this._hass.states[entita] || {}).attributes || {};
    const u = String(st.unit_of_measurement || "").toLowerCase();
    mie.push({ id, entita, nome: this._nomeDi(entita),
      come: u === "kwh" ? "kwh" : (u === "€" || u === "eur") ? "euro" : "valore" });
    const c = { ...this._config, righe_mie: mie };
    // nasce accesa: se `righe` e' scritto, la metto in fondo
    if (Array.isArray(c.righe)) c.righe = [...c.righe, id];
    this._config = c;
    this._emetti();
    this._disegnaMie();
    this._disegnaRighe();
  }

  _disegnaFvCasa() {
    this._unSelettore(".ce-fvcasa-pick", "fv_casa_entita");
  }

  // il pezzo in comune fra i selettori delle fonti, che erano copie
  _unSelettore(classe, chiave) {
    const sel = this.querySelector(classe);
    if (!sel || !this._hass) return;
    sel.hass = this._hass;
    const st = this._hass.states;
    sel.includeDomains = ["sensor"];
    sel.entityFilter = (e) => {
      const id = typeof e === "string" ? e : e.entity_id;
      const a = (st[id] || {}).attributes || {};
      const u = String(a.unit_of_measurement || "").toLowerCase();
      return (a.device_class === "power" && (u === "w" || u === "kw"))
        || (a.device_class === "energy" && (u === "kwh" || u === "wh"));
    };
    if (!sel._agganciato) {
      sel._agganciato = true;
      sel.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._scriviScelta(chiave, ev.detail.value || "");
      });
    }
    const mio = this._config[chiave];
    sel.value = Array.isArray(mio) ? mio : (mio ? [mio] : []);
  }


  // Il Top consumo: una riga di parole (separate da virgola) invece di
  // diciotto caselle, piu' due elenchi di prese - una per lasciarle fuori,
  // una per contarle comunque.
  // i tasti: la lista con "Aggiungi" e l'icona di ognuno
  _disegnaTasti() {
    const box = this.querySelector(".ce-tasti");
    if (!box) return;
    disegnaTasti(box, tastiDi(this._config), this._hass, (elenco) => {
      const c = { ...this._config, tasti: elenco };
      // le tre vecchie strade non servono piu': adesso e' una sola
      delete c.interruttore;
      delete c.interruttore_usb;
      delete c.interruttori;
      if (!elenco.length) delete c.tasti;
      this._config = c;
      this._emetti();
      this._disegnaTasti();
      this._riassunti();
    });
  }

  // L'elenco delle prese trovate, con la spunta. Togliere la spunta vuol
  // dire "non contarla": la metto fra quelle da saltare. Rimetterla a una che
  // una parola escluderebbe vuol dire "questa pero' contala": la metto fra
  // quelle da contare sempre, che vincono sulle parole.
  // Il nome di una presa nella scheda. Vuoto = si torna a quello dell'entita',
  // e la voce sparisce dalla configurazione invece di restarci vuota.
  _nomePresa(entity, nome) {
    const nomi = { ...(this._config.nomi_prese || {}) };
    if (nome) nomi[entity] = nome;
    else delete nomi[entity];
    this._scriviScelta("nomi_prese", Object.keys(nomi).length ? nomi : "");
  }

  _disegnaPrese() {
    const box = this.querySelector(".ce-prese");
    if (!box || !this._hass) return;
    const auto = this.querySelector(".ce-top-auto");
    if (auto) {
      if (!auto._agganciato) {
        auto._agganciato = true;
        auto.addEventListener("change", () => {
          this._scriviScelta("top_auto", auto.checked);
          this._disegnaPrese();
          this._riassunti();
        });
      }
      auto.checked = this._config.top_auto !== false;
    }
    box.hidden = this._config.top_auto === false;
    const prese = preseDiCasa(this._hass);
    box.innerHTML = "";
    // la scritta della tendina chiusa: quante ne conta su quante ne ha trovate
    const quante = this.querySelector(".ce-quante-prese");
    if (quante) {
      const contate = prese.filter((x) => contaNelTop(this._config, x.entity)).length;
      quante.textContent = T("Prese contate") + ": " + contate + " " + T("su") + " " + prese.length;
    }
    prese.forEach((x) => {
      // il totale della casa non si spunta: conterebbe due volte se stesso
      const casa = x.entity === this._config.power_entity;
      const conta = contaNelTop(this._config, x.entity);
      const riga = document.createElement("label");
      riga.className = "ce-riga ce-presa";
      riga.innerHTML = `<input type="checkbox" ${conta ? "checked" : ""} ${casa ? "disabled" : ""}>
        <span class="chi"></span>
        <input type="text" class="ce-presa-nome max" placeholder="">
        <span class="dett">${casa ? T("il totale della casa")
          : Math.round(x.w) + " W"}</span>`;
      riga.querySelector(".chi").textContent = x.nome;
      // la casella del nome: vuota vuol dire "quello dell'entita'"
      const nome = riga.querySelector(".ce-presa-nome");
      nome.placeholder = x.nome;
      nome.value = (this._config.nomi_prese || {})[x.entity] || "";
      nome.addEventListener("click", (e) => e.preventDefault());
      nome.addEventListener("change", () => this._nomePresa(x.entity, nome.value.trim()));
      if (!casa) {
        riga.querySelector("input").addEventListener("change", (e) => {
          this._scegliPresa(x.entity, e.target.checked);
        });
      }
      box.appendChild(riga);
    });
    if (!prese.length) {
      box.innerHTML = `<div class="ce-aiuto">${T("Non ho trovato nessuna presa che misuri i Watt.")}</div>`;
    }
    const sceglitore = this.querySelector(".ce-presa-nuova");
    if (sceglitore) {
      sceglitore.hass = this._hass;
      if (!sceglitore._agganciato) {
        sceglitore._agganciato = true;
        sceglitore.includeDomains = ["sensor"];
        sceglitore.addEventListener("value-changed", (ev) => {
          ev.stopPropagation();
          const id = ev.detail.value;
          sceglitore.value = "";
          if (id) this._scegliPresa(id, true);
        });
      }
    }
  }

  _scegliPresa(id, conta) {
    const c = { ...this._config };
    const senza = (k) => (c[k] || []).filter((x) => x !== id);
    if (conta) {
      c.top_exclude_entita = senza("top_exclude_entita");
      c.top_include = senza("top_include");
      // se una parola la escluderebbe, la metto fra quelle da contare sempre
      if (!contaNelTop(c, id)) c.top_include = c.top_include.concat([id]);
    } else {
      c.top_include = senza("top_include");
      c.top_exclude_entita = senza("top_exclude_entita").concat([id]);
    }
    ["top_include", "top_exclude_entita"].forEach((k) => {
      if (!c[k] || !c[k].length) delete c[k];
    });
    this._config = c;
    this._emetti();
    this._disegnaPrese();
  }


  // Quale sensore dei kWh e' scelto davvero. Se non l'hai scritto tu, la
  // casella lo indovina dalla presa (..._power -> ..._energy) e fa vedere
  // quello: se il conto del riassunto non guardasse qui, direbbe "2 sorgenti"
  // sopra a tre caselle piene. Un posto solo, per tutti e due.
  _kWhScelto() {
    if (this._config.energia_kwh) return this._config.energia_kwh;
    const dallaPresa = String(this._config.power_entity || "")
      .replace(/_power$/, "_energy").replace(/_potenza$/, "_energia");
    return this._kWhPossibili().includes(dallaPresa) ? dallaPresa : "";
  }

  _disegnaKwh() {
    const sel = this.querySelector(".ce-kwh-pick");
    if (!sel) return;
    if (this._hass) sel.hass = this._hass;
    const buoni = this._kWhPossibili();
    sel.includeDomains = ["sensor"];
    sel.entityFilter = (e) => buoni.includes(typeof e === "string" ? e : e.entity_id);
    if (!sel._agganciato) {
      sel._agganciato = true;
      sel.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._scriviScelta("energia_kwh", ev.detail.value || "");
      });
    }
    sel.value = this._kWhScelto();
  }

  // i campi della tariffa partono da quello che gli aiutanti dicono adesso:
  // cosi' vedi il prezzo che stai usando e lo puoi riscrivere a mano
  _disegnaTariffa() {
    VOCI_TARIFFA.forEach((v) => {
      const campo = this.querySelector(".ce-t-" + v.chiave);
      if (!campo || campo.dataset.tocco) return;
      const st = this._hass && this._hass.states[idDellaVoce(this._hass, v)];
      if (st && !["unknown", "unavailable"].includes(st.state)) campo.value = Number(st.state);
      campo.addEventListener("input", () => { campo.dataset.tocco = "1"; }, { once: true });
    });
    this._totaleTariffa();
  }

  // quello che si legge su ogni tendina CHIUSA, senza doverla aprire
  _riassunti() {
    this._rinfrescaFoto();
    const metti = (sel, testo) => {
      const x = this.querySelector(sel + " .ce-riassunto");
      if (x) x.textContent = testo ? " \u00b7 " + testo : "";
    };
    const t = (this.querySelector(".ce-t-totale") || {}).textContent || "";
    metti(".ce-sez-tariffa", t && t !== "\u2014" ? t : "");
    // Il riquadro fa vedere TRE caselle (i sensori da cui parto) ma il
    // numero contava i PERIODI del contatore di casa: ora, oggi, settimana,
    // mese. Diceva "4 agganciati" sopra a tre caselle, e sembrava che una
    // fosse sparita. Adesso il riassunto dice tutte e due le cose, cosi'
    // ognuna si puo' contare con gli occhi.
    const quanti = comeElenco(this._config.periods).filter((x) => x && x.energy).length;
    const sorgenti = [this._kWhScelto(), this._config.fv_casa_entita]
      .filter((x) => (Array.isArray(x) ? x.length : !!x)).length;
    const pezzi = [];
    if (sorgenti) pezzi.push(sorgenti + " " + T(sorgenti === 1 ? "sorgente" : "sorgenti"));
    if (quanti) pezzi.push(quanti + " " + T(quanti === 1 ? "contatore" : "contatori"));
    metti(".ce-sez-contatori", pezzi.length ? pezzi.join(" · ") : T("da fare"));
    // E qui sotto, nel riquadro, si leggono uno per uno: il numero in cima
    // dev'essere sempre contabile con gli occhi, se no e' una parola in aria.
    // Col loro valore accanto si capisce al volo COSA sono, senza spiegazioni:
    // sono gli stessi numeri che poi si leggono sulla scheda.
    const dove = this.querySelector(".ce-fatti");
    if (dove) {
      const RITMO = ["Ora", "Oggi", "Ieri", "Settimana", "Mese", "Anno"];
      const posto = (x) => {
        const i = RITMO.indexOf(String(x.label || ""));
        return i < 0 ? RITMO.length : i;
      };
      const fatti = comeElenco(this._config.periods)
        .filter((x) => x && x.energy)
        .slice()
        .sort((a, b) => posto(a) - posto(b))
        .map((x) => {
          const st = this._hass && this._hass.states[x.energy];
          const val = st && !["unknown", "unavailable"].includes(st.state)
            ? numero(Number(st.state), 2) : null;
          return T(x.label || "?") + (val ? " " + val : "");
        });
      dove.textContent = fatti.length
        ? fatti.join(" · ") + " kWh" : "—";
    }
    const tasti = tastiDi(this._config).length;
    metti(".ce-sez-tasti", tasti ? tasti + " " + T(tasti === 1 ? "tasto" : "tasti") : T("nessuno"));
    // le righe accese: dalla configurazione, non dal disegno (il disegno
    // potrebbe non esserci ancora)
    const accese = Array.isArray(this._config.righe)
      ? this._config.righe.length : RIGHE_OGGI.length;
    metti(".ce-sez-righe", accese + " " + T(accese === 1 ? "accesa" : "accese"));
    if (this._hass) {
      const prese = preseDiCasa(this._hass);
      const contate = prese.filter((x) => contaNelTop(this._config, x.entity)).length;
      metti(".ce-sez-top", this._config.top_auto === false ? T("spento")
        : contate + " " + T("su") + " " + prese.length);
    }
    const barre = this._config.barre_vive
      ? T("le piu' accese") : (comeElenco(this._config.circuits).length + " "
        + T(comeElenco(this._config.circuits).length === 1 ? "barra" : "barre"));
    metti(".ce-sez-barre", barre);
  }

  _totaleTariffa() {
    const n = (c) => Number((this.querySelector(".ce-t-" + c) || {}).value) || 0;
    const t = this.querySelector(".ce-t-totale");
    if (!t) return 0;
    const v = Math.round((n("energia") + n("rete") + n("accise")) * (1 + n("iva") / 100) * 10000) / 10000;
    t.textContent = v ? v.toFixed(4) + " \u20ac/kWh" : "\u2014";
    this._riassunti();
    return v;
  }

  async _scriviTariffa() {
    const esito = this._esito;
    if (esito) { esito.hidden = false; esito.classList.remove("male"); }
    const n = (c) => Number((this.querySelector(".ce-t-" + c) || {}).value);
    esito.hidden = false;
    esito.classList.remove("male");
    esito.textContent = "";
    const dillo = (t) => { esito.textContent += (esito.textContent ? "\n" : "") + t; };
    if (!(n("energia") > 0)) {
      esito.classList.add("male");
      esito.textContent = "Scrivi almeno il prezzo dell'energia.";
      return;
    }
    try {
      await scriviTariffa(this._hass, { energia: n("energia"), rete: n("rete"), accise: n("accise"), iva: n("iva"), quota: n("quota") }, dillo);
      dillo("Fatto: adesso tutte le schede leggono questi prezzi.");
    } catch (e) {
      esito.classList.add("male");
      dillo("Non ce l'ho fatta: " + (e && e.message ? e.message : e));
    }
  }

  // Le quattro barre proposte guardando la casa: sensori di potenza veri,
  // senza le parole che escludono (le stesse del "top consumo").
  // con "le piu' accese" l'elenco a mano non serve: lo nascondo
  _mostraQuante() {
    const acceso = !!(this.querySelector(".ce-barre-vive") || {}).checked;
    const q = this.querySelector(".ce-quante");
    if (q) q.hidden = !acceso;
    [".ce-barra-nuova", ".ce-barre-ordine", ".ce-barre-auto", ".ce-circuiti"].forEach((sel) => {
      const el = this.querySelector(sel);
      const riga = el && (el.closest(".ce-riga") || el);
      if (riga) riga.style.display = acceso ? "none" : "";
    });
  }

  _proponiBarre() {
    // le quattro prese piu' accese, con la stessa ricerca del Top consumo
    const buoni = preseDiCasa(this._hass)
      .filter((x) => contaNelTop(this._config, x.entity))
      .slice(0, 4);
    if (!buoni.length) {
      this._dillo("Non ho trovato prese che misurino i Watt.", true);
      return;
    }
    const scala = (w) => Math.min(3500, Math.max(500, Math.ceil((w || 0) * 1.3 / 500) * 500));
    this._config = { ...this._config,
      circuits: buoni.map((x) => ({ label: x.nome, entity: x.entity, max: scala(x.w) })) };
    this._emetti();
    this._disegnaCircuiti();
    this._dillo("Messe " + buoni.length + " barre: " + buoni.map((x) => x.nome).join(", ")
      + ". Nome e fondo scala si cambiano qui sotto.");
  }

  async _creaSensori() {
    const tasto = this.querySelector(".ce-crea");
    const sorgente = (this.querySelector(".ce-kwh-pick") || {}).value || this._config.energia_kwh;
    if (!sorgente) { this._dillo("Scegli il sensore dei kWh.", true); return; }
    // la conferma la chiede il tasto: premilo due volte
    if (!confermaDoppia(tasto, T("Creo i contatori: premi di nuovo"))) return;
    tasto.disabled = true;
    this._esito.hidden = false;
    this._esito.classList.remove("male");
    this._esito.textContent = "";
    try {
      // QUELLO CHE HAI SCELTO TU RESTA (15/12/2026). Il tasto riempie i buchi:
      // una chiave che punta gia' a un'entita' viva non la rifa' e non la
      // cambia. Prima rifaceva tutto a modo suo: la bolletta tornava al
      // bimestre, "Mese scorso" spariva, il costo di ieri e il risparmio
      // tornavano ai sensori della scheda (cancellando quelli fatti apposta,
      // con le accise vere), e in Helper restavano doppioni che non usava
      // nessuno.
      const prima = this._config;
      const viva = (eid) => typeof eid === "string" && !!this._hass.states[eid];
      const costiTuoi = [...(prima.periods || []), ...(prima.periods_prev || [])]
        .filter((r) => r && r.label && viva(r.cost)).map((r) => r.label);
      const patch = await creaSensoriBase(this._hass, {
        salta: viva(prima.bolletta_energia) ? ["bimestre"] : [],
        costi_tuoi: costiTuoi,
        sorgente,
        memoria: this._config.helper_memoria || {},
        // vedi il gemello dell'elettrodomestico: il libretto di chi e' chi
        aiutanti_miei: this._config.aiutanti_miei,
        // il prezzo e' quello della tariffa qui sopra: per la casa vale il TOTALE,
        // che e' quello che paghi davvero in bolletta
        prezzo_entita: (this._hass.states[ID_TOTALE] ? ID_TOTALE : prezzoDellaCasa(this._hass))
          || this._config.prezzo_entita,
        prezzo: this._totaleTariffa(),
      }, (t) => this._dillo(t));
      this._config = { ...this._config, ...tieniLeRighe(patch, prima, viva) };
      // la memoria dei valori, se e' stata usata, si butta (patch la mette a null)
      if (patch.helper_memoria === null) delete this._config.helper_memoria;
      this._emetti();
      this._rinfrescaModuli();
      // i kWh del fotovoltaico che arriva in casa
      for (const [chiave, sel, nome] of [["fv_casa", ".ce-fvcasa-pick", "Fotovoltaico in casa"]]) {
        const ent = lista((this.querySelector(sel) || {}).value || this._config[chiave + "_entita"]);
        if (!ent.length) continue;
        if (["_oggi", "_settimana", "_mese"].every((p) => viva(prima[chiave + p]))) {
          this._dillo(nome + ": i contatori ci sono gia', li lascio.");
          continue;
        }
        const p = await creaFonte(this._hass, { entita: ent, nome }, (t) => this._dillo(t));
        // si spande TUTTO quello che torna: prima si tenevano solo i tre
        // contatori e la somma min_max piu' l'integrale restavano in Helper
        // per sempre, invisibili a "Cancella gli aiutanti"
        this._config = { ...this._config, ...p, [chiave + "_oggi"]: p.oggi,
          [chiave + "_settimana"]: p.settimana, [chiave + "_mese"]: p.mese,
          [chiave + "_entita"]: ent };
        this._emetti();
      }
      // Il risparmio esce dallo STESSO sensore: sono gli euro di quello che
      // e' arrivato in casa. Prima nasceva dalla produzione dei pannelli, e
      // contava come risparmiata anche l'energia ferma in batteria, che non
      // hai ancora usato.
      const fvCasa = (this.querySelector(".ce-fvcasa-pick") || {}).value
        || this._config.fv_casa_entita;
      if (viva(prima.risparmio_oggi) && viva(prima.risparmio_mese)) {
        this._dillo("Risparmio: ce l'hai gia', lo lascio.");
      } else if (fvCasa && (Array.isArray(fvCasa) ? fvCasa.length : true)) {
        const piu = await creaRisparmio(this._hass, {
          fonte: Array.isArray(fvCasa) ? fvCasa[0] : fvCasa,
          prezzo_entita: this._hass.states[ID_TOTALE] ? ID_TOTALE : prezzoDellaCasa(this._hass),
        }, (t) => this._dillo(t));
        this._config = { ...this._config, ...piu, fv_casa_entita: fvCasa };
        this._emetti();
      }
      this._dillo("La scheda e' agganciata ai sensori nuovi. Salva e chiudi.");
    } catch (e) {
      this._dillo("Non ce l'ho fatta: " + (e && e.message ? e.message : e), true);
    }
    tasto.disabled = false;
  }

  _disegna() {
    if (!this._costruito) {
      this._costruito = true;
      this.innerHTML = `<style>${STILE_EDITOR}${STILE_FOTO}${STILE_DISEGNI}</style>` + TH(`<div class="ce-versione">casa-energia \u00b7 casa-tile v${VERSIONE}</div>
        <div class="ce-form"></div>
        <details class="ce-sez ce-tendina ce-sez-tariffa" data-c="1" style="--c:#2fbfb0">
          <summary class="ce-tit">${titoloSez(VESTITO.tariffa, T("La tua tariffa"))}</summary>
          <div class="ce-aiuto">${T("Scrivi i prezzi come stanno in bolletta: il totale lo faccio io. Si scrive qui una volta sola - gli apparecchi, le prese e le luci lo leggono da qui.")}</div>
          <div class="ce-riga"><span class="ent">Energia &euro;/kWh</span><input type="number" class="ce-t-energia max" step="0.0001" min="0" placeholder="0.1657"></div>
          <div class="ce-riga"><span class="ent">Rete e oneri &euro;/kWh</span><input type="number" class="ce-t-rete max" step="0.0001" min="0" placeholder="0.045"></div>
          <div class="ce-riga"><span class="ent">Accise &euro;/kWh</span><input type="number" class="ce-t-accise max" step="0.0001" min="0" placeholder="0.0093"></div>
          <div class="ce-riga"><span class="ent">IVA %</span><input type="number" class="ce-t-iva max" step="1" min="0" placeholder="10"></div>
          <div class="ce-riga"><span class="ent">Quota fissa &euro; al giorno</span><input type="number" class="ce-t-quota max" step="0.0001" min="0" placeholder="0.542"></div>
          <div class="ce-riga"><span class="ent">Totale della bolletta</span><b class="ce-t-totale">&mdash;</b></div>
          <button type="button" class="ce-prepara ce-scrivi-tariffa">Scrivi la tariffa</button>
        </details>
        <details class="ce-sez ce-tendina ce-sez-contatori" data-c="1" style="--c:#7cc4ff">
          <summary class="ce-tit">${titoloSez(VESTITO.contatori, T("I contatori"))}</summary>
          <div class="ce-aiuto">${T("Dimmi da quale sensore dei kWh parte la casa e faccio io il resto: i contatori di ora, oggi, settimana, mese e ieri, e il costo di ognuno. Quelli che ci sono gia' li riuso.")}</div>
          <div class="ce-riga"><span class="ent">Sensore dei kWh</span><ha-entity-picker class="ce-kwh-pick" allow-custom-entity></ha-entity-picker></div>
          <div class="ce-aiuto">${T("Il fotovoltaico e' facoltativo. Serve <b>un sensore solo</b>: quello che dice quanti kWh arrivano in casa - di giorno dal sole, di sera dalla batteria. Da quello faccio i contatori di oggi, settimana e mese, il <b>consumo totale</b> e il <b>risparmio</b> in euro. Non serve quanto hanno prodotto i pannelli: quello comprende anche l'energia finita in batteria, che in casa non e' ancora arrivata.")}</div>
          <div class="ce-riga"><span class="ent">Sensore del fotovoltaico che arriva in casa</span><ha-entities-picker class="ce-fvcasa-pick"></ha-entities-picker></div>
          <button type="button" class="ce-prepara ce-crea">Crea contatori e costi</button>
          <div class="ce-riga ce-fatti-riga"><span class="ent">I kWh di casa, contati per</span><b class="ce-fatti">&mdash;</b></div>
          <button type="button" class="ce-prepara ce-cancella">Cancella gli aiutanti di questa scheda</button>
        </details>
        <div class="ce-esito" hidden></div>
        <label class="ce-riga ce-tutto-riga"><input type="checkbox" class="ce-tutto">
          <span>Mostra altre impostazioni</span></label>
        <div class="ce-avanzate" hidden>
          <details class="ce-sez ce-tendina ce-sez-tasti" data-c="1" style="--c:#43b86a">
            <summary class="ce-tit">${titoloSez(VESTITO.tasti, T("Tasti di accensione"))}</summary>
            <div class="ce-aiuto">${T("Ogni tasto e' un tondino nella barra in alto della scheda: premuto accende o spegne, e resta verde finche' e' acceso. Aggiungi quello che vuoi - una presa, una luce, una ventola - e scegli la sua icona.")}</div>
            <div class="ce-tasti"></div>
          </details>
          <details class="ce-sez ce-tendina ce-sez-righe" data-c="1" style="--c:#e2ad1c">
            <summary class="ce-tit">${titoloSez(VESTITO.righe, T("Righe del riquadro \u00abOggi\u00bb"))}</summary>
            <div class="ce-aiuto">${T("Spunta quelle da vedere e trascinale dalla maniglia \u283f per metterle in ordine. Nome e colore sono facoltativi (vuoto = quelli di serie).")}</div>
            <div class="ce-righe"></div>
            <div class="ce-aiuto">${T("Puoi aggiungerne di tue: scegli l\u0027entita\u0027, dalle un nome e di\u0027 come scriverla. Compaiono qui sopra insieme alle altre, e da li\u0027 si spuntano, si spostano e si colorano come tutte.")}</div>
            <div class="ce-mie"></div>
            <div class="ce-riga"><span class="ent">${T("Aggiungi una riga tua")}</span>
              <ha-entity-picker class="ce-mia-nuova" allow-custom-entity></ha-entity-picker></div>
          </details>
          <details class="ce-sez ce-tendina ce-sez-top" data-c="1" style="--c:#f06e82">
            <summary class="ce-tit">${titoloSez(VESTITO.top, T("Top consumo"))}</summary>
            <div class="ce-aiuto">${T("La riga che dice chi sta consumando di piu' in questo momento.")}</div>
            <label class="ce-riga"><input type="checkbox" class="ce-top-auto">
              <span>${T("Cerca da sola tutte le prese che misurano")}</span></label>
            <div class="ce-aiuto">${T("Queste sono quelle che ha trovato: togli la spunta a quelle che non vuoi contare, e nella casella accanto scrivi il nome che vuoi vedere nella scheda (vuota = quello dell\u0027entita\u0027).")}</div>
            <div class="ce-prese"></div>
            <div class="ce-riga"><span class="ent">${T("Non l'ha trovata? Aggiungila")}</span><ha-entity-picker class="ce-presa-nuova" allow-custom-entity></ha-entity-picker></div>
          </details>
          <details class="ce-sez ce-tendina ce-sez-barre" data-c="1" style="--c:#4fb0d8">
            <summary class="ce-tit">${titoloSez(VESTITO.barre, T("Le barre sotto la scheda"))}</summary>
            <div class="ce-aiuto">${T("Se non sai quali mettere, <b>Proponi da solo</b> guarda le prese di casa e ti mette le quattro che consumano di piu'.")}</div>
            <button type="button" class="ce-prepara ce-barre-auto">Proponi da solo</button>
            <div class="ce-riga"><span class="ent">Aggiungi una barra</span><ha-entity-picker class="ce-barra-nuova" allow-custom-entity></ha-entity-picker></div>
            <label class="ce-riga"><input type="checkbox" class="ce-barre-vive">
              <span>${T("<b>Scegli le barre da sola</b>: fa vedere le prese piu' accese del momento. Se parte il forno, il forno compare. L'elenco qui sotto non serve piu'.")}</span></label>
            <div class="ce-riga ce-quante" hidden><span class="ent">Quante barre</span>
              <input type="number" class="ce-barre-quante max" min="2" max="10" step="1" value="6"></div>
            <label class="ce-riga"><input type="checkbox" class="ce-barre-ordine" checked>
              <span>Mettile in fila da sole, la piu' accesa in cima (se la togli resta l'ordine di qui sotto)</span></label>
            <div class="ce-circuiti"></div>
            <div class="ce-riga"><span class="ent">${T("Fondo scala di serie (W)")}</span>
              <input type="number" class="ce-barre-max max" min="500" max="30000" step="100" placeholder="4500"></div>
            <div class="ce-aiuto">${T("Quanto vale la barra piena, per le barre che non hanno un fondo scala loro.")}</div>
          </details>
          <details class="ce-sez ce-tendina" data-c="1" style="--c:#f06e82"><summary class="ce-tit">${titoloSez(VESTITO.aspetto, T("Aspetto e finestra del pop-up"))}</summary>
            <div class="ce-form-tutto"></div>
          </details>
        </div>`);
      // due moduli: quello di sopra ha sempre e solo i tre campi che contano,
      // quello di sotto tutto il resto e si vede solo con la spunta
      const faiModulo = (schema, dove) => {
        const f = document.createElement("ha-form");
        f.schema = traduciSchema(schema);
        f.computeLabel = (x) => T(x.title || ETICHETTE[x.name] || x.name);
        f.computeHelper = (x) => T(AIUTI[x.name] || "");
        f.addEventListener("value-changed", (e) => {
          e.stopPropagation();
          this._cambiatoForm(e.detail.value || {});
        });
        this.querySelector(dove).appendChild(f);
        return f;
      };
      const form = faiModulo(SCHEMA_SEMPLICE, ".ce-form");
      // la griglia dei disegni va SUBITO SOTTO ai tre campi di sempre: e' li'
      // che si sceglie la faccia della scheda
      this._attaccaDisegno(this.querySelector(".ce-form"), DISEGNI, "energy");
      const formTutto = faiModulo(SCHEMA_RESTO, ".ce-form-tutto");
      // La foto del pop-up non e' un campo di testo: e' la riga con il tasto
      // che apre la galleria, come nella casella animata. La metto in fondo
      // al cassetto dell'aspetto, che e' dove si va a cercarla.
      this._attaccaFoto(this.querySelector(".ce-form-tutto").parentElement);
      this._avanzate = this.querySelector(".ce-avanzate");
      const spunta = this.querySelector(".ce-tutto");
      if (spunta) {
        spunta.checked = !!this._tutto;
        this._avanzate.hidden = !this._tutto;
        spunta.addEventListener("change", () => {
          this._tutto = spunta.checked;
          this._avanzate.hidden = !this._tutto;
          formTutto.data = this._datiForm();
        });
      }
      this._form = form;
      this._formTutto = formTutto;
      this._righe = this.querySelector(".ce-righe");
      const nuova = this.querySelector(".ce-mia-nuova");
      if (nuova) {
        nuova.addEventListener("value-changed", (ev) => {
          ev.stopPropagation();
          const id = ev.detail.value;
          nuova.value = "";
          this._aggiungiMia(id);
        });
      }
      this._circuiti = this.querySelector(".ce-circuiti");
      this._esito = this.querySelector(".ce-esito");
      this.querySelector(".ce-crea").addEventListener("click", () => this._creaSensori());
      this.querySelector(".ce-scrivi-tariffa").addEventListener("click", () => this._scriviTariffa());
      this.querySelector(".ce-barre-auto").addEventListener("click", () => this._proponiBarre());
      const scegli = this.querySelector(".ce-barra-nuova");
      if (scegli) {
        scegli.addEventListener("value-changed", (ev) => {
          ev.stopPropagation();
          const id = ev.detail.value;
          if (!id) return;
          const n = [...(this._config.circuits || [])];
          if (!n.some((x) => x.entity === id)) {
            const w = Number((this._hass.states[id] || {}).state) || 0;
            n.push({ label: this._nomeDi(id), entity: id,
              max: Math.min(3500, Math.max(500, Math.ceil(w * 1.3 / 500) * 500)) });
            this._config = { ...this._config, circuits: n };
            this._emetti();
            this._disegnaCircuiti();
          }
          scegli.value = "";
        });
      }
      const vive = this.querySelector(".ce-barre-vive");
      if (vive) {
        vive.addEventListener("change", () => {
          this._scriviScelta("barre_vive", vive.checked ? true : "");
          this._mostraQuante();
        });
      }
      const quante = this.querySelector(".ce-barre-quante");
      if (quante) {
        // dentro al 2-10 scritto nell'HTML: un <input type=number> fa partire
        // `change` anche col valore fuori intervallo, e scrivendo 99 restava 99
        quante.addEventListener("change", () =>
          this._scriviScelta("barre_quante", dentroIlimiti(quante, 6)));
      }
      const ordine = this.querySelector(".ce-barre-ordine");
      if (ordine) {
        ordine.addEventListener("change", () =>
          this._scriviScelta("barre_in_ordine", ordine.checked ? "" : false));
      }
      // il campo "Fondo scala di serie" c'era, con tanto di aiuto sotto, e non
      // era attaccato a niente: ci scrivevi dentro e non succedeva nulla
      const fondo = this.querySelector(".ce-barre-max");
      if (fondo) {
        // dentro al 500-30000 scritto nell'HTML: con 1 tutte le barre
        // risultavano piene. Campo vuoto = "" e la voce sparisce, come prima.
        fondo.addEventListener("change", () =>
          this._scriviScelta("max_power", dentroIlimiti(fondo, "")));
      }
      this.querySelector(".ce-cancella").addEventListener("click", () => this._cancellaSensori());
      this.querySelectorAll(".ce-t-energia, .ce-t-rete, .ce-t-accise, .ce-t-iva, .ce-t-quota").forEach((x) =>
        x.addEventListener("input", () => this._totaleTariffa()));
    }
    if (this._hass) this._form.hass = this._hass;
    this._disegnaKwh();
    this._riassunti();
    this._disegnaTasti();
    this._disegnaPrese();
    this._disegnaFvCasa();
    this._disegnaTariffa();
    this._rinfrescaModuli();
    this._disegnaRighe();
  }
}
