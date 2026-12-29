// Simulação pura da corrida (sem DOM): roda igual no navegador e nos testes.
import { clamp } from './rng.js';
import { getTrack, HALF } from './track.js';

export const LIM = HALF - 5;
const LX = 17, LY = 7.5;           // contato entre cavalos
const CK = 1.3;                    // a pista cresceu: curvatura normalizada para as regras
const DRIFT = .6;                  // força centrífuga
// o cavalo acompanha sozinho as curvas suaves; as fechadas exigem rédea
export const forca = (v, k) => { const f = DRIFT * v * v * k; return Math.max(f * .3, f - 16); };
export const SALTO = .5; // segundos da arrancada
export const GRAVE = 45, MODERADO = 20;
export const PENAL_FALSA = 1.1;

export class Race {
  constructor({ pista, voltas, corredores, rng, jogador = -1, vence = -1 }) {
    this.track = getTrack(pista); this.voltas = voltas; this.rng = rng; this.jogador = jogador; this.vence = vence; // vence: a história já decidiu quem chega na frente
    this.t = 0; this.fase = 'canape'; this.ev = []; this.chegada = []; this.fimT = null;
    this.tSolta = 1.8 + rng() * 2.2; this.falsa = false; this.solo = corredores.length === 1;
    this.dist = voltas * this.track.len;
    const n = corredores.length;
    this.r = corredores.map((c, i) => {
      const st = c.stats, pos = c.pos ?? i, rinc = n >= 9 && pos === n - 1, fila = Math.floor(pos / 5), col = pos % 5;
      const e = c.ef || {}, g = k => clamp(st[k] + (e[k] || 0), 0, 120);
      return {
        i, c, s: rinc ? -160 : -14 - fila * 36, d: rinc ? 0 : 46 - col * 23 - (fila % 2 ? 6 : 0), v: 0, vd: 0, sta: 100, risk: 0, hurt: 0, boost: 0, lesao: 0,
        top: (94 + g('vel') * .37) * (.86 + .14 * (c.saude ?? 100) / 100), acc: 34 + g('arr') * .5, fol: g('fol'), lat: 54 + g('cur') * .36, res: g('res'),
        queda: clamp(e.queda || 0, 0, .7), risco: clamp(e.risco || 0, 0, .7), forca: 1 + (e.forca || 0), remonta: clamp(e.remonta || 0, 0, .8),
        st: 'run', scosso: false, downT: 0, inv: 0, atraso: 0, whipT: 0, fase: rng() * 6, quedas: 0, chicotadas: 0,
        ai: { faixa: 42 - rng() * 70, audacia: .5 + rng() * .5, dia: .955 + rng() * .08, susto: 4 + rng() * 14, whipCd: 2 + rng() * 5, reac: .1 + rng() * .4 }, tf: null, rinc,
        inp: { gal: false, dir: 0, whip: false },
      };
    });
  }
  torcer(i) { const r = this.r[i]; r.animo = Math.min(1, (r.animo || 0) + .13); }
  vSegura(r) { const k = Math.max(this.track.kappa(r.s + r.v * .3), this.track.kappa(r.s + r.v * .8)) * CK; return Math.sqrt((r.lat + 16) / (DRIFT * Math.max(k, .0004))); }
  emit(tipo, r, x) { this.ev.push({ tipo, i: r ? r.i : -1, x }); }

  step(dt, inp) {
    this.t += dt;
    const p = this.r[this.jogador];
    if (this.fase === 'canape') {
      if (p && inp?.gal && !this.falsa && this.t > .5) { this.falsa = true; p.atraso = PENAL_FALSA; this.emit('falsa', p); }
      for (const r of this.r) if (r.rinc && this.t > this.tSolta - .8) { r.s += 45 * dt; r.canter = true; r.fase += 1.8 * dt; }
      if (this.t >= this.tSolta) { this.fase = 'corrida'; this.t0 = this.t; for (const r of this.r) { r.inv = 1.3; if (r !== p) r.atraso = r.ai.reac; } this.emit('solta'); }
      return;
    }
    for (const r of this.r) {
      if (r.st === 'out') { r.v = 0; if (r.downT > 0) r.downT -= dt; continue; }
      if (r === p && r.tf === null) { r.inp.gal = !!inp.gal; r.inp.dir = clamp(inp.dir || 0, -1, 1); r.inp.whip = !!inp.whip; }
      else this.pilotar(r, dt);
      this.mover(r, dt);
    }
    this.colisoes(dt);
    if (this.fimT === null && this.chegada.length) this.fimT = this.t;
    const vivos = this.r.filter(r => r.tf === null && r.st !== 'out');
    if (this.fase === 'corrida') {
      const pf = p ? (p.tf !== null || p.st === 'out') : true;
      if ((!vivos.length && !(p && p.tf !== null && this.t - p.tf < 2.2)) || (p ? (pf && (p.st === 'out' || this.t - p.tf > 2.2)) || (this.fimT && this.t - this.fimT > 25) : this.chegada.length >= Math.min(3, this.r.length) && this.t - this.fimT > 2.5) || this.t > 400) this.fase = 'fim';
    }
  }

