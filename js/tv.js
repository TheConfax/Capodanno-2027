/* La TV comanda: qui vivono stato, tempi, risposte e punti. */

import { domande } from "../domande.js";
import { ascolta, invia, idCasuale, esc, CANALE_TV, CANALE_TELEFONI, canaleTelefono } from "./rete.js";
import { assegna, posizioni, notizia } from "./punti.js";
import { FORME } from "./forme.js";
import { cielo, insegna, Festa } from "./luci.js";
import { figurina } from "./figurina.js";
import * as suoni from "./suoni.js";

/* podio: quanto ci mette a salire il primo in tv.css. Il tempo lì non scorre: serve ai telefoni per non anticiparlo. */
const DURATA = { normale: 15000, sequenza: 25000, voto: 20000, bonus: 20000, malus: 20000, sondaggio: 20000, numero: 25000, finale: 15000, rivela: 8000, torta: 5000, classifica: 6000, doppi: 4500, podio: 5200 };
/* Si risponde scegliendo un giocatore. */
const traFacce = tipo => ["voto", "bonus", "malus"].includes(tipo);
/* Nessuno indovina: restano fuori dalle notizie. */
const senzaGiusta = tipo => traFacce(tipo) || tipo === "sondaggio";
/* Un telefono bloccato smette di farsi sentire: resta tra i collegati per questo tempo. */
const ASSENTE_DOPO = 120000;
/* Prova alla cieca: niente soluzioni, punti e classifiche, né qui né sui telefoni. */
const cieca = new URLSearchParams(location.search).get("blind") === "1";
/* Il numero cambia a ogni nuovo giro di domande: una partita salvata con quelle vecchie non va ripresa. */
const MEMORIA = cieca ? "capodanno2027-tv-blind-2" : "capodanno2027-tv-2";
const NOMI_IN_GRIGLIA = 40;
/* Fino a questi giocatori i nomi stanno in riquadri con la faccia grande, e i telefoni ricevono le facce da votare.
   Oltre, si passa alle righe e alle emoji: le facce di tutti non starebbero nel peso massimo di un messaggio. */
const NOMI_IN_RIQUADRI = 18;
/* La classifica parte dall'ultimo, risale e si ferma su questi. */
const PRIMI = 5;
/* Millisecondi: fermo in fondo, salita per ogni riga e al massimo, fermo sui primi. */
const PARTENZA = 800, SALITA_RIGA = 700, SALITA = 3500, ARRIVO = 4000;
/* Alla rivelazione, chi ha dato la stessa risposta: oltre questi restano solo le facce, una sull'altra. */
const NOMI_PER_RISPOSTA = 4;
/* Nello stesso ordine dei pulsanti in index.html. */
const REAZIONI = ["❤️", "😂", "💩"];
/* Fuori dallo stato, che si salva ogni secondo. Restano anche per la partita dopo. */
const MEMORIA_FIGURINE = "capodanno2027-figurine";
/* { id del telefono: { cappello, corona, faccia } } */
const figurine = JSON.parse(localStorage.getItem(MEMORIA_FIGURINE)) || {};

const $ = s => document.querySelector(s);
const scena = $("#scena");
/* Sul podio i fuochi vanno avanti a lungo: lì restano muti. */
const festa = new class extends Festa {
  scoppia() {
    super.scoppia();
    if (S.fase === "rivela") suoni.botto();
  }
}($("#festa"));
const io = idCasuale();
const linkTelefoni = new URL(".", location.href).href;

let S;
let attiva = false, occupata = false;
let ultimo = performance.now();

/* ---------- Stato ---------- */

const nuovoStato = () => ({
  partita: idCasuale(), v: 0, fase: "attesa", q: -1, restano: 0, pausa: false,
  giocatori: [], prossimo: 1, risposte: {}, opzioni: [], esito: null, prima: {}, storia: [], notizie: [],
});
const salva = () => localStorage.setItem(MEMORIA, JSON.stringify(S));
const domanda = () => domande[S.q];
const aTempo = () => ["domanda", "rivela", "torta", "classifica", "doppi"].includes(S.fase);
const collegati = () => S.giocatori.filter(g => Date.now() - g.visto < ASSENTE_DOPO);
const perNome = lista => [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "it"));
const giocatore = n => S.giocatori.find(g => g.n === n);

function scorri() {
  const ora = performance.now();
  if (aTempo() && !S.pausa) S.restano = Math.max(0, S.restano - (ora - ultimo));
  ultimo = ora;
}

