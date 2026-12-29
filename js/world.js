// Cenários das três pistas, pintados pixel a pixel uma única vez.
import { Pix, hex, mix, mul, bayer } from './pixel.js';
import { getTrack, HALF } from './track.js';
import { mulberry, pick } from './rng.js';
import { CONTRADAS } from './data.js';
import { EL } from './horse.js';

const PELES = ['#dca67a', '#c98d62', '#e8b98e'].map(hex);
const ROUPAS = ['#8d3a2c', '#c9a24a', '#e6dcc4', '#4b5d7a', '#5a6b3c', '#a85a34', '#d9c08c', '#6b4a6e', '#b03a3a', '#efe6d2'].map(hex);
const TIJ = hex('#a9502f'), TIJ2 = hex('#c06a40'), TELHA = hex('#b9552f'), PEDRA = hex('#d9c7a4');

function pessoa(p, x, y, r) { const c = pick(r, ROUPAS), s = pick(r, PELES); p.set(x, y - 3, r() < .4 ? mul(c, .6) : [60, 36, 24]); p.set(x + 1, y - 3, r() < .4 ? mul(c, .6) : [60, 36, 24]); p.set(x, y - 2, s); p.set(x + 1, y - 2, mul(s, .85)); p.set(x, y - 1, c); p.set(x + 1, y - 1, mul(c, .8)); p.set(x, y, mul(c, .8)); p.set(x + 1, y, mul(c, .6)); }
function cipreste(p, x, y, h, r) { p.rect(x - 1, y - 4, 3, 5, [70, 44, 30]); const w = h * .15; for (let j = 0; j < h; j++) { const t = j / h, k = w * Math.sin(Math.PI * Math.min(1, t * .8 + .2)) * 1.25; for (let i = -k; i <= k; i++) { const l = .62 - i / (k + 1) * .28 + (r() - .5) * .22; p.set(x + i, y - 3 - h + j, mul([62, 104, 58], Math.round(l * 6) / 6 + .1)); } } }
function arvore(p, x, y, s, r, c = [96, 130, 56]) { p.rect(x - 1, y - s * .7, 3, s * .7, [84, 54, 34]); for (let k = 0; k < 5; k++) p.ball(x + (r() - .5) * s, y - s * (.9 + r() * .5), s * .55, s * .45, c); }

function casa(p, x, y, w, h, r, luz = 1) { // y = base
  const c = pick(r, [TIJ, TIJ2, hex('#c98a5a'), hex('#b8744a'), hex('#d2a574')]), rf = Math.round(9 + r() * 7);
  x = Math.round(x - w / 2); y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let l = (.8 + (bayer(i, j) - .5) * .1 - (i > w * .82 ? .16 : 0) + (r() < .06 ? -.08 : 0)) * luz; p.set(x + i, y - j, mul(c, l)); }
  for (let j = 0; j < rf; j++) for (let i = -2; i < w + 2; i++) p.set(x + i, y - h - j, mul(TELHA, (((i + (j >> 1)) % 3 ? .98 : .72) - j / rf * .2) * luz));
  for (let i = -2; i < w + 2; i++) p.set(x + i, y - h + 1, mul(c, .4));
  const nx = Math.max(1, Math.floor(w / 13)), ny = Math.max(1, Math.floor(h / 17));
  for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const wx = x + (a + .5) * w / nx - 2, wy = y - h + 6 + b * 16; if (wy > y - 8) continue; p.rect(wx, wy, 5, 8, [52, 30, 30]); if (r() < .5) { p.rect(wx - 2, wy, 2, 8, [74, 104, 78]); p.rect(wx + 5, wy, 2, 8, [74, 104, 78]); } p.rect(wx - 1, wy + 8, 7, 1, PEDRA); if (r() < .16) p.rect(wx, wy + 8, 5, 6, hex(pick(r, CONTRADAS).cores[0])); }
}
function merlao(p, x, y, w, c) { for (let i = 0; i < w; i += 7) { p.rect(x + i, y - 5, 4, 5, c); p.rect(x + i + 3, y - 5, 1, 5, mul(c, .7)); } }
function trifora(p, x, y) { p.rect(x - 1, y - 2, 15, 15, mul(PEDRA, .9)); p.rect(x, y, 13, 12, TIJ2); for (let k = 0; k < 3; k++) { p.rect(x + 1 + k * 4, y + 3, 3, 9, [46, 28, 34]); p.set(x + 2 + k * 4, y + 2, [46, 28, 34]); } p.rect(x + 5, y - 1, 3, 2, [30, 24, 30]); }

