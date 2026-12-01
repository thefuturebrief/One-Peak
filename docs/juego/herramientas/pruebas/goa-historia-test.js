// Recorre la historia de Goa: pistas, tasación, plan, fiesta, robo, huida, Severin, desalojo y fin del Acto 2
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); const err = []; p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/*.js', async r => { const res = await r.fetch(); r.fulfill({ response: res, headers: { ...res.headers(), 'content-type': 'application/javascript; charset=utf-8' } }); });
  await p.goto('http://127.0.0.1:8765/index.html?escena=goa_barco&compa=rufo'); await p.waitForFunction(() => typeof PEOPLE !== 'undefined' && PEOPLE.length > 20 && !G.paused, null, { timeout: 30000 }); await p.waitForTimeout(800);
  const avanza = async (n = 40) => { for (let i = 0; i < n; i++) { const st = await p.evaluate(() => { if (!G.talking) return 'libre'; if (G.talking.typing) G.talking.typing = false; const ch = document.querySelector('.dlg .ch button'); if (ch) { ch.click(); return 'elige'; } advance(); return 'sigue'; }); if (st === 'libre') return; await p.waitForTimeout(150); } };
  const out = {}; const hab = async (id, tp) => { await p.evaluate(([id, tp]) => { const n = P(id), t = n.topics.find(x => x.id === tp); if (!t) throw new Error('sin tema ' + id + ' ' + tp); S.asked[id] = S.asked[id] || {}; S.asked[id][tp] = 1; const l = t.a({ n: 0 }); say(n, { lines: l }); }, [id, tp]); await avanza(); };
  await p.evaluate(() => { G.talking = null; renderTalk(); F.goaTerminal = true; S.berries = 500; historiaTick(performance.now()); });
  await hab('fina', 'h_edicto'); await hab('archivero', 'h_escritura'); await hab('archivero', 'h_soborno'); await hab('pina', 'h_barco'); out.pistas = await p.evaluate(() => pistasGoa());
  await p.evaluate(() => { G.minutes = Math.floor(G.minutes / 1440) * 1440 + 11 * 60; enter('town', tPx(80, 52), 'left'); G.paused = false; }); await p.waitForTimeout(1500);
  for (let k = 0; k < 120 && await p.evaluate(() => CINE.on || !!G.talking); k++) { await avanza(5); await p.waitForTimeout(500); }
  out.tasacion = await p.evaluate(() => [F.goaTasacion, F.goaTorre]); await p.screenshot({ path: require('os').tmpdir() + '/h-tasacion.png' });
  await hab(await p.evaluate(() => F.stCompa), 'h_plan'); await p.waitForTimeout(600); await avanza(); out.plan = await p.evaluate(() => F.goaPlan);
  await p.evaluate(() => { Object.assign(player.look, { encima: 'levita', abajo: 'vestir', pies: 'zapatos', cabeza: 'chistera' }); G.minutes = Math.floor(G.minutes / 1440) * 1440 + 20.5 * 60; const o = OBJS.find(o => o.id === 'h_fiesta'); o.act(); }); await p.waitForTimeout(1200); await avanza();
  out.dentro = await p.evaluate(() => [G.scene, F.goaFiesta]); console.log(JSON.stringify(out)); await p.screenshot({ path: require('os').tmpdir() + '/h-fiesta.png' });
  await p.evaluate(() => { const o = OBJS.find(o => o.id === 'h_escritorio'); G.scene = o.scene; G.x = o.x; G.y = o.y + 6; G.entrada = [o.x - 120, o.y + 40]; o.act(); }); await p.waitForTimeout(1600); await avanza(); await p.waitForTimeout(500); await avanza();
  out.robo = await p.evaluate(() => [F.goaFiesta, tiene('invitacion'), tiene('escritura'), P('vardan').scene]);
  await p.evaluate(() => { F.goaCaza = 0; enter('town', tPx(12.5, 12.2), 'down'); }); await p.waitForTimeout(1500); await avanza(); await p.waitForTimeout(800); await avanza();
  for (let k = 0; k < 40 && await p.evaluate(() => F.goaFiesta === 'fuera' && !F.goaSeverin && !document.querySelector('.fight')); k++) { await avanza(5); await p.waitForTimeout(400); } // la cámara del jardín tarda unos segundos
  out.severin = await p.evaluate(() => [F.goaFiesta, F.goaSeverin, !!document.querySelector('.fight'), !!G.talking, G.paused, F.goaCaza, G.scene, CINE.on]); console.log(JSON.stringify(out.severin));
  for (let k = 0; k < 120 && await p.evaluate(() => !F.goaDesalojo); k++) { await avanza(5); await p.evaluate(() => { const b = document.querySelector('.fight button'); b && b.click(); }); await p.waitForTimeout(400); }
  for (let k = 0; k < 160 && await p.evaluate(() => !F.goaFin); k++) { await avanza(5); await p.waitForTimeout(500); }
  out.fin = await p.evaluate(() => [F.goaDesalojo, F.barcoBotado, F.goaFin, tiene('escritura'), !!document.querySelector('.tiza')]); await p.waitForTimeout(4500); await p.screenshot({ path: require('os').tmpdir() + '/h-fin.png' });
  console.log(JSON.stringify(out)); console.log(err.join('\n') || 'sin errores'); await b.close(); })();