function vai(fase) {
  S.fase = fase;
  S.pausa = false;
  S.restano = fase === "domanda" ? DURATA[domanda().tipo]
    : fase === "classifica" && salita() ? PARTENZA + salita() + ARRIVO
    : DURATA[fase] || 0;
  ultimo = performance.now();
  pubblica();
  disegna();
  if (fase === "domanda") suoni.domanda(domanda().tipo === "finale");
  else if (fase === "rivela") suoni.rivela();
  else if (fase === "classifica") suoni.classifica(Math.min(5, S.giocatori.length));
  else if (fase === "torta") suoni.classifica(domanda().risposte.length);
  else if (fase === "doppi") suoni.domanda(true);
  else if (fase === "podio") suoni.podio();
}

/* Quanto dura la salita della classifica: 0 se ci stanno tutti senza scorrere. */
const salita = () => Math.min(SALITA, SALITA_RIGA * Math.max(0, S.giocatori.length - PRIMI));

function avanti() {
  if (S.fase === "attesa") {
    if (collegati().length) prossimaDomanda();
  } else if (S.fase === "domanda") {
    chiudi();
  } else if (S.fase === "rivela") {
    const { tipo } = domanda();
    if (S.q === domande.length - 1) vai("podio");
    else if (tipo === "sondaggio" && Object.keys(S.risposte).length) vai("torta");
    /* Dalle finali in poi chi è in testa si scopre solo sul podio. */
    else if (cieca || tipo === "sondaggio" || tipo === "finale") prosegui();
    else vai("classifica");
  } else if (S.fase === "torta" || S.fase === "classifica") {
    prosegui();
  } else if (S.fase === "doppi") {
    prossimaDomanda();
  }
}

function prosegui() {
  if (domande[S.q + 1].tipo === "finale" && domanda().tipo !== "finale") vai("doppi");
  else prossimaDomanda();
}

function prossimaDomanda() {
  S.q++;
  S.risposte = {};
  S.esito = null;
  const { tipo, risposte } = domanda();
  S.opzioni = traFacce(tipo) ? perNome(collegati()).map(g => g.n) : tipo === "sequenza" ? mescola(risposte.length) : [];
  vai("domanda");
}

/* I numeri da 0 a quanti - 1 in ordine sparso, mai in quello di partenza: sarebbe già la soluzione. */
function mescola(quanti) {
  const m = Array.from({ length: quanti }, (_, i) => i);
  for (let i = quanti - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [m[i], m[j]] = [m[j], m[i]];
  }
  return m.every((x, i) => x === i) ? mescola(quanti) : m;
}

/* Come la mostra la TV: l'indice della risposta giusta oppure, nelle sequenze, gli indici nell'ordine giusto. */
function soluzione() {
  const { tipo, risposte, giusta } = domanda();
  return tipo === "sequenza" ? risposte.map((_, k) => S.opzioni.indexOf(k)) : giusta - 1;
}

function chiudi() {
  S.prima = S.q === 0 ? {} : posizioni(S.giocatori);
  S.esito = assegna(domanda(), DURATA[domanda().tipo], S.risposte, soluzione());
  if (cieca) S.esito.punti = {};
  for (const g of S.giocatori) g.punti = Math.max(0, g.punti + (S.esito.punti[g.n] || 0));
  const { tipo } = domanda();
  if (!senzaGiusta(tipo)) S.storia.push({ q: S.q, risposte: S.risposte, giuste: Object.keys(S.esito.punti).map(Number) });
  /* Una per domanda, anche se non c'è: così un tipo torna solo dopo due domande senza. Alla cieca direbbe chi ha indovinato. */
  const recenti = S.notizie.slice(-2).map(x => x && x.tipo);
  S.notizie.push(cieca || senzaGiusta(tipo) ? null : notizia(domande, S.storia, recenti));
  vai("rivela");
}

function pausa() {
  if (!aTempo()) return;
  scorri();
  S.pausa = !S.pausa;
  pubblica();
  mostraPausa();
  aggiornaAudio();
}

function nuovaPartita() {
  S = nuovoStato();
  vai("attesa");
}

/* ---------- Messaggi ai telefoni ---------- */

