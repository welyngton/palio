// Monta as três pistas em 3D de baixa resolução.
import * as X from './tex.js';
import { gl, P, Malha, textura, cinza, rgba } from './gl.js';
import { getTrack, HALF } from './track.js';
import { mulberry } from './rng.js';
const cache = {}, T_ = {}; const tex = (k, f, o) => T_[k] ||= textura(f(), o);
export const aux = { get part() { return tex('part', X.particulas); }, get branco() { return tex('branco', X.branco); }, get plantas() { return tex('plantas', X.plantas, { rep: false }); } };
export function mundo3(tipo) {
  if (cache[tipo]) return cache[tipo];
  const T = getTrack(tipo), campo = tipo === 'campo', r = mulberry(campo ? 11 : tipo === 'villa' ? 23 : 37), G = [], O = [], SOL = [-.75, .66]; // sol baixo a oeste
  const at = (s, d, y = 0) => { const q = T.pos(s, d); return [q.x, y, q.y]; }, luz = (s, k = .3) => { const a = T.pos(s, 0).a; return Math.max(.74, .93 + k * (-Math.sin(a) * SOL[0] + Math.cos(a) * SOL[1]) * .3); };
  const chao = (t, f) => { const m = new Malha(); f(m); G.push({ t, m: m.subir() }); }, obj = (t, f, o = {}) => { const m = new Malha(); f(m); O.push({ t, m: m.subir(), ...o }); };
  const N = Math.round(T.len / 8), ds = T.len / N, anel = (m, d0, y0, d1, y1, uS, v0, v1, cor = () => 1, cond) => { for (let i = 0; i < N; i++) { const s = i * ds, e = s + ds; if (cond && !cond(s)) continue; m.quad(at(s, d0, y0), at(e, d0, y0), at(e, d1, y1), at(s, d1, y1), s / uS, v0, e / uS, v1, cinza(cor(s)), cinza(cor(e))); } };
  const R = 1500, piso = (m, u, cor, y = 0) => { for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) { const a = R / 6; m.quad([i * a, y, j * a + a], [i * a + a, y, j * a + a], [i * a + a, y, j * a], [i * a, y, j * a], i * a / u, j * a / u, (i + 1) * a / u, (j + 1) * a / u, cor); } };
  if (campo) chao(tex('tufo2', X.terra), m => piso(m, 128, rgba(180, 130, 110))); else chao(tex(tipo + 'g', () => X.grama(tipo === 'villa' ? [104, 146, 62] : [168, 160, 80])), m => piso(m, 90, rgba(255, 255, 255)));
  // miolo da praça
  const cy = campo ? -170 : 0; if (campo) chao(tex('tijolo', X.tijolo), m => { for (let i = 0; i < N; i++) { const a = at(i * ds, HALF), b = at((i + 1) * ds, HALF), c = [0, 0, cy]; for (const q of [a, b, c]) m.vert(q, q[0] / 34, q[2] / 34, 0, cinza(q === c ? .9 : 1)); } });
  if (campo) chao(aux.branco, m => { for (let k = 1; k < 9; k++) { const a = Math.PI * k / 9; let mel = null, mb = 9; for (let s = 0; s < T.len; s += 6) { const q = at(s, HALF + 4), d = Math.abs(Math.atan2(q[2] - cy, q[0]) - a); if (d < mb) { mb = d; mel = q; } } const n = [-Math.sin(a) * 2.4, 0, Math.cos(a) * 2.4], c0 = [Math.cos(a) * 30, 0, cy + Math.sin(a) * 30]; m.quad([c0[0] - n[0], 0, c0[2] - n[2]], [mel[0] - n[0], 0, mel[2] - n[2]], [mel[0] + n[0], 0, mel[2] + n[2]], [c0[0] + n[0], 0, c0[2] + n[2]], 0, 0, 1, 1, rgba(240, 226, 196)); } });
  // pista
  chao(tex(campo ? 'tufo' : 'terra', campo ? X.tufo : X.terra), m => { const F = [-HALF - 2, -HALF + 7, -HALF + 26, 0, HALF - 8, HALF + 2]; for (let k = 0; k < 5; k++) for (let i = 0; i < N; i++) { const s = i * ds, e = s + ds, c = (q, d) => { const l = luz(q, 1), somb = campo && l < .8 && d < -HALF + 20 ? .74 : 1; return cinza((Math.abs(d) > HALF - 1 ? .72 : 1) * somb); }; const a = at(s, F[k]), b = at(e, F[k]), C = at(e, F[k + 1]), D = at(s, F[k + 1]); m.vert(a, s / 100, F[k] / 100, 0, c(s, F[k])); m.vert(b, e / 100, F[k] / 100, 0, c(e, F[k])); m.vert(C, e / 100, F[k + 1] / 100, 0, c(e, F[k + 1])); m.vert(a, s / 100, F[k] / 100, 0, c(s, F[k])); m.vert(C, e / 100, F[k + 1] / 100, 0, c(e, F[k + 1])); m.vert(D, s / 100, F[k + 1] / 100, 0, c(s, F[k + 1])); } });
  chao(aux.branco, m => { for (const [a, b, c] of [[-1.5, 1.5, rgba(250, 244, 226)], [2.4, 3.4, rgba(150, 60, 44)], [-3.4, -2.4, rgba(150, 60, 44)]]) for (let k = 0; k < 10; k++) { const d = -HALF + k * HALF / 5, e = d + HALF / 5; m.quad(at(a, d), at(b, d), at(b, e), at(a, e), 0, 0, 1, 1, c); } });
  // céu
  const ceuT = tex(campo ? 'ceuC' : 'ceuV', () => X.ceu(!campo));
  const ceu = new Malha(); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.28319, b = (i + 1) / 32 * 6.28319, q = 2600; ceu.quad([Math.cos(a) * q, -30, Math.sin(a) * q], [Math.cos(b) * q, -30, Math.sin(b) * q], [Math.cos(b) * q, 1500, Math.sin(b) * q], [Math.cos(a) * q, 1500, Math.sin(a) * q], i / 16, .02, (i + 1) / 16, .995); ceu.quad([Math.cos(a) * q, 1500, Math.sin(a) * q], [Math.cos(b) * q, 1500, Math.sin(b) * q], [Math.cos(b) * q, 7000, Math.sin(b) * q], [Math.cos(a) * q, 7000, Math.sin(a) * q], .5, .02, .5, .02); } ceu.subir();
  const povo = tex('fila', X.fileira), alt = 15.5;
  if (campo) {
    // colunelos e corda
    obj(aux.branco, m => { for (let s = 0; s < T.len; s += 19) { const q = T.pos(s, HALF + 3), c = Math.cos(q.a) * .95, n = Math.sin(q.a) * .95, x = q.x, z = q.y, V = [[x - c + n, z - n - c], [x + c + n, z + n - c], [x + c - n, z + n + c], [x - c - n, z - n + c]]; for (let k = 0; k < 4; k++) { const a = V[k], b = V[(k + 1) % 4]; m.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 9, b[1]], [a[0], 9, a[1]], 0, 0, 1, 1, k === 1 || k === 2 ? rgba(170, 156, 134) : rgba(240, 230, 206)); } m.quad(...V.map(v => [v[0], 9, v[1]]), 0, 0, 1, 1, rgba(255, 248, 230)); } });
    for (const [k, d] of [6.5, 11, 16, 21.5, 28].entries()) obj(povo, m => anel(m, HALF + d, 0, HALF + d, alt, 128 + k * 3, .01, .49, s => (.9 + (k % 2) * .08) * Math.min(1.1, .55 + luz(s + T.len / 2, 1) * .5)), { anim: .5, fase: k });
    // barreira, arquibancada e toldo
    obj(tex('barr', X.barreira), m => anel(m, -HALF - 2, 0, -HALF - 2, 13, 150, .99, .01, s => luz(s, 1)));
    const deg = [150, 98, 62]; obj(aux.branco, m => { for (let k = 0; k < 5; k++) { const d = -HALF - 3 - k * 8, y = 9 + k * 7.5, c = (q, z) => rgba(deg[0] * q * z, deg[1] * q * z, deg[2] * q * z); for (let i = 0; i < N; i++) { const s0 = i * ds, e = s0 + ds, l = luz(s0); m.quad(at(s0, d, y), at(e, d, y), at(e, d - 8, y), at(s0, d - 8, y), 0, 0, 1, 1, c(l, .62)); m.quad(at(s0, d - 8, y), at(e, d - 8, y), at(e, d - 8, y + 7.5), at(s0, d - 8, y + 7.5), 0, 0, 1, 1, c(l, .84)); } } });
    for (let k = 4; k >= 0; k--) obj(povo, m => anel(m, -HALF - 6 - k * 8, 9 + k * 7.5, -HALF - 6 - k * 8, 24 + k * 7.5, 116 + k * 7, .01, .49, s => luz(s) * 1.03), { anim: .5, fase: k + 2 });
    obj(aux.branco, m => { for (let i = 0; i < N; i++) { const s0 = i * ds, e = s0 + ds, l = luz(s0), c = rgba(120 * l, 70 * l, 48 * l); m.quad(at(s0, -HALF - 44, 0), at(e, -HALF - 44, 0), at(e, -HALF - 44, 72), at(s0, -HALF - 44, 72), 0, 0, 1, 1, c); } }); obj(tex('toldo', X.toldo), m => { anel(m, -HALF - 28, 69, -HALF - 46, 78, 32, .98, .02, s => luz(s) * 1.02); });
    // casario
    const longe = q => Math.abs(q.x) > 305 || q.y > 0; const casas = (d, h0, h1, L) => { obj(tex('fach', X.fachadas), m => { for (let s = 0; s < T.len;) { const w = L * (.8 + r() * .5), q = T.pos(s + w / 2, d), h = h0 + r() * (h1 - h0), k = Math.floor(r() * 16), u = (k % 8) / 8, v = (k >> 3) / 2; if (longe(q)) m.quad(at(s, d), at(s + w, d), at(s + w, d, h), at(s, d, h), u + .001, v + .499, u + .124, v + .002, cinza(luz(s, 1))); (casas.t ||= []).push([s, w, d, h, longe(q)]); s += w; } }); };
    casas(-HALF - 58, 118, 176, 46); casas(-HALF - 120, 178, 250, 60);
    obj(tex('telha', X.telha), m => { for (const [s, w, d, h, ok] of casas.t) if (ok) m.quad(at(s - 1.5, d + 5, h - 2), at(s + w + 1.5, d + 5, h - 2), at(s + w, d - 34, h + 22), at(s, d - 34, h + 22), 0, 1, w / 20, 0, cinza(luz(s) * 1.05)); });
    let z = 1e9; for (const q of T.pts) if (Math.abs(q[0]) < 80) z = Math.min(z, q[1]); z -= HALF + 62; const L = 270; obj(tex('praca', X.praca, { rep: false }), m => m.quad([-L, 0, z], [L, 0, z], [L, L * 2, z], [-L, L * 2, z], 0, 0, 1, 1), {});
    // Fonte Gaia
    let zb = -1e9; for (const q of T.pts) zb = Math.max(zb, q[1]); zb -= HALF + 58; obj(aux.branco, m => { const b = (x0, x1, y0, y1, z0, z1, c, c2) => { m.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, 1, c); m.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 0, 1, 1, c2); m.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0, 0, 1, 1, c); m.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], 0, 0, 1, 1, c); }; const pe = rgba(214, 200, 170), pc = rgba(244, 234, 208); b(-42, 42, 0, 9, zb - 22, zb + 6, pe, rgba(92, 170, 196)); b(-46, 46, 0, 24, zb + 6, zb + 11, pc, pc); b(-46, -41, 0, 18, zb - 22, zb + 11, pe, pc); b(41, 46, 0, 18, zb - 22, zb + 11, pe, pc); });
    obj(tex('band', X.bandeiras), m => { let k = 0; for (let s = 8; s < T.len; s += 58, k++) { const q = at(s, -HALF - 30, 74), c = (k * 7) % 17; m.painel(q[0], q[1], q[2], 26, 28, (c + .03) / 17, .002, (c + .99) / 17, .248); } for (let i = 0; i < 24; i++) { const s = r() * T.len, q = at(s, HALF + 14 + r() * 12, 13), c = Math.floor(r() * 17); m.painel(q[0], q[1], q[2], 15, 17, (c + .03) / 17, .002, (c + .99) / 17, .248); } }, { band: 1 });
  } else {
    const cer = tex('cerca', X.cerca); for (const d of [HALF + 3, -HALF - 3]) obj(cer, m => anel(m, d, 0, d, 10, 26, .99, .01, s => luz(s)));
    const den = tipo === 'villa' ? .62 : .42; for (const [k, d] of [-HALF - 9, -HALF - 15, HALF + 9].entries()) obj(povo, m => anel(m, d, 0, d, alt, 128, .01, .49, s => luz(s), s => Math.sin(s * .021 + k * 2) + Math.sin(s * .0067 + k) > 1 - den * 2 || s < 150 || s > T.len - 260), { anim: .5, fase: k });
    obj(tex('band', X.bandeiras), m => { let k = 0; for (let s = 20; s < T.len; s += 95, k++) { const q = at(s, -HALF - 20, 6), c = (k * 7) % 17; m.painel(q[0], q[1], q[2], 24, 26, (c + .03) / 17, .002, (c + .99) / 17, .248); } }, { band: 1 });
    const livre = (x, z, m) => { for (let i = 0; i < T.pts.length; i += 5) if (Math.hypot(T.pts[i][0] - x, T.pts[i][1] - z) < m) return false; return true; }, ig = { cip: [0, .125, 0, 1, 24, 92], oli: [.125, .375, .25, 1, 74, 76], car: [.375, .625, .1, 1, 92, 100], far: [.64, .85, .74, 1, 30, 19] };
    obj(aux.plantas, m => { const pl = (k, x, z, e = 1, l = 1) => { const [a, b, c, d, w, h] = ig[k]; m.painel(x, 0, z, w * e, h * e, a + .002, c, b - .002, d, cinza(l)); };
      for (let i = 0; i < 520; i++) { const a = r() * 6.28, q = 250 + Math.pow(r(), .7) * 1100, x = Math.cos(a) * q * 1.2, z = Math.sin(a) * q; if (!livre(x, z, HALF + 46) || (Math.abs(x) < 420 && Math.abs(z) < 260)) continue; pl(tipo === 'villa' ? (r() < .5 ? 'cip' : 'car') : r() < .3 ? 'cip' : r() < .7 ? 'oli' : 'car', x, z, .8 + r() * .7, .84 + r() * .2); }
      for (let i = 0; i < 40; i++) { const x = (r() - .5) * 560, z = (r() - .5) * 240; if (livre(x, z, HALF + 34)) pl(tipo === 'villa' ? 'cip' : 'far', x, z, .7 + r() * .4); }
      if (tipo === 'villa') for (let s = 0; s < T.len; s += 46) { const q = T.pos(s, -HALF - 34); if (!(q.y < -200 && Math.abs(q.x) < 230)) pl('cip', q.x, q.y, .95 + r() * .2, luz(s)); } });
    if (tipo === 'villa') { let z = 1e9; for (const q of T.pts) z = Math.min(z, q[1]); z -= HALF + 110; obj(tex('vila', X.vila, { rep: false }), m => m.quad([-190, 0, z], [190, 0, z], [190, 190, z], [-190, 190, z], 0, 0, 1, 1)); }
    else { obj(tex('fach', X.fachadas), m => { for (const [x, z, w, h, k] of [[-430, -430, 90, 90, 1], [-345, -436, 60, 130, 4], [120, -470, 120, 84, 9], [470, -350, 80, 100, 12], [-640, 60, 90, 90, 3]]) { const u = (k % 8) / 8, v = (k >> 3) / 2; m.quad([x, 0, z], [x + w, 0, z], [x + w, h, z], [x, h, z], u, v + .499, u + .124, v + .12); m.quad([x, 0, z - 60], [x, 0, z], [x, h, z], [x, h, z - 60], u, v + .499, u + .124, v + .12, cinza(.76)); m.quad([x + w, 0, z - 60], [x + w, 0, z], [x + w, h, z], [x + w, h, z - 60], u, v + .499, u + .124, v + .12, cinza(.9)); } }); obj(tex('telha', X.telha), m => { for (const [x, z, w, h] of [[-430, -430, 90, 90], [-345, -436, 60, 130], [120, -470, 120, 84], [470, -350, 80, 100], [-640, 60, 90, 90]]) { m.quad([x - 5, h - 3, z + 5], [x + w + 5, h - 3, z + 5], [x + w + 5, h + 20, z - 30], [x - 5, h + 20, z - 30], 0, 2, w / 20, 0); for (const q of [x, x + w]) m.quad([q, h - 2, z], [q, h - 2, z - 60], [q, h + 19, z - 31], [q, h + 19, z - 29], 0, 2, 3, 0, cinza(.7)); } }); }
  }
  // canapi (cordas da largada)
  const corda = new Malha(); for (const s of [6, -150]) for (let k = 0; k < 12; k++) { const d = -HALF + k * HALF / 6, e = d + HALF / 6, y = q => 9.5 - Math.sin((q + HALF) / HALF / 2 * Math.PI) * 1.6; for (const w of [0, 3.2]) corda.quad(at(s, d, y(d) - w), at(s, e, y(e) - w), at(s, e, y(e) + 1.1 - w), at(s, d, y(d) + 1.1 - w), 0, 0, 1, 1, w ? rgba(200, 186, 150) : rgba(255, 250, 232)); } corda.subir();
  return cache[tipo] = { T, G, O, ceu, ceuT, corda, nev: campo ? [.96, .84, .66, .00022] : [.93, .88, .74, .00036] };
}
export function desenharMundo(m, cam, t, corda) {
  const { p, u } = P; gl.useProgram(p); gl.uniformMatrix4fv(u.vp, false, cam.m); gl.uniform3fv(u.dir, cam.dir); gl.uniform4f(u.nev, 0, 0, 0, 0); gl.uniform1f(u.corte, 0); gl.uniform1f(u.alfa, 1); gl.uniform2f(u.desl, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.t, 0);
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindTexture(gl.TEXTURE_2D, m.ceuT); m.ceu.desenhar(); gl.uniform4fv(u.nev, m.nev);
  for (const c of m.G) { gl.bindTexture(gl.TEXTURE_2D, c.t); c.m.desenhar(); }
}
export function desenharObjetos(m, t, corda) {
  const { u } = P; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1f(u.corte, .5);
  for (const o of m.O) { gl.uniform2f(u.desl, 0, o.anim ? (Math.floor(t * 3.2 + o.fase * .37) & 1) * o.anim : o.band ? (Math.floor(t * 7) & 3) * .25 : 0); gl.bindTexture(gl.TEXTURE_2D, o.t); o.m.desenhar(); }
  gl.uniform2f(u.desl, 0, 0); if (corda) { gl.bindTexture(gl.TEXTURE_2D, aux.branco); m.corda.desenhar(); }
}
