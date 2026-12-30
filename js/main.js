import * as G from './game.js';
import * as A from './audio.js';
import { CONTRADAS, contrada, raca, STATS, SLOTS, ACESSORIOS, CORRIDAS } from './data.js';
import { Race } from './race.js';
import { img, carregarImagens, quadro2D } from './horse.js';
import { iniciarGL } from './gl.js';
import * as V from './vista.js';
import { escudo, escudoURL } from './emblem.js';
import { icone as desenharIcone, iconeImg } from './icones.js';
import { GENTE, CENAS } from './historia.js';

const $ = s => document.querySelector(s), tela = $('#tela'), cv2 = $('#cena'), g = cv2.getContext('2d'), ui = $('#ui'), hud = $('#hud'), modal = $('#modal'), falaEl = $('#fala');
let est = G.carregar(), W = 300, H = 300, visto = { w: 300, h: 300 }, tela_ = 'titulo', corr = null, demo = null, fundo = 'dia', cavCena = null;
const esp = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const din = v => v.toLocaleString('pt-BR') + (v === 1 ? ' scudo' : ' scudi'), ord = n => n + 'º', lugar = n => ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'último'][n - 1];
const br = (id, cls = 'br') => `<img class="${cls}" src="${escudoURL(id)}" alt="">`;
const BIANCHINA = { nome: 'Bianchina', pelagem: 'branco', estrela: 0, meias: 0, acess: {}, saude: 100, stats: { vel: 24, arr: 40, fol: 60, cur: 50, res: 60 } };

// ---------- tamanho: celular, dobrável, tablet e PC ----------
function medir() {
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, dw = w * dpr, dh = h * dpr, esc = Math.max(1, Math.round(Math.min(dw / 330, dh / 290)));
  W = Math.ceil(dw / esc); H = Math.ceil(dh / esc);
  for (const c of [tela, cv2]) { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.style.width = W * esc / dpr + 'px'; c.style.height = H * esc / dpr + 'px'; }
  g.imageSmoothingEnabled = false;
  // painel: embaixo na vertical, à direita na horizontal; respeita a dobra quando o navegador informa
  const seg = window.viewport?.segments || window.visualViewport?.segments; let p; const cheio = tela_ === 'titulo' || tela_ === 'fala' || tela_ === 'corrida';
  if (cheio) p = { x: 0, y: 0, w, h };
  else if (seg?.length === 2) p = { x: seg[1].x ?? seg[1].left, y: seg[1].y ?? seg[1].top, w: seg[1].width, h: seg[1].height };
  else if (w >= h && w >= 640) { const pw = Math.round(Math.min(Math.max(w * .5, 360), 860)); p = { x: w - pw, y: 0, w: pw, h }; }
  else { const c = h < 480 ? 0 : Math.round(h * (tela_ === 'hub' ? .37 : .2)); p = { x: 0, y: c, w, h: h - c }; }
  visto = cheio ? { w: W, h: H } : p.x > 0 ? { w: Math.ceil(p.x * dpr / esc), h: H } : { w: W, h: Math.ceil(p.y * dpr / esc) };
  const z = cheio ? 1 : Math.max(1, Math.min(1.7, p.h / 860, p.w / 480)); ui.style.zoom = z; for (const k in p) p[k] /= z;
  for (const [k, v] of [['--px', p.x], ['--py', p.y], ['--pw', p.w], ['--ph', p.h]]) ui.style.setProperty(k, v + 'px');
}
addEventListener('resize', medir); screen.orientation?.addEventListener?.('change', medir);

// ---------- telas ----------
const acoes = {};
function cenario(f, cav) { // 'dia' e 'noite' são o estábulo; o resto é a pista em 3D
  fundo = f; cavCena = cav ?? null; const ext = f !== 'dia' && f !== 'noite'; cv2.hidden = ext; if (ext) { if (demo?.tipo !== f) demo = ensaio(f); V.pintar(demo.vis); } else demo = null;
}
function ensaio(tipo, vivo = false) {
  const m = V.mundo3(tipo), ids = CONTRADAS.map(c => c.id).sort(() => Math.random() - .5).slice(0, tipo === 'campo' ? 10 : 7), l = ids.map((id, i) => ({ contrada: id, pos: i, stats: { vel: 55, arr: 55, fol: 70, cur: 60, res: 60 } })), PEL = ['baio', 'alazao', 'morcillo', 'tordilho', 'castanho', 'palomino'];
  const race = new Race({ pista: tipo, voltas: 9, corredores: l, rng: Math.random, jogador: -1 }); race.tSolta = .5;
  return { tipo, vivo, m, race, l, vis: ids.map((id, i) => ({ pelagem: PEL[i % 6], cores: contrada(id).cores, estrela: i % 2, meias: i % 4 })), cam: new V.Camera(), po: [], t: 0, foco: 4 };
}
function pagina(nome, corpo, pe = '', semCab = false) {
  const troca = tela_ !== nome; tela_ = nome; const rolagem = troca ? 0 : ui.querySelector('.corpo')?.scrollTop || 0; hud.hidden = true;
  if (nome !== 'titulo') cenario('dia', est && G.ativo(est));
  const cab = semCab || !est ? '' : `<header class="cab">${br(est.contrada, '')}<div class="q"><b>${contrada(est.contrada).nome}</b><small>${G.data(est)}</small></div><div class="din">${din(est.dinheiro)}<small>Fama ${est.fama}</small></div></header>`;
  ui.innerHTML = nome === 'titulo' ? corpo : `<section class="painel">${cab}<div class="corpo">${corpo}</div>${pe ? `<div class="pe">${pe}</div>` : ''}</section>`;
  medir(); const c = ui.querySelector('.corpo'); if (c) c.scrollTop = rolagem;
}
const bt = (a, t, cls = '', arg = '', dis = false) => `<button class="btn ${cls}" data-a="${a}" data-v="${esp(arg)}" ${dis ? 'disabled' : ''}>${t}</button>`;
const bi = (a, i, t, cls = '', arg = '', dis = false) => bt(a, iconeImg(i) + `<span>${t}</span>`, cls, arg, dis);
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; A.iniciar(); A.som('toque'); acoes[b.dataset.a]?.(b.dataset.v, b); });
function caixa(titulo, texto, botoes) { modal.hidden = false; modal.innerHTML = `<div class="cx" role="dialog" aria-modal="true"><h2>${titulo}</h2>${texto}<div class="linha">${botoes}</div></div>`; modal.querySelector('button')?.focus(); }
const fechar = acoes.fechar = () => { modal.hidden = true; modal.innerHTML = ''; };
const salvar = () => est && G.salvar(est);

