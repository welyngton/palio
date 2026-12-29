import { hex, mul, bayer } from './pixel.js';
const TIJ = hex('#a9502f'), TIJ2 = hex('#c87244'), PEDRA = hex('#e4d3ae');
function merlao(p, x, y, w, c) { for (let i = 0; i < w; i += 7) { p.rect(x + i, y - 5, 4, 5, c); p.rect(x + i + 3, y - 5, 1, 5, mul(c, .7)); } }
function trifora(p, x, y, k) { p.rect(x - k, y - 2 * k, 15 * k, 15 * k, mul(PEDRA, .9)); p.rect(x, y, 13 * k, 12 * k, TIJ2); for (let i = 0; i < 3; i++) { p.rect(x + k + i * 4 * k, y + 3 * k, 3 * k, 9 * k, [46, 28, 34]); p.rect(x + 2 * k + i * 4 * k - (k >> 1), y + 2 * k, k * 1.5, k, [46, 28, 34]); p.rect(x + k * 3.6 + i * 4 * k, y + 3 * k, 1, 9 * k, [150, 120, 96]); } p.ball(x + 6.5 * k, y + k * .4, k * 1.6, k * 1.6, [226, 214, 186]); }

export function palazzo(p, cx, y, e = 1) { // Palazzo Pubblico e Torre del Mangia, vistos da praça
  const w = Math.round(300 * e), x = Math.round(cx - w / 2), h = Math.round(92 * e), cw = Math.round(118 * e), ch = Math.round(130 * e);
  const bloco = (X, W, H) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ped = j < 34 * e, c = ped ? PEDRA : TIJ2; let l = .84 + (bayer(X + i, j) - .5) * .08 - (i > W - 5 ? .14 : 0); if (!ped && j % 4 === 0) l -= .05; if (ped && (j % 7 === 0 || (i + (Math.floor(j / 7) % 2) * 6) % 12 === 0)) l -= .08; p.set(X + i, y - j, mul(c, l)); } p.rect(X, y - Math.round(35 * e), W, 2, mul(PEDRA, .7)); p.rect(X, y - H, W, 3, mul(TIJ, .7)); merlao(p, X, y - H, W, mul(TIJ2, .9)); };
  bloco(x, w, h); bloco(Math.round(cx - cw / 2), cw, ch);
  for (let i = 0; i < 12; i++) { const X = x + 9 + i * (w - 14) / 12; p.rect(X, y - 22 * e, 12 * e, 22 * e, mul(PEDRA, .62)); p.rect(X + e, y - 19 * e, 10 * e, 19 * e, [58, 34, 32]); p.ball(X + 6 * e, y - 19 * e, 5 * e, 4 * e, [58, 34, 32]); p.rect(X + 5.6 * e, y - 19 * e, 1, 19 * e, [110, 70, 50]); }
  for (let i = 0; i < 12; i++) { const X = x + 7 + i * (w - 14) / 12; trifora(p, X, y - 58 * e, e); if (h > 80) trifora(p, X, y - 82 * e, e); if (i > 3 && i < 8) trifora(p, X, y - 112 * e, e); }
  p.ball(cx, y - 122 * e, 7 * e, 7 * e, [40, 80, 170]); p.ball(cx, y - 122 * e, 4 * e, 4 * e, [240, 210, 90], .9); // trigrama de São Bernardino
  const tx = Math.round(x + 6), tw = Math.round(22 * e), th = Math.round(222 * e);
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) p.set(tx + i, y - j, mul(TIJ, .98 - i / tw * .34 + (j % 5 === 0 ? -.05 : 0) + (bayer(i, j) - .5) * .08));
  const ty = y - th; // coroamento de travertino
  const A = 26 * e, B = 22 * e; for (let j = 0; j < A; j++) { const q = Math.min(6 * e, Math.floor(j / 2)); for (let i = -q; i < tw + q; i++) p.set(tx + i, ty - j, mul(PEDRA, 1.04 - (i + q) / (tw + q * 2) * .34 - (j < 10 * e && (i + 40 * e) % (5 * e) < e ? .3 : 0))); }
  merlao(p, tx - 6 * e, ty - A, tw + 12 * e, PEDRA);
  for (let j = 0; j < B; j++) for (let i = 4 * e; i < tw - 4 * e; i++) p.set(tx + i, ty - A - j, mul(PEDRA, (i < 8 * e || i > tw - 9 * e || j > 14 * e) ? 1 - i / tw * .3 : .25));
  p.rect(tx + 3 * e, ty - 50 * e, tw - 6 * e, 3 * e, mul(PEDRA, .8)); p.ball(tx + tw / 2, ty - 39 * e, 4 * e, 5 * e, [170, 134, 66]); p.rect(tx + tw / 2, ty - 60 * e, e, 11 * e, [60, 40, 40]);
  p.ball(tx + tw / 2, y - 100 * e, 8 * e, 8 * e, [240, 232, 208], .85); p.line(tx + tw / 2, y - 100 * e, tx + tw / 2 + 4 * e, y - 104 * e, [40, 30, 30]);
  const cx2 = tx + tw + 1; p.rect(cx2 - 4 * e, y - 36 * e, 32 * e, 36 * e, mul(PEDRA, 1.04)); for (const k of [0, 14]) { p.rect(cx2 + k * e, y - 24 * e, 10 * e, 24 * e, [66, 40, 38]); p.ball(cx2 + (k + 5) * e, y - 24 * e, 5 * e, 5 * e, [66, 40, 38]); } p.rect(cx2 - 6 * e, y - 40 * e, 36 * e, 4 * e, mul(PEDRA, .8));
}