/* Quello che i telefoni possono sapere: la soluzione c'è solo dalla rivelazione in poi. */
function perTelefoni() {
  const p = {
    v: S.v, partita: S.partita, fase: S.fase, q: S.q, totale: domande.length,
    restano: Math.round(S.restano), pausa: S.pausa, cieca,
  };
  if (S.q >= 0) {
    p.tipo = domanda().tipo;
    p.durata = DURATA[p.tipo];
    p.segreti = p.tipo === "finale" && S.fase !== "podio";
    if (domanda().risposte) p.quante = domanda().risposte.length;
  }
  if (S.fase === "domanda" && traFacce(p.tipo)) {
    const conFacce = S.opzioni.length <= NOMI_IN_RIQUADRI, pos = posizioni(S.giocatori);
    p.opzioni = S.opzioni.map(n => { const g = giocatore(n); return [n, g.nome, g.emoji, conFacce && figurine[g.id]?.faccia, !cieca && pos[n]]; });
  }
  if (S.esito) {
    const pos = posizioni(S.giocatori);
    /* Nelle finali punti e posizione non partono nemmeno: solo se l'ha presa. */
    p.esiti = Object.fromEntries(S.giocatori.map(g => [g.n, p.segreti ? [S.esito.punti[g.n] ? 1 : 0] : [S.esito.punti[g.n] || 0, g.punti, pos[g.n]]]));
    if (!cieca && p.tipo !== "sondaggio") p.soluzione = traFacce(p.tipo) ? S.esito.primi : p.tipo === "numero" ? domanda().giusta : soluzione();
  }
  return p;
}

function pubblica() {
  S.v = Math.max(S.v + 1, Date.now());
  salva();
  inviaStato();
}

async function inviaStato() {
  const v = S.v;
  try {
    await invia([{ topic: CANALE_TELEFONI, event: "stato", payload: perTelefoni() }]);
  } catch {
    setTimeout(() => { if (attiva && S.v === v) inviaStato(); }, 1000);
  }
}

/* Le risposte ai singoli telefoni partono a gruppi: se si ricollegano in tanti basta un invio. */
const coda = new Map();
let partenza = 0;

function scriviA(id, evento, dati) {
  coda.set(id, { topic: canaleTelefono(id), event: evento, payload: dati });
  if (!partenza) partenza = setTimeout(() => {
    const messaggi = [...coda.values()];
    coda.clear();
    partenza = 0;
    invia(messaggi).catch(() => {});
  }, 150);
}

function aggiorna(g) {
  const risposta = S.fase === "domanda" && S.risposte[g.n] ? S.risposte[g.n].r : null;
  scriviA(g.id, "tu", { n: g.n, risposta, stato: perTelefoni() });
}

/* ---------- Messaggi dai telefoni ---------- */

const chiave = nome => nome.normalize("NFKC").trim().toLowerCase();

function ricevi(evento, dati) {
  if (evento === "tv-ciao" && attiva && dati.chi !== io) {
    invia([{ topic: CANALE_TV, event: "tv-occupata", payload: { a: dati.chi } }]);
  } else if (evento === "tv-occupata" && dati.a === io) {
    occupata = true;
  } else if (evento === "tv-prendo" && attiva && dati.chi !== io) {
    attiva = false;
    altroSchermo();
  }
  if (!attiva) return;

  scorri();
  if (evento === "regia") {
    if (dati.v !== S.v) return;
    if (dati.cosa === "avanti") avanti();
    else pausa();
    return;
  }

  const g = S.giocatori.find(g => g.id === dati.id);
  if (evento === "entra") {
    if (g) return segnaVisto(g), aggiorna(g);
    if (S.giocatori.some(a => chiave(a.nome) === chiave(dati.nome))) return scriviA(dati.id, "occupato", {});
    const nuovo = { id: dati.id, n: S.prossimo++, nome: dati.nome.trim(), emoji: dati.emoji, punti: 0, visto: 0 };
    S.giocatori.push(nuovo);
    segnaVisto(nuovo);
    aggiorna(nuovo);
    suoni.entra();
  } else if (evento === "vivo") {
    if (!g) return scriviA(dati.id, "fuori", {});
    segnaVisto(g);
    if (dati.risposta) registra(g, dati.risposta);
    if (dati.v !== S.v) aggiorna(g);
  } else if (evento === "foto" && g) {
    ritrai(g, dati.foto);
  } else if (evento === "reazione" && g && S.fase === "rivela" && REAZIONI[dati.r]) {
    lancia(REAZIONI[dati.r]);
  }
}

/* Sale dove non copre facce e conteggi, e sparisce: in mezzo alle righe di voto e numero, ai lati di bonus e malus,
   altrimenti lungo il bordo sinistro o tra la foto e le risposte. */
