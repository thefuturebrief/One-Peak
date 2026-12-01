// Kalé construida desde plano.json con piezas LPC. Todo se mide en casillas de 32 px.
// Capas: mar animado, suelo (estático), sombras según el sol, objetos y personajes ordenados por su base, luz.
const T = 32;
// islas: cada una registra su plano, su gente, sus objetos y sus ganchos (tick, dibujar, encima, restaurar). Kalé en juego.js.
const ISLAS = {};
const ATLAS = { ter: 'assets/terreno.png', ext: 'assets/exterior.png', obj: 'assets/objetos.png', int: 'assets/interior.png', cab: 'assets/cabana.png', paja: 'assets/paja.png', pue: 'assets/puertas.png', casa: 'assets/casa.png' };
const A = {};
const R = { // recortes exactos [atlas, x, y, w, h]
  grass: [['ter', 0, 352, 32, 32], ['ter', 32, 352, 32, 32], ['ter', 64, 352, 32, 32]], flowers: ['ter', 128, 352, 32, 32],
  dirt: ['ter', 32, 96, 32, 32], sand: ['ter', 608, 288, 32, 32], water: ['ter', 896, 160, 32, 32], cobble: ['ter', 224, 448, 32, 32], rock: ['ter', 416, 96, 32, 32],
  slate: ['ext', 128, 384, 32, 32], stonewall: ['ext', 32, 96, 32, 32], planks: ['int', 64, 928, 32, 32], thatch: ['paja', 0, 128, 64, 64], cottage: ['cab', 0, 128, 96, 96],
  door: { azul: ['pue', 144, 256, 32, 48], verde: ['pue', 208, 256, 32, 48], roja: ['pue', 80, 256, 32, 48], marron: ['pue', 16, 256, 32, 48] },
  win: ['ext', 544, 192, 32, 32], winTall: ['ext', 576, 202, 32, 44], flowerbox: ['ext', 369, 101, 35, 22], step: ['ext', 192, 352, 32, 24], chimney: ['casa', 192, 0, 32, 64],
  crown: ['obj', 194, 0, 94, 80], trunk: ['obj', 17, 448, 64, 73], barrel: ['obj', 963, 24, 26, 36], woodpile: ['obj', 487, 453, 52, 55], logs: ['obj', 434, 448, 30, 32],
  sacks: ['obj', 480, 513, 64, 63], sack: ['obj', 432, 513, 32, 31], crate: ['obj', 751, 368, 34, 33], fish: ['obj', 988, 648, 28, 16], tuna: ['obj', 874, 961, 48, 29],
  boat: ['obj', 741, 898, 123, 63], boat2: ['obj', 609, 960, 127, 61], cart: ['obj', 288, 805, 64, 55], hay: ['obj', 323, 561, 57, 78], stump: ['obj', 432, 583, 32, 25],
  fence: ['obj', 108, 544, 72, 25], veg: [['obj', 865, 221, 31, 33], ['obj', 897, 169, 31, 20], ['obj', 709, 324, 25, 25]], wellRing: ['ext', 832, 465, 64, 47], windlass: ['ext', 852, 568, 101, 64],
  wallUp: ['int', 0, 224, 32, 32], wainscot: ['int', 288, 864, 32, 32], floorWood: ['int', 64, 928, 32, 32], floorStone: ['int', 0, 864, 96, 48], rug: ['int', 320, 928, 96, 96],
  fireplace: ['int', 364, 298, 72, 70], flame: ['int', 994, 675, 30, 29], kitchen: ['int', 832, 96, 128, 64], stoveTop: ['int', 832, 96, 96, 64], pots: ['int', 864, 256, 32, 27],
  table: ['int', 456, 192, 48, 80], longTable: ['int', 840, 438, 80, 42], chairFront: ['int', 515, 364, 26, 36], chairBack: ['int', 547, 373, 26, 27], plate: ['int', 997, 229, 22, 13],
  jars: ['int', 546, 416, 28, 64], plant: ['int', 896, 359, 32, 57], books: ['int', 672, 192, 32, 64], dishes: ['int', 704, 192, 32, 64], dresser: ['int', 512, 190, 64, 50],
  wardrobe: ['int', 514, 112, 60, 64], bedM: ['int', 840, 14, 48, 82], bedA: ['int', 680, 505, 48, 71], smallTable: ['int', 768, 416, 32, 30], lamp: ['int', 964, 288, 24, 31],
  stove: ['int', 832, 256, 32, 66], stool: ['int', 420, 384, 24, 32], rtable: ['int', 768, 416, 32, 30], desk: ['int', 576, 192, 64, 64],
};
// ---------- utilidades ----------
const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const put = (g, r, x, y) => g.drawImage(A[r[0]], r[1], r[2], r[3], r[4], Math.round(x), Math.round(y), r[3], r[4]);
const putAt = (g, r, cx, by) => put(g, r, cx - r[3] / 2, by - r[4]); // apoyado: centro abajo
const patterns = {};
const pat = (g, r, rot) => { const k = r.join() + (rot || ''); if (!patterns[k]) { const [c, cg] = rot ? mkCanvas(r[4], r[3]) : mkCanvas(r[3], r[4]); if (rot) { cg.translate(r[4], 0); cg.rotate(Math.PI / 2); } put(cg, r, 0, 0); patterns[k] = c; } return g.createPattern(patterns[k], 'repeat'); };
function nine(g, r, k, x, y, w, h) {
  const [a, sx, sy, sw, sh] = r, im = A[a], tile = (px, py, pw, ph, dx, dy, dw, dh) => { for (let j = 0; j < dh; j += ph) for (let i = 0; i < dw; i += pw) { const cw = Math.min(pw, dw - i), ch = Math.min(ph, dh - j); g.drawImage(im, px, py, cw, ch, dx + i, dy + j, cw, ch); } };
  tile(sx + k, sy + k, sw - 2 * k, sh - 2 * k, x + k, y + k, w - 2 * k, h - 2 * k);
  tile(sx + k, sy, sw - 2 * k, k, x + k, y, w - 2 * k, k); tile(sx + k, sy + sh - k, sw - 2 * k, k, x + k, y + h - k, w - 2 * k, k);
  tile(sx, sy + k, k, sh - 2 * k, x, y + k, k, h - 2 * k); tile(sx + sw - k, sy + k, k, sh - 2 * k, x + w - k, y + k, k, h - 2 * k);
  g.drawImage(im, sx, sy, k, k, x, y, k, k); g.drawImage(im, sx + sw - k, sy, k, k, x + w - k, y, k, k); g.drawImage(im, sx, sy + sh - k, k, k, x, y + h - k, k, k); g.drawImage(im, sx + sw - k, sy + sh - k, k, k, x + w - k, y + h - k, k, k);
}
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
function inPoly([x, y], pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
// borde natural: subdivide cada lado y lo mueve un poco, siempre igual
function wobble(pts, amp, seed) { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
  for (let k = 0; k < n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; out.push([x + (hash(x, y, seed) - .5) * amp, y + (hash(y, x, seed + 1) - .5) * amp]); } }); return out; }
function hull(pts) { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); }

// ---------- el sol ----------
// 6 h sol al este, 12 h al sur, 18 h al oeste. Devuelve el corrimiento de la sombra por cada píxel de altura.
function sun(h) { const a = Math.PI * (h - 6) / 12; if (h < 6.2 || h > 17.8) return null; const elev = Math.sin(a); return { dx: -Math.cos(a) * (1.1 - elev * .7), dy: -(.25 + elev * .25), alpha: .16 + elev * .12 }; }
function ambient(h) { // color sobre el mundo según la hora
  const k = [[0, [18, 26, 70, .58]], [5, [18, 26, 70, .58]], [6.3, [255, 150, 110, .22]], [8, [255, 210, 160, .06]], [10, [0, 0, 0, 0]], [16, [0, 0, 0, 0]], [17.6, [255, 150, 70, .16]], [19, [190, 80, 90, .3]], [20.3, [18, 26, 70, .55]], [24, [18, 26, 70, .58]]];
  for (let i = 0; i < k.length - 1; i++) if (h >= k[i][0] && h <= k[i + 1][0]) { const t = (h - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1].map((v, j) => v + (k[i + 1][1][j] - v) * t); } return [0, 0, 0, 0]; }
const isNight = h => h < 6.4 || h > 19.2;

