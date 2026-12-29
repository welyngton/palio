import * as G from './game.js';
import * as A from './audio.js';
import { CONTRADAS, contrada, RACAS, raca, STATS, SLOTS, ACESSORIOS, CORRIDAS } from './data.js';
import { Race, GRAVE } from './race.js';
import { sprite, sombra, boneco, dirDe, DIRS, EL } from './horse.js';
import { escudo, escudoURL } from './emblem.js';
import { mundo } from './world.js';
import { desenharCena } from './scene.js';
import { HALF } from './track.js';

const $ = s => document.querySelector(s), tela = $('#tela'), g = tela.getContext('2d', { alpha: false }), ui = $('#ui'), hud = $('#hud'), modal = $('#modal');
let est = G.carregar(), W = 300, H = 300, esc = 1, visto = { w: 300, h: 300 }, tela_ = 'titulo', corr = null;
const esp = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const din = v => v.toLocaleString('pt-BR') + (v === 1 ? ' scudo' : ' scudi');
const br = (id, cls = 'br') => `<img class="${cls}" src="${escudoURL(id)}" alt="">`;
const ord = n => n + 'º';

// ---------- tamanho: celular, dobrável, tablet e PC ----------
function medir() {
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, dw = w * dpr, dh = h * dpr;
  esc = Math.max(1, Math.round(Math.min(dw / 300, dh / 270, Math.max(dw, dh) / 420)));
  W = Math.ceil(dw / esc); H = Math.ceil(dh / esc); tela.width = W; tela.height = H; tela.style.width = W * esc / dpr + 'px'; tela.style.height = H * esc / dpr + 'px'; g.imageSmoothingEnabled = false;
  // painel: embaixo na vertical, à direita na horizontal; respeita a dobra quando o navegador informa
  const seg = (window.viewport?.segments || window.visualViewport?.segments) ?? null; let p;
  if (seg?.length === 2) p = { x: seg[1].x ?? seg[1].left, y: seg[1].y ?? seg[1].top, w: seg[1].width, h: seg[1].height };
  else if (w >= h && w >= 640) { const pw = Math.round(Math.min(Math.max(w * .48, 360), 760)); p = { x: w - pw, y: 0, w: pw, h }; }
  else { const c = h < 480 ? 0 : Math.round(h * (tela_ === 'hub' ? .36 : .24)); p = { x: 0, y: c, w, h: h - c }; }
  if (tela_ === 'titulo') { p = { x: 0, y: 0, w, h }; visto = { w: W, h: H }; }
  else visto = p.x > 0 ? { w: Math.ceil(p.x * dpr / esc), h: H } : { w: W, h: Math.ceil(p.y * dpr / esc) };
  const z = tela_ === 'titulo' ? 1 : Math.max(1, Math.min(1.7, p.h / 860, p.w / 480)); ui.style.zoom = z; for (const k in p) p[k] /= z;
  for (const [k, v] of [['--px', p.x], ['--py', p.y], ['--pw', p.w], ['--ph', p.h]]) ui.style.setProperty(k, v + 'px');
}
addEventListener('resize', medir); screen.orientation?.addEventListener?.('change', medir);

// ---------- telas ----------
const acoes = {};
function pagina(nome, corpo, pe = '', semCab = false) {
  const troca = tela_ !== nome; tela_ = nome; const rolagem = troca ? 0 : ui.querySelector('.corpo')?.scrollTop || 0;
  hud.hidden = true;
  const cab = semCab || !est ? '' : `<header class="cab">${br(est.contrada, '')}<div class="q"><b>${contrada(est.contrada).nome}</b><small>${G.data(est)}</small></div><div class="din">${din(est.dinheiro)}<small>Fama ${est.fama}</small></div></header>`;
  ui.innerHTML = nome === 'titulo' ? corpo : `<section class="painel">${cab}<div class="corpo">${corpo}</div>${pe ? `<div class="pe">${pe}</div>` : ''}</section>`;
  medir(); const c = ui.querySelector('.corpo'); if (c) c.scrollTop = rolagem;
}
const bt = (a, t, cls = '', arg = '', dis = false) => `<button class="btn ${cls}" data-a="${a}" data-v="${esp(arg)}" ${dis ? 'disabled' : ''}>${t}</button>`;
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; A.iniciar(); A.som('toque'); acoes[b.dataset.a]?.(b.dataset.v, b); });
function caixa(titulo, texto, botoes) { modal.hidden = false; modal.innerHTML = `<div class="cx" role="dialog" aria-modal="true"><h2>${titulo}</h2>${texto}<div class="linha">${botoes}</div></div>`; modal.querySelector('button')?.focus(); }
const fechar = acoes.fechar = () => { modal.hidden = true; modal.innerHTML = ''; };
const salvar = () => est && G.salvar(est);

function titulo() {
  A.musica('menu'); A.publico(0);
  pagina('titulo', `<div class="titulo"><div><h1>Palio 1687</h1><p>Dezessete contradas, três voltas, uma vencedora</p></div><div class="acoes">${est ? bt('hub', 'Continuar história', 'ouro') + bt('recomecar', 'Começar de novo') : bt('novo', 'Começar história', 'ouro')}</div></div>`, '', true);
}
acoes.recomecar = () => caixa('Começar de novo?', '<p>Seus cavalos, seu dinheiro e sua fama serão apagados.</p>', bt('fechar', 'Manter', 'claro') + bt('apagar', 'Apagar tudo'));
acoes.apagar = () => { fechar(); G.apagar(); est = null; acoes.novo(); };
let escolha = 'bruco';
acoes.novo = () => { const c = contrada(escolha); pagina('contrada', `<h2>Sua contrada</h2><p>Siena, março de 1687. Em qual das 17 contradas você nasceu? Você vai defender estas cores no Palio.</p><div class="contr">${CONTRADAS.map(c => `<button data-a="contr" data-v="${c.id}" aria-pressed="${c.id === escolha}">${br(c.id, '')}${c.nome}<small>${c.pt}</small></button>`).join('')}</div>`, `<div class="x" style="flex:1;line-height:1.2"><b>${c.nome}</b><br><small>Terzo de ${c.terzo}. ${c.rival.length ? 'Rival: ' + c.rival.map(r => contrada(r).nome).join(' e ') : 'Sem rival'}.</small></div>${bt('jurar', 'Jurar as cores', 'ouro')}`, true); };
acoes.contr = v => { escolha = v; acoes.novo(); };
acoes.jurar = () => { est = G.novoJogo(escolha); salvar(); caixa('Vinte scudi no bolso', `<p>Você varre estábulos da ${contrada(escolha).nome} e sonha em correr o Palio. Mas ninguém entra na Piazza del Campo sem um cavalo.</p><p>O mais simples do mercado custa 60 scudi. Você tem 20. Os sineses resolvem isso do jeito de sempre: apostando.</p>`, bt('intro', 'Ir às apostas', 'ouro')); hub(); };
acoes.intro = () => { fechar(); acoes.apostas(); };

