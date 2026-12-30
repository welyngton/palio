// Regras do modo história, sem DOM.
import { CONTRADAS, contrada, RACAS, raca, PELAGENS, NOMES, FANTINI, CORRIDAS, ACESSORIOS, acessorio, STATS } from './data.js';
import { mulberry, pick, shuffle, clamp } from './rng.js';
import { GRAVE, MODERADO } from './race.js';

const K = STATS.map(s => s.k), PEL = Object.keys(PELAGENS), PEL_PALIO = ['baio', 'baio', 'castanho', 'castanho', 'castanho', 'morcillo', 'alazao', 'tordilho'];
export const MAX_CAVALOS = 4, MIN_SAUDE = 25;
let R = mulberry((Date.now() ^ 0x1687) >>> 0);
export const semente = n => { R = mulberry(n); };
export const rng = () => R();

export function novoJogo(idContrada) {
  const e = { v: 2, contrada: idContrada, dinheiro: 10, fama: 0, cavalos: [], ativo: null, bau: [], mercado: [], semana: 0, prox: 1, venceu: {}, correu: {}, pasto: [], teve: false, viu: {}, pareos: 0, apostou: false, tot: { corridas: 0, vitorias: 0, apostas: 0, acertos: 0 } };
  reporMercado(e); return e;
}
export function novoCavalo(e, r) {
  const b = raca(r), usados = new Set([...e.cavalos, ...e.mercado, ...e.pasto].map(c => c.nome)), livres = NOMES.filter(n => !usados.has(n)), st = {};
  K.forEach((k, i) => st[k] = Math.round(clamp(b.stats[i] + (R() - .5) * 8, 5, 99)));
  return { id: e.prox++, nome: pick(R, livres.length ? livres : NOMES), raca: r, pelagem: r === 'murgese' ? 'morcillo' : pick(R, PEL), estrela: R() < .4, meias: Math.floor(R() * 4), stats: st, saude: 100, graves: 0, vitorias: 0, corridas: 0, treinado: 0, brilho: 0, acess: {}, preco: Math.round(b.preco * (.95 + R() * .1) / 5) * 5 };
}
export function reporMercado(e) {
  RACAS.forEach(b => { const i = e.mercado.findIndex(c => c.raca === b.id); if (i < 0) e.mercado.push(novoCavalo(e, b.id)); else if (R() < .3) { e.mercado.splice(i, 1); e.mercado.push(novoCavalo(e, b.id)); } });
  e.mercado.sort((a, b) => raca(a.raca).preco - raca(b.raca).preco);
  if (!e.teve) e.mercado[0].preco = 60;
}
export const ativo = e => e.cavalos.find(c => c.id === e.ativo) || null;

export function data(e) {
  const d0 = (m, d) => Math.floor(Date.UTC(1687, m - 1, d) / 864e5); let d;
  if (!e.correu.provenzano) d = Math.min(d0(3, 1) + e.semana * 4, d0(7, 1));
  else if (!e.correu.assunta) d = Math.min(d0(7, 3) + (e.semana - e.correu.provenzano) * 4, d0(8, 15));
  else d = Math.min(d0(8, 17) + (e.semana - e.correu.assunta) * 4, d0(12, 31));
  const x = new Date(d * 864e5); return `${x.getUTCDate()} de ${['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][x.getUTCMonth()]} de 1687`;
}
export function passarSemana(e, correu) {
  e.semana++;
  for (const c of e.cavalos) if (c.id !== correu) c.saude = Math.min(100, c.saude + 14);
  reporMercado(e);
  if (e.dinheiro < 5 && !e.cavalos.length) { e.dinheiro = 15; return 'nonna'; }
  if (e.dinheiro < 5) { e.dinheiro = 5; return 'nonna'; }
  return null;
}

