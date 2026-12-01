// Lo que se cuelga en las paredes de los interiores: cuadros con marco, espejos, tapices, cortinas, repisas, apliques
// y, en las casas pobres, humedad, grietas y cosas colgadas de un clavo. Pixel art: rectángulos enteros, contorno oscuro
// y la luz siempre de arriba a la izquierda. decorarEscena (mundo.js) decide qué va en cada pared.
const ADO_O = '#140c08';
const sinTilde = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const adR = (k, i) => { let h = Math.imul(k | 0, 374761393) ^ Math.imul(i | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const adF = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const adPick = (k, i, arr) => arr[Math.floor(adR(k, i) * arr.length) % arr.length];
// bola de píxeles con brillo arriba a la izquierda
function adBola(g, cx, cy, r, c, luz, som) { for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(Math.max(0, r * r - y * y + r * .6))); adF(g, c, cx - hw, cy + y, hw * 2 + 1, 1); }
  if (som) adF(g, som, cx - r + 1, cy + r - 1, r * 2 - 1, 1); if (luz) adF(g, luz, cx - Math.ceil(r / 2), cy - Math.ceil(r / 2), Math.max(1, r >> 1), Math.max(1, r >> 1)); }
// franjas de cielo con un renglón tramado entre color y color (degradé de pixel art)
function adFranjas(g, x, y, w, h, cols) { const n = cols.length; for (let i = 0; i < h; i++) { const t = i / h * n, a = Math.min(n - 1, Math.floor(t)); adF(g, cols[a], x, y + i, w, 1);
  if (a + 1 < n && t - a > .82) for (let xx = x + (i % 2); xx < x + w; xx += 2) adF(g, cols[a + 1], xx, y + i); } }

// ---------- marcos ----------
// tipo: 'oro' (casas ricas), 'madera' (casas normales), 'tosco' (casas pobres). Devuelve el hueco del lienzo.
function adMarco(g, x, y, w, h, tipo) {
  adF(g, 'rgba(0,0,0,.35)', x + 2, y + 3, w, h); adF(g, ADO_O, x - 1, y - 1, w + 2, h + 2);
  const t = tipo === 'oro' ? (w >= 40 ? 4 : 3) : tipo === 'madera' ? 3 : 2;
  const [base, luz, som, filo] = tipo === 'oro' ? ['#b8902e', '#f4d878', '#6a4a14', '#e8c050'] : tipo === 'madera' ? ['#6a4228', '#9a6a3c', '#3a2214', '#8a5a34'] : ['#5a4a3a', '#7a6a58', '#3a2e24', '#6a5a48'];
  adF(g, base, x, y, w, h); adF(g, luz, x, y, w, 1); adF(g, luz, x, y, 1, h); adF(g, som, x, y + h - 1, w, 1); adF(g, som, x + w - 1, y, 1, h);
  adF(g, som, x + t - 1, y + t - 1, w - 2 * t + 2, 1); adF(g, som, x + t - 1, y + t - 1, 1, h - 2 * t + 2); adF(g, filo, x + t - 1, y + h - t, w - 2 * t + 2, 1); adF(g, filo, x + w - t, y + t - 1, 1, h - 2 * t + 2);
  if (tipo === 'oro') { for (let i = x + 4; i < x + w - 4; i += 3) { adF(g, '#e0b848', i, y + 1); adF(g, '#8a6420', i, y + h - 2); } // cuentas doradas
    for (const [cx, cy] of [[x, y], [x + w - 4, y], [x, y + h - 4], [x + w - 4, y + h - 4]]) { adF(g, '#fff0b0', cx + 1, cy + 1, 2, 2); adF(g, som, cx + 2, cy + 2); } // rosetas en las esquinas
    if (w >= 34) { const m = x + (w >> 1); adF(g, ADO_O, m - 5, y - 5, 10, 5); adF(g, base, m - 4, y - 4, 8, 4); adF(g, '#fff0b0', m - 3, y - 4, 2, 1); adF(g, '#fff0b0', m - 1, y - 3, 2, 2); adF(g, som, m + 2, y - 2, 2, 1); } } // copete
  if (tipo === 'tosco') adF(g, '#2a2018', x + (w >> 1), y - 4, 1, 4); // cuelga de un clavo
  return [x + t, y + t, w - 2 * t, h - 2 * t]; }