function objetivo() {
  if (!est.teve) return `Aposte nos cavalos e junte <b>${din(est.mercado[0].preco)}</b> para comprar um ronzino.`;
  if (!est.cavalos.length) return 'Seu estábulo está vazio. Aposte e compre outro cavalo.';
  const p = CORRIDAS.find(c => !est.venceu[c.id]);
  if (!p) return 'Você é uma <b>lenda de Siena</b>. Defenda seu nome quantas vezes quiser.';
  if (!G.liberada(est, p)) return `Junte <b>${p.fama} de fama</b> para entrar em: ${p.nome}.`;
  return `Vença: <b>${p.nome}</b>, ${p.local}.`;
}
function hub() {
  A.musica('menu'); A.publico(0); const c = G.ativo(est);
  pagina('hub', `<p class="obj">${objetivo()}</p>${c ? `<div class="linha"><div class="x"><h3>${c.nome}</h3><small>${raca(c.raca).nome}, saúde ${c.saude}%</small></div></div>` : ''}<div class="menu">${c ? bt('corridas', 'Correr', 'ouro largo') : bt('apostas', 'Apostar', 'ouro largo')}${c ? bt('apostas', 'Apostar') : ''}${bt('mercado', 'Mercado de cavalos')}${bt('estabulo', 'Estábulo e treino', '', '', !est.cavalos.length && !est.pasto.length)}${bt('loja', 'Acessórios', '', '', !est.teve)}${bt('ajuda', 'Regras do Palio', 'claro')}${bt('mudo', A.mudo ? 'Ligar som' : 'Desligar som', 'claro')}</div>`);
}
acoes.hub = () => { fechar(); hub(); }; acoes.mudo = () => { A.alternarMudo(); hub(); };
const voltar = bt('hub', 'Voltar', 'claro');

const icones = {};
function icone(c, id = est.contrada, montado = false) { const o = { ...G.visual(c, id, montado), pose: 'parado' }, k = JSON.stringify(o); return icones[k] ||= sprite(o, 1, 0, 2).toDataURL(); }
const cavImg = (c, id, m) => `<img class="cav" src="${icone(c, id, m)}" alt="">`;
function barras(c, acoesTreino) {
  const ef = G.efeitos(c), teto = raca(c.raca).teto;
  return `<div class="st" ${acoesTreino ? 'style="gap:9px"' : ''}>${STATS.map(s => { const v = c.stats[s.k], x = ef[s.k] || 0, p = G.custoTreino(c, s.k); return `<span title="${s.dica}">${s.nome}</span><span class="bar"><i class="o" style="width:${Math.min(100, v + x)}%"></i><i style="width:${v}%"></i><em style="left:${teto}%"></em></span>${acoesTreino ? (G.podeTreinar(c, s.k) ? bt('treinar', `+4 por ${p}`, 'p', s.k, est.dinheiro < p) : '<small>No limite</small>') : `<b>${v}${x ? '+' + x : ''}</b>`}`; }).join('')}</div>`;
}
acoes.mercado = () => pagina('mercado', `<h2>Mercado de cavalos</h2><p>Você tem ${est.cavalos.length} de ${G.MAX_CAVALOS} cavalos. A marca preta nas barras mostra até onde o treino leva.</p><div class="grade">${est.mercado.map(c => `<article class="cart ${est.dinheiro < c.preco ? 'lock' : ''}"><div class="linha">${cavImg(c)}<div class="x"><h3>${c.nome}</h3><small>${raca(c.raca).nome}. ${raca(c.raca).desc}</small></div></div>${barras(c)}<div class="linha"><span class="x preco">${din(c.preco)}</span>${bt('comprar', 'Comprar', 'ouro p', c.id, est.dinheiro < c.preco || est.cavalos.length >= G.MAX_CAVALOS)}</div></article>`).join('')}</div>`, voltar);
acoes.comprar = v => { const prim = !est.teve, c = G.comprar(est, +v); if (!c) return A.som('nao'); A.som('moeda'); salvar(); acoes.mercado(); caixa(prim ? 'Seu primeiro cavalo' : 'Negócio fechado', `<p>${c.nome} agora corre pela ${contrada(est.contrada).nome}.</p>${prim ? '<p>Na corrida, segure o galope nas retas. Antes das curvas, solte e puxe para dentro. Não encoste em ninguém: cavalos que se tocam caem.</p>' : ''}`, bt('hub', 'Levar ao estábulo', 'ouro')); };

