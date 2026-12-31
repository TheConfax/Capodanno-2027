/* Schermate del telefono. */

import { Giocatore } from "./giocatore.js";
import { FORME } from "./forme.js";
import { esc } from "./rete.js";

const MEMORIA = "quiz2027-telefono";
const EMOJI = ["🥳", "😎", "🤩", "😈", "👻", "🤖", "👽", "🦄", "🐱", "🐶", "🦊", "🐼", "🐸", "🐵", "🐷", "🐙", "🦖", "🐝", "🍕", "🍾", "🎸", "🚀", "🔥", "⚡"];
const COLONNE = 3, ALTEZZA_NOME = 62, SPAZIO = 8;
/* Lato lungo della foto spedita: un messaggio può pesare al massimo 256 KB. */
const LATO_FOTO = 640;
/* Tra una reazione e l'altra, per non riempire la TV. */
const RIPOSO_REAZIONI = 1000;
const AVVISI = { "": "", invio: "Ritaglio la foto…", senzafaccia: "Non vedo la faccia, riprova", persa: "Foto non arrivata, riprova" };

const $ = s => document.querySelector(s);
const scena = $("#scena");
const inRegia = new URLSearchParams(location.search).get("regia") === "1";
/* Senza useGrouping 2027 resta 2027: va bene per le risposte, che possono essere anni, non per i punti. */
const numero = n => n.toLocaleString("it-IT");
const inPunti = n => n.toLocaleString("it-IT", { useGrouping: true });

const io = new Giocatore({
  leggi: () => JSON.parse(localStorage.getItem(MEMORIA)),
  scrivi: dati => localStorage.setItem(MEMORIA, JSON.stringify(dati)),
}, mostra);

let emoji = io.dati.emoji || EMOJI[Math.floor(Math.random() * EMOJI.length)];
let cifre = "", ordine = [], pagina = 0, mostrata = "";

/* ---------- Schermate ---------- */

const messaggio = (titolo, testo = "", classe = "") =>
  `<section class="messaggio ${classe}"><h1>${titolo}</h1>${testo ? `<p>${testo}</p>` : ""}</section>`;

const SCHERMATE = {
  entrata: () => `
    <form class="entrata" id="entrata" autocomplete="off">
      <h1>Quiz <b>2027</b></h1>
      <input id="nome" maxlength="14" placeholder="Il tuo nome" aria-label="Il tuo nome" value="${esc(io.dati.nome || "")}" enterkeyhint="done" autocapitalize="words" autocorrect="off" spellcheck="false">
      <p class="errore">${io.nomeOccupato ? "Questo nome è già preso, scegline un altro" : ""}</p>
      <div class="emoji">${EMOJI.map(e => `<button type="button" data-emoji="${e}" class="${e === emoji ? "scelta" : ""}">${e}</button>`).join("")}</div>
      <button class="invia" ${io.entrando ? "disabled" : ""}>${io.entrando ? "Entro…" : "Entra"}</button>
    </form>`,
  rientro: () => messaggio("Rientro…", "Aspetto la TV"),
  attesa: () => `
    <section class="messaggio"><h1>Sei dentro!</h1><p>Si comincia tra poco, guarda la TV</p>
      ${io.dati.figurina ? `<img class="figurina" src="${esc(io.dati.figurina)}" alt="">` : ""}
      <button type="button" class="invia" data-scatta ${io.scatto === "invio" ? "disabled" : ""}>${io.dati.figurina ? "Rifai la foto" : "Fatti una foto"}</button></section>`,
  pausa: () => messaggio("Pausa", "Si riparte tra poco"),
  normale: () => `
    <section class="risposte${io.stato.quante === 2 ? " due" : ""}">${FORME.slice(0, io.stato.quante).map((f, i) => `<button type="button" class="c${i}" data-risposta="${i}" aria-label="${f.nome}">${f.svg}</button>`).join("")}</section>`,
  sequenza: () => `
    <section class="sequenza"><h1>Toccale in ordine</h1>
      <div class="risposte">${FORME.map((f, i) => `<button type="button" class="c${i}" data-ordina="${i}" aria-label="${f.nome}">${f.svg}<b></b></button>`).join("")}</div>
      <button type="button" class="invia" data-ordina="ok">Invia</button></section>`,
  voto: () => `
    <section class="voto"><h1>Chi voti?</h1><div class="griglia"></div>
      <button type="button" class="altri" data-pagina></button></section>`,
  numero: () => `
    <section class="numero"><output></output>
      <div class="tasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => `<button type="button" data-tasto="${t}">${t}</button>`).join("")}
        <button type="button" data-tasto="via" aria-label="Cancella">⌫</button><button type="button" data-tasto="0">0</button><button type="button" class="invia" data-tasto="ok">Invia</button></div></section>`,
  inviata: () => messaggio("Risposta inviata", inviata(), "inviata"),
  scaduto: () => messaggio("Tempo scaduto", "Guarda la TV"),
  esito,
  premi: () => messaggio("Premi speciali", "Guarda la TV"),
  podio: () => {
    if (io.stato.cieca) return messaggio("Prova finita", "Guarda la TV");
    const [, punti, posto] = mio();
    return `<section class="messaggio finale"><p>La tua posizione finale</p><b class="posto">${posto}</b><p>con ${inPunti(punti)} ${punti === 1 ? "punto" : "punti"}</p></section>`;
  },
};