export function palazzo(p, cx, y, e = 1) { // Palazzo Pubblico e Torre del Mangia, vistos da praça
  const w = Math.round(300 * e), x = Math.round(cx - w / 2), h = Math.round(92 * e), cw = Math.round(118 * e), ch = Math.round(130 * e);
  const bloco = (X, W, H) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ped = j < 34 * e, c = ped ? PEDRA : TIJ2; let l = .84 + (bayer(X + i, j) - .5) * .08 - (i > W - 5 ? .14 : 0); if (!ped && j % 4 === 0) l -= .05; if (ped && (j % 7 === 0 || (i + (Math.floor(j / 7) % 2) * 6) % 12 === 0)) l -= .08; p.set(X + i, y - j, mul(c, l)); } p.rect(X, y - Math.round(35 * e), W, 2, mul(PEDRA, .7)); p.rect(X, y - H, W, 3, mul(TIJ, .7)); merlao(p, X, y - H, W, mul(TIJ2, .9)); };
  bloco(x, w, h); bloco(Math.round(cx - cw / 2), cw, ch);
  for (let i = 0; i < 12; i++) { const X = x + 9 + i * (w - 14) / 12; p.rect(X, y - 22, 11, 22, mul(PEDRA, .6)); p.rect(X + 1, y - 20, 9, 20, [58, 34, 32]); p.rect(X + 3, y - 23, 5, 3, mul(PEDRA, .6)); }
  for (let i = 0; i < 12; i++) { const X = x + 7 + i * (w - 14) / 12; trifora(p, X, y - 58 * e); if (h > 80) trifora(p, X, y - 82 * e); if (i > 3 && i < 8) trifora(p, X, y - 108 * e); }
  p.ball(cx, y - 122 * e, 7, 7, [40, 80, 170]); p.ball(cx, y - 122 * e, 4, 4, [240, 210, 90], .9); // trigrama de São Bernardino
  const tx = Math.round(x + 6), tw = Math.round(22 * e), th = Math.round(222 * e);
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) p.set(tx + i, y - j, mul(TIJ, .98 - i / tw * .34 + (j % 5 === 0 ? -.05 : 0) + (bayer(i, j) - .5) * .08));
  const ty = y - th; // coroamento de travertino
  for (let j = 0; j < 26; j++) { const g = Math.min(6, Math.floor(j / 2)); for (let i = -g; i < tw + g; i++) p.set(tx + i, ty - j, mul(PEDRA, 1.04 - (i + g) / (tw + g * 2) * .34 - (j < 10 && (i + 40) % 5 === 0 ? .3 : 0))); }
  merlao(p, tx - 6, ty - 26, tw + 12, PEDRA);
  for (let j = 0; j < 22; j++) for (let i = 4; i < tw - 4; i++) p.set(tx + i, ty - 26 - j, mul(PEDRA, (i < 8 || i > tw - 9 || j > 14) ? 1 - i / tw * .3 : .25));
  p.rect(tx + 3, ty - 50, tw - 6, 3, mul(PEDRA, .8)); p.ball(tx + tw / 2, ty - 41, 4, 5, [150, 120, 60]); p.rect(tx + tw / 2, ty - 62, 1, 12, [60, 40, 40]);
  p.ball(tx + tw / 2, y - 100 * e, 7, 7, [235, 225, 200], .8); p.line(tx + tw / 2, y - 100 * e, tx + tw / 2 + 3, y - 100 * e - 3, [40, 30, 30]);
  const cxp = tx + tw + 1; p.rect(cxp - 4, y - 34, 32, 34, mul(PEDRA, 1.02)); for (const k of [0, 14]) { p.rect(cxp + k, y - 24, 9, 24, [66, 40, 38]); p.rect(cxp + k + 2, y - 27, 5, 3, [66, 40, 38]); } p.rect(cxp - 6, y - 38, 36, 4, mul(PEDRA, .8));
}

