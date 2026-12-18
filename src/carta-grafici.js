// -*- coding: utf-8 -*-
// Cielo, meteo, grafico, misure, barra e tapparella in viaggio.

import { T, laLocale } from './lingua.js';
import { PANNELLI_APERTI, PAROLE, RICERCHE, VELOCITA_TAPPARELLE, fotoDi, quantoLontano, comeElenco, numeroVero, statoTradotto } from './aiuti.js';
import { METEO, coloreTemperatura, daRgb } from './colori.js';
import { tagliaTapparella } from './icone.js';
import { metti, valoreScritto } from './segni.js';

export const ConGrafici = (Base) => class extends Base {
  _disegnaCielo(tipo) {
    if (!this._cielo) return;
    if (!tipo) {
      this._cielo.hidden = true;
      this._cielo.innerHTML = "";
      this._cieloOra = null;
      return;
    }
    this._cielo.hidden = false;
    if (this._cieloOra === tipo) return;
    this._cieloOra = tipo;
    this._cielo.innerHTML = "";

    const caso = (min, max) => min + Math.random() * (max - min);
    const metti = (classe, stile, dentro) => {
      const d = document.createElement("div");
      d.className = classe;
      if (stile) d.setAttribute("style", stile);
      if (dentro) d.innerHTML = dentro;
      this._cielo.appendChild(d);
      return d;
    };

    // una nuvola e' un gruppo di gobbe: cosi' sembra una nuvola vera
    const nuvola = (x, y, largo, classe) => {
      const alto = largo * 0.42;
      const gobbe = [
        [0, 0, largo * 0.52, alto * 0.72],
        [largo * 0.26, -alto * 0.34, largo * 0.56, alto],
        [largo * 0.58, -alto * 0.12, largo * 0.46, alto * 0.82],
      ].map((g) => '<i style="left:' + g[0].toFixed(0) + "px;bottom:"
        + (-g[1]).toFixed(0) + "px;width:" + g[2].toFixed(0) + "px;height:"
        + g[3].toFixed(0) + 'px"></i>').join("");
      metti("nube" + (classe ? " " + classe : ""),
        "left:" + x + "%;top:" + y + "%;width:" + largo + "px;height:"
        + alto.toFixed(0) + "px;animation-delay:" + caso(-20, 0).toFixed(1) + "s",
        gobbe);
    };

    const stelle = (quante, altezzaMax) => {
      for (let i = 0; i < quante; i += 1) {
        const d = caso(1, 2.4);
        metti("stella", "left:" + caso(2, 97).toFixed(1) + "%;top:"
          + caso(3, altezzaMax).toFixed(1) + "%;width:" + d.toFixed(1)
          + "px;height:" + d.toFixed(1) + "px;opacity:" + caso(.35, 1).toFixed(2)
          + ";box-shadow:0 0 " + (d * 2.4).toFixed(1)
          + "px rgba(214,226,255,.9);animation-delay:" + caso(0, 4).toFixed(1)
          + "s;animation-duration:" + caso(2.4, 5.2).toFixed(1) + "s");
      }
    };

    const luna = () => {
      const d = 30;
      const crateri = [[30, 26, 8], [52, 52, 6], [24, 58, 5]]
        .map((c) => '<i style="left:' + c[0] + "%;top:" + c[1] + "%;width:"
          + c[2] + "px;height:" + c[2] + 'px"></i>').join("");
      metti("luna", "right:9%;top:10%;width:" + d + "px;height:" + d + "px", crateri);
    };

    const pioggia = (quante, velocita) => {
      for (let i = 0; i < quante; i += 1) {
        const x = caso(-4, 100);
        metti("goccia", "left:" + x.toFixed(1) + "%;height:"
          + caso(9, 17).toFixed(0) + "px;animation-duration:"
          + caso(velocita * 0.75, velocita * 1.3).toFixed(2)
          + "s;animation-delay:" + caso(-2, 0).toFixed(2) + "s;opacity:"
          + caso(.5, 1).toFixed(2));
      }
    };

    if (tipo === "stelle") {
      stelle(26, 82);
      luna();
      metti("cadente", "left:8%;top:14%;animation-delay:3s");
      metti("cadente", "left:52%;top:6%;animation-delay:11s;animation-duration:13s");
    } else if (tipo === "sole") {
      const raggi = [];
      for (let i = 0; i < 12; i += 1) {
        raggi.push('<i style="height:' + caso(16, 30).toFixed(0)
          + "px;transform:rotate(" + (i * 30) + "deg) translate(-50%, 26px)"
          + ";opacity:" + caso(.25, .6).toFixed(2) + '"></i>');
      }
      metti("sole", "right:-6%;top:-26%;width:150px;height:150px",
        '<div class="alone"></div><div class="raggi">' + raggi.join("")
        + '</div><div class="cuore"></div>');
      nuvola(-12, 62, 74, "lenta");
    } else if (tipo === "sole_nuvole") {
      const raggi = [];
      for (let i = 0; i < 10; i += 1) {
        raggi.push('<i style="height:' + caso(14, 26).toFixed(0)
          + "px;transform:rotate(" + (i * 36) + "deg) translate(-50%, 22px)"
          + ";opacity:" + caso(.2, .5).toFixed(2) + '"></i>');
      }
      metti("sole", "right:2%;top:-30%;width:120px;height:120px",
        '<div class="alone"></div><div class="raggi">' + raggi.join("")
        + '</div><div class="cuore"></div>');
      nuvola(-14, 30, 96);
      nuvola(46, 52, 70, "lenta");
    } else if (tipo === "nuvole") {
      nuvola(-16, 18, 104, "scura");
      nuvola(38, 40, 84, "lenta scura");
      nuvola(12, 64, 62, "scura");
    } else if (tipo === "pioggia") {
      nuvola(-14, 2, 108, "scura");
      nuvola(44, 12, 80, "lenta scura");
      pioggia(26, 1.1);
      for (let i = 0; i < 5; i += 1) {
        metti("schizzo", "left:" + caso(6, 92).toFixed(1)
          + "%;animation-delay:" + caso(-1, 0).toFixed(2) + "s");
      }
    } else if (tipo === "lampo") {
      nuvola(-14, 0, 112, "scura");
      nuvola(42, 10, 86, "lenta scura");
      pioggia(34, 0.85);
      metti("lampo");
    } else if (tipo === "neve") {
      nuvola(-12, 2, 100, "scura");
      for (let i = 0; i < 20; i += 1) {
        const d = caso(2, 4.2);
        metti("fiocco", "left:" + caso(0, 98).toFixed(1) + "%;width:"
          + d.toFixed(1) + "px;height:" + d.toFixed(1) + "px;animation-duration:"
          + caso(5, 11).toFixed(1) + "s;animation-delay:" + caso(-6, 0).toFixed(1)
          + "s;opacity:" + caso(.6, 1).toFixed(2));
      }
    } else if (tipo === "nebbia") {
      metti("banda", "top:12%");
      metti("banda", "top:42%;animation-duration:30s;animation-direction:alternate-reverse");
      metti("banda", "top:70%;animation-duration:26s");
      nuvola(-10, 30, 90, "lenta");
    } else if (tipo === "vento") {
      nuvola(-14, 16, 92, "lenta");
      for (let i = 0; i < 6; i += 1) {
        metti("soffio", "top:" + caso(12, 88).toFixed(1) + "%;left:"
          + caso(-10, 20).toFixed(1) + "%;width:" + caso(30, 70).toFixed(0)
          + "px;animation-delay:" + caso(-4, 0).toFixed(1)
          + "s;animation-duration:" + caso(3.2, 6).toFixed(1) + "s");
      }
    }
  }

  // quanti km da casa, se l'entita' dice dove si trova
  _quantoLontanoDaCasa(st) {
    const c = this._config;
    if (c.mostra_distanza === false) return "";
    if (!st || !this._hass) return "";
    // a casa la distanza non serve: Waze risponderebbe 0 km e 0 minuti
    if (String(st.state).toLowerCase() === "home") return "";
    // se ha un sensore del percorso (Waze, Google) vince quello: sono i
    // chilometri veri su strada, non quelli in linea d'aria
    if (c.distanza_entita) {
      const suo = this._hass.states[c.distanza_entita];
      if (suo && !["unknown", "unavailable"].includes(String(suo.state))) {
        const pezzi = [];
        // Waze e Google: i km stanno negli attributi, i minuti nello stato
        const km = parseFloat(suo.attributes.distance);
        if (!isNaN(km) && km < 0.3) return "";
        if (!isNaN(km)) {
          pezzi.push((km < 100 ? (Math.round(km * 10) / 10) : Math.round(km))
            .toLocaleString(laLocale()) + " km");
        }
        const n2 = parseFloat(suo.state);
        const u2 = suo.attributes.unit_of_measurement || "";
        if (!isNaN(n2) && u2 === "min") {
          const ore = Math.floor(n2 / 60);
          const min = Math.round(n2 % 60);
          pezzi.push(ore ? ore + " h" + (min ? " " + (min < 10 ? "0" : "") + min : "")
            : min + " min");
        } else if (!isNaN(n2)) {
          pezzi.push((Math.round(n2 * 10) / 10).toLocaleString(laLocale())
            + (u2 ? " " + u2 : ""));
        } else {
          pezzi.push(suo.state);
        }
        return pezzi.join(" · ") + " da casa";
      }
    }
    const lat = st.attributes.latitude;
    const lon = st.attributes.longitude;
    if (lat === undefined || lon === undefined) return "";
    const casa = this._hass.states["zone.home"];
    if (!casa || casa.attributes.latitude === undefined) return "";
    const km = quantoLontano(lat, lon, casa.attributes.latitude,
      casa.attributes.longitude);
    if (!isFinite(km)) return "";
    if (km < 0.15) return "";
    if (km < 1) return Math.round(km * 1000) + " m da casa";
    // sopra i 30 km la differenza con la strada si sente: lo dico
    const numero = km < 100
      ? (Math.round(km * 10) / 10).toLocaleString(laLocale())
      : Math.round(km).toLocaleString(laLocale());
    return numero + " km da casa" + (km > 30 ? " in linea d’aria" : "");
  }

  // La telecamera a tutta casella. L'immagine di Home Assistant e' uno
  // scatto: per farla sembrare una diretta le cambio la coda ogni tot
  // secondi, cosi' il browser la richiede di nuovo. La carico di nascosto
  // prima di metterla, se no si vedrebbe il buco mentre arriva.
  _immagineDiretta(st) {
    const c = this._config;
    const dominio = c.entity ? c.entity.split(".")[0] : "";
    const puo = (dominio === "camera" || dominio === "image") && !!c.camera_diretta
      && !c.sfondo_immagine;
    if (!puo || !st) { this._fermaDiretta(); return null; }
    const base = fotoDi(st);
    if (!base) { this._fermaDiretta(); return null; }
    this._avviaDiretta();
    const scatto = this._scattoDiretta || 0;
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "_ct=" + scatto;
  }

  _avviaDiretta() {
    const c = this._config;
    const ogni = Math.max(1, Math.min(120,
      Number(c.camera_secondi) > 0 ? Number(c.camera_secondi) : 5)) * 1000;
    if (this._direttaId && this._direttaOgni === ogni) return;
    this._fermaDiretta();
    this._direttaOgni = ogni;
    if (this._scattoDiretta === undefined) this._scattoDiretta = Date.now();
    this._direttaId = setInterval(() => {
      if (!this.isConnected || document.hidden) return;
      const st = this._hass ? this._hass.states[this._config.entity] : null;
      const base = st ? fotoDi(st) : null;
      if (!base) return;
      const adesso = Date.now();
      const prossima = base + (base.indexOf("?") === -1 ? "?" : "&") + "_ct=" + adesso;
      // la scarico prima: se non arriva, tengo quella di adesso
      const prova = new Image();
      prova.onload = () => {
        // una richiesta vecchia che arriva DOPO una piu' nuova riportava lo
        // scatto indietro nel tempo, e l'immagine sfarfallava avanti e
        // indietro: tengo solo quello piu' recente.
        if (adesso <= (this._scattoDiretta || 0)) return;
        this._scattoDiretta = adesso;
        if (this.isConnected) this._render();
      };
      // una telecamera che non risponde lasciava accumulare un Image a ogni
      // giro senza dire niente
      prova.onerror = () => { prova.onload = null; };
      prova.src = prossima;
    }, ogni);
  }

  _fermaDiretta() {
    if (this._direttaId) { clearInterval(this._direttaId); this._direttaId = null; }
    this._direttaOgni = 0;
  }

  // il "da quanto" va rinfrescato ogni tanto, se no resta fermo
  _avviaTicchettio(serve) {
    if (!serve) {
      if (this._ticchettio) { clearInterval(this._ticchettio); this._ticchettio = null; }
      return;
    }
    if (this._ticchettio) return;
    this._ticchettio = setInterval(() => {
      if (!this.isConnected) return;
      const st = this._hass ? this._hass.states[this._config.entity] : null;
      if (st) this._render();
    }, 30000);
  }

  _mmss(secondi) {
    const t = Math.max(0, Math.round(secondi));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const sec = t % 60;
    const due = (n) => (n < 10 ? "0" + n : String(n));
    return h ? h + ":" + due(m) + ":" + due(sec) : m + ":" + due(sec);
  }

  _disegnaTempo(st) {
    const c = this._config;
    const ok = !!c.tempo_media && !!st && !!c.entity
      && c.entity.split(".")[0] === "media_player"
      && st.attributes.media_duration > 0;
    this._tempo.hidden = !ok;
    if (!ok) { this._fermaOrologio(); return; }

    const totale = st.attributes.media_duration;
    let dove = st.attributes.media_position || 0;
    if (st.state === "playing" && st.attributes.media_position_updated_at) {
      const da = new Date(st.attributes.media_position_updated_at).getTime();
      if (!isNaN(da)) dove += (Date.now() - da) / 1000;
    }
    dove = Math.min(Math.max(dove, 0), totale);
    const fatto = dove / totale * 100;
    this._binario.style.width = fatto.toFixed(1) + "%";
    if (this._fatta) {
      this._fatta.setAttribute("stroke-dasharray", fatto.toFixed(2) + " 100");
      // il pallino va messo dove finisce davvero la riga colorata: glielo
      // chiedo alla riga stessa, cosi' i due non litigano mai
      let x = fatto * 3;
      let y = 13 - 7 * Math.sin(2 * Math.PI * (fatto * 3) / 75);
      try {
        const lung = this._fatta.getTotalLength();
        if (lung > 0) {
          const punto = this._fatta.getPointAtLength(lung * fatto / 100);
          x = punto.x;
          y = punto.y;
        }
      } catch (e) { /* certi browser non ce la fanno: resta il conto a mano */ }
      this._pallino.style.left = (x / 300 * 100).toFixed(2) + "%";
      this._pallino.style.top = (y / 26 * 100).toFixed(2) + "%";
    }
    this._orologio.textContent = this._mmss(dove) + " / " + this._mmss(totale);
    // nel vestito "ytmusic-card" i due tempi stanno ai capi dell'onda, uno
    // per parte: li appiccico come dati e li scrive il foglio di stile
    this._orologio.dataset.ora = this._mmss(dove);
    this._orologio.dataset.fine = this._mmss(totale);

    if (st.state === "playing") this._avviaOrologio();
    else this._fermaOrologio();
  }

  _avviaOrologio() {
    if (this._orologioId) return;
    this._orologioId = setInterval(() => {
      const st = this._hass ? this._hass.states[this._config.entity] : null;
      if (!st) { this._fermaOrologio(); return; }
      this._disegnaTempo(st);
    }, 1000);
  }

  _fermaOrologio() {
    if (this._orologioId) { clearInterval(this._orologioId); this._orologioId = null; }
  }

  _disegnaColori(st) {
    const c = this._config;
    const box = this._colori;
    if (!box) return;
    const dom = c.entity ? c.entity.split(".")[0] : "";
    const modi = (st && st.attributes.supported_color_modes) || [];
    const conTinta = modi.some((m) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(m));
    const conCaloreVero = modi.includes("color_temp");
    // strisce coi soli colori: il caldo/freddo lo mescoliamo noi
    const caloreFinto = !conCaloreVero && !modi.includes("white")
      && modi.some((m) => ["rgb", "rgbw", "rgbww", "hs", "xy"].includes(m));
    const conCalore = conCaloreVero || caloreFinto;
    this._calore._finto = caloreFinto;
    // certe lampade non hanno le gradazioni di bianco: hanno un bianco solo
    const conBianco = modi.includes("white");
    // le strisce si vedono anche a luce spenta: muovendole si accende
    // gia' del colore scelto (come fa Home Assistant)
    const mostra = !!c.cursore_colore && dom === "light" && !!st
      && (conTinta || conCalore || conBianco);
    box.hidden = !mostra;
    if (!mostra) return;

    // una sola striscia: la tinta se la lampada ha i colori, altrimenti
    // il caldo/freddo. Tutte e due solo se lo chiede lui.
    const quale = c.colore_striscia || "tinta";
    const dueStrisce = quale === "tutte";
    if (!this._modoColore) this._modoColore = quale === "bianco" ? "bianco" : "tinta";
    // se la lampada sa fare solo una delle due cose, quella e'
    const modo = !conTinta ? "bianco" : (!conCalore ? "tinta" : this._modoColore);
    this._tinta.hidden = !conTinta || (!dueStrisce && modo !== "tinta");
    this._calore.hidden = !conCalore || (!dueStrisce && modo !== "bianco");
    // il tastino c'e' se la lampada fa colori E bianco (a gradazioni o
    // secco). Col bianco secco non c'e' niente da scambiare: rimette il bianco.
    const soloBianco = conTinta && !conCaloreVero && conBianco;
    this._scambio._soloBianco = soloBianco;
    this._scambio.hidden = !(conTinta && (conCalore || conBianco)) || dueStrisce;
    if (!this._scambio.hidden) {
      if (soloBianco) {
        const eBianca = st.attributes.color_mode === "white";
        // l'icona dice cosa succede al prossimo tocco
        metti(this._scambio, eBianca ? "tavolozza" : "bianco");
        this._scambio.toggleAttribute("acceso", eBianca);
        this._scambio.title = eBianca
          ? "Adesso e bianca: toccami per colorarla"
          : "Torna alla luce bianca";
      } else {
        this._scambio.removeAttribute("acceso");
        metti(this._scambio, modo === "tinta" ? "bianco" : "tavolozza");
        this._scambio.title = modo === "tinta"
          ? "Passa al bianco caldo/freddo" : "Passa ai colori";
      }
    }
    if (conCalore) {
      const min = conCaloreVero ? (st.attributes.min_color_temp_kelvin || 2000) : 2200;
      const max = conCaloreVero ? (st.attributes.max_color_temp_kelvin || 6500) : 6500;
      this._calore.min = String(min);
      this._calore.max = String(max);
    }
    if (this._trascinoColore) return;
    const hs = st.attributes.hs_color;
    if (conTinta && Array.isArray(hs)) this._tinta.value = String(Math.round(hs[0]));
    const k = st.attributes.color_temp_kelvin;
    if (conCaloreVero && k) this._calore.value = String(k);
  }

  _disegnaExtra(st) {
    const c = this._config;
    const media = !!c.entity && c.entity.split(".")[0] === "media_player" && !!st;
    const puo = media ? (Number(st.attributes.supported_features) || 0) : 0;
    const conGruppo = media && c.multiroom !== false
      && (!!(puo & 524288) || Array.isArray(st.attributes.group_members));
    const conFonti = media && c.sorgente !== false
      && Array.isArray(st.attributes.source_list) && st.attributes.source_list.length > 0;

    this._bGruppo.hidden = !conGruppo;
    this._bFonte.hidden = !conFonti;
    this._extra.hidden = !conGruppo && !conFonti;
    if (!conGruppo && !this._panGruppo.hidden) {
      this._panGruppo.hidden = true;
      this._bGruppo.removeAttribute("aperto");
    }
    if (!conFonti && !this._panFonti.hidden) {
      this._panFonti.hidden = true;
      this._bFonte.removeAttribute("aperto");
    }
    // nell'anteprima delle impostazioni la casella viene rifatta in
    // continuazione: rimetto aperto il riquadro che stava aperto, se no
    // a ogni ritocco si chiude e tocca riaprirlo
    if (this._dentroAnteprima()) {
      const quale = PANNELLI_APERTI.get(c.entity) || null;
      this._panGruppo.hidden = !(quale === "gruppo" && conGruppo);
      this._panFonti.hidden = !(quale === "fonti" && conFonti);
      this._bGruppo.toggleAttribute("aperto", !this._panGruppo.hidden);
      this._bFonte.toggleAttribute("aperto", !this._panFonti.hidden);
      // stessa cosa per i riquadri nuovi: nell'anteprima la casella viene
      // rifatta a ogni ritocco, e senza questo si chiudevano da soli
      if (this._panCerca) {
        this._panCerca.hidden = quale !== "cerca";
        // le pastiglie dei tipi le disegnavo solo all'apertura col tastino:
        // riaprendosi da solo il riquadro restava senza
        if (!this._panCerca.hidden) {
          const prima = RICERCHE.get(c.entity);
          // SI RIAPRE SEMPRE SU "TUTTO", come fa Music Assistant. Prima si
          // riprendeva il filtro dell'ultima volta: uno che aveva cercato
          // una volta fra le Playlist se lo ritrovava addosso giorni dopo,
          // vedeva un risultato solo e pensava che la ricerca fosse rotta.
          this._tipoCerca = "";
          this._disegnaTipiCerca();
          if (prima) {
            const campo = this._panCerca.querySelector(".c-testo");
            if (campo && !campo.value) campo.value = prima.testo;
            const esiti = this._panCerca.querySelector(".c-esiti");
            if (esiti && !esiti.children.length) {
              // quelli di prima erano filtrati: adesso il filtro non c'e'
              // piu', quindi li rifaccio invece di mostrare mezza verita'
              if (prima.tipo) this._cerca();
              else this._scriviEsiti(prima.trovati, c.entity);
            }
          }
        }
      }
      if (this._panSfoglia) this._panSfoglia.hidden = quale !== "sfoglia";
      if (this._panCoda) this._panCoda.hidden = quale !== "coda";
      if (quale === "sfoglia" && this._panSfoglia
          && !this._panSfoglia.querySelector(".s-elenco").children.length) {
        this._caricaFonte("recommendations", "Consigliati");
      }
    }
    if (!this._panGruppo.hidden) this._disegnaGruppo(st);
    if (!this._panFonti.hidden) this._disegnaFonti(st);
  }

  _disegnaMeteo() {
    const eid = this._config.meteo_entita;
    // se la casella E' gia' quel meteo, l'angolino ripeterebbe le stesse cose
    if (eid && eid === this._config.entity) { this._meteo.hidden = true; return; }
    const st = (eid && this._hass) ? this._hass.states[eid] : null;
    if (!st) { this._meteo.hidden = true; return; }
    this._meteo.hidden = false;
    // `Math.round("unavailable")` fa NaN, e nell'angolino del meteo si leggeva
    // "NaN \u00B0C" ogni volta che l'integrazione singhiozzava: il controllo c'era
    // ma guardava solo undefined e null, non "e' un numero?"
    const t = numeroVero(st.attributes.temperature);
    const u = st.attributes.temperature_unit || "\u00B0C";
    const gradi = Number.isFinite(t)
      ? Math.round(t) + "<small>" + u + "</small>" : "";
    if (this._gradi.dataset.gradi !== gradi) {
      this._gradi.dataset.gradi = gradi;
      this._gradi.innerHTML = gradi;
    }
    const voce = METEO[st.state] || ["\u2022", st.state];
    if (this._cond.dataset.voce !== st.state) {
      this._cond.dataset.voce = st.state;
      this._cond.innerHTML = "";
      const simbolo = document.createElement("span");
      simbolo.textContent = voce[0];
      const parola = document.createElement("span");
      parola.textContent = T(voce[1]);
      this._cond.append(simbolo, parola);
    }
  }

  // il grafichino: chiedo la storia a Home Assistant e la disegno
  _disegnaAndamento(st) {
    const c = this._config;
    const box = this._andamento;
    if (!box) return;
    const numerico = !!st && !isNaN(parseFloat(st.state));
    const vuole = !!c.grafico && !!c.entity && (numerico || !!this._storia);
    // attenzione: su un <svg> la proprieta' .hidden non si riflette
    // sull'attributo, quindi va messo e tolto a mano
    box.toggleAttribute("hidden", !vuole);
    if (this._toccoGrafico) this._toccoGrafico.toggleAttribute("hidden", !vuole);
    // col grafico dietro le scritte si confondono: lo dico al foglio di
    // stile, che gli mette un'ombra e un velo scuro sotto
    this.toggleAttribute("congrafico", vuole);
    if (!vuole || !this._hass) return;

    const ore = Number(c.grafico_ore) > 0 ? Number(c.grafico_ore) : 24;
    const chiave = c.entity + "|" + ore;
    const adesso = Date.now();
    // un'entita' che lo storico non ce l'ha (fuori dal recorder, o appena
    // nata) non ce l'avra' nemmeno fra cinque minuti: quella la richiedo
    // una volta all'ora, se no sono chiamate ogni cinque minuti per sempre
    const ogni = (this._senzaStorico && this._chiaveStoria === chiave)
      ? 3600000 : 300000;
    // la storia si chiede una volta ogni cinque minuti, non a ogni disegno
    if (this._chiaveStoria !== chiave || !this._quandoStoria
        || adesso - this._quandoStoria > ogni) {
      // cambiando entita' (o cassa seguita) la storia di prima non vale piu':
      // se no si vedeva la linea dell'entita' PRECEDENTE, coi suoi minimo e
      // massimo nel suggerimento, finche' non arrivava la risposta nuova.
      // Ma SOLO se una chiave ce l'avevo gia': con `_chiaveStoria` ancora
      // `undefined` lo storico che trovo non e' di un'altra entita', e'
      // quello che mi ha messo in mano qualcun altro da fuori (il riquadro
      // "Dove va ogni pezzo" copia lo storico della casella vera nella sua
      // casellina, che ha `solo-casella` e non lo chiede mai). Buttandolo,
      // alla prima apertura di quel riquadro si componeva la disposizione
      // su una casella senza grafico, diversa da quella vera.
      if (this._chiaveStoria !== undefined && this._chiaveStoria !== chiave) {
        this._storia = null;
        this._senzaStorico = 0;
      }
      this._chiaveStoria = chiave;
      this._quandoStoria = adesso;
      const da = new Date(adesso - ore * 3600000).toISOString();
      const a = new Date(adesso).toISOString();
      this._chiediStoria(c.entity, da, a);
    }
    this._disegnaLinea(st);
  }

  // PER CHI RIEMPIE UNA CASELLINA DA FUORI. Il riquadro "Dove va ogni
  // pezzo" fa una casellina con `solo-casella`, che di suo non chiede mai
  // lo storico: se glielo si vuole passare, si passa QUI - storico e chiave
  // insieme - cosi' al disegno dopo non viene buttato. Scrivere a mano il
  // solo `_storia` funziona ancora (vedi `_disegnaAndamento`), ma lascia la
  // casellina senza una chiave sua.
  _metteStoria(punti, ore) {
    const c = this._config || {};
    const o = Number(ore) > 0 ? Number(ore)
      : (Number(c.grafico_ore) > 0 ? Number(c.grafico_ore) : 24);
    this._storia = Array.isArray(punti) ? punti : null;
    this._chiaveStoria = (c.entity || "") + "|" + o;
    this._quandoStoria = Date.now();
  }

  // due strade per lo storico: prima il websocket, poi l'indirizzo normale
  // (su certe installazioni la prima non risponde)
  // Lo storico di un sensore che cambia ogni secondo sono decine di
  // migliaia di punti: la casella se li teneva TUTTI in pancia e a ogni
  // disegno se li ricopiava per tirarci una linea da 120 punti. Erano i
  // gigabyte e i blocchi della pagina. Quindi appena arriva lo assottiglio
  // a trecento punti, tenendomi il piu' basso e il piu' alto (servono per
  // le scritte del minimo e del massimo) e sempre l'ultimo.
  _assottiglia(punti) {
    const max = 300;
    if (!punti || punti.length <= max) return punti;
    let basso = punti[0];
    let alto = punti[0];
    for (let i = 1; i < punti.length; i += 1) {
      if (punti[i].v < basso.v) basso = punti[i];
      if (punti[i].v > alto.v) alto = punti[i];
    }
    const passo = punti.length / (max - 3);
    const fuori = [];
    for (let i = 0; i < punti.length; i += passo) {
      fuori.push(punti[Math.floor(i)]);
    }
    const ultimo = punti[punti.length - 1];
    if (fuori[fuori.length - 1] !== ultimo) fuori.push(ultimo);
    if (fuori.indexOf(basso) < 0) fuori.push(basso);
    if (fuori.indexOf(alto) < 0) fuori.push(alto);
    fuori.sort((x, y) => x.t - y.t);
    return fuori;
  }

  // IL FONDO SCALA NON E' UNA MISURA. Un modem, quando il segnale non ce
  // l'ha, non tace: scrive il minimo previsto dalla norma - -140 dBm per
  // RSRP e RSSI, -30 dB o meno per RSRQ e SINR. Una sola lettura cosi'
  // allunga la scala del grafico di settanta dB e schiaccia tutto il resto
  // in una riga, con le risalite che diventano muri dritti. Le butto via
  // SOLO sui sensori di potenza del segnale, dove quel numero vuol dire
  // "non misurato" e nient'altro.
  _misuraFinta(v) {
    const st = this._hass ? this._hass.states[this._config.entity] : null;
    if (!st || st.attributes.device_class !== "signal_strength") return false;
    const unita = String(st.attributes.unit_of_measurement || "");
    if (v <= -32768) return true;
    if (unita === "dBm") return v <= -140;
    if (unita === "dB") return v <= -30;
    return false;
  }

  async _chiediStoria(chi, da, a) {
    // la casellina del riquadro non chiede lo storico: e' li' solo per
    // farsi spostare i pezzi, non le serve il grafico vero
    if (this.hasAttribute("solo-casella")) return [];
    // di ogni lettura tengo il valore E il momento
    const numeri = (righe) => righe.map((r) => {
      const g = r || {};
      const v = parseFloat(g.s !== undefined ? g.s : g.state);
      let t = g.lu !== undefined ? g.lu * 1000
        : (g.last_updated || g.last_changed || null);
      if (typeof t === "string") t = Date.parse(t);
      // Un marcatempo illeggibile (un `Date.parse` fallito) diventava zero,
      // e lo zero fa danni: in `_disegnaLinea` basta che il PRIMO punto
      // abbia t = 0 perche' tutto il grafico torni alla spaziatura per
      // numero d'ordine, e uno zero in mezzo allunga la durata e schiaccia
      // il resto sul bordo destro. Senza momento il campione e' inservibile:
      // lo butto, invece di metterlo a zero.
      return { v: v, t: Number(t) };
    }).filter((x) => !isNaN(x.v) && x.t > 0 && !this._misuraFinta(x.v));

    try {
      const risposta = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: da,
        end_time: a,
        entity_ids: [chi],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const righe = (risposta && risposta[chi]) || [];
      if (righe.length) {
        this._senzaStorico = 0;
        this._storia = this._assottiglia(numeri(righe));
        this._disegnaLinea();
        return;
      }
      // HA RISPOSTO BENE, MA NON C'E' NIENTE. Prima qui non si usciva: si
      // provava anche la seconda strada su tutta la finestra, che tornava
      // vuota anche lei, e il giro si rifaceva identico ogni cinque minuti
      // finche' la casella stava in pagina - due chiamate a vuoto per
      // sempre. L'entita' e' fuori dal recorder (o e' appena nata): me lo
      // segno, cosi' `_disegnaAndamento` ci torna fra un'ora.
      if (risposta) {
        this._senzaStorico = Date.now();
        this._storia = [];
        this._disegnaLinea();
        this._niente("questa entita non ha storico (esclusa dal recorder?)");
        return;
      }
    } catch (e) { /* pazienza: ci provo con l'altra strada */ }

    try {
      const indirizzo = "history/period/" + encodeURIComponent(da)
        + "?filter_entity_id=" + encodeURIComponent(chi)
        + "&end_time=" + encodeURIComponent(a)
        + "&minimal_response&no_attributes";
      const risposta = await this._hass.callApi("GET", indirizzo);
      const righe = (Array.isArray(risposta) && risposta[0]) || [];
      this._storia = this._assottiglia(numeri(righe));
      this._disegnaLinea();
      if (!this._storia.length) {
        // niente nemmeno qui: vale lo stesso discorso di sopra, non sta a
        // noi richiederlo ogni cinque minuti
        this._senzaStorico = Date.now();
        this._niente("lo storico e vuoto");
      } else {
        this._senzaStorico = 0;
      }
      return;
    } catch (e) {
      this._storia = null;
      this._niente(e && e.message ? e.message : "storico non raggiungibile");
    }
  }

  _niente(perche) {
    if (this._andamento) {
      this._andamento.setAttribute("title",
        "Grafico: " + perche + " (entita: " + this._config.entity + ")");
    }
    if (!this._giaDetto) {
      this._giaDetto = true;
      console.warn("[casa-tile] grafico senza dati:", this._config.entity, perche);
    }
  }

  _disegnaLinea(st) {
    const box = this._andamento;
    if (!box) return;
    const storia = this._storia || [];
    let adesso = (st && !isNaN(parseFloat(st.state)))
      ? { v: parseFloat(st.state), t: Date.now() } : null;
    if (adesso && this._misuraFinta(adesso.v)) adesso = null;
    // niente copia dell'array: con lo storico lungo era il conto piu' caro
    // di tutto il disegno
    const punti = adesso ? storia.concat([adesso]) : storia;
    if (punti.length < 2) {
      box.toggleAttribute("hidden", true);
      if (this._toccoGrafico) this._toccoGrafico.toggleAttribute("hidden", true);
      // `_disegnaAndamento` l'aveva gia' accesa fidandosi: se poi il
      // grafico non si disegna va spenta, se no le scritte si prendono
      // l'ombra e il velo scuro per niente
      this.toggleAttribute("congrafico", false);
      return;
    }
    box.toggleAttribute("hidden", false);
    if (this._toccoGrafico) this._toccoGrafico.toggleAttribute("hidden", false);
    this.toggleAttribute("congrafico", true);
    // ne bastano un centinaio: se sono di piu' li assottiglio
    const max = 120;
    let scelti = punti;
    if (punti.length > max) {
      const passoG = Math.ceil(punti.length / max);
      scelti = punti.filter((x, i) => i % passoG === 0);
      // il filtro per indice non teneva per forza l'ULTIMO punto, cioe' il
      // valore di adesso: compariva solo se il suo indice era un multiplo.
      const ultimo = punti[punti.length - 1];
      if (scelti[scelti.length - 1] !== ultimo) scelti = scelti.concat([ultimo]);
    }
    const valori = scelti.map((x) => x.v);
    const basso = Math.min.apply(null, valori);
    const alto = Math.max.apply(null, valori);
    // la scala del disegno si fa sui punti disegnati, ma il "da X a Y" scritto
    // nel suggerimento va sui punti VERI: assottigliando, un picco da 3 kW
    // poteva sparire e la scritta diceva 1,2 kW.
    const tuttiV = punti.map((x) => x.v);
    const bassoVero = Math.min.apply(null, tuttiV);
    const altoVero = Math.max.apply(null, tuttiV);
    // UNA SERIE PIATTA NON STA AL FONDO. `campo = alto - basso || 1`
    // salvava dalla divisione per zero, ma poi `28 - 0 * 26` dava 28 per
    // tutti i punti: due unita' dal bordo basso di una striscia alta
    // trenta. Succedeva con qualunque sensore fermo per tutta la finestra
    // (un setpoint, la batteria al 100%, un contatore che non si muove).
    const piatta = !(alto > basso);
    const campo = alto - basso || 1;
    // DI LATO SI VA COL TEMPO, NON COL NUMERO D'ORDINE. Le letture non
    // arrivano a ritmo regolare: un sensore puo' mandarne tre in due minuti
    // mentre balla e poi star fermo tre ore. Mettendole a passo uguale, quei
    // due minuti si prendevano la stessa larghezza delle tre ore: un
    // sobbalzo diventava un blocco con le pareti dritte e mezza notte
    // tranquilla si schiacciava in due punti.
    const passo = 100 / (scelti.length - 1);
    const primo = scelti[0].t || 0;
    const durata = (scelti[scelti.length - 1].t || 0) - primo;
    const aTempo = primo > 0 && durata > 0;
    const coord = scelti.map((x, i) =>
      [aTempo ? ((x.t - primo) / durata) * 100 : i * passo,
        piatta ? 15 : 28 - ((x.v - basso) / campo) * 26]);
    // me li tengo da parte: servono al mirino
    this._disegnati = scelti;
    this._coord = coord;
    // La linea disegnata NON passa per i punti grezzi: li media in
    // settanta caselle, ci stende una media mobile 1-2-1 e sposta la
    // griglia di mezza casella. Me la tengo da parte, se no il pallino del
    // mirino resta staccato dalla linea (e sfasato di lato).
    const morbide = this._ammorbidisci(coord);
    this._coordDisegno = morbide;
    const riga = this._filoMorbido(morbide);
    box.querySelector(".riga").setAttribute("d", riga);
    const pieno = box.querySelector(".pieno");
    pieno.setAttribute("d", riga + " L100 30 L0 30 Z");
    // area piena o solo la riga
    const soloRiga = this._config.grafico_stile === "linea";
    pieno.style.display = soloRiga ? "none" : "";

    // sulle temperature la riga cambia colore col valore
    const suoSt = this._hass ? this._hass.states[this._config.entity] : null;
    const aTemperatura = this._config.colore === "termometro"
      || (!!suoSt && suoSt.attributes.device_class === "temperature");
    if (this._scala) {
      if (aTemperatura) {
        const passi = 5;
        let dentro = "";
        for (let i = 0; i <= passi; i += 1) {
          const q = i / passi;
          const tinta = coloreTemperatura(basso + campo * q) || "currentColor";
          dentro += '<stop offset="' + (q * 100).toFixed(0) + '%" stop-color="'
            + tinta + '"></stop>';
        }
        if (this._scala.innerHTML !== dentro) this._scala.innerHTML = dentro;
        if (!this._scala.id) this._scala.id = "scala-" + Math.random().toString(36).slice(2, 8);
        box.querySelector(".riga").style.stroke = "url(#" + this._scala.id + ")";
      } else {
        this._scala.innerHTML = "";
        box.querySelector(".riga").style.stroke = "";
      }
    }
    box.title = "Ultime " + (Number(this._config.grafico_ore) > 0
      ? Number(this._config.grafico_ore) : 24) + " ore: da "
      + (Math.round(bassoVero * 10) / 10) + " a " + (Math.round(altoVero * 10) / 10);
  }

  // PRIMA DI DISEGNARE, SPIANO. Un tratto fermo per ore con un salto secco
  // davanti e dietro, riempito sotto, e' un mattone - e i mattoni non li
  // vuole nessuno su una strisciolina alta trenta punti. Allora rifaccio la
  // linea a passo regolare (settanta caselle sulle ventiquattro ore,
  // mediando quello che cade in ognuna) e ci passo sopra una media mobile:
  // il salto diventa una salita, le punte di un minuto si ammorbidiscono.
  // I punti VERI restano quelli di prima per il mirino e per il "da X a Y":
  // questo lo faccio solo per il disegno.
  _ammorbidisci(coord) {
    if (coord.length < 4) return coord;
    const caselle = Math.max(20, Math.min(70, coord.length));
    const passo = 100 / caselle;
    const somma = new Array(caselle).fill(0);
    const quanti = new Array(caselle).fill(0);
    coord.forEach((xy) => {
      const i = Math.max(0, Math.min(caselle - 1, Math.floor(xy[0] / passo)));
      somma[i] += xy[1];
      quanti[i] += 1;
    });
    // le caselle vuote (nessuna lettura in quel pezzo di tempo) prendono il
    // valore di prima: la linea non deve bucarsi
    const y = [];
    let ultimo = coord[0][1];
    for (let i = 0; i < caselle; i += 1) {
      if (quanti[i]) ultimo = somma[i] / quanti[i];
      y.push(ultimo);
    }
    // media mobile a tre, pesata 1-2-1
    const spianato = y.map((v, i) => {
      const a0 = y[i - 1] === undefined ? v : y[i - 1];
      const a2v = y[i + 1] === undefined ? v : y[i + 1];
      return (a0 + v * 2 + a2v) / 4;
    });
    const fuori = spianato.map((v, i) => [(i + 0.5) * passo, v]);
    // la linea deve toccare i due bordi, se no il pieno sotto resta mozzo
    fuori[0] = [0, spianato[0]];
    fuori[fuori.length - 1] = [100, spianato[spianato.length - 1]];
    return fuori;
  }

  // LA LINEA MORBIDA. A spigoli vivi un tratto fermo per ore con un salto
  // secco davanti e dietro diventa un mattone: pareti dritte e cima piatta.
  // Passando una curva per i punti (Catmull-Rom portata a Bezier) il salto
  // resta - e' un dato vero - ma si legge come una salita, non come un
  // blocco. La curva puo' sbordare sopra e sotto i punti: la tengo dentro
  // alla striscia, se no una punta esce dal riquadro.
  _filoMorbido(coord) {
    const q = (n) => Math.max(1, Math.min(29, n)).toFixed(2);
    if (coord.length < 3) {
      return coord.map((xy, i) =>
        (i ? "L" : "M") + xy[0].toFixed(2) + " " + q(xy[1])).join(" ");
    }
    const k = 0.22;   // quanto e' morbida: poca, se no inventa gobbe
    let d = "M" + coord[0][0].toFixed(2) + " " + q(coord[0][1]);
    for (let i = 0; i < coord.length - 1; i += 1) {
      const p0 = coord[i - 1] || coord[i];
      const p1 = coord[i];
      const p2 = coord[i + 1];
      const p3 = coord[i + 2] || p2;
      d += " C" + (p1[0] + (p2[0] - p0[0]) * k).toFixed(2)
        + " " + q(p1[1] + (p2[1] - p0[1]) * k)
        + " " + (p2[0] - (p3[0] - p1[0]) * k).toFixed(2)
        + " " + q(p2[1] - (p3[1] - p1[1]) * k)
        + " " + p2[0].toFixed(2) + " " + q(p2[1]);
    }
    return d;
  }

  // DOVE PASSA LA LINEA DISEGNATA a una certa quota di lato. Serve al
  // mirino: il pallino va messo sulla linea che si vede, non sul punto
  // grezzo, che su una striscia alta trentotto punti sta anche diversi
  // pixel piu' su o piu' giu'. Il valore nel cartellino resta quello vero.
  _quotaDisegnata(x) {
    const d = this._coordDisegno;
    if (!d || !d.length) return null;
    const dentro = (y) => Math.max(1, Math.min(29, y));
    if (x <= d[0][0]) return dentro(d[0][1]);
    for (let i = 1; i < d.length; i += 1) {
      if (x <= d[i][0]) {
        const dx = d[i][0] - d[i - 1][0] || 1;
        const q = (x - d[i - 1][0]) / dx;
        return dentro(d[i - 1][1] + (d[i][1] - d[i - 1][1]) * q);
      }
    }
    return dentro(d[d.length - 1][1]);
  }

  // CHI MUOVE IL MIRINO. Col mouse basta passare sopra la casella. Col dito
  // no: il browser prende il gesto per uno scorrimento della pagina e dopo un
  // attimo lo annulla (pointercancel), e il mirino spariva. Percio' sopra al
  // grafico c'e' una zona sua con touch-action:none, che si prende il dito
  // (setPointerCapture) e lo tiene finche' non lo alzi.
  _ascoltaMirino(card0) {
    ["pointermove", "pointerdown"].forEach((ev) => card0.addEventListener(ev, (e) => {
      if (e.pointerType !== "touch") this._muoviMirino(e);
    }));
    ["pointerleave", "pointercancel", "pointerup"].forEach((ev) =>
      card0.addEventListener(ev, (e) => {
        if (e && e.pointerType === "touch") return;
        this._nascondiMirino();
      }));

    const zona = this._toccoGrafico;
    if (!zona) return;
    zona.addEventListener("pointerdown", (e) => {
      this._muoviMirino(e);
      if (!this._mirino || this._mirino.hidden) return;
      this._ditoMirino = e.pointerId;
      this._mirinoMosso = false;
      try { zona.setPointerCapture(e.pointerId); } catch (err) { /* pazienza */ }
    });
    zona.addEventListener("pointermove", (e) => {
      if (this._ditoMirino !== e.pointerId) return;
      this._mirinoMosso = true;
      this._muoviMirino(e);
    });
    const lascia = (e) => {
      if (this._ditoMirino !== e.pointerId) return;
      this._ditoMirino = null;
      // se hai trascinato, il clic che arriva subito dopo non deve fare
      // l'azione della casella (accendere, aprire il pop-up...)
      if (this._mirinoMosso) this._premutoLungo = true;
      // appena alzi il dito sparisce (scelta sua: aspettare dava fastidio)
      this._nascondiMirino();
    };
    ["pointerup", "pointercancel"].forEach((ev) => zona.addEventListener(ev, lascia));
  }

  // il mirino segue il dito o il mouse sopra al grafico
  _muoviMirino(e) {
    if (this.hasAttribute("solo-casella")) return;
    if (this.hasAttribute("trascinabile")) return;
    if (!this._mirino || !this._andamento || this._andamento.hasAttribute("hidden")
        || !this._coord || !this._coord.length) return;
    const q = this._andamento.getBoundingClientRect();
    const x = e.clientX - q.left;
    // e ANCHE il su e giu': il grafico e' largo quanto la casella, quindi
    // guardando solo di lato "dentro al grafico" voleva dire dappertutto -
    // bastava passare su una misura e usciva il cartellino del grafico.
    // Sei punti di tolleranza sopra: la striscia e' alta trentotto e
    // mirarla al pixel non e' un piacere.
    const y = e.clientY - q.top;
    if (x < 0 || x > q.width || !q.width
      || y < -6 || y > q.height + 2) { this._nascondiMirino(); return; }
    const quota = (x / q.width) * 100;
    let vicino = 0;
    for (let i = 1; i < this._coord.length; i += 1) {
      if (Math.abs(this._coord[i][0] - quota)
          < Math.abs(this._coord[vicino][0] - quota)) vicino = i;
    }
    const punto = this._disegnati[vicino];
    const xy = this._coord[vicino];
    this._mirino.hidden = false;
    this._mirino.querySelector(".mira").style.left = xy[0] + "%";
    const palla = this._mirino.querySelector(".palla");
    palla.style.left = xy[0] + "%";
    // sulla linea che si vede, alla stessa quota di lato del punto scelto
    const quotaY = this._quotaDisegnata(xy[0]);
    palla.style.top = ((quotaY === null ? xy[1] : quotaY) / 30 * 100) + "%";

    const u = this._hass && this._config.entity
      && this._hass.states[this._config.entity]
      ? (this._hass.states[this._config.entity].attributes.unit_of_measurement || "")
      : "";
    const quando = punto.t
      ? new Date(punto.t).toLocaleString(laLocale(),
          { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
      : "";
    this._cartellino.hidden = false;
    this._cartellino.style.left = Math.min(85, Math.max(15, xy[0])) + "%";
    // l'unita' arriva dall'entita' (un sensore MQTT o template se la scrive
    // come vuole): se ci fosse dentro un segno di minore sfascerebbe il
    // cartellino. Si scrive col testo, non con l'HTML.
    this._cartellino.textContent = "";
    const forte = document.createElement("b");
    forte.textContent = (Math.round(punto.v * 10) / 10)
      .toLocaleString(laLocale()) + (u ? " " + u : "");
    this._cartellino.appendChild(forte);
    if (quando) {
      const q = document.createElement("span");
      q.textContent = quando;
      this._cartellino.appendChild(q);
    }
  }

  _nascondiMirino() {
    if (this._mirino) this._mirino.hidden = true;
    if (this._cartellino) this._cartellino.hidden = true;
  }

  _disegnaChips() {
    const gia = this._viaUsata;
    const lista = comeElenco(this._config.info_entita)
      .filter((eid) => eid !== gia)
      .slice(0, 6);
    if (!this._hass || !lista.length) {
      if (this._firmaChips !== "") { this._chips.innerHTML = ""; this._firmaChips = ""; }
      return;
    }
    const pezzi = [];
    lista.forEach((eid) => {
      const st = this._hass.states[eid];
      if (!st) return;
      if (st.state === "unavailable" || st.state === "unknown") return;
      const scritto = valoreScritto(st);
      const testo = scritto !== null
        ? scritto
        : (T(PAROLE[String(st.state).toLowerCase()]) || statoTradotto(this._hass, st));
      pezzi.push({
        eid: eid, st: st, testo: String(testo).slice(0, 26),
        etichetta: this._nomeMisura(st, eid),
        tinta: Array.isArray((this._config.info_colori || {})[eid])
          ? daRgb(this._config.info_colori[eid]) : "",
        simbolo: this._simbolo(st, eid),
        mappa: this._eUnPosto(st, eid),
        nome: st.attributes.friendly_name || eid,
      });
    });
    // rifaccio le caselline solo se e' cambiato qualcosa: durante la musica
    // il disegno passa di qui una volta al secondo
    const firma = pezzi.map((m) =>
      [m.eid, m.testo, m.etichetta, m.simbolo, m.tinta, m.mappa ? 1 : 0].join("~")).join("|");
    if (firma === this._firmaChips) return;
    this._firmaChips = firma;

    this._chips.innerHTML = "";
    pezzi.forEach((m) => {
      const casella = document.createElement("div");
      casella.className = "metrica";
      casella.dataset.eid = m.eid;
      casella.tabIndex = 0;
      const mappa = m.mappa;
      casella.title = m.nome
        + T(mappa ? " - tocca per aprire Google Maps" : " - tocca per i dettagli");
      casella.innerHTML =
        '<span class="simbolo"></span><span class="eti"></span><span class="num"></span>';
      casella.querySelector(".simbolo").textContent = m.simbolo;
      casella.querySelector(".num").textContent = m.testo;
      casella.querySelector(".eti").textContent = m.etichetta;
      if (m.etichetta) casella.classList.add("connome");
      // il colore suo, se gliel'ha dato lui
      if (m.tinta) {
        casella.style.setProperty("--tinta-mia", m.tinta);
        casella.classList.add("suacolore");
      }

      const apri = (e) => {
        e.stopPropagation();
        if (mappa) { this._apriMappaDi(m.st, m.eid); return; }
        this.dispatchEvent(new CustomEvent("hass-more-info", {
          detail: { entityId: m.eid }, bubbles: true, composed: true,
        }));
      };
      casella.addEventListener("click", apri);
      casella.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); apri(e); }
      });
      this._chips.appendChild(casella);
    });
  }

  _entitaIndirizzo() {
    const c = this._config;
    if (c.sottotitolo_entita) return c.sottotitolo_entita;
    if (c.disposizione !== "persona" || !this._hass) return null;
    // `info_entita` scritto scalare nello YAML (`info_entita: sensor.x`) e'
    // una stringa, e il `.find` qui sotto faceva TypeError dentro `_render`:
    // la casella non si disegnava piu'. `comeElenco` e' proprio per questo.
    const candidati = comeElenco(c.info_entita);
    const buono = candidati.find((eid) => {
      const id = eid.toLowerCase();
      if (!(id.includes("geocoded") || id.includes("location")
            || id.includes("indirizzo") || id.includes("address"))) return false;
      const st = this._hass.states[eid];
      return st && typeof st.state === "string" && st.state.length > 6
        && st.state !== "unknown" && st.state !== "unavailable";
    });
    return buono || null;
  }

  _eUnPosto(st, eid) {
    const id = eid.toLowerCase();
    if (id.includes("geocoded") || id.includes("location") || id.includes("indirizzo")) return true;
    if (eid.startsWith("device_tracker.")) return true;
    if (st.attributes && st.attributes.latitude !== undefined) return true;
    return false;
  }

  _apriMappaDi(st, eid) {
    let dove = null;
    if (st.attributes && st.attributes.latitude !== undefined
        && st.attributes.longitude !== undefined) {
      dove = st.attributes.latitude + "," + st.attributes.longitude;
    } else if (st.state && st.state.length > 4) {
      dove = st.state;
    }
    if (!dove) {
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: eid }, bubbles: true, composed: true,
      }));
      return;
    }
    window.open("https://www.google.com/maps/search/?api=1&query="
      + encodeURIComponent(dove), "_blank", "noopener");
  }

  _regola(valore) {
    const c = this._config;
    if (!this._hass || !c.entity) return;
    // Quando lasci il cursore il browser manda DUE segnali (pointerup e
    // change): senza questo controllo l'apparecchio riceve due volte lo
    // stesso comando e fa due bip.
    const adesso = Date.now();
    const gia = this._giaMandato;
    if (gia && gia.valore === valore && adesso - gia.quando < 900) return;
    this._giaMandato = { valore: valore, quando: adesso };
    const dominio = c.entity.split(".")[0];
    if (dominio === "light") {
      this._hass.callService("light", "turn_on",
        { entity_id: c.entity, brightness_pct: valore });
    } else if (dominio === "fan") {
      this._hass.callService("fan", "set_percentage",
        { entity_id: c.entity, percentage: valore });
    } else if (dominio === "media_player") {
      const chi = this._cassaDelVolume();
      this._hass.callService("media_player", "volume_set",
        { entity_id: chi, volume_level: valore / 100 });
      this._zeroVuolDireMuto(chi, valore / 100);
    } else if (dominio === "number" || dominio === "input_number") {
      this._hass.callService(dominio, "set_value",
        { entity_id: c.entity, value: valore });
    } else if (dominio === "cover") {
      // una tapparella ci mette dei secondi ad arrivare: fino a quando non
      // e' arrivata mostro dove l'ho mandata, se no il numero tornerebbe
      // indietro all'ultima posizione e poi salterebbe avanti
      this._viaggia(valore);
      this._hass.callService("cover", "set_cover_position",
        { entity_id: c.entity, position: valore });
    }
  }

  // il numero grande (e la tapparella disegnata) seguono il cursore mentre
  // lo muovi, senza aspettare che l'apparecchio risponda
  _seguiIlDito(val) {
    const c = this._config;
    const dom = c.entity ? c.entity.split(".")[0] : "";
    if (dom !== "cover" || c.nascondi_valore) return;
    this._valore.textContent = Math.round(val) + " %";
    this._valore.classList.toggle("parola", false);
    if (this._svg && !this._svg.hidden) {
      tagliaTapparella(this._svg, val);
      if (this._svgFondo && !this._svgFondo.hasAttribute("hidden")) {
        tagliaTapparella(this._svgFondo, val);
      }
    }
  }

  _disegnaCursore(st) {
    const c = this._config;
    const dominio = c.entity ? c.entity.split(".")[0] : "";
    const buono = ["light", "fan", "media_player", "number", "input_number", "cover"]
      .includes(dominio);
    const mostra = !!c.mostra_cursore && buono && !!st;
    this._cursore.hidden = !mostra;
    // il numerino in fondo alla barra: spesso e' un doppione della
    // percentuale grande in mezzo alla casella
    this.toggleAttribute("senzaquanto", !!c.nascondi_quanto);
    if (!mostra) return;

    // i valori impostabili hanno i loro limiti e la loro unita'
    if (dominio === "number" || dominio === "input_number") {
      let min = Number(st.attributes.min !== undefined ? st.attributes.min : 0);
      let max = Number(st.attributes.max !== undefined ? st.attributes.max : 100);
      // se lui ha detto fin dove deve arrivare, comanda lui
      if (c.cursore_min !== undefined && c.cursore_min !== null && c.cursore_min !== "") {
        min = Math.max(min, Number(c.cursore_min));
      }
      if (c.cursore_max !== undefined && c.cursore_max !== null && c.cursore_max !== "") {
        max = Math.min(max, Number(c.cursore_max));
      }
      const passo = Number(st.attributes.step || 1);
      this._range.min = String(min);
      this._range.max = String(max);
      this._range.step = String(passo);
      const ora = Number(st.state);
      if (!this._trascino && !isNaN(ora)) {
        this._range.value = String(ora);
        const u = st.attributes.unit_of_measurement || "";
        this._quanto.textContent = (Math.round(ora * 10) / 10) + (u ? " " + u : "");
        const quota = max > min ? ((ora - min) / (max - min)) * 100 : 0;
        this._range.style.setProperty("--riempito", quota.toFixed(1) + "%");
      }
      return;
    }
    this._range.min = "0";
    this._range.max = "100";
    this._range.step = "1";

    // il tasto del muto sta accanto al volume, solo per la musica.
    // Volume e muto sono della cassa della casella, anche quando quello
    // che si vede e' il capogruppo (vedi _cassaDelVolume).
    const stVol = dominio === "media_player"
      ? (this._hass.states[this._cassaDelVolume()] || st) : st;
    const puoMuto = dominio === "media_player"
      && (!stVol.attributes.supported_features
          || (Number(stVol.attributes.supported_features) & 8));
    this._muto.hidden = !puoMuto;
    if (puoMuto) {
      const zitto = !!stVol.attributes.is_volume_muted;
      this._muto.toggleAttribute("zitto", zitto);
      metti(this._muto, zitto ? "muto" : "volume");
      this._muto.title = zitto ? "Riattiva l'audio" : "Silenzia";
    }

    let valore = 0;
    if (dominio === "cover") {
      if (st.attributes.current_position === undefined) {
        this._cursore.hidden = true;
        return;
      }
      // anche il cursore resta dove l'ho messo finche' non e' arrivata
      const dove = this._posizioneMostrata(st);
      if (!this._trascino && dove !== null) {
        this._range.value = String(Math.round(dove));
        this._quanto.textContent = Math.round(dove) + "%";
        this._range.style.setProperty("--riempito", Math.round(dove) + "%");
      }
      return;
    }
    if (dominio === "light") {
      valore = st.attributes.brightness ? Math.round(st.attributes.brightness / 2.55) : 0;
    } else if (dominio === "fan") {
      valore = Math.round(st.attributes.percentage || 0);
    } else {
      // Il volume della cassa che sto mostrando, il suo e basta. Farlo
      // diventare la media del gruppo voleva dire che la casella della
      // Veranda, ferma a zero, faceva vedere 25 - un numero che non era
      // di nessuno. Il volume di tutte insieme sta in cima al riquadro
      // delle Casse, dove si vedono anche le singole.
      valore = Math.round((stVol.attributes.volume_level || 0) * 100);
    }
    if (!this._trascino) {
      this._range.value = String(valore);
      this._quanto.textContent = valore + "%";
      this._range.style.setProperty("--riempito", valore + "%");
    }
  }

  // quanto e' carica e se sta caricando: lo chiedo all'entita' e a quelle
  // che le stanno intorno (batteria dello stesso dispositivo, stato, presa)
  // quanto far vedere: mentre trascini vale il cursore, se no l'apparecchio.
  // Cosi' un aggiornamento che arriva a meta' trascinamento non ti riporta
  // indietro il numero sotto le dita.
  // Quando le dico di andare da 13 a 50, lei ci mette dei secondi e Home
  // Assistant intanto continua a dire 13. Allora me lo conto io: parto da
  // dove sta, vado verso dove le ho detto, e disegno il pezzo di strada
  // fatto. La velocita' me la imparo guardando quanto ci mette davvero.
  _viaggia(dove) {
    const st = this._hass ? this._hass.states[this._config.entity] : null;
    const da = this._quantoAperta(st);
    if (da === null) return;
    this._meta = { da: da, dove: dove, quando: Date.now() };
    // il comando e' partito: da qui in poi comanda il viaggio, non il dito
    // (se no per un attimo si vedrebbe gia' arrivata)
    this._trascino = false;
    this._fermaOrologioTappa();
    // il disegno riparte da dove sta davvero, non da dove arrivera'
    tagliaTapparella(this._svg, da);
    if (this._svgFondo && !this._svgFondo.hasAttribute("hidden")) {
      tagliaTapparella(this._svgFondo, da);
    }
    if (Math.abs(dove - da) < 1) { this._meta = null; return; }
    // ridisegno spesso, se no il movimento va a scatti
    // si muove solo il disegno: il numero e il cursore restano dove li ha
    // messi lui, se no sembrano impazziti
    const passo = () => {
      if (!this.isConnected || !this._meta) { this._fermaOrologioTappa(); return; }
      const st2 = this._hass ? this._hass.states[this._config.entity] : null;
      const dove2 = this._posizioneDisegno(st2);
      tagliaTapparella(this._svg, dove2);
      if (this._svgFondo && !this._svgFondo.hasAttribute("hidden")) {
        tagliaTapparella(this._svgFondo, dove2);
      }
      this._passoId = requestAnimationFrame(passo);
    };
    this._passoId = requestAnimationFrame(passo);
    // rete di sicurezza: se il disegno non arriva (scheda nascosta) il
    // viaggio deve finire lo stesso
    this._tappaId = setInterval(() => {
      if (!this.isConnected || !this._meta) { this._fermaOrologioTappa(); return; }
      this._render();
    }, 1000);
  }

  _fermaOrologioTappa() {
    if (this._tappaId) { clearInterval(this._tappaId); this._tappaId = null; }
    if (this._passoId) { cancelAnimationFrame(this._passoId); this._passoId = null; }
  }

  // quanto ci mette per ogni punto percentuale: di serie un quarto di
  // secondo (venticinque secondi per tutta la corsa), poi impara
  _secondiPerPunto() {
    const eid = this._config.entity || "";
    return VELOCITA_TAPPARELLE[eid] || 0.25;
  }

  _imparaVelocita() {
    const m = this._meta;
    if (!m || !m.quando) return;
    const punti = Math.abs(m.dove - m.da);
    if (punti < 15) return;   // troppo corto per fidarsi
    const secondi = (Date.now() - m.quando) / 1000;
    const ognuno = secondi / punti;
    if (ognuno < 0.02 || ognuno > 3) return;   // roba strana, lascio stare
    const eid = this._config.entity || "";
    const prima = VELOCITA_TAPPARELLE[eid];
    // media con quello che sapevo gia', cosi' non balla a ogni corsa
    VELOCITA_TAPPARELLE[eid] = prima ? (prima * 2 + ognuno) / 3 : ognuno;
  }

  _fermaViaggio(imparato) {
    if (imparato) this._imparaVelocita();
    this._meta = null;
    this._fermaOrologioTappa();
  }

  _posizioneMostrata(st) {
    const suo = this._config.entity && this._config.entity.split(".")[0] === "cover";
    if (this._trascino && this._range && this._cursore && !this._cursore.hidden && suo) {
      const v = Number(this._range.value);
      if (!isNaN(v)) return Math.max(0, Math.min(100, v));
    }
    const vera = this._quantoAperta(st);
    // sto ancora andando dove le ho detto io? Allora il numero e il cursore
    // dicono gia' dove arrivera': quello e' il valore che ha scelto lui
    const m = this._meta;
    if (suo && m) {
      const arrivata = vera !== null && Math.abs(vera - m.dove) <= 2;
      const scaduta = Date.now() - m.quando > 180000;
      if (arrivata) { this._fermaViaggio(true); return vera; }
      if (scaduta) { this._fermaViaggio(false); return vera; }
      return m.dove;
    }
    return vera;
  }

  // dove sta il disegno mentre viaggia: questa e' l'unica cosa che si muove
  _posizioneDisegno(st) {
    const m = this._meta;
    const vera = this._quantoAperta(st);
    if (!m) return this._posizioneMostrata(st);
    const punti = Math.abs(m.dove - m.da) || 1;
    const quanto = (Date.now() - m.quando) / 1000 / this._secondiPerPunto();
    let mia = m.da + (m.dove > m.da ? 1 : -1) * Math.min(quanto, punti);
    // se l'apparecchio dice di essere piu' avanti, gli credo
    if (vera !== null) {
      const avanti = m.dove > m.da ? Math.max(mia, vera) : Math.min(mia, vera);
      if (m.dove > m.da ? avanti <= m.dove : avanti >= m.dove) mia = avanti;
    }
    return Math.max(0, Math.min(100, mia));
  }

  // quanto e' aperta una tapparella: null se non lo sa dire
  _quantoAperta(st) {
    const c = this._config;
    if (!st || !c.entity || c.entity.split(".")[0] !== "cover") return null;
    const dove = st.attributes.current_position;
    if (dove === undefined || dove === null) return null;
    const n = Number(dove);
    return isNaN(n) ? null : Math.max(0, Math.min(100, n));
  }

};