// ---------- edificios ----------
const ROOFS = { paja: { tex: R.thatch, tint: null }, tejas: { tex: R.slate, tint: '#c4643f' }, pizarra: { tex: R.slate, tint: null }, 'pizarra-azul': { tex: R.slate, tint: '#6f8fc4' }, 'tejas-roja': { tex: R.slate, tint: '#b5503a' }, 'tejas-ocre': { tex: R.slate, tint: '#cf9a52' }, 'pizarra-verde': { tex: R.slate, tint: '#7aa08a' }, tablas: { tex: R.planks, tint: '#a07850', rot: true } };
function drawRoof(g, x, y, w, h, kind) {
  const rf = ROOFS[kind] || ROOFS.pizarra, ry = Math.round(h * .36), rx = Math.round(Math.min(h * .6, w * .3));
  const back = [[x, y], [x + w, y], [x + w - rx, y + ry], [x + rx, y + ry]], left = [[x, y], [x + rx, y + ry], [x, y + h]], right = [[x + w, y], [x + w, y + h], [x + w - rx, y + ry]], front = [[x + rx, y + ry], [x + w - rx, y + ry], [x + w, y + h], [x, y + h]];
  g.save(); g.fillStyle = pat(g, rf.tex, rf.rot); g.fillRect(x, y, w, h);
  if (rf.tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = rf.tint; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over'; }
  if (kind === 'paja') for (let i = 0; i < w * h / 26; i++) { const px = x + hash(i, w, 3) * w, py = y + hash(i, h, 4) * h; g.fillStyle = hash(i, 9, 5) < .5 ? 'rgba(120,80,20,.35)' : 'rgba(255,240,180,.35)'; g.fillRect(Math.round(px), Math.round(py), 1, 3 + Math.round(hash(i, 2, 6) * 4)); }
  for (const [pts, c] of [[back, 'rgba(255,255,255,.16)'], [left, 'rgba(255,240,200,.07)'], [right, 'rgba(0,0,0,.26)'], [front, 'rgba(0,0,0,.04)']]) { poly(g, pts); g.fillStyle = c; g.fill(); }
  g.strokeStyle = 'rgba(30,18,10,.45)'; g.lineWidth = 1; for (const [a, b] of [[back[0], back[3]], [back[1], back[2]], [front[0], front[3]], [front[1], front[2]]]) { g.beginPath(); g.moveTo(a[0] + .5, a[1] + .5); g.lineTo(b[0] + .5, b[1] + .5); g.stroke(); }
  g.strokeStyle = 'rgba(255,250,220,.45)'; g.beginPath(); g.moveTo(x + rx, y + ry - .5); g.lineTo(x + w - rx, y + ry - .5); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + h - 5, w, 5); g.fillStyle = '#2a1a12'; g.fillRect(x, y + h - 1, w, 1); g.strokeStyle = '#2a1a12'; g.strokeRect(x + .5, y + .5, w - 1, h - 1); g.restore();
  return { ridgeY: y + ry };
}
const ESTUCO = { blanco: ['#ece4d4', '#d8cfbd'], ocre: ['#e2c08a', '#cba56c'], rosa: ['#e8c0b0', '#d4a594'], celeste: ['#c8dae0', '#adc4cc'], verde: ['#c8d8b8', '#aec29c'] };
function drawFacade(g, x, y, w, h, kind, color, hueco) { // hueco: {puerta: x, ventanas: [x]} para no pintar arcos ni columnas encima
  if (kind === 'estuco' || kind === 'ladrillo') { const E = ESTUCO[color] || ESTUCO.blanco;
    if (kind === 'estuco') { g.fillStyle = E[0]; g.fillRect(x, y, w, h); for (let i = 0; i < w * h / 40; i++) { g.fillStyle = hash(i, w, 71) < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.12)'; g.fillRect(x + hash(i, 1, 72) * w, y + hash(i, 2, 72) * h, 2 + hash(i, 3, 72) * 3, 1); }
      for (const px of [x, x + w - 10]) for (let py = y + 4; py < y + h - 8; py += 14) { g.fillStyle = (py / 14 | 0) % 2 ? '#c4bcae' : '#b2aa9a'; g.fillRect(px + ((py / 14 | 0) % 2 ? 0 : 0), py, 10, 13); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(px, py + 13, 10, 1); }
      g.fillStyle = E[1]; g.fillRect(x, y + h - 22, w, 16); }
    else { g.fillStyle = '#9a4a34'; g.fillRect(x, y, w, h); for (let r = 0, py = y; py < y + h; r++, py += 6) for (let px = x - (r % 2) * 7; px < x + w; px += 14) { g.fillStyle = hash(px, py, 73) < .2 ? '#b05a40' : hash(px, py, 74) < .15 ? '#7e3a28' : '#9a4a34'; g.fillRect(px + 1, py + 1, 12, 4); } g.fillStyle = 'rgba(60,30,20,.35)'; for (let py = y; py < y + h; py += 6) g.fillRect(x, py, w, 1); }
  }
  else if (kind === 'entramado') nine(g, R.cottage, 32, x, y, w, h);
  else if (kind === 'chapas') { // chapas oxidadas y tablas recuperadas, remendadas a la buena de Dios
    for (let px = x, i = 0; px < x + w; i++) { const pw = 10 + Math.floor(hash(i, w, 81) * 18), tipo = hash(i, 2, 81); g.fillStyle = tipo < .35 ? '#8a5a3a' : tipo < .6 ? '#6a6e70' : tipo < .8 ? '#5a7a6a' : '#9a7a4a'; g.fillRect(px, y, pw, h);
      if (tipo < .6) for (let k = px + 2; k < px + pw; k += 4) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(k, y, 1, h); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(k + 1, y, 1, h); }
      else for (let k = y + 6; k < y + h; k += 8) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(px, k, pw, 1); }
      for (let k = 0; k < pw * h / 60; k++) { g.fillStyle = hash(k, i, 82) < .5 ? 'rgba(150,70,30,.35)' : 'rgba(40,30,20,.25)'; g.fillRect(px + hash(k, 3, 83) * pw, y + hash(k, 4, 83) * h, 2 + hash(k, 5, 83) * 3, 1 + hash(k, 6, 83) * 2); }
      g.fillStyle = 'rgba(20,14,10,.6)'; g.fillRect(px, y, 1, h); px += pw; }
    for (let i = 0; i < w / 30; i++) { const px = x + hash(i, 7, 84) * (w - 14), py = y + hash(i, 8, 84) * (h - 14); g.fillStyle = ['#b8443a', '#3a6ab0', '#d8b040', '#4a8a5a'][i % 4]; g.fillRect(px, py, 12, 10); g.strokeStyle = 'rgba(20,14,10,.7)'; g.strokeRect(px + .5, py + .5, 11, 9); g.fillStyle = '#2a2a2a'; g.fillRect(px + 1, py + 1, 1, 1); g.fillRect(px + 10, py + 8, 1, 1); } }
  else if (kind === 'arcos' || kind === 'columnas') { g.fillStyle = pat(g, R.stonewall); g.fillRect(x, y, w, h); g.fillStyle = 'rgba(240,230,210,.25)'; g.fillRect(x, y, w, h);
    if (kind === 'arcos' && w > 60) { // los arcos se reparten desde la puerta, que es uno de ellos (abierto, sin puerta pegada)
      const aw = 52, c0 = hueco && hueco.puerta != null ? hueco.puerta : x + w / 2, cs = []; for (let j = -20; j <= 20; j++) { const c = c0 + j * aw; if (c - aw / 2 >= x - 1 && c + aw / 2 <= x + w + 1) cs.push(c); }
      for (const c of cs) { const ax = c - aw / 2 + 6, ab = y + h - 6, at = y + h * .3, ww = aw - 12, entrada = hueco && hueco.puerta != null && Math.abs(c - c0) < 1; g.fillStyle = '#1e1610';
      if (entrada) { g.beginPath(); g.moveTo(ax, ab); g.lineTo(ax, at + ww / 2); g.arc(ax + ww / 2, at + ww / 2, ww / 2, Math.PI, 0); g.lineTo(ax + ww, ab); g.fill(); const lg = g.createLinearGradient(0, at, 0, ab); lg.addColorStop(0, 'rgba(255,190,110,0)'); lg.addColorStop(1, 'rgba(255,190,110,.32)'); g.fillStyle = lg; g.fillRect(ax + 3, at + ww / 2, ww - 6, ab - at - ww / 2);
        g.fillStyle = '#8a8478'; g.fillRect(ax - 2, ab - 2, ww + 4, 3); g.strokeStyle = '#e8dcc4'; g.lineWidth = 3; g.beginPath(); g.arc(ax + ww / 2, at + ww / 2, ww / 2 + 1, Math.PI, 0); g.stroke(); g.fillStyle = '#e8dcc4'; g.fillRect(ax + ww / 2 - 3, at - 3, 6, 6); g.lineWidth = 1; continue; }
      const i = Math.round((c - c0) / aw) + 30; g.beginPath(); g.moveTo(ax, ab); g.lineTo(ax, at + ww / 2); g.arc(ax + ww / 2, at + ww / 2, ww / 2, Math.PI, 0); g.lineTo(ax + ww, ab); g.fill();
      g.fillStyle = 'rgba(255,200,120,.12)'; g.fillRect(ax, ab - 14, ww, 14); for (let k = 0; k < 3; k++) { g.fillStyle = ['#c8402e', '#e8c060', '#6a9a4a'][(i + k) % 3]; g.beginPath(); g.arc(ax + 8 + k * (ww - 16) / 2, ab - 6, 4, 0, 7); g.fill(); } g.strokeStyle = '#e8dcc4'; g.lineWidth = 2; g.beginPath(); g.arc(ax + ww / 2, at + ww / 2, ww / 2 + 1, Math.PI, 0); g.stroke(); g.lineWidth = 1; } }
    else { const n = Math.max(3, Math.round(w / 36)); for (let i = 0; i <= n; i++) { const cx = x + 8 + i * (w - 16) / n; if (hueco && (Math.abs(cx - hueco.puerta) < 26 || (hueco.ventanas || []).some(v => Math.abs(cx - v) < 20))) continue; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx - 4, y + 10, 10, h - 16); g.fillStyle = '#ece6d8'; g.fillRect(cx - 5, y + 10, 9, h - 16); g.fillStyle = '#ffffff'; g.fillRect(cx - 4, y + 10, 2, h - 16); g.fillStyle = '#c8c0ae'; g.fillRect(cx - 7, y + 8, 13, 4); g.fillRect(cx - 7, y + h - 10, 13, 4); } } }
  else { g.fillStyle = kind === 'piedra' ? pat(g, R.stonewall) : pat(g, R.planks, true); g.fillRect(x, y, w, h);
    if (kind === 'madera') { g.fillStyle = 'rgba(70,40,20,.25)'; g.fillRect(x, y, w, h); for (let px = x; px <= x + w - 6; px += 3 * T) { g.fillStyle = '#4a2c18'; g.fillRect(px, y, 6, h); g.fillStyle = '#7a5030'; g.fillRect(px + 1, y, 2, h); } g.fillStyle = '#4a2c18'; g.fillRect(x + w - 6, y, 6, h); }
    else { for (let py = y; py < y + h; py += 16) for (const px of [x, x + w - 12]) { g.fillStyle = (py / 16) % 2 ? '#c9c4bc' : '#b3ada5'; g.fillRect(px, py, 12, 15); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py + 15, 12, 1); } } }
  const gr = g.createLinearGradient(0, y, 0, y + 12); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, w, 12);
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x + w - 5, y, 5, h);
  g.fillStyle = '#8a8478'; g.fillRect(x, y + h - 6, w, 6); g.fillStyle = '#6a6458'; g.fillRect(x, y + h - 1, w, 1); g.fillStyle = '#b0aa9e'; g.fillRect(x, y + h - 6, w, 1);
  g.strokeStyle = '#2a1a12'; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
}
function drawSign(g, cx, y, icon) {
  g.fillStyle = '#3a2418'; g.fillRect(cx - 1, y - 6, 2, 6); g.fillRect(cx - 12, y - 7, 24, 2);
  g.fillStyle = '#2a1a12'; g.fillRect(cx - 15, y, 30, 18); g.fillStyle = '#8a5a34'; g.fillRect(cx - 14, y + 1, 28, 16); g.fillStyle = '#a8744a'; g.fillRect(cx - 14, y + 1, 28, 2);
  g.fillStyle = '#f2d27a';
  if (icon === 'jarra') { g.fillRect(cx - 5, y + 5, 8, 9); g.fillStyle = '#fff6dc'; g.fillRect(cx - 5, y + 4, 8, 3); g.fillStyle = '#f2d27a'; g.fillRect(cx + 3, y + 7, 3, 1); g.fillRect(cx + 5, y + 7, 1, 5); g.fillRect(cx + 3, y + 11, 3, 1); }
  else if (icon === 'concha') { g.beginPath(); g.moveTo(cx, y + 15); g.lineTo(cx - 8, y + 6); g.quadraticCurveTo(cx, y + 1, cx + 8, y + 6); g.closePath(); g.fill(); g.fillStyle = '#c8962e'; for (const dx of [-4, 0, 4]) g.fillRect(cx + dx * .8, y + 6, 1, 8); }
  else if (icon === 'ancla') { g.fillRect(cx - 1, y + 3, 2, 11); g.fillRect(cx - 4, y + 5, 8, 2); g.fillRect(cx - 6, y + 12, 12, 2); g.fillRect(cx - 6, y + 10, 2, 2); g.fillRect(cx + 4, y + 10, 2, 2); }
  else if (icon === 'espadas') { for (const s of [-1, 1]) { g.save(); g.translate(cx, y + 9); g.rotate(s * .7); g.fillRect(-1, -8, 2, 13); g.fillStyle = '#c88a3a'; g.fillRect(-3, 3, 6, 1); g.fillStyle = '#f2d27a'; g.restore(); } }
  else if (icon === 'aguja') { g.fillRect(cx - 1, y + 3, 2, 12); g.fillStyle = '#c88a3a'; g.beginPath(); g.arc(cx, y + 4, 2, 0, 7); g.fill(); g.strokeStyle = '#fff2c0'; g.beginPath(); g.moveTo(cx, y + 4); g.quadraticCurveTo(cx + 8, y + 6, cx + 4, y + 14); g.stroke(); }
  else if (icon === 'vela') { g.beginPath(); g.moveTo(cx - 1, y + 3); g.lineTo(cx - 1, y + 15); g.lineTo(cx - 9, y + 13); g.closePath(); g.fill(); g.beginPath(); g.moveTo(cx + 1, y + 5); g.lineTo(cx + 9, y + 13); g.lineTo(cx + 1, y + 13); g.closePath(); g.fill(); }
  else if (icon === 'mapa') { g.fillRect(cx - 9, y + 4, 18, 11); g.fillStyle = '#8a5a34'; g.beginPath(); g.moveTo(cx - 6, y + 12); g.lineTo(cx - 2, y + 7); g.lineTo(cx + 3, y + 11); g.lineTo(cx + 7, y + 6); g.stroke(); g.fillStyle = '#c8402e'; g.fillRect(cx + 5, y + 6, 2, 2); }
  else if (icon === 'martillo') { g.fillRect(cx - 7, y + 4, 12, 5); g.fillRect(cx - 1, y + 9, 2, 7); }
  else if (icon === 'frasco') { g.fillRect(cx - 2, y + 3, 4, 3); g.beginPath(); g.arc(cx, y + 11, 5, 0, 7); g.fill(); g.fillStyle = '#6ac88a'; g.beginPath(); g.arc(cx, y + 12, 3, 0, 7); g.fill(); }
  else if (icon === 'monedas') { for (const [dx, dy] of [[-4, 10], [3, 10], [0, 5]]) { g.beginPath(); g.arc(cx + dx, y + dy, 4, 0, 7); g.fill(); g.fillStyle = '#c88a3a'; g.fillRect(cx + dx - 1, y + dy - 1, 2, 2); g.fillStyle = '#f2d27a'; } }
  else if (icon === 'barco') { g.fillRect(cx - 8, y + 11, 16, 3); g.fillRect(cx - 1, y + 3, 2, 8); g.beginPath(); g.moveTo(cx + 1, y + 4); g.lineTo(cx + 7, y + 10); g.lineTo(cx + 1, y + 10); g.fill(); }
  else { g.fillRect(cx - 8, y + 7, 16, 6); g.fillStyle = '#c88a3a'; g.fillRect(cx - 8, y + 11, 16, 2); g.fillStyle = '#fff2c0'; g.fillRect(cx - 5, y + 8, 2, 2); g.fillRect(cx + 1, y + 8, 2, 2); }
}
const DOORCOLOR = { cantina: 'marron', posada: 'azul', pertrechos: 'roja', cuartel: 'marron', casa_no: 'verde', casa_ne: 'azul', casa_s1: 'roja', casa_s2: 'verde', casa_s3: 'marron', casa: 'azul', taberna: 'marron', brin: 'verde', tienda: 'roja', medico: 'verde', faro: 'roja', panaderia: 'azul', marina: 'marron', pura: 'verde', rosa: 'roja' };
const SIGN = { taberna: 'jarra', tienda: 'ancla', panaderia: 'pan', cantina: 'jarra', pertrechos: 'ancla', posada: 'concha' };
function buildBuilding(b) {
  const e = b.ext, wx = e.x * T, wy = e.y * T, w = e.w * T, base = (e.y + e.d) * T, over = T / 2, P = e.pisos || 1, EX = (P - 1) * 2 * T;
  if (e.redondo) return buildLighthouse(b);
  const FH = 3 * T + EX, roofH = (e.d - 3) * T + over + 10, top = wy - over - EX, extra = e.pilotes ? 18 : 0;
  const [c, g] = mkCanvas(w + 2 * over, base - top + extra), ox = over;
  if (e.pilotes) for (let px = 4; px < w; px += 30) { g.fillStyle = '#3a2418'; g.fillRect(ox + px, base - top - 4, 6, extra + 4); g.fillStyle = '#6a4228'; g.fillRect(ox + px + 1, base - top - 4, 2, extra + 4); }
  const fy = roofH - 10, gy = fy + EX; // gy: arriba de la planta baja
  drawFacade(g, ox, fy, w, FH, e.fachada, e.color, { puerta: ox + e.puerta * T, ventanas: (e.ventanas || []).map(v => ox + v * T) });
  // paredes laterales bajo el alero: la misma fachada, en sombra y fugando hacia atrás, para que la casa tenga volumen
  const sw = Math.round(over * .8);
  for (const s of [-1, 1]) { const x0 = s < 0 ? ox : ox + w, pts = [[x0, fy], [x0, fy + FH], [x0 + s * sw, fy + FH - sw * .6], [x0 + s * sw, fy]];
    g.save(); poly(g, pts); g.clip(); drawFacade(g, s < 0 ? x0 - sw : x0, fy, sw, FH, e.fachada, e.color); g.fillStyle = s < 0 ? 'rgba(20,14,30,.38)' : 'rgba(20,14,30,.5)'; g.fillRect(x0 - sw, fy, 2 * sw, FH); g.restore();
    g.fillStyle = 'rgba(20,14,30,.55)'; g.fillRect(s < 0 ? x0 - 1 : x0, fy, 1, FH); }
  // sombra del alero sobre la fachada
  const ga = g.createLinearGradient(0, fy, 0, fy + 16); ga.addColorStop(0, 'rgba(20,14,30,.35)'); ga.addColorStop(1, 'rgba(20,14,30,0)'); g.fillStyle = ga; g.fillRect(ox, fy, w, 16);
  // cornisas entre plantas
  for (let k = 1; k < P; k++) { const yy = fy + k * 2 * T - 2; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(ox, yy + 4, w, 3); g.fillStyle = e.fachada === 'madera' ? '#5a3a22' : '#b8b0a2'; g.fillRect(ox, yy, w, 5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(ox, yy, w, 1); }
  const { ridgeY } = drawRoof(g, 0, 0, w + 2 * over, roofH, e.techo);
  if (e.chimenea != null) put(g, R.chimney, ox + e.chimenea * T - 16, ridgeY - 50);
  const wins = [], flores = e.flores !== false && e.fachada !== 'piedra';
  for (const wv of e.ventanas) { const cx = ox + wv * T; put(g, R.win, cx - 16, gy + 26); if (flores || b.id === 'pura') put(g, R.flowerbox, cx - 17, gy + 54); wins.push([wx + wv * T - 13, top + gy + 29, 26, 24]); }
  for (let k = 1; k < P; k++) for (const wv of (e.ventanasAlto || e.ventanas)) { const cx = ox + wv * T, wyR = gy - k * 2 * T + 22; put(g, R.win, cx - 16, wyR); wins.push([wx + wv * T - 13, top + wyR + 3, 26, 24]);
    if ((e.balcon || []).includes(wv)) { g.fillStyle = '#2a2a33'; g.fillRect(cx - 22, wyR + 30, 44, 3); for (let bx = cx - 21; bx <= cx + 21; bx += 5) g.fillRect(bx, wyR + 18, 1, 13); g.fillRect(cx - 22, wyR + 17, 44, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx - 22, wyR + 33, 44, 3); if (flores) put(g, R.flowerbox, cx - 17, wyR + 14); }
    else if (flores && hash(wv * 7, k, b.id.length) < .5) put(g, R.flowerbox, cx - 17, wyR + 28); }
  const dc = ox + e.puerta * T; if (e.fachada !== 'arcos' || w <= 60) put(g, R.door[e.puertaColor || DOORCOLOR[b.id] || 'marron'], dc - 16, fy + FH - 6 - 48 + 4);
  if (e.toldo) { const tx = dc - 34, tw = 68, ty = gy + 14, col = { rojo: '#c8402e', verde: '#3f7a4a', azul: '#2f6fb7', ocre: '#c8962e' }[e.toldo] || e.toldo;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(tx, ty + 18, tw, 6); for (let k = 0; k < tw; k += 8) { g.fillStyle = (k / 8) % 2 ? '#f4ecd8' : col; g.beginPath(); g.moveTo(tx + k, ty); g.lineTo(tx + k + 8, ty); g.lineTo(tx + k + 8, ty + 16); g.quadraticCurveTo(tx + k + 4, ty + 21, tx + k, ty + 16); g.closePath(); g.fill(); }
    g.fillStyle = '#2a1a12'; g.fillRect(tx, ty - 2, tw, 2); }
  if (e.letrero || SIGN[b.id]) drawSign(g, dc + 34, gy + 18, e.letrero || SIGN[b.id]);
  if (e.emblema === 'corona') { const ex = ox + w / 2, ey = fy + 16; // escudo real de Goa: estandarte azul con corona de oro
    g.fillStyle = '#1e1a20'; g.beginPath(); g.moveTo(ex - 19, ey - 2); g.lineTo(ex + 19, ey - 2); g.lineTo(ex + 19, ey + 30); g.lineTo(ex, ey + 40); g.lineTo(ex - 19, ey + 30); g.closePath(); g.fill();
    g.fillStyle = '#2f4f9a'; g.beginPath(); g.moveTo(ex - 17, ey); g.lineTo(ex + 17, ey); g.lineTo(ex + 17, ey + 29); g.lineTo(ex, ey + 37); g.lineTo(ex - 17, ey + 29); g.closePath(); g.fill();
    g.fillStyle = '#e0b850'; g.fillRect(ex - 10, ey + 16, 20, 6); for (const px of [-10, -4, 2, 8]) g.fillRect(ex + px, ey + 9, 3, 8); g.fillStyle = '#c8402e'; g.fillRect(ex - 1, ey + 18, 3, 2); g.fillStyle = '#f4f0e0'; g.fillRect(ex - 17, ey, 34, 2); }
  else if (e.emblema) { const ex = ox + w / 2, ey = fy + 22; g.fillStyle = '#f4f6fa'; g.fillRect(ex - 54, ey - 4, 108, 34); g.strokeStyle = '#2f4f9a'; g.lineWidth = 2; g.strokeRect(ex - 53, ey - 3, 106, 32); g.fillStyle = '#2f4f9a'; g.beginPath(); g.moveTo(ex - 20, ey + 8); g.quadraticCurveTo(ex - 8, ey - 2, ex, ey + 8); g.quadraticCurveTo(ex + 8, ey - 2, ex + 20, ey + 8); g.quadraticCurveTo(ex + 8, ey + 3, ex, ey + 12); g.quadraticCurveTo(ex - 8, ey + 3, ex - 20, ey + 8); g.fill(); g.font = '900 12px Georgia, serif'; g.textAlign = 'center'; g.fillText('MARINE', ex, ey + 26); }
  if (e.bandera) { const px = ox + w - 20; g.fillStyle = '#3a3a44'; g.fillRect(px, -2, 3, ridgeY + 20); g.fillStyle = '#2f6fb7'; g.fillRect(px + 3, 0, 26, 16); g.fillStyle = '#fff'; g.fillRect(px + 10, 6, 12, 2); g.fillRect(px + 14, 4, 2, 6); }
  return { id: b.id, b, canvas: c, x: wx - over, y: top, base, foot: [wx, wy + T, w, (e.d - 1) * T], door: [wx + e.puerta * T, base], wins, h: e.d * T + FH, ridge: top + ridgeY, chim: e.chimenea != null ? [wx + e.chimenea * T, top + ridgeY - 46] : null };
}
function buildLighthouse(b) {
  const e = b.ext, wx = e.x * T, w = e.w * T, base = (e.y + e.d) * T, H = 6.4 * T, PADX = 16, [c, g] = mkCanvas(w + 2 * PADX, H + 56), ox = PADX, by = H + 56, cx = ox + w / 2, O = '#1e1a20';
  const yTop = 92, yBot = by - 18, rTop = w * .30, rBot = w * .42, rx = y => rTop + (rBot - rTop) * (y - yTop) / (yBot - yTop);
  // zócalo de piedra
  g.fillStyle = O; g.fillRect(cx - rBot - 7, yBot - 3, 2 * rBot + 14, 21); g.fillStyle = pat(g, R.stonewall); g.fillRect(cx - rBot - 6, yBot - 2, 2 * rBot + 12, 19); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx - rBot - 6, yBot + 12, 2 * rBot + 12, 5); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(cx - rBot - 6, yBot - 2, 2 * rBot + 12, 2);
  // torre: blanco con dos franjas rojas, sombreada como un cilindro
  for (let y = yTop; y < yBot; y++) { const r = rx(y), band = ((y - yTop) / (yBot - yTop) * 5 | 0) % 2 === 1, gr = g.createLinearGradient(cx - r, 0, cx + r, 0);
    const col = band ? ['#e88a72', '#c8402e', '#7a2018'] : ['#ffffff', '#e8e4dc', '#9a968e'];
    gr.addColorStop(0, col[1]); gr.addColorStop(.28, col[0]); gr.addColorStop(.6, col[1]); gr.addColorStop(1, col[2]); g.fillStyle = gr; g.fillRect(cx - r, y, 2 * r, 1); g.fillStyle = O; g.fillRect(cx - r - 1, y, 1, 1); g.fillRect(cx + r, y, 1, 1); }
  for (let k = 1; k < 5; k++) { const y = yTop + (yBot - yTop) * k / 5; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx - rx(y), y | 0, 2 * rx(y), 1); }
  // ventanucos
  for (const y of [yTop + 40, yTop + 100]) { g.fillStyle = O; g.fillRect(cx - 5, y - 1, 10, 16); g.fillStyle = '#2a3a4a'; g.fillRect(cx - 4, y, 8, 14); g.fillStyle = '#6a8aa8'; g.fillRect(cx - 4, y, 3, 5); g.fillStyle = '#c8c0b0'; g.fillRect(cx - 5, y + 14, 10, 2); }
  // balcón con baranda
  g.fillStyle = O; g.fillRect(cx - rTop - 14, yTop - 9, 2 * rTop + 28, 11); g.fillStyle = '#3a3a46'; g.fillRect(cx - rTop - 13, yTop - 8, 2 * rTop + 26, 9); g.fillStyle = '#5a5a68'; g.fillRect(cx - rTop - 13, yTop - 8, 2 * rTop + 26, 2);
  g.fillStyle = '#2a2a33'; for (let k = 0; k < 7; k++) { const t = k / 6; g.fillRect(cx - rTop - 8 + t * (2 * rTop + 16), yTop - 9, 3, 6); } // ménsulas
  g.fillStyle = O; g.fillRect(cx - rTop - 13, yTop - 26, 2 * rTop + 26, 2); for (let px = cx - rTop - 13; px <= cx + rTop + 12; px += 6) g.fillRect(px, yTop - 26, 2, 18);
  // linterna: cristales encendidos y montantes
  const lw = rTop * 1.5; g.fillStyle = O; g.fillRect(cx - lw - 1, yTop - 52, 2 * lw + 2, 45); g.fillStyle = '#2a2a33'; g.fillRect(cx - lw, yTop - 51, 2 * lw, 43);
  const gl = g.createLinearGradient(0, yTop - 48, 0, yTop - 12); gl.addColorStop(0, '#fff6c8'); gl.addColorStop(1, '#f2c65a'); g.fillStyle = gl; g.fillRect(cx - lw + 3, yTop - 48, 2 * lw - 6, 36);
  g.fillStyle = '#2a2a33'; for (let k = 1; k < 4; k++) g.fillRect(cx - lw + 3 + k * (2 * lw - 6) / 4 - 1, yTop - 48, 2, 36); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(cx - lw + 6, yTop - 46, 3, 14);
  g.fillStyle = '#c8962e'; g.beginPath(); g.arc(cx, yTop - 26, 6, 0, 7); g.fill();
  // cúpula roja con veleta
  g.fillStyle = O; g.beginPath(); g.moveTo(cx - lw - 5, yTop - 51); g.quadraticCurveTo(cx, yTop - 92, cx + lw + 5, yTop - 51); g.fill(); g.fillStyle = '#b8402e'; g.beginPath(); g.moveTo(cx - lw - 3, yTop - 52); g.quadraticCurveTo(cx, yTop - 89, cx + lw + 3, yTop - 52); g.fill();
  g.fillStyle = '#e8705a'; g.beginPath(); g.moveTo(cx - lw + 2, yTop - 54); g.quadraticCurveTo(cx - lw / 2, yTop - 76, cx - 2, yTop - 72); g.lineTo(cx - 4, yTop - 66); g.quadraticCurveTo(cx - lw / 2, yTop - 68, cx - lw + 2, yTop - 54); g.fill();
  g.fillStyle = O; g.fillRect(cx - 1, yTop - 100, 2, 16); g.beginPath(); g.arc(cx, yTop - 84, 3.5, 0, 7); g.fill(); g.fillStyle = '#c8962e'; g.beginPath(); g.arc(cx, yTop - 84, 2.5, 0, 7); g.fill(); g.fillStyle = O; g.beginPath(); g.moveTo(cx, yTop - 98); g.lineTo(cx + 10, yTop - 96); g.lineTo(cx, yTop - 94); g.fill();
  // puerta con peldaño
  const dx = ox + e.puerta * T; put(g, R.door.roja, dx - 16, yBot - 46); g.fillStyle = O; g.fillRect(dx - 18, yBot - 48, 36, 2); put(g, R.step, dx - 16, by - 10);
  return { id: b.id, b, canvas: c, x: wx - ox, y: base - by, base, foot: [wx + 8, (e.y + 1) * T, w - 16, (e.d - 1) * T], door: [wx + e.puerta * T, base], wins: [], lantern: [wx + w / 2, base - by + yTop - 30], h: H };
}

