// Desenha a corrida: câmera atrás do cavalo, cavalos, sombras e poeira.
import { gl, P, C, pal, Malha, textura, paleta, camera, rgba } from './gl.js';
import { mundo3, desenharMundo, desenharObjetos, aux } from './mundo3.js';
import { YAWS, FOLHAS, CEL, img, cores } from './horse.js';
import { SALTO } from './race.js';
const TAM = 30.5; let folhas = {}, quadM, din; const g2 = Math.PI / 180;
export function prepararSprites() { for (const k of ['galope', 'scosso', 'chicote', 'queda', 'parado', 'largada']) folhas[k] ||= Object.assign(textura(img[k], { mip: false, rep: false }), { w: img[k].width, h: img[k].height }); quadM ||= new Malha(true); din ||= new Malha(true); }
export const pintar = (vis) => vis.forEach((v, i) => paleta(i, cores(v)));
export class Camera {
  constructor() { this.y = null; this.trem = 0; this.rolo = 0; }
  seguir(T, r, dt, W, H, modo = 0) {
    const ret = H > W, dist = ret ? 80 : 74, back = T.pos(r.s - dist, r.d * .86), fr = T.pos(r.s + 46, r.d * .9), alvo = Math.atan2(fr.y - back.y, fr.x - back.x);
    if (this.y === null) this.y = alvo; let da = alvo - this.y; da = Math.atan2(Math.sin(da), Math.cos(da)); this.y += da * (1 - Math.exp(-dt * 9)); this.trem = Math.max(0, this.trem - dt);
    const q = T.pos(r.s, r.d), x = q.x - Math.cos(this.y) * dist, z = q.y - Math.sin(this.y) * dist, k = this.trem * 9; this.rolo += ((r.vd || 0) * .0007 + da * .12 - this.rolo) * Math.min(1, dt * 5);
    const vel = Math.min(1.3, r.v / 110), b = Math.sin(r.fase * 6.283) * .55 * vel;
    this.f = (ret ? Math.min(H * .7, W * 1.2) : H * 1.12) * (1.04 - vel * .13); this.hor = H * (ret ? .33 : .33);
    return Object.assign(this, { x: x + (Math.random() - .5) * k, z: z + (Math.random() - .5) * k, alt: 37 + b + (Math.random() - .5) * k, yaw: this.y });
  }
}
export function desenhar(c, W, H) { // c: {m, race, vis, cam, po, t, corda, foco}
  const cam = camera({ x: c.cam.x, y: c.cam.alt, z: c.cam.z, yaw: c.cam.yaw, f: c.cam.f, hor: c.cam.hor, rolo: c.cam.rolo }, W, H), m = c.m, T = m.T; gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
  desenharMundo(m, cam, c.t);
  // sombras no chão
  const cx = c.cam.x, cz = c.cam.z, fx = Math.cos(c.cam.yaw), fz = Math.sin(c.cam.yaw), lista = [];
  for (const r of c.race.r) { const q = T.pos(r.s, r.d), dx = q.x - cx, dz = q.y - cz, p = dx * fx + dz * fz; if (p < 12 || p > 1500) continue; lista.push({ r, x: q.x, z: q.y, a: q.a, p, dx, dz }); }
  lista.sort((a, b) => b.p - a.p);
  for (const o of lista) { const co = Math.cos(o.a), si = Math.sin(o.a), L = o.r.st === 'run' ? 11 : 13, w = o.r.st === 'run' ? 4.2 : 7, seg = 10, k = rgba(50, 22, 26, 120), ox = 2.5, oz = -2; for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, pt = t => [o.x + ox + co * Math.cos(t) * L - si * Math.sin(t) * w, 0, o.z + oz + si * Math.cos(t) * L + co * Math.sin(t) * w]; din.vert([o.x + ox, 0, o.z + oz], 0, 0, 0, k); din.vert(pt(a), 0, 0, 0, k); din.vert(pt(b), 0, 0, 0, k); } }
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, aux.branco); din.subir().desenhar(); gl.disable(gl.BLEND);
  desenharObjetos(m, c.t, c.corda);
  // cavalos
  gl.useProgram(C.p); const u = C.u; gl.uniformMatrix4fv(u.vp, false, cam.m); gl.uniform3fv(u.dir, cam.dir); gl.uniform4fv(u.nev, m.nev); gl.uniform2f(u.desl, 0, 0); gl.uniform1i(u.t, 0); gl.uniform1i(u.pal, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pal); gl.activeTexture(gl.TEXTURE0);
  for (const o of lista) {
    const r = o.r, visada = Math.atan2(o.dz, o.dx); let y = (o.a + (r.vd || 0) * .0042 - visada) / g2; y = ((y + 540) % 360) - 180; const esp = y > 0, ya = Math.abs(y); let nome = 'galope', qf = Math.floor((r.fase % 1) * 16), n = 12, ys = YAWS, tam = TAM, base = 0;
    if (r.st !== 'run') { nome = 'queda'; ys = [0, 30, 60, 90, 120, 150, 180]; qf = Math.min(6, Math.floor((r.caiuT || 0) * 11)); if (r.st === 'down' && r.downT < .35) qf = Math.max(0, Math.floor(r.downT * 14)); }
    else if (r.v < 1 && !r.canter) { nome = r.scosso ? 'scosso' : 'parado'; qf = r.scosso ? 3 : Math.floor(c.t * 3 + r.i * 2) % 6; } else if (r.scosso) nome = 'scosso'; else if (r.salto < SALTO) { nome = 'largada'; qf = Math.min(7, Math.floor(r.salto / SALTO * 8)); } else if (r.whipT > 0 && ya < 34) { nome = 'chicote'; ys = YAWS.slice(0, 5); base = r.whipT > .2 ? 0 : 5; }
    let l = 0; ys.forEach((v, i) => { if (Math.abs(v - ya) < Math.abs(ys[l] - ya)) l = i; }); l += base; const f = folhas[nome], [cw, col] = FOLHAS[nome], w = tam * cw / CEL * (1 + .13 * Math.max(0, Math.cos(y * g2))), u0 = (qf % col) * cw / f.w, u1 = u0 + cw / f.w, v0 = l * CEL / f.h, v1 = v0 + CEL / f.h, e = 1e-4;
    const pul = r.st === 'run' ? 0 : 0; quadM.painel(o.x, -tam * .194 + pul, o.z, w, tam, (esp ? u1 : u0) + (esp ? -e : e), v0 + e, (esp ? u0 : u1) + (esp ? e : -e), v1 - e);
    gl.uniform1f(u.fila, r.i); gl.uniform1f(u.pisca, r.inv > 0 && r.quedas && Math.floor(c.t * 12) % 2 ? 1 : 0); gl.bindTexture(gl.TEXTURE_2D, f); quadM.subir().desenhar();
  }
  // poeira
  gl.useProgram(P.p); gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(P.u.corte, .3); gl.bindTexture(gl.TEXTURE_2D, aux.part);
  for (const q of c.po) { const a = Math.max(0, Math.min(1, q.t * 2)) * 200 | 0, k = q.k ? .5 : 0; din.painel(q.x, q.y, q.z, q.r, q.r, k + .01, .01, k + .49, .99, rgba(255, 255, 255, a)); } din.subir().desenhar(); gl.disable(gl.BLEND); gl.depthMask(true);
}
export { mundo3 };
