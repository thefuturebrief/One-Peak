// Carga cada escena suelta y cuenta errores
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ids = ['llegada', 'control', 'mercado', 'cartas', 'foso', 'niklas', 'desfile', 'base', 'canon', 'severin', 'huida', 'goa_llegada', 'goa', 'goa_puente', 'goa_astillero', 'goa_barco', 'goa_armeria', 'goa_sastreria', 'goa_noche', 'goa_tasacion', 'goa_fiesta', 'goa_desalojo'];
  const out = []; for (const id of ids) { const p = await b.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.route('**/*.js', async r => { const res = await r.fetch(); r.fulfill({ response: res, headers: { ...res.headers(), 'content-type': 'application/javascript; charset=utf-8' } }); });
    await p.goto(`http://127.0.0.1:8765/index.html?escena=${id}&compa=rufo`); await p.waitForFunction(() => typeof PEOPLE !== 'undefined' && PEOPLE.length > 3, null, { timeout: 30000 }).catch(() => err.push('no cargó'));
    await p.evaluate(() => { darObjeto('sable', true); darObjeto('lanza', true); colgar('sable', 'der'); colgar('lanza', 'espalda'); }).catch(e => err.push(e.message));
    await p.keyboard.down('ArrowRight'); await p.waitForTimeout(700); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(500); out.push(`${err.length ? 'MAL' : 'ok '} ${id} ${err.join(' | ')}`); await p.close(); }
  console.log(out.join('\n')); await b.close(); })();