// distancia de un punto a una polilínea
const distPts = (pts, x, y) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); } return m; };
// ---------- isla ----------
const WORLD = { ready: false, sprites: [], blocks: [], doors: [], trees: [], lamps: [], foam: [] };
// cada isla puede sumar suelos y objetos propios (goa-mundo.js)
const SUELO_EXTRA = [], OBJ_EXTRA = {};
function buildIsland(P) {
  Object.assign(WORLD, { ready: false, sprites: [], blocks: [], doors: [], trees: [], lamps: [], foam: [], barcoNegro: null });
  const M = P.mapa, S = p => p.map(([x, y]) => [x * T, y * T]);
  const land = wobble(S(M.costa), 10, 7), beach = wobble(S(M.playa), 8, 8), cliff = wobble(S(M.acantilado), 8, 9);
  WORLD.land = land; WORLD.w = M.w * T; WORLD.h = M.h * T; WORLD.margenN = M.margenN || 0; const xs = M.costa.map(p => p[0]), ys = M.costa.map(p => p[1]); WORLD.bbox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const [c, g] = mkCanvas(WORLD.w, WORLD.h);
  // muelles y su sombra sobre el agua (el mar se dibuja aparte, animado)
  for (const [x, y, w, h] of M.muelle) { g.fillStyle = 'rgba(0,20,40,.3)'; g.fillRect(x * T + 6, y * T + 8, w * T, h * T); }
  g.save(); poly(g, land); g.clip();
  for (let ty = 0; ty < M.h; ty++) for (let tx = 0; tx < M.w; tx++) { const v = hash(tx, ty, 1); put(g, R.grass[v < .55 ? 0 : v < .85 ? 1 : 2], tx * T, ty * T); }
  for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 3, 11) * M.w), y = Math.floor(hash(i, 4, 11) * M.h); if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => inPoly([(x + a * 1.6 - .3) * T, (y + b * 1.6 - .3) * T], land)) && !inPoly([x * T, y * T], beach)) put(g, R.flowers, x * T, y * T); }
  for (let i = 0; i < 5200; i++) { const x = hash(i, 7, 21) * WORLD.w, y = hash(i, 8, 21) * WORLD.h, k = hash(i, 9, 21);
    if (k < .55) { g.fillStyle = k < .3 ? 'rgba(30,70,25,.55)' : 'rgba(150,200,90,.55)'; g.fillRect(x, y, 1, 3); g.fillRect(x + 2, y + 1, 1, 2); g.fillRect(x - 2, y + 1, 1, 2); }
    else if (k < .7) { g.fillStyle = 'rgba(60,110,40,.5)'; for (const [dx, dy] of [[0, 0], [2, 0], [1, -2], [1, 1]]) g.fillRect(x + dx, y + dy, 2, 2); }
    else if (k < .8) { g.fillStyle = ['#fff6dc', '#ffd85a', '#e86a8a', '#9ac8ff', '#d8a0ff'][i % 5]; g.fillRect(x, y, 2, 2); g.fillStyle = 'rgba(40,80,30,.6)'; g.fillRect(x + .5, y + 2, 1, 2); }
    else if (k < .86) { g.fillStyle = 'rgba(40,40,40,.25)'; g.fillRect(x, y + 2, 4, 1); g.fillStyle = '#9a968a'; g.fillRect(x, y, 4, 2); g.fillStyle = '#c8c4b8'; g.fillRect(x, y, 2, 1); }
    else if (k < .9) { g.fillStyle = 'rgba(120,150,60,.35)'; g.beginPath(); g.ellipse(x, y, 6 + k * 6, 3 + k * 2, 0, 0, 7); g.fill(); } }
  g.strokeStyle = pat(g, R.sand); g.lineWidth = 2.2 * T; poly(g, land); g.stroke();
  g.fillStyle = pat(g, R.sand); poly(g, beach); g.fill();
  g.fillStyle = pat(g, R.rock); poly(g, cliff); g.fill(); g.strokeStyle = 'rgba(30,25,20,.5)'; g.lineWidth = 2; g.stroke();
  // caminos: primero todos los bordes y después todos los rellenos, así los cruces son un solo camino
  const tierra = M.caminos.filter(c => !c.madera).map(c => S(c.p)), tablas = M.caminos.filter(c => c.madera).map(c => S(c.p));
  const trazo = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgba(80,55,30,.22)'; g.lineWidth = 2 * T + 6; tierra.forEach(trazo);
  g.strokeStyle = pat(g, R.dirt); g.lineWidth = 2 * T; tierra.forEach(trazo); g.strokeStyle = pat(g, R.cobble); g.lineWidth = 2 * T - 4; M.caminos.filter(c => c.piedra).map(c => S(c.p)).forEach(trazo);
  for (const pts of tierra) for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    for (let d = 0; d < L; d += 7) for (const s of [-1, 1]) { const k = hash(a[0] + d, a[1] + s, 12); if (k < .6) continue; const off = T - 3 + k * 4, px = a[0] + (b[0] - a[0]) * d / L + nx * s * off, py = a[1] + (b[1] - a[1]) * d / L + ny * s * off;
      if (tierra.some(q => q !== pts && distPts(q, px, py) < T - 2)) continue; g.fillStyle = pat(g, R.dirt); g.beginPath(); g.arc(px, py, 2 + k * 3, 0, 7); g.fill(); } }
  // piedrecitas y huellas sobre la tierra
  for (const pts of tierra) for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d < L; d += 11) { const k = hash(a[0] + d, a[1], 13); if (k < .55) continue; const px = a[0] + (b[0] - a[0]) * d / L + (hash(d, a[1], 14) - .5) * T * 1.4, py = a[1] + (b[1] - a[1]) * d / L + (hash(a[0], d, 15) - .5) * T * 1.4;
      g.fillStyle = k > .85 ? 'rgba(60,40,25,.35)' : 'rgba(255,240,210,.35)'; g.fillRect(Math.round(px), Math.round(py), k > .8 ? 2 : 1, 1); } }
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = '#2a1a12'; g.lineWidth = 1.5 * T + 4; tablas.forEach(trazo); g.strokeStyle = pat(g, R.planks); g.lineWidth = 1.5 * T; tablas.forEach(trazo);
  // plaza
  const pz = M.plaza; if (pz.w) { g.fillStyle = 'rgba(40,40,50,.35)'; g.fillRect(pz.x * T - 4, pz.y * T - 4, pz.w * T + 8, pz.h * T + 8); g.fillStyle = pat(g, R.cobble); g.fillRect(pz.x * T, pz.y * T, pz.w * T, pz.h * T); g.strokeStyle = 'rgba(60,55,50,.5)'; g.lineWidth = 3; g.strokeRect(pz.x * T + 6, pz.y * T + 6, pz.w * T - 12, pz.h * T - 12); } else { g.fillStyle = 'rgba(40,40,50,.35)'; g.beginPath(); g.arc(pz.x * T, pz.y * T, pz.r * T + 4, 0, 7); g.fill(); g.fillStyle = pat(g, R.cobble); g.beginPath(); g.arc(pz.x * T, pz.y * T, pz.r * T, 0, 7); g.fill(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d4c8b2'; g.fill(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#8a7e6a'; g.lineWidth = 4; g.stroke(); }
  for (const f of SUELO_EXTRA) f(g, M, S);
  g.restore();
  // muelle de tablas, con pilotes
  for (const [x, y, w, h] of M.muelle) { const horiz = w > h; g.fillStyle = pat(g, R.planks, horiz); g.fillRect(x * T, y * T, w * T, h * T); g.strokeStyle = '#2a1a12'; g.lineWidth = 2; g.strokeRect(x * T + 1, y * T + 1, w * T - 2, h * T - 2);
    for (let i = 0; i <= (horiz ? w : h); i += 2) { const px = horiz ? (x + i) * T - 3 : x * T - 4, py = horiz ? (y + h) * T - 2 : (y + i) * T - 3; g.fillStyle = '#3a2418'; g.fillRect(px, py, 7, 7); if (!horiz) g.fillRect((x + w) * T - 3, py, 7, 7); else g.fillRect(px, y * T - 4, 7, 7); } }
  // huerto: surcos y verduras
  const ob = (t) => M.objetos.filter(o => o.t === t);
  for (const o of ob('huerto')) { for (let r = 0; r < o.h * 2; r++) { g.fillStyle = r % 2 ? '#6a4a2c' : '#7d5834'; g.fillRect(o.x * T, o.y * T + r * T / 2, o.w * T, T / 2); } for (let r = 0; r < o.h * 2; r += 2) { const v = R.veg[(r / 2) % 3]; for (let px = 2; px + v[3] <= o.w * T; px += v[3] + 4) put(g, v, o.x * T + px, o.y * T + (r + 1) * T / 2 - v[4] + 4); } }
  for (const o of ob('muralla')) { if (o.suelo === false) continue; g.fillStyle = pat(g, R.dirt); g.fillRect((o.x + .4) * T, o.y * T, (o.w - .8) * T, (o.h - .4) * T); g.fillStyle = 'rgba(90,70,50,.25)'; g.fillRect((o.x + .4) * T, o.y * T, (o.w - .8) * T, (o.h - .4) * T);
    for (let k = 0; k < 500; k++) { g.fillStyle = k % 2 ? 'rgba(60,45,30,.35)' : 'rgba(240,225,200,.3)'; g.fillRect((o.x + .5 + hash(k, 1, 95) * (o.w - 1)) * T, (o.y + hash(k, 2, 95) * (o.h - .5)) * T, 2, 1); } }
  for (const o of ob('foso')) { g.fillStyle = 'rgba(60,40,20,.35)'; g.fillRect(o.x * T - 4, o.y * T - 4, o.w * T + 8, o.h * T + 8); g.fillStyle = pat(g, R.sand); g.fillRect(o.x * T, o.y * T, o.w * T, o.h * T);
    for (let k = 0; k < 60; k++) { g.fillStyle = k % 3 ? 'rgba(120,90,50,.35)' : 'rgba(255,240,200,.4)'; g.fillRect(o.x * T + hash(k, 1, 93) * o.w * T, o.y * T + hash(k, 2, 93) * o.h * T, 2, 1); }
    g.strokeStyle = 'rgba(120,80,40,.5)'; g.lineWidth = 1; g.strokeRect(o.x * T + 6, o.y * T + 6, o.w * T - 12, o.h * T - 12); }
  for (const o of ob('grada')) { g.fillStyle = pat(g, R.planks); g.fillRect(o.x * T, o.y * T, o.w * T, o.h * T); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < o.h; i++) g.fillRect(o.x * T, (o.y + i) * T, o.w * T, 2); }
  for (const o of ob('astillero')) { g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(o.x * T, o.y * T, o.w * T, o.h * T); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(220,180,120,.7)'; g.fillRect(o.x * T + hash(i, 1, 30) * o.w * T, o.y * T + hash(i, 2, 30) * o.h * T, 3, 1); } }
  // mercado: toldos con pescado
  for (const o of ob('puestos')) for (let i = 0; i < 3; i++) WORLD.sprites.push(stall((o.x + i * 2.8) * T, o.y * T, i));
  // botes amarrados y el barco de Dorne
  for (const [x, y] of M.botes || []) put(g, hash(x, y, 2) < .5 ? R.boat : R.boat2, x * T - 60, y * T - 30);
  if (M.barcoNegro) { const [bx, by, bw, bh] = M.barcoNegro; WORLD.barcoNegro = barcoSprite('pirata', bx * T, (by + bh) * T, bw * T); }
  WORLD.ground = c;
  WORLD.beach = beach;
  // espuma: puntos sobre la costa
  for (let i = 0; i < land.length; i += 2) WORLD.foam.push(land[i]);
  if (WORLD.barcoNegro) WORLD.sprites.push(WORLD.barcoNegro);
  // edificios
  for (const b of P.edificios) { if (b.oculto) continue; const s = buildBuilding(b); WORLD.sprites.push({ kind: 'bld', canvas: s.canvas, x: s.x, y: s.y, key: s.base, s }); WORLD.blocks.push(s.foot); WORLD.doors.push(s); }
  // objetos con volumen
  for (const o of M.objetos) {
    if (OBJ_EXTRA[o.t]) OBJ_EXTRA[o.t](o);
    if (o.t === 'monumento') WORLD.sprites.push(monument(o.x * T, o.y * T));
    if (o.t === 'tablon') WORLD.sprites.push(noticeBoard(o.x * T, o.y * T));
    if (o.t === 'pozo') { const [cc, cg] = mkCanvas(110, 80); put(cg, R.windlass, 4, 4); put(cg, R.wellRing, 22, 32); cg.fillStyle = '#1d3f6e'; cg.beginPath(); cg.ellipse(54, 48, 21, 9, 0, 0, 7); cg.fill(); cg.fillStyle = 'rgba(170,215,240,.7)'; cg.fillRect(44, 44, 8, 2); WORLD.sprites.push({ canvas: cc, x: o.x * T - 54, y: o.y * T - 64, key: o.y * T + 14 }); WORLD.blocks.push([o.x * T - 32, o.y * T - 20, 64, 34]); }
    if (o.t === 'empalizada') { const x0 = o.x * T, y0 = o.y * T, x1 = (o.x + o.w) * T, y1 = (o.y + o.h) * T, gap = [(o.puerta - 1) * T, (o.puerta + 1) * T];
      const tramo = (a, b, y) => { const c = valla(b - a); WORLD.sprites.push({ canvas: c, x: a - 3, y: y - 26, key: y + 2 }); };
      tramo(x0, x1, y0); tramo(x0, gap[0], y1); tramo(gap[1], x1, y1);
      for (const x of [x0, x1]) for (let y = y0 + 16; y < y1 - 4; y += 16) WORLD.sprites.push({ canvas: postePerfil(), x: x - 4, y: y - 26, key: y + 2 });
      for (const x of [gap[0], gap[1]]) WORLD.sprites.push({ canvas: posteGrande(), x: x - 5, y: y1 - 32, key: y1 + 3 });
      WORLD.blocks.push([x0, y0 - 6, x1 - x0, 10], [x0, y1 - 6, gap[0] - x0, 10], [gap[1], y1 - 6, x1 - gap[1], 10], [x0 - 4, y0, 8, y1 - y0], [x1 - 4, y0, 8, y1 - y0]); }
    if (o.t === 'astillero') { WORLD.sprites.push(shipyard(o.x * T, o.y * T, o.w * T, o.h * T)); }
    if (o.t === 'muralla') construirMuralla(o);
    if (o.t === 'escalera') WORLD.sprites.push(escaleraMuro(o.x * T, o.y * T));
    if (o.t === 'estatua') { const sb = o.sobre && WORLD.doors.find(d => d.id === o.sobre), by = sb ? sb.ridge + (o.dy || 30) : o.y * T + 26;
      if (sb) WORLD.estatuaPos = [o.x * T, by - 90];
      for (const est of ['tapada', 'descubierta', 'rota']) WORLD.sprites.push({ canvas: estatuaCanvas(est), x: o.x * T - 60, y: by - 182, key: sb ? sb.base + 2 : by, visible: () => (WORLD.estatua || 'tapada') === est }); if (!sb) WORLD.blocks.push([o.x * T - 38, o.y * T + 4, 76, 24]); }
    const pon = (c, ox, oy, blk) => { WORLD.sprites.push({ canvas: c, x: o.x * T - ox, y: o.y * T - oy, key: o.y * T }); if (blk) WORLD.blocks.push([o.x * T - blk[0] / 2, o.y * T - blk[1], blk[0], blk[1]]); };
    if (o.t === 'fuente') pon(fuente(), 56, 80, [92, 24]);
    if (o.t === 'mastil') pon(mastil(), 14, 196, [20, 10]);
    if (o.t === 'poste') pon(poste(), 20, 92, [16, 10]);
    if (o.t === 'muneco') pon(muneco(), 22, 76, [14, 8]);
    if (o.t === 'armero') pon(armero(), 38, 70, [68, 12]);
    if (o.t === 'balas') pon(pilaBalas(), 24, 36, [44, 12]);
    if (o.t === 'banco') pon(banco(), 28, 30, [50, 10]);
    if (o.t === 'redes') pon(secaderoRedes(), 44, 56, [80, 10]);
    if (o.t === 'fanal') pon(fanal(), 18, 116, [24, 10]);
    if (o.t === 'maceta') pon(maceta(o.c || 'rojo', o.x * 7 + o.y), 12, 30, [18, 8]);
    if (o.t === 'nasas') pon(nasas(), 22, 34, [40, 10]);
    if (o.t === 'gradas') { const by = (o.y + o.h) * T; WORLD.sprites.push({ canvas: gradas(o.w * T), x: o.x * T, y: by - 62, key: by }); WORLD.blocks.push([o.x * T, by - 50, o.w * T, 50]); }
    if (o.t === 'tendedero') WORLD.sprites.push({ canvas: tendedero(o.len * T), x: o.x * T, y: o.y * T - (o.alto || 70), key: (o.y + 4) * T });
    if (o.t === 'canon') { for (const n of [false, true]) WORLD.sprites.push({ canvas: canonSaludo(n), x: o.x * T - 48, y: o.y * T - 54, key: o.y * T, visible: () => !!WORLD.canonNorte === n }); WORLD.blocks.push([o.x * T - 26, o.y * T - 16, 52, 18]); WORLD.canonPos = [o.x * T, o.y * T]; }
    if (o.t === 'foso') { const x0 = o.x * T, y0 = o.y * T, x1 = (o.x + o.w) * T, y1 = (o.y + o.h) * T, cuerda = (len) => { const [cc, cg] = mkCanvas(len, 14); cg.strokeStyle = '#2a1a10'; cg.lineWidth = 3; cg.beginPath(); cg.moveTo(0, 4); cg.quadraticCurveTo(len / 2, 12, len, 4); cg.stroke(); cg.strokeStyle = '#b89a6a'; cg.lineWidth = 1.5; cg.stroke(); return cc; };
      WORLD.sprites.push({ canvas: cuerda(x1 - x0), x: x0, y: y0 - 22, key: y0 }, { canvas: cuerda(x1 - x0), x: x0, y: y1 - 22, key: y1 });
      for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]]) WORLD.sprites.push({ canvas: postePerfil(), x: px - 4, y: py - 26, key: py + 1 }); }
  }
  // árboles: el bosquecillo y algunos sueltos, lejos de edificios y caminos
  const bosque = S(M.bosque || []), free = (x, y) => inPoly([x, y], land) && !M.objetos.some(o => o.t === 'muralla' && x > o.x * T - 40 && x < (o.x + o.w) * T + 40 && y > o.y * T - 30 && y < (o.y + o.h) * T + 90) && !WORLD.blocks.some(([a, b, w, h]) => x > a - 40 && x < a + w + 40 && y > b - 30 && y < b + h + 70) && !M.caminos.some(cm => near(cm.p.map(([a, b]) => [a * T, b * T]), x, y) < 2.8 * T) && !WORLD.doors.some(d => Math.hypot(d.door[0] - x, d.door[1] + 2 * T - y) < 3.5 * T) && Math.hypot(x - pz.x * T, y - pz.y * T) > (pz.r + 2) * T && !inPoly([x, y], beach);
  const near = (pts, x, y) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); } return m; };
  const AR = M.arbolado || {}, caja = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; },
    [qx, qy, qw, qh] = AR.bosque || (M.bosque ? caja(M.bosque) : [0, 0, 0, 0]), [ux, uy, uw, uh] = AR.sueltos || caja(M.costa), nArb = AR.n ?? 46;
  for (let i = 0; i < 400 && WORLD.trees.length < nArb; i++) { const inB = i < 160, x = inB ? (qx + hash(i, 1, 40) * qw) * T : (ux + hash(i, 1, 41) * uw) * T, y = inB ? (qy + hash(i, 2, 40) * qh) * T : (uy + hash(i, 2, 41) * uh) * T;
    if ((inB ? inPoly([x, y], bosque) : hash(i, 3, 42) < .5) && free(x, y) && !WORLD.trees.some(t => Math.hypot(t[0] - x, t[1] - y) < 70)) WORLD.trees.push([x, y]); }
  for (const [x, y] of WORLD.trees) { WORLD.sprites.push({ tree: true, x, y, key: y }); WORLD.blocks.push([x - 12, y - 10, 24, 14]); }
  // cosas sueltas que dan vida
  const props = M.props || [];
  for (const [k, x, y] of props) { const r = R[k]; WORLD.sprites.push({ img: r, x: x * T - r[3] / 2, y: y * T - r[4], key: y * T }); WORLD.blocks.push([x * T - r[3] / 2 + 2, y * T - 12, r[3] - 4, 12]); }
  for (const [x, y] of M.faroles || []) { WORLD.lamps.push([x * T, y * T]); WORLD.sprites.push({ lamp: true, x: x * T, y: y * T, key: y * T }); WORLD.blocks.push([x * T - 4, y * T - 6, 8, 8]); }
  WORLD.ready = true;
}
function stall(x, y, i) { const [c, g] = mkCanvas(76, 70), col = ['#c8402e', '#2f78b7', '#d39418'][i % 3];
  g.fillStyle = '#5a3a22'; g.fillRect(4, 18, 4, 50); g.fillRect(68, 18, 4, 50); put(g, R.crate, 8, 38); put(g, R.crate, 40, 38); put(g, R.fish, 12, 34); put(g, R.fish, 44, 36); put(g, R.fish, 26, 30);
  for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#f4ecd8' : col; g.fillRect(k * 8 + 2, 6, 8, 16); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(2, 20, 72, 2); g.strokeStyle = '#2a1a12'; g.strokeRect(2.5, 6.5, 71, 15);
  WORLD.blocks.push([x + 4, y + 40, 68, 28]); return { canvas: c, x, y, key: y + 68 }; }