function lancia(reazione) {
  const p = document.createElement("p"), corsie = { voto: [46, 62], numero: [46, 62], bonus: [4, 168], malus: [4, 168] }[domanda().tipo] || [0, 74];
  p.className = "lancio";
  p.textContent = reazione;
  p.style.left = corsie[Math.floor(Math.random() * 2)] + Math.random() * 4 + "rem";
  $("#lanci").append(p);
  const gira = Math.random() * 40 - 20;
  p.animate([
    { transform: "translateY(0) rotate(0)", opacity: 1 },
    { opacity: 1, offset: .7 },
    { transform: `translateY(-100rem) rotate(${gira}deg)`, opacity: 0 },
  ], { duration: 2400, easing: "ease-out" }).onfinish = () => p.remove();
  suoni.risposta();
}

/* Le altre schermate mostrano la figurina nuova dalla fase dopo: ridisegnarle farebbe ripartire le animazioni. */
async function ritrai(g, foto) {
  const nuova = await figurina(foto);
  if (nuova) {
    figurine[g.id] = nuova;
    localStorage.setItem(MEMORIA_FIGURINE, JSON.stringify(figurine));
    mostraPresenti();
  }
  /* Fuori dalla coda, che per ogni telefono tiene solo l'ultimo messaggio. */
  invia([{ topic: canaleTelefono(g.id), event: "figurina", payload: { figurina: nuova && nuova.cappello } }]).catch(() => {});
}

function segnaVisto(g) {
  g.visto = Date.now();
  salva();
  mostraPresenti();
}

function registra(g, { q, r }) {
  if (S.fase !== "domanda" || q !== S.q || S.risposte[g.n] || !valida(r) || ["bonus", "malus"].includes(domanda().tipo) && r === g.n) return;
  S.risposte[g.n] = { r, ms: DURATA[domanda().tipo] - S.restano };
  salva();
  mostraPresenti();
  suoni.risposta();
  if (collegati().every(a => S.risposte[a.n])) chiudi();
}

function valida(r) {
  const { tipo, risposte } = domanda();
  if (traFacce(tipo)) return S.opzioni.includes(r);
  if (tipo === "sequenza") return Array.isArray(r) && r.length === risposte.length && risposte.every((_, i) => r.includes(i));
  return Number.isSafeInteger(r) && r >= 0 && (tipo === "numero" || r < risposte.length);
}

/* ---------- Schermate ---------- */

const volto = (g, copricapo) => figurine[g.id]
  ? `<img class="volto" src="${figurine[g.id][copricapo]}" alt="" decoding="sync">`
  : `<span class="emoji">${esc(g.emoji)}</span>`;
const chi = (g, copricapo = "cappello") => `${volto(g, copricapo)} <span class="nome">${esc(g.nome)}</span>`;
/* Senza useGrouping 2027 resta 2027: va bene per le risposte, che possono essere anni, non per i punti. */
const numero = n => n.toLocaleString("it-IT");
const inPunti = n => n.toLocaleString("it-IT", { useGrouping: true });
const quanti = (n, uno, tanti) => `${inPunti(n)} ${n === 1 ? uno : tanti}`;

function griglia(lista) {
  const visti = lista.length > NOMI_IN_GRIGLIA ? lista.slice(0, NOMI_IN_GRIGLIA - 1) : lista;
  const altri = lista.length - visti.length;
  return visti.map(g => `<li>${chi(g)}</li>`).join("") + (altri ? `<li>e altri ${altri}</li>` : "");
}

function qr() {
  const codice = qrcode(0, "M");
  codice.addData(linkTelefoni);
  codice.make();
  return `<div class="qr">${codice.createSvgTag({ cellSize: 4, margin: 8, scalable: true })}</div>`;
}
const linkBreve = linkTelefoni.replace(/^https?:\/\//, "").replace(/\/$/, "");

/* Rimpicciolisce il testo finché sta nel suo riquadro. Le misure sono in rem. */
function adatta(el, massimo, minimo) {
  for (let corpo = massimo; corpo >= minimo; corpo -= .2) {
    el.style.fontSize = corpo + "rem";
    if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) return;
  }
}

const secondi = ms => (ms / 1000).toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " secondi";

/* tipo: [titolo, dettaglio dopo il nome] */
const NOTIZIE = {
  fulmine: ["⚡ Fulmine", ms => `l'ha presa in ${secondi(ms)}`],
  grilletto: ["🔫 Grilletto facile", ms => `ha sbagliato in ${secondi(ms)}`],
  serie: ["🔥 Inarrestabile", n => `ne ha prese ${n} di fila`],};

