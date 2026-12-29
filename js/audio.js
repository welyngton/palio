// Som em chip: ondas quadradas, ruído e tambores senesi.
let ac, mestre, musG, ruido, torcida, tocando = null, timer, prox = 0, passo = 0;
export let mudo = false; try { mudo = localStorage.getItem('palio-mudo') === '1'; } catch { }
export function iniciar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); mestre = ac.createGain(); mestre.gain.value = mudo ? 0 : .55; mestre.connect(ac.destination); musG = ac.createGain(); musG.gain.value = .3; musG.connect(mestre);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = ruido; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .6; torcida = ac.createGain(); torcida.gain.value = 0; s.connect(f).connect(torcida).connect(mestre); s.start();
  if (tocando) musica(tocando, true);
}
export function alternarMudo() { mudo = !mudo; try { localStorage.setItem('palio-mudo', mudo ? '1' : '0'); } catch { } if (mestre) mestre.gain.value = mudo ? 0 : .55; return mudo; }
export const publico = v => { if (torcida) torcida.gain.setTargetAtTime(v, ac.currentTime, .4); };
export const suspender = s => { if (ac) s ? ac.suspend() : ac.resume(); };
function nota(f, t, d, tipo = 'square', v = .2, dest = mestre, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); }
function chiado(t, d, v, freq, tipo = 'bandpass', dest = mestre) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * .7, d + .05); }
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
export function som(k, v = 1) {
  if (!ac) return; const t = ac.currentTime;
  if (k === 'casco') { chiado(t, .06, .16 * v, 260); nota(95, t, .05, 'triangle', .22 * v, mestre, 55); }
  if (k === 'chicote') { chiado(t, .03, .3, 2500, 'highpass'); chiado(t + .05, .07, .6, 3800, 'highpass'); }
  if (k === 'queda') { nota(150, t, .35, 'square', .25 * v, mestre, 38); chiado(t, .4, .5 * v, 300, 'lowpass'); }
  if (k === 'solta') { nota(70, t, .5, 'triangle', .7, mestre, 40); chiado(t, .3, .4, 900); [74, 78, 81].forEach((n, i) => nota(m2f(n), t + i * .07, .3, 'square', .1)); }
  if (k === 'falsa') [55, 54, 53].forEach((n, i) => nota(m2f(n), t + i * .16, .16, 'square', .16));
  if (k === 'ok') { nota(m2f(76), t, .07, 'square', .1); nota(m2f(81), t + .06, .1, 'square', .1); }
  if (k === 'toque') nota(m2f(69), t, .05, 'square', .07);
  if (k === 'moeda') { nota(m2f(83), t, .08, 'square', .12); nota(m2f(88), t + .08, .3, 'square', .12); }
  if (k === 'nao') nota(110, t, .18, 'square', .14, mestre, 80);
  if (k === 'curva') { nota(m2f(81), t, .07, 'square', .08); nota(m2f(81), t + .12, .07, 'square', .08); }
  if (k === 'vitoria') [62, 66, 69, 74, 69, 74, 78, 81].forEach((n, i) => { nota(m2f(n), t + i * .13, .3, 'square', .14); nota(m2f(n - 12), t + i * .13, .3, 'triangle', .2); });
  if (k === 'derrota') [69, 67, 65, 62].forEach((n, i) => nota(m2f(n), t + i * .2, .35, 'square', .12));
}
// Saltarello em ré dórico (6/8), composto para o jogo
const M = {
  menu: { bpm: 220, mel: [74, 0, 76, 77, 0, 76, 74, 0, 72, 69, 0, 0, 72, 0, 74, 76, 0, 74, 72, 0, 71, 67, 0, 0, 74, 0, 76, 77, 0, 79, 81, 0, 79, 77, 0, 76, 74, 76, 77, 76, 0, 73, 74, 0, 0, 74, 0, 0], bx: [50, 0, 57, 50, 0, 57, 45, 0, 52, 45, 0, 52, 48, 0, 55, 48, 0, 55, 43, 0, 50, 43, 0, 50, 50, 0, 57, 50, 0, 57, 53, 0, 60, 53, 0, 60, 45, 0, 52, 45, 0, 49, 50, 0, 57, 50, 0, 0], tam: [2, 0, 1, 1, 0, 1] },
  corrida: { bpm: 330, mel: [81, 0, 81, 81, 79, 77, 76, 0, 77, 79, 0, 0, 77, 0, 77, 77, 76, 74, 73, 0, 74, 76, 0, 0, 74, 76, 77, 79, 77, 79, 81, 0, 84, 82, 81, 79, 77, 0, 81, 76, 0, 79, 74, 0, 74, 74, 0, 0], bx: [50, 0, 50, 50, 0, 57, 48, 0, 48, 48, 0, 55, 46, 0, 46, 46, 0, 53, 45, 0, 45, 45, 0, 52, 50, 0, 50, 48, 0, 48, 46, 0, 46, 43, 0, 43, 45, 0, 45, 45, 0, 49, 50, 0, 57, 50, 0, 0], tam: [2, 1, 1, 2, 1, 1] },
};
export function musica(k, forcar) {
  if (k === tocando && !forcar) return; tocando = k; clearInterval(timer); if (!ac || !k) return;
  passo = 0; prox = ac.currentTime + .08; const m = M[k];
  timer = setInterval(() => { if (ac.state !== 'running') { prox = Math.max(prox, ac.currentTime + .05); return; } while (prox < ac.currentTime + .25) { const d = 60 / m.bpm, i = passo % m.mel.length, b = passo % 6; if (m.mel[i]) { nota(m2f(m.mel[i]), prox, d * 1.6, 'square', .22, musG); if (passo % (m.mel.length * 2) >= m.mel.length) nota(m2f(m.mel[i] - 5), prox, d * 1.3, 'square', .09, musG); } if (m.bx[i]) nota(m2f(m.bx[i]), prox, d * 1.5, 'triangle', .5, musG); if (m.tam[b]) { chiado(prox, .06, .22 * m.tam[b], m.tam[b] > 1 ? 180 : 1500, 'bandpass', musG); if (m.tam[b] > 1) nota(100, prox, .1, 'triangle', .5, musG, 50); } prox += d; passo++; } }, 60);
}
