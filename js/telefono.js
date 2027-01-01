/* Schermate del telefono. */

import { Giocatore } from "./giocatore.js";
import { FORME } from "./forme.js";
import { esc } from "./rete.js";

const MEMORIA = "capodanno2027-telefono";
const EMOJI = ["🥳", "😎", "🤩", "😈", "👻", "🤖", "👽", "🦄", "🐱", "🐶", "🦊", "🐼", "🐸", "🐵", "🐷", "🐙", "🦖", "🐝", "🍕", "🍾", "🎸", "🚀", "🔥", "⚡"];
/* Nel voto le caselle riempiono lo schermo, alte almeno ALTEZZA_NOME. Fino a IN_DUE_COLONNE nomi le colonne sono due. */
const ALTEZZA_NOME = 62, SPAZIO = 8, IN_DUE_COLONNE = 8;
/* Lato lungo della foto spedita: un messaggio può pesare al massimo 256 KB. */
const LATO_FOTO = 640;
/* Tra una reazione e l'altra, per non riempire la TV. */
const RIPOSO_REAZIONI = 333;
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

/* Al posto della faccia finché la TV non ha ritagliato la foto, o se non ci trova una faccia. */
const emoji = io.dati.emoji || EMOJI[Math.floor(Math.random() * EMOJI.length)];
/* La foto scattata prima di entrare: la TV la accetta solo da chi è già in gioco. */
let fotoPronta = "";
let cifre = "", ordine = [], pagina = 0, mostrata = "";

/* ---------- Schermate ---------- */

const messaggio = (titolo, testo = "", classe = "") =>
  `<section class="messaggio ${classe}"><h1>${titolo}</h1>${testo ? `<p>${testo}</p>` : ""}</section>`;

const SCHERMATE = {
  entrata: () => `
    <form class="entrata" id="entrata" autocomplete="off">
      <h1>Capodanno <b>2027</b></h1>
      <input id="nome" maxlength="14" placeholder="Il tuo nome" aria-label="Il tuo nome" value="${esc(io.dati.nome || "")}" enterkeyhint="done" autocapitalize="words" autocorrect="off" spellcheck="false">
      <p class="errore">${io.nomeOccupato ? "Questo nome è già preso, scegline un altro" : ""}</p>
      <button type="button" class="scatta" data-scatta>${fotoPronta || io.dati.figurina
        ? `<img src="${esc(fotoPronta || io.dati.figurina)}" alt=""><b>Rifai la foto</b>`
        : `<svg viewBox="0 0 24 24"><path d="M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z"/></svg><b>Fatti una foto</b>`}</button>
      <button class="invia" ${io.entrando || !fotoPronta && !io.dati.figurina ? "disabled" : ""}>${io.entrando ? "Entro…" : "Entra"}</button>
    </form>`,
  rientro: () => messaggio("Rientro…", "Aspetto la TV"),
  attesa: () => `
    <section class="messaggio"><h1>Sei dentro!</h1><p>Si comincia tra poco, guarda la TV</p>
      ${io.dati.figurina ? `<img class="figurina" src="${esc(io.dati.figurina)}" alt="">` : ""}
      <button type="button" class="invia" data-scatta ${io.scatto === "invio" ? "disabled" : ""}>${io.dati.figurina ? "Rifai la foto" : "Fatti una foto"}</button>
      ${inRegia ? '<button type="button" class="invia via" data-regia="avanti">Inizia il gioco</button>' : ""}</section>`,
  pausa: () => messaggio("Pausa", "Si riparte tra poco"),
  normale: () => `
    <section class="risposte${{ 2: " due", 3: " tre" }[io.stato.quante] || ""}">${FORME.slice(0, io.stato.quante).map((f, i) => `<button type="button" class="c${i}" data-risposta="${i}" aria-label="${f.nome}">${f.svg}</button>`).join("")}</section>`,
  sequenza: () => `
    <section class="sequenza"><h1>Toccale in ordine</h1>
      <div class="risposte">${FORME.map((f, i) => `<button type="button" class="c${i}" data-ordina="${i}" aria-label="${f.nome}">${f.svg}<b></b></button>`).join("")}</div>
      <button type="button" class="invia" data-ordina="ok">Invia</button></section>`,
  voto: () => `
    <section class="voto"><h1>${{ bonus: "A chi regali 500 punti?", malus: "A chi togli 1.000 punti?" }[io.stato.tipo] || "Chi voti?"}</h1><div class="griglia"></div>
      <button type="button" class="altri" data-pagina></button></section>`,
  numero: () => `
    <section class="numero"><output></output>
      <div class="tasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => `<button type="button" data-tasto="${t}">${t}</button>`).join("")}
        <button type="button" data-tasto="via" aria-label="Cancella">⌫</button><button type="button" data-tasto="0">0</button><button type="button" class="invia" data-tasto="ok">Invia</button></div></section>`,
  inviata: () => messaggio("Risposta inviata", inviata(), "inviata"),
  scaduto: () => messaggio("Tempo scaduto", "Guarda la TV"),
  esito,
  doppi: () => messaggio("Punti doppi", "Da adesso vale tutto il doppio"),
  suspense: () => messaggio("E vince…", "Guarda la TV"),
  podio: () => {
    if (io.stato.cieca) return messaggio("Prova finita", "Guarda la TV");
    const [, punti, posto] = mio();
    return `<section class="messaggio finale"><p>La tua posizione finale</p><b class="posto">${posto}</b><p>con ${inPunti(punti)} ${punti === 1 ? "punto" : "punti"}</p></section>`;
  },
};