// ---------- história: uma fala por toque ----------
let dial = null;
const troca = s => s.replace(/\{c\}/g, est ? contrada(est.contrada).nome : '').replace(/\{n\}/g, dial?.nome || (est && G.ativo(est)?.nome) || 'o cavalo');
function cena(id, fim, op = {}) {
  const c = CENAS[id]; est.viu[id] = 1; salvar(); tela_ = 'fala'; ui.innerHTML = ''; hud.hidden = true; fechar(); A.musica('menu'); A.publico(c.fundo === 'campo' ? .12 : 0);
  dial = { c, i: -1, fim, nome: op.nome, id }; cenario(c.fundo, op.cavalo ?? G.ativo(est)); medir(); falaEl.hidden = false; proxima();
}
const umaVez = (id, fim, op) => est.viu[id] ? fim() : cena(id, fim, op);
function proxima() {
  if (!dial) return; if (dial.n < dial.txt?.length) { dial.n = dial.txt.length; return escrever(); }
  if (++dial.i >= dial.c.f.length) return fimCena();
  const [q, t] = dial.c.f[dial.i]; dial.txt = troca(t); dial.n = 0; dial.q = q; const dir = q === 'vanni' || q === 'cardeal' || q === 'capitano';
  falaEl.innerHTML = `<button class="btn p pula">Pular</button>${q === 'narra' || q === 'eu' ? '' : `<img class="rosto ${dir ? 'dir' : ''}" src="img/r-${q}.png" alt="">`}<div class="cxf">${q === 'narra' ? '' : `<div class="nome">${troca(GENTE[q])}</div>`}<div class="tx" aria-live="polite"></div><div class="mais"></div></div>`; escrever();
}
function escrever() { const e = falaEl.querySelector('.tx'); if (e) { const n = Math.floor(dial.n); e.innerHTML = esp(dial.txt.slice(0, n)) + `<span style="opacity:0">${esp(dial.txt.slice(n))}</span>`; falaEl.querySelector('.mais').hidden = n < dial.txt.length; } }
function fimCena() { const f = dial.fim; dial = null; falaEl.hidden = true; falaEl.innerHTML = ''; f(); }
falaEl.addEventListener('click', e => { A.iniciar(); if (e.target.closest('.pula')) return fimCena(); proxima(); });
addEventListener('keydown', e => { if (dial && !e.repeat && ['Space', 'Enter', 'ArrowRight'].includes(e.code)) { e.preventDefault(); A.iniciar(); proxima(); } });

function titulo() {
  A.musica('menu'); A.publico(0); demo = ensaio('campo', true); fundo = 'campo'; V.pintar(demo.vis); cv2.hidden = true;
  pagina('titulo', `<div class="titulo"><div><h1>Palio 1687</h1><p>Uma cidade, dezessete contradas, três voltas</p></div><div class="acoes">${est ? bt('retomar', 'Continuar história', 'ouro') + bt('recomecar', 'Começar de novo') : bt('novo', 'Começar história', 'ouro')}</div></div>`, '', true);
}
acoes.recomecar = () => caixa('Começar de novo?', '<p>Seus cavalos, seu dinheiro e sua fama serão apagados.</p>', bt('fechar', 'Manter') + bt('apagar', 'Apagar tudo'));
acoes.apagar = () => { fechar(); G.apagar(); est = null; acoes.novo(); };
acoes.retomar = () => { if (est.teve) return hub(); if (est.dinheiro >= est.mercado[0].preco) return acoes.mercado(); escolha = est.contrada; acoes.jurar(); };
let escolha = 'bruco';
acoes.novo = () => { const c = contrada(escolha); pagina('contrada', `<h2>De qual contrada você é?</h2><p>Em Siena, isso vem antes do nome. São estas as cores que você vai vestir.</p><div class="contr">${CONTRADAS.map(c => `<button data-a="contr" data-v="${c.id}" aria-pressed="${c.id === escolha}">${br(c.id, '')}${c.nome}<small>${c.pt}</small></button>`).join('')}</div>`, `<div style="flex:1.2;line-height:1.15">${c.nome}<br><small>${c.rival.length ? 'Rival: ' + c.rival.map(r => contrada(r).nome).join(' e ') : 'Sem rival'}</small></div>${bt('jurar', 'Sou da ' + c.nome, 'ouro')}`, true); };
acoes.contr = v => { escolha = v; acoes.novo(); };
acoes.jurar = () => { est = G.novoJogo(escolha); salvar(); cena('abertura', acoes.apostas, { cavalo: BIANCHINA }); };
function treino() { iniciarCorrida({ corrida: { id: 'treino', pista: 'contado', voltas: 1 }, l: [{ ...G.ativo(est), contrada: est.contrada, eu: true }], jogador: 0, treino: true }); }
const depoisTreino = () => cena('treinou', hub);

function objetivo() {
  if (!est.teve) return 'Compre o seu <b>primeiro cavalo</b> no mercado.';
  if (G.precisaForja(est)) return est.cavalos.length ? est.dinheiro < 4 ? 'Falta dinheiro para a inscrição. Ajude o Nono na <b>ferraria</b>.' : 'Seu cavalo precisa descansar. Enquanto isso, ajude o Nono na <b>ferraria</b>.' : 'Você ficou sem cavalo. Trabalhe na <b>ferraria</b> e junte para outro.';
  if (!est.cavalos.length) return 'Seu estábulo está vazio. Compre outro cavalo no mercado.';
  const p = CORRIDAS.find(c => !est.venceu[c.id]);
  if (!p) return 'Você é uma <b>lenda de Siena</b>. Defenda seu nome quantas vezes quiser.';
  if (!G.liberada(est, p)) return `Faltam <b>${p.fama - est.fama} de fama</b> para o ${p.nome}. Corra mais e vença.`;
  return `Vença: <b>${p.nome}</b>, ${p.local}.`;
}
function hub() {
  A.musica('menu'); A.publico(0); const c = G.ativo(est);
  pagina('hub', `<p class="obj">${objetivo()}</p>${c ? `<div><h3>${c.nome}</h3><small>${raca(c.raca).nome}, saúde ${c.saude}%</small></div>` : ''}<div class="menu">${c ? bi('corridas', 'correr', 'Correr', 'ouro largo') : est.dinheiro >= est.mercado[0].preco ? bi('mercado', 'mercado', 'Comprar cavalo', 'ouro largo') : ''}${G.precisaForja(est) ? bi('forja', 'loja', `Ferraria, +${G.SOLDO} scudi`, c ? '' : 'ouro largo') : ''}${c ? bi('apostas', 'apostar', est.apostou ? 'Já apostou' : 'Apostar', '', '', !G.podeApostar(est) || est.dinheiro < 1) : ''}${c || est.dinheiro < est.mercado[0].preco ? bi('mercado', 'mercado', 'Mercado') : ''}${bi('estabulo', 'estabulo', 'Estábulo', '', '', !est.cavalos.length && !est.pasto.length)}${bi('loja', 'loja', 'Acessórios', '', '', !est.teve)}${bi('ajuda', 'ajuda', 'Regras')}${bi('mudo', 'som', A.mudo ? 'Ligar som' : 'Desligar som')}</div>`);
}
acoes.hub = () => { fechar(); hub(); }; acoes.mudo = () => { A.alternarMudo(); hub(); };
acoes.forja = () => { if (!G.trabalhar(est)) return A.som('nao'); A.som('moeda'); salvar(); hub(); };
const voltar = bt('hub', 'Voltar');