/* Chi entra dopo la chiusura della domanda può non essere ancora nell'elenco degli esiti. */
const mio = () => io.stato.esiti[io.n] || [0, 0, Object.keys(io.stato.esiti).length + 1];

const volto = (emoji, faccia) => faccia ? `<img src="${esc(faccia)}" alt="">` : `<span>${esc(emoji)}</span>`;

function inviata() {
  const r = io.risposta;
  if (io.stato.tipo === "numero") return `<b>${numero(r)}</b>`;
  if (io.stato.tipo === "voto") {
    const [, nome, emoji, faccia] = io.stato.opzioni.find(o => o[0] === r);
    return `<b>${volto(emoji, faccia)} ${esc(nome)}</b>`;
  }
  if (io.stato.tipo === "sequenza") return gettoni(r);
  return `<span class="gettone c${r}">${FORME[r].svg}</span>`;
}

const gettoni = indici => [indici].flat().map(i => `<span class="gettone piccolo c${i}">${FORME[i].svg}</span>`).join("");

function esito() {
  const { tipo, soluzione, cieca } = io.stato, [presi, punti, posto] = mio(), risposta = io.risposta;
  if (cieca) return messaggio(risposta === null ? "Tempo scaduto" : "Risposta registrata", "È una prova: niente soluzioni né punti");
  let titolo, sotto = "";
  if (tipo === "voto") {
    const scelto = soluzione.includes(io.n);
    titolo = scelto ? "Hanno scelto te!" : presi ? "Come la maggioranza!" : risposta === null ? "Non hai votato" : "Niente punti";
  } else if (tipo === "numero") {
    titolo = presi ? "Tra i più vicini!" : risposta === null ? "Tempo scaduto" : "Troppo lontano";
    sotto = `Era ${numero(soluzione)}`;
  } else {
    titolo = presi ? "Giusta!" : risposta === null ? "Tempo scaduto" : "Sbagliata";
    if (!presi) sotto = `Era ${gettoni(soluzione)}`;
  }
  return `
    <section class="messaggio esito ${presi ? "bene" : "male"}">
      <h1>${titolo}</h1><p class="presi">+${inPunti(presi)}</p>${sotto ? `<p>${sotto}</p>` : ""}
      <dl><div><dt>Punti</dt><dd>${inPunti(punti)}</dd></div><div><dt>Posizione</dt><dd>${posto}</dd></div></dl>
    </section>`;
}

function quale() {
  if (!io.dentro) return io.rientrando ? "rientro" : "entrata";
  const { fase, tipo, pausa } = io.stato;
  if (["attesa", "premi", "podio"].includes(fase)) return fase;
  if (fase !== "domanda") return "esito";
  if (io.risposta !== null) return "inviata";
  if (pausa) return "pausa";
  if (!io.restano) return "scaduto";
  return tipo === "finale" ? "normale" : tipo;
}

/* Ridisegna solo quando cambia qualcosa, così non si perde quello che si sta scrivendo o sfogliando. */
function mostra() {
  const nome = quale(), { stato } = io;
  const firma = [nome, stato && stato.q, io.entrando, io.nomeOccupato, nome === "attesa" ? io.scatto + io.dati.figurina : "", nome === "esito" || nome === "podio" ? mio() : ""].join("|");
  $("#rete").hidden = io.inRete || nome === "entrata" && !io.entrando;
  $("#testa").hidden = !io.dentro;
  if (io.dentro) {
    const { figurina } = io.dati;
    $("#chi").innerHTML = `${figurina ? `<img src="${esc(figurina)}" alt="" decoding="sync">` : esc(io.dati.emoji)} ${AVVISI[io.scatto] || esc(io.dati.nome)}`;
    $("#punti").hidden = stato.cieca;
    $("#punti").textContent = stato.esiti ? inPunti(mio()[1]) : $("#punti").textContent || "0";
    $("#regia").hidden = !inRegia;
    $("[data-regia=pausa]").innerHTML = stato.pausa
      ? '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>';
  }
  /* In classifica restano al loro posto ma invisibili: toglierle sposterebbe l'esito. */
  $("#reazioni").hidden = nome !== "esito";
  $("#reazioni").style.visibility = nome === "esito" && stato.fase !== "rivela" ? "hidden" : "";
  mostraTempo();
  if (firma === mostrata) return;
  if (nome === "entrata" && $("#nome")) io.dati.nome = $("#nome").value;
  mostrata = firma;
  scena.innerHTML = SCHERMATE[nome]();
  if (nome === "voto") { pagina = 0; nomi(); }
  if (nome === "numero") { cifre = ""; mostraCifre(); }
  if (nome === "sequenza") { ordine = []; mostraOrdine(); }
}

