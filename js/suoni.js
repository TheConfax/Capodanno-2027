/* Suoni della TV, tutti generati al momento. Tempi in secondi, altezze in numeri MIDI, forza da 0 a 1. */

const ctx = new AudioContext();
const uscita = new GainNode(ctx);
const limite = new DynamicsCompressorNode(ctx, { threshold: -10, knee: 6, ratio: 12, attack: .003, release: .2 });
const banco = new GainNode(ctx, { gain: .8 });
banco.connect(limite).connect(uscita).connect(ctx.destination);

const caso = (da, a) => da + Math.random() * (a - da);
const uno = lista => lista[Math.floor(Math.random() * lista.length)];
const hertz = n => 440 * 2 ** ((n - 69) / 12);
/* Le note della scala stanno bene insieme e col sottofondo, anche se arrivano in tanti. */
const SCALA = [72, 74, 76, 79, 81, 84];

function fruscio(durata, canali, forma) {
  const dati = new AudioBuffer({ length: Math.round(durata * ctx.sampleRate), numberOfChannels: canali, sampleRate: ctx.sampleRate });
  for (let i = 0; i < canali; i++) {
    const onda = dati.getChannelData(i);
    for (let j = 0; j < onda.length; j++) onda[j] = caso(-1, 1) * forma(j / onda.length);
  }
  return dati;
}

const RUMORE = fruscio(2, 1, () => 1);
const sala = new ConvolverNode(ctx, { buffer: fruscio(1.8, 2, x => (1 - x) ** 4) });
banco.connect(sala).connect(new GainNode(ctx, { gain: .3 })).connect(limite);

/* ---------- Strumenti ---------- */

/* Nota pizzicata. verso: altezza a cui scivola mentre si spegne. */
function nota(dove, { n, verso = n, quando, dura, forza, onda = "triangle" }) {
  const c = dove.context, o = new OscillatorNode(c, { type: onda }), g = new GainNode(c, { gain: 0 });
  o.frequency.setValueAtTime(hertz(n), quando);
  o.frequency.exponentialRampToValueAtTime(hertz(verso), quando + dura);
  g.gain.setValueAtTime(0, quando);
  g.gain.linearRampToValueAtTime(forza, quando + .005);
  g.gain.exponentialRampToValueAtTime(.0001, quando + dura);
  o.connect(g).connect(dove);
  o.start(quando);
  o.stop(quando + dura);
}

/* I multipli non interi danno il timbro della campana, e gli acuti si spengono prima. */
function campana(dove, { n, quando, dura, forza }) {
  for (const [rapporto, parte, resta] of [[1, 1, 1], [2, .5, .7], [3, .22, .5], [4.2, .12, .3], [5.4, .06, .2]]) {
    nota(dove, { n: n + 12 * Math.log2(rapporto), quando, dura: dura * resta, forza: forza * parte, onda: "sine" });
  }
}

/* Nota tenuta e scura: due onde appena scordate dietro un filtro. */
function tappeto(dove, { n, quando, dura, forza }) {
  const c = dove.context, g = new GainNode(c, { gain: 0 }), filtro = new BiquadFilterNode(c, { type: "lowpass" });
  filtro.frequency.setValueAtTime(400, quando);
  filtro.frequency.exponentialRampToValueAtTime(700, quando + .07);
  filtro.frequency.exponentialRampToValueAtTime(350, quando + dura);
  g.gain.setValueAtTime(0, quando);
  g.gain.linearRampToValueAtTime(forza, quando + .03);
  g.gain.linearRampToValueAtTime(forza * .7, quando + dura * .7);
  g.gain.linearRampToValueAtTime(0, quando + dura);
  filtro.connect(g).connect(dove);
  for (const detune of [-7, 7]) {
    const o = new OscillatorNode(c, { type: "sawtooth", frequency: hertz(n), detune });
    o.connect(filtro);
    o.start(quando);
    o.stop(quando + dura);
  }
}