const retratos = {};
const cavImg = (c, id = est.contrada) => { const o = G.visual(c, id), k = JSON.stringify(o); return `<img class="cav" src="${retratos[k] ||= quadro2D('retrato', 0, o).toDataURL()}" alt="">`; };
function barras(c, acoesTreino) {
  const ef = G.efeitos(c), teto = raca(c.raca).teto;
  return `<div class="st" ${acoesTreino ? 'style="gap:9px"' : ''}>${STATS.map(s => { const v = c.stats[s.k], x = ef[s.k] || 0, p = G.custoTreino(c, s.k); return `<span title="${s.dica}">${s.nome}</span><span class="bar"><i class="o" style="width:${Math.min(100, v + x)}%"></i><i style="width:${v}%"></i><em style="left:${teto}%"></em></span>${acoesTreino ? (G.podeTreinar(c, s.k) ? bt('treinar', `+4 por ${p}`, 'p', s.k, est.dinheiro < p) : '<small>No limite</small>') : `<b>${v}${x ? '+' + x : ''}</b>`}`; }).join('')}</div>`;
}
acoes.mercado = () => pagina('mercado', `<h2>Mercado de cavalos</h2><p>Você tem ${est.cavalos.length} de ${G.MAX_CAVALOS} cavalos. A marca clara nas barras mostra até onde o treino leva.</p><div class="grade">${est.mercado.map(c => `<article class="cart ${est.dinheiro < c.preco ? 'lock' : ''}"><div class="linha">${cavImg(c)}<div class="x"><h3>${c.nome}</h3><small>${raca(c.raca).nome}. ${raca(c.raca).desc}</small></div></div>${barras(c)}<div class="linha"><span class="x preco">${din(c.preco)}</span>${bt('comprar', 'Comprar', 'ouro p', c.id, est.dinheiro < c.preco || est.cavalos.length >= G.MAX_CAVALOS)}</div></article>`).join('')}</div>`, voltar);
acoes.estabulo = () => {
  const c = G.ativo(est), v = c && G.valor(c);
  pagina('estabulo', `<h2>Estábulo</h2>${est.cavalos.length > 1 ? `<div class="abas">${est.cavalos.map(x => bt('usar', x.nome, x === c ? 'ouro p' : 'p', x.id)).join('')}</div>` : ''}${c ? `<article class="cart"><div class="linha">${cavImg(c)}<div class="x"><h3>${c.nome}</h3><small>${raca(c.raca).nome}<br>${c.vitorias} ${c.vitorias === 1 ? 'vitória' : 'vitórias'} em ${c.corridas} ${c.corridas === 1 ? 'corrida' : 'corridas'}${c.graves ? `<br><span class="mau">${c.graves} ${c.graves === 1 ? 'ferimento grave' : 'ferimentos graves'}</span>` : ''}</small></div></div>
  <div class="st"><span>Saúde</span><span class="bar"><i class="${c.saude < 50 ? 'r' : ''}" style="width:${c.saude}%"></i></span><b>${c.saude}%</b></div>${bt('curar', c.saude < 100 ? `Chamar o ferrador por ${din(G.custoCura(c))}` : 'Saúde perfeita', 'p', '', c.saude >= 100 || est.dinheiro < G.custoCura(c))}</article>
  <article class="cart"><h3>Treino</h3>${barras(c, true)}</article>
  <article class="cart"><h3>Vale ${din(v.total)}</h3><table>${v.partes.map(p => `<tr><td>${p[0]}</td><td class="${p[1] < 0 ? 'mau' : ''}">${p[1]}</td></tr>`).join('')}</table><small>Vencer, treinar e apresentar o cavalo na feira aumenta o preço.</small><div class="linha">${bt('brilhar', c.brilho < 5 ? `Apresentar por ${G.custoBrilho(c)}` : 'Já é famoso', 'p', '', c.brilho >= 5 || est.dinheiro < G.custoBrilho(c))}${bt('vender', 'Vender', 'p')}</div></article>` : ''}
  ${est.pasto.length ? `<article class="cart"><h3>Aposentados na Montagnola</h3>${est.pasto.map(p => `<div>${p.nome}, ${raca(p.raca).nome.toLowerCase()}, ${p.vitorias} ${p.vitorias === 1 ? 'vitória' : 'vitórias'}</div>`).join('')}<small>Vivem soltos no pasto, sem chicote.</small></article>` : ''}`, voltar + (c ? bt('loja', 'Acessórios') : bt('mercado', 'Mercado')));
};
acoes.usar = v => { est.ativo = +v; salvar(); acoes.estabulo(); };
const feito = (ok, som = 'ok') => { A.som(ok ? som : 'nao'); salvar(); acoes.estabulo(); };
acoes.treinar = k => feito(G.treinar(est, G.ativo(est), k)); acoes.curar = () => feito(G.curar(est, G.ativo(est))); acoes.brilhar = () => feito(G.brilhar(est, G.ativo(est)));
acoes.vender = () => { const c = G.ativo(est); caixa(`Vender ${c.nome}?`, `<p>Um comprador oferece ${din(G.valor(c).total)}. Os acessórios ficam com você.</p>`, bt('fechar', 'Ficar', '') + bt('venderSim', 'Vender', 'ouro')); };
acoes.venderSim = () => { fechar(); G.vender(est, G.ativo(est)); A.som('moeda'); salvar(); est.cavalos.length ? acoes.estabulo() : acoes.mercado(); };

let slot = 'ferradura';
const NEF = { vel: 'velocidade', arr: 'arranque', fol: 'fôlego', cur: 'curva', res: 'resistência' };
const descEf = ef => Object.entries(ef).map(([k, v]) => NEF[k] ? `+${v} ${NEF[k]}` : ({ queda: `quedas machucam ${Math.round(v * 100)}% menos`, risco: `chicote arrisca ${Math.round(v * 100)}% menos`, forca: `chicote ${Math.round(v * 100)}% mais forte`, remonta: `remonta mais rápido`, valor: `+${Math.round(v * 100)}% no preço de venda`, fama: `+${Math.round(v * 100)}% de fama` })[k]).join(', ');
acoes.loja = v => {
  if (v) slot = v; const c = G.ativo(est);
  pagina('loja', `<h2>Acessórios</h2><div class="abas">${SLOTS.map(s => bt('loja', s.nome, s.k === slot ? 'ouro p' : 'p', s.k)).join('')}</div><div class="grade">${ACESSORIOS.filter(a => a.slot === slot).map(a => { const tem = est.bau.includes(a.id), usa = c?.acess[a.slot] === a.id; return `<article class="cart ${usa ? 'sel' : !tem && est.dinheiro < a.preco ? 'lock' : ''}"><h3>${a.nome}</h3><small>${descEf(a.ef)}</small><div class="linha"><span class="x preco">${tem ? 'É seu' : din(a.preco)}</span>${tem ? bt('equipar', usa ? 'Tirar' : 'Usar', 'p', a.id, !c) : bt('compAc', 'Comprar', 'ouro p', a.id, est.dinheiro < a.preco)}</div></article>`; }).join('')}</div>${c ? `<article class="cart"><div class="linha">${cavImg(c)}<div class="x"><h3>${c.nome}</h3></div></div>${barras(c)}</article>` : ''}`, voltar + bt('estabulo', 'Estábulo'));
};
acoes.compAc = v => { A.som(G.comprarAcessorio(est, v) ? 'moeda' : 'nao'); salvar(); acoes.loja(); };
acoes.equipar = v => { G.equipar(est, G.ativo(est), v); salvar(); acoes.loja(); };