// barniz: bordes un poco más oscuros y un reflejo en diagonal
function adBarniz(g, x, y, w, h) { adF(g, 'rgba(0,0,0,.18)', x, y, w, 1); adF(g, 'rgba(0,0,0,.14)', x, y + h - 1, w, 1); adF(g, 'rgba(0,0,0,.14)', x, y, 1, h); adF(g, 'rgba(0,0,0,.18)', x + w - 1, y, 1, h);
  for (let i = 0; i < Math.min(w, h) * .5; i++) adF(g, 'rgba(255,250,230,.09)', x + 2 + i, y + 1 + Math.round(i * .6)); }

// ---------- temas ----------
// barco de vela: rumbo 1 a la derecha, -1 a la izquierda; escora en píxeles
function adBarco(g, cx, base, s, rumbo = 1, escora = 0, velas = '#f4ecd8') { const hw = Math.max(4, Math.round(s * .5));
  for (let r = 0; r < 3; r++) adF(g, r ? '#3a2214' : '#5a3a20', cx - hw + r + (rumbo > 0 ? 0 : r), base + r, hw * 2 - r * 2, 1); // casco
  adF(g, '#c8a040', cx - hw + 1, base, hw * 2 - 2, 1); adF(g, '#2a1a10', rumbo > 0 ? cx + hw : cx - hw - 3, base - 1, 3, 1); // franja y bauprés
  const mh = Math.max(5, Math.round(s * .9)), mastes = s >= 9 ? [-.35, .3] : [0];
  for (const m of mastes) { const mx = Math.round(cx + m * hw * 2 * .5); adF(g, '#2a1a10', mx + escora, base - mh, 1, mh);
    const sw = Math.max(2, Math.round(hw * (s >= 9 ? .55 : .8))); for (const [f, alto, ancho] of [[.18, .3, .8], [.52, .34, 1]]) { const sy = base - mh + Math.round(mh * f), sh = Math.max(2, Math.round(mh * alto)), ww = Math.max(2, Math.round(sw * ancho));
      adF(g, velas, mx - (ww >> 1) + escora + 1, sy, ww, sh); adF(g, 'rgba(120,100,70,.35)', mx + (ww >> 1) + escora, sy, 1, sh); } }
  adF(g, '#c8302a', Math.round(cx + mastes[0] * hw) + escora, base - mh - 2, 2, 1); }
function adMarina(g, x, y, w, h, k) { const hz = y + Math.round(h * .58), tarde = adR(k, 1) < .5;
  adFranjas(g, x, y, w, hz - y, tarde ? ['#6a78a8', '#b898b0', '#f0c890'] : ['#5a88c0', '#8ab8dc', '#dcecf0']);
  const sx = x + Math.round(w * (.6 + adR(k, 2) * .25)); if (tarde) { adBola(g, sx, hz - 3, Math.max(1, Math.round(h * .07)), '#ffe0a0'); } else for (let i = 0; i < 2; i++) { const cx = x + Math.round(w * (.15 + i * .5 + adR(k, 3 + i) * .1)), cy = y + 2 + i * 2; adF(g, '#f4f8fa', cx, cy, 5, 1); adF(g, '#f4f8fa', cx + 1, cy - 1, 3, 1); }
  adFranjas(g, x, hz, w, y + h - hz, tarde ? ['#4a6080', '#2e4a6a', '#1e3450'] : ['#4a7ca0', '#2e5a80', '#1e3e60']);
  for (let i = 0; i < w * (h - hz + y) / 14; i++) adF(g, tarde ? '#8aa0b8' : '#9ac4e0', x + Math.floor(adR(k, 10 + i) * (w - 2)), hz + 2 + Math.floor(adR(k, 40 + i) * (y + h - hz - 3)), 2, 1); // olas
  if (tarde) for (let yy = hz + 1; yy < y + h - 1; yy += 2) adF(g, '#f0d090', sx - 1 + (yy % 4 ? 1 : 0), yy, 2, 1); // reflejo del sol
  adBarco(g, x + Math.round(w * (.28 + adR(k, 5) * .15)), hz, Math.max(5, Math.round(h * .42)), adR(k, 6) < .5 ? 1 : -1); }
