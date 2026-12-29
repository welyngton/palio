// Dados históricos e de jogo. Contradas, cores e rivais: Wikipedia (it/en) e ilpalio.org.
export const CONTRADAS = [
  { id:'aquila', nome:'Aquila', pt:'Águia', terzo:'Città', cores:['#f2c230','#1a1a22','#2f56b0'], rival:['pantera'], titulo:'Nobile' },
  { id:'bruco', nome:'Bruco', pt:'Lagarta', terzo:'Camollia', cores:['#2f8f3e','#f2c230','#2f56b0'], rival:[], titulo:'Nobile' },
  { id:'chiocciola', nome:'Chiocciola', pt:'Caracol', terzo:'Città', cores:['#cf2f2f','#f2c230','#2f56b0'], rival:['tartuca'] },
  { id:'civetta', nome:'Civetta', pt:'Coruja', terzo:'San Martino', cores:['#1f1c22','#c92c2c','#f4efe2'], rival:['leocorno'], titulo:'Priora' },
  { id:'drago', nome:'Drago', pt:'Dragão', terzo:'Camollia', cores:['#d8447c','#2f8f3e','#f2c230'], rival:[] },
  { id:'giraffa', nome:'Giraffa', pt:'Girafa', terzo:'Camollia', cores:['#f4efe2','#cf2f2f','#cf2f2f'], rival:[], titulo:'Imperiale' },
  { id:'istrice', nome:'Istrice', pt:'Porco-espinho', terzo:'Camollia', cores:['#f4efe2','#1a1a22','#cf2f2f','#2f56b0'], rival:['lupa'], titulo:'Sovrana' },
  { id:'leocorno', nome:'Leocorno', pt:'Unicórnio', terzo:'San Martino', cores:['#ee7f22','#f4efe2','#2f56b0'], rival:['civetta'] },
  { id:'lupa', nome:'Lupa', pt:'Loba', terzo:'Camollia', cores:['#1f1c22','#f4efe2','#ee7f22'], rival:['istrice'] },
  { id:'nicchio', nome:'Nicchio', pt:'Concha', terzo:'San Martino', cores:['#2450b8','#f2c230','#cf2f2f'], rival:['valdimontone'], titulo:'Nobile' },
  { id:'oca', nome:'Oca', pt:'Ganso', terzo:'Camollia', cores:['#23803a','#f4efe2','#cf2f2f'], rival:['torre'], titulo:'Nobile' },
  { id:'onda', nome:'Onda', pt:'Onda', terzo:'Città', cores:['#f4efe2','#5fb4e6','#5fb4e6'], rival:['torre'], titulo:'Capitana' },
  { id:'pantera', nome:'Pantera', pt:'Pantera', terzo:'Città', cores:['#cf2f2f','#4a8fd8','#f4efe2'], rival:['aquila'] },
  { id:'selva', nome:'Selva', pt:'Floresta', terzo:'Città', cores:['#2f8f3e','#ee7f22','#f4efe2'], rival:[] },
  { id:'tartuca', nome:'Tartuca', pt:'Tartaruga', terzo:'Città', cores:['#f2c230','#2450b8','#2450b8'], rival:['chiocciola'] },
  { id:'torre', nome:'Torre', pt:'Torre', terzo:'San Martino', cores:['#97203a','#f4efe2','#5fb4e6'], rival:['onda','oca'] },
  { id:'valdimontone', nome:'Valdimontone', pt:'Carneiro', terzo:'San Martino', cores:['#f2c230','#e8587a','#f4efe2'], rival:['nicchio'] },
];
export const contrada = id => CONTRADAS.find(c => c.id === id);

export const STATS = [
  { k:'vel', nome:'Velocidade', dica:'Velocidade máxima na reta' },
  { k:'arr', nome:'Arranque', dica:'Aceleração na largada e depois das curvas' },
  { k:'fol', nome:'Fôlego', dica:'Quanto tempo aguenta galopar' },
  { k:'cur', nome:'Curva', dica:'Firmeza em San Martino e no Casato' },
  { k:'res', nome:'Resistência', dica:'Machuca-se menos e cansa menos com o chicote' },
];