acoes.corridas = () => {
  const c = G.ativo(est);
  pagina('corridas', `<h2>Correr</h2>${c.saude < G.MIN_SAUDE ? `<p class="obj">${c.nome} está ferido demais para correr. Chame o ferrador ou trabalhe uns dias na ferraria.</p>` : c.saude < 60 ? `<p class="obj">${c.nome} está com ${c.saude}% de saúde. Outra queda pode ser grave.</p>` : ''}<div class="grade">${CORRIDAS.map(r => { const ok = G.liberada(est, r); return `<article class="cart ${ok ? '' : 'lock'}"><h3>${r.palio && est.correu[r.id] ? r.nome + ', edição extraordinária' : r.nome}</h3><small>${r.palio && est.correu[r.id] ? 'Piazza del Campo' : r.local}. ${r.texto}</small><small>${r.voltas} ${r.voltas === 1 ? 'volta' : 'voltas'}, ${r.n} cavalos. Prêmio de ${din(r.premio[0])}${r.taxa ? `, inscrição de ${r.taxa}` : ''}.</small><div class="linha"><span class="x"><small>${est.venceu[r.id] ? `Vencida ${est.venceu[r.id]} ${est.venceu[r.id] === 1 ? 'vez' : 'vezes'}` : ok ? '' : r.depois && !est.venceu[r.depois] ? 'Vença antes o Palio de Provenzano' : `Pede ${r.fama} de fama`}</small></span>${ok ? bt('largada', 'Inscrever', 'ouro p', r.id, est.dinheiro < r.taxa || c.saude < G.MIN_SAUDE) : ''}</div></article>`; }).join('')}</div>`, voltar);
};
acoes.ajuda = () => pagina('ajuda', `<h2>Regras do Palio</h2><article class="cart"><h3>Como correr</h3><table><tr><td>Galopar</td><td>Seta para cima ou W</td></tr><tr><td>Direita, para dentro</td><td>Seta direita ou D</td></tr><tr><td>Esquerda, para fora</td><td>Seta esquerda ou A</td></tr><tr><td>Chicote</td><td>Espaço</td></tr><tr><td>Pausa</td><td>P ou Esc</td></tr></table><p>No celular e no tablet, o polegar esquerdo segura as rédeas e o direito galopa. Escorregue o polegar direito até o chicote sem perder o galope.</p></article>
<article class="cart"><p>Solte o galope antes de San Martino e do Casato: as setas verdes ficam vermelhas quando você está rápido demais. Rápido demais, a curva joga você contra o muro.</p><p>Encostou, os cavalos se desequilibram. Se não separar na hora, os dois caem, e toda queda machuca. Dois ferimentos graves podem aposentar o cavalo.</p><p>Cada chicotada dá velocidade e sobe o risco. Com o risco alto, o cavalo se machuca sozinho e as quedas pioram.</p><p>Sem galopar, ele recupera o fôlego.</p></article>
<article class="cart"><h3>O que é verdade</h3><p>Dez das 17 contradas correm, três voltas em sentido horário. A largada, a mossa, acontece quando a rincorsa entra. Um cavalo sem fantino, o scosso, também pode vencer.</p><p>Em 2 de julho de 1687, a vitória foi atribuída à contrada do Bruco.</p><h3>O que é licença do jogo</h3><p>No Palio real os cavalos são sorteados. O limite de dez, as rivalidades atuais e o Palio de agosto são posteriores a 1687.</p></article>`, voltar);

acoes.comprar = v => { const prim = !est.teve, c = G.comprar(est, +v); if (!c) return A.som('nao'); A.som('moeda'); salvar(); if (prim) return cena('comprou', treino, { nome: c.nome }); acoes.mercado(); caixa('Negócio fechado', `<p>${c.nome} agora corre pela ${contrada(est.contrada).nome}.</p>`, bt('hub', 'Levar ao estábulo', 'ouro')); };

let pareo = null;
acoes.largada = v => {
  const r = CORRIDAS.find(x => x.id === v); pareo = { r, l: G.escalar(est, r) };
  umaVez(r.id, () => { const l = pareo.l.slice().sort((a, b) => a.pos - b.pos);
    pagina('largada', `<h2>${r.palio ? 'Entre os canapi' : 'Na linha'}</h2><p>${r.palio ? 'O sorteio definiu a ordem. O último da lista é a rincorsa: quando ele arranca, o mossiere solta a corda.' : 'O primeiro da lista larga por dentro.'} Galopar antes da corda cair é falsa largada.</p><table>${l.map((x, i) => `<tr class="${x.eu ? 'eu' : ''}"><td>${i + 1}</td><td>${br(x.contrada)} ${contrada(x.contrada).nome}${contrada(est.contrada).rival.includes(x.contrada) ? ' <span class="mau">rival</span>' : ''}</td><td>${x.nome}</td></tr>`).join('')}</table>`, bt('corridas', 'Desistir') + bt('correr', 'À mossa!', 'ouro')); });
};
acoes.correr = () => iniciarCorrida({ corrida: pareo.r, l: pareo.l, jogador: 0 });