function barra() {
  const x = S.notizie.at(-1);
  if (!x) return "";
  const [titolo, dettaglio] = NOTIZIE[x.tipo], g = giocatore(x.n);
  return `<div class="notizia">${volto(g, "cappello")}<p><b>${titolo}</b>${esc(g.nome)} ${dettaglio(x.valore)}</p></div>`;
}

const SCHERMATE = {
  attesa: () => `
    <section class="attesa">
      <div class="invito">${qr()}<p class="link">${esc(linkBreve)}</p><p>Inquadra il codice e gioca dal telefono</p></div>
      <div class="arrivi">
        <h1>Capodanno</h1>
        <canvas class="insegna"></canvas>
        <p class="quanti" id="quanti"></p>
        <ul class="nomi" id="nomi"></ul>      </div>
    </section>`,

  domanda: () => `
    <section class="domanda${domanda().foto ? " con-foto" : ""}">
      ${testata()}
      ${foto()}
      <h1 class="testo">${esc(domanda().testo)}</h1>
      <div class="fianco">
        <div class="tempo" id="tempo"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="resta" cx="50" cy="50" r="45" pathLength="1"/></svg><span id="secondi"></span></div>
        <p class="risposto" id="risposto"></p>
      </div>
      ${traFacce(domanda().tipo)
        ? `<ul class="nomi sotto" id="opzioni">${griglia(S.opzioni.map(giocatore))}</ul>`
        : domanda().tipo === "numero"
          ? '<p class="invito-numero sotto">Scrivi il numero sul telefono</p>'
          : risposte()}
    </section>`,

  rivela: () => {
    const { tipo } = domanda();
    if (tipo === "voto") return `
      <section class="rivela-voto">${testata()}<h1 class="testo breve">${esc(domanda().testo)}</h1>${votati()}</section>`;
    if (tipo === "bonus" || tipo === "malus") return `
      <section class="verdetto ${tipo}">${testata()}<h1>${tipo === "bonus" ? "Il regalo va a…" : "Il Gran Consiglio ha deciso"}</h1>${scelti()}</section>`;
    if (tipo === "numero" && !cieca) return `
      <section class="rivela-numero">${testata()}<h1 class="testo breve">${esc(domanda().testo)}</h1>
        <p class="esatto">${numero(domanda().giusta)}</p>${vicini()}</section>`;
    const giuste = Object.keys(S.esito.punti).length, date = Object.keys(S.risposte).length;
    return `
      <section class="domanda rivelata${domanda().foto ? " con-foto" : ""}">
        ${testata()}
        ${foto()}
        <h1 class="testo">${esc(domanda().testo)}</h1>
        <div class="fianco"><p class="giuste">${cieca || tipo === "sondaggio"
          ? `<b>${date}</b> ${date === 1 ? "risposta data" : "risposte date"}`
          : `<b>${giuste}</b> ${giuste === 1 ? "risposta giusta" : "risposte giuste"}`}</p>${barra()}</div>
        ${tipo === "numero" ? '<p class="invito-numero sotto">Soluzione nascosta</p>' : risposte()}
      </section>`;
  },

  torta: () => {
    const { testo, risposte } = domanda(), date = Object.keys(S.risposte).length;
    const parti = risposte.map((_, i) => (S.esito.conteggi[i] || 0) / date);
    const fino = i => parti.slice(0, i + 1).reduce((somma, x) => somma + x, 0);
    /* Con lo 0 ogni fetta comincia dove finisce quella prima. */
    return `
      <section class="torta">${testata()}<h1 class="testo breve">${esc(testo)}</h1>
        <div class="fette" style="background: conic-gradient(${parti.map((_, i) => `var(--c${i}) 0 ${fino(i)}turn`).join(", ")})"></div>
        <ol class="risposte">${risposte.map((r, i) => `
          <li class="c${i}">${FORME[i].svg}<span class="opzione">${esc(r)}</span><b class="conta">${Math.round(parti[i] * 100)}%</b></li>`).join("")}</ol>
      </section>`;
  },

  classifica: () => {
    const pos = posizioni(S.giocatori);
    const tutti = [...S.giocatori].sort((a, b) => b.punti - a.punti);
    return `
      <section class="classifica${salita() ? " scorre" : ""}" style="--sotto:${tutti.length - PRIMI}; --partenza:${PARTENZA}ms; --salita:${salita()}ms">
        <h1>Classifica</h1>
        <div class="finestra"><ol>${tutti.map((g, i) => `
          <li style="--i:${i}"><b class="posto">${pos[g.n]}</b><span class="chi">${chi(g)}</span>${mossa(S.prima[g.n], pos[g.n])}<b class="punti">${inPunti(g.punti)}</b></li>`).join("")}
        </ol></div>
        <aside>${qr()}<p>Si può ancora entrare</p></aside>
      </section>`;
  },

  doppi: () => `<section class="doppi"><h1>Punti doppi</h1><p>Ultime ${domande.length - S.q - 1} domande</p></section>`,

  podio: () => {
    if (cieca) return '<div class="avviso"><p>Prova finita</p><button type="button" class="inizia" data-fai="nuova">Nuova partita</button></div>';
    const pos = posizioni(S.giocatori);
    const gradino = p => {
      const chiSale = S.giocatori.filter(g => g.punti > 0 && pos[g.n] === p);
      if (!chiSale.length) return `<li class="vuoto"></li>`;
      const altri = chiSale.length - 3;
      return `
        <li class="g${p}"><div class="chi${chiSale.length > 1 ? " tanti" : ""}">${chiSale.slice(0, 3).map(g => `<p>${chi(g, p === 1 ? "corona" : "cappello")}</p>`).join("")}${altri > 0 ? `<p>e altri ${altri}</p>` : ""}</div>
        <div class="blocco"><b>${p}</b><span>${quanti(chiSale[0].punti, "punto", "punti")}</span></div></li>`;
    };
    return `
      <section class="podio">
        <canvas class="insegna"></canvas>
        <ol>${gradino(2)}${gradino(1)}${gradino(3)}</ol>
        <button type="button" class="piccolo" data-fai="nuova">Nuova partita</button>
      </section>`;
  },
};

