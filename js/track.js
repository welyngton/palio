// Pista em coordenadas (s, d): s = distância ao longo do eixo, d = desvio lateral (+ dentro, - fora).
export const HALF = 54;
const N = 720;

function shape(tipo) {
  const p = [];
  const arc = (cx, cy, rx, ry, a0, a1, n) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } };
  if (tipo === 'campo') {
    // Meia concha: lado reto do Palazzo Pubblico em cima, arco da Fonte Gaia embaixo, sentido horário.
    for (let i = 0; i < 60; i++) p.push([-400 + 800 * i / 60, -190]);
    arc(0, -130, 440, 430, 0, Math.PI, 160);
  } else if (tipo === 'villa') {
    arc(230, 0, 190, 200, -Math.PI / 2, Math.PI / 2, 60);
    for (let i = 0; i < 20; i++) p.push([230 - 230 * i / 20, 200 - 45 * Math.sin(Math.PI * i / 20)]);
    for (let i = 0; i < 20; i++) p.push([-230 * i / 20, 200 - 45 * Math.sin(Math.PI * i / 20)]);
    arc(-230, 0, 190, 200, Math.PI / 2, 3 * Math.PI / 2, 60);
    for (let i = 0; i < 40; i++) p.push([-230 + 460 * i / 40, -200]);
  } else {
    arc(210, 0, 215, 215, -Math.PI / 2, Math.PI / 2, 60);
    for (let i = 0; i < 40; i++) p.push([210 - 420 * i / 40, 215]);
    arc(-210, 0, 215, 215, Math.PI / 2, 3 * Math.PI / 2, 60);
    for (let i = 0; i < 40; i++) p.push([-210 + 420 * i / 40, -215]);
  }
  return p;
}
function resample(p, n) {
  const L = [0]; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; L.push(L[i] + Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); }
  const T = L[p.length], out = []; let j = 0;
  for (let i = 0; i < n; i++) { const t = T * i / n; while (L[j + 1] < t) j++; const f = (t - L[j]) / (L[j + 1] - L[j] || 1), a = p[j], b = p[(j + 1) % p.length]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  return { pts: out, len: T };
}
const cache = {};
export function getTrack(tipo) {
  if (cache[tipo]) return cache[tipo];
  let { pts } = resample(shape(tipo), N);
  const it = tipo === 'campo' ? 520 : 300;
  for (let k = 0; k < it; k++) pts = pts.map((q, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  const r = resample(pts, N); pts = r.pts;
  const len = r.len, h = len / N;
  const ang = pts.map((q, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
  const cur = ang.map((_, i) => { let d = ang[(i + 3) % N] - ang[(i + N - 3) % N]; d = Math.atan2(Math.sin(d), Math.cos(d)); return d / (6 * h); });
  // largada: no arco de baixo, à direita (perto da Costarella, logo depois do Casato)
  let start = 0, best = 1e9; const alvo = tipo === 'campo' ? [170, 260] : [120, 210];
  pts.forEach((q, i) => { const d = Math.hypot(q[0] - alvo[0], q[1] - alvo[1]); if (d < best) { best = d; start = i; } });
  const idx = s => { const u = (((s / h + start) % N) + N) % N, i = Math.floor(u); return [i, u - i]; };
  const t = {
    tipo, len, pts, start,
    kappa(s) { const [i, f] = idx(s); return cur[i] * (1 - f) + cur[(i + 1) % N] * f; },
    pos(s, d) {
      const [i, f] = idx(s), a = pts[i], b = pts[(i + 1) % N];
      let da = ang[(i + 1) % N] - ang[i]; da = Math.atan2(Math.sin(da), Math.cos(da));
      const th = ang[i] + da * f;
      return { x: a[0] + (b[0] - a[0]) * f - Math.sin(th) * d, y: a[1] + (b[1] - a[1]) * f + Math.cos(th) * d, a: th };
    },
  };
  // curvas fechadas, para avisos e nomes
  t.curvas = []; const lim = .0056; let on = null;
  for (let s = 0; s < len; s += 4) { const k = t.kappa(s); if (k > lim && on === null) on = s; if ((k <= lim || s + 4 >= len) && on !== null) { if (s - on > 60) t.curvas.push({ a: on, b: s }); on = null; } }
  if (tipo === 'campo') { if (t.curvas[0]) t.curvas[0].nome = 'San Martino'; if (t.curvas[1]) t.curvas[1].nome = 'Casato'; }
  return cache[tipo] = t;
}