// stats = [vel, arr, fol, cur, res]; teto = até onde o treino leva
export const RACAS = [
  { id:'ronzino', nome:'Ronzino', desc:'Pangaré de carroça. Teimoso, barato e honesto.', preco:60, stats:[16,20,24,24,34], teto:46 },
  { id:'maremmano', nome:'Maremmano', desc:'Cavalo dos vaqueiros da Maremma. Quase não se machuca.', preco:170, stats:[28,30,40,32,56], teto:60 },
  { id:'sardo', nome:'Sardo', desc:'Pequeno e ágil. Nasceu para as curvas.', preco:330, stats:[38,44,40,56,40], teto:70 },
  { id:'murgese', nome:'Murgese', desc:'Negro, forte e de fôlego longo.', preco:560, stats:[48,42,64,46,60], teto:78 },
  { id:'napolitano', nome:'Napolitano', desc:'Corcel de corte. Elegante e explosivo.', preco:880, stats:[60,68,50,56,48], teto:86 },
  { id:'ginete', nome:'Ginete da Espanha', desc:'Andaluz veloz, montaria de reis.', preco:1350, stats:[70,66,66,70,56], teto:93 },
  { id:'barbero', nome:'Bárbero', desc:'O corredor do norte da África que deu nome aos barberi do Palio.', preco:2100, stats:[84,78,72,74,58], teto:100 },
];
export const raca = id => RACAS.find(r => r.id === id);

export const PELAGENS = {
  baio:   { nome:'baio', c:'#9a5a2c', m:'#2a1a14', s:'#2a1a14' },
  alazao: { nome:'alazão', c:'#b8622a', m:'#d89a4c', s:'#f0e6d2' },
  morcillo:{ nome:'murzelo', c:'#3a3138', m:'#17131a', s:'#17131a' },
  tordilho:{ nome:'tordilho', c:'#b9b7b8', m:'#77747c', s:'#8c888e' },
  branco: { nome:'branco', c:'#ece4d4', m:'#cfc4b0', s:'#d8cdb8' },
  castanho:{ nome:'castanho', c:'#6e3d22', m:'#1f1410', s:'#f0e6d2' },
  palomino:{ nome:'palomino', c:'#d9a24e', m:'#f3e4bf', s:'#f0e6d2' },
};
export const NOMES = ['Bravio','Stornello','Folgore','Moretto','Zeffiro','Baiardo','Saetta','Brunello','Grifone','Tramontana','Fiordaliso','Rondello','Scirocco','Vespino','Lampo','Bucefalo','Gaudenzia','Marzocco','Ventura','Belfiore','Rubino','Topolone','Gelsomino','Corsaro','Fiammetta','Stellino','Argento','Balzana','Turbine','Usignolo'];
export const FANTINI = ['Bacchino','Pié d’Argento','Il Moro','Stoppino','Ragnetto','Tabarro','Il Gobbo','Pelliccia','Cappellaro','Bubbolo','Il Rosso','Spillo','Mezzalancia','Grillo','Strega','Tiralento','Ciancone'];