function adTormenta(g, x, y, w, h, k) { const hz = y + Math.round(h * .55); adFranjas(g, x, y, w, hz - y, ['#2a3040', '#3a4252', '#5a6272']);
  const rx = x + Math.round(w * (.65 + adR(k, 1) * .2)); for (let yy = y + 1, xx = rx; yy < hz - 2; yy++) { adF(g, '#fff4a0', xx, yy); if (yy % 3 === 0) xx += adR(k, yy) < .5 ? -1 : 1; } // rayo
  adFranjas(g, x, hz, w, y + h - hz, ['#2a4050', '#1e3040', '#142230']);
  for (let i = 0; i < w * h / 12; i++) { const xx = x + Math.floor(adR(k, 20 + i) * (w - 3)), yy = hz + 1 + Math.floor(adR(k, 60 + i) * (y + h - hz - 2)); adF(g, '#d8e8f0', xx, yy, 2, 1); adF(g, '#5a7888', xx + 1, yy + 1, 2, 1); } // espuma
  adBarco(g, x + Math.round(w * .35), hz + 1, Math.max(5, Math.round(h * .4)), 1, 1, '#c8c0a8'); }
function adPaisaje(g, x, y, w, h, k) { adFranjas(g, x, y, w, Math.round(h * .6), ['#7aa8d8', '#a8cce4', '#e0ecf0']);
  for (let i = 0; i < w; i++) { const m = Math.round(h * (.48 - .2 * Math.abs(Math.sin(i / w * 3.1 + adR(k, 1) * 3)) )); adF(g, '#8a98b8', x + i, y + m, 1, h - m); if (m < h * .36) adF(g, '#eef2f6', x + i, y + m, 1, 2); } // montes con nieve
  for (let i = 0; i < w; i++) { const a = Math.round(h * (.6 + .06 * Math.sin(i / w * 5 + adR(k, 2) * 6))), b = Math.round(h * (.74 + .05 * Math.sin(i / w * 4 + 2))); adF(g, '#6a8a48', x + i, y + a, 1, h - a); adF(g, '#4a6a32', x + i, y + b, 1, h - b); }
  for (let yy = y + Math.round(h * .66), xx = x + Math.round(w * .55); yy < y + h; yy++) { adF(g, '#b8d4e0', xx, yy, 2 + ((yy - y) >> 2), 1); xx += (yy % 3 ? 0 : -1); } // río
  const tx = x + Math.round(w * (.18 + adR(k, 3) * .1)), ty = y + Math.round(h * .62); adF(g, '#4a2c18', tx, ty, 1, Math.max(3, h >> 3)); adBola(g, tx, ty - 2, Math.max(2, Math.round(h * .12)), '#3a5a2a', '#6a8a48');
  if (w >= 20) { const hx = x + Math.round(w * .74), hy = y + Math.round(h * .6); adF(g, '#eee6d4', hx, hy, 4, 3); adF(g, '#a83a2a', hx - 1, hy - 2, 6, 2); adF(g, '#3a2a1a', hx + 1, hy + 1, 1, 2); } }