// ---------- apostas: escolha um cavalo e torça ----------
let ap = null;
acoes.apostas = () => { if (!G.podeApostar(est)) return hub(); const facil = !est.teve; ap = { l: G.montarPareo(est, facil), facil, sel: null, valor: facil ? est.dinheiro : Math.min(20, est.dinheiro) }; telaAposta(); };
function telaAposta() {
  const s = ap.l.find(x => x.contrada === ap.sel), lim = Math.min(est.dinheiro, G.LIMITE(est)); ap.valor = Math.max(1, Math.min(ap.valor, lim));
  const fichas = [...new Set([10, 20, 50, 100, 200].filter(x => x < lim).slice(-3).concat(lim))];
  pagina('aposta', `<h2>O que se diz na praça</h2><p>${ap.facil ? 'Ouça os boatos e ponha os seus dez scudi em um cavalo.' : 'Uma aposta por corrida. Ouça os boatos e escolha bem.'}</p>${ap.l.map(x => `<button class="cart par ${x.contrada === ap.sel ? 'sel' : ''}" data-a="sel" data-v="${x.contrada}" aria-pressed="${x.contrada === ap.sel}"><div class="linha">${br(x.contrada, '')}<div class="x"><h3>${x.nome}</h3><small>${contrada(x.contrada).nome}${x.favorito && !ap.facil ? ', favorito' : ''}</small></div><div class="odd">${x.vencer.toLocaleString('pt-BR')}x</div></div><q>${x.boato}</q></button>`).join('')}${fichas.length > 1 && !ap.facil ? `<h3>Quanto você põe?</h3><div class="chips">${fichas.map(f => bt('ficha', f === est.dinheiro ? `Tudo (${f})` : f, f === ap.valor ? 'ouro p' : 'p', f)).join('')}</div>` : ''}`, (est.teve ? voltar : '') + bt('apostarJa', s ? `Apostar ${ap.valor}, ganhar ${Math.round(ap.valor * s.vencer)}` : 'Escolha um cavalo', 'ouro', '', !s));
}
acoes.sel = v => { ap.sel = v; telaAposta(); }; acoes.ficha = v => { ap.valor = +v; telaAposta(); };
acoes.apostarJa = () => { if (!G.apostar(est, ap.valor)) return A.som('nao'); A.som('moeda'); est.pareos++; salvar(); const i = ap.l.findIndex(x => x.contrada === ap.sel); iniciarCorrida({ corrida: { id: 'aposta', pista: 'campo', voltas: 1 }, l: ap.l, jogador: -1, foco: i, aposta: { contrada: ap.sel, valor: ap.valor, odd: ap.l[i].vencer } }); };

// ---------- controles da corrida ----------
const tecla = { gal: 0, esq: 0, dir: 0, whip: 0 }, pad = { gal: 0, dir: 0 }; let whipPend = false;
const MAPA = { ArrowUp: 'gal', KeyW: 'gal', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', Space: 'whip' };
const jogando = () => corr && corr.jogador >= 0, torcer = () => { if (!corr || corr.jogador >= 0 || corr.pausa) return; corr.race.torcer(corr.foco); A.som('grito'); };
addEventListener('keydown', e => { if (!corr) return; const k = MAPA[e.code]; if (k && !corr.pausa) { e.preventDefault(); if (!e.repeat && k === 'whip') jogando() ? whipPend = true : torcer(); tecla[k] = 1; } if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pausar(); });
addEventListener('keyup', e => { const k = MAPA[e.code]; if (k) tecla[k] = 0; });
// Dedo esquerdo: rédeas em qualquer ponto da metade esquerda. Dedo direito: galope, e escorrega até o chicote sem soltar.
const redea = $('#redea'), pino = redea.querySelector('i'), bgal = $('#bgal'), bchi = $('#bchi'), dedos = new Map();
const dentro = (b, x, y, f = 1.12) => { const r = b.getBoundingClientRect(), z = r.width / 2; return Math.hypot(x - r.left - z, y - r.top - z) < z * f; };
function aplicar() {
  let gal = 0, dir = 0, chi = 0;
  for (const d of dedos.values()) if (d.redea) dir = Math.max(-1, Math.min(1, (d.x - d.ox) / d.r)); else { gal = 1; if (d.chi) chi = 1; }
  if (Math.abs(dir) < .14) dir = 0; pad.gal = gal; pad.dir = dir; bgal.classList.toggle('on', !!gal); bchi.classList.toggle('on', !!chi); const w = redea.clientWidth * .3; pino.style.transform = `translateX(${Math.round(dir * w)}px)`;
}
addEventListener('pointerdown', e => {
  if (!jogando() || corr.pausa || e.target.closest('#modal,#pausa')) return; const x = e.clientX, y = e.clientY, r = redea.getBoundingClientRect();
  if (e.target.closest('#bchi') || dentro(bchi, x, y, 1)) { dedos.set(e.pointerId, { x, y, chi: 1 }); whipPend = true; }
  else if (e.target.closest('#bgal') || (x > innerWidth * .55 && dentro(bgal, x, y, 1.35))) dedos.set(e.pointerId, { x, y });
  else if (x < innerWidth * .5 && y > innerHeight * .4 && ![...dedos.values()].some(d => d.redea)) { const noPad = x > r.left && x < r.right && y > r.top && y < r.bottom; dedos.set(e.pointerId, { redea: 1, x, y, ox: noPad ? r.left + r.width / 2 : x, r: r.width * .3 }); }
  else return; e.preventDefault(); aplicar();
});
addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY; if (!d.redea) { const c = dentro(bchi, d.x, d.y, 1); if (c && !d.chi) whipPend = true; d.chi = c; } aplicar(); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (dedos.delete(e.pointerId)) aplicar(); });
addEventListener('contextmenu', e => { if (corr) e.preventDefault(); });
$('#btor').addEventListener('pointerdown', e => { e.preventDefault(); torcer(); e.currentTarget.classList.add('on'); }); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) $('#btor').addEventListener(t, e => e.currentTarget.classList.remove('on'));
const zerar = () => { for (const k in tecla) tecla[k] = 0; dedos.clear(); whipPend = false; aplicar(); };
addEventListener('blur', zerar);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (corr && !corr.pausa) pausar(); A.suspender(true); } else A.suspender(false); });
$('#pausa').addEventListener('click', () => pausar());
function pausar() { if (!corr || corr.fim) return; if (corr.pausa) return acoes.seguir(); corr.pausa = true; zerar(); const t = corr.treino, j = corr.jogador >= 0; caixa('Pausa', t ? '<p>O Nono espera.</p>' : j ? '<p>Desistir conta como último lugar.</p>' : '<p>Sua aposta continua valendo.</p>', (t ? bt('pularTreino', 'Pular treino') : j ? bt('desistir', 'Desistir') : bt('pular', 'Ver resultado')) + bt('mudoC', A.mudo ? 'Ligar som' : 'Desligar som') + bt('seguir', 'Continuar', 'ouro')); }
acoes.mudoC = (v, b) => { b.textContent = A.alternarMudo() ? 'Ligar som' : 'Desligar som'; };
acoes.seguir = () => { fechar(); if (corr) corr.pausa = false; };
acoes.pularTreino = () => { fechar(); terminar(); };
acoes.desistir = () => { fechar(); const r = corr.race, p = r.r[corr.jogador]; if (p.st !== 'out' && p.tf === null) { p.st = 'out'; p.downT = 0; } terminar(); };
acoes.pular = () => { fechar(); const r = corr.race; while (r.fase !== 'fim') { r.step(1 / 30); r.ev.length = 0; } terminar(); };