// Sem apostas livres, a ferraria do Nono é a saída de quem ficou sem cavalo, sem inscrição ou com o cavalo ferido.
export const SOLDO = 15;
export function precisaForja(e) { if (!e.teve) return false; const sao = e.cavalos.some(c => c.saude >= MIN_SAUDE); return sao ? e.dinheiro < CORRIDAS[0].taxa : e.cavalos.length ? true : e.dinheiro < e.mercado[0].preco; }
export function trabalhar(e) { if (!precisaForja(e)) return false; e.dinheiro += SOLDO; passarSemana(e, null); return true; }

// ---------- estábulo ----------
export function comprar(e, id) {
  const i = e.mercado.findIndex(c => c.id === id), c = e.mercado[i];
  if (!c || e.dinheiro < c.preco || e.cavalos.length >= MAX_CAVALOS) return null;
  e.dinheiro -= c.preco; e.mercado.splice(i, 1); e.cavalos.push(c); e.ativo = c.id; e.teve = true; return c;
}
export function efeitos(c) { const o = {}; for (const id of Object.values(c.acess)) for (const [k, v] of Object.entries(acessorio(id).ef)) o[k] = (o[k] || 0) + v; return o; }
export function valor(c) {
  const b = c.preco, partes = [
    ['Preço de mercado', Math.round(b * .7)],
    ['Treino', Math.round(c.treinado * .6)],
    ['Vitórias', Math.round(b * Math.min(1, c.vitorias * .07) + c.vitorias * 4)],
    ['Apresentação', Math.round(b * c.brilho * .06)],
    ['Acessórios que valorizam', Math.round(b * (efeitos(c).valor || 0))],
  ];
  const bruto = partes.reduce((a, p) => a + p[1], 0), saude = Math.round(-bruto * (100 - c.saude) / 100 * .5), graves = Math.round(-bruto * Math.min(.6, c.graves * .25));
  if (saude) partes.push(['Saúde atual', saude]); if (graves) partes.push(['Ferimentos graves', graves]);
  return { partes: partes.filter(p => p[1]), total: Math.max(5, bruto + saude + graves) };
}
export function vender(e, c) { const v = valor(c).total; e.dinheiro += v; e.cavalos = e.cavalos.filter(x => x !== c); if (e.ativo === c.id) e.ativo = e.cavalos[0]?.id ?? null; return v; }
export const custoTreino = (c, k) => Math.round(6 + Math.pow(Math.max(0, c.stats[k] - 10), 1.45) * .34);
export const podeTreinar = (c, k) => c.stats[k] < raca(c.raca).teto;
export function treinar(e, c, k) { const p = custoTreino(c, k); if (!podeTreinar(c, k) || e.dinheiro < p) return false; e.dinheiro -= p; c.treinado += p; c.stats[k] = Math.min(raca(c.raca).teto, c.stats[k] + 4); return true; }
export const custoCura = c => Math.ceil((100 - c.saude) * (.25 + raca(c.raca).preco / 2400));
export function curar(e, c) { const p = custoCura(c); if (c.saude >= 100 || e.dinheiro < p) return false; e.dinheiro -= p; c.saude = 100; return true; }
export const custoBrilho = c => Math.max(4, Math.round(c.preco * .035 * (1 + c.brilho * .2)));
export function brilhar(e, c) { const p = custoBrilho(c); if (c.brilho >= 5 || e.dinheiro < p) return false; e.dinheiro -= p; c.brilho++; return true; }
export function comprarAcessorio(e, id) { const a = acessorio(id); if (e.bau.includes(id) || e.dinheiro < a.preco) return false; e.dinheiro -= a.preco; e.bau.push(id); const c = ativo(e); if (c) equipar(e, c, id); return true; }
export function equipar(e, c, id) { const a = acessorio(id); if (c.acess[a.slot] === id) { delete c.acess[a.slot]; return; } for (const o of e.cavalos) if (o.acess[a.slot] === id) delete o.acess[a.slot]; c.acess[a.slot] = id; }
export function visual(c, idContrada) {
  const cores = contrada(idContrada).cores, m = c.acess?.manta && acessorio(c.acess.manta).cor, p = c.acess?.penacho && acessorio(c.acess.penacho).cor, z = c.acess?.fantino;
  return { pelagem: c.pelagem, estrela: c.estrela ? 1 : 0, meias: c.meias, cores, manta: m === 'contrada' ? cores[0] : m, debrum: m === 'contrada' ? cores[1] : undefined, penacho: p, zucchino: z === 'j2' ? '#b9c0c9' : z === 'j1' ? '#6b4226' : undefined, canela: c.acess?.canela ? 1 : 0 };
}