acoes.estabulo = () => {
  const c = G.ativo(est), v = c && G.valor(c);
  pagina('estabulo', `<h2>Estábulo</h2>${est.cavalos.length > 1 ? `<div class="abas">${est.cavalos.map(x => bt('usar', x.nome, x === c ? 'ouro p' : 'claro p', x.id)).join('')}</div>` : ''}${c ? `<article class="cart"><div class="linha">${cavImg(c)}<div class="x"><h3>${c.nome}</h3><small>${raca(c.raca).nome}<br>${c.vitorias} ${c.vitorias === 1 ? 'vitória' : 'vitórias'} em ${c.corridas} ${c.corridas === 1 ? 'corrida' : 'corridas'}${c.graves ? `<br><span class="mau">${c.graves} ${c.graves === 1 ? 'ferimento grave' : 'ferimentos graves'}</span>` : ''}</small></div></div>
  <div class="st"><span>Saúde</span><span class="bar"><i class="${c.saude < 50 ? 'r' : ''}" style="width:${c.saude}%"></i></span><b>${c.saude}%</b></div>${bt('curar', c.saude < 100 ? `Chamar o ferrador por ${din(G.custoCura(c))}` : 'Saúde perfeita', 'p', '', c.saude >= 100 || est.dinheiro < G.custoCura(c))}</article>
  <article class="cart"><h3>Treino</h3>${barras(c, true)}</article>
  <article class="cart"><h3>Vale ${din(v.total)}</h3><table>${v.partes.map(p => `<tr><td>${p[0]}</td><td class="${p[1] < 0 ? 'mau' : ''}">${p[1]}</td></tr>`).join('')}</table><small>Vencer, treinar e apresentar o cavalo na feira aumenta o preço.</small><div class="linha">${bt('brilhar', c.brilho < 5 ? `Apresentar por ${G.custoBrilho(c)}` : 'Já é famoso', 'p', '', c.brilho >= 5 || est.dinheiro < G.custoBrilho(c))}${bt('vender', 'Vender', 'claro p')}</div></article>` : ''}
  ${est.pasto.length ? `<article class="cart"><h3>Aposentados na Montagnola</h3>${est.pasto.map(p => `<div>${p.nome}, ${raca(p.raca).nome.toLowerCase()}, ${p.vitorias} ${p.vitorias === 1 ? 'vitória' : 'vitórias'}</div>`).join('')}<small>Vivem soltos no pasto, sem chicote.</small></article>` : ''}`, voltar + (c ? bt('loja', 'Acessórios') : bt('mercado', 'Mercado')));
};
acoes.usar = v => { est.ativo = +v; salvar(); acoes.estabulo(); };
const feito = (ok, som = 'ok') => { A.som(ok ? som : 'nao'); salvar(); acoes.estabulo(); };
acoes.treinar = k => feito(G.treinar(est, G.ativo(est), k)); acoes.curar = () => feito(G.curar(est, G.ativo(est))); acoes.brilhar = () => feito(G.brilhar(est, G.ativo(est)));
acoes.vender = () => { const c = G.ativo(est); caixa(`Vender ${c.nome}?`, `<p>Um comprador oferece ${din(G.valor(c).total)}. Os acessórios ficam com você.</p>`, bt('fechar', 'Ficar', 'claro') + bt('venderSim', 'Vender', 'ouro')); };
acoes.venderSim = () => { fechar(); G.vender(est, G.ativo(est)); A.som('moeda'); salvar(); est.cavalos.length ? acoes.estabulo() : acoes.mercado(); };

let slot = 'ferradura';
const NEF = { vel: 'velocidade', arr: 'arranque', fol: 'fôlego', cur: 'curva', res: 'resistência' };
const descEf = ef => Object.entries(ef).map(([k, v]) => NEF[k] ? `+${v} ${NEF[k]}` : ({ queda: `quedas machucam ${Math.round(v * 100)}% menos`, risco: `chicote arrisca ${Math.round(v * 100)}% menos`, forca: `chicote ${Math.round(v * 100)}% mais forte`, remonta: `remonta mais rápido`, valor: `+${Math.round(v * 100)}% no preço de venda`, fama: `+${Math.round(v * 100)}% de fama` })[k]).join(', ');
acoes.loja = v => {
  if (v) slot = v; const c = G.ativo(est);
  pagina('loja', `<h2>Acessórios</h2><div class="abas">${SLOTS.map(s => bt('loja', s.nome, s.k === slot ? 'ouro p' : 'claro p', s.k)).join('')}</div><div class="grade">${ACESSORIOS.filter(a => a.slot === slot).map(a => { const tem = est.bau.includes(a.id), usa = c?.acess[a.slot] === a.id; return `<article class="cart ${usa ? 'sel' : !tem && est.dinheiro < a.preco ? 'lock' : ''}"><h3>${a.nome}</h3><small>${descEf(a.ef)}</small><div class="linha"><span class="x preco">${tem ? 'É seu' : din(a.preco)}</span>${tem ? bt('equipar', usa ? 'Tirar' : 'Usar', 'p', a.id, !c) : bt('compAc', 'Comprar', 'ouro p', a.id, est.dinheiro < a.preco)}</div></article>`; }).join('')}</div>${c ? `<article class="cart"><div class="linha">${cavImg(c, est.contrada, true)}<div class="x"><h3>${c.nome}</h3></div></div>${barras(c)}</article>` : ''}`, voltar + bt('estabulo', 'Estábulo'));
};
acoes.compAc = v => { A.som(G.comprarAcessorio(est, v) ? 'moeda' : 'nao'); salvar(); acoes.loja(); };
acoes.equipar = v => { G.equipar(est, G.ativo(est), v); salvar(); acoes.loja(); };