// retrato: 0 caballero, 1 dama, 2 almirante, 3 anciana
function adRetrato(g, x, y, w, h, k) { const v = ((k % 4) + 4) % 4, cx = x + (w >> 1);
  adFranjas(g, x, y, w, h, ['#3a2c1e', '#2e2218', '#221810']); adF(g, 'rgba(255,220,160,.07)', cx - (w >> 2), y + 2, w >> 1, Math.round(h * .5)); // halo detrás de la cabeza
  const hw = Math.max(4, Math.round(w * .3)), hh = Math.max(5, Math.round(hw * 1.25)), hy = y + Math.round(h * .18), hx = cx - (hw >> 1), sy = hy + hh + 1;
  const piel = adPick(k, 2, ['#e8c0a0', '#c89878', '#a87050', '#f0d0b0']), ropa = [adPick(k, 3, ['#24345e', '#3a2450', '#1e3a2a']), adPick(k, 3, ['#6a1a2a', '#2a4a6a', '#5a3a1a']), '#1a2440', '#2a2430'][v];
  for (let r = sy; r < y + h; r++) { const hb = Math.min(w >> 1, Math.round(hw * .55 + (r - sy) * .9 + 1)); adF(g, ropa, cx - hb, r, hb * 2, 1); adF(g, 'rgba(0,0,0,.25)', cx + hb - 2, r, 2, 1); } // hombros
  adF(g, piel, cx - 1, sy - 1, 3, 2); // cuello
  if (v === 0) { adF(g, '#f0ece0', cx - (hw >> 1) - 1, sy, hw + 2, 2); adF(g, '#c8c0b0', cx - (hw >> 1), sy + 1, hw, 1); } // gola
  if (v === 1) { adF(g, piel, cx - (hw >> 1), sy, hw, 2); for (let i = -2; i <= 2; i++) adF(g, '#f8f4e8', cx + i * 2 - (i > 0 ? 1 : 0), sy + 2 + (Math.abs(i) < 2 ? 1 : 0)); } // escote y perlas
  if (v === 2) { adF(g, '#f4ecd8', cx - 1, sy, 3, 3); adF(g, '#e8c050', cx - Math.round(hw * .9) - 1, sy + 1, 3, 2); adF(g, '#e8c050', cx + Math.round(hw * .9) - 1, sy + 1, 3, 2); adF(g, '#c8a040', cx, sy + 4, 1, h); } // corbatín, charreteras y botones
  if (v === 3) { adF(g, '#e8e4dc', cx - (hw >> 1), sy, hw, 2); adF(g, '#e8c050', cx, sy + 2); } // cuello de encaje y camafeo
  for (let r = 0; r < hh; r++) { const inset = r === 0 || r === hh - 1 ? 1 : 0; adF(g, piel, hx + inset, hy + r, hw - inset * 2, 1); } adF(g, 'rgba(90,40,20,.25)', hx + hw - 1, hy + 1, 1, hh - 2); // cara con sombra
  const oy = hy + Math.round(hh * .45); adF(g, '#1a1010', hx + Math.round(hw * .25), oy); adF(g, '#1a1010', hx + hw - 1 - Math.round(hw * .25), oy); adF(g, '#8a4a3a', cx - (hw > 5 ? 1 : 0), hy + Math.round(hh * .78), hw > 5 ? 2 : 1, 1); // ojos y boca
  const pelo = [adPick(k, 4, ['#3a2418', '#1a1410', '#6a4a2a']), adPick(k, 4, ['#d8b060', '#3a2418', '#8a3a1a']), '#d8d8d0', '#c8c8c4'][v];
  if (v === 0) { adF(g, pelo, hx - 1, hy - 1, hw + 2, 2); adF(g, pelo, hx - 1, hy, 1, Math.round(hh * .8)); adF(g, pelo, hx + hw, hy, 1, Math.round(hh * .8)); adF(g, pelo, hx + 1, hy + Math.round(hh * .66), hw - 2, 1); } // melena y bigote
  if (v === 1 || v === 3) { adF(g, pelo, hx - 1, hy - 1, hw + 2, 2); adF(g, pelo, hx - 1, hy, 1, Math.round(hh * .5)); adF(g, pelo, hx + hw, hy, 1, Math.round(hh * .5)); adBola(g, cx, hy - 3, Math.max(1, hw >> 2), pelo); } // moño
  if (v === 2) { adF(g, pelo, hx - 1, hy + 1, 1, 3); adF(g, pelo, hx + hw, hy + 1, 1, 3); adF(g, '#14141c', hx - 3, hy - 2, hw + 6, 2); adF(g, '#14141c', hx, hy - 4, hw, 2); adF(g, '#c8a040', hx - 3, hy - 1, hw + 6, 1); } } // bicornio
function adBodegon(g, x, y, w, h, k) { adFranjas(g, x, y, w, h, ['#3a2c1e', '#2a2016', '#1e160e']); const mesa = y + Math.round(h * .68);
  adF(g, '#6a4228', x, mesa, w, h - (mesa - y)); adF(g, '#8a5a34', x, mesa, w, 1); adF(g, '#e8e0d0', x + Math.round(w * .45), mesa, Math.round(w * .55), Math.round((h - mesa + y) * .7)); adF(g, '#c8c0b0', x + Math.round(w * .6), mesa + 1, 1, 3); // mesa con mantel
  const jx = x + Math.round(w * .22), jh = Math.max(5, Math.round(h * .5)); for (let r = 0; r < jh; r++) { const hb = r < 2 ? 1 : r < jh * .35 ? 2 : Math.max(2, Math.round(Math.min(w * .12, 5) * Math.sin((r / jh) * Math.PI * .9 + .3))); adF(g, '#b8a080', jx - hb, mesa - jh + r, hb * 2 + 1, 1); adF(g, 'rgba(0,0,0,.25)', jx + hb - 1, mesa - jh + r, 1, 1); } adF(g, '#e8d8b8', jx - 1, mesa - Math.round(jh * .6), 1, 2); // jarra
  const fr = Math.max(1, Math.round(h * .08)); adBola(g, x + Math.round(w * .52), mesa - fr, fr, '#b83a2a', '#e86a50'); adBola(g, x + Math.round(w * .66), mesa - fr, fr, '#c8b040', '#f0e080'); // manzana y pera
  for (let i = 0; i < 6; i++) adF(g, i % 2 ? '#5a2a5a' : '#7a3a7a', x + Math.round(w * .76) + (i % 3) * 2 - (i > 2 ? -1 : 0), mesa - 3 + (i > 2 ? 1 : 0) - (i > 4 ? 0 : 0), 2, 2); } // uvas
