// Folhas de sprite pré-renderizadas (ver tools/). R = luz, G = material, A = máscara. A paleta pinta cada cavalo.
import { hex, mul, mix, canvas } from './pixel.js';
import { PELAGENS } from './data.js';
export const YAWS = [0, 7.5, 15, 22.5, 30, 37.5, 45, 52.5, 60, 75, 90, 120, 150, 180], CEL = 144;
export const FOLHAS = { galope: [CEL, 16], scosso: [CEL, 16], chicote: [CEL, 16], largada: [CEL, 8], queda: [CEL + 48, 7], parado: [CEL, 6], retrato: [256, 6] };
export const img = {};
export const carregarImagens = nomes => Promise.all(nomes.map(n => img[n] ? 0 : new Promise((ok, no) => { const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = () => no(Error(n)); i.src = new URL('../img/' + n + '.png', import.meta.url).href; })));
// o: {pelagem, cores:[a,b,c], manta, penacho, cabecada, canela, estrela, meias}
export function cores(o) {
  const P = PELAGENS[o.pelagem], c = hex(P.c), m = hex(P.m), s = hex(P.s), a = hex(o.cores?.[0] || '#a09080'), b = hex(o.cores?.[1] || '#d0c0a0'), pb = hex('#ece2cc'), mt = o.manta && hex(o.manta), l = [];
  l[1] = c; l[2] = mul(c, .82); l[3] = mix(c, [255, 236, 200], .14); l[4] = [74, 62, 56]; l[5] = m; l[6] = mul(c, .52); l[7] = [240, 236, 226]; l[8] = [26, 18, 22]; l[9] = a; l[10] = b; l[11] = pb; l[12] = [226, 170, 128]; l[13] = o.zucchino || a; l[14] = [92, 58, 40];
  const claro = q => q[0] * .3 + q[1] * .59 + q[2] * .11 > 185, pp = q => o.cores?.[q] && hex(o.cores[q]), op = [pp(1), pp(2), pp(0)].filter(q => q && !claro(q)), calca = op[0] || a; // calça sempre numa cor forte da contrada, nunca branca
  l[11] = calca; l[21] = [b, a, pb].find(q => Math.abs(q[0] - calca[0]) + Math.abs(q[1] - calca[1]) + Math.abs(q[2] - calca[2]) > 90) || pb; l[14] = [58, 40, 38];
  l[15] = mt || c; l[20] = mt ? (o.debrum ? hex(o.debrum) : mix(mt, [255, 220, 130], .6)) : c; l[16] = [96, 54, 34]; l[17] = o.penacho ? hex(o.penacho) : null; l[18] = o.canela ? pb : o.meias % 2 ? mix(c, [250, 242, 226], .82) : s; l[19] = o.estrela ? [246, 238, 222] : c; return l;
}
const rampa = (b, r) => { const l = Math.round(r / 255 * 7) / 7, s = [b[0] * .34, b[1] * .27, b[2] * .36]; return l < .62 ? mix(s, b, l / .62) : mix(b, [Math.min(255, b[0] * 1.18 + 51), Math.min(255, b[1] * 1.18 + 43), Math.min(255, b[2] * 1.18 + 26)], (l - .62) / .38); };
const memo = new Map();
export function quadro2D(folha, i, o) { // versão em canvas, para os menus
  const k = folha + i + JSON.stringify(o); let c = memo.get(k); if (c) return c; const [w, col] = FOLHAS[folha], im = img[folha], h = folha === 'retrato' ? 224 : CEL; c = canvas(w, h); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, -(i % col) * w, -Math.floor(i / col) * h); const d = g.getImageData(0, 0, w, h), p = d.data, l = cores(o);
  for (let q = 0; q < p.length; q += 4) { if (p[q + 3] < 128) { p[q + 3] = 0; continue; } const b = l[Math.round(p[q + 1] / 12)]; if (!b) { p[q + 3] = 0; continue; } const x = rampa(b, p[q]); p[q] = x[0]; p[q + 1] = x[1]; p[q + 2] = x[2]; p[q + 3] = 255; }
  g.putImageData(d, 0, 0); if (memo.size > 300) memo.clear(); memo.set(k, c); return c;
}
