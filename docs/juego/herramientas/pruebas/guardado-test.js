// Guardado: un guardado viejo (v1) se convierte, aparece en «Cargar partida», se carga, se guarda en una ranura,
// se baja como archivo y se vuelve a subir; un archivo cualquiera se rechaza.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), D = os.tmpdir();
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true }); const p = await ctx.newPage({ viewport: { width: 1280, height: 800 } }); const err = [], out = {};
  p.on('pageerror', e => err.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8765/index.html?escena=goa&compa=nerea'); await p.waitForFunction(() => typeof S !== 'undefined' && WORLD.ready, null, { timeout: 40000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.clear(); const d = fotoPartida(); d.v = 1; delete d.meta; S.berries = 0; localStorage.setItem('onepeak-partida-v1', JSON.stringify(d)); window.BERRIES0 = d.S.berries; });
  const b0 = await p.evaluate(() => JSON.parse(localStorage.getItem('onepeak-partida-v1')).S.berries);
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1500);
  out.menu = await p.evaluate(() => [...document.querySelectorAll('.mi')].map(b => b.textContent.trim() + (b.disabled ? ' (off)' : '')));
  await p.click('[data-a="cargar"]'); await p.waitForTimeout(400); await p.screenshot({ path: D + '/g-cargar.png' });
  out.filas = await p.evaluate(() => [...document.querySelectorAll('.ranura')].map(b => b.innerText.replace(/\n/g, ' | ')));
  await p.click('.ranura[data-r="auto"]'); await p.waitForFunction(() => typeof S !== 'undefined' && S.isla === 'goa' && WORLD.ready, null, { timeout: 40000 }); await p.waitForTimeout(1500);
  out.cargada = await p.evaluate(() => [S.isla, G.scene, S.berries, F.stCompa]); out.b0 = b0;
  await p.evaluate(() => { G.talking = null; renderTalk(); openPause(); }); await p.waitForTimeout(300); await p.click('.pausa [data-a="g"]'); await p.waitForTimeout(300); await p.screenshot({ path: D + '/g-guardar.png' });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="bajar"]')]); const ruta = D + '/partida-exportada.json'; await dl.saveAs(ruta); out.archivo = [dl.suggestedFilename(), fs.statSync(ruta).size > 1000];
  await p.click('.ranura[data-r="2"]'); await p.waitForTimeout(500);
  out.ranura2 = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('onepeak-ranura-2')); return [d.v, d.meta.isla, d.meta.dia, !!document.querySelector('.pausa')]; });
  out.vieja = await p.evaluate(() => [!!localStorage.getItem('onepeak-partida-v1'), !!localStorage.getItem('onepeak-ranura-auto')]);
  // subir: uno malo y uno bueno
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1200); await p.click('[data-a="cargar"]'); await p.waitForTimeout(300);
  fs.writeFileSync(D + '/malo.json', JSON.stringify({ v: 2, player: { name: '<img src=x onerror=alert(1)>' }, S: {}, F: {}, G: { scene: 'town', minutes: 5 }, t: 1 }));
  await p.setInputFiles('input[type=file]', D + '/malo.json'); await p.waitForTimeout(400); out.malo = await p.evaluate(() => document.querySelector('.aviso-carga').textContent);
  await p.setInputFiles('input[type=file]', ruta); await p.waitForFunction(() => typeof S !== 'undefined' && S.isla === 'goa' && WORLD.ready, null, { timeout: 40000 }); await p.waitForTimeout(800); out.subida = await p.evaluate(() => [S.isla, G.scene]);
  console.log(JSON.stringify(out, null, 1)); console.log(err.join('\n') || 'sin errores'); await b.close(); })();