function adBatalla(g, x, y, w, h, k) { const hz = y + Math.round(h * .58); adFranjas(g, x, y, w, hz - y, ['#6a6058', '#9a8a70', '#c8b088']);
  adFranjas(g, x, hz, w, y + h - hz, ['#3a5060', '#283c4a', '#1a2a36']); for (let i = 0; i < w * h / 16; i++) adF(g, '#6a8090', x + Math.floor(adR(k, 10 + i) * (w - 2)), hz + 2 + Math.floor(adR(k, 50 + i) * (y + h - hz - 3)), 2, 1);
  const s = Math.max(5, Math.round(h * .38)); adBarco(g, x + Math.round(w * .28), hz, s, 1); adBarco(g, x + Math.round(w * .74), hz + 1, s, -1, 0, '#d8ccb0');
  for (let i = 0; i < 5; i++) adBola(g, x + Math.round(w * (.4 + i * .05)), hz - 2 - Math.round(adR(k, 80 + i) * h * .25), Math.max(1, Math.round(h * .07)), '#d8d0c0', '#f4f0e8'); // humo de cañón
  adF(g, '#f0a040', x + Math.round(w * .36), hz - 2, 2, 1); adF(g, '#ffe080', x + Math.round(w * .62), hz - 1, 2, 1); }
function adMapa(g, x, y, w, h, k) { adF(g, '#e4d0a0', x, y, w, h); adF(g, '#c8b080', x, y, w, 1); adF(g, '#c8b080', x, y + h - 1, w, 1);
  for (let i = 0; i < 3; i++) { const cx = x + Math.round(w * (.2 + i * .3 + adR(k, i) * .1)), cy = y + Math.round(h * (.3 + adR(k, 5 + i) * .4)), r = Math.max(2, Math.round(Math.min(w, h) * (.12 + adR(k, 9 + i) * .08))); adBola(g, cx, cy, r + 1, '#6a4a2a'); adBola(g, cx, cy, r, '#b8c080'); adF(g, '#8a9a58', cx - 1, cy, 2, 1); } // islas
  for (let i = 0; i < w - 6; i += 3) adF(g, '#a83a2a', x + 3 + i, y + Math.round(h * .5 + Math.sin(i / 5) * h * .2), 2, 1); // ruta
  const rx = x + w - 5, ry = y + 4; adF(g, '#5a3a2a', rx - 2, ry, 5, 1); adF(g, '#5a3a2a', rx, ry - 2, 1, 5); adF(g, '#a83a2a', rx, ry - 3); } // rosa de los vientos
const AD_TEMAS = { marina: adMarina, tormenta: adTormenta, paisaje: adPaisaje, retrato: adRetrato, bodegon: adBodegon, batalla: adBatalla, mapa: adMapa };
function adCuadro(g, x, y, w, h, tema, k, marco = 'madera') { const [ix, iy, iw, ih] = adMarco(g, x, y, w, h, marco); g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip(); (AD_TEMAS[tema] || adMarina)(g, ix, iy, iw, ih, k); g.restore(); adBarniz(g, ix, iy, iw, ih); }
// retrato ovalado chico (para los huecos angostos de las casas ricas)
function adOvalo(g, cx, cy, k) { const rx = 8, ry = 11;
  for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); adF(g, 'rgba(0,0,0,.3)', cx - hw + 1, cy + y + 2, hw * 2 + 2, 1); adF(g, ADO_O, cx - hw - 1, cy + y, hw * 2 + 2, 1); adF(g, y < 0 ? '#e0b848' : '#a8802a', cx - hw, cy + y, hw * 2, 1); }
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx - 2.5, ry - 2.5, 0, 0, 7); g.clip(); adRetrato(g, cx - rx + 2, cy - ry + 2, rx * 2 - 4, ry * 2 - 3, k); g.restore(); adF(g, '#fff0b0', cx - 1, cy - ry, 2, 1); }