acoes.corridas = () => {
  const c = G.ativo(est);
  pagina('corridas', `<h2>Correr</h2>${c.saude < G.MIN_SAUDE ? `<p class="obj">${c.nome} está ferido demais para correr. Chame o ferrador ou espere uma semana apostando.</p>` : c.saude < 60 ? `<p class="obj">${c.nome} está com ${c.saude}% de saúde. Outra queda pode ser grave.</p>` : ''}<div class="grade">${CORRIDAS.map(r => { const ok = G.liberada(est, r); return `<article class="cart ${ok ? '' : 'lock'}"><h3>${r.palio && est.correu[r.id] ? r.nome + ', edição extraordinária' : r.nome}</h3><small>${r.palio && est.correu[r.id] ? 'Piazza del Campo' : r.local}. ${r.texto}</small><small>${r.voltas} voltas, ${r.n} cavalos. Prêmio de ${din(r.premio[0])}${r.taxa ? `, inscrição de ${r.taxa}` : ''}.</small><div class="linha"><span class="x"><small>${est.venceu[r.id] ? `Vencida ${est.venceu[r.id]} ${est.venceu[r.id] === 1 ? 'vez' : 'vezes'}` : ok ? '' : r.depois && !est.venceu[r.depois] ? 'Vença antes o Palio de Provenzano' : `Pede ${r.fama} de fama`}</small></span>${ok ? bt('largada', 'Inscrever', 'ouro p', r.id, est.dinheiro < r.taxa || c.saude < G.MIN_SAUDE) : ''}</div></article>`; }).join('')}</div>`, voltar);
};
let pareo = null;
acoes.largada = v => {
  const r = CORRIDAS.find(x => x.id === v); pareo = { r, l: G.escalar(est, r) }; const l = pareo.l.slice().sort((a, b) => a.pos - b.pos);
  pagina('largada', `<h2>${r.palio ? 'Entre os canapi' : 'Na linha'}</h2><p>${r.palio ? 'O sorteio definiu a ordem. O último da lista é a rincorsa: quando ele arranca, o mossiere solta a corda.' : 'O primeiro da lista larga por dentro.'} Galopar antes da corda cair é falsa largada.</p><table>${l.map((x, i) => `<tr class="${x.eu ? 'eu' : ''}"><td>${i + 1}</td><td>${br(x.contrada)} ${contrada(x.contrada).nome}${contrada(est.contrada).rival.includes(x.contrada) ? ' <b class="mau">rival</b>' : ''}</td><td>${x.nome}</td></tr>`).join('')}</table>`, bt('corridas', 'Desistir', 'claro') + bt('correr', 'À mossa!', 'ouro'));
};
acoes.correr = () => iniciarCorrida({ corrida: pareo.r, l: pareo.l, jogador: 0 });

let ap = null;
acoes.apostas = () => { ap = { l: G.montarPareo(est), sel: null, tipo: 'vencer', valor: Math.min(10, est.dinheiro) }; telaAposta(); };
function telaAposta() {
  const s = ap.l.find(x => x.contrada === ap.sel), odd = s && s[ap.tipo], lim = Math.min(est.dinheiro, G.LIMITE(est)); ap.valor = Math.max(1, Math.min(ap.valor, lim));
  const fichas = [...new Set([5, 10, 20, 50, 100].filter(x => x < lim).concat(lim))];
  pagina('aposta', `<h2>Apostas na Piazza</h2><p>Duas voltas, seis cavalos. Repare na forma do dia: os banqueiros não olham para ela.</p><div class="abas">${bt('tipo', 'Vencer', ap.tipo === 'vencer' ? 'ouro p' : 'claro p', 'vencer')}${bt('tipo', 'Chegar entre os 3', ap.tipo === 'podio' ? 'ouro p' : 'claro p', 'podio')}</div><div class="grade">${ap.l.map(x => `<button class="cart par ${x.contrada === ap.sel ? 'sel' : ''}" data-a="sel" data-v="${x.contrada}" aria-pressed="${x.contrada === ap.sel}"><div class="linha">${br(x.contrada, '')}<div class="x"><h3>${contrada(x.contrada).nome}</h3><small>${x.nome}${x.favorito ? ', favorito' : ''}<br><span class="forma f${x.forma}">${G.FORMAS[x.forma]}</span></small></div><div class="odd">${x[ap.tipo].toLocaleString('pt-BR')}x</div></div></button>`).join('')}</div><h3>Valor da aposta</h3><div class="chips">${fichas.map(f => bt('ficha', f === est.dinheiro ? `Tudo (${f})` : f, f === ap.valor ? 'ouro p' : 'claro p', f)).join('')}</div>`, voltar + bt('apostarJa', s ? `Apostar ${ap.valor} para ganhar ${Math.round(ap.valor * odd)}` : 'Escolha um cavalo', 'ouro', '', !s));
}
acoes.tipo = v => { ap.tipo = v; telaAposta(); }; acoes.sel = v => { ap.sel = v; telaAposta(); }; acoes.ficha = v => { ap.valor = +v; telaAposta(); };
acoes.apostarJa = () => { if (!G.apostar(est, ap.valor)) return A.som('nao'); A.som('moeda'); salvar(); const i = ap.l.findIndex(x => x.contrada === ap.sel); iniciarCorrida({ corrida: { id: 'aposta', pista: 'campo', voltas: 2, nome: 'Páreo de apostas' }, l: ap.l, jogador: -1, foco: i, aposta: { contrada: ap.sel, tipo: ap.tipo, valor: ap.valor, odd: ap.l[i][ap.tipo] } }); };

acoes.ajuda = () => pagina('ajuda', `<h2>Regras do Palio</h2><article class="cart"><h3>Como correr</h3><table><tr><td>Galopar</td><td>Seta para cima ou W</td></tr><tr><td>Puxar para dentro</td><td>Seta direita ou D</td></tr><tr><td>Abrir para fora</td><td>Seta esquerda ou A</td></tr><tr><td>Chicote</td><td>Espaço</td></tr><tr><td>Pausa</td><td>P ou Esc</td></tr></table><p>No celular e no tablet, use os botões na tela.</p></article>
<article class="cart"><p>Solte o galope antes de San Martino e do Casato. Rápido demais, a curva joga você contra o muro.</p><p>Cavalos que se tocam caem, e toda queda machuca. Dois ferimentos graves podem aposentar o cavalo.</p><p>Cada chicotada dá velocidade e sobe o risco. Com o risco alto, o cavalo se machuca sozinho e as quedas pioram.</p><p>Sem galopar, ele recupera o fôlego.</p></article>
<article class="cart"><h3>O que é verdade</h3><p>Dez das 17 contradas correm, três voltas em sentido horário. A largada, a mossa, acontece quando a rincorsa entra. Um cavalo sem fantino, o scosso, também pode vencer.</p><p>Em 2 de julho de 1687, a vitória foi atribuída à contrada do Bruco.</p><h3>O que é licença do jogo</h3><p>No Palio real os cavalos são sorteados. O limite de dez, as rivalidades atuais e o Palio de agosto são posteriores a 1687.</p></article>`, voltar);

