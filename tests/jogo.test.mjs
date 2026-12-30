import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../js/game.js'; import { CONTRADAS, CORRIDAS, ACESSORIOS } from '../js/data.js'; import { Race, simular, GRAVE } from '../js/race.js'; import { mulberry } from '../js/rng.js'; import { getTrack } from '../js/track.js';

test('17 contradas, rivais simétricos', () => { assert.equal(CONTRADAS.length, 17); for (const c of CONTRADAS) for (const r of c.rival) assert.ok(CONTRADAS.find(x => x.id === r).rival.includes(c.id), c.id + r); });
test('pistas em sentido horário', () => { for (const t of ['campo', 'villa', 'contado']) { const T = getTrack(t); let k = 0; for (let s = 0; s < T.len; s++) k += T.kappa(s); assert.ok(Math.abs(k - Math.PI * 2) < .1, t + k); } });
test('história começa sem cavalo e o ronzino custa mais que o dinheiro inicial', () => { G.semente(1); const e = G.novoJogo('bruco'); assert.equal(e.cavalos.length, 0); assert.ok(e.mercado[0].preco > e.dinheiro); assert.equal(G.comprar(e, e.mercado[0].id), null); });
test('odds das apostas: retorno justo', () => {
  G.semente(7); const e = G.novoJogo('oca'); let v = 0, p = 0, f = 0, nf = 0; const N = 500;
  for (let i = 0; i < N; i++) { const l = G.montarPareo(e), r = simular({ pista: 'campo', voltas: 1, corredores: l, rng: mulberry(i) }), o = r.ordem().map(x => l[x.i]); l.forEach(a => { if (o[0] === a) v += a.vencer; if (a.forma === 2) { nf++; if (o[0] === a) f += a.vencer; } }); }
  console.log('retorno vencer', (v / N / 4).toFixed(2), 'em forma', (f / nf).toFixed(2)); assert.ok(v / N / 4 > .75 && v / N / 4 < 1.15);
});
test('contato derruba os dois cavalos e machuca', () => {
  const cs = [0, 1].map(i => ({ stats: { vel: 40, arr: 40, fol: 40, cur: 40, res: 40 }, pos: i })), r = new Race({ pista: 'campo', voltas: 1, corredores: cs, rng: mulberry(3), jogador: 0 });
  r.fase = 'corrida'; r.t0 = 0; r.r[1].s = r.r[0].s + 5; r.r[1].d = r.r[0].d; r.r.forEach(x => x.v = 90); r.step(1 / 60, {}); assert.equal(r.r[0].quedas, 0, 'primeiro só desequilibra'); for (let i = 0; i < 40; i++) { r.r[1].d = r.r[0].d; r.r[1].s = r.r[0].s + 5; r.step(1 / 60, {}); } assert.equal(r.r[0].quedas, 1); assert.equal(r.r[1].quedas, 1); assert.ok(r.r[0].hurt > 0);
});
test('chicote acelera, mas o excesso machuca', () => {
  const corre = w => { const r = new Race({ pista: 'contado', voltas: 1, corredores: [{ stats: { vel: 40, arr: 40, fol: 80, cur: 60, res: 20 }, pos: 0 }], rng: mulberry(5), jogador: 0 }); let max = 0; for (let i = 0; i < 60 * 14; i++) { r.step(1 / 60, { gal: r.fase !== 'canape', dir: .3, whip: w && i % 25 === 0 }); max = Math.max(max, r.r[0].v); } return { max, hurt: r.r[0].hurt }; };
  const a = corre(false), b = corre(true); assert.ok(b.max > a.max * 1.1, `${a.max} ${b.max}`); assert.equal(a.hurt, 0); assert.ok(b.hurt > 0);
});
test('segundo ferimento grave pode aposentar', () => {
  let ap = 0, um = 0; for (let i = 0; i < 80; i++) { G.semente(i); const e = G.novoJogo('lupa'); e.dinheiro = 999; const c = G.comprar(e, e.mercado[0].id), res = { pos: 4, hurt: GRAVE + 1, quedas: 1, fora: true, ordem: [] }; um += G.concluir(e, CORRIDAS[0], res).aposentado; if (!e.cavalos.length) continue; ap += G.concluir(e, CORRIDAS[0], res).aposentado; } assert.equal(um, 0); assert.ok(ap > 20 && ap < 60, ap);
});
test('treino e vitórias valorizam; vender devolve dinheiro', () => { G.semente(3); const e = G.novoJogo('onda'); e.dinheiro = 2000; const c = G.comprar(e, e.mercado[1].id), v0 = G.valor(c).total; G.treinar(e, c, 'vel'); c.vitorias = 3; G.brilhar(e, c); assert.ok(G.valor(c).total > v0); const d = e.dinheiro, v = G.vender(e, c); assert.equal(e.dinheiro, d + v); assert.equal(e.cavalos.length, 0); });
test('acessórios: compra equipa, ids únicos', () => { assert.equal(new Set(ACESSORIOS.map(a => a.id)).size, ACESSORIOS.length); const e = G.novoJogo('selva'); e.dinheiro = 20000; G.comprar(e, e.mercado[0].id); for (const a of ACESSORIOS) assert.ok(G.comprarAcessorio(e, a.id)); assert.equal(Object.keys(G.ativo(e).acess).length, 9); });
test('sem dinheiro nunca trava a história', () => { const e = G.novoJogo('drago'); e.dinheiro = 0; assert.equal(G.passarSemana(e), 'nonna'); assert.ok(e.dinheiro >= 5); });
test('curva fechada: a fundo sem rédea bate no muro; com rédea e sem galope passa', () => {
  const corre = bom => { const r = new Race({ pista: 'campo', voltas: 1, corredores: [{ stats: { vel: 50, arr: 50, fol: 80, cur: 30, res: 40 }, pos: 2 }], rng: mulberry(2), jogador: 0 }); for (let i = 0; i < 60 * 22; i++) { const p = r.r[0], k = r.track.kappa(p.s + p.v * .6) * 1.3; r.step(1 / 60, { gal: r.fase !== 'canape' && !(bom && k > .006 && p.v > 88), dir: bom && k > .005 ? 1 : 0 }); } return r.r[0].quedas; };
  assert.ok(corre(false) >= 1); assert.equal(corre(true), 0);
});