// el Ancla de Kalé: ancla de almirantazgo de hierro viejo, con cepo de madera, sobre un pedestal de piedra con musgo
function monument(x, y) { const [c, g] = mkCanvas(112, 150), cx = 56, O = '#1e1a20', IR = ['#2a2832', '#45434f', '#66646f', '#8e8c96'], RU = ['#5a3220', '#8a4e2a', '#b0703a'];
  // pedestal en dos cuerpos
  const block = (x0, y0, w, h, top) => { g.fillStyle = O; g.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); g.fillStyle = '#7c776c'; g.fillRect(x0, y0, w, h); g.fillStyle = '#a49e90'; g.fillRect(x0, y0, w, top); g.fillStyle = '#5c5850'; g.fillRect(x0, y0 + h - 3, w, 3);
    for (let k = 0; k < w; k += 12) { g.fillStyle = 'rgba(40,36,30,.35)'; g.fillRect(x0 + k + (y0 % 7), y0 + top + 4, 1, h - top - 7); } };
  block(cx - 44, 124, 88, 22, 5); block(cx - 32, 108, 64, 18, 4);
  g.fillStyle = '#4a3a10'; g.fillRect(cx - 15, 113, 30, 10); g.fillStyle = '#d6b35a'; g.fillRect(cx - 14, 114, 28, 8); g.fillStyle = '#f0d890'; g.fillRect(cx - 14, 114, 28, 1); g.fillStyle = '#8a6a2a'; for (const yy of [117, 119]) g.fillRect(cx - 10, yy, 20, 1);
  for (const [mx, my, mw] of [[cx - 44, 141, 14], [cx + 30, 141, 14], [cx - 32, 122, 8], [cx + 26, 122, 7]]) { g.fillStyle = '#4a7a3a'; g.fillRect(mx, my, mw, 3); g.fillStyle = '#6a9a4a'; g.fillRect(mx + 2, my, mw - 5, 1); }
  // brazos curvos con uñas en punta de flecha
  const arm = (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(cx, 66, 36, .28, Math.PI - .28); g.stroke(); };
  arm(O, 11); arm(IR[1], 8); g.strokeStyle = IR[3]; g.lineWidth = 2; g.beginPath(); g.arc(cx, 65, 36, .75, Math.PI - .9); g.stroke();
  for (const sgn of [-1, 1]) { const tx = cx + sgn * 34, ty = 76; const tri = [[tx + sgn * 10, ty - 18], [tx + sgn * 13, ty + 2], [tx - sgn * 5, ty + 4]];
    g.fillStyle = O; poly(g, tri.map(([a, b]) => [a + sgn * 1.5, b])); g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke(); g.fillStyle = IR[1]; poly(g, tri); g.fill(); g.fillStyle = IR[2]; poly(g, [tri[0], tri[1], [tx + sgn * 6, ty - 4]]); g.fill(); }
  // caña y cruz
  g.fillStyle = O; g.fillRect(cx - 6, 20, 12, 84); g.fillStyle = IR[1]; g.fillRect(cx - 5, 21, 10, 82); g.fillStyle = IR[3]; g.fillRect(cx - 4, 21, 2, 82); g.fillStyle = IR[0]; g.fillRect(cx + 3, 21, 2, 82);
  g.fillStyle = O; g.beginPath(); g.arc(cx, 102, 9, 0, 7); g.fill(); g.fillStyle = IR[1]; g.beginPath(); g.arc(cx, 102, 7, 0, 7); g.fill(); g.fillStyle = IR[3]; g.fillRect(cx - 4, 98, 3, 2);
  // cepo de madera con bandas de hierro y bolas en los extremos
  g.fillStyle = O; g.fillRect(cx - 34, 27, 68, 10); g.fillStyle = '#6a4228'; g.fillRect(cx - 33, 28, 66, 8); g.fillStyle = '#9a6a3e'; g.fillRect(cx - 33, 28, 66, 2); g.fillStyle = '#4a2c18'; g.fillRect(cx - 33, 34, 66, 2);
  for (const bx of [cx - 22, cx + 18]) { g.fillStyle = IR[0]; g.fillRect(bx, 27, 4, 10); g.fillStyle = IR[2]; g.fillRect(bx, 28, 1, 8); }
  for (const sgn of [-1, 1]) { g.fillStyle = O; g.beginPath(); g.arc(cx + sgn * 36, 32, 5, 0, 7); g.fill(); g.fillStyle = IR[1]; g.beginPath(); g.arc(cx + sgn * 36, 32, 3.5, 0, 7); g.fill(); g.fillStyle = IR[3]; g.fillRect(cx + sgn * 36 - 2, 30, 1, 1); }
  // argolla
  g.strokeStyle = O; g.lineWidth = 7; g.beginPath(); g.arc(cx, 13, 8, 0, 7); g.stroke(); g.strokeStyle = IR[1]; g.lineWidth = 4; g.stroke(); g.strokeStyle = IR[3]; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, 13, 8, 3.6, 5); g.stroke();
  // óxido y musgo: el ancla lleva siglos ahí
  for (let k = 0; k < 46; k++) { const px = cx - 40 + hash(k, 1, 77) * 80, py = 14 + hash(k, 2, 77) * 92, v = hash(k, 3, 77); const d = g.getImageData(px | 0, py | 0, 1, 1).data; if (d[3] && d[0] < 120 && Math.abs(d[0] - d[2]) < 30) { g.fillStyle = RU[(v * 3) | 0]; g.fillRect(px | 0, py | 0, v > .7 ? 2 : 1, 1); } }
  g.fillStyle = '#4a7a3a'; g.fillRect(cx - 5, 100, 4, 2); g.fillRect(cx + 26, 82, 3, 2);
  WORLD.blocks.push([x - 44, y - 8, 88, 32]); return { canvas: c, x: x - cx, y: y - 126, key: y + 20 }; }
function noticeBoard(x, y) { const [c, g] = mkCanvas(48, 56); g.fillStyle = '#4a2c18'; g.fillRect(6, 20, 4, 36); g.fillRect(38, 20, 4, 36); g.fillStyle = '#7a5030'; g.fillRect(2, 4, 44, 30); g.strokeStyle = '#2a1a12'; g.strokeRect(2.5, 4.5, 43, 29);
  for (const [px, py, col] of [[6, 8, '#f4ecd8'], [20, 7, '#efe2bf'], [33, 9, '#f4ecd8']]) { g.fillStyle = col; g.fillRect(px, py, 11, 14); g.fillStyle = '#5a4a3a'; g.fillRect(px + 2, py + 3, 7, 1); g.fillRect(px + 3, py + 6, 5, 4); g.fillRect(px + 2, py + 11, 7, 1); }
  g.fillStyle = '#2f6fb7'; g.fillRect(16, 26, 16, 5); WORLD.blocks.push([x - 22, y - 4, 44, 8]); return { canvas: c, x: x - 24, y: y - 54, key: y + 2 }; }
function shipyard(x, y, w, h) { const [c, g] = mkCanvas(w, h + 20);
  g.fillStyle = '#4a2c18'; for (const px of [6, w / 2 - 3, w - 12]) { g.fillRect(px, 10, 6, h + 6); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(14, h - 8, w - 28, 14);
  g.strokeStyle = '#6a4228'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const px = 40 + i * (w - 80) / 6; g.beginPath(); g.moveTo(px, h + 4); g.quadraticCurveTo(px + (i - 3) * 2, 20, px, 16); g.stroke(); }
  g.fillStyle = '#7a5030'; g.fillRect(32, h - 2, w - 64, 8); g.fillStyle = '#9a6a40'; g.fillRect(36, 30, w - 72, 5);
  put(g, R.logs, w - 70, h - 24); put(g, R.logs, w - 44, h - 20);
  WORLD.blocks.push([x + 30, y + h - 10, w - 60, 16]); return { canvas: c, x, y, key: y + h + 8 }; }
function drawBlackShip(g, x, y, w, h) { // fondeado, visto desde arriba, proa al este: casco negro, camarote a popa, velas recogidas y la bandera de la medusa
  g.save(); g.fillStyle = 'rgba(0,10,30,.35)'; g.beginPath(); g.ellipse(x + w / 2 + 10, y + h / 2 + 12, w / 2, h / 2.1, 0, 0, 7); g.fill();
  const hullP = [[x + 4, y + 10], [x + w * .7, y + 4], [x + w * .92, y + h * .3], [x + w + 18, y + h / 2], [x + w * .92, y + h * .7], [x + w * .7, y + h - 4], [x + 4, y + h - 10]];
  poly(g, hullP); g.fillStyle = '#121016'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  poly(g, hullP.map(([px, py]) => [x + w / 2 + (px - x - w / 2) * .9, y + h / 2 + (py - y - h / 2) * .78])); g.strokeStyle = '#b08a3a'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#2e2620'; g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; for (let py = y + 16; py < y + h - 14; py += 6) { g.beginPath(); g.moveTo(x + 16, py); g.lineTo(x + w * .82, py); g.stroke(); }
  g.fillStyle = '#3a2418'; g.fillRect(x + 8, y + 14, w * .16, h - 28); g.strokeStyle = '#b08a3a'; g.strokeRect(x + 8.5, y + 14.5, w * .16 - 1, h - 29); g.fillStyle = '#ffd98a'; g.fillRect(x + 12, y + h / 2 - 4, 4, 3); g.fillRect(x + 12, y + h / 2 + 4, 4, 3);
  g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * .95, y + h / 2); g.lineTo(x + w + 40, y + h / 2 - 2); g.stroke();
  for (const mx of [x + w * .38, x + w * .66]) { g.strokeStyle = 'rgba(30,20,10,.7)'; g.lineWidth = 1; for (const ty of [y + 10, y + h - 10]) { g.beginPath(); g.moveTo(mx, y + h / 2); g.lineTo(mx - 14, ty); g.stroke(); }
    g.fillStyle = '#5a4030'; g.fillRect(mx - 2, y + 6, 4, h - 12); g.fillStyle = '#cfc4a8'; g.fillRect(mx - 4, y + 8, 3, h - 16); g.fillStyle = '#9a8e74'; g.fillRect(mx - 2, y + 8, 1, h - 16); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(mx, y + h / 2, 5, 0, 7); g.fill(); }
  const fx = x - 30, fy = y + h / 2 - 12; g.fillStyle = '#5a4030'; g.fillRect(x + 4, y + h / 2 - 1, -8, 2); g.fillStyle = '#0c0c0c'; g.fillRect(fx, fy, 28, 20); g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(fx + 14, fy + 8, 4, 0, 7); g.fill(); g.strokeStyle = '#e8e8e8'; g.lineWidth = 1.2;
  for (let k2 = 0; k2 < 6; k2++) { const a = Math.PI * (.12 + k2 * .15); g.beginPath(); g.moveTo(fx + 14 + Math.cos(a) * 4, fy + 8 + Math.sin(a) * 4); g.quadraticCurveTo(fx + 14 + Math.cos(a) * 8, fy + 8 + Math.sin(a) * 8 - 3, fx + 14 + Math.cos(a) * 10, fy + 8 + Math.sin(a) * 10); g.stroke(); }
  g.restore(); }
function drawTree(g, x, y) { put(g, R.trunk, x - 32, y - 66); put(g, R.crown, x - 47, y - 130); }
function drawLamp(g, x, y, night) { g.fillStyle = '#2a2a33'; g.fillRect(x - 2, y - 44, 4, 44); g.fillRect(x - 6, y - 2, 12, 3); g.fillStyle = '#2a2a33'; g.fillRect(x - 7, y - 58, 14, 15); g.fillStyle = night ? '#ffe9a0' : '#c9a85a'; g.fillRect(x - 5, y - 56, 10, 11); g.fillStyle = '#2a2a33'; g.fillRect(x - 8, y - 60, 16, 3); }

// ---------- interiores ----------
// Cada cuarto es una escena propia; los cuartos sin pared entre ellos (o con el mismo nombre) forman una sola.
// Se pasa de una a otra abriendo la puerta con E. En tres cuartos, cada borde superior de un cuarto muestra
// la cara de su pared (2 casillas), así que cada una de esas líneas agrega 2 filas a la escena.
const WALL = 10;
const near0 = (a, b) => Math.abs(a - b) < 1e-6;
function sceneGroups(I) {
  const rooms = I.cuartos.map(([n, x, y, w, h, f], i) => ({ i, n, x, y, w, h, f })), par = rooms.map((_, i) => i);
  const find = i => par[i] === i ? i : (par[i] = find(par[i])), uni = (a, b) => { par[find(a)] = find(b); };
  const covered = (x1, y1, x2, y2) => I.paredes.some(([a, b, c, d]) => (near0(y1, y2) && near0(b, d) && near0(b, y1) && Math.min(a, c) <= x1 + 1e-6 && Math.max(a, c) >= x2 - 1e-6) || (near0(x1, x2) && near0(a, c) && near0(a, x1) && Math.min(b, d) <= y1 + 1e-6 && Math.max(b, d) >= y2 - 1e-6));
  for (const r of rooms) for (const q of rooms) { if (r.i >= q.i) continue; if (r.n === q.n) { uni(r.i, q.i); continue; }
    if (near0(r.x + r.w, q.x) || near0(q.x + q.w, r.x)) { const x = near0(r.x + r.w, q.x) ? q.x : r.x, a = Math.max(r.y, q.y), b = Math.min(r.y + r.h, q.y + q.h); if (b - a > 1e-6 && !covered(x, a, x, b)) uni(r.i, q.i); }
    if (near0(r.y + r.h, q.y) || near0(q.y + q.h, r.y)) { const y = near0(r.y + r.h, q.y) ? q.y : r.y, a = Math.max(r.x, q.x), b = Math.min(r.x + r.w, q.x + q.w); if (b - a > 1e-6 && !covered(a, y, b, y)) uni(r.i, q.i); } }
  const groups = {}; rooms.forEach(r => (groups[find(r.i)] = groups[find(r.i)] || []).push(r)); return Object.values(groups);
}
const sceneName = (b, g) => b.n + ' · ' + [...new Set(g.map(r => r.n))].map((n, i) => i ? n[0].toLowerCase() + n.slice(1) : n).join(' y ');
// tramos de un borde horizontal (y) entre x1 y x2 donde del otro lado no hay escena
function runs(x1, x2, outside) { const out = []; let start = null; for (let x = x1; x <= x2 + 1e-6; x += .25) { const o = x < x2 - 1e-6 && outside(x + .125); if (o && start === null) start = x; if (!o && start !== null) { out.push([start, x]); start = null; } } if (start !== null) out.push([start, x2]); return out; } // el último tramo se cierra aunque el ancho no sea múltiplo de 0,25
// ---------- decoración de las paredes y luz de noche ----------
// Según el estilo del edificio (int.estilo: lujo, normal, pobre; normal si no dice): cuadros, apliques con vela y arañas en los cuartos grandes.
// Cada aplique y cada araña es una luz: de noche, la casa se ilumina por dentro.
const LUJO = new Set(['mansion', 'palacio', 'archivo', 'joyeria', 'perfumeria', 'marina']), POBRE = new Set(['cantina_lata', 'taller_sel', 'chabola1', 'chabola2', 'chabola3', 'chabola4', 'chabola5']);
// qué se pinta según el cuarto: la galería, retratos; el despacho, cartas y batallas; el comedor, bodegones
function temasDe(nombre, estilo) { const n = sinTilde(nombre || '');
  if (/retrato|galeria/.test(n)) return ['retrato'];
  if (/biblioteca|despacho|archivo|oficina|capitan|almirant|estudio|camara/.test(n)) return ['mapa', 'batalla', 'retrato', 'marina'];
  if (/comedor|cocina|taberna|cantina|posada|ballena|fonda|meson/.test(n)) return ['bodegon', 'marina', 'paisaje'];
  if (/dormitorio|alcoba|habitacion|cuarto/.test(n)) return ['paisaje', 'retrato', 'marina'];
  return estilo === 'lujo' ? ['marina', 'paisaje', 'retrato', 'batalla', 'bodegon', 'tormenta'] : ['marina', 'paisaje', 'tormenta', 'mapa', 'bodegon']; }
function decorarEscena(I, s, bid) { if (I.barco || !s.lines) return; const estilo = I.estilo || (LUJO.has(bid) ? 'lujo' : POBRE.has(bid) || /^chabola/.test(bid) ? 'pobre' : 'normal'), lujo = estilo === 'lujo', pobre = estilo === 'pobre', g = s.canvas.getContext('2d'); s.estilo = estilo;
  const temas = temasDe(s.name, estilo), marco = lujo ? 'oro' : pobre ? 'tosco' : 'madera', tela = lujo ? (I.cortina || adPick(bid.length, 3, ['#7a1a26', '#1e3a5a', '#2a4a2a'])) : '#d8c8a0';
  let k = bid.length * 31 + s.id.length * 7; const sig = () => ++k;
  const luz = (x, top) => s.fires.push({ x, y: top + T, r: lujo ? 110 : pobre ? 70 : 85, kind: 'vela', flame: false });
  const vela = (x, top) => { adAplique(g, Math.round(x), top + T + (lujo ? 2 : 4), lujo); luz(x, top); };
  const cuadro = (cx, top, w, h, dy, tema) => adCuadro(g, Math.round(cx - w / 2), top + dy, w, h, tema || adPick(k, 1, temas), sig(), marco);
  // llena un tramo libre de pared [p, q]; 'semilla' repite la elección a los dos lados de una pieza central (simetría)
  const llenar = (p, q, top, lado, semilla) => { const L = q - p, c = (p + q) / 2, r = i => adR(semilla ?? k, i);
    if (lujo) {
      if (temas[0] === 'retrato' && !lado) { if (L < 44) { if (L >= 24) adOvalo(g, Math.round(c), top + 20, sig()); return; } // galería: fila de retratos con un aplique entre cada dos
        const n = Math.max(1, Math.floor((L + 8) / 58)), paso = L / n; for (let i = 0; i < n; i++) { cuadro(p + paso * (i + .5), top, 28, 34, 4, 'retrato'); if (i < n - 1) vela(p + paso * (i + 1), top); } return; }
      if (L > 200) { const n = Math.ceil(L / 150); for (let i = 0; i < n; i++) llenar(p + L * i / n, p + L * (i + 1) / n, top, 0); return; }
      if (L >= 96 && !lado) { const t = r(2), ret = temas[0] === 'retrato', w = ret ? 30 : Math.min(56, L - 44);
        if (!ret && t < .16 && L >= 100) { adTapiz(g, Math.round(c - 15), top + 5, 30, 50, adPick(k, 4, ['#2a3a6a', '#2a4a2a', '#4a2a5a'].filter(x => x !== tela)), sig()); }
        else if (!ret && t < .3) adEspejo(g, Math.round(c - 11), top + 6, 22, 52);
        else cuadro(c, top, w, ret ? 36 : 32, ret ? 4 : 6, ret ? 'retrato' : null);
        const hw = (ret || t >= .3 ? w : t < .16 ? 30 : 22) / 2; vela(c - hw - 11, top); vela(c + hw + 11, top);
        const sem = sig(); if (c - hw - 22 - p >= 24) { llenar(p, c - hw - 22, top, 1, sem); llenar(c + hw + 22, q, top, 1, sem); } return; }
      if (L >= 44) { const t = r(5); if (t < .25 && temas[0] !== 'retrato') adEspejo(g, Math.round(c - 9), top + 8, 18, 44); else cuadro(c, top, 30, temas[0] === 'retrato' ? 34 : 24, 7, temas[0] === 'retrato' ? 'retrato' : null); return; }
      if (L >= 24) { if (r(6) < .5) adOvalo(g, Math.round(c), top + 20, sig()); else vela(c, top); } return; }
    if (pobre) {
      if (!lado) for (let x = p + 10; x < q - 40; x += 90) if (adR(k + x | 0, 12) < .6) adHumedad(g, Math.round(x), top + 2, 46, 40, sig()); // la humedad va debajo de todo
      if (L > 90) { const n = Math.ceil(L / 70); for (let i = 0; i < n; i++) llenar(p + L * i / n, p + L * (i + 1) / n, top, 1); return; }
      if (L < 26) return; const t = r(7);
      if (t < .12) return; else if (t < .3) adGrieta(g, Math.round(c), top + 4, 26, sig());
      else if (t < .65) adClavo(g, Math.round(c), top + 12, adPick(k, 8, ['sarten', 'ajos', 'trapo'])); else if (t < .8) adPapel(g, Math.round(c - 6), top + 14, sig()); else cuadro(c, top, 22, 16, 12);
      if (r(9) < .45 && L >= 50) vela(c + 20, top); return; }
    if (L > 180) { const n = Math.ceil(L / 130); for (let i = 0; i < n; i++) llenar(p + L * i / n, p + L * (i + 1) / n, top, 0); return; }
    if (L >= 56) { const rep = r(10) < .35 && L >= 60, w = rep ? 44 : 30, cx = L >= 80 ? c - 8 : c;
      if (rep) adRepisa(g, Math.round(cx - 22), top + T - 2, 44, sig()); else cuadro(cx, top, 30, 22, 9);
      if (cx + w / 2 + 16 < q) vela(cx + w / 2 + 11, top); return; }
    if (L >= 30) { const t = r(11); if (t < .6) cuadro(c, top, 22, 16, 11); else if (t < .75 && L >= 46) adRepisa(g, Math.round(c - 20), top + T - 2, 40, sig()); else vela(c, top); } };
  for (const [ly, x1, x2] of s.lines) { const top = s.Y(ly) - 2 * T, a = s.X(x1) + 4, z = s.X(x2) - 4, tapa = (s.ocupado || []).filter(o => Math.abs(o[2] - top) < 4).map(([p, q]) => [p, q]);
    for (const l of s.lights) if (l.wall === 'N' && Math.abs(l.y - (top + 30)) < 12 && l.x > a && l.x < z) { const ww = l.w > 1.6 * T ? 64 : 32; tapa.push([l.x - ww / 2 - (pobre ? 4 : 14), l.x + ww / 2 + (pobre ? 4 : 14)]); if (!pobre) adCortinas(g, l.x, ww, top + 8, 44, tela, lujo); }
    for (const d of s.doors) if (d.args[4] === 'N' && Math.abs(s.Y(d.args[1]) - s.Y(ly)) < 2) tapa.push([s.X(d.args[0]) - 8, s.X(d.args[0] + d.args[3]) + 8]);
    for (const it of s.items) if (it.img && it.y < top + 2 * T - 4 && it.y + it.img[4] > top + 6) tapa.push([it.x - 3, it.x + it.img[3] + 3]);
    tapa.sort((u, v) => u[0] - v[0]); let cur = a; const libres = [];
    for (const [p, q] of tapa) { if (q <= cur) continue; if (p > cur) libres.push([cur, Math.min(p, z)]); cur = Math.max(cur, q); if (cur >= z) break; }
    if (cur < z) libres.push([cur, z]); for (const [p, q] of libres) if (q > p) llenar(p, q, top, 0); }
  // araña en los cuartos grandes: cuelga del techo y alumbra el cuarto entero
  if (estilo !== 'pobre') for (const r of s.rooms) if (r.w * r.h >= (lujo ? 18 : 30)) { const x = s.X(r.x + r.w / 2), y = s.Y(r.y + r.h * .42), n = lujo ? 8 : 5, rr = lujo ? 16 : 11;
    s.items.push({ key: y + 200, fn: gg => { gg.strokeStyle = 'rgba(20,12,8,.5)'; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(x, y - 60); gg.lineTo(x, y - 6); gg.stroke(); gg.strokeStyle = lujo ? '#c8a040' : '#5a5a66'; gg.lineWidth = 2; gg.beginPath(); gg.ellipse(x, y, rr, rr * .4, 0, 0, 7); gg.stroke();
      for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * .4; gg.fillStyle = '#f4ecd8'; gg.fillRect(px - 1, py - 5, 2, 4); gg.fillStyle = '#ffd060'; gg.fillRect(px - 1, py - 8, 2, 3); }
      if (lujo) { gg.fillStyle = 'rgba(220,240,255,.7)'; for (let i = 0; i < 6; i++) gg.fillRect(x - 6 + i * 2.4, y + 3 + (i % 2) * 2, 1, 3); } } });
    s.fires.push({ x, y: y + 30, r: lujo ? 190 : 140, kind: 'vela', flame: false }); } }