const testata = () => `
  <header><span>Domanda ${S.q + 1} di ${domande.length}</span>${domanda().tipo === "finale" ? "<b>Punti doppi</b>" : ""}${cieca ? "<b>Prova</b>" : ""}</header>`;

function foto() {
  const { foto, svelata } = domanda();
  return foto ? `<img class="foto" src="foto/${S.fase === "rivela" && !cieca && svelata || foto}" alt="">` : "";
}

function risposte() {
  const { tipo, risposte, giusta } = domanda(), sequenza = tipo === "sequenza";
  const rivelata = S.fase === "rivela", svelate = rivelata && !cieca && tipo !== "sondaggio";
  const testi = sequenza ? S.opzioni.map(k => risposte[k]) : risposte;
  const ordine = sequenza && svelate ? soluzione() : testi.map((_, i) => i);
  return `<ol class="risposte sotto${{ 2: " due", 3: " tre" }[testi.length] || ""}">${ordine.map((i, posto) => {
    const esito = !svelate || sequenza ? "" : i === giusta - 1 ? " giusta" : " sbagliata";
    const conta = sequenza ? (svelate ? posto + 1 + "º" : "") : rivelata ? `${esito === " giusta" ? "✓ " : ""}${S.esito.conteggi[i] || 0}` : "";
    return `<li class="c${i}${esito}">${FORME[i].svg}<span class="opzione">${esc(testi[i])}</span>${conta ? `<b class="conta">${conta}</b>` : ""}${rivelata && !sequenza ? sceltaDa(i) : ""}</li>`;
  }).join("")}</ol>`;
}

function sceltaDa(i) {
  const loro = S.giocatori.filter(g => S.risposte[g.n] && S.risposte[g.n].r === i);
  return `<ul class="facce${loro.length > NOMI_PER_RISPOSTA ? " molte" : ""}">${loro.map(g => `<li>${chi(g)}</li>`).join("")}</ul>`;
}

function votati() {
  const { conteggi } = S.esito;
  const lista = Object.keys(conteggi).map(Number).sort((a, b) => conteggi[b] - conteggi[a]);
  if (!lista.length) return '<p class="nessuno">Nessun voto</p>';
  const massimo = conteggi[lista[0]], altri = lista.length - 6;
  return `<ol class="righe${S.esito.primi.length > 2 ? " molti" : ""}">${lista.slice(0, 6).map(n => `
    <li class="${conteggi[n] === massimo ? "primo" : ""}" style="--parte:${conteggi[n] / massimo}"><span class="chi">${chi(giocatore(n))}</span><b>${quanti(conteggi[n], "voto", "voti")}</b></li>`).join("")}</ol>
    ${altri > 0 ? `<p class="altri">${altri === 1 ? "e un altro votato" : `e altri ${altri} votati`}</p>` : ""}`;
}