  // fase = passadas do galope; salto = tempo desde a arrancada. A cadência varia pouco com a velocidade, como num cavalo de verdade.
  passada(r, dt) {
    if (r.v < 1) { r.salto = undefined; return; }
    if (r.salto === undefined) r.salto = r.canter ? SALTO : 0;
    if (r.salto < SALTO) { r.salto += dt; if (r.salto >= SALTO) r.fase = Math.ceil(r.fase) + .95; } else r.fase += (1.65 + .75 * Math.min(1.25, r.v / 110)) * dt;
  }
  // a corrida da história: o escolhido fica no meio do grupo e dispara na segunda metade
  roteiro(r) { const f = this.r[this.vence]; if (!f) return 1; const fim = f.s / this.dist; if (r === f) { let g = -1e9; for (const o of this.r) if (o !== f && o.st !== 'out') g = Math.max(g, o.s - f.s); return fim < .5 ? (g > 40 ? 1.08 : g < -10 ? .93 : 1) : g > -30 ? 1.2 : 1; } return fim > .5 && r.s > f.s - 12 ? 1 - .38 * Math.min(1, (fim - .5) * 2.6) : 1; }
  mover(r, dt) {
    if (r.i === this.vence) r.inv = Math.max(r.inv, .2);
    if (r.inv > 0) r.inv -= dt;
    if (r.whipT > 0) r.whipT -= dt;
    if (r.st === 'down') {
      r.v = Math.max(0, r.v - 160 * dt); r.s += r.v * dt; r.downT -= dt;
      if (r.downT <= 0) { r.st = 'run'; r.inv = 1.8; r.v = 25; r.salto = 0; this.emit('levanta', r); }
      return;
    }
    if (r.atraso > 0) { r.atraso -= dt; return; }
    const kr = this.track.kappa(r.s), k = kr * CK, fim = r.tf !== null;
    if (r.inp.whip && r.whipT <= .05 && !r.scosso && !fim) this.chicote(r);
    if (r.st !== 'run') return;
    const gal = r.inp.gal && !fim;
    const top = r.top * (r === this.r[this.jogador] ? 1 : r.ai.dia * this.elastico(r)) * (1 + r.boost) * this.roteiro(r) * (1 + .055 * (r.animo || 0)) * (r.sta <= 0 ? .78 : 1) * (1 - r.lesao) * (r.scosso ? .985 : 1) * (fim ? .5 : 1);
    if (gal || fim) { r.v += (r.v < top ? r.acc * (1.15 - r.v / (top * 1.05)) * (1 + r.boost * 6) * (r.v < 60 ? 1.4 : 1) : -40) * dt; r.sta -= 3.1 / (.62 + r.fol / 90) * dt; }
    else { r.v -= 34 * dt; r.sta += (8 + r.fol * .05) * dt; }
    r.v = Math.max(gal ? 0 : 38, r.v); if (!gal && r.v < 39 && this.t - this.t0 < 1) r.v = 0;
    r.sta = clamp(r.sta, 0, 100);
    r.boost = Math.max(0, r.boost - .085 * dt);
    r.risk = Math.max(0, r.risk - 3 * dt); if (r.animo) r.animo = Math.max(0, r.animo - .42 * dt);
    // lateral: rédea contra a força que joga para fora
    const alvo = r.inp.dir * r.lat * clamp(r.v / 60, 0, 1);
    r.vd += (alvo - r.vd) * Math.min(1, 9 * dt);
    r.d += (r.vd - forca(r.v, k)) * dt;
    r.s += r.v / (1 - r.d * kr) * dt;
    this.passada(r, dt);
    if (r.d > LIM) { r.d = LIM; r.vd = Math.min(0, r.vd); r.v *= 1 - .5 * dt; }
    if (r.d < -LIM) {
      r.d = -LIM;
      if (r.v > 84 && k > .0045 && r.inv <= 0) this.cair(r, 'muro'); else { r.v *= 1 - 1.1 * dt; r.vd = Math.max(0, r.vd); }
    }
    const f = this.r[this.vence]; if (f && f !== r && f.tf === null && r.s > this.dist - 3) { r.s = this.dist - 3; this.preso = (this.preso || 0) + 1; }
    if (r.tf === null && r.s >= this.dist) { r.tf = this.t; this.chegada.push(r.i); this.emit('chega', r, this.chegada.length); }
  }