// pisos finos: mármol en damero con vetas, y parquet en espiga
function pisoFino(g, f, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (f === 'marmol') { for (let yy = y, j = 0; yy < y + h; yy += 32, j++) for (let xx = x, i = 0; xx < x + w; xx += 32, i++) { const b = (i + j) % 2; g.fillStyle = b ? '#d8d2c8' : '#ece8e0'; g.fillRect(xx, yy, 32, 32); g.fillStyle = 'rgba(120,110,100,.18)'; g.fillRect(xx, yy, 32, 1); g.fillRect(xx, yy, 1, 32);
      g.strokeStyle = 'rgba(140,130,120,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(xx + hash(i, j, 3) * 32, yy); g.quadraticCurveTo(xx + 16, yy + 16, xx + hash(i, j, 4) * 32, yy + 32); g.stroke(); } }
  else for (let yy = y, j = 0; yy < y + h; yy += 16, j++) for (let xx = x - 16 + (j % 2) * 16, i = 0; xx < x + w; xx += 32, i++) { const c = ['#8a5a32', '#9a6a3c', '#7a4e2c'][(i + j) % 3];
    g.fillStyle = c; g.fillRect(xx, yy, 32, 16); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(xx, yy + 15, 32, 1); g.fillRect(xx + 15, yy, 1, 16); g.fillStyle = 'rgba(255,230,190,.08)'; g.fillRect(xx, yy, 15, 1); }
  g.restore(); }
// escalera dibujada en la puerta: subiendo hacia la pared (N) o bajando desde el borde (S)
function escalones(g, x0, w, yTop, yBot, sube) { const n = 7, O = '#1a100a'; g.fillStyle = O; g.fillRect(x0 - 3, yTop, w + 6, yBot - yTop);
  for (let k = 0; k < n; k++) { const t = k / n, y0 = yTop + (yBot - yTop) * t, hh = (yBot - yTop) / n, sh = sube ? 1 - t * .25 : .8 + t * .2, ww = w * sh, xx = x0 + (w - ww) / 2;
    g.fillStyle = sube ? ['#9a6a3c', '#8a5a32'][k % 2] : `rgb(${120 - k * 10},${84 - k * 8},${50 - k * 5})`; g.fillRect(xx, y0, ww, hh - 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(xx, y0 + hh - 2, ww, 2); g.fillStyle = 'rgba(255,230,190,.15)'; g.fillRect(xx, y0, ww, 1); }
  g.fillStyle = '#c8a040'; g.fillRect(x0 - 3, yTop, 3, yBot - yTop); g.fillRect(x0 + w, yTop, 3, yBot - yTop); }
// ojo de buey: aro de latón y cristal redondo
function ojoDeBuey(g, x, y) { g.fillStyle = '#140c08'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = '#b08a2a'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = '#e8c860'; g.beginPath(); g.arc(x - 2, y - 2, 11, 3.6, 5.2); g.lineTo(x, y); g.fill();
  g.fillStyle = '#2a4a6a'; g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.fill(); g.fillStyle = '#9fd0f0'; g.beginPath(); g.arc(x - 2, y - 2, 4, 0, 7); g.fill(); for (const a of [0, 1.57, 3.14, 4.71]) { g.fillStyle = '#6a4a14'; g.fillRect(x + Math.cos(a) * 9 - 1, y + Math.sin(a) * 9 - 1, 2, 2); } }
function buildInteriors(b) {
  const I = b.int, groups = sceneGroups(I), scenes = groups.map((g, k) => ({ id: b.id + ':' + k, rooms: g, name: sceneName(b, g), bid: b.id }));
  const sceneOfPt = (x, y) => scenes.find(s => s.rooms.some(r => x >= r.x - 1e-6 && x <= r.x + r.w + 1e-6 && y >= r.y - 1e-6 && y <= r.y + r.h + 1e-6));
  for (const sc of scenes) buildScene(b, sc, scenes);
  // puertas: cada una aparece en las dos escenas que une, o lleva a la calle
  for (const [x, y, o, len, to] of I.puertas) {
    const mid = o === 'h' ? [x + len / 2, y] : [x, y + len / 2], eps = .3;
    const a = o === 'h' ? sceneOfPt(mid[0], y - eps) : sceneOfPt(x - eps, mid[1]), c = o === 'h' ? sceneOfPt(mid[0], y + eps) : sceneOfPt(x + eps, mid[1]);
    const sides = [[a, o === 'h' ? 'S' : 'E'], [c, o === 'h' ? 'N' : 'O']].filter(([s]) => s);
    for (const [s, side] of sides) { const other = sides.find(([t]) => t !== s), d = s.addDoor(x, y, o, len, side, to); d.to = other ? other[0].id : 'town'; d.twin = other ? { s: other[0], side: other[1], x, y, o, len } : null; }
  }
  // escaleras: dos puertas al borde con la misma etiqueta 'esc:...' se unen entre sí (una planta con la otra)
  const esc = {}; for (const s of scenes) for (const d of s.doors) if (/^(esc|pas):/.test(String(d.lbl || '')) && d.to === 'town') (esc[d.lbl] = esc[d.lbl] || []).push([s, d]); // pas: pasadizo secreto
  for (const par of Object.values(esc)) if (par.length === 2) par.forEach(([s, d], i) => { const [s2, d2] = par[1 - i], a = d2.args; d.to = s2.id; d.twin = { s: s2, side: a[4], x: a[0], y: a[1], o: a[2], len: a[3] }; d.etiqueta = d.lbl.startsWith('pas:') ? (d.args[4] === 'N' ? 'Empujar la estantería' : 'Volver a la biblioteca') : d.args[4] === 'N' ? 'Subir la escalera' : 'Bajar la escalera'; });
  for (const s of scenes) for (const d of s.doors) if (d.twin) d.at = d.twin.s.doorArrival(d.twin.x, d.twin.y, d.twin.o, d.twin.len, d.twin.side);
  // una puerta al fondo que da a otro cuarto lleva una ventanita al lado: así se lee que detrás sigue la casa
  if (!I.barco) for (const s of scenes) for (const d of s.doors) { const [x, y, o, len, side] = d.args; if (side !== 'N' || !d.twin || /^(esc|pas):/.test(String(d.lbl || ''))) continue; // la escalera no tiene un cuarto detrás
    const dc = s.X(x + len / 2), wy = s.Y(y) - 2 * T + 8, libre = cx => cx - 18 > WALL && cx + 18 < s.w - WALL && !s.items.some(it => it.x < cx + 20 && it.x + it.img[3] > cx - 20 && it.y < wy + 46 && it.y + it.img[4] > wy)
      && !s.lights.some(l => l.wall === 'N' && Math.abs(l.x - cx) < 40) && !s.doors.some(e => e !== d && e.args[4] === 'N' && Math.abs(s.X(e.args[0] + e.args[3] / 2) - cx) < 44);
    const cx = [dc + len * T / 2 + 26, dc - len * T / 2 - 26].find(libre); if (cx) { put(s.canvas.getContext('2d'), R.winTall, cx - 16, wy); (s.ocupado = s.ocupado || []).push([cx - 20, cx + 20, wy - 8]); } }
  for (const s of scenes) decorarEscena(I, s, b.id);
  return { scenes, entrance: scenes.find(s => s.doors.some(d => d.to === 'town')), sceneOfPt };
}
function buildScene(b, sc, all) {
  const I = b.int, rs = sc.rooms, inS = (x, y) => rs.some(r => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
  const bx = Math.min(...rs.map(r => r.x)), by = Math.min(...rs.map(r => r.y)), bx2 = Math.max(...rs.map(r => r.x + r.w)), by2 = Math.max(...rs.map(r => r.y + r.h));
  const lines = []; for (const r of rs) for (const [a, z] of runs(r.x, r.x + r.w, x => !inS(x, r.y - .1))) lines.push([r.y, a, z]);
  const ys = [...new Set(lines.map(l => l[0]))], sy = y => y + 2 * ys.filter(v => v <= y + 1e-6).length;
  const X = x => WALL + (x - bx) * T, Y = y => (sy(y) - by) * T, W = (bx2 - bx) * T + 2 * WALL, H = Y(by2) + WALL;
  const [c, g] = mkCanvas(W, H), blocks = [], items = [], fires = [], lights = [], doors = [];
  g.fillStyle = '#1a100b'; g.fillRect(0, 0, W, H);
  // pisos: un cuarto sigue por debajo de la línea de abajo salvo que esa línea lo cierre entero
  for (const r of rs) { g.fillStyle = r.f === 'piedra' ? pat(g, R.floorStone) : pat(g, R.floorWood); const closes = lines.some(l => near0(l[0], r.y + r.h) && l[1] <= r.x + 1e-6 && l[2] >= r.x + r.w - 1e-6), fx = X(r.x), fy = Y(r.y), fw = r.w * T, fh = Y(r.y + r.h) - Y(r.y) - (closes ? 2 * T : 0);
    if (r.f === 'marmol' || r.f === 'parquet') pisoFino(g, r.f, fx, fy, fw, fh); else g.fillRect(fx, fy, fw, fh); }
  if (I.redondo) { g.save(); g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.ellipse(W / 2, (H + 2 * T) / 2, W / 2 - 2, (H - 2 * T) / 2, 0, 0, 7); g.rect(0, 0, W, 2 * T + 8); g.fill(); g.restore(); }
  // caras de pared en cada borde superior
  for (const [ly, x1, x2] of lines) { const top = Y(ly) - 2 * T, x = X(x1), w = (x2 - x1) * T;
    if (I.barco) { g.fillStyle = pat(g, R.planks); g.fillRect(x, top, w, 2 * T); g.fillStyle = 'rgba(30,16,8,.45)'; g.fillRect(x, top, w, 2 * T); for (let yy = top + 7; yy < top + 2 * T; yy += 8) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, yy, w, 1); } for (let xx = x + 30; xx < x + w; xx += 64) { g.fillStyle = '#2a1a10'; g.fillRect(xx, top, 6, 2 * T); g.fillStyle = '#4a2c18'; g.fillRect(xx + 1, top, 2, 2 * T); } } // bajo cubierta: tablas y cuadernas
    else if ((I.estilo || (LUJO.has(b.id) ? 'lujo' : '')) === 'lujo') { g.fillStyle = I.tapiz || '#5a1a22'; g.fillRect(x, top, w, T + 8); for (let yy = top + 4; yy < top + T + 6; yy += 8) for (let xx = x + ((yy - top) / 8 % 2) * 6; xx < x + w; xx += 12) { g.fillStyle = 'rgba(232,192,96,.32)'; g.fillRect(xx, yy, 2, 2); g.fillRect(xx - 1, yy + 1, 4, 1); } // papel pintado de damasco
      g.fillStyle = '#2a140c'; g.fillRect(x, top + T + 8, w, T - 8); g.fillStyle = '#4a2418'; for (let xx = x + 4; xx < x + w - 20; xx += 26) g.fillRect(xx, top + T + 12, 20, T - 16); g.fillStyle = '#c8a040'; g.fillRect(x, top + T + 6, w, 2); g.fillRect(x, top, w, 2); }
    else { g.fillStyle = pat(g, R.wallUp); g.fillRect(x, top, w, T); g.fillStyle = pat(g, R.wainscot); g.fillRect(x, top + T, w, T); }
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, top + 2 * T, w, 5); g.fillStyle = '#24160f'; g.fillRect(x - 4, top - 6, w + 8, 7); g.fillStyle = '#4e3424'; g.fillRect(x - 4, top - 6, w + 8, 2);
    blocks.push([x, top - 8, w, 2 * T + 2]); }
  // bordes de los costados y de abajo: muro visto desde arriba
  const vTop = y => ys.some(v => near0(v, y)) ? Y(y) - 2 * T - 6 : Y(y);
  for (const r of rs) for (const [x, side] of [[r.x, -1], [r.x + r.w, 1]]) for (const [a, z] of runs(r.y, r.y + r.h, y => !inS(x + side * .1, y))) {
    const top = vTop(a), bot = Y(z) + (z >= by2 - 1e-6 ? WALL : 0), px = side < 0 ? X(x) - WALL : X(x);
    g.fillStyle = '#24160f'; g.fillRect(px, top, WALL, bot - top); g.fillStyle = '#4e3424'; g.fillRect(side < 0 ? px + WALL - 2 : px, top, 2, bot - top); blocks.push([px - (side < 0 ? 0 : 0), top, WALL + 2, bot - top]); }
  for (const r of rs) for (const [a, z] of runs(r.x, r.x + r.w, x => !inS(x, r.y + r.h + .1))) { const yy = Y(r.y + r.h); g.fillStyle = '#24160f'; g.fillRect(X(a) - WALL, yy, (z - a) * T + 2 * WALL, WALL); g.fillStyle = '#4e3424'; g.fillRect(X(a) - WALL, yy, (z - a) * T + 2 * WALL, 2); blocks.push([X(a) - WALL, yy - 4, (z - a) * T + 2 * WALL, WALL + 4]); }
  // ventanas que dan afuera desde esta escena
  for (const [x, y, o, len, dir] of I.ventanas) {
    if (o === 'h') { const cxp = x + len / 2; if (inS(cxp, y + .1) && lines.some(l => near0(l[0], y) && l[1] <= cxp && l[2] >= cxp)) { const cx = X(cxp), wy = Y(y) - 2 * T + 8;
        if (I.barco) ojoDeBuey(g, cx, wy + 18); else if (len > 1.6) { put(g, R.winTall, cx - 32, wy); put(g, R.winTall, cx, wy); } else put(g, R.winTall, cx - 16, wy); lights.push({ dir, x: cx, y: wy + 22, w: len * T, wall: 'N' }); }
      else if (inS(cxp, y - .1)) { const x0 = X(x), yy = Y(y); g.fillStyle = '#9fd0f0'; g.fillRect(x0, yy + 2, len * T, 5); g.fillStyle = '#e8f6ff'; g.fillRect(x0, yy + 2, len * T, 1); lights.push({ dir, x: x0 + len * T / 2, y: yy, w: len * T, wall: 'S' }); } }
    else { const cyp = y + len / 2, left = inS(x + .1, cyp), right = inS(x - .1, cyp); if (!left && !right) continue; const px = left ? X(x) - WALL : X(x), y0 = Y(y), hh = Y(y + len) - Y(y);
      g.fillStyle = '#9fd0f0'; g.fillRect(px + 2, y0, WALL - 4, hh); g.fillStyle = '#e8f6ff'; g.fillRect(left ? px + WALL - 4 : px + 2, y0, 2, hh); lights.push({ dir, x: left ? X(x) : X(x), y: y0 + hh / 2, w: hh, wall: left ? 'O' : 'E' }); } }
  // muebles y detalles que caen dentro de esta escena
  const box = ([n, x, y, w, h]) => [X(x), Y(y), w * T, h * T];
  for (const m of I.muebles) if (inS(m[1] + m[3] / 2, m[2] + m[4] / 2)) furniture(b.id, m[0], box(m), items, blocks, fires, g);
  const add = { item: o => items.push(o), block: r => blocks.push(r), fire: f => fires.push(f) };
  const decs = (DECOR[b.id] || []).filter(d => inS(...d.at)), ocupado = [], BH = 2 * T + 6; let bandas = [];
  try { if (decs.length) bandas = lines.map(([ly, x1, x2]) => { const y = Y(ly) - 2 * T - 6, x = X(x1), w = Math.round((x2 - x1) * T); return [y, x, w, g.getImageData(x, y, w, BH).data]; }); } catch (e) { bandas = []; }
  for (const d of decs) d.fn(g, X, Y, add);
  // lo que la decoración a mano pintó en una pared queda ocupado: ahí no se cuelga nada más
  for (const [y, x, w, antes] of bandas) { const ahora = g.getImageData(x, y, w, BH).data; let ini = null;
    for (let i = 0; i <= w; i++) { let cambia = false; for (let r = 0; i < w && r < BH && !cambia; r++) { const o = (r * w + i) * 4; cambia = antes[o] !== ahora[o] || antes[o + 1] !== ahora[o + 1] || antes[o + 2] !== ahora[o + 2]; }
      if (cambia && ini === null) ini = i; if (!cambia && ini !== null) { ocupado.push([x + ini - 6, x + i + 6, y + 6]); ini = null; } } }
  // una puerta en el borde de arriba es una puerta en la cara de la pared; abajo, un umbral; a los lados, un hueco en el muro
  sc.addDoor = (x, y, o, len, side, lbl) => { let r, look; const esc = String(lbl || '').startsWith('esc:');
    if (esc && side === 'N') { const top = Y(y) - 2 * T; escalones(g, X(x), len * T, top + 4, Y(y), true); r = [X(x) - 4, Y(y) - 6, len * T + 8, 0.9 * T]; look = 'up'; }
    else if (String(lbl || '').startsWith('pas:') && side === 'N') { const top = Y(y) - 2 * T, x0 = X(x) - 6, w = len * T + 12; g.fillStyle = '#2a160c'; g.fillRect(x0, top + 2, w, 2 * T - 2); // la estantería que es puerta
      for (let k = 0; k < 4; k++) { const yy = top + 6 + k * 14; g.fillStyle = '#4a2c18'; g.fillRect(x0 + 2, yy + 11, w - 4, 3); for (let bx = x0 + 3; bx < x0 + w - 4; bx += 4) { g.fillStyle = ['#6a1e24', '#24407a', '#2a5a3a', '#8a6420', '#5a3a6a'][(bx + k * 3) % 5]; g.fillRect(bx, yy + 1 + (bx % 3), 3, 10 - (bx % 3)); } }
      r = [X(x) - 4, Y(y) - 6, len * T + 8, 0.9 * T]; look = 'up'; }
    else if (esc && side === 'S') { escalones(g, X(x), len * T, Y(y) - 0.8 * T, Y(y) + WALL, false); r = [X(x) - 6, Y(y) - 0.9 * T, len * T + 12, 0.9 * T + 4]; look = 'down'; }
    else if (side === 'N') { const x0 = X(x) + (len * T - 32) / 2, top = Y(y) - 2 * T; put(g, R.door[b.id === 'casa' ? 'verde' : 'marron'], x0, top + 2 * T - 48); g.fillStyle = '#2a1a12'; g.fillRect(x0 - 2, top + 2 * T - 50, 36, 2); r = [X(x) - 4, Y(y) - 6, len * T + 8, 0.9 * T]; look = 'up'; }
    else if (side === 'S') { const x0 = X(x), w = len * T, yy = Y(y); g.fillStyle = '#7a6a58'; g.fillRect(x0, yy, w, WALL); g.fillStyle = '#9a3a2a'; g.fillRect(x0 + 2, yy - 14, w - 4, 12); g.fillStyle = '#b8503a'; g.fillRect(x0 + 4, yy - 12, w - 8, 8); r = [x0 - 6, yy - 0.9 * T, w + 12, 0.9 * T + 4]; look = 'down'; }
    else { const leftWall = side === 'O', px = leftWall ? X(x) - WALL : X(x), y0 = Y(y), hh = Y(y + len) - Y(y); g.fillStyle = '#3a2418'; g.fillRect(px, y0, WALL, hh); g.fillStyle = '#7a5030'; g.fillRect(px + 2, y0 + 2, WALL - 4, hh - 4); r = leftWall ? [X(x), y0, 0.9 * T, hh] : [X(x) - 0.9 * T, y0, 0.9 * T, hh]; look = leftWall ? 'left' : 'right'; }
    const d = { r, look, args: [x, y, o, len, side], lbl }; doors.push(d); return d; };
  sc.doorArrival = (x, y, o, len, side) => side === 'N' ? [[X(x + len / 2), Y(y) + 0.8 * T], 'down'] : side === 'S' ? [[X(x + len / 2), Y(y) - 0.7 * T], 'up'] : side === 'O' ? [[X(x) + 0.8 * T, Y(y + len / 2) + 6], 'right'] : [[X(x) - 0.8 * T, Y(y + len / 2) + 6], 'left'];
  Object.assign(sc, { ocupado, lines, canvas: c, w: W, h: H, blocks, items, fires, lights, doors, X, Y, area: [WALL, 0, W - 2 * WALL, H - WALL] });
}
// cada etiqueta de la planta se dibuja con su pieza LPC, apoyada en la base de su caja
function furniture(bid, label, [x, y, w, h], items, blocks, fires, g) {
  const L = label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), cx = x + w / 2, by = y + h, add = (r, px, py, solid = true, key) => { items.push({ img: r, x: Math.round(px), y: Math.round(py), key: key ?? py + r[4] }); if (solid) blocks.push([px + 3, py + r[4] * .45, r[3] - 6, r[4] * .55]); };
  const flat = (fn) => fn(g);
  if (L.startsWith('alfombra')) return flat(gg => nine(gg, R.rug, 16, x, y, w, h));
  if (L.startsWith('trampilla')) return flat(gg => { gg.fillStyle = '#3a2418'; gg.fillRect(x, y, 30, 30); gg.fillStyle = '#7a5030'; gg.fillRect(x + 2, y + 2, 26, 26); gg.fillStyle = '#5a3a22'; for (let i = 8; i < 28; i += 7) gg.fillRect(x + 2, y + i, 26, 1); gg.strokeStyle = '#8a8a96'; gg.lineWidth = 2; gg.beginPath(); gg.arc(x + 15, y + 22, 4, 0, 7); gg.stroke(); });
  if (L.startsWith('mapa')) return flat(gg => { gg.fillStyle = '#e8d6a8'; gg.fillRect(x, y - 30, w, 26); gg.fillStyle = '#b89a66'; gg.fillRect(x, y - 5, w, 1); gg.fillStyle = '#7a5a3a'; for (let i = 0; i < 5; i++) gg.fillRect(x + 6 + i * (w - 12) / 5, y - 24 + (i % 2) * 8, 8, 1); gg.fillStyle = '#c8402e'; gg.fillRect(x + w - 14, y - 16, 4, 4); });
  if (L.startsWith('tu cama') || L.startsWith('cama de corso') || L.startsWith('cama del farero') || (L === 'cama' && bid === 'brin')) return add(R.bedA, cx - 24, by - 71 - 6);
  if (L === 'cama') return add(R.bedM, cx - 24, by - 82 - 4);
  if (L.startsWith('silla') || L.startsWith('mecedora')) return add(R.chairFront, cx - 13, by - 36);
  if (L.startsWith('comoda')) { add(R.dresser, cx - 32, by - 50); items.push({ fn: gg => { gg.fillStyle = '#5a3a24'; gg.fillRect(cx - 24, by - 54, 16, 5); gg.fillStyle = '#3a2418'; gg.fillRect(cx - 24, by - 50, 16, 1); }, key: by + 1 }); return; }
  if (L.startsWith('cofre') || L.startsWith('baul')) { items.push({ fn: gg => { gg.fillStyle = '#4a2c1c'; gg.fillRect(cx - 15, by - 18, 30, 18); gg.fillStyle = '#6a4228'; gg.fillRect(cx - 15, by - 18, 30, 6); gg.fillStyle = '#8a8a9a'; gg.fillRect(cx - 15, by - 13, 30, 1); gg.fillRect(cx - 11, by - 18, 2, 18); gg.fillRect(cx + 9, by - 18, 2, 18); gg.fillStyle = '#e6c25e'; gg.fillRect(cx - 2, by - 10, 4, 4); gg.strokeStyle = '#2a1a12'; gg.strokeRect(cx - 14.5, by - 17.5, 29, 17); }, key: by }); blocks.push([cx - 15, by - 14, 30, 14]); return; }
  if (L === 'estante' || L.startsWith('libros')) { for (let px = x; px + 30 <= x + w + 4; px += 32) add(R.books, px, by - 64); return; }
  if (L.startsWith('botellero')) { let i = 0; for (let px = x; px + 30 <= x + w + 4; px += 32) add(i++ % 2 ? R.dishes : R.books, px, by - 64 + 8); return; }
  if (L.startsWith('mesita')) { add(R.smallTable, cx - 16, by - 30); items.push({ fn: gg => { gg.fillStyle = '#f4ecd8'; gg.fillRect(cx - 2, by - 38, 4, 7); gg.fillStyle = '#ffd25a'; gg.fillRect(cx - 1, by - 41, 2, 3); }, key: by + 1 }); fires.push({ x: cx, y: by - 38, r: 40, kind: 'vela' }); return; }
  if (L.startsWith('juguetes')) { add(R.crate, cx - 17, by - 33); items.push({ fn: gg => { gg.fillStyle = '#8a5a34'; gg.fillRect(cx + 14, by - 30, 3, 24); gg.fillRect(cx + 9, by - 25, 13, 3); }, key: by + 1 }); return; }
  if (L.startsWith('fogon y pila')) return add(R.kitchen, cx - 64, by - 64);
  if (L.startsWith('fogon')) return add(R.stoveTop, cx - 48, by - 64);
  if (L.startsWith('alacena') || L.startsWith('despensa') || L.startsWith('remedios')) return add(R.dishes, cx - 16, by - 64);
  if (L.startsWith('chimenea')) { add(R.fireplace, cx - 36, by - 70); items.push({ img: R.flame, x: cx - 15, y: by - 70 + 32, key: by + 1 }); fires.push({ x: cx, y: by - 24, r: 150, kind: 'fuego' }); return; }
  if (L.startsWith('mesa') && w > h * 1.3) { items.push({ img: R.chairFront, x: cx - 34, y: y - 22, key: y + 14 }, { img: R.chairFront, x: cx + 8, y: y - 22, key: y + 14 }); add(R.longTable, cx - 40, by - 42); items.push({ img: R.plate, x: cx - 26, y: by - 36, key: by + 1 }, { img: R.plate, x: cx + 6, y: by - 36, key: by + 1 }, { img: R.fish, x: cx - 12, y: by - 30, key: by + 2 }, { img: R.chairBack, x: cx - 34, y: by - 8, key: by + 18 }, { img: R.chairBack, x: cx + 8, y: by - 8, key: by + 18 }); return; }
  if (L.startsWith('mesa') || L.startsWith('rincon')) { add(R.rtable, cx - 16, by - 34); items.push({ img: R.stool, x: cx - 40, y: by - 32, key: by - 2 }, { img: R.stool, x: cx + 16, y: by - 32, key: by - 2 }, { fn: gg => { gg.fillStyle = '#e6c25e'; gg.fillRect(cx - 6, by - 36, 6, 7); gg.fillStyle = '#fff6dc'; gg.fillRect(cx - 6, by - 37, 6, 2); }, key: by - 1 }); blocks.push([cx - 40, by - 14, 80, 14]); fires.push({ x: cx, y: by - 30, r: L.startsWith('rincon') ? 40 : 70, kind: 'vela' }); return; }
  if (L.startsWith('banco de aparejos')) { add(R.longTable, cx - 40, by - 42); items.push({ img: R.fish, x: cx - 20, y: by - 38, key: by + 1 }, { fn: gg => { gg.strokeStyle = '#b89a6a'; for (let i = 0; i < 6; i++) { gg.beginPath(); gg.moveTo(cx + 2 + i * 4, by - 40); gg.lineTo(cx + i * 4 + 6, by - 26); gg.stroke(); } }, key: by + 1 }); return; }
  if (L.startsWith('banco')) return add(R.longTable, cx - 40, by - 42);
  if (L.startsWith('sacos')) return add(R.sacks, cx - 32, by - 63);
  if (L.startsWith('barriles')) { for (let px = x; px + 24 <= x + w + 4; px += 26) for (let py = by; py - 30 > y - 4; py -= 30) add(R.barrel, px, py - 36); return; }
  if (L.startsWith('barril')) return add(R.barrel, cx - 13, by - 36);
  if (L.startsWith('planta')) return add(R.plant, cx - 16, by - 57);
  if (L.startsWith('barra')) { items.push({ fn: gg => nine(gg, R.dresser, 14, x, by - h - 18, w, h + 18), key: by }); blocks.push([x, by - h - 4, w, h + 4]); items.push({ img: R.plate, x: x + 20, y: by - h - 14, key: by + 1 }, { fn: gg => { for (let i = 0; i < 4; i++) { gg.fillStyle = '#e6c25e'; gg.fillRect(x + 60 + i * 44, by - h - 16, 7, 8); gg.fillStyle = '#fff6dc'; gg.fillRect(x + 60 + i * 44, by - h - 17, 7, 2); } }, key: by + 1 }); return; }
  if (L.startsWith('taburetes')) { for (let px = x; px + 22 <= x + w; px += 34) add(R.stool, px, by - 32, true); return; }
  if (L.startsWith('tarima')) { items.push({ fn: gg => { gg.fillStyle = pat(gg, R.floorWood); gg.fillRect(x, y, w, h - 10); gg.fillStyle = 'rgba(255,230,180,.18)'; gg.fillRect(x, y, w, h - 10); gg.fillStyle = '#4a2c18'; gg.fillRect(x, by - 10, w, 10); gg.fillStyle = '#6a4228'; gg.fillRect(x, by - 10, w, 2); gg.strokeStyle = '#2a1a12'; gg.strokeRect(x + .5, y + .5, w - 1, h - 1); }, key: y }); items.push({ img: R.stool, x: cx - 12, y: y + 10, key: y + 42 }); blocks.push([x, by - 12, w, 12]); return; }
  if (L.startsWith('estufa')) { add(R.stove, cx - 16, by - 66); fires.push({ x: cx, y: by - 30, r: 70, kind: 'fuego' }); return; }
  if (L.startsWith('redes')) return flat(gg => { gg.fillStyle = '#9a8460'; gg.beginPath(); gg.ellipse(cx, by - 12, w / 2 - 4, 12, 0, 0, 7); gg.fill(); gg.strokeStyle = '#6a5a40'; for (let i = -w / 2; i < w / 2; i += 5) { gg.beginPath(); gg.moveTo(cx + i, by - 22); gg.lineTo(cx + i + 6, by - 2); gg.stroke(); } for (const dx of [-14, 6, 18]) { gg.fillStyle = '#c8402e'; gg.beginPath(); gg.arc(cx + dx, by - 12, 3, 0, 7); gg.fill(); } });
  if (L.startsWith('canas')) return flat(gg => { for (let i = 0; i < 3; i++) { gg.strokeStyle = i ? '#9a6a40' : '#c8a070'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(cx - 4 + i * 4, by); gg.lineTo(cx - 8 + i * 6, y - 20); gg.stroke(); } });
  if (L === 'estantes') { let i = 0; for (let px = x; px + 28 <= x + w + 4; px += 32) { const r = [R.dishes, R.jars, R.dishes, R.sacks][i++ % 4]; add(r, px + (32 - r[3]) / 2, by - r[4] + 8); } return; }
  if (L.startsWith('cajas')) { for (let px = x; px + 30 <= x + w + 4; px += 34) for (let py = by; py - 30 > y - 6; py -= 30) add(R.crate, px, py - 33); return; }
  if (L.startsWith('lonas')) return add(R.sacks, cx - 32, by - 63);
  if (L.startsWith('sogas')) return flat(gg => { for (let k = 0; k < 3; k++) { gg.strokeStyle = k % 2 ? '#a88a5a' : '#c8a870'; gg.lineWidth = 3; gg.beginPath(); gg.ellipse(cx, by - 12 - k * 5, w / 2 - 6 - k * 3, 7, 0, 0, 7); gg.stroke(); } });
  if (L.startsWith('mostrador')) { items.push({ fn: gg => nine(gg, R.dresser, 14, x, by - h - 18, w, h + 18), key: by }); blocks.push([x, by - h - 4, w, h + 4]); return; }
  if (L.startsWith('camilla')) return add(R.bedA, cx - 24, by - 71 - 6);
  if (L.startsWith('biombo')) { items.push({ fn: gg => { for (let k = 0; k < 3; k++) { const py = y + k * h / 3; gg.fillStyle = '#5a3a24'; gg.fillRect(cx - 4, py, 8, h / 3 - 1); gg.fillStyle = '#efe4cc'; gg.fillRect(cx - 3, py + 2, 6, h / 3 - 5); } }, key: by }); blocks.push([cx - 5, y, 10, h]); return; }
  if (L.startsWith('escritorio')) return add(R.desk, cx - 32, by - 64);
  if (L.startsWith('escalera')) { items.push({ fn: gg => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; gg.fillStyle = k % 2 ? '#8a8478' : '#a8a296'; gg.beginPath(); gg.moveTo(cx, y + h / 2); gg.arc(cx, y + h / 2, w / 2, a, a + Math.PI / 4); gg.fill(); } gg.fillStyle = '#5a5448'; gg.beginPath(); gg.arc(cx, y + h / 2, 6, 0, 7); gg.fill(); gg.strokeStyle = '#2a1a12'; gg.beginPath(); gg.arc(cx, y + h / 2, w / 2, 0, 7); gg.stroke(); }, key: by }); blocks.push([x + 4, y + 4, w - 8, h - 8]); return; }
  if (L.startsWith('artesa')) { add(R.longTable, cx - 40, by - 42); items.push({ fn: gg => { gg.fillStyle = '#f4ecd8'; gg.beginPath(); gg.ellipse(cx, by - 34, 18, 5, 0, 0, 7); gg.fill(); }, key: by + 1 }); return; }
  if (L.startsWith('horno')) { add(R.fireplace, cx - 36, by - 70); items.push({ img: R.flame, x: cx - 15, y: by - 38, key: by + 1 }); fires.push({ x: cx, y: by - 24, r: 120, kind: 'fuego' }); return; }
  if (L === 'pan') { add(R.crate, cx - 17, by - 33); items.push({ fn: gg => { for (let k = 0; k < 4; k++) { gg.fillStyle = '#c88a3a'; gg.beginPath(); gg.ellipse(cx - 10 + k * 7, by - 32, 5, 3, 0, 0, 7); gg.fill(); gg.fillStyle = '#e8b86a'; gg.fillRect(cx - 12 + k * 7, by - 34, 3, 1); } }, key: by + 1 }); return; }
  // sin pieza todavía: un bulto neutro para no dejar el hueco
  items.push({ fn: gg => { gg.fillStyle = '#6a4228'; gg.fillRect(x, y, w, h); gg.strokeStyle = '#2a1a12'; gg.strokeRect(x + .5, y + .5, w - 1, h - 1); }, key: by }); blocks.push([x, y, w, h]);
}
// ---------- vida: humo, gaviotas, mariposas, una ardilla, luciérnagas y el haz del faro ----------
function vida(g, [cx, cy], now, VW, VH, h, fase) {
  const t = now / 1000, inV = (x, y, m = 40) => x > cx - m && x < cx + VW + m && y > cy - m && y < cy + VH + m, night = isNight(h);
  // humo de las chimeneas: bocanadas que suben, se abren y se las lleva el viento
  for (const s of WORLD.doors) { if (!s.chim) continue; const [x0, y0] = s.chim; if (!inV(x0, y0, 120)) continue;
    for (let k = 0; k < 9; k++) { const a = ((t * .22 + k / 9) % 1), x = x0 + a * 26 + Math.sin(t * 1.3 + k) * 3 * a, y = y0 - a * 70, r = 3 + a * 9;
      g.fillStyle = `rgba(${night ? '120,120,140' : '235,235,240'},${(1 - a) * .45})`; g.beginPath(); g.arc(x - cx, y - cy, r, 0, 7); g.fill(); } }
  // mariposas de día cerca de las flores, luciérnagas de noche
  const [bx0, by0, bx1, by1] = WORLD.bbox;
  for (let i = 0; i < 14; i++) { const hx = (bx0 + 2 + hash(i, 1, 61) * (bx1 - bx0 - 4)) * T, hy = (by0 + 4 + hash(i, 2, 61) * (by1 - by0 - 8)) * T; if (!inPoly([hx, hy], WORLD.land) || !inV(hx, hy)) continue;
    if (!night && h > 7 && h < 18.5 && i < 8) { const x = hx + Math.sin(t * .7 + i) * 26 + Math.sin(t * 2.3 + i * 2) * 6, y = hy + Math.cos(t * .5 + i) * 14 + Math.sin(t * 3.1 + i) * 4 - 14, fl = Math.sin(t * 22 + i) > 0, col = ['#fff6dc', '#ffd85a', '#e8a0ff', '#9ad8ff'][i % 4];
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.round(x - cx - 1), Math.round(y - cy + 16), 3, 1); g.fillStyle = col; if (fl) { g.fillRect(Math.round(x - cx - 3), Math.round(y - cy - 1), 2, 3); g.fillRect(Math.round(x - cx + 2), Math.round(y - cy - 1), 2, 3); } else { g.fillRect(Math.round(x - cx - 1), Math.round(y - cy - 2), 1, 3); g.fillRect(Math.round(x - cx + 1), Math.round(y - cy - 2), 1, 3); }
      g.fillStyle = '#2a1a12'; g.fillRect(Math.round(x - cx), Math.round(y - cy - 1), 1, 3); }
    if (night) { const x = hx + Math.sin(t * .4 + i * 3) * 30, y = hy + Math.cos(t * .33 + i) * 20 - 10, on = (Math.sin(t * 2 + i * 1.7) + 1) / 2; g.fillStyle = `rgba(220,255,140,${on * .9})`; g.fillRect(Math.round(x - cx), Math.round(y - cy), 2, 2); g.fillStyle = `rgba(220,255,140,${on * .2})`; g.beginPath(); g.arc(x - cx + 1, y - cy + 1, 5, 0, 7); g.fill(); } }
  // una ardilla que sube por el tronco de un árbol cada tanto
  if (!night) for (let i = 0; i < WORLD.trees.length; i += 7) { const [tx, ty] = WORLD.trees[i]; if (!inV(tx, ty, 80)) continue; const per = 9 + (i % 5), ph = ((t + i * 1.7) % per) / per; if (ph > .45) continue;
    const k = ph / .45, x = tx - cx + 3 + (k < .2 ? (1 - k / .2) * 30 : 0), y = ty - cy - 6 - (k < .2 ? 0 : (k - .2) / .8 * 46); const up = k >= .2, f = Math.floor(t * 12) % 2;
    g.fillStyle = '#7a4a22'; if (up) { g.fillRect(x - 2, y - 5, 4, 7); g.fillRect(x - 1, y - 7, 3, 2); g.fillStyle = '#a8703a'; g.fillRect(x - 4 - f, y - 2, 3, 5); g.fillRect(x - 5 - f, y - 5, 2, 4); }
    else { g.fillRect(x - 3, y - 3, 6, 3); g.fillRect(x - 5, y - 4, 2, 2); g.fillStyle = '#a8703a'; g.fillRect(x + 3, y - 7 + f, 3, 5); g.fillRect(x + 4, y - 9 + f, 2, 3); } g.fillStyle = '#1a1210'; g.fillRect(up ? x : x - 5, up ? y - 7 : y - 4, 1, 1); }
  // gaviotas sobre el mar y la costa, con su sombra
  for (let i = 0; i < 5; i++) { const R0 = 140 + i * 40, x = (6 + i * 9) * T + Math.cos(t * (.18 + i * .03) + i) * R0, y = (14 + (i % 3) * 9) * T + Math.sin(t * (.18 + i * .03) + i) * R0 * .5; if (!inV(x, y, 60)) continue;
    const fl = Math.sin(t * 7 + i * 2), X = Math.round(x - cx), Y = Math.round(y - cy - 60);
    g.fillStyle = 'rgba(0,20,40,.18)'; g.fillRect(X - 4, Y + 70, 9, 2);
    g.fillStyle = '#2a2a33'; g.fillRect(X - 5, Y - (fl > 0 ? 2 : 0), 4, 1); g.fillRect(X + 2, Y - (fl > 0 ? 2 : 0), 4, 1); g.fillStyle = '#f4f6fa'; g.fillRect(X - 4, Y - (fl > 0 ? 1 : -1), 3, 1); g.fillRect(X + 2, Y - (fl > 0 ? 1 : -1), 3, 1); g.fillRect(X - 1, Y, 3, 2); g.fillStyle = '#f0a030'; g.fillRect(X + 2, Y + 1, 1, 1); }
  // haz del faro de noche: un cono que barre el mar
  const fa = WORLD.doors.find(s => s.lantern && s.b.ext.redondo); if (night && fa) { const [lx, ly] = fa.lantern, a = t * .7, gr = g.createRadialGradient(lx - cx, ly - cy, 4, lx - cx, ly - cy, 700);
    gr.addColorStop(0, 'rgba(255,240,170,.35)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.moveTo(lx - cx, ly - cy); g.arc(lx - cx, ly - cy, 700, a - .12, a + .12); g.closePath(); g.fill(); g.restore(); }
}
// ---------- barcos: de perfil, como las fachadas, con proa al este ----------
// estilo 'pirata' (casco negro, velas negras con la medusa) o 'marina' (casco blanco y azul, velas con la gaviota)
function barcoCanvas(estilo, L = 300) {
  const K = estilo === 'corneja', MC = estilo === 'mercante', P = estilo === 'pirata' || K, W = L + 70, H = 320, [c, g] = mkCanvas(W, H), O = '#120c0e', wl = H - 40, x0 = 10, x1 = x0 + L;
  const C = MC ? { casco: ['#4a2e1a', '#6a4428', '#8a5c36'], franja: '#d8c8a0', vela: ['#cfc2a4', '#e2d6ba', '#f0e6cc'], marca: '#d8b04a', bandera: '#3f6a44', luz: '#ffcf6a' } : K ? { casco: ['#24242c', '#34343e', '#464652'], franja: '#7a2a2a', vela: ['#3a3a44', '#4c4c58', '#5e5e6a'], marca: '#e8e2d8', bandera: '#141014', luz: '#ffcf6a' } : P ? { casco: ['#1a1416', '#2a2024', '#3a2e32'], franja: '#8a6a2a', vela: ['#1e1a1e', '#2e282e', '#3e363e'], marca: '#e8e2d8', bandera: '#141014', luz: '#ffcf6a' }
    : { casco: ['#d8dce4', '#eef2f6', '#ffffff'], franja: '#2f4f9a', vela: ['#d8dce4', '#eef0f4', '#ffffff'], marca: '#2f4f9a', bandera: '#2f4f9a', luz: '#ffe8a8' };
  // reflejo y sombra en el agua
  g.fillStyle = 'rgba(0,15,35,.35)'; g.beginPath(); g.ellipse(x0 + L / 2 + 6, wl + 14, L / 2 + 14, 16, 0, 0, 7); g.fill();
  // casco: línea de cubierta, popa alta, proa que sube
  const hull = [[x0, wl - 62], [x0 + 46, wl - 62], [x0 + 52, wl - 44], [x1 - 40, wl - 46], [x1, wl - 60], [x1 + 6, wl - 50], [x1 - 20, wl - 6], [x0 + 36, wl + 2], [x0 + 8, wl - 10]];
  poly(g, hull); g.fillStyle = O; g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke();
  g.save(); poly(g, hull); g.clip();
  const gr = g.createLinearGradient(0, wl - 62, 0, wl + 2); gr.addColorStop(0, C.casco[2]); gr.addColorStop(.35, C.casco[1]); gr.addColorStop(1, C.casco[0]); g.fillStyle = gr; g.fillRect(x0, wl - 70, L + 10, 80);
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let y = wl - 56; y < wl; y += 6) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 + 8, y + (y - wl) * .04); g.stroke(); }
  for (let k = 0; k < 40; k++) { const px = x0 + hash(k, 1, 51) * L, py = wl - 50 + hash(k, 2, 51) * 46; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py, 1, 4); }
  g.fillStyle = C.franja; g.fillRect(x0, wl - 40, L + 10, 4); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x0, wl - 40, L + 10, 1);
  g.fillStyle = P || MC ? '#3a5a3a' : '#7a2a2a'; g.fillRect(x0, wl - 6, L + 10, 10); // obra viva
  g.restore();
  // cañoneras
  for (let k = 0, nk = K ? 3 : MC ? 2 : 7; k < nk; k++) { const px = x0 + 66 + k * (L - 120) / Math.max(1, nk - 1), py = wl - 31; g.fillStyle = O; g.fillRect(px - 5, py - 4, 10, 9); g.fillStyle = P || MC ? '#5a2a1a' : '#24304a'; g.fillRect(px - 4, py - 3, 8, 7); g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(px, py + 1, 2.4, 0, 7); g.fill(); }
  // castillo de popa con ventanas encendidas
  g.fillStyle = O; g.fillRect(x0 - 2, wl - 86, 56, 26); g.fillStyle = C.casco[1]; g.fillRect(x0, wl - 84, 52, 22); g.fillStyle = C.franja; g.fillRect(x0, wl - 84, 52, 3);
  for (let k = 0; k < 3; k++) { g.fillStyle = O; g.fillRect(x0 + 6 + k * 15, wl - 78, 9, 9); g.fillStyle = C.luz; g.fillRect(x0 + 7 + k * 15, wl - 77, 7, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x0 + 7 + k * 15, wl - 77, 2, 3); }
  for (let px = x0 + 54; px < x1 - 30; px += 7) { g.fillStyle = O; g.fillRect(px, wl - 54, 2, 8); } g.fillStyle = O; g.fillRect(x0 + 52, wl - 56, L - 84, 2); // borda
  // bauprés y mascarón
  g.strokeStyle = O; g.lineWidth = 4; g.beginPath(); g.moveTo(x1 - 6, wl - 54); g.lineTo(x1 + 56, wl - 84); g.stroke(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.stroke();
  if (P) { g.fillStyle = '#d8d0b8'; g.beginPath(); g.arc(x1 + 4, wl - 46, 5, 0, 7); g.fill(); g.strokeStyle = '#d8d0b8'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x1 + 2 + k, wl - 42); g.quadraticCurveTo(x1 + 8 + k * 2, wl - 30, x1 + k * 3, wl - 24); g.stroke(); } }
  else if (MC) { g.fillStyle = O; g.beginPath(); g.ellipse(x1 + 6, wl - 47, 9, 6, -.3, 0, 7); g.fill(); g.fillStyle = '#6a8a4a'; g.beginPath(); g.ellipse(x1 + 6, wl - 47, 7, 4.5, -.3, 0, 7); g.fill(); g.fillStyle = O; g.fillRect(x1 + 9, wl - 50, 2, 2); }
  else { g.fillStyle = '#f4f6fa'; g.beginPath(); g.moveTo(x1 - 2, wl - 50); g.lineTo(x1 + 14, wl - 56); g.lineTo(x1 + 4, wl - 44); g.fill(); g.fillStyle = '#f0a030'; g.fillRect(x1 + 12, wl - 56, 4, 2); }
  // mástiles, vergas y velas
  const masts = K ? [[x0 + L * .52, 190]] : [[x0 + 110, 200], [x0 + 210, 176]];
  g.strokeStyle = 'rgba(30,20,20,.75)'; g.lineWidth = 1; for (const [mx, mh] of masts) for (const tx of [x0 + 20, x1 + 50, mx - 60, mx + 60]) { g.beginPath(); g.moveTo(mx, wl - 50 - mh + 14); g.lineTo(tx, tx === x1 + 50 ? wl - 82 : wl - 54); g.stroke(); }
  for (const [mx, mh] of masts) { const top = wl - 50 - mh;
    g.fillStyle = O; g.fillRect(mx - 3, top, 6, mh); g.fillStyle = '#6a4a2a'; g.fillRect(mx - 2, top, 4, mh); g.fillStyle = '#8a6a3a'; g.fillRect(mx - 2, top, 1, mh);
    g.fillStyle = O; g.fillRect(mx - 9, top + 18, 18, 5); // cofa
    for (const [yy, ww, hh] of [[top + 30, 104, 58], [top + 96, 128, 66]]) {
      g.fillStyle = O; g.fillRect(mx - ww / 2 - 2, yy - 3, ww + 4, 5);
      g.beginPath(); g.moveTo(mx - ww / 2, yy); g.lineTo(mx + ww / 2, yy); g.quadraticCurveTo(mx + ww / 2 + 8, yy + hh / 2, mx + ww / 2 - 4, yy + hh); g.quadraticCurveTo(mx, yy + hh + 10, mx - ww / 2 + 4, yy + hh); g.quadraticCurveTo(mx - ww / 2 - 8, yy + hh / 2, mx - ww / 2, yy); g.closePath();
      g.fillStyle = O; g.lineWidth = 3; g.strokeStyle = O; g.stroke(); const sg = g.createLinearGradient(mx - ww / 2, 0, mx + ww / 2, 0); sg.addColorStop(0, C.vela[0]); sg.addColorStop(.35, C.vela[2]); sg.addColorStop(1, C.vela[1]); g.fillStyle = sg; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(mx - ww / 2 + k * ww / 4, yy + 2); g.quadraticCurveTo(mx - ww / 2 + k * ww / 4 + 3, yy + hh / 2, mx - ww / 2 + k * ww / 4, yy + hh); g.stroke(); }
      if (MC) for (let k = 0; k < 3; k++) { const px = mx - ww / 2 + 12 + hash(k, mx, 5) * (ww - 34), py = yy + 8 + hash(mx, k, 6) * (hh - 26); g.fillStyle = 'rgba(120,90,50,.28)'; g.fillRect(px, py, 14 + k * 3, 11); g.strokeStyle = 'rgba(90,60,30,.5)'; g.setLineDash([2, 2]); g.strokeRect(px + .5, py + .5, 13 + k * 3, 10); g.setLineDash([]); }
      if (P) for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(mx - ww / 2 + 10 + hash(k, mx, 3) * (ww - 20), yy + hh - 6 - hash(k, 2, mx) * 10, 3, 6); } } }
  // emblema en la vela grande
  const [ex, eh] = masts[0], ey = wl - 50 - eh + 96 + 30;
  if (K || MC) { /* la balandra y el mercante no llevan emblema */ } else if (P) { g.fillStyle = C.marca; g.beginPath(); g.ellipse(ex, ey - 6, 15, 11, 0, Math.PI, 0); g.fill(); g.fillRect(ex - 15, ey - 6, 30, 3); g.strokeStyle = C.marca; g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const sx = ex - 12 + k * 5; g.beginPath(); g.moveTo(sx, ey - 3); g.bezierCurveTo(sx - 5, ey + 8, sx + 6, ey + 14, sx + (k % 2 ? 4 : -4), ey + 22); g.stroke(); }
    g.fillStyle = '#1e1a1e'; g.fillRect(ex - 7, ey - 11, 4, 3); g.fillRect(ex + 3, ey - 11, 4, 3); }
  else { g.fillStyle = C.marca; g.beginPath(); g.moveTo(ex - 24, ey - 6); g.quadraticCurveTo(ex - 10, ey - 18, ex, ey - 6); g.quadraticCurveTo(ex + 10, ey - 18, ex + 24, ey - 6); g.quadraticCurveTo(ex + 10, ey - 12, ex, ey); g.quadraticCurveTo(ex - 10, ey - 12, ex - 24, ey - 6); g.fill();
    g.font = '900 15px Georgia, serif'; g.textAlign = 'center'; g.fillText('MARINE', ex, ey + 20); const [ex2, eh2] = masts[1]; g.fillText('MARINE', ex2, wl - 50 - eh2 + 96 + 40); }
  // banderas en lo alto
  if (!K) for (const [mx, mh] of masts) { const top = wl - 50 - mh; g.fillStyle = O; g.fillRect(mx - 1, top - 16, 2, 18); g.fillStyle = C.bandera; g.beginPath(); g.moveTo(mx + 1, top - 16); g.lineTo(mx + 26, top - 13); g.lineTo(mx + 22, top - 8); g.lineTo(mx + 27, top - 3); g.lineTo(mx + 1, top - 4); g.fill();
    g.fillStyle = P || MC ? C.marca : '#ffffff'; g.beginPath(); g.arc(mx + 11, top - 10, MC ? 3.5 : 2.5, 0, 7); g.fill(); }
  // espuma en la línea de flotación
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 26; k++) g.fillRect(x0 + 30 + k * (L - 40) / 25 + hash(k, 1, 61) * 6, wl + 1 + hash(k, 2, 61) * 3, 4 + hash(k, 3, 61) * 5, 1);
  return { canvas: c, ox: x0, wl };
}
// coloca un barco: x, y es la proa-popa a la altura de la línea de flotación (en píxeles del mundo)
function barcoSprite(estilo, x, y, L) { const b = barcoCanvas(estilo, L); return { canvas: b.canvas, x: x - b.ox, y: y - b.wl, key: y + 4, barco: true }; }