function scelti() {
  const { primi, conteggi } = S.esito, altri = primi.length - 3;
  if (!primi.length) return '<p class="nessuno">Nessun voto</p>';
  return `
    <div class="chi${primi.length > 1 ? " tanti" : ""}">${primi.slice(0, 3).map(n => `<p>${chi(giocatore(n))}</p>`).join("")}${altri > 0 ? `<p>e altri ${altri}</p>` : ""}</div>
    ${cieca ? "" : `<p class="cambio">${domanda().tipo === "bonus" ? "+500" : "−1.000"} punti</p>`}
    <p class="dettaglio">${quanti(conteggi[primi[0]], "voto", "voti")}${primi.length > 1 ? " a testa" : ""} su ${Object.keys(S.risposte).length}</p>`;
}

function vicini() {
  const { primi, punti } = S.esito;
  if (!primi.length) return '<p class="nessuno">Nessuna risposta</p>';
  const premiati = primi.filter(([n]) => punti[n]), altri = premiati.length - 4;
  const molti = premiati.filter(([, posto]) => posto === 1).length > 2;
  return `<ol class="righe${molti ? " molti" : ""}">${premiati.slice(0, 4).map(([n, posto]) => `
    <li class="${posto === 1 ? "primo" : ""}" style="--parte:1"><span class="chi">${chi(giocatore(n))}</span><span>${numero(S.risposte[n].r)}</span><b>+${inPunti(punti[n])}</b></li>`).join("")}</ol>
    ${altri > 0 ? `<p class="altri">${altri === 1 ? "e un altro a punti" : `e altri ${altri} a punti`}</p>` : ""}`;
}

function mossa(prima, ora) {
  if (!prima || prima === ora) return '<span class="mossa"></span>';
  return prima > ora
    ? `<span class="mossa su">▲ ${prima - ora}</span>`
    : `<span class="mossa giu">▼ ${ora - prima}</span>`;
}

function disegna() {
  scena.innerHTML = SCHERMATE[S.fase]();
  festa.ferma();
  const luci = scena.querySelector(".insegna");
  if (luci) insegna(luci, "2027");
  const testo = scena.querySelector(".testo");
  if (testo) adatta(testo, testo.classList.contains("breve") ? 6 : 10, 3.6);
  for (const el of scena.querySelectorAll(".opzione")) adatta(el, 6.4, 2.8);
  if (S.fase === "rivela") festa.lancia({ secondi: 4, alSecondo: 2.2, coriandoli: 110 });
  if (S.fase === "podio") festa.lancia({ secondi: 3600, alSecondo: 1.6, coriandoli: 260 });
  mostraPresenti();
  mostraTempo();
  mostraPausa();
  aggiornaAudio();
}

function mostraPausa() {
  $("#pausa").hidden = !S.pausa;
  scena.classList.toggle("ferma", S.pausa);
}

function aggiornaAudio() {
  $("#audio").textContent = suoni.bloccato() ? "Clicca per accendere l'audio" : "Muto";
  $("#audio").hidden = !attiva || !suoni.bloccato() && !suoni.spento();
  suoni.suspense(attiva && S.fase === "domanda" && !S.pausa);
}

function disponi(lista, n) {
  lista.classList.toggle("riquadri", n <= NOMI_IN_RIQUADRI);
  lista.classList.toggle("fitti", n > 20);
}

/* Il grid-template che riempie la lista con n riquadri, scegliendo le colonne che danno le facce più grandi. */
function piuGrandi(lista, n) {
  const spazio = parseFloat(getComputedStyle(lista).columnGap);
  let migliore = { lato: 0 };
  for (let colonne = 1; colonne <= n; colonne++) {
    const righe = Math.ceil(n / colonne);
    const larga = (lista.clientWidth - spazio * (colonne - 1)) / colonne, alta = (lista.clientHeight - spazio * (righe - 1)) / righe;
    /* Quasi un quinto dell'altezza va al nome. */
    const lato = Math.min(larga, alta * .82);
    if (lato > migliore.lato) migliore = { lato, righe, colonne, larga: Math.min(larga, alta * 1.1) };
  }
  return `repeat(${migliore.righe}, minmax(0, 1fr)) / repeat(${migliore.colonne}, ${migliore.larga}px)`;
}

