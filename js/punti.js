/* Regole dei punti. I giocatori sono indicati dal loro numero n.
   risposte: { n: { r, ms } }, con ms = tempo impiegato. */

/* Restituisce { punti: { n: presi }, conteggi, primi }.
   conteggi: quante volte è stata scelta ogni risposta (normale, finale, sondaggio) o ogni giocatore (voto, bonus, malus).
   primi: i più votati (voto, bonus, malus) oppure [n, posizione] dal più vicino al più lontano (numero).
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

  if (domanda.tipo === "sondaggio") return { punti, conteggi, primi: [] };

  if (["voto", "bonus", "malus"].includes(domanda.tipo)) {
    const massimo = Math.max(...Object.values(conteggi));
    const primi = Object.keys(conteggi).map(Number).filter(n => conteggi[n] === massimo);
    if (domanda.tipo !== "voto") {
      for (const n of primi) punti[n] = domanda.tipo === "bonus" ? 500 : -1000;
      return { punti, conteggi, primi };
    }
    for (const x of date) if (primi.includes(x.r)) punti[x.n] = 500;
    for (const n of primi) punti[n] = (punti[n] || 0) + 300;
    return { punti, conteggi, primi };
  }

  /* Conta il ritardo sul primo che risponde giusto, non il tempo dall'inizio: su una domanda difficile si pensa di più. */
  const massimo = domanda.tipo === "finale" ? 2000 : 1000;
  const bene = date.filter(x => String(x.r) === String(soluzione)), primo = Math.min(...bene.map(x => x.ms));
  for (const x of bene) punti[x.n] = Math.round(massimo * (1 - (x.ms - primo) / durata / 2));
  return { punti, conteggi, primi: [] };
}

/* Sotto questi millisecondi una risposta è veloce. */
const VELOCE = 3000;

/* La cosa più notevole dell'ultima domanda chiusa: { tipo, n, valore } oppure null. valore: millisecondi
   o quante giuste di fila. storia: le domande chiuse, senza voti, bonus, malus e sondaggi, come { q, risposte, giuste },
   con giuste = chi ha risposto bene. recenti: i tipi da non ripetere. */
export function notizia(domande, storia, recenti) {
  const { q, risposte, giuste } = storia.at(-1);
  if (domande[q].tipo === "numero") return null;
  const date = Object.entries(risposte).map(([n, x]) => ({ n: Number(n), ms: x.ms })).sort((a, b) => a.ms - b.ms);
  const bene = date.filter(x => giuste.includes(x.n)), male = date.filter(x => !giuste.includes(x.n));

  /* I numeri non hanno un giusto o sbagliato: non allungano la serie e non la interrompono. */
  const conGiusta = storia.filter(s => domande[s.q].tipo !== "numero").reverse();
  const fila = n => { const i = conGiusta.findIndex(s => !s.giuste.includes(n)); return i < 0 ? conGiusta.length : i; };
  /* L'ordinamento è stabile: a pari serie vince chi ha risposto prima. */
  const [serie] = bene.map(x => ({ n: x.n, valore: fila(x.n) })).sort((a, b) => b.valore - a.valore);

  return [
    bene.length && bene[0].ms < VELOCE && { tipo: "fulmine", n: bene[0].n, valore: bene[0].ms },
    male.length && male[0].ms < VELOCE && { tipo: "grilletto", n: male[0].n, valore: male[0].ms },
    serie && serie.valore > 2 && { tipo: "serie", ...serie },  ].find(x => x && !recenti.includes(x.tipo)) || null;
}

/* { n: posizione }. A parità di punti la posizione è la stessa: 1, 1, 3. */
export function posizioni(giocatori) {
  return Object.fromEntries(giocatori.map(g =>
    [g.n, 1 + giocatori.filter(a => a.punti > g.punti).length]));
}