// ---------- vallas de madera hechas a medida: estacas con punta, dos travesaños y sombra ----------
const VALLA = ['#2a1a10', '#5a3a22', '#7a5030', '#9a6a40'];
function valla(len) { const w = Math.round(len) + 6, [c, g] = mkCanvas(w, 32), O = VALLA[0];
  g.fillStyle = 'rgba(20,12,6,.25)'; g.fillRect(2, 28, w - 4, 3);
  for (const ry of [11, 20]) { g.fillStyle = O; g.fillRect(1, ry - 1, w - 2, 6); g.fillStyle = VALLA[1]; g.fillRect(2, ry, w - 4, 4); g.fillStyle = VALLA[2]; g.fillRect(2, ry, w - 4, 1); }
  const n = Math.max(2, Math.round(len / 14)); for (let k = 0; k <= n; k++) { const px = Math.round(3 + k * (len / n)) - 2; g.fillStyle = O; g.beginPath(); g.moveTo(px - 1, 29); g.lineTo(px - 1, 6); g.lineTo(px + 2.5, 2); g.lineTo(px + 6, 6); g.lineTo(px + 6, 29); g.fill();
    g.fillStyle = VALLA[2]; g.fillRect(px, 6, 5, 22); g.fillStyle = VALLA[3]; g.fillRect(px, 6, 1, 22); g.fillStyle = VALLA[1]; g.fillRect(px + 4, 6, 1, 22); g.fillStyle = VALLA[2]; g.beginPath(); g.moveTo(px, 6); g.lineTo(px + 2.5, 3); g.lineTo(px + 5, 6); g.fill(); }
  return c; }