// ---------- corrida ----------
const tecla = { gal: 0, fora: 0, dentro: 0, whip: 0 }, toque = { gal: 0, fora: 0, dentro: 0, whip: 0 }; let whipPend = false;
const MAPA = { ArrowUp: 'gal', KeyW: 'gal', ArrowLeft: 'fora', KeyA: 'fora', ArrowRight: 'dentro', KeyD: 'dentro', Space: 'whip' };
addEventListener('keydown', e => { if (!corr) return; const k = MAPA[e.code]; if (k) { e.preventDefault(); if (!e.repeat && k === 'whip') whipPend = true; tecla[k] = 1; } if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) pausar(); });
addEventListener('keyup', e => { const k = MAPA[e.code]; if (k) tecla[k] = 0; });
for (const b of document.querySelectorAll('#pad button')) { const k = b.dataset.k, solta = () => { toque[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } toque[k] = 1; if (k === 'whip') whipPend = true; b.classList.add('on'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, solta); }
addEventListener('contextmenu', e => { if (corr) e.preventDefault(); });
const zerar = () => { for (const k in tecla) tecla[k] = toque[k] = 0; whipPend = false; document.querySelectorAll('#pad .on').forEach(b => b.classList.remove('on')); };
addEventListener('blur', () => { zerar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (corr && !corr.pausa) pausar(); A.suspender(true); } else A.suspender(false); });
$('#pausa').addEventListener('click', () => pausar());
function pausar() { if (!corr || corr.fim) return; if (corr.pausa) return acoes.seguir(); corr.pausa = true; zerar(); caixa('Pausa', corr.jogador >= 0 ? '<p>Desistir conta como último lugar.</p>' : '<p>Sua aposta continua valendo.</p>', (corr.jogador >= 0 ? bt('desistir', 'Desistir', 'claro') : bt('pular', 'Ver resultado', 'claro')) + bt('seguir', 'Continuar', 'ouro')); }
acoes.seguir = () => { fechar(); if (corr) corr.pausa = false; };
acoes.desistir = () => { fechar(); const r = corr.race, p = r.r[corr.jogador]; if (p.st !== 'out' && p.tf === null) { p.st = 'out'; p.downT = 0; } corr.pausa = false; terminar(); };
acoes.pular = () => { fechar(); const r = corr.race; while (r.fase !== 'fim') { r.step(1 / 30); r.ev.length = 0; } corr.pausa = false; terminar(); };

function iniciarCorrida({ corrida, l, jogador, foco = 0, aposta }) {
  caixa('A praça enche', '<p>Os tambores já tocam.</p>', '');
  setTimeout(() => {
    const m = mundo(corrida.pista), race = new Race({ pista: corrida.pista, voltas: corrida.voltas, corredores: l, rng: G.rng, jogador });
    corr = { corrida, race, m, l, jogador, foco, aposta, vis: l.map(c => G.visual(c, c.contrada)), po: [], cam: null, acc: 0, vel: 1, pausa: false, aviso: '', avT: 0, casco: 0, tremor: 0, hudT: 0, t: 0, visto: {} };
    fechar(); ui.innerHTML = ''; tela_ = 'corrida'; medir(); zerar(); hud.hidden = false; $('#pad').hidden = $('#barras').hidden = jogador < 0; $('#vel').hidden = jogador >= 0;
    $('#vel').innerHTML = jogador < 0 ? [1, 2, 4].map(v => `<button data-a="vel" data-v="${v}" aria-pressed="${v === 1}">${v}x</button>`).join('') + '<button data-a="pular">Ver resultado</button>' : '';
    desenharMapa(m.T); avisar(jogador >= 0 ? 'Espere a corda cair...' : `Você apostou em ${contrada(aposta.contrada).nome}`, 2.2); A.musica('corrida'); A.publico(.16);
  }, 40);
}
acoes.vel = (v, b) => { corr.vel = +v; for (const x of b.parentNode.children) if (x.dataset.a === 'vel') x.setAttribute('aria-pressed', x === b); };
const avisar = (t, s = 1.6) => { corr.aviso = t; corr.avT = s; $('#aviso').textContent = t; };

