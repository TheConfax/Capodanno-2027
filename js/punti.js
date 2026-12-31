/* Regole dei punti. I giocatori sono indicati dal loro numero n.
   risposte: { n: { r, ms } }, con ms = tempo impiegato. */

/* Restituisce { punti: { n: presi }, conteggi, primi }.
   conteggi: quante volte è stata scelta ogni risposta (normale, finale) o ogni giocatore (voto).
   primi: i più votati (voto) oppure [n, posizione] dal più vicino al più lontano (numero).
   soluzione: l'indice giusto (normale, finale) o gli indici nell'ordine giusto (sequenza). */
export function assegna(domanda, durata, risposte, soluzione) {
  const punti = {}, conteggi = {};
  const date = Object.entries(risposte).map(([n, x]) => ({ n: Number(n), ...x }));

  if (domanda.tipo === "numero") {
    const distanza = x => Math.abs(x.r - domanda.giusta);
    const primi = date
      .map(x => [x.n, 1 + date.filter(y => distanza(y) < distanza(x)).length])
      .sort((a, b) => a[1] - b[1]);
    for (const [n, posizione] of primi) punti[n] = [1000, 750, 500][posizione - 1] || 0;
    return { punti, conteggi, primi };
  }

  for (const x of date) conteggi[x.r] = (conteggi[x.r] || 0) + 1;

  if (domanda.tipo === "voto") {
    const massimo = Math.max(...Object.values(conteggi));
    const primi = Object.keys(conteggi).map(Number).filter(n => conteggi[n] === massimo);
    for (const x of date) if (primi.includes(x.r)) punti[x.n] = 500;
    for (const n of primi) punti[n] = (punti[n] || 0) + 300;
    return { punti, conteggi, primi };
  }

  const massimo = domanda.tipo === "finale" ? 2000 : 1000;
  for (const x of date) {
    if (String(x.r) === String(soluzione)) punti[x.n] = Math.round(massimo * (1 - x.ms / durata / 2));
  }
  return { punti, conteggi, primi: [] };
}

/* I premi di fine partita, nell'ordine in cui si scoprono: [{ premio, chi, valore }]. chi: i numeri dei premiati,
   tutti quelli a pari merito. valore: millisecondi, quante risposte oppure, per la sparata, [scritto, giusto].
   storia: le domande chiuse, senza i voti, come { q, risposte, giuste }, con giuste = chi ha risposto bene.
   Manca il premio che nessuno ha meritato. */
export function premi(domande, storia) {
  const secca = q => ["normale", "finale"].includes(domande[q].tipo);
  const date = storia.flatMap(({ q, risposte, giuste }) =>
    Object.entries(risposte).map(([n, x]) => ({ ...x, q, n: Number(n), bene: giuste.includes(Number(n)) })));
  const secche = date.filter(x => secca(x.q)), quante = storia.filter(({ q }) => secca(q)).length;
  const giocatori = [...new Set(date.map(x => x.n))];

  /* Chi ha risposto a poche domande non fa media. */
  const lente = giocatori.map(n => [n, secche.filter(x => x.n === n)])
    .filter(([, sue]) => sue.length && sue.length >= quante / 2)
    .map(([n, sue]) => [n, sue.reduce((somma, x) => somma + x.ms, 0) / sue.length]);

  /* I numeri non hanno un giusto o sbagliato: non allungano la serie e non la interrompono. */
  const conGiusta = storia.filter(({ q }) => domande[q].tipo !== "numero");
  const serie = giocatori.map(n => {
    let fila = 0, massima = 0;
    for (const { giuste } of conGiusta) massima = Math.max(massima, fila = giuste.includes(n) ? fila + 1 : 0);
    return [n, massima];
  });
  const totali = giocatori.map(n => [n, conGiusta.filter(({ giuste }) => giuste.includes(n)).length]);

  /* In proporzione al numero giusto, così domande con numeri grandi e piccoli si confrontano. */
  const errore = x => Math.abs(x.r - domande[x.q].giusta) / domande[x.q].giusta;
  const [sparata] = date.filter(x => domande[x.q].tipo === "numero" && errore(x)).sort((a, b) => errore(b) - errore(a));

  const tempi = bene => secche.filter(x => x.bene === bene).map(x => [x.n, x.ms]);
  return [
    { premio: "lumaca", ...estremi(lente, Math.max) },
    { premio: "grilletto", ...estremi(tempi(false), Math.min) },
    { premio: "sparata", chi: sparata ? [sparata.n] : [], valore: sparata && [sparata.r, domande[sparata.q].giusta] },
    { premio: "fulmine", ...estremi(tempi(true), Math.min) },
    { premio: "serie", ...estremi(serie.filter(([, v]) => v > 1), Math.max) },
    { premio: "cervellone", ...estremi(totali.filter(([, v]) => v), Math.max) },
  ].filter(({ chi }) => chi.length);
}

/* valori: [[n, valore]]. quale: Math.max o Math.min. */
function estremi(valori, quale) {
  const valore = quale(...valori.map(([, v]) => v));
  return { chi: [...new Set(valori.filter(([, v]) => v === valore).map(([n]) => n))], valore };
}

/* { n: posizione }. A parità di punti la posizione è la stessa: 1, 1, 3. */
export function posizioni(giocatori) {
  return Object.fromEntries(giocatori.map(g =>
    [g.n, 1 + giocatori.filter(a => a.punti > g.punti).length]));
}