/* Colpo di rumore filtrato. da e verso: frequenza del filtro in hertz, all'inizio e alla fine. */
function colpo(dove, { tipo, da, verso = da, quando, dura, forza }) {
  const c = dove.context, g = new GainNode(c), filtro = new BiquadFilterNode(c, { type: tipo });
  const r = new AudioBufferSourceNode(c, { buffer: RUMORE, loop: true });
  filtro.frequency.setValueAtTime(da, quando);
  filtro.frequency.exponentialRampToValueAtTime(verso, quando + dura);
  g.gain.setValueAtTime(forza, quando);
  g.gain.exponentialRampToValueAtTime(.0001, quando + dura);
  r.connect(filtro).connect(g).connect(dove);
  r.start(quando, caso(0, 1.9));
  r.stop(quando + dura);
}

function timpano(dove, quando, forza, n = 45) {
  nota(dove, { n: n + 7, verso: n - 5, quando, dura: .7, forza, onda: "sine" });
  colpo(dove, { tipo: "lowpass", da: 700, verso: 90, quando, dura: .18, forza: forza * .6 });
}

/* Soffio che sale e si tronca di netto. */
function scia(dove, { quando, dura, forza }) {
  const c = dove.context, fine = quando + dura, g = new GainNode(c, { gain: 0 });
  const filtro = new BiquadFilterNode(c, { type: "bandpass", Q: 1.2 });
  const r = new AudioBufferSourceNode(c, { buffer: RUMORE, loop: true });
  filtro.frequency.setValueAtTime(250, quando);
  filtro.frequency.exponentialRampToValueAtTime(5000, fine);
  g.gain.setValueAtTime(.001, quando);
  g.gain.exponentialRampToValueAtTime(forza, fine);
  g.gain.linearRampToValueAtTime(0, fine + .05);
  r.connect(filtro).connect(g).connect(dove);
  r.start(quando);
  r.stop(fine + .05);
}

/* Botta profonda. Il triangolo e il rumore servono alle casse piccole, che i bassi non li rendono. */
function impatto(dove, quando, forza) {
  nota(dove, { n: 38, verso: 22, quando, dura: 1.8, forza, onda: "sine" });
  nota(dove, { n: 45, verso: 26, quando, dura: .5, forza: forza * .6 });
  colpo(dove, { tipo: "lowpass", da: 1800, verso: 60, quando, dura: .7, forza: forza * .7 });
}

/* Quaranta persone che battono le mani, ognuna col suo ritmo, il suo timbro e il suo posto in sala. */
function preparaApplauso() {
  const hz = ctx.sampleRate, durata = 6.5, colpoLungo = Math.round(hz * .025);
  const dati = new AudioBuffer({ length: Math.round(hz * durata), numberOfChannels: 2, sampleRate: hz });
  const canali = [dati.getChannelData(0), dati.getChannelData(1)];
  for (let persona = 0; persona < 40; persona++) {
    const passo = caso(.17, .27), posto = Math.random(), vicino = caso(.3, 1);
    const w = 2 * Math.PI * caso(900, 2400) / hz, r = .96, smette = caso(3.5, durata - .1);
    for (let s = caso(0, .7); s < smette; s += passo * caso(.85, 1.15)) {
      const inizio = Math.round(s * hz), forza = vicino * caso(.6, 1) * Math.min(1, (durata - s) / 2.5);
      let y1 = 0, y2 = 0;
      for (let j = 0; j < colpoLungo; j++) {
        const y = 2 * r * Math.cos(w) * y1 - r * r * y2 + caso(-1, 1) * Math.exp(-j / (hz * .004));
        y2 = y1;
        y1 = y;
        canali[0][inizio + j] += y * forza * (1 - posto);
        canali[1][inizio + j] += y * forza * posto;
      }
    }
  }
  const massimo = canali.reduce((m, canale) => canale.reduce((a, v) => Math.max(a, Math.abs(v)), m), 0);
  for (const canale of canali) for (let i = 0; i < canale.length; i++) canale[i] /= massimo;
  return dati;
}
const APPLAUSO = preparaApplauso();

/* ---------- Sottofondo ---------- */

const QUARTO = .6, GIRO = QUARTO * 16;
const ACCORDI = [
  { basso: 33, note: [57, 60, 64] },
  { basso: 29, note: [57, 60, 65] },
  { basso: 38, note: [57, 62, 65] },
  { basso: 28, note: [56, 59, 64] },
];