test('primeira aposta: qualquer cavalo escolhido vence e 10 viram 70', () => { let folga = 0; for (let i = 0; i < 200; i++) { G.semente(i); const e = G.novoJogo('bruco'), l = G.montarPareo(e, true), f = i % 4; assert.ok(G.apostar(e, 10)); const r = simular({ pista: 'campo', voltas: 1, corredores: l, rng: mulberry(i), vence: f }), o = r.ordem(); assert.equal(o[0].i, f); if (o[1].tf) folga += o[1].tf - o[0].tf; G.liquidar(e, { contrada: l[f].contrada, valor: 10, odd: l[f].vencer }, o.map(x => l[x.i].contrada)); assert.equal(e.dinheiro, 70); assert.equal(e.mercado[0].preco, 60); assert.ok(!G.apostar(e, 10)); } console.log('folga média', (folga / 200).toFixed(2)); });
test('uma aposta entre corridas, e a forja tira do aperto', () => { G.semente(5); const e = G.novoJogo('bruco'); e.dinheiro = 200; e.apostou = true; const c = G.comprar(e, e.mercado[0].id); assert.ok(!G.apostar(e, 5)); G.concluir(e, CORRIDAS[0], { pos: 2, hurt: 0, quedas: 0, fora: false, ordem: [] }); assert.ok(G.apostar(e, 5)); assert.ok(!G.apostar(e, 5)); assert.ok(!G.trabalhar(e)); e.dinheiro = 0; assert.ok(G.trabalhar(e)); assert.ok(e.dinheiro >= CORRIDAS[0].taxa); G.aposentar(e, c); e.dinheiro = 0; let n = 0; while (G.trabalhar(e)) n++; assert.ok(n < 7 && e.dinheiro >= e.mercado[0].preco); });
test('toda cena chamada no jogo existe e tem quem fale', async () => { const { CENAS, GENTE } = await import('../js/historia.js'); for (const id of ['abertura', 'ganhou1', 'comprou', 'treinou', 'grave', 'aposentou', 'nonna', ...CORRIDAS.flatMap(c => [c.id, 'venceu_' + c.id])]) { assert.ok(CENAS[id], id); for (const [q, t] of CENAS[id].f) { assert.ok(q in GENTE, q); assert.ok(t); } } });