let mapaBase; const mc = $('#mapa'), mg = mc.getContext('2d');
const mp = (x, y) => [44 + x / 12.6, 32 + (y - 55 * (corr.m.T.tipo === 'campo')) * EL / 12.6];
function desenharMapa(T) { mc.width = 88; mc.height = 62; mapaBase = document.createElement('canvas'); mapaBase.width = 88; mapaBase.height = 62; const c = mapaBase.getContext('2d'); for (const [w, cor] of [[9, '#2a1420'], [6, '#e0b272']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); T.pts.forEach((q, i) => { const [x, y] = mp(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.stroke(); } }

function eventos() {
  const r = corr.race, eu = corr.jogador, nome = i => contrada(corr.l[i].contrada).nome;
  for (const e of r.ev) {
    const perto = e.i < 0 || Math.abs(r.gap(r.r[corr.jogador < 0 ? corr.foco : eu], r.r[e.i])) < 260;
    if (e.tipo === 'solta') { A.som('solta'); const p = r.r[eu]; if (p && !r.falsa) corr.reacao = r.t; avisar('Già la mossa!', 1.1); }
    if (e.tipo === 'falsa') { A.som('falsa'); avisar('Mossa falsa! Você larga atrasado', 1.8); }
    if (e.tipo === 'chicote' && (e.i === eu || perto && Math.random() < .3)) A.som('chicote');
    if (e.tipo === 'queda') { if (perto) A.som('queda', e.i === eu ? 1 : .5); const q = r.r[e.i]; for (let k = 0; k < 14; k++) poeira(q, 1.6); if (e.i === eu) { corr.tremor = .4; avisar(e.x === 'muro' ? 'Rápido demais na curva!' : e.x === 'exausto' ? 'O cavalo desabou de cansaço!' : 'Os cavalos se tocaram!', 1.8); } else if (perto && corr.avT <= 0) avisar(`${nome(e.i)} caiu!`, 1); corr.po.push({ fant: 1, i: e.i, ...posDe(q, 10), t: 9 }); }
    if (e.tipo === 'distende' && e.i === eu) avisar('O cavalo se machucou! Menos chicote', 1.6);
    if (e.tipo === 'fora' && e.i === eu) avisar('Seu cavalo não consegue continuar', 2.5);
    if (e.tipo === 'chega') { if (e.x === 1) { A.publico(.4); } if (e.i === eu || (eu < 0 && e.i === corr.foco)) avisar(`${ord(e.x)} lugar${e.x === 1 ? '!' : ''}`, 3); else if (e.x === 1) avisar(`${nome(e.i)} vence!`, 1.6); }
  }
  r.ev.length = 0;
}
const posDe = (r, dd = 0) => { const q = corr.m.T.pos(r.s, r.d - dd); return { x: q.x, y: q.y * EL, a: q.a }; };
function poeira(r, f = 1) { const q = posDe(r); corr.po.push({ x: q.x + (Math.random() - .5) * 16 * f, y: q.y + (Math.random() - .5) * 8 * f, vx: (Math.random() - .5) * 16 * f, vy: -8 - Math.random() * 10 * f, t: .35 + Math.random() * .4 * f, r: 1 + Math.random() * 2.5 }); }

function atualizar(dt) {
  const c = corr, r = c.race, p = r.r[c.jogador];
  const inp = { gal: tecla.gal || toque.gal, dir: (tecla.dentro || toque.dentro) - (tecla.fora || toque.fora), whip: false };
  c.acc += Math.min(.1, dt) * c.vel; const h = 1 / 60;
  while (c.acc >= h) { c.acc -= h; if (whipPend && p && p.whipT <= .05) { inp.whip = true; whipPend = false; } else inp.whip = !!(tecla.whip || toque.whip); r.step(h, inp); eventos(); if (r.fase === 'fim') break; }
  c.t += dt; c.avT -= dt; if (c.avT <= 0 && c.aviso) avisar('', 0);
  const f = p || r.r[c.foco]; c.casco -= f.v * dt * c.vel / 26; if (c.casco <= 0 && f.st === 'run' && f.v > 20) { c.casco = c.casco < -.5 ? .4 : [.24, .24, .52][c.kc = ((c.kc || 0) + 1) % 3]; A.som('casco', .9); }
  for (const x of r.r) if (x.st === 'run' && x.v > 55 && Math.random() < dt * 9) poeira(x, .7);
  for (const q of c.po) { q.t -= dt; if (!q.fant) { q.x += q.vx * dt; q.y += q.vy * dt; } } c.po = c.po.filter(q => q.t > 0);
  if (p && p.st === 'run' && p.tf === null && r.fase === 'corrida') { const L = c.m.T.len, s = ((p.s % L) + L) % L, k = c.m.T.curvas.findIndex(x => s > x.a - 175 && s < x.a - 60), v = Math.floor(p.s / L); if (k >= 0 && c.visto[k] !== v) { c.visto[k] = v; A.som('curva'); avisar(v < 1 ? `${c.m.T.curvas[k].nome || 'Curva fechada'}! Solte o galope e puxe para dentro` : `${c.m.T.curvas[k].nome || 'Curva'}!`, 1.9); } }
  if (r.fase === 'fim' && !c.fim) { c.fim = true; terminar(); }
}
function terminar() {
  const c = corr, r = c.race, ordem = r.ordem(), ids = ordem.map(x => c.l[x.i].contrada); hud.hidden = true; corr = null; A.publico(.05); zerar();
  const tab = `<table>${ordem.map((x, i) => `<tr class="${x.i === c.jogador || (c.aposta && x.i === c.foco) ? 'eu' : ''}"><td>${x.st === 'out' ? '' : ord(i + 1)}</td><td>${br(c.l[x.i].contrada)} ${contrada(c.l[x.i].contrada).nome}${x.scosso ? ' <small>scosso</small>' : ''}</td><td>${x.st === 'out' ? 'abandonou' : x.tf ? (x.tf - r.t0).toFixed(1).replace('.', ',') + ' s' : 'na pista'}</td></tr>`).join('')}</table>`;
  const nonna = '<p class="obj">Seus bolsos estavam vazios. Nonna Pia lhe deu uns trocados e uma bronca.</p>';
  if (c.aposta) {
    const o = G.liquidar(est, c.aposta, ids); salvar(); A.musica('menu'); A.som(o.ok ? 'vitoria' : 'derrota'); const rico = !est.teve && est.dinheiro >= est.mercado[0].preco;
    return pagina('resultado', `<h2>${o.ok ? 'Aposta certa!' : 'Não foi desta vez'}</h2><p class="res ${o.ok ? 'bom' : 'mau'}">${o.ok ? `Você recebeu ${din(o.ganho)}` : `Você perdeu ${din(c.aposta.valor)}`}</p>${rico ? '<p class="obj">Você já pode comprar seu <b>primeiro cavalo</b>!</p>' : ''}${o.nonna ? nonna : ''}${tab}`, bt('hub', 'Voltar', 'claro') + (rico ? bt('mercado', 'Ir ao mercado', 'ouro') : bt('apostas', 'Apostar de novo', 'ouro')));
  }
  const p = r.r[c.jogador], cav = G.ativo(est), nome = cav.nome, pos = ordem.indexOf(p) + 1, fora = p.st === 'out';
  const o = G.concluir(est, c.corrida, { pos, hurt: p.hurt, quedas: p.quedas, fora, ordem: ids }); salvar(); A.musica('menu'); A.som(pos === 1 && !fora ? 'vitoria' : 'derrota');
  const v = pos === 1 && !fora;
  pagina('resultado', `<h2>${v ? (c.corrida.palio ? 'O Palio é seu!' : 'Vitória!') : fora ? 'Fora da corrida' : ord(pos) + ' lugar'}</h2>
  ${o.primeiro ? `<p class="obj">${c.corrida.id === 'provenzano' ? `O drappellone de 1687 vai para a <b>${contrada(est.contrada).nome}</b>. A contrada inteira canta o Te Deum em Provenzano. Agora resta o Palio extraordinário de agosto.` : `Dois Palii no mesmo ano. <b>Siena não vai esquecer seu nome.</b> Fim da história, mas a praça continua aberta para você.`}</p>` : ''}
  <p class="res ${o.premio ? 'bom' : ''}">${o.premio ? 'Prêmio de ' + din(o.premio) : 'Sem prêmio'}${o.fama ? `, +${o.fama} de fama` : ''}</p>${o.rival.length ? `<p>Você chegou à frente da rival ${o.rival.map(x => contrada(x).nome).join(' e ')}. A contrada festeja.</p>` : ''}
  ${o.gravidade ? `<p class="${o.gravidade === 'grave' ? 'mau' : ''}">${{ leve: `${nome} tem arranhões leves.`, moderado: `${nome} se machucou e precisa de cuidados.`, grave: `<b>${nome} se feriu gravemente.</b>` }[o.gravidade]} ${o.aposentado ? '' : `Saúde: ${cav.saude}%.`}${o.gravidade === 'grave' && !o.aposentado ? ' Outro ferimento assim pode encerrar a carreira dele.' : ''}</p>` : ''}
  ${o.aposentado ? `<p class="obj">O ferrador balança a cabeça. <b>${nome} não corre mais</b> e vai viver solto nos pastos da Montagnola.</p>` : ''}${o.nonna ? nonna : ''}${tab}`, bt('hub', 'Continuar', 'ouro') + (o.gravidade && !o.aposentado ? bt('estabulo', 'Cuidar do cavalo') : ''));
}

// ---------- desenho ----------
let band = {};
function bandeira(id, fr) { const k = id + fr; if (band[k]) return band[k]; const c = document.createElement('canvas'); c.width = 20; c.height = 26; const x = c.getContext('2d'), k3 = contrada(id).cores; x.fillStyle = '#3a2018'; x.fillRect(1, 0, 2, 26); for (let i = 0; i < 16; i++) { const o = Math.round(Math.sin(i * .55 - fr * Math.PI / 2) * 1.6 * i / 10); for (let j = 0; j < 12; j++) { x.fillStyle = (i < 8) === (j < 6) ? k3[0] : k3[1]; x.fillRect(3 + i, 2 + j + o, 1, 1); } x.fillStyle = k3[2]; x.fillRect(3 + i, 14 + o, 1, 1); } return band[k] = c; }
function desenharCorrida(dt) {
  const c = corr, r = c.race, m = c.m, f = r.r[c.jogador >= 0 ? c.jogador : c.foco], q = posDe(f), T = m.T;
  const ret = innerHeight > innerWidth, olho = Math.min(1, f.v / 90), ax = Math.cos(q.a) * W * .2 * olho, ay = Math.sin(q.a) * Math.min(H, W) * .16 * olho;
  let tx = q.x + ax, ty = q.y + ay + (ret && c.jogador >= 0 ? H * .1 : 0); if (!c.cam) c.cam = { x: tx, y: ty }; const k = 1 - Math.exp(-dt * 4.5); c.cam.x += (tx - c.cam.x) * k; c.cam.y += (ty - c.cam.y) * k;
  c.tremor = Math.max(0, c.tremor - dt); const tr = c.tremor * 12;
  const lim = (v, tam, max) => tam >= max ? (max - tam) / 2 : Math.max(0, Math.min(max - tam, v));
  const X = Math.round(lim(c.cam.x + m.OX - W / 2, W, m.W) + (Math.random() - .5) * tr), Y = Math.round(lim(c.cam.y + m.OY - H / 2, H, m.H) + (Math.random() - .5) * tr);
  g.fillStyle = T.tipo === 'campo' ? '#6e3f2c' : '#6d7a3c'; g.fillRect(0, 0, W, H); g.drawImage(m.cv, -X, -Y);
  const ox = m.OX - X, oy = m.OY - Y;
  if (r.fase === 'canape') for (const s of [2, -100]) { const a = T.pos(s, HALF), b = T.pos(s, -HALF); g.strokeStyle = '#f4efe2'; g.lineWidth = 2; g.beginPath(); g.moveTo(a.x + ox, a.y * EL + oy - 10); g.quadraticCurveTo((a.x + b.x) / 2 + ox, (a.y + b.y) / 2 * EL + oy - 6, b.x + ox, b.y * EL + oy - 10); g.stroke(); }
  for (const b of m.bandeiras) { const x = b.x + ox, y = b.y + oy; if (x > -30 && x < W + 30 && y > -10 && y < H + 40) g.drawImage(bandeira(b.c, Math.floor(c.t * 7 + b.x) & 3), Math.round(x), Math.round(y - 24)); }
  const itens = r.r.map(x => ({ r: x, ...posDe(x) }));
  for (const p of c.po) if (p.fant) { const v = c.vis[p.i].fantino, cv = c.vis[p.i].bon ||= boneco(v[0], v[1], true), em = c.vis[p.i].bon2 ||= boneco(v[0], v[1], false); if (r.r[p.i].st !== 'run' || r.r[p.i].scosso) g.drawImage(p.t > 7 || r.r[p.i].st === 'down' && p.i === c.jogador ? cv : em, Math.round(p.x + ox - 6), Math.round(p.y + oy - 12)); }
  itens.sort((a, b) => a.y - b.y);
  for (const it of itens) { const x = Math.round(it.x + ox), y = Math.round(it.y + oy); g.drawImage(sombra(), x - 18, y - 8); }
  for (const it of itens) {
    const x = it.r, v = c.vis[x.i], cx = Math.round(it.x + ox), cy = Math.round(it.y + oy); if (cx < -40 || cx > W + 40 || cy < -40 || cy > H + 50) continue;
    const chao = x.st !== 'run', o = chao ? { ...v, fantino: undefined, pose: 'caido' } : { ...v, fantino: x.scosso ? undefined : v.fantino, pose: x.v < 6 ? 'parado' : undefined };
    if (x.inv > 0 && x.quedas && Math.floor(c.t * 14) % 2) continue;
    const s = sprite(o, dirDe(it.a), chao ? 0 : x.v < 6 ? Math.floor(c.t * 2 + x.i) % 8 : Math.floor(x.fase * 1.35) % 8); g.drawImage(s, cx - 27, cy - 31);
    if (x.whipT > 0 && !x.scosso && !chao) { const t = x.whipT / .32, ca = Math.cos(it.a), sa = Math.sin(it.a) * EL; g.strokeStyle = '#2a1420'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + ca * 2, cy - 17 + sa * 2); g.lineTo(cx - ca * 11, cy - 11 - sa * 11 - t * 14); g.stroke(); }
    if (x === f) { const b = Math.round(Math.sin(c.t * 8) * 1.5); g.fillStyle = '#2a1420'; for (let i = 0; i < 7; i++) g.fillRect(cx - 7 + i, cy - 47 + b + i, 14 - i * 2, 1 + (i < 1)); g.fillStyle = '#ffce4a'; for (let i = 0; i < 5; i++) g.fillRect(cx - 5 + i, cy - 46 + b + i, 10 - i * 2, 1); }
    else if (chao) { g.fillStyle = '#ffce4a'; for (let i = 0; i < 3; i++) { const a = c.t * 5 + i * 2.1; g.fillRect(Math.round(cx + Math.cos(a) * 10), Math.round(cy - 14 + Math.sin(a) * 4), 2, 2); } }
  }
  for (const p of c.po) if (!p.fant) { g.globalAlpha = Math.min(.75, p.t * 1.6); g.fillStyle = T.tipo === 'campo' ? '#f0d29a' : '#e2c398'; const z = Math.round(p.r + (1 - p.t) * 2); g.fillRect(Math.round(p.x + ox - z / 2), Math.round(p.y + oy - z / 2), z, z); } g.globalAlpha = 1;
  // HUD
  c.hudT -= dt; if (c.hudT > 0) return; c.hudT = .08;
  const ordm = r.ordem(), pos = ordm.indexOf(f) + 1, volta = Math.min(r.voltas, Math.max(1, Math.floor(f.s / T.len) + 1));
  $('#pos').textContent = ord(pos); $('#volta').textContent = `Volta ${volta} de ${r.voltas}`;
  if (c.jogador >= 0) { $('#bfol').style.width = f.sta + '%'; $('#bris').style.width = f.risk + '%'; $('#bfer').style.width = Math.min(100, f.hurt / 60 * 100) + '%'; }
  const chave = ordm.map(x => x.i + (x.st === 'out' ? 'x' : '')).join(); if (chave !== c.chave) { c.chave = chave; $('#fila').innerHTML = ordm.map(x => `<li class="${x === f ? 'eu' : ''} ${x.st === 'out' ? 'out' : ''}"><img src="${escudoURL(c.l[x.i].contrada)}" alt="${contrada(c.l[x.i].contrada).nome}"></li>`).join(''); }
  mg.clearRect(0, 0, 88, 62); mg.drawImage(mapaBase, 0, 0); for (const x of r.r.slice().sort((a, b) => (a === f) - (b === f))) { if (x.st === 'out') continue; const w = T.pos(x.s, x.d), [a, b] = mp(w.x, w.y), e = x === f ? 3 : 2; mg.fillStyle = '#2a1420'; mg.fillRect(Math.round(a) - e + 1, Math.round(b) - e + 1, e * 2, e * 2); mg.fillStyle = contrada(c.l[x.i].contrada).cores[0]; mg.fillRect(Math.round(a) - e + 2, Math.round(b) - e + 2, e * 2 - 2, e * 2 - 2); }
}
let ant = performance.now();
function quadro(t) {
  const dt = Math.min(.1, (t - ant) / 1000); ant = t;
  if (corr) { if (!corr.pausa) atualizar(dt); if (corr) desenharCorrida(corr.pausa ? 0 : dt); }
  else if (visto.h > 8 && tela_ !== 'corrida') { const c = est && G.ativo(est); g.fillStyle = '#2a1420'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, visto.w, visto.h); g.clip(); const tit = tela_ === 'titulo'; desenharCena(g, visto.w, visto.h, t / 1000, tit ? { pelagem: 'alazao', estrela: 1, meias: 1, fantino: contrada(est?.contrada || 'bruco').cores.slice(0, 2) } : c ? { ...G.visual(c, est.contrada, false), pose: 'parado' } : null, visto.h < 170 ? .74 : .62); g.restore(); }
  requestAnimationFrame(quadro);
}
medir(); titulo(); requestAnimationFrame(quadro);
window.__palio = { get est() { return est; }, set est(v) { est = v; }, get corr() { return corr; }, G, hub, acoes };
