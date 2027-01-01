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
  { tipo: "normale", testo: "Perché stiamo giocando un'altra volta?", risposte: ["Il quiz era bellissimo", "Fede voleva la rivincita", "Nessuno può guidare", "È finito l'alcol"], giusta: 2 },
  { tipo: "normale", testo: "Completa la filosofa di Mondello: \"Non ce n'è...?\"", risposte: ["Parcheggio", "Coviddi", "Speranza", "Birra"], giusta: 2 },
  { tipo: "normale", testo: "Contro chi perse una guerra l'esercito australiano nel 1932?", risposte: ["I canguri", "I conigli", "Gli emù", "Fede, che poi ha voluto la rivincita"], giusta: 3 },
  { tipo: "normale", testo: "Per quale piatto dei fisici italiani hanno vinto l'Ig Nobel nel 2025?", risposte: ["Carbonara", "Cacio e pepe", "Pasta al forno", "Quattro salti in padella"], giusta: 2 },
  { tipo: "numero", testo: "Quante volte è stato colpito da un fulmine il ranger Roy Sullivan, sopravvivendo sempre?", giusta: 7 },
  { tipo: "bonus", testo: "Un aiutino per la rivincita! Regaliamo 500 punti a...? (Fede, nessuna pressione)" },
  { tipo: "normale", testo: "Chi urlava \"Capra! Capra! Capra!\" in televisione?", risposte: ["Mughini", "Sgarbi", "Cecchi Paone", "Heidi"], giusta: 2 },
  { tipo: "normale", testo: "Che animale è stato per vent'anni sindaco onorario di Talkeetna, in Alaska?", risposte: ["Un alce", "Un husky", "Un salmone", "Un gatto"], giusta: 4 },
  { tipo: "normale", testo: "Cosa ha fatto il tizio che ha speso 6,2 milioni per la banana di Cattelan?", risposte: ["L'ha persa in taxi", "L'ha messa in freezer", "Se l'è mangiata", "L'ha data alla scimmia"], giusta: 3 },
  { tipo: "normale", testo: "Di che colore è la scatola nera degli aerei?", risposte: ["Nera", "Gialla", "Arancione", "Dipende dalla compagnia"], giusta: 3 },
  { tipo: "normale", testo: "Come morì Attila la prima notte di nozze, secondo la tradizione?", risposte: ["Sangue dal naso", "Infarto sul più bello", "Caduto da cavallo", "La suocera"], giusta: 1 },
  { tipo: "sequenza", testo: "Metti in ordine i tormentoni, dal più vecchio al più recente", risposte: ["Macarena", "Aserejé", "Gangnam Style", "Despacito"] },
  { tipo: "sondaggio", testo: "Ti lavi le mani dopo aver fatto la pipì?", risposte: ["Sempre", "Solo se c'è qualcuno", "Voglio il mio avvocato"] },
  { tipo: "normale", testo: "Chi mollò Morgan da solo sul palco di Sanremo 2020?", risposte: ["Bugo", "Achille Lauro", "Amadeus", "La sua dignità"], giusta: 1 },
  { tipo: "normale", testo: "Qual è l'animale nazionale della Scozia?", risposte: ["La pecora", "Il mostro di Loch Ness", "Il cervo", "L'unicorno"], giusta: 4 },

  { tipo: "sondaggio", testo: "Siamo a metà, come sta andando la rivincita di Fede?", risposte: ["Una rimonta leggendaria", "Era meglio non chiederla", "Sta già preparando la scusa", "Tra poco chiede la bella"] },

  { tipo: "sequenza", testo: "Metti in ordine le gravidanze, dalla più corta alla più lunga", risposte: ["Criceto", "Cane", "Donna", "Elefante"] },
  { tipo: "normale", testo: "Gli inglesi votarono online il nome di una nave polare. Cosa vinse?", risposte: ["Titanic 2", "Boaty McBoatface", "Queen Elizabitch", "Nave McNavetta"], giusta: 2 },
  { tipo: "normale", testo: "Cosa fa il cetriolo di mare quando si sente minacciato?", risposte: ["Si gonfia", "Spara fuori l'intestino", "Si finge una zucchina", "Urla"], giusta: 2 },
  { tipo: "sondaggio", testo: "Hai già scritto all'ex stanotte?", risposte: ["No, ho una dignità", "Sì, e non ha risposto", "Non ancora"] },
  { tipo: "normale", testo: "Benji e Fede, parte 2: chi dei due chiede sempre la rivincita?", risposte: ["Benji", "Fede"], giusta: 2 },
  { tipo: "malus", testo: "Il Gran Consiglio è tornato, e anche lui vuole la rivincita. Togliamo 1000 punti a...?" },
  { tipo: "normale", testo: "In Svizzera è vietato tenerne uno solo, perché soffre di solitudine. Chi?", risposte: ["Il criceto", "Il serpente", "Il porcellino d'India", "Il banchiere"], giusta: 3 },
  { tipo: "normale", testo: "Cosa c'è scritto sulla tomba del comico Spike Milligan?", risposte: ["Torno subito", "Ve l'avevo detto che stavo male", "Qui non prende", "Voglio la rivincita"], giusta: 2 },
  { tipo: "numero", testo: "Quanti grammi di prodotto dichiara l'etichetta della \"Merda d'artista\" di Piero Manzoni?", giusta: 30 },
  { tipo: "sequenza", testo: "Metti in ordine di velocità, dal più lento al più veloce", risposte: ["Bradipo", "Gallina", "Usain Bolt", "Struzzo"] },
  { tipo: "sondaggio", testo: "Qual è il tuo programma per domani?", risposte: ["Vomitare", "Pranzo dai parenti fingendomi vivo", "Chiedere scusa a qualcuno", "Domani è già oggi, aiuto"] },
  { tipo: "normale", testo: "Quanto dura il volo di linea più corto del mondo, in Scozia?", risposte: ["Circa 2 minuti", "Circa 12 minuti", "Circa 25 minuti", "Meno della fila al gate Ryanair"], giusta: 1 },
  { tipo: "normale", testo: "Dopo quanto Kim Kardashian chiese il divorzio da Kris Humphries?", risposte: ["72 ore", "72 giorni", "7 mesi", "Durante il taglio della torta"], giusta: 2 },
  { tipo: "normale", testo: "Come capisce la giraffa maschio se la femmina ci sta?", risposte: ["Le assaggia la pipì", "Le morde un orecchio", "Le annoda il collo", "Le guarda le storie"], giusta: 1 },

  { tipo: "finale", testo: "Che forma ha la cacca del vombato?", risposte: ["Cubo", "Stella", "Ciambella", "Cuore"], giusta: 1 },
  { tipo: "finale", testo: "Un aroma usato in passato per la vaniglia viene da ghiandole vicino all'ano di...?", risposte: ["Una puzzola", "Un castoro", "Un tasso", "Un pasticcere"], giusta: 2 },
  { tipo: "finale", testo: "Quale animale partorisce attraverso il clitoride?", risposte: ["La foca", "L'ornitorinco", "La iena maculata", "La lontra"], giusta: 3 },
];