  // mantém o grupo perto do jogador
  elastico(r) { const p = this.r[this.jogador]; if (!p || p.tf !== null) return 1; const g = r.s - p.s; return g > 60 ? 1 - Math.min(.045, (g - 60) / 5000) : g < -90 ? 1 + Math.min(.03, (-g - 90) / 6000) : 1; }

  chicote(r) {
    r.whipT = .32; r.chicotadas++;
    r.boost = Math.min(.36, r.boost + .1 * r.forca);
    r.sta -= 3.5; r.risk = Math.min(100, r.risk + 13 * (1 - r.risco) * (1.15 - r.res / 300));
    this.emit('chicote', r);
    if (r.risk > 55 && this.rng() < (r.risk - 55) / 150) {
      const d = (7 + this.rng() * 8) * (1.2 - r.res / 200) * (1 - r.risco);
      r.hurt += d; r.lesao = Math.min(.25, r.lesao + .05); this.emit('distende', r, d);
      if (r.risk > 88 && this.rng() < .3) this.cair(r, 'exausto'); else if (r.hurt >= 60) this.sair(r);
    }
  }
  cair(r, motivo) {
    if (r.st !== 'run' || r.tf !== null || r.i === this.vence) return;
    const dano = (6 + r.v * .1) * (.7 + this.rng() * .6) * (1 + r.risk / 100) * (1 - r.queda) * (1.2 - r.res / 220);
    r.hurt += dano; r.quedas++; r.boost = 0; r.st = 'down'; r.vd = 0; r.caiuT = 0;
    r.downT = 1.9 * (1 - r.remonta * .6);
    this.emit('queda', r, motivo);
    if (r.hurt >= 60) this.sair(r);
    else if (r.i !== this.jogador) { if (this.rng() < .4) { r.scosso = true; r.downT = 1.1; } else if (this.rng() < .3) this.sair(r); }
  }
  sair(r) { r.st = 'out'; r.downT = 3; r.v = 0; this.emit('fora', r); }

  // distância longitudinal com sinal (b à frente de a > 0), na mesma volta ou em voltas diferentes
  gap(a, b) { const L = this.track.len; let g = (b.s - a.s) % L; if (g > L / 2) g -= L; if (g < -L / 2) g += L; return g * (1 - (a.d + b.d) / 2 * this.track.kappa(a.s)); }