const cache = {};
export function mundo(tipo) {
  if (cache[tipo]) return cache[tipo];
  const T = getTrack(tipo), r = mulberry(tipo.length * 977 + 5), OX = 650, OY = tipo === 'campo' ? 490 : 400, W = 1300, H = tipo === 'campo' ? 930 : 760;
  const p = new Pix(W, H), campo = tipo === 'campo', at = (s, d) => { const q = T.pos(s, d); return [q.x + OX, q.y * EL + OY, q.a]; };
  const anel = d => { const o = []; for (let s = 0; s < T.len; s += 6) o.push(at(s, d)); return o; };
  const bandeiras = [];
  // chão de fora
  const fora = campo ? [146, 96, 70] : tipo === 'villa' ? [120, 146, 72] : [156, 158, 78];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = Math.sin(x * .021 + y * .013) * .5 + Math.sin(x * .007 - y * .03) * .5; p.set(x, y, mul(fora, .92 + Math.round((n * .5 + bayer(x, y) - .5) * 3) * .045)); }
  if (!campo) { // lavouras
    for (let k = 0; k < 26; k++) { const x = r() * W, y = r() * H, w = 60 + r() * 90, h = 26 + r() * 34, c = pick(r, tipo === 'villa' ? [[104, 134, 64], [136, 156, 80]] : [[206, 172, 82], [178, 138, 74], [128, 142, 66], [218, 190, 100]]), sk = (r() - .5) * 50; p.poly([[x, y], [x + w, y + 6], [x + w + sk, y + h], [x + sk, y + h - 6]], (X, Y) => mul(c, (Y + (X >> 3)) % 4 ? 1 : .84)); }
  }
  // interior
  if (campo) {
    const g = [OX, (-190 + 74) * EL + OY];
    p.poly(anel(HALF + 3), (x, y) => { const a = Math.atan2((y - g[1]) / EL, x - g[0]), q = (a / Math.PI * 9), f = Math.abs(q - Math.round(q)), R = Math.hypot((y - g[1]) / EL, x - g[0]); if (R > 20 && f * R * .35 < 1.1 && Math.round(q) > 0 && Math.round(q) < 9) return mul(PEDRA, .95); const b = ((x + y * 2) % 6 === 0 || y % 3 === 0) ? .9 : 1; return mul([190, 96, 62], b * (.94 + (r() - .5) * .08)); });
  } else p.poly(anel(HALF + 3), (x, y) => mul(tipo === 'villa' ? [130, 160, 78] : [186, 170, 90], .95 + (bayer(x, y) - .5) * .12 + (r() < .03 ? -.12 : 0)));
  // pista de tufo
  const terra = campo ? [222, 178, 112] : tipo === 'villa' ? [208, 176, 130] : [198, 152, 98];
  for (let s = 0; s < T.len; s += .7) for (let d = -HALF - 1; d <= HALF; d += .7) { const [x, y] = at(s, d), n = Math.sin(s * .02 + d * .3) * .5 + Math.sin(d * .9 + Math.sin(s * .01) * 4) * .5; let l = 1 + Math.round((n * .4 + bayer(x | 0, y | 0) - .5) * 2.4) * .035; if (Math.abs(d) > HALF - 5) l -= .08; p.set(x, y, mul(terra, l)); }
  for (let k = 0; k < 2600; k++) { const [x, y] = at(r() * T.len, (r() - .5) * 98); p.set(x, y, mul(terra, .8)); if (r() < .5) p.set(x + 1, y, mul(terra, .8)); }
  // linha de largada
  for (let d = -HALF; d < HALF; d += .5) for (let k = 0; k < 5; k++) { const [x, y] = at(-k, d); p.set(x, y, (Math.floor(d / 6) + (k > 2)) % 2 ? [246, 238, 218] : [70, 40, 34]); }
  // borda interna: colunelos de pedra ou cerca
  const obj = [];
  for (let s = 0; s < T.len; s += campo ? 17 : 26) { const [x, y] = at(s, HALF + 3); obj.push([y, () => { const c = campo ? [236, 226, 204] : [120, 78, 46]; p.rect(x - 1, y - 7, 3, 8, c); p.rect(x + 1, y - 7, 1, 8, mul(c, .7)); if (campo) p.rect(x - 1, y - 9, 3, 2, mul(c, .85)); }]); }
  if (!campo) for (let s = 0; s < T.len; s += .8) for (const d of [HALF + 3, -HALF - 3]) { const [x, y] = at(s, d); p.set(x, y - 5, [150, 100, 60]); p.set(x, y - 4, [104, 66, 40]); }
  // público no interior
  const nInt = campo ? 2700 : 420;
  for (let k = 0; k < nInt; k++) { const s = r() * T.len, d = HALF + 9 + Math.pow(r(), campo ? 1.5 : 2.2) * (campo ? 78 : 34); if (T.kappa(s) * d > .92) continue; const [x, y] = at(s, d); obj.push([y, () => pessoa(p, x | 0, y | 0, r)]); }
  if (campo) {
    // arquibancadas de madeira (palchi)
    for (let s = 0; s < T.len; s += .7) for (let d = 0; d < 40; d += .7) { const [x, y, a] = at(s, -HALF - 2 - d), sobe = d * .32; const deg = Math.floor(d / 7); let c = d < 4 ? [118, 72, 44] : mul([170, 116, 72], d % 7 < 1.6 ? .62 : .92 - deg * .02); if (d < 4 && Math.floor(s / 9) % 2) c = [138, 86, 52]; p.set(x, y - sobe + (Math.cos(a) < 0 ? sobe * 1.4 : 0), c); }
    for (let s = 0; s < T.len; s += 2.6) for (let k = 0; k < 5; k++) if (r() < .84) { const d = 7 + k * 7, [x, y, a] = at(s + r() * 2, -HALF - 2 - d), sobe = d * .32, Y = y - sobe + (Math.cos(a) < 0 ? sobe * 1.4 : 0); obj.push([Y, () => pessoa(p, x | 0, Y | 0, r)]); }
    for (let s = 10, k = 0; s < T.len; s += 62, k++) { const [x, y] = at(s, -HALF - 40); bandeiras.push({ x: x - OX, y: y - OY - 8, c: CONTRADAS[k % 17].id }); }
    const casas = [];
    for (const [d, passo] of [[-112, 44], [-140, 46], [-172, 46], [-206, 48], [-242, 50], [-280, 52], [-320, 54], [-360, 56], [-400, 58], [-440, 60]]) for (let s = r() * 30; s < T.len; s += passo * (.8 + r() * .4) / (1 - Math.min(0, d) * 0)) { const q = T.pos(s, d), x = q.x + OX, h = 44 + r() * 42, nb = Math.max(0, -Math.cos(q.a)); let y = q.y * EL + OY; if (Math.abs(q.x) < 215 && q.y < 0) continue; y += nb * (h + 16); if (q.y < 0) y -= 6; casas.push([y, () => casa(p, x, y, 40 + r() * 26, h, r)]); }
    for (let k = 0; k < 130; k++) { const x = r() * W, y = 40 + r() * (OY - 330); casas.push([y, () => casa(p, x, y + 40, 40 + r() * 30, 34 + r() * 30, r, .9)]); }
    casas.sort((a, b) => a[0] - b[0]).forEach(c => c[1]());
    const topo = at(0, 0); let my = 1e9; for (const q of T.pts) if (Math.abs(q[0]) < 60) my = Math.min(my, q[1]);
    palazzo(p, OX, Math.round((my - HALF - 40) * EL + OY - 14));
    // Fonte Gaia
    let by = -1e9; for (const q of T.pts) by = Math.max(by, q[1]); const fy = Math.round((by - HALF - 34) * EL + OY);
    obj.push([fy + 9, () => { p.rect(OX - 30, fy - 14, 60, 22, mul(PEDRA, 1.02)); p.rect(OX - 26, fy - 5, 52, 11, [78, 150, 178]); for (let i = 0; i < 26; i++) p.set(OX - 25 + r() * 50, fy - 4 + r() * 9, [170, 214, 224]); p.rect(OX - 30, fy + 6, 60, 4, mul(PEDRA, .75)); for (let i = 0; i < 5; i++) p.rect(OX - 25 + i * 12, fy - 12, 4, 6, mul(PEDRA, .7)); }]);
  } else {
    const livre = (x, y, m) => { for (let i = 0; i < T.pts.length; i += 6) { const q = T.pts[i]; if (Math.hypot(q[0] + OX - x, (q[1] * EL + OY - y) / EL) < m) return false; } return true; };
    for (let k = 0; k < 520; k++) { const s = r() * T.len, d = -HALF - 9 - r() * 22, [x, y] = at(s, d); obj.push([y, () => pessoa(p, x | 0, y | 0, r)]); }
    for (let s = 20, k = 0; s < T.len; s += 150, k++) { const [x, y] = at(s, -HALF - 30); bandeiras.push({ x: x - OX, y: y - OY, c: CONTRADAS[(k * 3) % 17].id }); }
    if (tipo === 'villa') {
      const y = OY - 236, x = OX; obj.push([y, () => { for (let j = 0; j < 86; j++) for (let i = -110; i < 110; i++) p.set(x + i, y - j, mul(j > 80 || j < 3 || j === 42 ? PEDRA : [226, 176, 120], (i > 100 ? .76 : .94) + (bayer(i + 200, j) - .5) * .06)); for (let j = 0; j < 14; j++) for (let i = -114 + j; i < 114 - j; i++) p.set(x + i, y - 86 - j, mul(TELHA, (i + 300) % 3 ? .95 : .7)); for (let i = 0; i < 9; i++) for (const q of [12, 54]) { p.rect(x - 98 + i * 23, y - q - 20, 11, 19, PEDRA); p.rect(x - 96 + i * 23, y - q - 18, 7, 16, [70, 54, 60]); } p.rect(x - 13, y - 34, 26, 34, PEDRA); p.rect(x - 8, y - 28, 16, 28, [80, 48, 38]); p.ball(x, y - 74, 7, 7, [226, 190, 80]); }]);
      for (let k = 0; k < 12; k++) for (const e of [-1, 1]) { const x = OX + e * (150 + k * 40), y = OY - 212 - (k % 2) * 8; obj.push([y, () => cipreste(p, x | 0, y, 50 + r() * 14, r)]); }
      for (let k = 0; k < 9; k++) for (const e of [-1, 1]) { const x = OX + e * (40 + k * 28), y = OY - 26; if (k < 7) { obj.push([y, () => cipreste(p, x | 0, y, 30, r)]); obj.push([y + 58, () => cipreste(p, x | 0, y + 58, 30, r)]); } }
      obj.push([OY + 8, () => { p.ball(OX, OY, 26, 14, PEDRA, .8); p.ball(OX, OY - 2, 21, 10, [84, 156, 184], .9); p.rect(OX - 2, OY - 22, 5, 20, PEDRA); p.ball(OX, OY - 22, 8, 3, PEDRA, .9); }]);
    } else {
      for (let k = 0; k < 9; k++) { const x = OX - 200 + r() * 400, y = OY - 60 + r() * 120; obj.push([y, () => { p.ball(x, y - 8, 11, 9, [220, 180, 84], .7); p.rect(x - 11, y - 3, 22, 4, [170, 130, 60]); }]); }
      for (const [x, y] of [[OX - 180, OY - 236], [OX + 40, OY - 262], [OX + 330, OY - 244], [160, OY - 200]]) obj.push([y, () => { casa(p, x, y, 70, 38, r); casa(p, x + 48, y + 2, 34, 60, r); }]);
    }
    for (let k = 0; k < 220; k++) { const x = r() * W, y = r() * H; if (!livre(x, y, 104) || (Math.hypot((x - OX) / 400, (y - OY) / 150) < 1 && tipo === 'villa')) continue; if (Math.abs(x - OX) < 150 && y < OY - 150 && tipo === 'villa') continue; obj.push([y, () => r() < .35 ? cipreste(p, x | 0, y | 0, 34 + r() * 26, r) : arvore(p, x, y, 11 + r() * 9, r, tipo === 'villa' ? [92, 132, 58] : [130, 144, 70])]); }
  }
  obj.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
  return cache[tipo] = { cv: p.toCanvas(), OX, OY, W, H, T, bandeiras };
}