// ---------- corrida ----------
function iniciarCorrida({ corrida, l, jogador, foco = 0, aposta, treino }) {
  tela_ = 'corrida'; ui.innerHTML = ''; fechar(); medir();
  const m = V.mundo3(corrida.pista), race = new Race({ pista: corrida.pista, voltas: corrida.voltas, corredores: l, rng: G.rng, jogador, vence: aposta && !est.teve ? foco : -1 }); if (treino) race.tSolta = .7;
  corr = { corrida, race, m, l, jogador, foco, aposta, treino, vis: l.map(c => G.visual(c, c.contrada)), po: [], cam: new V.Camera(), acc: 0, vel: 1, pausa: false, aviso: '', avT: 0, casco: 0, hudT: 0, t: 0, passo: 0, usoR: 0 };
  demo = null; cv2.hidden = true; V.pintar(corr.vis); zerar(); hud.hidden = false; const j = jogador >= 0;
  for (const e of [redea, bgal, bchi, $('#barras')]) e.hidden = !j; $('#assist').hidden = j; $('#pulaT').hidden = !treino; $('#pos').hidden = $('#fila').hidden = l.length < 2; $('#volta').hidden = !!treino; $('#curva').hidden = true;
  if (!j) $('#assist .v').innerHTML = [1, 2].map(v => `<button class="btn p" data-a="vel" data-v="${v}">${v}x</button>`).join('') + bt('pular', 'Pular', 'p');
  desenharMapa(m.T); avisar(treino ? 'Segure GALOPE para sair' : j ? 'Espere a corda cair...' : `Toque em Torcer para empurrar ${l[foco].nome}!`, treino ? 99 : 2.6); A.musica('corrida'); A.som('rufo'); A.publico(treino ? 0 : corrida.pista === 'campo' ? .2 : .08);
}
acoes.vel = v => { corr.vel = +v; };
const avisar = (t, s = 1.6) => { corr.aviso = t; corr.avT = s; $('#aviso').textContent = t; };

let mapaBase; const mc = $('#mapa'), mg = mc.getContext('2d'), MW = 88, MH = 66; let mp;
function desenharMapa(T) {
  const xs = T.pts.map(p => p[0]), ys = T.pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), k = Math.min((MW - 14) / (b - a), (MH - 14) / (d - c)); mp = (x, y) => [MW / 2 + (x - (a + b) / 2) * k, MH / 2 + (y - (c + d) / 2) * k];
  mc.width = MW; mc.height = MH; mapaBase = document.createElement('canvas'); mapaBase.width = MW; mapaBase.height = MH; const q = mapaBase.getContext('2d');
  for (const [w, cor] of [[10, '#1d0f1c'], [6, '#e3bd86']]) { q.strokeStyle = cor; q.lineWidth = w; q.beginPath(); T.pts.forEach((p, i) => { const [x, y] = mp(p[0], p[1]); i ? q.lineTo(x, y) : q.moveTo(x, y); }); q.closePath(); q.stroke(); }
}
function eventos() {
  const r = corr.race, eu = corr.jogador, nome = i => contrada(corr.l[i].contrada).nome, seg = r.r[eu < 0 ? corr.foco : eu];
  for (const e of r.ev) {
    const perto = e.i < 0 || Math.abs(r.gap(seg, r.r[e.i])) < 260, meu = e.i === seg.i;
    if (e.tipo === 'solta') { A.som('solta'); if (!corr.treino && !r.falsa) avisar('Già la mossa!', 1.1); }
    if (e.tipo === 'falsa') { A.som('falsa'); avisar('Mossa falsa! Você larga atrasado', 1.8); }
    if (e.tipo === 'chicote' && (e.i === eu || perto && Math.random() < .3)) A.som('chicote');
    if (e.tipo === 'toque' && (e.i === eu || e.x === eu)) { A.som('casco', 1); corr.cam.trem = .15; avisar('Desencoste!', .6); vibrar(30); }
    if (e.tipo === 'queda') {
      const q = r.r[e.i]; if (perto) A.som('queda', meu ? 1 : .5); for (let k = 0; k < 16; k++) poeira(corr, q, 1.7);
      if (meu) { corr.cam.trem = .45; vibrar(120); if (eu >= 0) avisar(e.x === 'muro' ? 'Rápido demais na curva!' : e.x === 'exausto' ? 'O cavalo desabou de cansaço!' : 'Os cavalos se bateram!', 1.8); else avisar(`${corr.l[e.i].nome} caiu!`, 1.4); } else if (perto && corr.avT <= 0) avisar(`${nome(e.i)} caiu!`, 1);
    }
    if (e.tipo === 'distende' && e.i === eu) avisar('O cavalo se machucou! Menos chicote', 1.6);
    if (e.tipo === 'fora' && e.i === eu) avisar('Seu cavalo não consegue continuar', 2.5);
    if (e.tipo === 'chega') { if (e.x === 1) A.publico(corr.treino ? 0 : .45); if (corr.treino) avisar('Muito bem!', 3); else if (meu) avisar(`${ord(e.x)} lugar${e.x === 1 ? '!' : ''}`, 3); else if (e.x === 1) avisar(`${nome(e.i)} vence!`, 1.6); }
  }
  r.ev.length = 0;
}
const vibrar = n => { try { navigator.vibrate?.(n); } catch { } };
function poeira(c, r, f = 1) { const q = c.m.T.pos(r.s - 9, r.d); c.po.push({ x: q.x + (Math.random() - .5) * 8 * f, y: 1 + Math.random() * 2, z: q.y + (Math.random() - .5) * 8 * f, vx: (Math.random() - .5) * 14 * f, vy: 7 + Math.random() * 12 * f, vz: (Math.random() - .5) * 14 * f, t: .3 + Math.random() * .4 * f, r: 1.6 + Math.random() * 2.6 * f, k: 0 }); }
function mexerPoeira(c, dt) { if (c.race.fase !== 'canape') for (const x of c.race.r) if (x.st === 'run' && x.v > 55 && Math.random() < dt * 13) poeira(c, x, .8); for (const q of c.po) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 14 * dt; q.r += 5 * dt; } c.po = c.po.filter(q => q.t > 0); }

