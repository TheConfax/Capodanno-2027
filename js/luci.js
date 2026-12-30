/* Luci, fuochi e coriandoli della TV. */

const ORI = ["#fff3cf", "#ffe3a0", "#f6c667", "#e9a83f"];
const FESTA = ["#ffe3a0", "#ff6474", "#56a8ff", "#3ad68a", "#ffffff"];
const caso = (da, a) => da + Math.random() * (a - da);
const uno = lista => lista[Math.floor(Math.random() * lista.length)];

function misura(tela) {
  tela.width = tela.clientWidth;
  tela.height = tela.clientHeight;
  return tela.getContext("2d");
}

/* Cielo fermo: stelle in alto e luci sfocate in basso. */
export function cielo(tela) {
  const c = misura(tela), { width: w, height: h } = tela;
  for (let i = 0; i < 170; i++) {
    c.globalAlpha = caso(.15, .7);
    c.fillStyle = "#dfe6ff";
    c.beginPath();
    c.arc(caso(0, w), caso(0, h * .7), caso(.4, 1.5) * h / 1080, 0, 7);
    c.fill();
  }
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 60; i++) {
    const r = caso(12, 60) * h / 1080, x = caso(0, w), y = h - Math.pow(Math.random(), 2) * h * .26;
    const luce = c.createRadialGradient(x, y, 0, x, y, r);
    luce.addColorStop(0, "#c07a1c");
    luce.addColorStop(.8, "#d08a2a");
    luce.addColorStop(1, "transparent");
    c.globalAlpha = caso(.08, .3);
    c.fillStyle = luce;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
}

/* Insegna di lampadine che compongono il testo. Si ferma da sola quando la tela esce dalla pagina. */
export function insegna(tela, testo) {
  const c = misura(tela), { width: w, height: h } = tela;
  const sagoma = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
  const scrivi = (ctx, corpo) => {
    ctx.font = `800 ${corpo}px "Bodoni Moda"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
  };
  scrivi(sagoma, 100);
  const m = sagoma.measureText(testo);
  const corpo = 100 * Math.min(w * .92 / m.width, h * .84 / m.actualBoundingBoxAscent);
  scrivi(sagoma, corpo);
  const base = h / 2 + sagoma.measureText(testo).actualBoundingBoxAscent / 2;
  sagoma.fillText(testo, w / 2, base);
  const punti = sagoma.getImageData(0, 0, w, h).data;

  const passo = Math.max(5, corpo / 34), lampadine = [];
  for (let y = passo / 2; y < h; y += passo) {
    for (let x = passo / 2; x < w; x += passo) {
      if (punti[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 140) {
        lampadine.push({ x, y, fase: caso(0, 6.28), ritmo: caso(.6, 2.2), colore: ORI[Math.min(3, Math.floor(y / h * 4))] });
      }
    }
  }
  const sfumatura = c.createLinearGradient(0, 0, 0, h);
  sfumatura.addColorStop(0, "#f7dc9a");
  sfumatura.addColorStop(1, "#b9761f");

  let ultimo = 0;
  requestAnimationFrame(function disegna(t) {
    if (!tela.isConnected) return;
    requestAnimationFrame(disegna);
    if (t - ultimo < 50) return;
    ultimo = t;
    c.clearRect(0, 0, w, h);
    scrivi(c, corpo);
    c.globalAlpha = .62;
    c.shadowColor = "#f0a93c";
    c.shadowBlur = corpo / 12;
    c.fillStyle = sfumatura;
    c.fillText(testo, w / 2, base);
    c.shadowBlur = 0;
    for (const l of lampadine) {
      const luce = .5 + .5 * Math.sin(t / 1000 * l.ritmo + l.fase);
      c.globalAlpha = .45 + .55 * luce;
      c.fillStyle = l.colore;
      c.beginPath();
      c.arc(l.x, l.y, passo * (.26 + .12 * luce), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
}

/* Fuochi e coriandoli su una tela sola. La tela lavora solo finché c'è qualcosa in volo. */
export class Festa {
  constructor(tela) {
    this.tela = tela;
    this.scintille = [];
    this.coriandoli = [];
    this.fino = 0;
    this.attiva = false;
  }

  /* secondi: per quanto partono nuovi fuochi. alSecondo: quanti. coriandoli: quanti, tutti subito. */
  lancia({ secondi, alSecondo, coriandoli }) {
    this.c = misura(this.tela);
    this.fino = performance.now() + secondi * 1000;
    this.alSecondo = alSecondo;
    const { width: w, height: h } = this.tela;
    for (let i = 0; i < coriandoli; i++) {
      this.coriandoli.push({
        x: caso(0, w), y: caso(-h, 0), vy: caso(.14, .3) * h, onda: caso(0, 6.28),
        lato: caso(7, 15) * h / 1080, colore: uno(FESTA),
      });
    }
    if (!this.attiva) {
      this.attiva = true;
      this.prima = performance.now();
      this.scoppia();
      requestAnimationFrame(t => this.passo(t));
    }
  }

  ferma() {
    this.fino = 0;
    this.scintille = [];
    this.coriandoli = [];
  }

  scoppia() {
    const { width: w, height: h } = this.tela;
    const x = caso(.08, .92) * w, y = caso(.08, .5) * h, forza = caso(.2, .38) * h, colore = uno(FESTA);
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * 6.283, v = forza * caso(.55, 1);
      this.scintille.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vita: 1, calo: caso(.55, .9), colore: Math.random() < .25 ? "#fff3cf" : colore });
    }
  }

  passo(t) {
    const dt = Math.min(.05, (t - this.prima) / 1000), { c, tela: { width: w, height: h } } = this;
    this.prima = t;
    if (t < this.fino && Math.random() < this.alSecondo * dt) this.scoppia();
    c.clearRect(0, 0, w, h);

    this.scintille = this.scintille.filter(s => (s.vita -= s.calo * dt) > 0);
    c.lineWidth = 2.6 * h / 1080;
    c.lineCap = "round";
    for (const s of this.scintille) {
      s.vx *= 1 - 1.6 * dt;
      s.vy = s.vy * (1 - 1.6 * dt) + .09 * h * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      c.globalAlpha = s.vita;
      c.strokeStyle = s.colore;
      c.beginPath();
      c.moveTo(s.x, s.y);
      c.lineTo(s.x - s.vx * .07, s.y - s.vy * .07);
      c.stroke();
    }

    this.coriandoli = this.coriandoli.filter(k => (k.y += k.vy * dt) < h + 20);
    c.globalAlpha = .9;
    for (const k of this.coriandoli) {
      k.onda += 3 * dt;
      c.save();
      c.translate(k.x + Math.sin(k.onda) * 24, k.y);
      c.rotate(k.onda * .6);
      c.scale(1, Math.cos(k.onda * 1.7));
      c.fillStyle = k.colore;
      c.fillRect(-k.lato / 2, -k.lato / 3, k.lato, k.lato * .66);
      c.restore();
    }
    c.globalAlpha = 1;

    this.attiva = t < this.fino || this.scintille.length > 0 || this.coriandoli.length > 0;
    if (this.attiva) requestAnimationFrame(t => this.passo(t));
    else c.clearRect(0, 0, w, h);
  }
}
