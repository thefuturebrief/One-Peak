// Dormir en la posada de Goa: el posadero a las 22 h, pagar la cama, dormir, despertar a las 7 con lo tratado curado.
const { chromium } = require('playwright'), D = require('os').tmpdir();
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const err = [], out = {};
  p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8765/index.html?escena=goa&compa=rufo'); await p.waitForFunction(() => typeof S !== 'undefined' && WORLD.ready, null, { timeout: 40000 }); await p.waitForTimeout(800);
  const avanza = async () => { for (let i = 0; i < 40; i++) { const st = await p.evaluate(() => { if (!G.talking) return 'libre'; if (G.talking.typing) G.talking.typing = false; advance(); return 'sigue'; }); if (st === 'libre') return; await p.waitForTimeout(150); } };
  await p.evaluate(() => { G.talking = null; renderTalk(); S.berries = 100; S.cuerpo = { brazoI: 'tratada', pecho: 'herida' }; G.minutes = Math.floor(G.minutes / 1440) * 1440 + 22 * 60; vecinosTick(true); historiaTick(performance.now()); });
  out.posadero = await p.evaluate(() => [P('posadero').scene, !!OBJS.find(o => o.id === 'g_cama'), OBJS.find(o => o.id === 'g_cama').si()]);
  await p.evaluate(() => { const n = P('posadero'), t = n.topics.find(x => x.id === 'cama'); say(n, { lines: t.a() }); }); await avanza();
  out.pagada = await p.evaluate(() => [S.berries, OBJS.find(o => o.id === 'g_cama').si()]);
  const dia0 = await p.evaluate(() => diaDe());
  await p.evaluate(() => { const o = OBJS.find(o => o.id === 'g_cama'); enter(o.scene, [o.x, o.y + 20], 'up'); G.paused = false; o.act(); }); await p.waitForTimeout(600); await avanza(); await p.waitForTimeout(3600); await p.screenshot({ path: D + '/dormir.png' }); await avanza();
  out.despierto = await p.evaluate(d0 => [diaDe() - d0, hourNow().toFixed(2), JSON.stringify(S.cuerpo), OBJS.find(o => o.id === 'g_cama').si()], dia0);
  console.log(JSON.stringify(out)); console.log(err.join('\n') || 'sin errores'); await b.close(); })();