function guiarTreino(p, inp, dt) { // o Nono ensina um comando por vez
  const c = corr, L = c.m.T, cv = c.curva; p.hurt = 0; if (inp.dir) c.usoR += dt; if (p.v < 30 && c.passo > 0 && p.st === 'run') c.parado = (c.parado || 0) + dt; else c.parado = 0;
  const diz = t => { if (c.aviso !== t && (c.avT <= 0 || c.avT > 9)) avisar(t, 99); }; if (p.tf !== null) return;
  if (c.passo === 0) { diz('Segure GALOPE para sair'); if (p.v > 62) { c.passo = 1; c.usoR = 0; c.avT = 0; } }
  else if (c.passo === 1) { diz('Arraste a RÉDEA para os lados'); if (c.usoR > .7) { c.passo = 2; c.avT = 0; } }
  else if (c.passo === 2) { diz(cv?.mal ? 'Setas vermelhas: SOLTE o galope!' : cv?.dentro ? 'Rédea para a DIREITA na curva' : 'Fique no meio da pista. Vem uma curva'); if (cv?.dentro) c.fez = 1; if (c.fez && !cv) { c.passo = 3; c.avT = 0; c.w0 = p.chicotadas; } }
  else if (c.passo === 3) { diz('Reta! Toque no CHICOTE'); if (p.chicotadas > c.w0) { c.passo = 4; c.avT = 0; avisar('Rá! Voou! Mas chicote demais machuca', 2.6); } }
  else if (c.avT <= 0 || c.avT > 9) diz(c.parado > 1 ? 'Segure GALOPE' : cv?.mal ? 'Solte antes da curva' : 'Até a linha! Galope com o fôlego, solte nas curvas');
  bgal.classList.toggle('dica', c.passo === 0); redea.classList.toggle('dica', c.passo === 1); bchi.classList.toggle('dica', c.passo === 3);
}
function proxCurva(r, p) { // próxima curva fechada e se a velocidade está boa
  const T = corr.m.T, L = T.len, s = ((p.s % L) + L) % L; for (const x of T.curvas) { const falta = x.a - s; if (falta < 230 && s < x.b - 20 || falta < -L + 230) return { nome: x.nome, dentro: s >= x.a, mal: p.v > r.vSegura(p) * 1.03 }; } return null;
}
function atualizar(dt) {
  const c = corr, r = c.race, p = r.r[c.jogador], h = 1 / 60;
  const inp = { gal: tecla.gal || pad.gal, dir: Math.max(-1, Math.min(1, tecla.dir - tecla.esq + pad.dir)), whip: false }; if (c.treino && r.fase === 'canape') inp.gal = 0;
  c.acc += Math.min(.1, dt) * c.vel;
  while (c.acc >= h) { c.acc -= h; inp.whip = false; if (whipPend && p && p.whipT <= .05) { inp.whip = r.fase === 'corrida'; whipPend = false; } r.step(h, inp); eventos(); if (r.fase === 'fim') break; }
  c.t += dt; c.avT -= dt; if (c.avT <= 0 && c.aviso) avisar('', 0);
  const f = p || r.r[c.foco]; if (f.st === 'run' && f.v > 8) { const a = c.fa ?? f.fase; for (const q of [.05, .3, .5]) { const d = Math.floor(f.fase - q) - Math.floor(a - q); if (d === 1) A.som('casco', q === .05 ? 1 : .7); } } c.fa = f.fase;
  mexerPoeira(c, dt);
  if (p && r.fase === 'corrida') {
    c.curva = p.st === 'run' && p.tf === null ? proxCurva(r, p) : null; const k = c.curva && (c.curva.nome || 'curva') + Math.floor(p.s / c.m.T.len); if (k && k !== c.ck) { c.ck = k; A.som('curva'); } if (c.treino) guiarTreino(p, inp, dt);
  }
  const ult = f.s > r.dist - c.m.T.len && r.fase === 'corrida' && r.voltas > 1; if (ult && !c.ult) { c.ult = 1; A.urgencia(1); if (p) avisar('Última volta!', 1.5); }
  if (r.fase === 'fim' && !c.fim) { c.fim = true; terminar(); }
}
function terminar() {
  const c = corr, r = c.race, ordem = r.ordem(), ids = ordem.map(x => c.l[x.i].contrada); hud.hidden = true; corr = null; A.publico(.03); A.urgencia(0); for (const b of [bgal, redea, bchi]) b.classList.remove('dica'); zerar();
  if (c.treino) return depoisTreino();
  const tab = `<table>${ordem.map((x, i) => `<tr class="${x.i === c.jogador || (c.aposta && x.i === c.foco) ? 'eu' : ''}"><td>${x.st === 'out' ? '' : ord(i + 1)}</td><td>${br(c.l[x.i].contrada)} ${contrada(c.l[x.i].contrada).nome}${x.scosso ? ' <small>scosso</small>' : ''}</td><td>${x.st === 'out' ? 'abandonou' : x.tf ? (x.tf - r.t0).toFixed(1).replace('.', ',') + ' s' : 'na pista'}</td></tr>`).join('')}</table>`;
  const nonna = '<p class="obj">Seus bolsos estavam vazios. Nona Pina lhe deu uns trocados e uma bronca.</p>'; A.musica('menu');
  if (c.aposta) {
    const o = G.liquidar(est, c.aposta, ids), nome = c.l[c.foco].nome; salvar(); A.som(o.ok ? 'vitoria' : 'derrota');
    const preco = est.mercado[0].preco, rico = !est.teve && est.dinheiro >= preco; seq = []; if (rico) seq.push(['ganhou1']); destino = rico ? acoes.mercado : hub;
    return pagina('resultado', `<h2>${o.ok ? `${nome} venceu!` : `${nome} chegou em ${lugar(o.lugar)}`}</h2><p class="res ${o.ok ? 'bom' : 'mau'}">${o.ok ? `Você recebeu ${din(o.ganho)}` : `Você perdeu ${din(c.aposta.valor)}`}</p>${o.nonna && est.teve ? nonna : ''}${tab}`, bt('seguirHist', 'Continuar', 'ouro'));
  }
  const p = r.r[c.jogador], cav = G.ativo(est), nome = cav.nome, pos = ordem.indexOf(p) + 1, fora = p.st === 'out', v = pos === 1 && !fora, primeira = v && !est.venceu[c.corrida.id];
  const o = G.concluir(est, c.corrida, { pos, hurt: p.hurt, quedas: p.quedas, fora, ordem: ids }); salvar(); A.som(v ? 'vitoria' : 'derrota');
  seq = []; destino = hub; if (primeira) seq.push(['venceu_' + c.corrida.id]); if (o.aposentado) seq.push(['aposentou', nome]); else if (o.gravidade === 'grave' && !est.viu.grave) seq.push(['grave', nome]); if (o.nonna && !est.viu.nonna) seq.push(['nonna']);
  pagina('resultado', `<h2>${v ? (c.corrida.palio ? 'O Palio é seu!' : 'Vitória!') : fora ? 'Fora da corrida' : lugar(pos)[0].toUpperCase() + lugar(pos).slice(1) + ' lugar'}</h2>
  <p class="res ${o.premio ? 'bom' : ''}">${o.premio ? 'Prêmio de ' + din(o.premio) : 'Sem prêmio'}${o.fama ? `, +${o.fama} de fama` : ''}</p>${o.rival.length ? `<p>Você chegou à frente da rival ${o.rival.map(x => contrada(x).nome).join(' e ')}. A contrada festeja.</p>` : ''}
  ${o.gravidade ? `<p class="${o.gravidade === 'grave' ? 'mau' : ''}">${{ leve: `${nome} tem arranhões leves.`, moderado: `${nome} se machucou e precisa de cuidados.`, grave: `${nome} se feriu gravemente.` }[o.gravidade]} ${o.aposentado ? '' : `Saúde: ${cav.saude}%.`}${o.gravidade === 'grave' && !o.aposentado ? ' Outro ferimento assim pode encerrar a carreira dele.' : ''}</p>` : ''}
  ${o.aposentado ? `<p class="obj"><b>${nome} não corre mais.</b></p>` : ''}${o.nonna && est.viu.nonna ? nonna : ''}${tab}`, (o.gravidade && !o.aposentado && !seq.length ? bt('estabulo', 'Cuidar do cavalo') : '') + bt('seguirHist', 'Continuar', 'ouro'));
}
let seq = [], destino = null;
acoes.seguirHist = () => { const s = seq.shift(); s ? cena(s[0], acoes.seguirHist, { nome: s[1] }) : (destino || hub)(); };