/* Si risponde scegliendo un giocatore. */
const traFacce = tipo => ["voto", "bonus", "malus"].includes(tipo);

/* Chi entra dopo la chiusura della domanda può non essere ancora nell'elenco degli esiti. */
const mio = () => io.stato.esiti[io.n] || [0, 0, Object.keys(io.stato.esiti).length + 1];

const volto = (emoji, faccia) => faccia ? `<img src="${esc(faccia)}" alt="">` : `<span>${esc(emoji)}</span>`;

function inviata() {
  const r = io.risposta;
  if (io.stato.tipo === "numero") return `<b>${numero(r)}</b>`;
  if (traFacce(io.stato.tipo)) {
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
  if (tipo === "sondaggio") return messaggio(risposta === null ? "Tempo scaduto" : "Risposta registrata", "Era un sondaggio: niente punti");
  let titolo, sotto = "";
  if (tipo === "bonus") {
    titolo = presi ? "Hanno scelto te!" : "Stavolta niente regalo";
  } else if (tipo === "malus") {
    titolo = presi ? "Il Gran Consiglio ha scelto te!" : "Te la sei cavata";
  } else if (tipo === "voto") {
    const scelto = soluzione.includes(io.n);
    titolo = scelto ? "Hanno scelto te!" : presi ? "Come la maggioranza!" : risposta === null ? "Non hai votato" : "Niente punti";
  } else if (tipo === "numero") {
    titolo = presi ? "Tra i più vicini!" : risposta === null ? "Tempo scaduto" : "Troppo lontano";
    sotto = `Era ${numero(soluzione)}`;
  } else {
    titolo = presi ? "Giusta!" : risposta === null ? "Tempo scaduto" : "Sbagliata";
    if (!presi) sotto = `Era ${gettoni(soluzione)}`;
  }
  if (io.stato.segreti) return messaggio(titolo, sotto || "I punti si scoprono sul podio");
  return `
    <section class="messaggio esito ${presi > 0 ? "bene" : "male"}">
      <h1>${titolo}</h1>${["bonus", "malus"].includes(tipo) && !presi ? "" : `<p class="presi">${presi < 0 ? "−" : "+"}${inPunti(Math.abs(presi))}</p>`}${sotto ? `<p>${sotto}</p>` : ""}
      <dl><div><dt>Punti</dt><dd>${inPunti(punti)}</dd></div><div><dt>Posizione</dt><dd>${posto}</dd></div></dl>
    </section>`;
}

function quale() {
  if (!io.dentro) return io.rientrando ? "rientro" : "entrata";
  const { fase, tipo, pausa } = io.stato;
  if (fase === "podio" && io.restano && !io.stato.cieca) return "suspense";
  if (["attesa", "doppi", "podio"].includes(fase)) return fase;
  if (fase !== "domanda") return "esito";
  if (io.risposta !== null) return "inviata";
  if (pausa) return "pausa";
  if (!io.restano) return "scaduto";
  return { finale: "normale", sondaggio: "normale", bonus: "voto", malus: "voto" }[tipo] || tipo;
}

/* Ridisegna solo quando cambia qualcosa, così non si perde quello che si sta scrivendo o sfogliando. */
function mostra() {
  if (io.dentro && fotoPronta) {
    const foto = fotoPronta;
    fotoPronta = "";
    /* Richiama mostra(). */
    return io.mandaFoto(foto);
  }
  const nome = quale(), { stato } = io;
  const firma = [nome, stato && stato.q, io.entrando, io.nomeOccupato, fotoPronta,nome === "attesa" ? io.scatto + io.dati.figurina : "", nome === "esito" || nome === "podio" ? mio() : ""].join("|");
  $("#rete").hidden = io.inRete || nome === "entrata" && !io.entrando;
  $("#testa").hidden = !io.dentro;
  if (io.dentro) {
    const { figurina } = io.dati;
    $("#chi").innerHTML = `${figurina ? `<img src="${esc(figurina)}" alt="" decoding="sync">` : esc(io.dati.emoji)} ${AVVISI[io.scatto] || esc(io.dati.nome)}`;
    $("#punti").hidden = stato.cieca;
    $("#punti").textContent = stato.segreti || nome === "suspense" ? "????" : stato.esiti ? inPunti(mio()[1]) : $("#punti").textContent || "0";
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
  const griglia = $(".griglia"), altri = $(".altri"), { tipo } = io.stato;
  /* In bonus e malus nessuno può votare sé stesso. */
  const opzioni = io.stato.opzioni.filter(([n]) => tipo === "voto" || n !== io.n);
  const colonne = opzioni.length > IN_DUE_COLONNE ? 3 : 2, servono = Math.ceil(opzioni.length / colonne);
  const entrano = () => Math.max(1, Math.floor((griglia.clientHeight + SPAZIO) / (ALTEZZA_NOME + SPAZIO)));
  /* Il pulsante per le altre pagine toglie posto alla griglia: si misura prima senza e, se serve, di nuovo con. */
  altri.hidden = true;
  altri.hidden = servono <= entrano();
  const righe = Math.min(servono, entrano()), perPagina = righe * colonne, pagine = Math.ceil(opzioni.length / perPagina);
  pagina %= pagine;
  griglia.style.gridTemplate = `repeat(${righe}, minmax(0, 1fr)) / repeat(${colonne}, minmax(0, 1fr))`;
  griglia.innerHTML = opzioni.slice(pagina * perPagina, (pagina + 1) * perPagina).map(([n, nome, emoji, faccia, posto]) =>
    `<button type="button" data-risposta="${n}" class="${nome.length > 9 ? "lungo" : ""}">${volto(emoji, faccia)}<b>${esc(nome)}</b>${posto ? `<i class="${posto === 1 ? "primo" : ""}">${posto}º</i>` : ""}</button>`).join("");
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
  fotoPronta = tela.toDataURL("image/jpeg", .8);
  mostra();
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
  if (d.risposta) io.rispondi(Number(d.risposta));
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

/* Niente zoom con due dita o con due tocchi, né rimbalzo su iPhone, che ignora user-scalable.
   Se la pagina risulta comunque ingrandita i gesti tornano liberi, altrimenti non si potrebbe rimpicciolire. */
const ingrandita = () => visualViewport.scale > 1.01;
const DOPPIO_TOCCO = 400;
let ultimoTocco = 0;
visualViewport.addEventListener("resize", () => document.documentElement.classList.toggle("ingrandita", ingrandita()));
for (const gesto of ["gesturestart", "gesturechange", "dblclick"]) addEventListener(gesto, e => { if (!ingrandita()) e.preventDefault(); }, { passive: false });
addEventListener("touchmove", e => { if (!ingrandita() && (e.target.id !== "nome" || e.touches.length > 1)) e.preventDefault(); }, { passive: false });
/* Fermare il secondo tocco ferma anche il suo clic: sui pulsanti lo si rifà a mano, così si può battere veloce. */
addEventListener("touchend", e => {
  const ravvicinato = e.timeStamp - ultimoTocco < DOPPIO_TOCCO;
  ultimoTocco = e.timeStamp;
  if (!ravvicinato || ingrandita() || !e.cancelable || e.target.id === "nome") return;
  e.preventDefault();
  const { clientX, clientY } = e.changedTouches[0];
  const b = e.target.closest("button"), sotto = document.elementFromPoint(clientX, clientY);
  if (b && b.contains(sotto)) b.click();
}, { passive: false });

/* Lo schermo resta acceso finché la pagina è in vista. Safari lo concede solo dopo un tocco, e il blocco
   si perde ogni volta che si cambia app: per questo si richiede a ogni tocco e a ogni ritorno. */
let acceso = null;
async function tieniAcceso() {
  if (document.visibilityState !== "visible" || acceso && !acceso.released) return;
  try { acceso = await navigator.wakeLock.request("screen"); } catch { /* Non c'è, o lo nega il risparmio energetico. */ }
}
addEventListener("click", tieniAcceso);
document.addEventListener("visibilitychange", tieniAcceso);
tieniAcceso();

addEventListener("resize", () => { if ($(".griglia")) nomi(); });

/* Dopo il blocco dello schermo o un buco di rete il vecchio collegamento può essere morto senza dirlo. */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") io.collega(); });
addEventListener("online", () => io.collega());

setInterval(() => {
  mostraTempo();
  if (io.dentro && ["domanda", "podio"].includes(io.stato.fase) && !io.restano) mostra();
}, 200);

mostra();
