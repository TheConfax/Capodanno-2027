/* Canali Supabase Realtime (solo broadcast).
   Si riceve via WebSocket e si invia via HTTP: così i telefoni scrivono alla TV senza essere iscritti
   al suo canale, e le risposte degli altri non li raggiungono e non consumano la quota di messaggi. */

const PROGETTO = "oqddxzymqgvkkzvpkdqv.supabase.co";
const CHIAVE = "sb_publishable_euBd2GH-DAbcOYABr-nr5g_MCcTNP6M";

export const CANALE_TV = "capodanno2027-tv";
export const CANALE_TELEFONI = "capodanno2027-telefoni";
export const canaleTelefono = id => "capodanno2027-telefono-" + id;

/* messaggi: [{ topic, event, payload }]. Fallisce se il server non li accetta. */
export async function invia(messaggi) {
  const r = await fetch(`https://${PROGETTO}/realtime/v1/api/broadcast`, {
    method: "POST",
    headers: { apikey: CHIAVE, "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messaggi }),
  });
  if (!r.ok) throw new Error("invio rifiutato: " + r.status);
}

/* Si iscrive ai canali. pronto() scatta quando sono tutti attivi, anche dopo ogni riconnessione.
   Restituisce la funzione per scollegarsi. */
export function ascolta(canali, { messaggio, pronto, caduta }) {
  const client = new supabase.RealtimeClient(`wss://${PROGETTO}/realtime/v1`, {
    params: { apikey: CHIAVE },
    heartbeatIntervalMs: 10000,
  });
  const attivi = new Set();
  let chiuso = false;
  for (const nome of canali) {
    client.channel(nome)
      .on("broadcast", { event: "*" }, m => { if (!chiuso) messaggio(m.event, m.payload); })
      .subscribe(stato => {
        if (chiuso) return;
        if (stato === "SUBSCRIBED") {
          attivi.add(nome);
          if (attivi.size === canali.length) pronto();
        } else {
          attivi.delete(nome);
          caduta();
        }
      });
  }
  return () => { chiuso = true; client.disconnect(); };
}

/* crypto.randomUUID non esiste sulle pagine http aperte dalla rete locale. */
export function idCasuale() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, "0")).join("");
}

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