function mostraPresenti() {
  if (S.fase === "attesa") {
    const presenti = collegati(), n = presenti.length;
    $("#quanti").textContent = n ? quanti(n, "giocatore", "giocatori") : "Aspetto i giocatori";
    const html = griglia(presenti), nomi = $("#nomi");
    /* Il confronto con innerHTML fallirebbe sempre con un apostrofo nel nome, e le foto lampeggerebbero. */
    if (nomi.mostrati !== html) nomi.innerHTML = nomi.mostrati = html;
    disponi(nomi, n);
    nomi.style.gridTemplate = n && n <= NOMI_IN_RIQUADRI ? piuGrandi(nomi, n) : "";
  } else if (S.fase === "domanda") {
    $("#risposto").innerHTML = `<b>${Object.keys(S.risposte).length}</b> su ${collegati().length} hanno risposto`;
    if (traFacce(domanda().tipo)) disponi($("#opzioni"), S.opzioni.length);
  }
}

let secondoMostrato = null;
function mostraTempo() {
  if (S.fase !== "domanda") { secondoMostrato = null; return; }
  const secondi = Math.ceil(S.restano / 1000);
  $("#tempo .resta").style.strokeDashoffset = 1 - S.restano / DURATA[domanda().tipo];
  if (secondi === secondoMostrato && $("#secondi").textContent) return;
  if (secondi !== secondoMostrato && secondi <= 5) suoni.battito(secondi);
  secondoMostrato = secondi;
  $("#secondi").textContent = secondi;
  $("#tempo").classList.toggle("ultimi", secondi <= 5);
  if (secondi <= 5) $("#secondi").animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 350, easing: "ease-out" });
}

/* ---------- Comandi ---------- */

addEventListener("keydown", e => {
  if (!attiva || e.repeat) return;
  if (e.code === "Space") { e.preventDefault(); scorri(); avanti(); }
  else if (e.code === "KeyP") pausa();
  else if (e.code === "KeyM") { suoni.muto(); aggiornaAudio(); }
});

addEventListener("keydown", suoni.sblocca);
addEventListener("click", suoni.sblocca);
suoni.alCambio(aggiornaAudio);

/* Un pulsante col fuoco scatterebbe anche con la barra spaziatrice. */
addEventListener("mousedown", e => { if (e.target.closest("button")) e.preventDefault(); });

addEventListener("click", e => {
  const b = e.target.closest("[data-fai]");
  if (!b) return;
  if (b.dataset.fai === "prendi") prendi();
  else if (b.dataset.sicuro) { azzeraConferma(b); nuovaPartita(); }
  else {
    b.dataset.sicuro = "1";
    b.textContent = "Azzero tutto? Premi ancora";
    setTimeout(() => azzeraConferma(b), 4000);
  }
});

function azzeraConferma(b) {
  delete b.dataset.sicuro;
  b.textContent = "Nuova partita";
}

/* ---------- Avvio ---------- */

function altroSchermo() {
  festa.ferma();
  aggiornaAudio();
  $("#pausa").hidden = true;
  scena.innerHTML = '<div class="avviso"><p>Il gioco è aperto su un altro schermo.</p><button type="button" class="inizia" data-fai="prendi">Continua qui</button></div>';
}

async function prendi() {
  await invia([{ topic: CANALE_TV, event: "tv-prendo", payload: { chi: io } }]);
  avvia();
}

function avvia() {
  /* Una partita salvata da una versione precedente può non avere tutti i campi. */
  S = { ...nuovoStato(), ...JSON.parse(localStorage.getItem(MEMORIA)) };
  attiva = true;
  ultimo = performance.now();
  pubblica();
  disegna();
}

let salvato = 0;
setInterval(() => {
  if (!attiva) return;
  scorri();
  if (aTempo() && !S.pausa && S.restano === 0) return avanti();
  mostraTempo();
  if (performance.now() - salvato > 1000) {
    salvato = performance.now();
    salva();
    mostraPresenti();
  }
}, 100);

addEventListener("resize", () => {
  cielo($("#cielo"));
  if (attiva) disegna();
});

await Promise.all([document.fonts.load('800 100px "Bodoni Moda"'), document.fonts.load('800 40px "Figtree"')]);
cielo($("#cielo"));
/* Già scaricate quando arriva la loro domanda: il tempo parte subito. */
for (const { foto, svelata } of domande) for (const f of [foto, svelata]) if (f) new Image().src = "foto/" + f;

let presentata = false;
ascolta([CANALE_TV], {
  messaggio: ricevi,
  pronto: async () => {
    $("#rete").hidden = true;
    if (attiva) return inviaStato();
    if (presentata) return;
    presentata = true;
    await invia([{ topic: CANALE_TV, event: "tv-ciao", payload: { chi: io } }]);
    setTimeout(() => occupata ? altroSchermo() : avvia(), 1000);
  },
  caduta: () => { $("#rete").hidden = false; },
});