let _poste, _posteG;
function postePerfil() { if (_poste) return _poste; const [c, g] = mkCanvas(8, 30); g.fillStyle = 'rgba(20,12,6,.25)'; g.fillRect(0, 26, 8, 3); g.fillStyle = VALLA[0]; g.fillRect(1, 4, 6, 24); g.fillStyle = VALLA[2]; g.fillRect(2, 5, 4, 22); g.fillStyle = VALLA[3]; g.fillRect(2, 5, 1, 22);
  g.fillStyle = VALLA[1]; g.fillRect(2, 12, 4, 3); g.fillRect(2, 20, 4, 3); g.fillStyle = VALLA[0]; g.fillRect(2, 2, 4, 3); return _poste = c; }
function posteGrande() { if (_posteG) return _posteG; const [c, g] = mkCanvas(10, 36); g.fillStyle = VALLA[0]; g.fillRect(0, 2, 10, 32); g.fillStyle = VALLA[1]; g.fillRect(1, 4, 8, 29); g.fillStyle = VALLA[3]; g.fillRect(1, 4, 2, 29); g.fillStyle = '#c8a040'; g.fillRect(0, 0, 10, 4); g.fillStyle = VALLA[0]; g.fillRect(0, 4, 10, 1); return _posteG = c; }
// ---------- muralla de piedra (base de la Marina): caras al sur, almenas, portón y troneras con cañón ----------
const PIEDRA = ['#24242c', '#44444e', '#5e5e68', '#7c7c86', '#9a9aa2'];
function muroFrente(len, { H = 46, D = 14, troneras = [], almenas = 'frente' } = {}) {
  const AL = 8, [c, g] = mkCanvas(len, AL + D + H), y0 = AL, yf = AL + D, O = PIEDRA[0];
  // cara superior (adarve)
  g.fillStyle = PIEDRA[3]; g.fillRect(0, y0, len, D); g.fillStyle = PIEDRA[4]; g.fillRect(0, y0, len, 1); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < len; x += 12) g.fillRect(x, y0 + 1, 1, D - 1);
  // cara frontal: sillares en hileras alternas
  g.fillStyle = PIEDRA[1]; g.fillRect(0, yf, len, H);
  for (let r = 0, y = yf; y < yf + H; r++, y += 8) for (let x = (r % 2) * -8; x < len; x += 16) { const k = hash(x, y, 81); g.fillStyle = k < .15 ? PIEDRA[2] : k > .9 ? '#3a3a42' : PIEDRA[1]; g.fillRect(x + 1, y + 1, 14, 6); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 1, y + 1, 14, 1); }
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = yf; y < yf + H; y += 8) g.fillRect(0, y, len, 1);
  for (let x = 0; x < len; x += 3) { const k = hash(x, 7, 82); if (k > .55) { g.fillStyle = k > .8 ? 'rgba(70,110,50,.55)' : 'rgba(50,80,40,.4)'; g.fillRect(x, yf + H - 2 - k * 7, 2, 2 + k * 7); } } // musgo al pie
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, yf, len, 2); g.fillStyle = O; g.fillRect(0, yf + H - 1, len, 1);
  // almenas
  const ya = almenas === 'frente' ? yf - AL : y0 - AL + 2; for (let x = 2; x < len - 8; x += 18) { g.fillStyle = O; g.fillRect(x - 1, ya - 1, 12, AL + 2); g.fillStyle = PIEDRA[3]; g.fillRect(x, ya, 10, AL); g.fillStyle = PIEDRA[4]; g.fillRect(x, ya, 10, 1); }
  // troneras con la boca del cañón asomando
  for (const tx of troneras) { g.fillStyle = O; g.fillRect(tx - 10, yf + 12, 20, 16); g.fillStyle = '#121218'; g.fillRect(tx - 8, yf + 14, 16, 13); g.fillStyle = '#2c2c34'; g.beginPath(); g.arc(tx, yf + 21, 6, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; g.beginPath(); g.arc(tx, yf + 21, 3.5, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(tx - 5, yf + 16, 3, 1); }
  return c;
}
function muroLado(h, D = 14) { const [c, g] = mkCanvas(D + 8, h); g.fillStyle = PIEDRA[0]; g.fillRect(2, 0, D + 4, h); g.fillStyle = PIEDRA[3]; g.fillRect(4, 0, D, h); g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += 10) g.fillRect(4, y, D, 1); g.fillStyle = PIEDRA[4]; g.fillRect(4, 0, 1, h); return c; }
function pilar(alto) { const [c, g] = mkCanvas(28, alto + 26), O = PIEDRA[0]; g.fillStyle = O; g.fillRect(3, 14, 22, alto + 12); g.fillStyle = PIEDRA[2]; g.fillRect(5, 16, 18, alto + 8); g.fillStyle = PIEDRA[3]; g.fillRect(5, 16, 18, 4);
  for (let y = 24; y < alto + 22; y += 9) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(5, y, 18, 1); }
  g.fillStyle = O; g.fillRect(0, 8, 28, 8); g.fillStyle = PIEDRA[4]; g.fillRect(1, 9, 26, 5); g.fillStyle = O; g.fillRect(10, 0, 8, 9); g.fillStyle = '#ffd98a'; g.fillRect(12, 2, 4, 6); return c; }
function construirMuralla(o) {
  const x0 = o.x * T, y0 = o.y * T, x1 = (o.x + o.w) * T, y1 = (o.y + o.h) * T, gx0 = (o.puerta - 1) * T, gx1 = (o.puerta + 1) * T, D = 14, H = 46, alto = 8 + D + H;
  WORLD.sprites.push({ canvas: muroFrente(x1 - x0, { almenas: 'atras' }), x: x0, y: y0 - alto, key: y0 });
  const tro = (a, b) => (o.canones || []).map(cx => cx * T - a).filter(v => v > 10 && v < b - a - 10);
  WORLD.sprites.push({ canvas: muroFrente(gx0 - x0, { troneras: tro(x0, gx0) }), x: x0, y: y1 - alto, key: y1 + 2 });
  WORLD.sprites.push({ canvas: muroFrente(x1 - gx1, { troneras: tro(gx1, x1) }), x: gx1, y: y1 - alto, key: y1 + 2 });
  for (let y = y0; y < y1 - 4; y += 32) for (const x of [x0, x1 - D]) WORLD.sprites.push({ canvas: muroLado(Math.min(32, y1 - y), D), x: x - 4, y: y - H - D, key: y + Math.min(32, y1 - y) });
  for (const px of [gx0 - 14, gx1 - 14]) WORLD.sprites.push({ canvas: pilar(H + D), x: px, y: y1 - H - D - 26, key: y1 + 4 });
  WORLD.lamps.push([gx0, y1 - 20], [gx1, y1 - 20]);
  if (o.torres) for (const tx of [x0, x1]) { WORLD.sprites.push({ canvas: torreVigia(), x: tx - 32, y: y1 - 146, key: y1 + 6 }); WORLD.blocks.push([tx - 26, y1 - 30, 52, 34]); }
  WORLD.blocks.push([x0, y0 - D, x1 - x0, D + 4], [x0, y1 - D, gx0 - x0, D + 4], [gx1, y1 - D, x1 - gx1, D + 4], [x0, y0 - D, D, y1 - y0 + D], [x1 - D, y0 - D, D, y1 - y0 + D]);
}
// escalera de piedra pegada a la cara interior de la muralla (sube hacia el este)
function escaleraMuro(x, y) { const [c, g] = mkCanvas(84, 64); for (let k = 0; k < 6; k++) { const sx = 4 + k * 12, sy = 56 - k * 8; g.fillStyle = PIEDRA[0]; g.fillRect(sx - 1, sy - 1, 14, 64 - sy); g.fillStyle = PIEDRA[2]; g.fillRect(sx, sy, 12, 64 - sy); g.fillStyle = PIEDRA[4]; g.fillRect(sx, sy, 12, 2); }
  return { canvas: c, x: x - 42, y: y - 64, key: y }; }