// ---------- otras piezas ----------
// espejo alto con remate de arco y marco dorado
function adEspejo(g, x, y, w, h) { const rad = w >> 1; adF(g, 'rgba(0,0,0,.3)', x + w, y + rad + 2, 2, h - rad); adF(g, 'rgba(0,0,0,.3)', x + 2, y + h, w - 1, 2);
  const fila = (r, ins) => { const yy = r - ins; if (r < rad) { const d = rad - r; return Math.round(Math.sqrt(Math.max(0, (rad - ins) ** 2 - d * d))); } return rad - ins; };
  for (let r = 0; r < h; r++) { const a = fila(r, 0); if (a <= 0) continue; adF(g, ADO_O, x + rad - a - 1, y + r, a * 2 + 2, 1); adF(g, r < h * .5 ? '#d0a840' : '#a8802a', x + rad - a, y + r, a * 2, 1); }
  for (let r = 3; r < h - 3; r++) { const a = fila(r, 3); if (a <= 0) continue; const t = r / h, c = t < .3 ? '#cfe0ea' : t < .6 ? '#a8c0d0' : t < .85 ? '#8aa4b4' : '#6a8494'; adF(g, c, x + rad - a, y + r, a * 2, 1); }
  for (let i = 0; i < h * .45; i++) { adF(g, 'rgba(255,255,255,.55)', x + 5 + Math.round(i * .3), y + 8 + i); adF(g, 'rgba(255,255,255,.3)', x + 8 + Math.round(i * .3), y + 10 + i); } // reflejos
  adF(g, ADO_O, x + rad - 3, y - 4, 6, 4); adF(g, '#e8c050', x + rad - 2, y - 3, 4, 3); adF(g, '#fff0b0', x + rad - 1, y - 3, 2, 1); } // copete
// tapiz con escudo colgado de una barra dorada
function adTapiz(g, x, y, w, h, tela, k) { adF(g, 'rgba(0,0,0,.3)', x + 2, y + 3, w, h);
  adF(g, ADO_O, x - 4, y - 1, w + 8, 3); adF(g, '#c8a040', x - 3, y, w + 6, 1); adBola(g, x - 4, y, 1, '#e8c050'); adBola(g, x + w + 3, y, 1, '#e8c050');
  const punta = Math.round(w * .3); for (let r = 2; r < h; r++) { const cut = r > h - punta ? r - (h - punta) : 0, x0 = x + cut, ww = w - cut * 2; if (ww <= 0) break; adF(g, ADO_O, x0 - 1, y + r, ww + 2, 1); adF(g, tela, x0, y + r, ww, 1); }
  const borde = '#c8a040'; for (let r = 4; r < h - punta; r++) { adF(g, borde, x + 2, y + r); adF(g, borde, x + w - 3, y + r); } adF(g, borde, x + 2, y + 4, w - 4, 1);
  for (let r = 7; r < h - punta - 1; r += 4) for (let c = x + 5 + (r % 8 ? 2 : 0); c < x + w - 5; c += 4) adF(g, 'rgba(255,230,160,.12)', c, r + y); // trama
  for (let c = x + 6; c < x + w - 5; c += 6) adF(g, 'rgba(0,0,0,.14)', c, y + 3, 1, h - punta - 3); // pliegues
  const ex = x + (w >> 1), ey = y + Math.round(h * .38), ew = Math.max(6, Math.round(w * .44)), eh = Math.round(ew * 1.2); // escudo
  for (let r = 0; r < eh; r++) { const hb = r < eh * .55 ? ew >> 1 : Math.round((ew >> 1) * (1 - (r - eh * .55) / (eh * .45))); adF(g, ADO_O, ex - hb - 1, ey + r, hb * 2 + 2, 1); adF(g, '#e8c050', ex - hb, ey + r, hb * 2, 1); }
  adF(g, tela, ex - (ew >> 1) + 1, ey + Math.round(eh * .35), ew - 2, 2); adBola(g, ex, ey + Math.round(eh * .65), 1, tela); adF(g, '#fff0b0', ex - (ew >> 1) + 1, ey + 1, 2, 1);
  for (let c = x + 1; c < x + w - 1; c += 2) { const d = Math.abs(c + .5 - ex), yy = y + Math.min(h, Math.round(h - punta + w / 2 - d)); adF(g, borde, c, yy, 1, 3); adF(g, '#8a6420', c, yy + 3); } } // flecos siguiendo la punta
