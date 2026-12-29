// Cavalo "pré-renderizado" à moda de 1994: modelo 3D de esferas convertido em sprite pixelado com luz em degraus.
import { hex, mul, mix, bayer, canvas, Pix } from './pixel.js';
import { PELAGENS } from './data.js';
export const DIRS = 24, FRAMES = 8, EL = .7;
const INK = [24, 14, 20];

function modelo(o, fr) {
  const S = [], P = PELAGENS[o.pelagem], c = hex(P.c), m = hex(P.m), so = hex(P.s);
  const add = (x, y, z, r, col, tag) => S.push([x, y, z, r, col, tag]);
  const cap = (a, b, ra, rb, col, tag) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / Math.max(.45, Math.min(ra, rb) * .5))); for (let i = 0; i <= n; i++) { const t = i / n; add(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, ra + (rb - ra) * t, col, tag); } };
  const ph = fr / FRAMES * Math.PI * 2, parado = o.pose === 'parado', caido = o.pose === 'caido';
  const bob = parado || caido ? 0 : Math.sin(ph) * 1.2, pit = parado || caido ? 0 : Math.cos(ph) * .9;
  const zb = 11.5 + bob;
  cap([-6, 0, zb + pit], [5.5, 0, zb - pit + .3], 4.1, 3.8, c, 'corpo');
  add(-6.5, 0, zb + pit + .3, 4.3, c, 'corpo'); add(6.5, 0, zb - pit + .6, 3.7, c);
  const hx = parado ? 11 : 12.5, hz = (parado ? 20.5 : 18.5) + bob - pit * 1.3;
  cap([7.5, 0, zb + 2 - pit], [hx, 0, hz], 2.9, 1.9, c);
  cap([hx, 0, hz], [hx + 4.4, 0, hz - 2.6], 1.9, 1.15, c);
  if (o.estrela) add(hx + 2.2, 0, hz - .1, .9, [240, 230, 210]);
  add(hx + 4.6, 0, hz - 2.9, 1.15, mul(c, .6));
  add(hx - .8, 1, hz + 2, .75, c); add(hx - .8, -1, hz + 2, .75, c);
  add(hx + 1.3, 1.6, hz + .1, .5, INK); add(hx + 1.3, -1.6, hz + .1, .5, INK);
  cap([5.6, 0, zb + 4 - pit], [hx - 1.4, 0, hz + 1.7], 1.2, 1, m);
  const w = parado ? Math.sin(ph) * .8 : Math.sin(ph + 1) * 1.6;
  if (parado) cap([-10.3, 0, zb + 1.5], [-12, w, 4.5], 1.3, .9, m); else { cap([-10.3, 0, zb + 2 + pit], [-14, w * .5, zb + 1.6], 1.3, 1.4, m); cap([-14, w * .5, zb + 1.6], [-17.5, w, zb - 1], 1.4, .7, m); }
  // patas: galope em quatro tempos
  const fas = [0, .5, 2.9, 3.4];
  [[6.2, 2], [6.2, -2], [-6.8, 2.1], [-6.8, -2.1]].forEach(([x, y], i) => {
    const tr = i > 1, z0 = zb - 2.5 + (tr ? pit : -pit); let kn, ft;
    if (parado) { kn = [x + (tr ? -1 : 0), y, 5.4]; ft = [x + (tr ? -.4 : 0), y, 1.1]; }
    else if (caido) { kn = [x + (tr ? -2 : 3), y, 6 + i % 2]; ft = [x + (tr ? 1.5 : 6), y, 3 + i % 2 * 2]; }
    else { const a = ph + fas[i], sw = Math.sin(a), up = Math.max(0, Math.cos(a)); kn = [x + sw * 4.4 + (tr ? -.8 : .6), y, 6 + up * 2.2]; ft = [x + sw * 8 - (up > 0 ? up * 2.6 : 0) + (tr ? -.8 : .4), y, 1.1 + up * 4.4]; }
    cap([x, y, z0], kn, tr ? 2.1 : 1.7, 1.15, c); cap(kn, ft, 1.05, .8, i === (o.meias ?? 1) || i === 2 ? so : mix(c, m, .55));
    add(ft[0] + .3, ft[1], ft[2] - .4, 1, [40, 30, 28]);
  });
  if (o.cabecada) { const k = hex(o.cabecada); add(hx + .9, 0, hz + .55, 1.55, k); add(hx + 3.2, 0, hz - 1.6, 1.42, k); }
  if (o.penacho) { const k = hex(o.penacho); add(hx - .1, 0, hz + 2.6, 1.1, k); add(hx - .9, 0, hz + 3.9, 1.2, k); add(hx - 2, 0, hz + 4.6, .9, k); }
  if (o.canela) for (const s of S) if (s[2] > 2 && s[2] < 5 && s[3] < 1.1 && s[5] !== 'corpo' && Math.abs(s[1]) > 1.8 && Math.abs(s[1]) < 2.4) s[4] = hex('#e8dcc0');
  if (o.fantino) {
    const j1 = hex(o.fantino[0]), j2 = hex(o.fantino[1]), pele = [222, 164, 120], b = bob * .7;
    for (const y of [3.7, -3.7]) { cap([-.8, y * .8, zb + 2.6], [2.6, y, zb + .6], 1.35, 1.15, [238, 230, 212]); cap([2.6, y, zb + .6], [.6, y, zb - 3], 1.05, .8, [70, 44, 34]); }
    cap([-1.4, 0, zb + 5], [1.6, 0, zb + 10 + b], 2.1, 2.5, j1); cap([-1.1, 1.3, zb + 6], [1.6, 2, zb + 9.6 + b], 1.4, 1.3, j2);
    for (const y of [2.6, -2.6]) cap([1.8, y, zb + 10 + b], [6.6, y * .6, zb + 6.2], 1.15, .95, y > 0 ? j2 : j1);
    add(6.9, 1.4, zb + 6, .9, pele); add(6.9, -1.4, zb + 6, .9, pele);
    add(3.1, 0, zb + 13.6 + b, 2, pele); add(2.8, 0, zb + 14.6 + b, 2.25, j1); add(4.4, 0, zb + 14.5 + b, 1.2, j2);
  }
  if (caido) for (const s of S) { const z = s[2]; s[2] = 4.3 + s[1] * .9; s[1] = z - 9; }
  return S;
}

