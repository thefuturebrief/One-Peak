// Prueba los arcos de Goa: Rufo (plato), Nerea (siete y media), Niklas (Fosa), los tejados y Severin con cámara.
const { chromium } = require('playwright'); const D = require('os').tmpdir() + '/arcos'; require('fs').mkdirSync(D, { recursive: true });
const abre = async (b, compa) => { const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); const err = []; p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8765/index.html?escena=goa_barco&compa=' + compa); await p.waitForFunction(() => typeof PEOPLE !== 'undefined' && PEOPLE.length > 20 && !G.paused, null, { timeout: 30000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { G.talking = null; renderTalk(); F.goaTerminal = true; S.berries = 900; historiaTick(performance.now()); });
  const avanza = async (n = 60) => { for (let i = 0; i < n; i++) { const st = await p.evaluate(() => { if (!G.talking) return 'libre'; if (G.talking.typing) G.talking.typing = false; const ch = document.querySelector('.dlg .ch button'); if (ch) { ch.click(); return 'elige'; } advance(); return 'sigue'; }); if (st === 'libre') return; await p.waitForTimeout(150); } };
  const hab = async (id, tp, elige) => { await p.evaluate(([id, tp]) => { historiaTick(performance.now()); const n = P(id), t = n.topics.find(x => x.id === tp); if (!t) throw new Error('sin tema ' + id + ' ' + tp); S.asked[id] = S.asked[id] || {}; S.asked[id][tp] = 1; if (t.need && !t.need()) throw new Error('need falso ' + id + ' ' + tp); const l = t.a({ n: 0 }); say(n, { lines: l }); }, [id, tp]); await avanza(); };
  const cine = async () => { for (let k = 0; k < 160 && await p.evaluate(() => CINE.on || !!G.talking); k++) { await avanza(5); await p.waitForTimeout(300); } };
  return { p, err, avanza, hab, cine }; };
(async () => { const b = await chromium.launch(), out = {};
  // Rufo
  { const { p, err, hab, cine } = await abre(b, 'rufo');
    await hab('rufo', 'a_cocina'); await hab('fina', 'a_rufo'); await hab('pescadera', 'a_pez'); await hab('perfumista', 'a_azafran'); await hab('coque', 'a_guindilla');
    await p.evaluate(() => { const s = SC['ballena:1'] || (bld('ballena'), SC['ballena:1']); enter('ballena:1', [s.X(4), s.Y(4.5)], 'up'); const r = P('rufo'); Object.assign(r, { scene: 'ballena:1', x: s.X(5), y: s.Y(4.5) }); G.paused = false; }); await p.waitForTimeout(800);
    await hab('rufo', 'a_cocinar'); await p.waitForTimeout(600); await p.screenshot({ path: D + '/rufo-1.png' }); await cine();
    out.rufo = await p.evaluate(() => [F.goaRufo, S.berries, ['pez_espada', 'azafran', 'guindilla'].some(tiene)]); out.rufoErr = err.slice(0, 4); await p.close(); }
  // Nerea: la partida con decisiones automáticas (pide si va por debajo de 5)
  { const { p, err, hab, avanza } = await abre(b, 'nerea');
    await hab('nerea', 'a_conde'); await p.evaluate(() => { G.minutes = Math.floor(G.minutes / 1440) * 1440 + 16 * 60; condeTick(); condeTick(); }); out.conde = await p.evaluate(() => P('conde') && P('conde').scene);
    await hab('conde', 'a_partida'); await p.waitForTimeout(700); await p.screenshot({ path: D + '/nerea-1.png' });
    for (let k = 0; k < 40; k++) { const st = await p.evaluate(() => { const box = document.querySelector('.minijuego'); if (!box) return 'fin'; const bs = [...box.querySelectorAll('button')], a = bs.map(b => b.dataset.a);
      if (a.includes('pedir')) { const t = +box.querySelectorAll('.mano span')[1].textContent; (t < 5 ? bs[0] : bs[1]).click(); return 'juega'; } bs[0].click(); return a[0]; }); if (st === 'salir') break; if (st === 'fin') break; await p.waitForTimeout(150); if (k === 3) await p.screenshot({ path: D + '/nerea-2.png' }); }
    await p.waitForTimeout(500); await avanza(); out.nerea = await p.evaluate(() => [tiene('pase'), S.berries, !!document.querySelector('.minijuego')]); out.nereaErr = err.slice(0, 4); await p.close(); }
  // Niklas
  { const { p, err, hab, cine } = await abre(b, 'niklas');
    await p.evaluate(() => { G.minutes = Math.floor(G.minutes / 1440) * 1440 + 15 * 60; const m = P('mola'); Object.assign(m, { scene: 'town', x: 100.5 * T, y: 55.4 * T }); enter('town', tPx(100.5, 58.5), 'up'); G.paused = false; }); await p.waitForTimeout(800);
    await hab('mola', 'a_fosa'); await p.waitForTimeout(500);
    for (let k = 0; k < 160 && await p.evaluate(() => CINE.on || !!G.talking); k++) { await p.evaluate(() => { if (!G.talking) return; if (G.talking.typing) G.talking.typing = false; const bs = [...document.querySelectorAll('.dlg .ch button')]; if (bs.length === 3 && /izquierda/.test(bs[1].textContent)) bs[1].click(); else if (bs.length) bs[bs.length - 1].click(); else advance(); }); await p.waitForTimeout(250); if (k === 12) await p.screenshot({ path: D + '/niklas-1.png' }); }
    out.niklas = await p.evaluate(() => [F.goaFosa, S.berries, (DIARY.goa.find(e => e.title === 'La Fosa') || {}).txt]); out.niklasErr = err.slice(0, 4); await p.close(); }
  // Tejados: saltar siempre que diga AHORA
  { const { p, err, hab, avanza } = await abre(b, 'nerea');
    await p.evaluate(() => { F.goaTasacion = true; F.goaPlan = 'tejados'; G.minutes = Math.floor(G.minutes / 1440) * 1440 + 20.5 * 60; historiaTick(performance.now()); OBJS.find(o => o.id === 'h_fiesta').act(); }); await p.waitForTimeout(900); await p.screenshot({ path: D + '/tejados-1.png' });
    for (let k = 0; k < 300 && await p.evaluate(() => !!document.querySelector('.minijuego')); k++) { await p.evaluate(() => { const ok = document.querySelector('.minijuego .nar') && true; }); 
      const salto = await p.evaluate(() => { const c = document.querySelector('.minijuego canvas'); if (!c) return false; const px = c.getContext('2d').getImageData(20, 18, 1, 1).data; return px[1] > 150 && px[0] < 150; }); if (salto) { await p.keyboard.press('Space'); await p.waitForTimeout(400); if (k < 40) await p.screenshot({ path: D + '/tejados-2.png' }); } await p.waitForTimeout(60); }
    await p.waitForTimeout(1500); await avanza(); out.tejados = await p.evaluate(() => [F.goaTejados, F.goaRuido, F.goaFiesta, G.scene]); out.tejadosErr = err.slice(0, 4); await p.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