  colisoes(dt) {
    const R = this.r;
    for (const r of R) { r.tocou = false; if (r.caiuT !== undefined && r.st !== 'run') r.caiuT += dt; }
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i], b = R[j];
      if (a.tf !== null || b.tf !== null || a.inv > 0 || b.inv > 0) continue;
      if ((a.st === 'out' && a.downT <= 0) || (b.st === 'out' && b.downT <= 0)) continue;
      if (a.st !== 'run' && b.st !== 'run') continue;
      const h = i === this.jogador ? .86 : 1, g = this.gap(a, b), dd = b.d - a.d;
      if (Math.abs(dd) >= LY * h || Math.abs(g) >= LX * h) continue;
      // cavalo caído na frente ou batida forte por trás: queda na hora
      const forte = a.st !== 'run' || b.st !== 'run' || Math.abs(a.v - b.v) > 42; if (!a.toque && !b.toque) this.emit('toque', a, b.i);
      a.tocou = b.tocou = true; const lado = dd >= 0 ? 1 : -1; a.d -= lado * 16 * dt; b.d += lado * 16 * dt; a.v *= 1 - .35 * dt; b.v *= 1 - .35 * dt;
      a.toque = (a.toque || 0) + dt; b.toque = (b.toque || 0) + dt;
      if (forte || Math.min(a.toque, b.toque) > .32) { a.toque = b.toque = 0; if (a.st === 'run') this.cair(a, 'toque'); if (b.st === 'run') this.cair(b, 'toque'); }
    }
    for (const r of R) if (!r.tocou) r.toque = Math.max(0, (r.toque || 0) - dt * 1.2);
  }

  pilotar(r, dt) {
    const T = this.track, a = r.ai, inp = r.inp; inp.whip = false;
    const k0 = T.kappa(r.s) * CK, k1 = Math.max(k0, T.kappa(r.s + r.v * .45) * CK, T.kappa(r.s + r.v * .9) * CK);
    const vs = Math.sqrt((r.lat + 16) / (DRIFT * Math.max(k1, .0005))) * (.95 + a.audacia * .16);
    inp.gal = r.v < vs && !(r.sta < 6 && k1 > .004);
    if (r.sta < 12 && k1 < .004) a.pausa = 1.1;
    if (a.pausa > 0) { a.pausa -= dt; inp.gal = false; }
    let alvo = k1 > .0045 ? 44 - (r.i % 3) * 13 : a.faixa, livre = true;
    // desvia de quem está à frente e respeita quem está ao lado
    let bi = 0, bo = 0;
    a.susto -= dt; if (a.susto < -.8) a.susto = 5 + this.rng() * 11; // de vez em quando o fantino se distrai
    for (const o of this.r) {
      const humano = o.i === this.jogador; // com o jogador, os adversários nunca se distraem
      if (o === r || (a.susto < 0 && !humano) || o.tf !== null || (o.st === 'out' && o.downT <= 0)) continue;
      const g = this.gap(r, o), dd = o.d - r.d, ad = Math.abs(dd), dv = r.v - o.v;
      if (g > 0 && g < 38 + Math.max(0, dv) * 1.3 && ad < 13) {
        livre = false;
        const lado = o.d > 8 ? -1 : o.d < -14 ? 1 : (dd > 0 ? -1 : 1);
        alvo = o.d + lado * 17;
        if (alvo > LIM) alvo = o.d - 17;
        if (alvo < -LIM + 6) alvo = o.d + 17;
        if (g < 27 && dv > -4 && ad < 10) inp.gal = false;
        if (g < 44 && dv > 30) inp.gal = false;
      }
      const esp = humano ? 20 : 15;
      if (Math.abs(g) < 27) { if (dd > 0 && dd < esp) bi = Math.max(bi, esp - dd); if (dd <= 0 && dd > -esp) bo = Math.max(bo, esp + dd); }
    }
    let quer = clamp((alvo - r.d) / 9, -1, 1);
    const comp = forca(r.v, k0) / r.lat; quer = clamp(quer + comp, -1, 1);
    if (bi > 0) quer = Math.min(quer, comp - bi / 9);
    if (bo > 0) quer = Math.max(quer, bi > 0 ? comp : comp + bo / 9);
    if (bi > 4 && bo > 0 || bi > 7) inp.gal = inp.gal && (r.i + Math.floor(this.t)) % 2 === 0;
    inp.dir = clamp(quer, -1, 1);
    a.whipCd -= dt;
    const fim = this.dist - r.s < T.len * .35;
    if (a.whipCd <= 0 && livre && k1 < .004 && r.sta > (fim ? 8 : 30) && r.risk < (fim ? 62 : 38) * (.6 + a.audacia * .6)) { inp.whip = true; a.whipCd = (fim ? .7 : 2.2) + this.rng() * 2.5; }
  }

  ordem() {
    return this.r.slice().sort((a, b) => (a.tf ?? 1e9) - (b.tf ?? 1e9) || (a.tf !== null && b.tf !== null ? this.chegada.indexOf(a.i) - this.chegada.indexOf(b.i) : 0) || (a.st === 'out') - (b.st === 'out') || b.s - a.s);
  }
  posicao(i) { return this.ordem().findIndex(r => r.i === i) + 1; }
}
export function simular(cfg, dt = 1 / 30) { const r = new Race({ ...cfg, jogador: -1 }); while (r.fase !== 'fim') { r.step(dt); r.ev.length = 0; } return r; }