function mostraTempo() {
  const conta = io.dentro && io.stato.fase === "domanda";
  $("#tempo").hidden = !conta;
  if (conta) $("#tempo i").style.transform = `scaleX(${io.restano / io.stato.durata})`;
}

/* ---------- Voto ---------- */

function nomi() {
  const griglia = $(".griglia"), { opzioni } = io.stato;
  const righe = Math.max(1, Math.floor((griglia.clientHeight + SPAZIO) / (ALTEZZA_NOME + SPAZIO)));
  const perPagina = righe * COLONNE, pagine = Math.ceil(opzioni.length / perPagina);
  pagina %= pagine;
  griglia.innerHTML = opzioni.slice(pagina * perPagina, (pagina + 1) * perPagina).map(([n, nome, emoji, faccia]) =>
    `<button type="button" data-risposta="${n}" class="${nome.length > 9 ? "lungo" : ""}">${volto(emoji, faccia)}<b>${esc(nome)}</b></button>`).join("");
  const altri = $(".altri");
  altri.style.visibility = pagine > 1 ? "visible" : "hidden";
  altri.innerHTML = `Altri nomi <span>${pagina + 1} di ${pagine}</span> ➜`;
}

/* ---------- Numero ---------- */

function mostraCifre() {
  $("output").textContent = cifre ? numero(Number(cifre)) : "Scrivi il numero";
  $("output").classList.toggle("vuoto", !cifre);
  $("[data-tasto=ok]").disabled = !cifre;
}

function tasto(t) {
  if (t === "ok") return io.rispondi(Number(cifre));
  if (t === "via") cifre = cifre.slice(0, -1);
  else if (cifre.length < 9) cifre = cifre === "0" ? t : cifre + t;
  mostraCifre();
}

/* ---------- Sequenza ---------- */

function mostraOrdine() {
  for (const b of document.querySelectorAll(".risposte [data-ordina]")) {
    b.querySelector("b").textContent = ordine.indexOf(Number(b.dataset.ordina)) + 1 || "";
  }
  $("[data-ordina=ok]").disabled = ordine.length < FORME.length;
}

/* Un secondo tocco sulla stessa forma la toglie. */
function ordina(t) {
  if (t === "ok") return io.rispondi(ordine);
  const i = Number(t);
  ordine = ordine.includes(i) ? ordine.filter(x => x !== i) : [...ordine, i];
  mostraOrdine();
}

/* ---------- Foto ---------- */

$("#foto").addEventListener("change", async e => {
  const [file] = e.target.files;
  if (!file) return;
  const img = new Image();
  img.src = URL.createObjectURL(file);
  await img.decode();
  const scala = Math.min(1, LATO_FOTO / Math.max(img.naturalWidth, img.naturalHeight));
  const tela = document.createElement("canvas");
  tela.width = img.naturalWidth * scala;
  tela.height = img.naturalHeight * scala;
  tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
  URL.revokeObjectURL(img.src);
  /* Senza svuotarlo, riscegliere lo stesso file non farebbe scattare change. */
  e.target.value = "";
  io.mandaFoto(tela.toDataURL("image/jpeg", .8));
});

/* ---------- Reazioni ---------- */

function reagisci(r) {
  io.reagisci(r);
  const pulsanti = document.querySelectorAll("[data-reazione]");
  for (const b of pulsanti) b.disabled = true;
  setTimeout(() => { for (const b of pulsanti) b.disabled = false; }, RIPOSO_REAZIONI);
}

/* ---------- Tocchi ---------- */

addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.emoji) {
    emoji = d.emoji;
    for (const x of document.querySelectorAll("[data-emoji]")) x.classList.toggle("scelta", x === b);
  } else if (d.risposta) io.rispondi(Number(d.risposta));
  else if (d.ordina) ordina(d.ordina);
  else if (d.tasto) tasto(d.tasto);
  else if (d.pagina !== undefined) { pagina++; nomi(); }
  else if (d.reazione) reagisci(Number(d.reazione));
  else if (d.regia) io.regia(d.regia);
  else if (d.scatta !== undefined && io.scatto !== "invio") $("#foto").click();
});

addEventListener("submit", e => {
  e.preventDefault();
  const nome = $("#nome").value.trim().replace(/\s+/g, " ");
  if (!nome) return $("#nome").focus();
  $("#nome").value = nome;
  $("#nome").blur();
  io.entra(nome, emoji);
});

/* Niente zoom con due dita né rimbalzo su iPhone, che ignora user-scalable. */
addEventListener("gesturestart", e => e.preventDefault());
addEventListener("touchmove", e => { if (e.target.id !== "nome") e.preventDefault(); }, { passive: false });

addEventListener("resize", () => { if ($(".griglia")) nomi(); });

/* Dopo il blocco dello schermo o un buco di rete il vecchio collegamento può essere morto senza dirlo. */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") io.collega(); });
addEventListener("online", () => io.collega());

setInterval(() => {
  mostraTempo();
  if (io.dentro && io.stato.fase === "domanda" && !io.restano) mostra();
}, 200);

mostra();
