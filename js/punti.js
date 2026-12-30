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

/* { n: posizione }. A parità di punti la posizione è la stessa: 1, 1, 3. */
export function posizioni(giocatori) {
  return Object.fromEntries(giocatori.map(g =>
    [g.n, 1 + giocatori.filter(a => a.punti > g.punti).length]));
}
