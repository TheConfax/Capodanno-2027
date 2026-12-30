/* Le domande del quiz, nell'ordine in cui compaiono sulla TV.

   normale   2 o 4 risposte; giusta è il numero della risposta corretta, da 1
   finale    come normale, ma vale il doppio
   sequenza  4 risposte scritte nell'ordine giusto: la TV le mescola da sola
   voto      "Chi di voi...": le risposte sono i giocatori collegati
   numero    giusta è il numero esatto: intero, senza virgole e non negativo

   Tutte possono avere una foto, presa dalla cartella foto. In normale e
   finale svelata, se c'è, la sostituisce quando si scopre la risposta. */

export const domande = [
  { tipo: "normale", testo: "Quale imperatore tassò l'urina?", foto: "8.jpg", risposte: ["Adriano", "Lotito", "Vespasiano", "Tiberio"], giusta: 3 },
  { tipo: "normale", testo: "Come si chiamava il futuro marito di Pamela Prati, quello che non esisteva?", foto: "9.jpg", risposte: ["Mark Caltagirone", "Kevin Bulgari", "Simone Coppola", "Ken Benetton"], giusta: 1 },
  { tipo: "normale", testo: "Che animale porta a spasso Salvador Dalí?", foto: "1.jpg", svelata: "1b.jpg", risposte: ["Un ghepardo", "Una capra", "Un'aragosta", "Un formichiere"], giusta: 4 },
  { tipo: "numero", testo: "Quanti dollari costava la saponetta fatta con l'acqua del bagno di Sydney Sweeney?", foto: "10.jpg", giusta: 8 },
  { tipo: "voto", testo: "Chi di voi ha la cronologia più compromettente?", foto: "11.jpg" },
  { tipo: "normale", testo: "Con cosa comunicano le aringhe, secondo gli scienziati?", foto: "12.jpg", risposte: ["Colpi di coda", "Bava", "Vocali da sei minuti", "Scoregge"], giusta: 4 },
  { tipo: "normale", testo: "A chi appartengono le seguenti, parte 2?", foto: "2.jpg", svelata: "2b.jpg", risposte: ["Elettra Lamborghini", "Wanda Nara", "Belén", "Malgioglio"], giusta: 1 },
  { tipo: "normale", testo: "Quale paese di montagna è stato invaso dai pullman dopo i TikTok di Rita De Crescenzo?", foto: "13.jpg", risposte: ["Cortina", "Ovindoli", "Roccaraso", "Courmayeur"], giusta: 3 },
  { tipo: "normale", testo: "Che lavoro ha raccontato di aver fatto Papa Francesco da giovane?", foto: "14.jpg", risposte: ["Arbitro", "Buttafuori", "Tassista", "Pizzaiolo"], giusta: 2 },
  { tipo: "normale", testo: "Completa Raoul Bova: \"Buongiorno essere speciale, dal sorriso meraviglioso e dagli occhi...\"", foto: "15.jpg", risposte: ["Devastanti", "Stellari", "Spaccanti", "Folgoranti"], giusta: 3 },
  { tipo: "voto", testo: "Chi di voi ha finto un orgasmo da Oscar?", foto: "16.jpg" },
  { tipo: "normale", testo: "Quale animale fa la cacca a cubetti?", foto: "17.jpg", risposte: ["Vombato", "Koala", "Castoro", "Armadillo"], giusta: 1 },
  { tipo: "sequenza", testo: "Metti in ordine i fidanzati di Belén, dal meno al più recente", foto: "18.jpg", risposte: ["Marco Borriello", "Fabrizio Corona", "Stefano De Martino", "Andrea Iannone"] },
  { tipo: "normale", testo: "Di chi è questo canotto?", foto: "4.jpg", svelata: "4b.jpg", risposte: ["Valeria Marini", "Nina Moric", "Alba Parietti", "Francesca Cipriani"], giusta: 4 },
  { tipo: "normale", testo: "Cosa fa il \"mona\" che manda in bestia Germano Mosconi nei fuori onda?", foto: "19.jpg", risposte: ["Fischietta", "Sbatte la porta", "Risponde al telefono", "Sposta le sedie"], giusta: 2 },
  { tipo: "normale", testo: "Di che colore era la tuta di Chiara Ferragni nel video di scuse per il pandoro?", foto: "20.jpg", risposte: ["Grigia", "Nera", "Rosa Balocco", "A righe da carcerata"], giusta: 1 },
  { tipo: "normale", testo: "A chi appartiene il seguente, parte 2?", foto: "3.jpg", svelata: "3b.jpg", risposte: ["Can Yaman", "Damiano David", "Achille Lauro", "Fedez"], giusta: 2 },
  { tipo: "voto", testo: "Chi di voi aprirebbe per primo un OnlyFans?", foto: "21.jpg" },
  { tipo: "normale", testo: "Cosa si è mangiato, un pezzo alla volta, un francese di nome Lotito?", foto: "22.jpg", risposte: ["Un confessionale", "Una Fiat Panda", "La curva della Lazio", "Un aereo"], giusta: 4 },
  { tipo: "numero", testo: "Quanti dollari costava la candela di Gwyneth Paltrow \"Profuma come la mia vagina\"?", foto: "23.jpg", giusta: 75 },
  { tipo: "normale", testo: "Completa Morgan a Sanremo 2020: \"Le brutte intenzioni, la maleducazione, la tua brutta figura di...\"", foto: "24.jpg", risposte: ["Merda", "Ieri sera", "Capodanno", "Bugo"], giusta: 2 },
  { tipo: "normale", testo: "Di quale vip sono questi piedi?", foto: "5.jpg", svelata: "5b.jpg", risposte: ["Belén", "Chiara Ferragni", "Ilary Blasi", "Diletta Leotta"], giusta: 3 },
  { tipo: "normale", testo: "Dove trovarono 1,7 milioni di euro in contanti di Fabrizio Corona?", foto: "25.jpg", risposte: ["Nel controsoffitto", "Nel materasso", "In lavatrice", "Nel congelatore"], giusta: 1 },
  { tipo: "voto", testo: "Chi di voi farebbe sparire un cadavere senza fare domande?", foto: "26.jpg" },
  { tipo: "normale", testo: "Su quale spiaggia è nato \"Non ce n'è Coviddi\"?", foto: "27.jpg", risposte: ["Ostia", "Gallipoli", "Papeete", "Mondello"], giusta: 4 },
  { tipo: "normale", testo: "Di chi è questa tartaruga?", foto: "7.jpg", svelata: "7b.jpg", risposte: ["Raoul Bova", "Can Yaman", "Gabriel Garko", "Stefano De Martino"], giusta: 2 },
  { tipo: "normale", testo: "A quale dittatore Cicciolina offrì sesso in cambio della pace?", foto: "28.jpg", risposte: ["Gheddafi", "Fidel Castro", "Saddam Hussein", "Milošević"], giusta: 3 },

  { tipo: "finale", testo: "Quale animale ha tre vagine?", foto: "29.jpg", risposte: ["Iena", "Ornitorinco", "Piovra", "Canguro"], giusta: 4 },
  { tipo: "finale", testo: "Con cosa si sbiancava i denti Egnazio, secondo il suo nemico Catullo?", foto: "30.jpg", risposte: ["Aceto", "Urina", "Latte d'asina", "Bava di lumaca"], giusta: 2 },
  { tipo: "finale", testo: "Chi ha il pene più lungo in proporzione al corpo?", foto: "31.jpg", risposte: ["Cirripede", "Elefante", "Cavallo", "Balenottera azzurra"], giusta: 1 },
];