// ---------- corridas ----------
export function liberada(e, c) { return e.fama >= c.fama && (!c.depois || !!e.venceu[c.depois]); }
const rivalDe = id => contrada(id).rival;
function adversario(id, nivel, r = R) { const st = {}; K.forEach(k => st[k] = clamp(nivel + (r() - .5) * 14, 4, 112)); return { contrada: id, nome: pick(r, NOMES), fantino: pick(r, FANTINI), pelagem: pick(r, PEL_PALIO), estrela: r() < .4, meias: Math.floor(r() * 4), acess: {}, stats: st, saude: 100 }; }
export function escalar(e, corrida) {
  const outros = shuffle(R, CONTRADAS.map(c => c.id).filter(i => i !== e.contrada)).slice(0, corrida.n - 1), c = ativo(e);
  const nomes = shuffle(R, NOMES.filter(n => n !== c.nome));
  const l = [{ ...c, contrada: e.contrada, fantino: 'Você', ef: efeitos(c), eu: true }, ...outros.map((id, i) => ({ ...adversario(id, corrida.nivel + (i / Math.max(1, corrida.n - 2) - .6) * 12), nome: nomes[i] }))];
  const pos = shuffle(R, l.map((_, i) => i)); // a rincorsa fica para um adversário
  if (corrida.n >= 9 && pos[0] === corrida.n - 1) [pos[0], pos[1]] = [pos[1], pos[0]];
  l.forEach((x, i) => x.pos = pos[i]); return l;
}
// res: {pos, hurt, quedas, fora, ordem:[contradas]}
export function concluir(e, corrida, res) {
  const c = ativo(e), out = { premio: 0, fama: 0, rival: [], gravidade: null, aposentado: false };
  e.dinheiro -= corrida.taxa; e.apostou = false; c.corridas++; e.tot.corridas++;
  if (res.pos <= 3 && !res.fora) { out.premio = corrida.premio[res.pos - 1]; out.fama = corrida.pontos[res.pos - 1]; }
  if (res.pos === 1 && !res.fora) { c.vitorias++; e.tot.vitorias++; if (corrida.palio && !e.venceu[corrida.id]) out.primeiro = true; e.venceu[corrida.id] = (e.venceu[corrida.id] || 0) + 1; }
  out.rival = rivalDe(e.contrada).filter(r => res.ordem.includes(r) && !res.fora && res.ordem.indexOf(r) > res.ordem.indexOf(e.contrada));
  out.fama += out.rival.length ? Math.max(1, Math.round(corrida.pontos[2] / 2)) : 0;
  out.fama = Math.round(out.fama * (1 + (efeitos(c).fama || 0)));
  e.dinheiro += out.premio; e.fama += out.fama;
  if (corrida.palio && !e.correu[corrida.id]) e.correu[corrida.id] = e.semana + 1;
  if (res.hurt > 0) {
    out.gravidade = res.hurt >= GRAVE ? 'grave' : res.hurt >= MODERADO ? 'moderado' : 'leve';
    c.saude = Math.max(5, Math.round(c.saude - res.hurt));
    if (out.gravidade === 'grave') { c.graves++; if (c.graves >= 2 && R() < .5 + (c.graves - 2) * .3) { out.aposentado = true; aposentar(e, c); } }
  }
  out.nonna = passarSemana(e, c.id);
  return out;
}
export function aposentar(e, c) { e.cavalos = e.cavalos.filter(x => x !== c); e.pasto.push({ nome: c.nome, raca: c.raca, vitorias: c.vitorias, corridas: c.corridas, pelagem: c.pelagem }); if (e.ativo === c.id) e.ativo = e.cavalos[0]?.id ?? null; }

