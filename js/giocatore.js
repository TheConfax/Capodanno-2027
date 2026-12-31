/* Un giocatore visto dal telefono: ingresso, rientro, risposte. Non tocca la pagina,
   quindi lo usano sia index.html sia i giocatori finti. */

import { ascolta, invia, idCasuale, CANALE_TV, CANALE_TELEFONI, canaleTelefono } from "./rete.js";

const OGNI_QUANTO = 8000, ATTESA_FIGURINA = 15000, DURATA_AVVISO = 5000;

export class Giocatore {
  /* memoria: { leggi(), scrivi(dati) }. cambiato() scatta a ogni novità da mostrare. */
  constructor(memoria, cambiato) {
    this.memoria = memoria;
    this.cambiato = cambiato;
    this.dati = memoria.leggi() || { id: idCasuale() };
    this.stato = null;
    this.n = null;
    this.fine = 0;
    this.dentro = false;
    this.entrando = false;
    this.nomeOccupato = false;
    this.inRete = false;
    /* A che punto è la foto: "" (niente in corso), "invio", "senzafaccia", "persa". */
    this.scatto = "";
    this.collega();
    this.battito = setInterval(() => this.vivo(), OGNI_QUANTO);
  }

  /* C'è una partita salvata, ma la TV non ha ancora confermato. */
  get rientrando() { return !this.dentro && !!this.dati.partita; }

  /* La risposta già data alla domanda in corso, oppure null. */
  get risposta() {
    const r = this.dati.risposta;
    return r && this.stato && r.q === this.stato.q ? r.r : null;
  }

  get restano() {
    if (!this.stato) return 0;
    return this.stato.pausa ? this.stato.restano : Math.max(0, this.fine - Date.now());
  }

  collega() {
    if (this.scollega) this.scollega();
    this.scollega = ascolta([CANALE_TELEFONI, canaleTelefono(this.dati.id)], {
      messaggio: (evento, dati) => this.ricevi(evento, dati),
      pronto: () => { this.inRete = true; this.vivo(); this.cambiato(); },
      caduta: () => { this.inRete = false; this.cambiato(); },
    });
  }

  salva() { this.memoria.scrivi(this.dati); }

  async manda(evento, dati) {
    try {
      await invia([{ topic: CANALE_TV, event: evento, payload: { id: this.dati.id, ...dati } }]);
      if (this.persa) {
        this.persa = false;
        this.collega();
      }
      return true;
    } catch (e) {
      /* TypeError = la richiesta non è partita: manca la rete. Il WebSocket se ne accorge molto più tardi. */
      if (e instanceof TypeError) {
        this.persa = true;
        this.inRete = false;
        this.cambiato();
      }
      return false;
    }
  }

  /* Dice alla TV che il telefono c'è, a che punto è rimasto e che cosa ha risposto:
     se la TV si è persa una risposta la recupera da qui, se il telefono è indietro la TV gli manda lo stato. */
  vivo() {
    if (this.entrando) return this.manda("entra", { nome: this.dati.nome, emoji: this.dati.emoji });
    if (!this.dentro && !this.rientrando) return;
    return this.manda("vivo", { v: this.stato ? this.stato.v : 0, risposta: this.dati.risposta || null });
  }

  async entra(nome, emoji) {
    Object.assign(this.dati, { nome, emoji });
    this.salva();
    this.nomeOccupato = false;
    this.entrando = true;
    this.cambiato();
    while (this.entrando) {
      this.vivo();
      await new Promise(ok => setTimeout(ok, 3000));
    }
  }

  async rispondi(r) {
    const q = this.stato.q;
    if (this.stato.fase !== "domanda" || this.stato.pausa || this.risposta !== null || !this.restano) return;
    this.dati.risposta = { q, r };
    this.salva();
    this.cambiato();
    while (this.stato && this.stato.q === q && this.stato.fase === "domanda" && !await this.vivo()) {
      await new Promise(ok => setTimeout(ok, 700));
    }
  }

  /* foto: data URL. La figurina ritagliata arriva dalla TV e finisce in dati.figurina. */
  async mandaFoto(foto) {
    this.segnaScatto("invio");
    if (!await this.manda("foto", { foto })) this.segnaScatto("persa");
  }

  segnaScatto(scatto) {
    clearTimeout(this.scadenza);
    this.scatto = scatto;
    if (scatto === "invio") this.scadenza = setTimeout(() => this.segnaScatto("persa"), ATTESA_FIGURINA);
    else if (scatto) this.scadenza = setTimeout(() => this.segnaScatto(""), DURATA_AVVISO);
    this.cambiato();
  }

  /* r: il numero della reazione, da 0. */
  reagisci(r) { return this.manda("reazione", { r }); }

  regia(cosa) { return this.manda("regia", { cosa, v: this.stato.v }); }

  ricevi(evento, dati) {
    if (evento === "stato") {
      if (!this.dentro) return this.vivo();
      if (dati.partita !== this.dati.partita) return this.esci();
      const stessaDomanda = this.stato && dati.fase === "domanda" && dati.q === this.stato.q;
      this.applica(dati);
      if (stessaDomanda && this.risposta !== null) setTimeout(() => this.vivo(), Math.random() * 3000);
    } else if (evento === "tu") {
      this.entrando = false;
      this.dentro = true;
      this.n = dati.n;
      if (this.dati.partita !== dati.stato.partita) delete this.dati.risposta;
      this.dati.partita = dati.stato.partita;
      if (dati.risposta !== null) this.dati.risposta = { q: dati.stato.q, r: dati.risposta };
      this.salva();
      this.applica(dati.stato);
    } else if (evento === "occupato") {
      this.entrando = false;
      this.nomeOccupato = true;
      this.cambiato();
    } else if (evento === "figurina") {
      if (dati.figurina) {
        this.dati.figurina = dati.figurina;
        this.salva();
      }
      this.segnaScatto(dati.figurina ? "" : "senzafaccia");
    } else if (evento === "fuori") {
      this.esci();
    }
  }

  applica(stato) {
    if (this.stato && stato.v <= this.stato.v) return this.cambiato();
    this.stato = stato;
    this.fine = Date.now() + stato.restano;
    this.cambiato();
  }

  /* La partita non è più quella: si torna all'ingresso, con nome ed emoji già pronti. */
  esci() {
    this.dentro = false;
    this.stato = null;
    delete this.dati.partita;
    delete this.dati.risposta;
    this.salva();
    this.cambiato();
  }
}