// cortinas a los dos lados de una ventana (wy = arriba del vidrio, wh = alto)
function adCortinas(g, cx, ww, wy, wh, tela, lujo) { const x0 = cx - (ww >> 1), x1 = cx + (ww >> 1), som = 'rgba(0,0,0,.28)', luz = 'rgba(255,240,220,.16)';
  if (!lujo) { adF(g, '#3a2214', x0 - 6, wy - 3, ww + 12, 2); for (const [a, dir] of [[x0 - 4, 1], [x1 - 3, -1]]) { adF(g, tela, a, wy - 1, 7, wh + 2); adF(g, som, a + (dir > 0 ? 5 : 1), wy - 1, 1, wh + 2); adF(g, luz, a + 2, wy - 1, 1, wh + 2); adF(g, ADO_O, a + (dir > 0 ? -1 : 7), wy - 1, 1, wh + 2); } return; }
  const atar = wy + Math.round(wh * .62), fin = wy + wh + 10;
  for (const lado of [-1, 1]) { const borde = lado < 0 ? x0 - 7 : x1 + 7; // el borde de afuera queda quieto; el de adentro se recoge en la abrazadera
    for (let y = wy + 2; y < fin; y++) { const t = y < atar ? (y - wy) / (atar - wy) : 1 - (y - atar) / (fin - atar) * .6, ancho = Math.round(11 - t * 6), a = lado < 0 ? borde : borde - ancho;
      adF(g, ADO_O, a - 1, y, ancho + 2, 1); adF(g, tela, a, y, ancho, 1); adF(g, som, a + (ancho >> 1), y, 1, 1); adF(g, luz, a + 1 + (lado < 0 ? 0 : 1), y, 1, 1); }
    const ax = lado < 0 ? borde : borde - 5; adF(g, ADO_O, ax - 1, atar - 1, 7, 4); adF(g, '#e8c050', ax, atar, 5, 2); adF(g, '#fff0b0', ax + 1, atar, 2, 1); }
  adF(g, ADO_O, x0 - 9, wy - 5, ww + 18, 9); adF(g, tela, x0 - 8, wy - 4, ww + 16, 7); adF(g, luz, x0 - 8, wy - 4, ww + 16, 1); // galería
  for (let c = x0 - 8; c < x1 + 8; c += 6) { adF(g, tela, c + 1, wy + 3, 4, 2); adF(g, ADO_O, c, wy + 4, 1, 1); } adF(g, '#e8c050', x0 - 8, wy + 2, ww + 16, 1); for (let c = x0 - 7; c < x1 + 8; c += 3) adF(g, '#c8a040', c, wy + 5, 1, 2); } // festón y flecos
// repisa con platos, tarros y libros
function adRepisa(g, x, y, w, k) { for (let i = 0, c = x + 3; c < x + w - 6; i++) { const t = Math.floor(adR(k, i) * 4);
    if (t === 0) { adBola(g, c + 4, y - 5, 4, '#e8e4d8', null, '#b8b0a0'); adBola(g, c + 4, y - 5, 2, '#4a6aa0'); adF(g, '#e8e4d8', c + 4, y - 5); c += 10; } // plato
    else if (t === 1) { adF(g, ADO_O, c - 1, y - 8, 7, 8); adF(g, '#a87a4a', c, y - 7, 5, 7); adF(g, '#c8985a', c, y - 7, 1, 7); adF(g, '#5a3a20', c - 1, y - 9, 7, 2); c += 8; } // tarro
    else if (t === 2) { adF(g, ADO_O, c - 1, y - 11, 5, 11); adF(g, '#2a5a3a', c, y - 9, 3, 9); adF(g, '#2a5a3a', c + 1, y - 11, 1, 2); adF(g, '#6aa080', c, y - 8, 1, 4); c += 6; } // botella
    else { for (let b = 0; b < 3; b++) adF(g, ['#6a1e24', '#24407a', '#8a6420'][b], c + b * 3, y - 8 + (b === 1 ? 1 : 0), 3, 8 - (b === 1 ? 1 : 0)); c += 11; } } // libros
  adF(g, 'rgba(0,0,0,.3)', x + 1, y + 2, w, 2); adF(g, ADO_O, x - 1, y - 1, w + 2, 4); adF(g, '#8a5a34', x, y, w, 2); adF(g, '#b07a48', x, y, w, 1);
  for (const bx of [x + 4, x + w - 7]) { adF(g, ADO_O, bx - 1, y + 2, 5, 5); adF(g, '#6a4228', bx, y + 2, 3, 3 - 0); adF(g, '#6a4228', bx, y + 5, 1, 1); } }
