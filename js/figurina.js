/* Dalla foto di un giocatore alla sua figurina: testa ritagliata, bordo bianco e copricapo.
   MediaPipe gira qui sulla TV, così i telefoni non devono scaricarlo. */

import { ImageSegmenter, FaceDetector } from "../lib/mediapipe/vision_bundle.js";

const LATO = 360, BORDO = 7, LATO_FACCIA = 192;
const LIB = "lib/mediapipe/";
const WASM = { wasmLoaderPath: LIB + "vision_wasm_internal.js", wasmBinaryPath: LIB + "vision_wasm_internal.wasm" };

const modello = nome => ({ baseOptions: { modelAssetPath: LIB + nome, delegate: "CPU" }, runningMode: "IMAGE" });

const strumenti = (async () => ({
  persone: await ImageSegmenter.createFromOptions(WASM, { ...modello("selfie_segmenter.tflite"), outputConfidenceMasks: true, outputCategoryMask: false }),
  facce: await FaceDetector.createFromOptions(WASM, modello("blaze_face_short_range.tflite")),
}))();

function tela(larghezza, altezza) {
  const c = document.createElement("canvas");
  c.width = larghezza;
  c.height = altezza;
  return c.getContext("2d");
}

/* foto: data URL. Restituisce { cappello, corona, faccia }, tre data URL quadrati, oppure null se non c'è una faccia.
   faccia è la miniatura per i telefoni, senza copricapo. Se le facce sono tante vale la più grande. */
export async function figurina(foto) {
  const { persone, facce } = await strumenti;
  const img = new Image();
  img.src = foto;
  await img.decode();

  const { detections } = facce.detect(img);
  if (!detections.length) return null;
  const { boundingBox: b, keypoints } = detections.sort((x, y) => y.boundingBox.width - x.boundingBox.width)[0];

  /* La faccia sta in basso: sopra serve posto per il copricapo, anche con la testa inclinata. */
  const scala = LATO * .45 / b.width;
  const dx = LATO / 2 - (b.originX + b.width / 2) * scala, dy = LATO * .71 - (b.originY + b.height / 2) * scala;
  const testa = tela(LATO, LATO);
  testa.setTransform(scala, 0, 0, scala, dx, dy);
  testa.drawImage(ritaglia(img, persone), 0, 0);

  const occhi = keypoints.slice(0, 2)
    .map(p => [p.x * img.naturalWidth * scala + dx, p.y * img.naturalHeight * scala + dy])
    .sort((p, q) => p[0] - q[0]);
  const base = bordata(testa.canvas);
  return { cappello: vesti(base, occhi, cappello), corona: vesti(base, occhi, corona), faccia: miniatura(base) };
}

/* Solo la testa, che nella figurina sta in basso al centro. */
function miniatura(base) {
  const c = tela(LATO_FACCIA, LATO_FACCIA), lato = LATO * .74;
  c.drawImage(base, (LATO - lato) / 2, LATO - lato, lato, lato, 0, 0, LATO_FACCIA, LATO_FACCIA);
  return c.canvas.toDataURL("image/webp", .8);
}

/* La foto con lo sfondo trasparente. */
function ritaglia(img, persone) {
  const esito = persone.segment(img), [m] = esito.confidenceMasks;
  const maschera = tela(m.width, m.height), pixel = maschera.createImageData(m.width, m.height);
  m.getAsFloat32Array().forEach((sicurezza, i) => { pixel.data[i * 4 + 3] = (sicurezza - .5) / .3 * 255; });
  maschera.putImageData(pixel, 0, 0);
  esito.close();
  const persona = tela(img.naturalWidth, img.naturalHeight);
  persona.drawImage(maschera.canvas, 0, 0, img.naturalWidth, img.naturalHeight);
  persona.globalCompositeOperation = "source-in";
  persona.drawImage(img, 0, 0);
  return persona.canvas;
}

function bordata(testa) {
  const c = tela(LATO, LATO);
  for (let a = 0; a < 2 * Math.PI; a += Math.PI / 12) c.drawImage(testa, Math.cos(a) * BORDO, Math.sin(a) * BORDO);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = "#fff";
  c.fillRect(0, 0, LATO, LATO);
  c.globalCompositeOperation = "source-over";
  c.drawImage(testa, 0, 0);
  return c.canvas;
}

/* Il copricapo si disegna in unità pari alla distanza tra gli occhi, con l'origine al centro della sua base. */
function vesti(base, [[x1, y1], [x2, y2]], copricapo) {
  const c = tela(LATO, LATO), unita = Math.hypot(x2 - x1, y2 - y1);
  c.drawImage(base, 0, 0);
  c.translate((x1 + x2) / 2, (y1 + y2) / 2);
  c.rotate(Math.atan2(y2 - y1, x2 - x1));
  c.scale(unita, unita);
  c.translate(0, -1.2);
  c.lineJoin = "round";
  c.lineWidth = .1;
  c.strokeStyle = "#fff";
  copricapo(c);
  return c.canvas.toDataURL("image/webp", .85);
}

function cappello(c) {
  const cono = new Path2D("M-.75 0Q0 .25 .75 0L0 -1.55z");
  c.fillStyle = "#f3b04a";
  c.fill(cono);
  c.save();
  c.clip(cono);
  c.strokeStyle = "#e0394b";
  c.lineWidth = .17;
  for (let y = -1.5; y < .8; y += .42) c.stroke(new Path2D(`M-.8 ${y + .3}L.8 ${y - .3}`));
  c.restore();
  c.stroke(cono);
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(0, -1.55, .17, 0, 2 * Math.PI);
  c.fill();
}

function corona(c) {
  const oro = new Path2D("M-.85 0Q0 .25 .85 0L1 -.95L.48 -.5L0 -1.15L-.48 -.5L-1 -.95z");
  c.fillStyle = "#f7c948";
  c.fill(oro);
  c.stroke(oro);
  for (const [x, y, colore] of [[-.5, -.13, "#4aa5ff"], [0, -.08, "#e0394b"], [.5, -.13, "#36d583"]]) {
    c.fillStyle = colore;
    c.beginPath();
    c.arc(x, y, .12, 0, 2 * Math.PI);
    c.fill();
  }
}