export function render(o, dir, fr, esc = 1) {
  const W = Math.round(54 * esc), H = Math.round(48 * esc), cx = W / 2, gy = Math.round(31 * esc);
  const p = new Pix(W, H), zb = new Float32Array(W * H).fill(-1e9), a = dir / DIRS * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
  const manta = o.manta ? hex(o.manta) : null, tons = esc > 1.5 ? 7 : 5;
  for (const [x, y, z, r, col, tag] of modelo(o, fr)) {
    const wx = x * ca - y * sa, wy = x * sa + y * ca, sx = cx + wx * esc, sy = gy + (wy * EL - z * .74) * esc, dp = wy * .72 + z * .7, R = r * esc;
    for (let py = Math.floor(sy - R); py <= sy + R; py++) for (let px = Math.floor(sx - R); px <= sx + R; px++) {
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const u = (px + .5 - sx) / R, v = (py + .5 - sy) / R, q = u * u + v * v; if (q > 1) continue;
      const n = Math.sqrt(1 - q), D = dp + n * r, k = py * W + px; if (D <= zb[k]) continue; zb[k] = D;
      let b = col; if (manta && tag === 'corpo' && Math.abs(x) < 7 && z + r * (n * .7 - v * .7) > z + r * .22) b = Math.abs(x) > 5.6 ? mul(manta, .6) : manta;
      let l = .5 + .52 * Math.max(-.2, -u * .42 - v * .66 + n * .6) + (bayer(px, py) - .5) * .12; l = Math.round(l * tons) / tons;
      p.set(px, py, l > .95 ? mix(b, [255, 246, 220], (l - .95) * .8) : mul(b, l + .06));
    }
  }
  const src = p.d.slice(), op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!op(x, y) && (op(x + 1, y) || op(x - 1, y) || op(x, y + 1) || op(x, y - 1))) p.set(x, y, INK);
  return p.toCanvas();
}
const cache = new Map();
export function sprite(o, dir, fr, esc = 1) {
  dir = ((dir % DIRS) + DIRS) % DIRS;
  const k = [o.pelagem, o.fantino, o.manta, o.penacho, o.cabecada, o.canela, o.pose, o.estrela, o.meias, dir, fr, esc].join('|');
  let c = cache.get(k); if (!c) { if (cache.size > 6000) cache.clear(); cache.set(k, c = render(o, dir, fr, esc)); }
  return c;
}
export const dirDe = a => Math.round(a / (Math.PI * 2) * DIRS);

let sombraC; export function sombra() { if (sombraC) return sombraC; const p = new Pix(36, 18); for (let y = 0; y < 18; y++) for (let x = 0; x < 36; x++) { const u = (x - 17.5) / 17, v = (y - 8.5) / 8; if (u * u + v * v < 1 && (x + y) % 2) p.set(x, y, [40, 20, 14]); } return sombraC = p.toCanvas(); }

// Fantino a pé/caído
export function boneco(cor1, cor2, deitado) {
  const p = new Pix(12, 14), a = hex(cor1), b = hex(cor2), s = [222, 164, 120];
  if (deitado) { p.rect(1, 8, 4, 3, a); p.rect(4, 8, 3, 3, b); p.rect(7, 9, 4, 2, [238, 230, 212]); p.rect(0, 8, 2, 3, s); }
  else { p.rect(4, 1, 4, 2, a); p.rect(4, 3, 4, 2, s); p.rect(3, 5, 6, 4, a); p.rect(6, 5, 3, 4, b); p.rect(4, 9, 2, 4, [238, 230, 212]); p.rect(7, 9, 2, 4, [238, 230, 212]); }
  return p.toCanvas();
}
