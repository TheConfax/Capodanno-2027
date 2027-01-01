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
  { tipo: "normale", testo: "Dopo la partita e la rivincita, come si chiama la terza?", risposte: ["La bella", "La brutta", "La vendetta", "Accanimento terapeutico"], giusta: 1 },
  { tipo: "normale", testo: "Qual è il vero nome di Gerry Scotti?", risposte: ["Gerardo", "Geronimo", "Virginio", "Gerundio"], giusta: 3 },
  { tipo: "normale", testo: "Che lavoro fece da giovane Papa Francesco?", risposte: ["Il bagnino", "Il DJ", "Il tassista", "Il buttafuori"], giusta: 4 },
  { tipo: "malus", testo: "Scaldiamoci: 1000 punti in meno a chi si crede più intelligente di tutti!" },
  { tipo: "normale", testo: "Cosa fanno i topi se gli fai il solletico?", risposte: ["Svengono", "Ridono a ultrasuoni", "Scoreggiano", "Ti denunciano"], giusta: 2 },
  { tipo: "numero", testo: "Quante volte si è sposata Liz Taylor?", giusta: 8 },
  { tipo: "normale", testo: "Cosa vendeva Wanna Marchi contro il malocchio?", risposte: ["Aglio", "Acqua di Lourdes", "Sale", "Un abbraccio"], giusta: 3 },
  { tipo: "sequenza", testo: "Metti in ordine di nascita, dal programma più vecchio al più recente", risposte: ["Uomini e Donne", "Grande Fratello", "L'isola dei famosi", "Temptation Island"] },
  { tipo: "malus", testo: "Controllo antidoping: 1000 punti in meno a chi secondo voi sta copiando!" },
  { tipo: "normale", testo: "Chi voleva nominare console l'imperatore Caligola, secondo Svetonio?", risposte: ["Il suo cavallo", "Il suo barbiere", "Sua nonna", "Un piccione"], giusta: 1 },
  { tipo: "normale", testo: "Con quale giocatore se la prese Trapattoni nella sfuriata al Bayern?", risposte: ["Stronz", "Strunz", "Klinsmann", "Kartoffeln"], giusta: 2 },
  { tipo: "sondaggio", testo: "In che stato sei in questo momento?", risposte: ["Sobrio, purtroppo", "Allegro", "Lombardia", "Vedo doppio, ho già votato due volte"] },
  { tipo: "normale", testo: "Con cosa l'Unione Sovietica pagò la Pepsi nel 1989?", risposte: ["Caviale", "Matrioske", "Orsi", "Sottomarini"], giusta: 4 },
  { tipo: "normale", testo: "Cleopatra visse più vicina all'iPhone che alla costruzione della piramide di Cheope", risposte: ["Vero", "Falso"], giusta: 1 },
  { tipo: "malus", testo: "Recupero crediti: 1000 punti in meno a chi vi deve ancora dei soldi!" },
  { tipo: "malus", testo: "Non abbiamo finito: altri 1000 in meno! Si può infierire sulla stessa persona" },
  { tipo: "sequenza", testo: "Metti in ordine di nascita, dal più vecchio al più recente", risposte: ["MSN Messenger", "Facebook", "Instagram", "TikTok"] },
  { tipo: "normale", testo: "Cosa fanno a volte le lontre marine per non perdersi mentre dormono?", risposte: ["Russano forte", "Si tengono per mano", "Si legano la coda", "Condividono la posizione"], giusta: 2 },
  { tipo: "numero", testo: "Quanti minuti di applausi prese Fantozzi dopo aver stroncato la corazzata Kotiomkin?", giusta: 92 },
  { tipo: "normale", testo: "Benji e Fede, parte 3: chi dei due non va a letto finché non vince?", risposte: ["Fede", "Benji"], giusta: 1 },
  { tipo: "sondaggio", testo: "Hai mai sbirciato il telefono del partner?", risposte: ["Mai, giuro", "Una volta, per sbaglio", "Ho password, impronta e backup", "Quale partner?"] },
  { tipo: "bonus", testo: "Risarcimento danni: 500 punti a chi stasera è stato trattato peggio!" },
  { tipo: "normale", testo: "Di cosa ha paura chi soffre di ippopotomostrosesquipedaliofobia?", risposte: ["Degli ippopotami", "Dei mostri", "Delle parole lunghe", "Del logopedista"], giusta: 3 },
  { tipo: "malus", testo: "Inquinamento acustico: 1000 punti in meno a chi ha la risata più molesta!" },
  { tipo: "normale", testo: "Cosa perse in duello l'astronomo Tycho Brahe?", risposte: ["Un pezzo di naso", "Un orecchio", "Un testicolo", "La fidanzata"], giusta: 1 },
  { tipo: "sequenza", testo: "Metti in ordine, dal meno al più alcolico", risposte: ["Birra", "Vino", "Amaro Montenegro", "Vodka"] },
  { tipo: "normale", testo: "Come fa pipì a volte il panda maschio, per farsi notare dalle femmine?", risposte: ["In salita", "In cerchio", "In verticale, a testa in giù", "Con la porta aperta"], giusta: 3 },
  { tipo: "sondaggio", testo: "Quanti malus servono ancora per rovinare un'amicizia?", risposte: ["Uno", "Due", "Era già finita prima"] },
  { tipo: "normale", testo: "Cosa fa certe volte la libellula femmina per scaricare un maschio?", risposte: ["Lo morde", "Si finge morta", "Cambia colore", "Visualizza e non risponde"], giusta: 2 },
  { tipo: "malus", testo: "La più scorretta di tutte: 1000 punti in meno a chi si sente già la vittoria in tasca!" },

  { tipo: "finale", testo: "Chi ha il pene più lungo del regno animale, in proporzione al corpo?", risposte: ["Il cavallo", "Il cirripede", "L'elefante", "Il Profeta"], giusta: 2 },
  { tipo: "finale", testo: "Cosa mangia il cucciolo di koala per svezzarsi?", risposte: ["La cacca della mamma", "Le caccole del papà", "Api vive", "La placenta"], giusta: 1 },
  { tipo: "finale", testo: "Quale cacca prescrivevano i medici dell'antico Egitto come contraccettivo?", risposte: ["Di cammello", "Di gatto sacro", "Di faraone", "Di coccodrillo"], giusta: 4 },
];