/* Due giri di fila: si ripete il secondo, che contiene già le code del primo, e la giunta non si sente. */
async function preparaGiri() {
  const c = new OfflineAudioContext(2, Math.round(GIRO * 2 * ctx.sampleRate), ctx.sampleRate), dove = c.destination;
  for (let battuta = 0; battuta < 8; battuta++) {
    const { basso, note } = ACCORDI[battuta % 4], inizio = battuta * QUARTO * 4;
    for (const n of note) tappeto(dove, { n, quando: inizio, dura: QUARTO * 4, forza: .025 });
    for (let i = 0; i < 8; i++) {
      const quando = inizio + i * QUARTO / 2;
      nota(dove, { n: basso + 12, quando, dura: .28, forza: i % 2 ? .13 : .22 });
      nota(dove, { n: note[[0, 1, 2, 1][i % 4]] + 12, quando, dura: .4, forza: .07 });
      if (i % 4 === 0) timpano(dove, quando, .3, 36);
      if (i % 2) colpo(dove, { tipo: "highpass", da: 7000, quando, dura: .05, forza: .05 });
    }
  }
  return c.startRendering();
}
const giri = await preparaGiri();

let sottofondo = null;

/* Si può chiamare anche se è già nello stato chiesto. */
export function suspense(accesa) {
  accesa &&= !bloccato();
  if (accesa === Boolean(sottofondo)) return;
  const ora = ctx.currentTime;
  if (!accesa) {
    const { fonte, volume, cuore } = sottofondo;
    sottofondo = null;
    volume.gain.cancelScheduledValues(ora);
    volume.gain.setTargetAtTime(0, ora, .08);
    cuore.gain.setTargetAtTime(0, ora, .03);
    fonte.stop(ora + .5);
    return;
  }
  const fonte = new AudioBufferSourceNode(ctx, { buffer: giri, loop: true, loopStart: GIRO, loopEnd: GIRO * 2 });
  const volume = new GainNode(ctx, { gain: 0 }), cuore = new GainNode(ctx);
  cuore.connect(banco);
  /* Il primo secondo resta libero per lo stacchetto. */
  volume.gain.setTargetAtTime(.55, ora + 1, .5);
  fonte.connect(volume).connect(banco);
  fonte.start(ora);
  sottofondo = { fonte, volume, cuore };
}

/* ---------- Effetti ---------- */

/* Ad audio bloccato i suoni si perdono: in coda partirebbero tutti insieme allo sblocco. */
const effetto = suona => (...dati) => { if (!bloccato()) suona(ctx.currentTime + .02, ...dati); };

export const entra = effetto(t => {
  const n = uno(SCALA);
  nota(banco, { n: n - 24, quando: t, dura: .14, forza: .4 });
  nota(banco, { n: n - 12, quando: t, dura: .07, forza: .15, onda: "sine" });
  colpo(banco, { tipo: "lowpass", da: 900, quando: t, dura: .03, forza: .25 });
});

export const risposta = effetto(t => {
  nota(banco, { n: uno(SCALA) - 12, quando: t, dura: .07, forza: .17 });
  colpo(banco, { tipo: "bandpass", da: 1500, quando: t, dura: .015, forza: .12 });
});

export const domanda = effetto((t, finale) => {
  if (finale) {
    [[45, 52], [41, 53], [45, 57, 60]].forEach((accordo, i) => {
      impatto(banco, t + i * .6, .6);
      for (const n of accordo) campana(banco, { n, quando: t + i * .6, dura: 2, forza: .14 });
    });
    scia(banco, { quando: t + .1, dura: 1.1, forza: .4 });
    return;
  }
  impatto(banco, t, .6);
  scia(banco, { quando: t + .15, dura: .85, forza: .35 });
});

/* Un secondo di battiti, sempre più fitti. secondi: quanti ne restano, da 5 a 1.
   Senza sottofondo il gioco è in pausa, e il cuore tace. */