// ---------- desenho ----------
function desenharCorrida(dt) {
  const c = corr, r = c.race, T = c.m.T, f = r.r[c.jogador < 0 ? c.foco : c.jogador]; let olho = f; if (c.jogador < 0 && f.st === 'out') olho = r.ordem()[0];
  c.cam.seguir(T, olho, dt, W, H); V.desenhar({ ...c, corda: r.fase === 'canape' }, W, H);
  c.hudT -= dt; if (c.hudT > 0) return; c.hudT = .08;
  const ordm = r.ordem(), pos = ordm.indexOf(f) + 1, volta = Math.min(r.voltas, Math.max(1, Math.floor(f.s / T.len) + 1));
  $('#pos').innerHTML = `${pos}<sup>º</sup>`; $('#volta').textContent = r.voltas > 1 ? `Volta ${volta} de ${r.voltas}` : 'Volta única';
  if (c.jogador >= 0) {
    $('#bfol').style.width = f.sta + '%'; $('#bris').style.width = f.risk + '%'; $('#bfer').style.width = Math.min(100, f.hurt / 60 * 100) + '%';
    const e = $('#curva'), k = r.fase === 'corrida' ? c.curva : null; e.hidden = !k; if (k) { e.classList.toggle('mal', k.mal); e.firstElementChild.textContent = '>>>'; e.lastElementChild.textContent = k.mal ? 'Solte o galope!' : k.nome || 'Curva'; }
  } else $('#btor').style.setProperty('--an', (f.animo || 0) * 100 + '%');
  const chave = ordm.map(x => x.i + (x.st === 'out' ? 'x' : '')).join(); if (chave !== c.chave) { c.chave = chave; $('#fila').innerHTML = ordm.map(x => `<li class="${x === f ? 'eu' : ''} ${x.st === 'out' ? 'out' : ''}"><img src="${escudoURL(c.l[x.i].contrada)}" alt="${contrada(c.l[x.i].contrada).nome}"></li>`).join(''); }
  mg.clearRect(0, 0, MW, MH); mg.drawImage(mapaBase, 0, 0); for (const x of r.r.slice().sort((a, b) => (a === f) - (b === f))) { if (x.st === 'out') continue; const w = T.pos(x.s, x.d), [a, b] = mp(w.x, w.y), e = x === f ? 4 : 2; mg.fillStyle = x === f ? '#fff0d0' : '#1d0f1c'; mg.fillRect(Math.round(a) - e, Math.round(b) - e, e * 2, e * 2); mg.fillStyle = contrada(c.l[x.i].contrada).cores[0]; mg.fillRect(Math.round(a) - e + 1, Math.round(b) - e + 1, e * 2 - 2, e * 2 - 2); }
}
function desenharDemo(dt) {
  const d = demo; d.t += dt; if (d.vivo) { d.acc = (d.acc || 0) + dt; while (d.acc > 1 / 60) { d.acc -= 1 / 60; d.race.step(1 / 60); } d.race.ev.length = 0; mexerPoeira(d, dt); if (d.race.fase === 'fim') demo = Object.assign(ensaio(d.tipo, true)); }
  d.cam.seguir(d.m.T, d.race.r[d.foco], dt, W, H); V.desenhar({ ...d, corda: d.race.fase === 'canape' }, W, H);
}
function desenharEstabulo(t) {
  const w = visto.w, alto = tela_ === 'fala' && visto.h > visto.w, h = alto ? Math.round(visto.h * .8) : visto.h; if (w < 8 || h < 8) return; g.fillStyle = '#1d0f1c'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const b = img[(fundo === 'noite' ? 'noite' : 'estabulo') + (w > h * 1.15 ? '-h' : '-v')], k = Math.max(1, w / b.width, h / b.height), bw = Math.round(b.width * k), bh = Math.round(b.height * k); g.drawImage(b, Math.round(b.width < 400 ? Math.max(w - bw, Math.min(0, w / 2 - bw * .61)) : (w - bw) / 2), Math.round((h - bh) * (h < bh ? .62 : 1)), bw, bh);
  if (cavCena) { const s = quadro2D('retrato', Math.floor(t * 8) % 12, G.visual(cavCena, est.contrada)), z = Math.max(.5, Math.min(1.5, w / 236, h / (tela_ === 'fala' ? 330 : 214))), sw = Math.round(256 * z), sh = Math.round(224 * z), y = tela_ === 'fala' ? h * (alto ? .88 : .86) - sh : Math.min(h * .93, h / 2 + sh * .62) - sh; g.drawImage(s, Math.round((w - sw) / 2), Math.round(Math.max(h < 230 ? h - sh : 0, y)), sw, sh); }
  g.restore();
}
let ant = performance.now();
function quadro(t) {
  const dt = Math.min(.1, (t - ant) / 1000); ant = t;
  if (dial && dial.n < dial.txt.length) { const a = Math.floor(dial.n); dial.n = Math.min(dial.txt.length, dial.n + dt * 48); if (Math.floor(dial.n / 3) > Math.floor(a / 3)) A.som('voz'); escrever(); }
  if (corr) { if (!corr.pausa) atualizar(dt); if (corr) desenharCorrida(corr.pausa ? 0 : dt); } else if (demo) desenharDemo(dt); else desenharEstabulo(t / 1000);
  requestAnimationFrame(quadro);
}
(async () => {
  medir(); if (!iniciarGL(tela)) { ui.innerHTML = '<p class="carrega" style="padding:24px;text-align:center">Este navegador está sem WebGL 2. Atualize o navegador ou ative a aceleração gráfica para jogar.</p>'; return; }
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); if (corr) corr.pausa = true; caixa('A tela se apagou', '<p>O aparelho interrompeu os gráficos. Seu progresso está salvo.</p>', bt('recarregar', 'Voltar ao jogo', 'ouro')); });
  desenharIcone('galope', bgal.firstElementChild); desenharIcone('chicote', bchi.firstElementChild);
  try { await Promise.all([carregarImagens(['galope', 'scosso', 'chicote', 'queda', 'parado', 'largada', 'retrato', 'estabulo-h', 'estabulo-v', 'noite-h', 'noite-v']), document.fonts.load('20px Jersey'), document.fonts.load('40px Jacquard')]); } catch { ui.innerHTML = `<div class="carrega" style="text-align:center">Os cavalos não chegaram. Verifique a conexão.<br><br>${bt('recarregar', 'Tentar de novo', 'ouro')}</div>`; return; }
  V.prepararSprites(); titulo(); requestAnimationFrame(quadro);
})();
acoes.recarregar = () => location.reload();
window.__palio = { get est() { return est; }, set est(v) { est = v; }, get corr() { return corr; }, get dial() { return dial; }, G, hub, acoes, cena, fimCena };
