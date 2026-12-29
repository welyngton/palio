// Percorre o jogo num navegador real, em vários tamanhos, com toques de verdade. Uso: node tests/e2e.cjs [url] [pasta] [aparelho]
const { chromium } = require('playwright'); const URL_ = process.argv[2] || 'http://localhost:8123/', OUT = process.argv[3] || '/tmp/e2e', SO = process.argv[4]; require('fs').mkdirSync(OUT, { recursive: true });
const T = [['celular', 390, 844, 3, 1], ['celular-deitado', 844, 390, 3, 1], ['dobravel-fechado', 344, 882, 2.6, 1], ['dobravel-aberto', 884, 1104, 2.4, 1], ['tablet', 1180, 820, 2, 1], ['pc', 1920, 1080, 1, 0]].filter(t => !SO || t[0] === SO);
const um = async (b, [n, w, h, d, tq]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: !!tq, isMobile: !!tq }), p = await c.newPage(), err = []; p.setDefaultTimeout(25000); p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  let k = 0; const foto = async nome => { const x = await p.evaluate(() => [...document.querySelectorAll('#ui *,#hud *,#fala *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.tagName + '.' + e.className).slice(0, 4)); if (x.length) err.push(nome + ' estoura: ' + x); await p.screenshot({ path: `${OUT}/${n}-${String(k++).padStart(2, '0')}${nome}.png` }); };
  const cl = a => p.click(`[data-a="${a}"]`), pula = async () => { while (await p.evaluate(() => !!window.__palio.dial)) { await p.click('.pula'); await p.waitForTimeout(80); } };
  const cdp = await c.newCDPSession(p), meio = async s => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const toques = l => cdp.send('Input.dispatchTouchEvent', { type: l.length ? (toques.n ? 'touchMove' : 'touchStart') : 'touchEnd', touchPoints: l.map(([x, y, id]) => ({ x, y, id })) }).then(() => toques.n = l.length);
  try {
    await p.goto(URL_); await p.waitForSelector('[data-a="novo"]'); await p.waitForTimeout(2500); await foto('titulo'); await cl('novo'); await cl('jurar'); await p.waitForTimeout(700); await foto('historia'); await pula();
    // primeira aposta: qualquer cavalo vence
    await p.locator('.par').last().click(); await foto('aposta'); await cl('apostarJa'); await p.waitForFunction(() => window.__palio.corr?.race.fase === 'corrida'); await p.waitForTimeout(260); await foto('largou'); await p.waitForTimeout(4000); await p.click('#btor'); await foto('torcer'); await p.click('#assist [data-a="pular"]'); await p.waitForSelector('.res'); await foto('resultado'); if (await p.evaluate(() => window.__palio.est.dinheiro) !== 70) err.push('não ganhou 70'); await cl('seguirHist'); await pula();
    await p.waitForSelector('[data-a="comprar"]'); await foto('mercado'); await p.click('[data-a="comprar"]:not([disabled])'); await p.waitForTimeout(700); await foto('comprou'); await pula();
    // treino inteiro com os polegares (ou teclado no PC)
    await p.waitForSelector('#hud:not([hidden])'); let foi = {}; const R = tq && await meio('#redea'), Gp = tq && await meio('#bgal'), Ch = tq && await meio('#bchi'), t0 = Date.now(); let teclas = {};
    const tecla = async (k, on) => { if (!!teclas[k] !== !!on) { teclas[k] = on; await p.keyboard[on ? 'down' : 'up'](k); } };
    if (tq) { await toques([[...Gp, 1]]); await toques([]); }
    while (Date.now() - t0 < 100000) {
      const s = await p.evaluate(() => { const c = window.__palio.corr; if (!c) return null; const r = c.race.r[0]; return { p: c.passo, v: r.v, d: r.d, mal: c.curva?.mal, dentro: !!c.curva, w: r.chicotadas, st: r.st, tf: r.tf, q: r.quedas }; }); if (!s) break; foi = s;
      const dir = s.p === 1 ? (Math.sin(Date.now() / 200) > 0 ? .7 : -.7) : Math.max(-1, Math.min(1, ((s.dentro ? 25 : 5) - s.d) / 20 + (s.dentro ? .4 : 0))), gal = !s.mal, chi = s.p === 3 && !s.w;
      if (tq) { const l = [[R[0] + dir * 50, R[1], 0]]; if (gal) l.push([...(chi ? Ch : Gp), 1]); if (toques.n && l.length !== toques.n) await toques([]); await toques(l); } else { await tecla('ArrowUp', gal); await tecla('ArrowRight', dir > .25); await tecla('ArrowLeft', dir < -.25); if (chi) await p.keyboard.press('Space'); }
      if (s.p === 2 && s.dentro && !foi.f1) { if (!foto.t) { foto.t = 1; await foto('treino'); } } await p.waitForTimeout(30);
    }
    if (tq) await toques([]); else for (const k in teclas) await tecla(k, false); if (foi.p < 4 || foi.tf === null) err.push('treino não terminou: ' + JSON.stringify(foi)); console.log(n, 'treino', JSON.stringify(foi), Math.round((Date.now() - t0) / 1000) + 's');
    await p.waitForSelector('#fala:not([hidden])'); await p.waitForTimeout(900); await foto('vanni'); await pula();
    await foto('hub'); if (!await p.locator('[data-a="apostas"]').isDisabled()) err.push('deixou apostar de novo antes de correr');
    await p.evaluate(() => { const g = window.__palio; g.est.dinheiro = 900; g.est.fama = 60; g.hub(); }); await cl('estabulo'); await cl('treinar'); await foto('estabulo'); await p.click('.pe [data-a="loja"]'); await p.click('[data-a="loja"][data-v="manta"]'); await p.click('[data-a="compAc"][data-v="m3"]'); await foto('loja'); await cl('hub'); await cl('ajuda'); await foto('regras'); await cl('hub'); await cl('corridas'); await foto('corridas'); await p.click('[data-a="largada"][data-v="provenzano"]'); await p.waitForTimeout(900); await foto('julho'); await pula(); await foto('largada'); await cl('correr');
    await p.waitForFunction(() => window.__palio.corr.race.fase === 'corrida'); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(3000); await p.keyboard.press('Space'); await p.waitForTimeout(400); await foto('corrida'); await p.waitForTimeout(2500); await foto('curva'); await p.keyboard.up('ArrowUp'); await p.keyboard.press('KeyP'); await foto('pausa'); await cl('desistir'); await p.waitForSelector('.res'); await foto('fim'); await cl('seguirHist'); await pula(); await p.waitForSelector('.menu'); if (await p.locator('[data-a="apostas"]').isDisabled()) err.push('não liberou a aposta depois da corrida');
    await p.reload(); await cl('retomar'); await p.waitForSelector('.menu');
  } catch (e) { err.push(e.message.slice(0, 300)); await p.screenshot({ path: `${OUT}/${n}-ERRO.png` }); }
  console.log(n, err.length ? 'ERROS ' + err.join(' | ') : 'ok'); await c.close(); return err.length;
};
(async () => { let mal = 0; for (const t of T) { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); mal += await um(b, t); await b.close(); } process.exit(mal ? 1 : 0); })();
