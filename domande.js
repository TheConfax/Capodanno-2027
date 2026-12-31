/* Le domande del gioco, nell'ordine in cui compaiono sulla TV.

   normale    2 o 4 risposte; giusta è il numero della risposta corretta, da 1
   finale     come normale, ma vale il doppio
   sequenza   4 risposte scritte nell'ordine giusto: la TV le mescola da sola
   sondaggio  da 2 a 4 risposte, nessuna giusta e niente punti
   voto       "Chi di voi...": le risposte sono i giocatori collegati
   bonus      come voto, ma i punti sono solo per il più votato, 500, e nessuno può votare sé stesso
   malus      come bonus, ma il più votato perde 1000 punti
   numero     giusta è il numero esatto: intero, senza virgole e non negativo

   Tutte possono avere una foto, presa dalla cartella foto. In normale e
   finale svelata, se c'è, la sostituisce quando si scopre la risposta. */

export const domande = [
  { tipo: "normale", testo: "Sometimes maybe good, sometimes maybe...?", foto: "32.jpg", risposte: ["Better", "Shish", "Shit", "Not"], giusta: 3 },
  { tipo: "normale", testo: "Come si chiamava l'inesistente marito di Pamela Prati?", foto: "9.jpg", risposte: ["Mark Caltagirone", "Kevin Bulgari", "Simone Coppola", "Ken Benetton"], giusta: 1 },
  { tipo: "normale", testo: "Nel calendario cinese il 2027 sarà l'anno di quale animale?", foto: "33.jpg", risposte: ["Capra", "Coniglio", "Maiale", "Scimmia"], giusta: 1 },
  { tipo: "normale", testo: "Con chi passeggia Salvador Dalí in questa foto?", foto: "1.jpg", svelata: "1b.jpg", risposte: ["Un ghepardo", "Una capra", "Un'aragosta", "Un formichiere"], giusta: 4 },
  { tipo: "numero", testo: "Quanti dollari costava la saponetta fatta con l'acqua del bagno di Sydney Sweeney?", foto: "10.jpg", giusta: 8 },
  { tipo: "bonus", testo: "Buoni propositi per l'anno nuovo! Regaliamo 500 punti a...?", foto: "49.jpg" },
  { tipo: "normale", testo: "Con cosa comunicano le aringhe, secondo gli scienziati?", foto: "12.jpg", risposte: ["Colpi di coda", "Bava", "Vocali da sei minuti", "Scoregge"], giusta: 4 },
  { tipo: "normale", testo: "A chi appartengono le seguenti, parte 2?", foto: "2.jpg", svelata: "2b.jpg", risposte: ["Elettra Lamborghini", "Wanda Nara", "Belén", "Malgioglio"], giusta: 1 },
  { tipo: "normale", testo: "L'inventore del tubo delle Pringles è sepolto in un tubo di Pringles?", foto: "34.jpg", risposte: ["Vero", "Falso"], giusta: 1 },
  { tipo: "normale", testo: "Di chi è questa tartaruga?", foto: "7.jpg", svelata: "7b.jpg", risposte: ["Raoul Bova", "Can Yaman", "Gabriel Garko", "Stefano De Martino"], giusta: 2 },
  { tipo: "normale", testo: "Buongiorno essere speciale, dal sorriso meraviglioso e dagli occhi...?", foto: "15.jpg", risposte: ["Devastanti", "Stellari", "Spaccanti", "Folgoranti"], giusta: 3 },
  { tipo: "sequenza", testo: "Metti in ordine dal più vecchio al più giovane", foto: "35.jpg", risposte: ["Iva Zanicchi", "Al Bano", "Gianni Morandi", "Malgioglio"] },
  { tipo: "sondaggio", testo: "Meglio un figlio trapper o un figlio finanziere?", foto: "36.jpg", risposte: ["Trapper", "Finanziere", "Preferisco morire vergine"] },
  { tipo: "normale", testo: "Dillo alla mamma, dillo...?", foto: "37.jpg", risposte: ["Al commercialista", "All'avvocato", "Alla Ferragni", "Alla Finanza"], giusta: 2 },
  { tipo: "normale", testo: "Cosa si è mangiato, un pezzo alla volta, un francese di nome Lotito?", foto: "22.jpg", risposte: ["Un confessionale", "Una Fiat Panda", "La curva della Lazio", "Un aereo"], giusta: 4 },

  { tipo: "sondaggio", testo: "Siamo a metà, vi state divertendo?", foto: "38.jpg", risposte: ["Sì, tantissimo!", "Anche più dell'anno scorso", "Non so come avrei fatto senza", "Sono daltonico e sto schiacciando a caso da 10 minuti"] },

  { tipo: "sequenza", testo: "Metti in ordine i fidanzati di Belén, dal meno al più recente", foto: "18.jpg", risposte: ["Marco Borriello", "Fabrizio Corona", "Stefano De Martino", "Andrea Iannone"] },
  { tipo: "normale", testo: "Di chi è questo canotto?", foto: "4.jpg", svelata: "4b.jpg", risposte: ["Valeria Marini", "Nina Moric", "Alba Parietti", "Francesca Cipriani"], giusta: 4 },
  { tipo: "normale", testo: "Cosa fa il mona?", foto: "19.jpg", risposte: ["Fischietta", "Sbatte la porta", "Risponde al telefono", "Sposta le sedie"], giusta: 2 },
  { tipo: "sondaggio", testo: "Fai la pipì nella doccia?", foto: "39.jpg", risposte: ["Sì", "No", "Solo la pipì?"] },
  { tipo: "normale", testo: "Per non farle pungere dagli insetti, gli scienziati hanno travestito delle mucche da...?", foto: "40.jpg", risposte: ["Tigre", "Zebra", "Ippopotamo", "Carabiniere"], giusta: 2 },
  { tipo: "malus", testo: "Oh no! Il Gran Consiglio si è riunito per togliere 1000 punti a...?", foto: "41.jpg" },
  { tipo: "normale", testo: "Vuoi sapere quanto vale la tua...?", foto: "42.jpg", risposte: ["Auto", "Moto", "Casa", "Mooseca!"], giusta: 1 },
  { tipo: "normale", testo: "Cosa regala un pinguino alla femmina per conquistarla?", foto: "43.jpg", risposte: ["Un pesce", "Un sasso", "Una piuma", "Un pezzo di ghiaccio"], giusta: 2 },
  { tipo: "numero", testo: "Quanti dollari costava la candela di Gwyneth Paltrow \"Profuma come la mia vagina\"?", foto: "23.jpg", giusta: 75 },
  { tipo: "sequenza", testo: "Metti in ordine dal più vecchio al più recente", foto: "44.jpg", risposte: ["L'Amaro Montenegro", "L'Arbre Magique", "Il Tavernello", "Le Crocs"] },
  { tipo: "sondaggio", testo: "Mettiti nei panni di tuo nonno, parte 2. È il 1974: divorzio sì o no?", foto: "45.jpg", risposte: ["Sì", "No", "Vado a prendere la cinghia"] },
  { tipo: "normale", testo: "Benji e Fede", foto: "46.jpg", risposte: ["Benji è a sinistra", "Benji è a destra"], giusta: 2 },
  { tipo: "normale", testo: "Di che colore era la tuta di Chiara Ferragni nel video di scuse per il pandoro?", foto: "20.jpg", risposte: ["Grigia", "Nera", "Rosa Balocco", "A righe da carcerata"], giusta: 1 },
  { tipo: "normale", testo: "A quale dittatore Cicciolina offrì sesso in cambio della pace?", foto: "28.jpg", risposte: ["Gheddafi", "Fidel Castro", "Saddam Hussein", "Milošević"], giusta: 3 },

  { tipo: "finale", testo: "Quale animale può respirare dal culo?", foto: "47.jpg", svelata: "47b.jpg", risposte: ["Criceto", "Giraffa", "Piccione", "Tartaruga"], giusta: 4 },
  { tipo: "finale", testo: "Che forma ha la tomba che Nicolas Cage si è già comprato?", foto: "48.jpg", svelata: "48b.jpg", risposte: ["Bara di Dracula", "Piramide", "Razzo", "Statua di lui nudo"], giusta: 2 },
  { tipo: "finale", testo: "Quale animale ha tre vagine?", foto: "29.jpg", risposte: ["Iena", "Ornitorinco", "Piovra", "Canguro"], giusta: 4 },
];