// Efeitos: vel arr fol cur res = pontos; queda/risco = fração de proteção; forca = potência do chicote; sorte = largada; valor = preço de venda
export const SLOTS = [
  { k:'ferradura', nome:'Ferraduras' }, { k:'cabecada', nome:'Cabeçada' }, { k:'manta', nome:'Manta' },
  { k:'canela', nome:'Caneleiras' }, { k:'peitoral', nome:'Peitoral' }, { k:'nerbo', nome:'Nerbo (chicote)' },
  { k:'fantino', nome:'Fantino' }, { k:'penacho', nome:'Penacho' }, { k:'talisma', nome:'Talismã' },
];
export const ACESSORIOS = [
  { id:'f1', slot:'ferradura', nome:'Ferraduras de ferro', preco:25, ef:{cur:4} },
  { id:'f2', slot:'ferradura', nome:'Ferraduras cravadas', preco:90, ef:{cur:9} },
  { id:'f3', slot:'ferradura', nome:'Ferraduras leves de Milão', preco:240, ef:{cur:11,vel:4} },
  { id:'f4', slot:'ferradura', nome:'Ferraduras de prata', preco:620, ef:{cur:15,vel:6,valor:.1} },
  { id:'c1', slot:'cabecada', nome:'Cabeçada de corda', preco:20, ef:{arr:4} },
  { id:'c2', slot:'cabecada', nome:'Cabeçada de couro', preco:80, ef:{arr:7,cur:3} },
  { id:'c3', slot:'cabecada', nome:'Spennacchiera da contrada', preco:260, ef:{arr:11,cur:5,valor:.05} },
  { id:'m1', slot:'manta', nome:'Manta de lã', preco:22, ef:{fol:4}, cor:'#8a6a4a' },
  { id:'m2', slot:'manta', nome:'Manta de linho da Maremma', preco:95, ef:{fol:9}, cor:'#e6d9b8' },
  { id:'m3', slot:'manta', nome:'Gualdrapa da contrada', preco:280, ef:{fol:12,valor:.08}, cor:'contrada' },
  { id:'m4', slot:'manta', nome:'Gualdrapa de brocado', preco:700, ef:{fol:16,valor:.2}, cor:'#8d1f3f' },
  { id:'k1', slot:'canela', nome:'Faixas de linho', preco:30, ef:{queda:.1} },
  { id:'k2', slot:'canela', nome:'Caneleiras de couro', preco:120, ef:{queda:.2} },
  { id:'k3', slot:'canela', nome:'Caneleiras acolchoadas', preco:340, ef:{queda:.32} },
  { id:'p1', slot:'peitoral', nome:'Peitoral de couro cru', preco:45, ef:{res:6} },
  { id:'p2', slot:'peitoral', nome:'Peitoral de feltro', preco:150, ef:{res:12} },
  { id:'p3', slot:'peitoral', nome:'Peitoral de aço florentino', preco:420, ef:{res:20,queda:.08} },
  { id:'n1', slot:'nerbo', nome:'Vara de salgueiro', preco:18, ef:{risco:.12} },
  { id:'n2', slot:'nerbo', nome:'Nerbo curto', preco:85, ef:{forca:.15} },
  { id:'n3', slot:'nerbo', nome:'Nerbo trançado', preco:230, ef:{forca:.25,risco:.12} },
  { id:'n4', slot:'nerbo', nome:'Nerbo do mestre', preco:560, ef:{forca:.4,risco:.25} },
  { id:'j1', slot:'fantino', nome:'Zucchino de couro', preco:35, ef:{remonta:.2} },
  { id:'j2', slot:'fantino', nome:'Zucchino de metal', preco:140, ef:{remonta:.4} },
  { id:'j3', slot:'fantino', nome:'Esporas de latão', preco:200, ef:{arr:9,remonta:.2} },
  { id:'h1', slot:'penacho', nome:'Penacho branco', preco:40, ef:{valor:.06}, cor:'#f4efe2' },
  { id:'h2', slot:'penacho', nome:'Penacho escarlate', preco:130, ef:{valor:.12,fama:.1}, cor:'#e02f3a' },
  { id:'h3', slot:'penacho', nome:'Penacho dourado', preco:380, ef:{valor:.2,fama:.25}, cor:'#ffd24a' },
  { id:'t1', slot:'talisma', nome:'Fita benta de Provenzano', preco:50, ef:{queda:.06,risco:.06} },
  { id:'t2', slot:'talisma', nome:'Medalha de Santo Elói', preco:180, ef:{queda:.1,risco:.12} },
  { id:'t3', slot:'talisma', nome:'Coral de Trapani', preco:450, ef:{vel:5,queda:.1,risco:.15} },
];
export const acessorio = id => ACESSORIOS.find(a => a.id === id);

export const CORRIDAS = [
  { id:'contado', nome:'Corrida do contado', local:'Estrada de Asciano', pista:'contado', voltas:2, n:5, nivel:12, fama:0, taxa:4, premio:[45,22,10], pontos:[4,2,1], texto:'Camponeses, poeira e um pernil para quem chegar em último.' },
  { id:'asciano', nome:'Palio dos vilarejos', local:'Montalcino', pista:'contado', voltas:3, n:7, nivel:24, fama:7, taxa:15, premio:[120,60,28], pontos:[6,3,1], texto:'Os melhores cavalos do sul da Toscana.' },
  { id:'cetinale', nome:'Palio de Cetinale', local:'Vila do cardeal Flavio Chigi', pista:'villa', voltas:3, n:8, nivel:40, fama:22, taxa:40, premio:[300,150,70], pontos:[9,5,2], texto:'O cardeal oferece um prêmio em prata entre os ciprestes.' },
  { id:'provenzano', nome:'Palio de Provenzano', local:'Piazza del Campo, 2 de julho de 1687', pista:'campo', voltas:3, n:10, nivel:64, fama:48, taxa:0, premio:[800,300,120], pontos:[25,8,4], texto:'O Palio. Três voltas, dez contradas, uma só vencedora.', palio:true },
  { id:'assunta', nome:'Palio da Assunta', local:'Piazza del Campo, 16 de agosto de 1687', pista:'campo', voltas:3, n:10, nivel:80, fama:70, taxa:0, premio:[1300,500,200], pontos:[30,10,5], texto:'Um Palio extraordinário. Só os melhores barberi.', palio:true, depois:'provenzano' },
];