export const battito = effetto((t, secondi) => {
  if (!sottofondo) return;
  const { cuore } = sottofondo, quanti = Math.ceil((6 - secondi) / 2), forza = .5 + (5 - secondi) * .08;
  for (let i = 0; i < quanti; i++) {
    for (const [dopo, parte] of [[0, 1], [.13, .7]]) {
      const quando = t + i / quanti + dopo;
      nota(cuore, { n: 45, verso: 31, quando, dura: .16, forza: forza * parte });
      colpo(cuore, { tipo: "lowpass", da: 400, verso: 80, quando, dura: .09, forza: forza * parte });
    }
  }
});

export const rivela = effetto(t => {
  /* I rapporti non interi tra le frequenze danno il timbro del metallo. */
  [1, 1.48, 2.06, 2.74, 3.41, 4.23].forEach((rapporto, i) =>
    nota(banco, { n: 45 + 12 * Math.log2(rapporto), quando: t, dura: 2.8 - i * .35, forza: .3 / (1 + i * .5), onda: "sine" }));
  colpo(banco, { tipo: "bandpass", da: 1400, verso: 300, quando: t, dura: .5, forza: .3 });
  [48, 55, 64, 67, 74, 79].forEach((n, i) => campana(banco, { n, quando: t + .7 + i * .06, dura: 2.8, forza: .13 }));
});

export const botto = effetto(t => {
  const forza = caso(.18, .32);
  nota(banco, { n: 43, verso: 26, quando: t, dura: .5, forza, onda: "sine" });
  colpo(banco, { tipo: "lowpass", da: 1100, verso: 90, quando: t, dura: .9, forza });
  for (let i = 0; i < 9; i++) {
    colpo(banco, { tipo: "highpass", da: caso(3000, 7000), quando: t + caso(.2, .9), dura: .03, forza: forza * .3 });
  }
});

/* Una nota per riga, col ritardo di 70 ms che le righe hanno in tv.css. */
export const classifica = effetto((t, righe) => {
  for (let i = 0; i < righe; i++) {
    nota(banco, { n: SCALA[i], quando: t + i * .07, dura: .9, forza: .22 });
    nota(banco, { n: SCALA[i] + 12, quando: t + i * .07, dura: .5, forza: .08, onda: "sine" });
  }
});

/* Un colpo e una nota per premio, sempre più alta, col ritardo che i riquadri hanno in tv.css. */
export const premi = effetto((t, quanti) => {
  for (let i = 0; i < quanti; i++) {
    const quando = t + .4 + i * 1.8;
    timpano(banco, quando, .5);
    campana(banco, { n: SCALA[i], quando, dura: 1.6, forza: .16 });
  }
});

/* I gradini salgono a .8, 2.4 e 4.2 secondi, come in tv.css: il rullo cresce fino al primo posto. */
export const podio = effetto(t => {
  const vetta = 4.2;
  for (let s = 0; s < vetta - .05; s += .048) {
    colpo(banco, { tipo: "bandpass", da: 1900, quando: t + s, dura: .08, forza: (.08 + .32 * (s / vetta) ** 2) * caso(.8, 1) });
  }
  timpano(banco, t + .8, .6);
  timpano(banco, t + 2.4, .75);

  const f = t + vetta;
  impatto(banco, f, .9);
  colpo(banco, { tipo: "highpass", da: 5000, quando: f, dura: 2.5, forza: .2 });
  [48, 60, 67, 72, 76, 79, 84].forEach((n, i) => campana(banco, { n, quando: f + i * .05, dura: 4, forza: .13 }));
  const applauso = new AudioBufferSourceNode(ctx, { buffer: APPLAUSO });
  applauso.connect(new GainNode(ctx, { gain: .5 })).connect(banco);
  applauso.start(f + .3);
});

/* ---------- Comandi ---------- */

/* Il browser tiene fermo l'audio finché nessuno tocca la pagina. */
export function bloccato() { return ctx.state !== "running"; }
export const spento = () => uscita.gain.value === 0;
export const alCambio = fai => ctx.addEventListener("statechange", fai);
export const sblocca = () => { if (bloccato()) ctx.resume(); };

/* Ad audio bloccato non fa niente: quel tasto serve a sbloccarlo. */
export function muto() {
  if (!bloccato()) uscita.gain.value = spento() ? 1 : 0;
}
