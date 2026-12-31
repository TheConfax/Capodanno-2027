/* Giocatori finti che entrano e rispondono da soli: node prova/finti.js 30
   Usano lo stesso codice di rete dei telefoni. Si fermano con Ctrl+C. */

import { readFileSync } from "node:fs";
import { runInThisContext } from "node:vm";

runInThisContext(readFileSync(new URL("../lib/supabase.js", import.meta.url), "utf8"));
const { Giocatore } = await import("../js/giocatore.js");

const QUANTI = Number(process.argv[2]) || 30;
const NOMI = ["Anna", "Luca", "Giulia", "Marco", "Sara", "Paolo", "Elena", "Davide", "Chiara", "Matteo", "Francesca", "Simone", "Martina", "Andrea", "Valentina", "Stefano", "Alessandra", "Federico", "Ilaria", "Roberto", "Mariacristina", "Gianpiero", "Beatrice", "Lorenzo", "Silvia", "Tommaso", "Camilla", "Riccardo", "Noemi", "Pietro", "Massimiliano", "Giorgia", "Enrico", "Veronica", "Alberto", "Michela", "Daniele", "Serena", "Filippo", "Marta"];
const EMOJI = ["🥳", "😎", "🤩", "👻", "🤖", "🦄", "🐱", "🦊", "🐸", "🍾"];
const caso = (da, a) => da + Math.random() * (a - da);
const attesa = ms => new Promise(ok => setTimeout(ok, ms));

function scelta({ tipo, opzioni, quante }, io) {
  if (["voto", "bonus", "malus"].includes(tipo)) {
    const altri = opzioni.filter(([n]) => n !== io);
    return altri[Math.floor(Math.random() * altri.length)][0];
  }
  if (tipo === "numero") return Math.floor(caso(0, 200));
  if (tipo === "sequenza") return [0, 1, 2, 3].sort(() => Math.random() - .5);
  return Math.floor(caso(0, quante));
}

function finto(i) {
  let domanda = -1;
  const g = new Giocatore({ leggi: () => null, scrivi() {} }, () => {
    if (!g.dentro || g.stato.fase !== "domanda" || g.stato.q === domanda) return;
    domanda = g.stato.q;
    setTimeout(() => { if (g.stato && g.stato.q === domanda && g.stato.fase === "domanda") g.rispondi(scelta(g.stato, g.n)); }, caso(1000, Math.min(11000, g.stato.restano)));
  });
  g.entra(NOMI[i] || "Finto " + (i + 1), EMOJI[i % EMOJI.length]);
}

for (let i = 0; i < QUANTI; i++) {
  finto(i);
  await attesa(120);
}
console.log(`${QUANTI} giocatori finti in gioco`);