// ---------- estatua de la plaza: tapada con lona, descubierta o hecha pedazos ----------
function estatuaCanvas(estado) { const [c, g] = mkCanvas(120, 190), O = '#1a1210', cx = 60, base = 182, BR = ['#4a321a', '#6e4c26', '#946a36', '#c09050', '#e0b878'];
  // pedestal de dos cuerpos con placa
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx + 4, base - 2, 44, 9, 0, 0, 7); g.fill();
  const bloque = (w, h, y) => { g.fillStyle = O; g.fillRect(cx - w / 2 - 1, y - h - 1, w + 2, h + 2); g.fillStyle = PIEDRA[2]; g.fillRect(cx - w / 2, y - h, w, h); g.fillStyle = PIEDRA[4]; g.fillRect(cx - w / 2, y - h, w, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx + w / 2 - 6, y - h + 3, 6, h - 3); };
  bloque(76, 16, base); bloque(52, 40, base - 16); g.fillStyle = BR[1]; g.fillRect(cx - 15, base - 44, 30, 14); g.fillStyle = BR[3]; g.fillRect(cx - 15, base - 44, 30, 1); g.fillStyle = BR[4]; for (let k = 0; k < 4; k++) g.fillRect(cx - 11 + k * 6, base - 38, 4, 1);
  const top = base - 56;
  if (estado === 'rota') { // tocones de las botas, grietas y pedazos por el suelo
    g.fillStyle = O; g.fillRect(cx - 13, top - 14, 11, 15); g.fillRect(cx + 3, top - 10, 11, 11); g.fillStyle = BR[2]; g.fillRect(cx - 12, top - 13, 9, 13); g.fillRect(cx + 4, top - 9, 9, 9); g.fillStyle = BR[0]; g.fillRect(cx - 12, top - 13, 9, 2); g.fillRect(cx + 4, top - 9, 9, 2);
    g.strokeStyle = O; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 20, base - 52); g.lineTo(cx - 10, base - 36); g.lineTo(cx - 14, base - 22); g.stroke();
    for (let k = 0; k < 11; k++) { const px = cx - 54 + hash(k, 1, 91) * 108, py = base - 6 + hash(k, 2, 91) * 8, w = 5 + hash(k, 3, 91) * 9; g.fillStyle = O; g.fillRect(px - 1, py - 5, w + 2, 7); g.fillStyle = BR[1 + (k % 3)]; g.fillRect(px, py - 4, w, 5); }
    g.fillStyle = O; g.beginPath(); g.ellipse(cx + 40, base - 4, 13, 6, .2, 0, 7); g.fill(); g.fillStyle = BR[2]; g.beginPath(); g.ellipse(cx + 40, base - 5, 11, 4.5, .2, 0, 7); g.fill(); // el sombrero, rodando
    return c; }
  if (estado === 'tapada') { g.fillStyle = O; g.beginPath(); g.moveTo(cx - 26, top + 2); g.quadraticCurveTo(cx - 30, top - 60, cx - 12, top - 104); g.quadraticCurveTo(cx + 2, top - 126, cx + 16, top - 102); g.quadraticCurveTo(cx + 34, top - 66, cx + 28, top + 2); g.closePath(); g.fill();
    g.fillStyle = '#b8ab8c'; g.beginPath(); g.moveTo(cx - 23, top); g.quadraticCurveTo(cx - 27, top - 60, cx - 10, top - 101); g.quadraticCurveTo(cx + 2, top - 121, cx + 14, top - 99); g.quadraticCurveTo(cx + 31, top - 64, cx + 25, top); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(80,70,50,.5)'; g.lineWidth = 1; for (const k of [-12, -2, 9, 18]) { g.beginPath(); g.moveTo(cx + k, top - 2); g.quadraticCurveTo(cx + k * .6, top - 50, cx + k * .3, top - 95); g.stroke(); }
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 26, top - 40); g.quadraticCurveTo(cx, top - 32, cx + 28, top - 42); g.stroke(); g.beginPath(); g.moveTo(cx + 26, top - 42); g.quadraticCurveTo(cx + 46, top - 20, cx + 40, base - 4); g.stroke(); // la cuerda para tirar
    return c; }
  // el capitán Brisco en bronce: bicornio, capote, una mano en la cadera y el sable en alto
  const p = (pts, col) => { poly(g, pts); g.fillStyle = col; g.fill(); }, ol = pts => { poly(g, pts); g.lineWidth = 3; g.strokeStyle = O; g.stroke(); };
  const capote = [[cx - 20, top], [cx - 24, top - 52], [cx - 16, top - 74], [cx + 14, top - 74], [cx + 22, top - 52], [cx + 19, top]];
  ol(capote); p(capote, BR[1]); p([[cx - 11, top - 2], [cx - 13, top - 60], [cx + 9, top - 60], [cx + 11, top - 2]], BR[2]); p([[cx - 3, top - 58], [cx + 2, top - 58], [cx + 3, top - 4], [cx - 2, top - 4]], BR[3]);
  for (let k = 0; k < 4; k++) { g.fillStyle = BR[4]; g.fillRect(cx - 7, top - 52 + k * 11, 2, 2); }
  ol([[cx - 26, top - 70], [cx - 34, top - 44], [cx - 20, top - 40], [cx - 16, top - 66]]); p([[cx - 26, top - 70], [cx - 34, top - 44], [cx - 20, top - 40], [cx - 16, top - 66]], BR[1]); // brazo en jarra
  ol([[cx + 13, top - 72], [cx + 30, top - 96], [cx + 36, top - 92], [cx + 20, top - 66]]); p([[cx + 13, top - 72], [cx + 30, top - 96], [cx + 36, top - 92], [cx + 20, top - 66]], BR[2]); // brazo en alto
  g.fillStyle = O; g.fillRect(cx + 31, top - 140, 5, 50); g.fillStyle = BR[4]; g.fillRect(cx + 32, top - 138, 2, 44); g.fillStyle = O; g.fillRect(cx + 26, top - 96, 15, 4); // sable
  g.fillStyle = O; g.beginPath(); g.arc(cx - 1, top - 84, 11, 0, 7); g.fill(); g.fillStyle = BR[2]; g.beginPath(); g.arc(cx - 1, top - 84, 9, 0, 7); g.fill(); g.fillStyle = BR[3]; g.fillRect(cx - 6, top - 88, 4, 3); g.fillStyle = BR[0]; g.fillRect(cx - 7, top - 79, 12, 2); // cara y bigote
  p([[cx - 24, top - 90], [cx - 1, top - 106], [cx + 22, top - 90], [cx, top - 94]], O); p([[cx - 21, top - 91], [cx - 1, top - 103], [cx + 19, top - 91], [cx, top - 95]], BR[1]); g.fillStyle = BR[4]; g.fillRect(cx - 2, top - 101, 3, 3); // bicornio
  g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(cx - 14, top - 70, 3, 40);
  return c;
}
// ---------- mobiliario urbano y de la base (Shells Town) ----------
const OL = '#1a1210';
function spr(w, h, fn) { const [c, g] = mkCanvas(w, h); fn(g); return c; }
function fuente() { return spr(112, 92, g => { const cx = 56, by = 80; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx + 4, by + 4, 50, 12, 0, 0, 7); g.fill();
  g.fillStyle = OL; g.beginPath(); g.ellipse(cx, by - 10, 50, 16, 0, 0, 7); g.fill(); g.fillStyle = PIEDRA[3]; g.beginPath(); g.ellipse(cx, by - 12, 48, 14, 0, 0, 7); g.fill(); g.fillStyle = PIEDRA[2]; g.fillRect(cx - 48, by - 12, 96, 10); g.fillStyle = OL; g.fillRect(cx - 48, by - 2, 96, 1);
  g.fillStyle = '#3f7fa8'; g.beginPath(); g.ellipse(cx, by - 13, 42, 10, 0, 0, 7); g.fill(); g.fillStyle = '#7ab8d8'; for (let k = 0; k < 7; k++) g.fillRect(cx - 34 + k * 11, by - 15 + (k % 2) * 4, 6, 1);
  g.fillStyle = OL; g.fillRect(cx - 7, by - 54, 14, 42); g.fillStyle = PIEDRA[3]; g.fillRect(cx - 5, by - 52, 10, 40); g.fillStyle = PIEDRA[4]; g.fillRect(cx - 5, by - 52, 2, 40);
  g.fillStyle = OL; g.beginPath(); g.ellipse(cx, by - 56, 20, 7, 0, 0, 7); g.fill(); g.fillStyle = PIEDRA[3]; g.beginPath(); g.ellipse(cx, by - 57, 18, 5, 0, 0, 7); g.fill(); g.fillStyle = '#7ab8d8'; g.beginPath(); g.ellipse(cx, by - 58, 14, 3, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(160,210,235,.85)'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 14, by - 57); g.quadraticCurveTo(cx + s * 26, by - 50, cx + s * 30, by - 18); g.stroke(); } g.fillStyle = '#c8e4f0'; g.fillRect(cx - 1, by - 70, 2, 12); }); }
function torreVigia() { return spr(64, 150, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(8, 140, 52, 8);
  g.fillStyle = OL; g.fillRect(6, 30, 52, 116); g.fillStyle = PIEDRA[1]; g.fillRect(8, 32, 48, 112); for (let r = 0, y = 34; y < 142; r++, y += 9) for (let x = 8 - (r % 2) * 8; x < 56; x += 16) { g.fillStyle = hash(x, y, 83) < .2 ? PIEDRA[2] : PIEDRA[1]; g.fillRect(Math.max(8, x + 1), y, Math.min(14, 56 - x - 1), 7); }
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(44, 32, 12, 112); g.fillStyle = OL; g.fillRect(28, 60, 8, 14); g.fillStyle = '#ffd98a'; g.fillRect(30, 62, 4, 10);
  g.fillStyle = OL; g.fillRect(2, 22, 60, 12); g.fillStyle = PIEDRA[3]; g.fillRect(4, 24, 56, 8); for (let x = 3; x < 60; x += 12) { g.fillStyle = OL; g.fillRect(x, 10, 9, 14); g.fillStyle = PIEDRA[3]; g.fillRect(x + 1, 11, 7, 12); g.fillStyle = PIEDRA[4]; g.fillRect(x + 1, 11, 7, 1); }
  g.fillStyle = '#3a3a44'; g.fillRect(31, -0, 2, 12); }); }
function mastil() { return spr(60, 200, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(14, 194, 14, 4, 0, 0, 7); g.fill(); g.fillStyle = OL; g.fillRect(4, 186, 20, 10); g.fillStyle = PIEDRA[2]; g.fillRect(5, 187, 18, 8);
  g.fillStyle = OL; g.fillRect(12, 4, 5, 184); g.fillStyle = '#d8dce4'; g.fillRect(13, 4, 3, 184); g.fillStyle = '#c8962e'; g.fillRect(11, 0, 7, 5);
  g.fillStyle = OL; g.fillRect(17, 10, 40, 26); g.fillStyle = '#f4f6fa'; g.fillRect(18, 11, 38, 24); g.fillStyle = '#2f4f9a'; g.beginPath(); g.moveTo(26, 22); g.quadraticCurveTo(32, 15, 37, 22); g.quadraticCurveTo(42, 15, 48, 22); g.quadraticCurveTo(42, 19, 37, 26); g.quadraticCurveTo(32, 19, 26, 22); g.fill(); g.fillRect(18, 11, 38, 2); g.fillRect(18, 33, 38, 2); }); }
function poste() { return spr(40, 96, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(20, 90, 16, 4, 0, 0, 7); g.fill(); g.fillStyle = OL; g.fillRect(15, 4, 10, 88); g.fillStyle = '#6a4228'; g.fillRect(16, 5, 8, 86); g.fillStyle = '#8a5a34'; g.fillRect(16, 5, 2, 86);
  g.fillStyle = OL; g.fillRect(2, 22, 36, 8); g.fillStyle = '#6a4228'; g.fillRect(3, 23, 34, 6); g.strokeStyle = '#b89a6a'; g.lineWidth = 2; for (const y of [26, 50, 58]) { g.beginPath(); g.moveTo(14, y); g.lineTo(26, y + 3); g.stroke(); } g.beginPath(); g.moveTo(26, 61); g.quadraticCurveTo(32, 70, 28, 80); g.stroke(); }); }
function muneco() { return spr(44, 80, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(22, 76, 12, 3, 0, 0, 7); g.fill(); g.fillStyle = OL; g.fillRect(20, 30, 5, 46); g.fillStyle = '#6a4228'; g.fillRect(21, 31, 3, 44);
  g.fillStyle = OL; g.fillRect(4, 30, 36, 6); g.fillStyle = '#6a4228'; g.fillRect(5, 31, 34, 4); g.fillStyle = OL; g.beginPath(); g.ellipse(22, 46, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#d8b86a'; g.beginPath(); g.ellipse(22, 46, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#b8984a'; for (let k = 0; k < 6; k++) g.fillRect(15 + k * 3, 36 + (k % 2) * 4, 1, 18);
  g.fillStyle = OL; g.beginPath(); g.arc(22, 22, 9, 0, 7); g.fill(); g.fillStyle = '#e8d6a8'; g.beginPath(); g.arc(22, 22, 7, 0, 7); g.fill(); g.strokeStyle = '#c8402e'; g.lineWidth = 2; g.beginPath(); g.moveTo(17, 18); g.lineTo(27, 27); g.moveTo(27, 18); g.lineTo(17, 27); g.stroke(); }); }
function armero() { return spr(76, 74, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(4, 68, 70, 5); g.fillStyle = OL; g.fillRect(4, 20, 68, 6); g.fillRect(4, 56, 68, 8); g.fillRect(4, 20, 5, 50); g.fillRect(67, 20, 5, 50); g.fillStyle = '#6a4228'; g.fillRect(5, 21, 66, 4); g.fillRect(5, 57, 66, 6);
  for (let k = 0; k < 6; k++) { const x = 14 + k * 10; g.fillStyle = OL; g.fillRect(x - 1, 2 + (k % 2) * 6, 4, 58); g.fillStyle = k % 2 ? '#8a5a34' : '#5a5a66'; g.fillRect(x, 3 + (k % 2) * 6, 2, 56); g.fillStyle = '#c8ccd4'; if (!(k % 2)) { g.beginPath(); g.moveTo(x - 2, 4); g.lineTo(x + 1, -2); g.lineTo(x + 4, 4); g.fill(); } } }); }
function pilaBalas() { return spr(48, 40, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(24, 34, 22, 5, 0, 0, 7); g.fill(); for (const [n, y] of [[4, 30], [3, 22], [2, 14], [1, 6]]) for (let k = 0; k < n; k++) { const x = 24 - (n - 1) * 5 + k * 10; g.fillStyle = OL; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#3a3a44'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#6a6a78'; g.fillRect(x - 3, y - 3, 2, 2); } }); }
function canonSaludo(norte) { return spr(96, 64, g => { const cx = 48, by = 54; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx + 3, by + 4, 34, 7, 0, 0, 7); g.fill();
  g.fillStyle = OL; g.fillRect(cx - 24, by - 16, 48, 14); g.fillStyle = '#6a4228'; g.fillRect(cx - 23, by - 15, 46, 12); for (const dx of [-18, 18]) { g.fillStyle = OL; g.beginPath(); g.arc(cx + dx, by - 2, 9, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(cx + dx, by - 2, 7, 0, 7); g.fill(); g.fillStyle = OL; g.fillRect(cx + dx - 1, by - 8, 2, 12); g.fillRect(cx + dx - 6, by - 3, 12, 2); }
  if (norte) { g.fillStyle = OL; g.fillRect(cx - 9, by - 50, 18, 38); g.fillStyle = '#3a3a46'; g.fillRect(cx - 7, by - 48, 14, 36); g.fillStyle = '#6a6a78'; g.fillRect(cx - 7, by - 48, 3, 36); g.fillStyle = OL; g.beginPath(); g.ellipse(cx, by - 50, 9, 4, 0, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; g.beginPath(); g.ellipse(cx, by - 50, 6, 2.5, 0, 0, 7); g.fill(); }
  else { g.fillStyle = OL; g.fillRect(cx - 9, by - 24, 18, 26); g.fillStyle = '#3a3a46'; g.fillRect(cx - 7, by - 22, 14, 22); g.fillStyle = '#6a6a78'; g.fillRect(cx - 7, by - 22, 3, 22); g.fillStyle = OL; g.beginPath(); g.ellipse(cx, by + 2, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; g.beginPath(); g.ellipse(cx, by + 2, 6, 3, 0, 0, 7); g.fill(); }
  g.fillStyle = OL; g.beginPath(); g.arc(cx, by - 14, 6, 0, 7); g.fill(); g.fillStyle = '#3a3a46'; g.beginPath(); g.arc(cx, by - 14, 4, 0, 7); g.fill(); }); }
function gradas(w) { return spr(w, 62, g => { for (let k = 0; k < 3; k++) { const y = 8 + k * 16; g.fillStyle = OL; g.fillRect(0, y, w, 16); g.fillStyle = k % 2 ? '#7a5030' : '#8a5a34'; g.fillRect(1, y + 1, w - 2, 9); g.fillStyle = '#5a3a22'; g.fillRect(1, y + 10, w - 2, 5); g.fillStyle = 'rgba(255,240,200,.2)'; g.fillRect(1, y + 1, w - 2, 1); }
  for (let x = 6; x < w; x += 40) { g.fillStyle = OL; g.fillRect(x, 8, 4, 54); } }); }
function tendedero(len) { return spr(len, 40, g => { g.strokeStyle = 'rgba(40,30,20,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(len / 2, 16, len, 4); g.stroke(); const cols = ['#f4ecd8', '#c8402e', '#2f6fb7', '#e8c050', '#7aa07a', '#f4ecd8', '#d890a0'];
  for (let x = 14, k = 0; x < len - 14; x += 18 + (k * 7) % 9, k++) { const y = 4 + Math.sin(x / len * Math.PI) * 12 - 1, c = cols[k % cols.length], tipo = k % 3; g.fillStyle = OL; g.fillRect(x - 6, y, 13, tipo === 0 ? 15 : 11); g.fillStyle = c; g.fillRect(x - 5, y + 1, 11, tipo === 0 ? 13 : 9); if (tipo === 1) { g.fillStyle = OL; g.fillRect(x - 1, y + 10, 2, 5); } } }); }
function banco() { return spr(56, 34, g => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(4, 28, 50, 4); g.fillStyle = OL; g.fillRect(2, 12, 52, 8); g.fillRect(6, 18, 4, 12); g.fillRect(46, 18, 4, 12); g.fillRect(2, 2, 52, 6); g.fillStyle = '#8a5a34'; g.fillRect(3, 13, 50, 6); g.fillRect(3, 3, 50, 4); g.fillStyle = '#a8744a'; g.fillRect(3, 13, 50, 1); }); }
function secaderoRedes() { return spr(88, 60, g => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(4, 54, 82, 4); for (const x of [6, 80]) { g.fillStyle = OL; g.fillRect(x - 2, 6, 6, 50); g.fillStyle = '#6a4228'; g.fillRect(x - 1, 7, 4, 48); } g.fillStyle = OL; g.fillRect(4, 6, 80, 4);
  g.fillStyle = 'rgba(110,100,70,.85)'; g.beginPath(); g.moveTo(8, 10); g.lineTo(80, 10); g.lineTo(76, 44); g.quadraticCurveTo(44, 52, 12, 44); g.closePath(); g.fill(); g.strokeStyle = 'rgba(50,40,20,.6)'; g.lineWidth = 1; for (let x = 8; x < 80; x += 6) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x - 3, 46); g.stroke(); } for (let y = 14; y < 46; y += 6) { g.beginPath(); g.moveTo(10, y); g.lineTo(78, y); g.stroke(); }
  g.fillStyle = '#c8b070'; for (const x of [20, 44, 66]) { g.beginPath(); g.arc(x, 26 + (x % 3) * 4, 3, 0, 7); g.fill(); } }); }
// maceta de barro con geranios (el color de la flor y la forma cambian con la semilla)
function maceta(c, seed) { const F = { rojo: ['#c8402e', '#ee6a50'], rosa: ['#d0507a', '#f08aa8'], blanco: ['#e8e2d4', '#ffffff'], amarillo: ['#d8a020', '#f4d050'], lila: ['#8a5ab8', '#b88ae0'] }[c] || ['#c8402e', '#ee6a50'];
  return spr(24, 32, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(12, 29, 10, 3, 0, 0, 7); g.fill();
    g.fillStyle = OL; g.fillRect(4, 16, 16, 14); g.fillStyle = '#b8603a'; g.fillRect(5, 17, 14, 12); g.fillStyle = '#d07a4a'; g.fillRect(5, 17, 14, 3); g.fillStyle = '#8a4428'; g.fillRect(5, 26, 14, 3);
    for (let i = 0; i < 9; i++) { const x = 4 + hash(i, seed, 41) * 16, y = 4 + hash(i, seed, 42) * 12; g.fillStyle = i % 2 ? '#3f7a3a' : '#5a9a48'; g.fillRect(x - 2, y, 5, 4); }
    for (let i = 0; i < 6; i++) { const x = 5 + hash(i, seed, 43) * 14, y = 3 + hash(i, seed, 44) * 10; g.fillStyle = OL; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = F[0]; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = F[1]; g.fillRect(x - 1, y - 1, 1, 1); } }); }
// nasas: trampas de mimbre para langostas, apiladas, con una boya
function nasas() { return spr(44, 36, g => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(3, 31, 38, 4);
  for (const [x, y] of [[2, 16], [20, 16], [11, 2]]) { g.fillStyle = OL; g.beginPath(); g.ellipse(x + 11, y + 8, 11, 9, 0, 0, 7); g.fill(); g.fillStyle = '#b8945a'; g.beginPath(); g.ellipse(x + 11, y + 8, 10, 8, 0, 0, 7); g.fill();
    g.strokeStyle = '#7a5a32'; g.lineWidth = 1; for (let k = -8; k <= 8; k += 3) { g.beginPath(); g.moveTo(x + 11 + k, y + 1); g.lineTo(x + 11 + k * .8, y + 15); g.stroke(); } g.beginPath(); g.ellipse(x + 11, y + 8, 4, 3, 0, 0, 7); g.fillStyle = '#3a2814'; g.fill(); }
  g.fillStyle = OL; g.beginPath(); g.arc(38, 26, 5, 0, 7); g.fill(); g.fillStyle = '#e0503a'; g.beginPath(); g.arc(38, 26, 4, 0, 7); g.fill(); g.fillStyle = '#f4ecd8'; g.fillRect(34, 25, 8, 2); }); }
function fanal() { return spr(36, 120, g => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(18, 114, 14, 4, 0, 0, 7); g.fill(); g.fillStyle = OL; g.fillRect(8, 30, 20, 86); g.fillStyle = '#e8e2d4'; g.fillRect(10, 32, 16, 82); g.fillStyle = '#c8402e'; for (const y of [48, 78]) g.fillRect(10, y, 16, 10);
  g.fillStyle = OL; g.fillRect(6, 10, 24, 22); g.fillStyle = '#ffd98a'; g.fillRect(9, 13, 18, 16); g.fillStyle = OL; g.beginPath(); g.moveTo(4, 12); g.lineTo(18, 0); g.lineTo(32, 12); g.fill(); }); }