// aplique: en las casas ricas, de dos brazos y dorado; si no, una vela de hierro
function adAplique(g, x, y, lujo) { const met = lujo ? '#c8a040' : '#5a5a66', luz = lujo ? '#fff0b0' : '#8a8a96';
  adF(g, ADO_O, x - 3, y - 1, 7, 11); adF(g, met, x - 2, y, 5, 9); adF(g, luz, x - 2, y, 1, 9); // placa
  const velas = lujo ? [-7, 7] : [0]; for (const dx of velas) { const vx = x + dx;
    if (dx) { adF(g, ADO_O, Math.min(x, vx) - 1, y + 7, Math.abs(dx) + 3, 3); adF(g, met, Math.min(x, vx), y + 8, Math.abs(dx) + 1, 1); }
    adF(g, ADO_O, vx - 3, y + 4, 7, 3); adF(g, met, vx - 2, y + 5, 5, 1); adF(g, '#f4ecd8', vx - 1, y - 2, 3, 6); adF(g, '#d8ccb0', vx + 1, y - 2, 1, 6);
    adF(g, 'rgba(255,200,80,.25)', vx - 3, y - 9, 7, 7); adF(g, '#ffb040', vx - 1, y - 7, 3, 5); adF(g, '#fff4c0', vx, y - 6, 1, 3); } }
// ---------- casas pobres ----------
function adHumedad(g, x, y, w, h, k) { for (let i = 0; i < 7; i++) adBola(g, x + 4 + adR(k, i) * (w - 8), y + 4 + adR(k, 20 + i) * h * .45, Math.round(3 + adR(k, 40 + i) * Math.min(w, h) * .22), 'rgba(80,66,34,.09)'); // manchas redondas que se pisan
  for (let i = 0; i < 5; i++) { const cx = x + 4 + adR(k, 60 + i) * (w - 8), l = Math.round(h * (.35 + adR(k, 70 + i) * .5)); adF(g, 'rgba(70,58,30,.14)', cx, y + h * .3, 1 + (i % 2), l); adF(g, 'rgba(50,40,20,.2)', cx, y + h * .3 + l, 2, 1); } } // chorreones
function adGrieta(g, x, y, len, k) { let xx = x; for (let i = 0; i < len; i++) { adF(g, '#1a120c', xx, y + i); adF(g, 'rgba(255,240,220,.12)', xx + 1, y + i); if (adR(k, i) < .4) xx += adR(k, 100 + i) < .5 ? -1 : 1; if (i === len >> 1) for (let j = 1; j < 5; j++) adF(g, '#1a120c', xx + j, y + i + (j >> 1)); } }
function adClavo(g, x, y, cosa) { adF(g, '#2a2a30', x, y, 2, 2);
  if (cosa === 'sarten') { adF(g, '#3a3a40', x, y + 2, 2, 6); adBola(g, x + 1, y + 13, 5, '#26262c', '#4a4a54'); adBola(g, x + 1, y + 13, 3, '#1a1a20'); }
  else if (cosa === 'ajos') { adF(g, '#b8a070', x, y + 2, 1, 14); for (let i = 0; i < 5; i++) adBola(g, x + (i % 2 ? 2 : -1), y + 5 + i * 3, 1, '#f0ece0', null, '#c8c0b0'); }
  else { adF(g, '#6a6250', x - 3, y + 1, 9, 3); adF(g, '#a8a090', x - 3, y + 1, 9, 1); for (let c = 0; c < 8; c++) { const l = 7 + (c * 5 % 4); adF(g, c % 3 ? '#8a8270' : '#74705e', x - 3 + c, y + 4, 1, l); adF(g, ADO_O, x - 3 + c, y + 4 + l); } } } // trapo colgado
function adPapel(g, x, y, k) { adF(g, 'rgba(0,0,0,.25)', x + 1, y + 2, 12, 14); adF(g, '#d8cca8', x, y, 12, 14); adF(g, '#b8ac88', x + 9, y + 11, 3, 3); adF(g, '#c8302a', x + 5, y + 1, 2, 2);
  for (let i = 0; i < 4; i++) adF(g, '#5a4a3a', x + 2, y + 5 + i * 2, 4 + Math.round(adR(k, i) * 5), 1); }
