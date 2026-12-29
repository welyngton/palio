// Conjunto de época sintetizado: alaúde (Karplus-Strong), flauta doce, viola, chiarine e tamburi, com a reverberação da praça.
// Música: variações sobre La Folia, tema de domínio público que corria a Itália no século 17.
let ac, mestre, musG, efG, ruido, torcida, sala, tocando = null, timer, prox = 0, passo = 0, volta = 0;
const cordas = {}, bat = {};
export let mudo = false; try { mudo = localStorage.getItem('palio-mudo') === '1'; } catch { }
const VOL = .66, m2f = m => 440 * Math.pow(2, (m - 69) / 12);
function buf(seg, f) { const n = Math.ceil(ac.sampleRate * seg), b = ac.createBuffer(1, n, ac.sampleRate); f(b.getChannelData(0), n, ac.sampleRate); return b; }
function corda(m) { // corda dedilhada
  return cordas[m] ||= buf(1.7, (d, n, sr) => { const f = m2f(m), L = sr / f, N = Math.floor(L), fr = L - N, r = new Float32Array(N + 2); let lp = 0; for (let i = 0; i < N + 2; i++) { lp += ((Math.random() * 2 - 1) - lp) * .55; r[i] = lp; } let p = 0, y1 = 0; const damp = .4985 - Math.max(0, m - 62) * .00012; for (let i = 0; i < n; i++) { const a = r[p], b = r[(p + 1) % (N + 1)], v = (a + b) * damp; const s = v * (1 - fr * .5) + y1 * fr * .5; y1 = v; r[p] = s; p = (p + 1) % (N + 1); d[i] = a * Math.min(1, (n - i) / 3000); } let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= mx || 1; });
}
function baterias() {
  const sen = (d, n, sr, f0, f1, dec, nv, nd) => { let ph = 0, lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += (f1 + (f0 - f1) * Math.exp(-t * 28)) / sr * 6.283; lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = Math.sin(ph) * Math.exp(-t * dec) * .8 + lp * nv * Math.exp(-t * nd); } };
  bat.bumbo = buf(.5, (d, n, sr) => sen(d, n, sr, 130, 62, 9, .3, 40)); bat.caixa = buf(.32, (d, n, sr) => sen(d, n, sr, 260, 172, 22, 1.5, 17)); bat.aro = buf(.12, (d, n, sr) => sen(d, n, sr, 420, 330, 60, .9, 60));
  bat.pandeiro = buf(.25, (d, n, sr) => { let hp = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1, t = i / sr; hp += (w - hp) * .5; d[i] = (w - hp) * Math.exp(-t * 20) * (.6 + .4 * Math.sin(t * 160)); } });
  bat.casco = buf(.16, (d, n, sr) => { let lp = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; lp += ((Math.random() * 2 - 1) - lp) * .12; ph += (150 * Math.exp(-t * 26) + 52) / sr * 6.283; d[i] = (Math.sin(ph) * .9 + lp * 1.6) * Math.exp(-t * 34); } });
}
export function iniciar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; mestre = ac.createGain(); mestre.gain.value = mudo ? 0 : VOL; mestre.connect(comp).connect(ac.destination);
  sala = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / ac.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * .5; d[i] = lp * Math.exp(-t * 4.2) * (t < .012 ? 0 : 1); } } sala.buffer = ir; const sg = ac.createGain(); sg.gain.value = .5; sala.connect(sg).connect(mestre);
  musG = ac.createGain(); musG.gain.value = .5; musG.connect(mestre); musG.connect(sala); efG = ac.createGain(); efG.gain.value = .8; efG.connect(mestre); const es = ac.createGain(); es.gain.value = .25; efG.connect(es).connect(sala);
  baterias(); ruido = buf(2, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
  torcida = ac.createGain(); torcida.gain.value = 0; for (const [f, q, v] of [[420, .9, .7], [900, 1.1, .5], [1700, 1.4, .22]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = ruido; s.loop = true; s.playbackRate.value = .7 + f / 3000; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; l.frequency.value = .25 + f / 2600; lg.gain.value = v * .35; l.connect(lg).connect(g.gain); l.start(); s.connect(b).connect(g).connect(torcida); s.start(0, Math.random()); } torcida.connect(mestre);
  if (tocando) musica(tocando, true);
}
export function alternarMudo() { mudo = !mudo; try { localStorage.setItem('palio-mudo', mudo ? '1' : '0'); } catch { } if (mestre) mestre.gain.value = mudo ? 0 : VOL; return mudo; }
export const publico = v => { if (torcida) torcida.gain.setTargetAtTime(v, ac.currentTime, .35); };
export const suspender = s => { if (ac) s ? ac.suspend() : ac.resume(); };
function toca(b, t, v, dest, taxa = 1) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = taxa; g.gain.value = v; s.connect(g).connect(dest); s.start(t); }
const alaude = (m, t, v = .5) => toca(corda(m), t, v, musG);
function sopro(m, t, d, v, tipo, dest) { // tipo: flauta | chiarina | viola
  const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), vb = ac.createOscillator(), vg = ac.createGain(), fr = m2f(m); f.type = 'lowpass'; vb.frequency.value = 5.3; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(fr * .006, t + Math.min(d, .35)); vb.connect(vg).connect(o.frequency);
  if (tipo === 'flauta') { o.type = 'triangle'; f.frequency.value = fr * 3; } else { o.type = 'sawtooth'; f.Q.value = tipo === 'viola' ? .7 : 2; const c = tipo === 'viola' ? 1500 : 2600; f.frequency.setValueAtTime(c * .3, t); f.frequency.linearRampToValueAtTime(c, t + (tipo === 'viola' ? .12 : .05)); }
  o.frequency.setValueAtTime(fr * (tipo === 'chiarina' ? .97 : 1), t); o.frequency.linearRampToValueAtTime(fr, t + .04); const at = tipo === 'viola' ? .09 : .03; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v * .85, t + Math.max(at, d - .06)); g.gain.linearRampToValueAtTime(0, t + d + .04); o.connect(f).connect(g).connect(dest); for (const x of [o, vb]) { x.start(t); x.stop(t + d + .08); }
}
function chiado(t, d, v, freq, tipo = 'bandpass', dest = efG) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(dest); s.start(t, Math.random(), d + .05); }
const fanfarra = (ns, t, p, v = .13) => { let x = t; for (const [m, d] of ns) { if (m) for (const q of [0, -5, -12]) sopro(m + q, x, d * p * .92, v * (q ? .55 : 1), 'chiarina', efG); x += d * p; } return x; };
export function som(k, v = 1) {
  if (!ac) return; const t = ac.currentTime;
  if (k === 'casco') toca(bat.casco, t, .75 * v, efG, .9 + Math.random() * .22);
  if (k === 'chicote') { chiado(t, .09, .2, 1400); chiado(t + .07, .05, 1.1, 3200, 'highpass'); }
  if (k === 'queda') { toca(bat.bumbo, t, 1 * v, efG, .8); chiado(t, .5, .7 * v, 320, 'lowpass'); toca(bat.casco, t + .12, .8 * v, efG, .7); }
  if (k === 'roca') { toca(bat.bumbo, t, .55, efG, 1.5); chiado(t, .12, .4, 700); }
  if (k === 'rufo') for (let i = 0; i < 40; i++) toca(bat.caixa, t + i * .055, (.1 + i * .006) * v, efG, 1 + (i % 2) * .03);
  if (k === 'solta') { toca(bat.bumbo, t, 1.4, efG, .75); chiado(t, .25, .5, 900); }
  if (k === 'falsa') { toca(bat.bumbo, t, .8, efG); toca(bat.bumbo, t + .18, .8, efG, .85); }
  if (k === 'toque') alaudeEf(74, t, .3); if (k === 'ok') { alaudeEf(74, t, .4); alaudeEf(78, t + .07, .4); alaudeEf(81, t + .14, .4); }
  if (k === 'moeda') for (const [i, f] of [2100, 2800, 3500].entries()) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.09, t + i * .06); g.gain.exponentialRampToValueAtTime(.001, t + i * .06 + .3); o.connect(g).connect(efG); o.start(t + i * .06); o.stop(t + .5); }
  if (k === 'nao') toca(bat.aro, t, .6, efG, .7); if (k === 'curva') { toca(bat.aro, t, .5, efG); toca(bat.aro, t + .11, .5, efG); }
  if (k === 'voz') toca(bat.aro, t, .07 * v, efG, 1.6 + Math.random() * .4); if (k === 'grito') chiado(t, .22, .35, 760 + Math.random() * 500);
  if (k === 'vitoria') { fanfarra([[62, 1], [66, 1], [69, 1], [74, 3], [69, 1], [74, 2], [78, 5]], t, .17); for (let i = 0; i < 28; i++) toca(bat.caixa, t + i * .085, .16 + (i % 4 ? 0 : .2), efG); }
  if (k === 'derrota') for (const [i, m] of [62, 60, 58, 57].entries()) alaudeEf(m, t + i * .26, .55);
}
const alaudeEf = (m, t, v) => toca(corda(m), t, v, efG);
// ---- La Folia: Dm A Dm C F C Dm A | Dm A Dm C F C (Dm A) Dm
const AC = { D: [50, 57, 62, 65], A: [45, 57, 61, 64], C: [48, 55, 60, 64], F: [53, 57, 60, 65] }, G = 'D A D C F C D A D A D C F C X D'.split(' ');
const TEMA = [[74, 74, 76], [73, 73, 0], [74, 74, 76], [76, 76, 0], [77, 77, 79], [76, 76, 0], [74, 74, 76], [73, 73, 0], [74, 74, 76], [73, 73, 0], [74, 74, 76], [76, 76, 0], [77, 77, 79], [76, 76, 77], [76, 74, 73], [74, 0, 0]];
const ac_ = (b, tempo) => { const g = G[b]; return AC[g === 'X' ? (tempo === 0 ? 'D' : 'A') : g]; };
function passoMenu(t, d) { // seis colcheias por compasso
  const b = Math.floor(passo / 6) % 16, q = passo % 6, c = ac_(b, q >> 1), v = volta % 3;
  if (q === 0) { alaude(c[0], t, .6); if (v) sopro(c[0] , t, d * 5.6, .05, 'viola', musG); } if (q) alaude([0, c[1], c[2], c[3], c[2], c[1]][q], t, .24 + (q === 2 ? .08 : 0));
  const n = TEMA[b]; if (v === 0) { if (q === 0 && n[0]) alaude(n[0], t, .62); if (q === 2 && n[1] && b % 2 === 0) alaude(n[1], t, .62); if (q === 5 && n[2]) alaude(n[2], t, .5); if (b === 14 && q === 2) alaude(74, t, .6); if (b === 14 && q === 4) alaude(73, t, .6); }
  else if (v === 1) { if (b === 14) { if (q % 2 === 0) sopro([76, 74, 73][q / 2], t, d * 1.9, .13, 'flauta', musG); } else if (q === 0 && n[0]) sopro(n[0], t, d * (b % 2 ? 5 : 1.8), .13, 'flauta', musG); else if (b % 2 === 0 && q === 2 && n[1]) sopro(n[1], t, d * 2.8, .13, 'flauta', musG); else if (b % 2 === 0 && q === 5 && n[2]) sopro(n[2], t, d * .9, .11, 'flauta', musG); }
  else { const f = [c[3] + 12, c[2] + 12, c[3] + 12, c[1] + 24, c[3] + 12, c[2] + 12]; alaude(f[q] > 82 ? f[q] - 12 : f[q], t, .42); if (q === 0 || q === 4) toca(bat.pandeiro, t, .1, musG); }
}
let intensidade = 0; export const urgencia = v => { intensidade = v; };
function passoCorrida(t, d) {
  const b = Math.floor(passo / 6) % 16, q = passo % 6, c = ac_(b, q >> 1), v = volta % 4;
  if (q === 0) { toca(bat.bumbo, t, .95, musG); alaude(c[0], t, .9); } if (q === 3) { toca(bat.bumbo, t, .55, musG, 1.12); alaude(c[0] + 12 > 60 ? c[1] : c[0] + 12, t, .6); }
  toca(bat.caixa, t, [.34, .1, .16, .3, .12, .2][q], musG); if (q === 5 && b % 4 === 3) for (let i = 1; i < 4; i++) toca(bat.caixa, t + d * i / 4, .2, musG); toca(bat.pandeiro, t, q % 3 ? .06 : .16, musG);
  alaude(c[1 + q % 3], t, .3); const n = TEMA[b], viva = [[0, 2, 1, 3, 2, 1], [3, 2, 1, 2, 3, 2], [3, 1, 2, 3, 1, 2]][v % 3][q] , m = c[viva] + 12; if (v !== 1) alaude(m < 70 ? m + 12 : m, t, .5);
  if (v === 1 || v === 3 || intensidade) { if (b === 14) { if (q % 2 === 0) sopro([76, 74, 73][q / 2], t, d * 1.8, .085, 'chiarina', musG); } else if (q === 0 && n[0]) sopro(n[0], t, d * (b % 2 ? 4 : 1.7), .085, 'chiarina', musG); else if (b % 2 === 0 && q === 2) sopro(n[1], t, d * 2.7, .085, 'chiarina', musG); else if (b % 2 === 0 && q === 5 && n[2]) sopro(n[2], t, d * .9, .075, 'chiarina', musG); }
  if (q === 0 && b % 2 === 0) for (const k of [2, 3]) sopro(c[k], t, d * 11, .028, 'viola', musG);
}
export function musica(k, forcar) {
  if (k === tocando && !forcar) return; tocando = k; clearInterval(timer); if (!ac || !k) return; passo = volta = 0; intensidade = 0; prox = ac.currentTime + .1;
  timer = setInterval(() => { if (ac.state !== 'running') { prox = Math.max(prox, ac.currentTime + .05); return; } if (prox < ac.currentTime - .3) prox = ac.currentTime + .05; while (prox < ac.currentTime + .28) { const d = k === 'menu' ? .29 : .172 - intensidade * .018; (k === 'menu' ? passoMenu : passoCorrida)(prox, d); prox += d; if (++passo % 96 === 0) volta++; } }, 70);
}
