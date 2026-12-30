/* Server locale per le prove: node prova/server.js
   Con --blind la TV apre una prova alla cieca: niente soluzioni, punti e classifiche. */

import { createServer } from "node:http";
import { createSocket } from "node:dgram";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const PORTA = 8027;
const CIECA = process.argv.includes("--blind");
const CARTELLA = fileURLToPath(new URL("..", import.meta.url));
const TIPI = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".wasm": "application/wasm" };

/* L'indirizzo della scheda che va verso internet: con più schede (VPN, macchine virtuali) è quella giusta.
   connect su UDP non invia niente. */
const indirizzo = await new Promise(ok => {
  const s = createSocket("udp4");
  s.connect(53, "1.1.1.1", () => { ok(s.address().address); s.close(); });
});

createServer(async (req, res) => {
  /* Il QR ricalca l'indirizzo della pagina TV: da localhost si passa a quello di rete. */
  if (/^(localhost|127\.)/.test(req.headers.host)) {
    return res.writeHead(302, { Location: `http://${indirizzo}:${PORTA}${req.url}` }).end();
  }
  const { pathname, searchParams } = new URL(req.url, "http://x");
  if (CIECA && pathname === "/tv.html" && !searchParams.has("blind")) {
    return res.writeHead(302, { Location: "/tv.html?blind=1", "Cache-Control": "no-store" }).end();
  }
  const percorso = decodeURIComponent(pathname);
  const file = normalize(join(CARTELLA, percorso.endsWith("/") ? percorso + "index.html" : percorso));
  try {
    if (!file.startsWith(CARTELLA) || file.includes(sep + ".")) throw new Error("fuori dal sito");
    const dati = await readFile(file);
    res.writeHead(200, { "Content-Type": TIPI[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" }).end(dati);
  } catch {
    res.writeHead(404).end();
  }
}).listen(PORTA, "0.0.0.0", () => {
  console.log(`TV:       http://${indirizzo}:${PORTA}/tv.html${CIECA ? "  (prova alla cieca)" : ""}`);
  console.log(`Telefoni: http://${indirizzo}:${PORTA}/`);
  console.log(`Regia:    http://${indirizzo}:${PORTA}/index.html?regia=1`);
});