// ---------- apostas ----------
export const TAU = 5, FORMAS = ['cansado', 'normal', 'em forma'];
export const LIMITE = e => 50 + Math.round(e.fama * 5);
// Boatos da praça: revelam a forma do dia, que não entra na cotação.
const BOATOS = { 2: ['Dormiu bem e comeu melhor. Hoje ele voa.', 'O ferrador trocou as ferraduras ontem. Está uma flecha.', 'Vi o treino da madrugada. Ninguém acompanhou.', 'O fantino apostou nele mesmo. E ele é sovina.'], 1: ['Nem bem nem mal. Cavalo de sempre.', 'Correu semana passada e chegou inteiro.', 'Dizem que é bom. Dizem isso de todos.', 'O dono rezou uma novena. Pode ajudar.'], 0: ['Está mancando da pata de trás, mas o dono jura que é charme.', 'Passou a noite em claro com os sinos.', 'Bebeu água demais. Vai correr como um barril.', 'O fantino brigou com ele hoje cedo.'] };
export function montarPareo(e, facil) {
  const ids = shuffle(R, CONTRADAS.map(c => c.id)).slice(0, 4), nomes = shuffle(R, NOMES), base = 26 + R() * 24, bo = { 0: shuffle(R, BOATOS[0]), 1: shuffle(R, BOATOS[1]), 2: shuffle(R, BOATOS[2]) }, formas = facil ? shuffle(R, [2, 1, 0, 1]) : shuffle(R, [2, 1, R() < .5 ? 0 : 1, R() < .5 ? 0 : 1]);
  const l = ids.map((id, i) => { const a = adversario(id, 0), forma = formas[i], n = base + (facil ? (forma === 2 ? -2 : (R() - .5) * 6) : (R() - .5) * 13); let s = 0; K.forEach(k => { a.stats[k] = clamp(n + (R() - .5) * 6, 5, 100); s += a.stats[k] * (k === 'vel' ? 2 : 1); }); a.forca = s / 6; a.nome = nomes[i]; a.forma = forma; a.boato = bo[forma][i % 4]; a.ef = { vel: (forma - 1) * (facil ? 9 : 6), fol: (forma - 1) * (facil ? 9 : 6), arr: (forma - 1) * 5 }; return a; });
  const w = l.map(a => Math.exp(a.forca / TAU)), soma = w.reduce((a, b) => a + b);
  l.forEach((a, i) => { const p = .88 * w[i] / soma + .12 / 4; a.vencer = Math.max(1.3, Math.round(.95 / p * 10) / 10); a.pos = i; if (facil) a.vencer = 7; });
  const fav = Math.min(...l.map(a => a.vencer)); l.forEach(a => a.favorito = a.vencer === fav); return l;
}
// Uma aposta no começo da história e uma entre cada corrida.
export const podeApostar = e => !e.apostou && (!e.teve || e.cavalos.length > 0);
export function apostar(e, v) { v = Math.floor(v); if (!podeApostar(e) || v < 1 || v > e.dinheiro || v > LIMITE(e)) return false; e.dinheiro -= v; e.apostou = true; e.tot.apostas++; return true; }
export function liquidar(e, ap, ordem) { const i = ordem.indexOf(ap.contrada), ok = i === 0, g = ok ? Math.max(1, Math.round(ap.valor * ap.odd)) : 0; if (ok) e.tot.acertos++; e.dinheiro += g; return { ok, ganho: g, lugar: i + 1, nonna: passarSemana(e, null) }; }

const CH = 'palio1687';
export const salvar = e => { try { localStorage.setItem(CH, JSON.stringify(e)); } catch { } };
export const carregar = () => { try { const e = JSON.parse(localStorage.getItem(CH)); return e?.v === 2 ? e : null; } catch { return null; } };
export const apagar = () => { try { localStorage.removeItem(CH); } catch { } };
