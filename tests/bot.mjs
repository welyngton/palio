// Jogador simulado (reação humana, sem ver o futuro) para calibrar a dificuldade de cada corrida.
import * as G from '../js/game.js'; import { Race } from '../js/race.js'; import { CORRIDAS, RACAS } from '../js/data.js'; import { mulberry } from '../js/rng.js';
export function correr(l, c, seed, hab = 1) {
  const r = new Race({ pista: c.pista, voltas: c.voltas, corredores: l, rng: mulberry(seed), jogador: 0 }), T = r.track, p = r.r[0], mot = {}; let fila = [];
  while (r.fase !== 'fim') {
    const k = T.kappa(p.s + p.v * .7) * 1.3, k0 = T.kappa(p.s) * 1.3; let alvo = k > .0055 ? 32 : 8, gal = !(k > .0065 && p.v > 88 + hab * 10) && !(p.sta < 5);
    for (const o of r.r) { if (o === p || o.tf !== null) continue; const g = r.gap(p, o); if (g > -10 && g < 60 * hab + 15 && Math.abs(o.d - p.d) < 14 && (o.st !== 'out' || o.downT > 0)) { alvo = o.d + (o.d > 5 ? -20 : 20); if (g < 32 && p.v > o.v) gal = false; } }
    fila.push({ gal, dir: Math.abs(alvo - p.d) < 5 ? (k0 > .006 ? 1 : 0) : Math.sign(alvo - p.d), whip: k < .005 && p.risk < 40 && p.sta > 25 && r.t % 1 < .03 });
    const i = fila.length > 13 ? fila.shift() : { gal: false, dir: 0 }; if (r.fase === 'canape') i.gal = false; r.step(1 / 60, i); for (const e of r.ev) if (e.tipo === 'queda' && e.i === 0) mot[e.x] = (mot[e.x] || 0) + 1; r.ev.length = 0;
  }
  const o = r.ordem(); return { mot, pos: p.st === 'out' ? 99 : o.indexOf(p) + 1, quedas: p.quedas, hurt: p.hurt, t: p.tf && p.tf - r.t0 };
}
if (process.argv[1].endsWith('bot.mjs')) for (const [ci, ri, tr] of [[0, 0, 0], [0, 0, 12], [1, 1, 4], [1, 2, 0], [2, 2, 10], [2, 3, 8], [3, 4, 8], [3, 5, 6], [4, 5, 16], [4, 6, 12]]) {
  G.semente(9); const N = 60; let v = 0, pod = 0, q = 0, gr = 0; const m = {}; for (let i = 0; i < N; i++) { const e = G.novoJogo('bruco'); e.dinheiro = 9999; const c = G.comprar(e, e.mercado[ri].id); for (const k in c.stats) c.stats[k] = Math.min(RACAS[ri].teto, c.stats[k] + tr); const x = correr(G.escalar(e, CORRIDAS[ci]), CORRIDAS[ci], i); v += x.pos === 1; for (const k in x.mot) m[k] = (m[k] || 0) + x.mot[k]; pod += x.pos <= 3; q += x.quedas; gr += x.hurt >= 45; }
  console.log(CORRIDAS[ci].id.padEnd(11), RACAS[ri].id.padEnd(10), '+' + tr, 'vence', (v / N * 100 | 0) + '%', 'pódio', (pod / N * 100 | 0) + '%', 'quedas', (q / N).toFixed(1), 'graves', (gr / N * 100 | 0) + '%', JSON.stringify(m));
}
