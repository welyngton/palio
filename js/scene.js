// Cena do menu: Siena ao entardecer com o cavalo do jogador.
import { Pix, mix, mul, bayer, hex } from './pixel.js';
import { palazzo } from './world.js';
import { mulberry } from './rng.js';
import { sprite, sombra } from './horse.js';

let fundo = null, fk = '';
function pintar(W, H, hor) {
  const p = new Pix(W, H), r = mulberry(1687), ceu = ['#2b1a3c', '#5d2747', '#a63c3e', '#e2703a', '#f6b052', '#fbe08e'].map(hex);
  for (let y = 0; y < hor; y++) for (let x = 0; x < W; x++) { const t = Math.pow(y / hor, .9) * (ceu.length - 1), i = Math.min(ceu.length - 1, Math.floor(t + bayer(x, y) - .02)); p.set(x, y, ceu[i]); }
  const sx = W * .72, sy = hor - 34; for (let y = -24; y <= 24; y++) for (let x = -24; x <= 24; x++) if (x * x + y * y < 560) p.set(sx + x, sy + y, y > 0 && y % 5 < y / 7 ? ceu[4] : [255, 243, 196]);
  for (let k = 0; k < 7; k++) { const cx = r() * W, cy = hor * (.15 + r() * .5), w = 24 + r() * 50; for (let j = 0; j < 5; j++) for (let i = -w; i < w; i++) if (Math.abs(i) < w * (1 - Math.abs(j - 3) / 4) + (r() * 8 - 4)) p.set(cx + i, cy + j, j < 2 ? [250, 178, 110] : [178, 74, 76]); }
  const serra = (b, a, f, c) => { for (let x = 0; x < W; x++) { const h = b + Math.sin(x * f + b) * a + Math.sin(x * f * 2.3 + 1) * a * .4; for (let y = Math.round(hor - h); y < H; y++) p.set(x, y, c); } };
  serra(34, 9, .018, [150, 66, 78]); serra(22, 8, .026, [112, 52, 66]);
  // casario
  for (let c = 0; c < 2; c++) for (let x = -10; x < W + 10;) { const w = 14 + r() * 20, h = (c ? 12 : 26) + r() * 22, k = c ? .8 : .6, y = hor - (c ? 0 : 6); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y - j, mul([190, 92, 62], k - (i < 3 ? -.14 : 0) - (i > w - 4 ? .12 : 0))); for (let j = 0; j < 5; j++) for (let i = -1 - 0; i < w + 1; i++) p.set(x + i, y - h - j, mul([150, 58, 44], k + .1 - j * .03)); for (let i = 4; i < w - 5; i += 7) for (let j = 7; j < h - 4; j += 10) p.rect(x + i, y - h + j, 3, 4, r() < .42 ? [255, 214, 120] : [66, 32, 44]); x += w + 1; }
  const e = Math.min(1, Math.max(.6, W / 420), (hor - 20) / 290); palazzo(p, W * .34, hor + 2, e);
  // chão de tufo
  for (let y = hor; y < H; y++) for (let x = 0; x < W; x++) { const t = (y - hor) / (H - hor); let c = mix([206, 140, 84], [120, 62, 46], Math.floor(t * 5 + bayer(x, y)) / 5); p.set(x, y, r() < .012 ? mul(c, .8) : c); }
  for (let x = 0; x < W; x += 1) { for (let j = 0; j < 7; j++) p.set(x, hor + j - 2, mul([128, 74, 48], j < 2 ? 1.2 : (x % 19 < 2 ? .6 : .9))); }
  for (let x = 2; x < W; x += 3 + r() * 3) { const c = pickCor(r); p.rect(x, hor - 5, 2, 3, c); p.rect(x, hor - 7, 2, 2, [214, 158, 116]); }
  return p.toCanvas();
}
const pickCor = r => [[141, 58, 44], [201, 162, 74], [230, 220, 196], [75, 93, 122], [90, 107, 60]][Math.floor(r() * 5)];

export function desenharCena(g, W, H, t, cavalo, frac = .62) {
  const hor = Math.round(H * frac), k = W + 'x' + H + 'x' + hor; if (k !== fk) { fundo = pintar(W, H, hor); fk = k; }
  g.drawImage(fundo, 0, 0);
  if (!cavalo) return;
  const esc = Math.max(2, Math.min(4, Math.round(Math.min(W / 95, (H - hor) / 26, hor / 48) * 2) / 2)), chao = Math.min(H - 6, hor + (H - hor) * .62);
  const cx = W * .56, fr = Math.floor(t * (cavalo.pose === 'parado' ? 3 : 11)) % 8, s = sprite(cavalo, 1, fr, esc);
  g.globalAlpha = 1; g.drawImage(sombra(), Math.round(cx - 21 * esc), Math.round(chao - 5 * esc), Math.round(42 * esc), Math.round(12 * esc));
  g.drawImage(s, Math.round(cx - s.width / 2), Math.round(chao - 31 * esc));
}
