// Tu barco, el de Ama Sel: se sube por la grada cuando está terminado y es tu casa.
// Cubierta según el modelo, con tus colores, tus cañones y tu mascarón; abajo, cocina, camarote y bodega.
// Al subir, tu compañero deja de seguirte y se pone a lo suyo: Rufo cocina, Nerea estudia las cartas, Niklas entrena en cubierta.
const PLANTA_PROPIO = { liebre: { L: 13, H: 5, mastiles: [6.2], ancho: [4, 3, 3] }, albatros: { L: 16, H: 6, mastiles: [5.4, 10.6], ancho: [5, 4, 3] }, tortuga: { L: 17, H: 7, mastiles: [4.8, 9, 13], ancho: [5, 4, 5] } };
// «la Liebre», pero «La Gaviota Terca» sin doble artículo
const laDe = n => /^(la|el|los|las)\s/i.test(n) ? n.replace(/^./, m => m.toLowerCase()) : 'la ' + n;
function defPropio() { const b = barcoDe() || { modelo: 'liebre', vela: 'crudo', casco: 'natural', canones: 0 }, M = MODELOS[b.modelo], P = PLANTA_PROPIO[b.modelo], { L, H } = P, [wc, wk, wb] = P.ancho, W = wc + wk + wb;
  const nc = (M.can + (b.canones || 0)) / 2, canones = Array.from({ length: Math.ceil(nc) }, (_, i) => 3.2 + i * (L - 6) / Math.max(1, Math.ceil(nc) - 1 || 1)).slice(0, Math.ceil(nc));
  return { n: b.nombre || M.corto, isla: 'goa', estilo: M.tipo, L, H, mastiles: P.mastiles, timon: [2.2, H / 2], escotilla: [L * .55, H / 2], canones, cabrestante: [L - 2.4, H / 2], ancla: L - 1.2, farol: [1, 1.3], bandera: [1.7, H - .6],
    pasarela: [94, 62.4], bajada: [[94, 62], 'up'], pasarelaCubierta: L * .5, pasarelaArriba: true, sprite: null, tablon: 62,
    colorCasco: PIEZAS.casco.ops[b.casco][2][1], colorFranja: PIEZAS.casco.ops[b.casco][2][2], colorVela: PIEZAS.vela.ops[b.vela][2][1],
    visible: () => S.isla === 'goa' && !!barcoDe() && progresoBarco() >= 2, construir: (id, d) => construirCubierta(id, d), medidas: MEDIDAS[b.modelo], ncanones: Math.ceil(nc), dentro: PLANO_DENTRO, conectar: { escotilla: 0, popa: [21.5, 27.5] }, subir: () => null, cerrada: () => null,
    cosas: [['barrel', L * .45, .9], ['barrel', L * .45 + .7, .8], ['crate', L - 3.4, H - .3], ['soga', 3.4, H - .2]],
    bajo: { w: W, h: 6, cuartos: [['Cocina', 0, 0, wc, 6, 'madera'], ['Camarote', wc, 0, wk, 6, 'madera'], ['Bodega', wc + wk, 0, wb, 6, 'madera']], paredes: [[wc, 0, wc, 6], [wc + wk, 0, wc + wk, 6]],
      puertas: [[1.5, 0, 'h', 1, 'cubierta'], [wc, 4.2, 'v', 1], [wc + wk, 4.2, 'v', 1]], ventanas: [[0, 2.5, 'v', 1, 'O'], [W, 2.5, 'v', 1, 'E']],
      muebles: [['Fogón', 2.8, .3, 1.4, 1.2], ['Alacena', .3, .2, 1.2, .9], ['Mesa', .6, 3, 2.6, 1.3], ['Barriles', wc - 1.4, 4.2, 1.2, 1.5],
        ['Cama', wc + .3, 3.3, 1.6, 2.4], ['Escritorio', wc + wk - 2.3, .3, 2, 1.1], ['Baúl', wc + .4, .5, 1.2, .9], ['Cajas', wc + wk + .3, .3, wb - .6, 1.4], ['Sacos', wc + wk + .3, 4.2, 1.5, 1.4], ['Sogas', wc + wk + wb - 1.4, 2.4, 1.1, 1]] } }; }
Object.defineProperty(BARCOS, 'propio', { get: () => defPropio(), enumerable: true, configurable: true });
// si cambias velas, casco o cañones en el astillero, el barco se vuelve a armar
let FIRMA_PROPIO = ''; function refrescarPropio() { const f = JSON.stringify(barcoDe()); if (f === FIRMA_PROPIO) return; FIRMA_PROPIO = f; if (BLD.propio) { for (const s of BLD.propio.scenes) delete SC[s.id]; delete BLD.propio; } }
Object.defineProperty(MIRAR_BARCO, 'propio', { enumerable: true, configurable: true, get: () => { if (S.isla !== 'goa' || !barcoDe()) return []; const D = bld('propio').entrance, n = BARCOS.propio.n, t = v => v / T - MARGEN, b = barcoDe();
  return [['Mirar el timón', t(D.cx), t(D.ty + 14), () => [`El timón de ${laDe(n)}. Todavía huele a resina y a las manos de Ama Sel.`, '(Lo giras un poco. Cruje. Es tuyo.)']],
    ['Mirar la bandera', t(D.cx + 24), t(D.y0 + 22), () => ['Una bandera negra, sin dibujo todavía.', 'Habrá que pensarla. Lo que se pinta ahí no se borra.']],
    ['Mirar el cabrestante', t(D.cx), t(D.kyc + 16), () => ['El cabrestante es nuevo; el ancla, no. Ama Sel dice que un ancla con historia agarra mejor.']],
    ['Asomarse a la proa', t(D.cx), t(D.y1 - 34), () => [b.mascaron && b.mascaron !== 'ninguno' ? `Abajo, en la roda, el mascarón: ${{ ave: 'un ave con las alas abiertas', sol: 'un sol de madera dorada', sirena: 'una sirena con los ojos cerrados', calavera: 'una calavera que sonríe', medusa: 'una medusa tallada, con los tentáculos pegados al casco' }[b.mascaron]}.` : 'La roda desnuda, sin mascarón. El agua rompe contra ella limpia.', '(El viento te da en la cara. Desde aquí se ve la Terminal entera.)']],
    ['Trepar a la cofa', t(D.cx + 18), t(D.palosY[0] + 6), () => ['(Subes por los obenques hasta la cofa.)', 'Goa se ve pequeña desde aquí: la Ciudad Alta con su muralla, el mercado como un hormiguero y, al este, el humo de la Terminal.', '(Bajas despacio. Las manos te tiemblan, y no es de miedo.)']]]; } });
// la tripulación a bordo: cada uno tiene su sitio y su manera de matar el tiempo
const PUESTO = { rufo: { donde: 'Cocina', x: 3.9, y: 1.7, dir: 'up', anim: 'slash', cada: 2600, dice: ['¡Prueba esto! No, espera, falta sal.', 'Un barco sin cocina es una balsa con ambiciones.', 'Hoy, guiso de lo que haya. Mañana, lo mismo pero mejor.'] },
  nerea: { donde: 'Sala de cartas', x: 3, y: 1.5, dir: 'up', anim: null, cada: 4000, dice: ['Si salimos con la marea de la tarde, ganamos medio día.', 'Esta carta tiene un error en el cabo de Goa. Lo he corregido.', 'Las corrientes del East Blue son tranquilas. Demasiado tranquilas.'] },
  niklas: { donde: 'cubierta', x: 46, y: 40, dir: 'left', anim: 'thrust', cada: 2200, dice: ['Uno, dos. Uno, dos. Mi padre contaba hasta mil.', 'La cubierta se mueve menos que el patio de la base. Bien.', 'Si nos abordan, que sea por la proa. Ahí estaré.'] } };
function sitioPuesto(p) { const I = BLD.propio; if (!I) return null; const D = I.scenes[0]; if (p.donde === 'cubierta') return [D.id, D.cx + p.x, D.palosY[0] + p.y];
  const sc = I.scenes.find(s => s.rooms && s.rooms.some(r => r.n === p.donde)); if (!sc) return null; const r = sc.rooms.find(r => r.n === p.donde); return [sc.id, sc.X(r.x + p.x), sc.Y(r.y + p.y)]; }
function tripulacionBarco(now) { refrescarPropio(); const c = F.stCompa && P(F.stCompa), p = c && PUESTO[F.stCompa]; if (!c || !p) return false;
  if (!G.scene.startsWith('propio:')) { if (c.aBordo) { c.aBordo = false; c.act = null; } return false; }
  const s = sitioPuesto(p); if (!s) return false; if (!c.aBordo) { c.aBordo = true; Object.assign(c, { scene: s[0], x: s[1], y: s[2], dir: p.dir, goal: null, quieto: true, proxAnim: now + 1200, proxDice: now + 3500 });
    if (!F.barcoPisado) { F.barcoPisado = true; later(600, () => narr([`(Subes a ${laDe(BARCOS.propio.n)}. La madera nueva cruje bajo tus pies.)`, 'Es tuyo. Bueno, vuestro.'])); learn(['goa', 'Nuestro barco', `Subí por primera vez a ${laDe(BARCOS.propio.n)}. Tiene cocina, camarote y bodega. Es lo más parecido a una casa desde Kalé.`]); } }
  if (c.scene === G.scene && now > c.proxAnim && !G.talking) { if (p.anim) act(c, p.anim, { fps: 10 }); else emote(c, '…', 1200); c.dir = p.dir; c.proxAnim = now + p.cada + Math.random() * 900; }
  if (c.scene === G.scene && now > c.proxDice && !G.talking && Math.hypot(c.x - G.x, c.y - G.y) < 200) { bubble(c, pick(p.dice), 2600); c.proxDice = now + 14000 + Math.random() * 8000; }
  return true; }

// ---------- la cubierta de tu barco: vertical, popa arriba, proa abajo ----------
// Así el frente del alcázar mira a la cámara: se ven su pared, las dos escaleras y las dos puertas (camarote del capitán y sala de cartas).
// Abajo de la escotilla, un pasillo con puertas a los dos lados.
const MEDIDAS = { liebre: { B: 7, L: 17, Q: 4.2, F: 2.6, palos: [.42] }, albatros: { B: 8, L: 20, Q: 4.6, F: 2.8, palos: [.36, .62] }, tortuga: { B: 9, L: 22, Q: 5, F: 3, palos: [.32, .52, .72] } };
const PLANO_DENTRO = { barco: true, w: 31, h: 11, cuartos: [['Pasillo', 0, 4, 16, 3, 'madera'], ['Cocina', 0, 0, 5, 4, 'madera'], ['Literas', 5, 0, 6, 4, 'madera'], ['Bodega', 11, 0, 5, 4, 'madera'], ['Armería', 0, 7, 5, 4, 'madera'], ['Enfermería', 5, 7, 5, 4, 'madera'], ['Pañol', 10, 7, 6, 4, 'madera'],
    ['Camarote del capitán', 19, 0, 6, 5, 'madera'], ['Sala de cartas', 25, 0, 6, 5, 'madera']],
  paredes: [[0, 4, 16, 4], [0, 7, 16, 7], [5, 0, 5, 4], [11, 0, 11, 4], [5, 7, 5, 11], [10, 7, 10, 11], [25, 0, 25, 5]],
  puertas: [[0, 4.8, 'v', 1.4], [2, 4, 'h', 1], [7.5, 4, 'h', 1], [13, 4, 'h', 1], [2, 7, 'h', 1], [7, 7, 'h', 1], [12.5, 7, 'h', 1], [21.5, 5, 'h', 1], [27.5, 5, 'h', 1]],
  ventanas: [[2, 11, 'h', 1, 'S'], [7, 11, 'h', 1, 'S'], [13, 11, 'h', 1, 'S'], [20.5, 0, 'h', 1.5, 'N'], [27.5, 0, 'h', 1.5, 'N']],
  muebles: [['Escalera', .2, 4.3, 1.1, 2.4], ['Fogón', 3.2, .2, 1.4, 1.2], ['Alacena', .3, .2, 1.4, .9], ['Mesa', .5, 2, 2.6, 1.2], ['Barriles', 3.6, 2.6, 1.2, 1.3],
    ['Cama', 5.3, .3, 1.4, 1.9], ['Cama', 9.3, .3, 1.4, 1.9], ['Baúl', 7, .3, 1.2, .8], ['Cajas', 11.3, .3, 3.4, 1.4], ['Sacos', 11.3, 2.4, 1.6, 1.4], ['Barriles', 14.2, 2.4, 1.4, 1.4],
    ['Estantes', .4, 7.2, 2, .8], ['Cofre', 3, 9.8, 1.4, .9], ['Camilla', 5.4, 9, 2, 1.6], ['Remedios', 8, 7.2, 1.6, .8], ['Sogas', 10.4, 9.4, 1.4, 1.2], ['Lonas', 12.4, 9.4, 1.8, 1.2], ['Redes', 14.2, 7.3, 1.5, 1.2],
    ['Cama', 19.3, 2.6, 1.8, 2.2], ['Escritorio', 22, .3, 2.6, 1.1], ['Baúl', 19.4, .4, 1.4, .9], ['Alfombra', 21.6, 2, 2.6, 2.2], ['Mapa', 25.6, .2, 2.4, 1], ['Mesa', 26.4, 2, 3, 1.4], ['Libros', 29.3, .3, 1.4, .9]] };
// construirCubierta: la misma cubierta para todos los barcos (los datos vienen en def: medidas, colores, cañones, plano de dentro y qué puerta va a cada sitio)
function construirCubierta(id, def) {
  const md = def.medidas, O = '#140c08', M2 = 2.2 * T, B = md.B * T, L = md.L * T, W = B + 2 * M2, H = L + 2 * M2 + 50, cx = W / 2, y0 = M2, y1 = M2 + L;
  const [c, g] = mkCanvas(W, H), items = [], blocks = [], fires = [], doors = [], casc = def.colorCasco, franja = def.colorFranja;
  const xl = cx - B / 2, xr = cx + B / 2, proa = B * .95, yQ = y0 + md.Q * T, FW = 58, yF = y1 - proa * .55 - md.F * T * .2;
  // casco: popa recta y redondeada en las esquinas, costados rectos, proa en punta
  const P = [[xl + 14, y0], [xr - 14, y0], [xr, y0 + 18], [xr, y1 - proa], ...tzCurva([xr, y1 - proa], [xr - 4, y1 - proa * .3], [cx, y1], 10).slice(1), ...tzCurva([cx, y1], [xl + 4, y1 - proa * .3], [xl, y1 - proa], 10).slice(1), [xl, y0 + 18]];
  const ins = k => P.map(([x, y]) => [x + (x < cx - 1 ? k : x > cx + 1 ? -k : 0), y + (y < y0 + 30 ? k : y > y1 - 4 ? -k * 1.4 : 0)]), D = ins(10);
  g.fillStyle = 'rgba(0,15,35,.4)'; poly(g, P.map(([x, y]) => [x + 7, y + 12])); g.fill();
  poly(g, P); g.fillStyle = O; g.fill(); g.lineWidth = 4; g.strokeStyle = O; g.stroke(); poly(g, ins(2)); g.fillStyle = casc; g.fill();
  poly(g, ins(5)); g.fillStyle = franja; g.fill(); // regala: el borde de arriba de la borda
  // tablazón: tablas a lo largo del barco, con juntas escalonadas, clavos y vetas
  g.save(); poly(g, D); g.clip(); g.fillStyle = '#7a5434'; g.fillRect(0, 0, W, H);
  for (let x = xl, k = 0; x < xr; x += 12, k++) { g.fillStyle = ['#7a5434', '#83603c', '#73502f', '#8a6640'][k % 4]; g.fillRect(x, 0, 12, H); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 1, H);
    for (let y = y0 - 40 + (k % 3) * 37; y < H; y += 112) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y, 12, 1); g.fillStyle = 'rgba(40,24,12,.8)'; g.fillRect(x + 3, y + 3, 1, 1); g.fillRect(x + 8, y + 3, 1, 1); } }
  for (let k = 0; k < 420; k++) { g.fillStyle = `rgba(${hash(k, 3, 9) < .5 ? '255,230,190' : '30,15,5'},.12)`; g.fillRect(xl + hash(k, 1, 9) * B | 0, y0 + hash(k, 2, 9) * L | 0, 1 + (hash(k, 4, 9) * 5 | 0), 1); }
  // sombra de la borda sobre la cubierta
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 10; poly(g, ins(14)); g.stroke(); g.restore();
  for (let i = 0; i < P.length; i++) { const [a, b] = [ins(5)[i], ins(5)[(i + 1) % P.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 8; d < l - 4; d += 30) { const x = a[0] + (b[0] - a[0]) * d / l, y = a[1] + (b[1] - a[1]) * d / l; g.fillStyle = O; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#c8a060'; g.fillRect(x - 1, y - 1, 2, 2); } }
  // ---- alcázar: plataforma alta, con su pared de frente, dos escaleras y dos puertas ----
  const ex = 46, sx = [xl + 10, xr - 10 - ex], top = yQ - FW, puertasX = [cx - 50, cx + 50];
  g.save(); poly(g, D); g.clip(); g.fillStyle = '#8a6844'; g.fillRect(xl, y0, B, top - y0); for (let x = xl, k = 0; x < xr; x += 12, k++) { g.fillStyle = k % 2 ? 'rgba(255,240,210,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(x, y0, 12, top - y0); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y0, 1, top - y0); }
  // la pared del frente: paneles, molduras y sombra al pie
  const pg = g.createLinearGradient(0, top, 0, yQ); pg.addColorStop(0, '#5a3a22'); pg.addColorStop(1, '#3e2716'); g.fillStyle = pg; g.fillRect(xl, top, B, FW);
  for (let x = xl + 8; x < xr - 20; x += 34) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, top + 10, 26, FW - 18); g.fillStyle = 'rgba(255,220,170,.08)'; g.fillRect(x, top + 10, 26, 2); }
  g.fillStyle = O; g.fillRect(xl, top - 3, B, 6); g.fillStyle = franja; g.fillRect(xl, top - 3, B, 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(xl, yQ, B, 8); g.restore();
  for (const x0 of sx) { // escalera: peldaños que suben del pie de la pared a la plataforma
    g.fillStyle = O; g.fillRect(x0 - 2, top - 4, ex + 4, FW + 10); for (let k = 0; k < 6; k++) { const yy = top + k * (FW + 4) / 6; g.fillStyle = k % 2 ? '#9a7450' : '#a67e58'; g.fillRect(x0, yy, ex, (FW + 4) / 6 - 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, yy + (FW + 4) / 6 - 3, ex, 2); }
    g.fillStyle = '#5a3a22'; g.fillRect(x0 + (x0 < cx ? ex - 3 : 0), top - 10, 4, FW + 14); }
  for (const x of puertasX) { put(g, R.door.marron, x - 16, yQ - 50); g.fillStyle = '#ffd98a'; g.fillRect(x - 5, yQ - 42, 10, 6); g.fillStyle = O; g.fillRect(x - 5, yQ - 39, 10, 1); }
  for (const x of [cx, puertasX[0] - 34, puertasX[1] + 34].slice(1)) { g.fillStyle = O; g.fillRect(x - 4, yQ - 44, 9, 12); g.fillStyle = '#ffe08a'; g.fillRect(x - 2, yQ - 42, 5, 8); fires.push({ x, y: yQ - 38, r: 70, kind: 'vela' }); }
  blocks.push([xl, top - 6, sx[0] - xl, FW + 6], [sx[0] + ex, top - 6, sx[1] - sx[0] - ex, FW + 6], [sx[1] + ex, top - 6, xr - sx[1] - ex, FW + 6]);
  // baranda del alcázar, con hueco en lo alto de cada escalera
  items.push({ key: top + 2, fn: gg => { gg.fillStyle = O; gg.fillRect(xl + 4, top - 22, B - 8, 4); gg.fillStyle = '#9a6a3c'; gg.fillRect(xl + 4, top - 22, B - 8, 2);
    for (let x = xl + 6; x < xr - 6; x += 9) { if (sx.some(s => x > s - 4 && x < s + ex + 2)) continue; gg.fillStyle = O; gg.fillRect(x, top - 19, 4, 17); gg.fillStyle = '#7a5030'; gg.fillRect(x + 1, top - 19, 2, 17); } } });
  // timón en el centro del alcázar
  const ty = (y0 + top) / 2 + 6; items.push({ key: ty + 4, fn: gg => { gg.fillStyle = '#4a2c18'; gg.fillRect(cx - 3, ty - 18, 6, 20); gg.strokeStyle = O; gg.lineWidth = 4; gg.beginPath(); gg.arc(cx, ty - 26, 12, 0, 7); gg.stroke(); gg.strokeStyle = '#8a5a34'; gg.lineWidth = 2; gg.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; gg.strokeStyle = '#6a4228'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(cx, ty - 26); gg.lineTo(cx + Math.cos(a) * 16, ty - 26 + Math.sin(a) * 16); gg.stroke(); } gg.fillStyle = '#c8962e'; gg.beginPath(); gg.arc(cx, ty - 26, 3, 0, 7); gg.fill(); } }); blocks.push([cx - 10, ty - 8, 20, 12]);
  // bandera en el asta de popa y farol de popa
  items.push({ key: y0 + 10, fn: gg => { gg.fillStyle = O; gg.fillRect(cx - 2, y0 - 70, 5, 78); gg.fillStyle = '#4a2c18'; gg.fillRect(cx - 1, y0 - 69, 3, 76); gg.fillStyle = O; gg.fillRect(cx + 3, y0 - 68, 34, 22); gg.fillStyle = '#1c1a20'; gg.fillRect(cx + 4, y0 - 67, 32, 20); gg.fillStyle = '#2c2a32'; gg.fillRect(cx + 4, y0 - 67, 32, 4); } });
  for (const x of [xl + 18, xr - 18]) { items.push({ key: y0 + 22, fn: gg => { gg.fillStyle = O; gg.fillRect(x - 2, y0 - 22, 5, 40); gg.fillRect(x - 6, y0 - 34, 13, 14); gg.fillStyle = '#ffd98a'; gg.fillRect(x - 4, y0 - 32, 9, 10); } }); fires.push({ x, y: y0 - 26, r: 80, kind: 'vela' }); blocks.push([x - 6, y0 + 8, 12, 12]); }
  // ---- cubierta principal: palos con velas recogidas y jarcia, escotilla, cañones, cabrestante ----
  const yE = yF - 20, pa = yQ + 150, pb = yE - 40, palosY = md.palos.length === 1 ? [(pa + pb) / 2] : md.palos.map((_, i) => pa + i * (pb - pa) / (md.palos.length - 1)); // lejos del frente del alcázar
  for (const my of palosY) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(cx + 5, my + 5, 13, 7, 0, 0, 7); g.fill();
    items.push({ key: my, fn: gg => { gg.fillStyle = O; gg.fillRect(cx - 7, my - 118, 14, 120); gg.fillStyle = '#6a4228'; gg.fillRect(cx - 5, my - 118, 10, 118); gg.fillStyle = '#8a5a34'; gg.fillRect(cx - 5, my - 118, 3, 118);
      for (const [yy, w] of [[my - 104, B * .78], [my - 62, B * .95]]) { gg.fillStyle = O; gg.fillRect(cx - w / 2, yy - 4, w, 8); gg.fillStyle = '#5a3a22'; gg.fillRect(cx - w / 2 + 1, yy - 3, w - 2, 4); gg.fillStyle = def.colorVela; gg.beginPath(); gg.ellipse(cx, yy + 5, w / 2 - 6, 7, 0, 0, Math.PI); gg.fill(); gg.fillStyle = 'rgba(0,0,0,.2)'; for (let x = cx - w / 2 + 14; x < cx + w / 2 - 10; x += 18) gg.fillRect(x, yy + 3, 2, 8); }
      gg.fillStyle = O; gg.beginPath(); gg.ellipse(cx, my - 84, 18, 6, 0, 0, 7); gg.fill(); gg.fillStyle = '#6a4228'; gg.beginPath(); gg.ellipse(cx, my - 85, 15, 4, 0, 0, 7); gg.fill();
      gg.strokeStyle = 'rgba(30,20,14,.55)'; gg.lineWidth = 1.2; for (const s of [-1, 1]) for (const dy of [-14, 8]) { gg.beginPath(); gg.moveTo(cx + s * (B / 2 - 6), my + dy); gg.lineTo(cx + s * 6, my - 110); gg.stroke(); }
      gg.strokeStyle = 'rgba(30,20,14,.35)'; gg.lineWidth = 1; for (const s of [-1, 1]) for (let k = 1; k < 6; k++) { const t = k / 6, xa = cx + s * (B / 2 - 6) * (1 - t), ya = my - 8 + (-102) * t; gg.beginPath(); gg.moveTo(xa, ya - 18 * (1 - t)); gg.lineTo(xa, ya + 18 * (1 - t)); gg.stroke(); } } });
    blocks.push([cx - 10, my - 8, 20, 14]); }
  const hy = palosY.length > 1 ? (palosY[0] + palosY[1]) / 2 : palosY[0] - 90; // escotilla con su escalera
  g.fillStyle = O; g.fillRect(cx - 22, hy - 18, 44, 36); g.fillStyle = '#4a3020'; g.fillRect(cx - 20, hy - 16, 40, 32); g.fillStyle = '#1a100a'; g.fillRect(cx - 14, hy - 10, 28, 20); g.fillStyle = '#7a5030'; for (let k = 0; k < 4; k++) g.fillRect(cx - 12, hy - 8 + k * 5, 24, 2);
  const nc = Math.max(1, def.ncanones || 2);
  for (let i = 0; i < nc; i++) { const cy2 = yQ + 40 + i * (yE - yQ - 70) / Math.max(1, nc - 1); for (const s of [-1, 1]) { const x2 = cx + s * (B / 2 - 22);
    items.push({ key: cy2 + 8, fn: gg => { gg.fillStyle = O; gg.fillRect(x2 - 11, cy2 - 7, 22, 16); gg.fillStyle = '#5a3a22'; gg.fillRect(x2 - 9, cy2 - 5, 18, 12); gg.fillStyle = O; gg.fillRect(x2 + (s > 0 ? 0 : -18), cy2 - 4, 18, 10); gg.fillStyle = '#34343e'; gg.fillRect(x2 + (s > 0 ? 1 : -17), cy2 - 3, 16, 8); gg.fillStyle = '#5a5a68'; gg.fillRect(x2 + (s > 0 ? 1 : -17), cy2 - 3, 16, 2);
      gg.fillStyle = O; for (const w of [-7, 5]) gg.fillRect(x2 + w, cy2 + 7, 4, 4); } }); blocks.push([x2 - 12, cy2 - 6, 24, 14]); } }
  for (const [k, x, y] of [['barrel', xl + 30, yE - 80], ['barrel', xl + 46, yE - 76], ['crate', xr - 40, yE - 10], ['crate', xr - 40, yE - 40], ['soga', xl + 30, yE - 16], ['sacks', cx + 34, hy + 10]]) {
    const r = R[k] || RD[k]; items.push({ img: r, x: x - r[3] / 2, y: y - r[4], key: y }); blocks.push([x - r[3] / 2 + 3, y - 10, r[3] - 6, 10]); }
  // ---- castillo de proa: más alto, con baranda y escalerita; cabrestante y bauprés ----
  g.save(); poly(g, D); g.clip(); g.fillStyle = 'rgba(255,240,210,.07)'; g.fillRect(xl, yF, B, y1 - yF); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(xl, yF - 6, B, 6); g.restore();
  items.push({ key: yF, fn: gg => { gg.fillStyle = O; gg.fillRect(xl + 8, yF - 20, B - 16, 4); gg.fillStyle = '#9a6a3c'; gg.fillRect(xl + 8, yF - 20, B - 16, 2); for (let x = xl + 10; x < xr - 10; x += 9) { if (Math.abs(x - cx) < 24) continue; gg.fillStyle = O; gg.fillRect(x, yF - 17, 4, 15); gg.fillStyle = '#7a5030'; gg.fillRect(x + 1, yF - 17, 2, 15); }
    for (let k = 0; k < 3; k++) { gg.fillStyle = k % 2 ? '#9a7450' : '#a67e58'; gg.fillRect(cx - 20, yF - 14 + k * 6, 40, 6); gg.fillStyle = 'rgba(0,0,0,.3)'; gg.fillRect(cx - 20, yF - 9 + k * 6, 40, 1); } } });
  blocks.push([xl, yF - 8, cx - 24 - xl, 8], [cx + 24, yF - 8, xr - cx - 24, 8]);
  const kyc = yF + 34; items.push({ key: kyc + 6, fn: gg => { gg.fillStyle = 'rgba(0,0,0,.3)'; gg.beginPath(); gg.ellipse(cx + 3, kyc + 5, 14, 6, 0, 0, 7); gg.fill(); gg.fillStyle = O; gg.fillRect(cx - 11, kyc - 18, 22, 22); gg.fillStyle = '#5a3a22'; gg.fillRect(cx - 9, kyc - 16, 18, 18); gg.fillStyle = '#7a4e2c'; gg.fillRect(cx - 9, kyc - 16, 4, 18);
    gg.fillStyle = O; gg.beginPath(); gg.ellipse(cx, kyc - 18, 12, 5, 0, 0, 7); gg.fill(); gg.fillStyle = '#8a5a34'; gg.beginPath(); gg.ellipse(cx, kyc - 18, 10, 4, 0, 0, 7); gg.fill(); } }); blocks.push([cx - 12, kyc - 8, 24, 12]);
  items.push({ key: y1 + 30, fn: gg => { gg.lineCap = 'round'; gg.strokeStyle = O; gg.lineWidth = 9; gg.beginPath(); gg.moveTo(cx, y1 - 30); gg.lineTo(cx, y1 + 46); gg.stroke(); gg.strokeStyle = '#7a4e2c'; gg.lineWidth = 5; gg.stroke(); gg.lineCap = 'butt';
    gg.strokeStyle = 'rgba(30,20,14,.8)'; gg.lineWidth = 1.4; gg.beginPath(); gg.moveTo(cx, y1 + 44); gg.lineTo(cx, palosY[palosY.length - 1] - 110); gg.stroke(); } });
  // ---- escena ----
  const S0 = { id: id + ':cubierta', name: def.n + ' · Cubierta', bid: id, rooms: [{ n: 'Cubierta' }], canvas: c, w: W, h: H, blocks, items, fires, lights: [], doors, X: v => v, Y: v => v, area: [0, 0, W, H], mar: true, amarrado: true };
  const yP = (yQ + yE) / 2; S0.dentro = (x, y) => inPoly([x, y], D) || (S0.amarrado && y > yP - 14 && y < yP + 14 && x < xl + 12 && x > 0);
  items.push({ key: yP + 14, fn: gg => { if (!S0.amarrado) return; gg.fillStyle = '#2a1a10'; gg.fillRect(0, yP - 12, xl + 8, 24); gg.fillStyle = '#8a5a34'; gg.fillRect(0, yP - 10, xl + 8, 20); gg.fillStyle = '#5a3a22'; for (let x = 4; x < xl + 8; x += 7) gg.fillRect(x, yP - 10, 1, 20); } });
  S0.pasarela = { r: [0, yP - 16, 30, 32], look: 'left', to: 'town', salida: [def.bajada[0].map(v => v * T), def.bajada[1]], entra: [[xl + 18, yP], 'right'] }; doors.push(S0.pasarela);
  // ---- dentro: un mismo plano con el bajo cubierta (pasillo y seis cuartos) y los dos cuartos del alcázar ----
  const Bi = buildInteriors({ id, n: def.n, int: def.dentro }), afuera = Bi.scenes.flatMap(s => s.doors.filter(d => d.to === 'town').map(d => [s, d]));
  const conecta = (x0, rx, ry, at) => { const [s, d] = afuera.find(([, d]) => Math.abs(d.args[0] - x0) < .6); d.to = S0.id; d.at = at; doors.push({ r: [rx - 18, ry - 18, 36, 36], look: 'down', to: s.id, at: s.doorArrival(...d.args) }); };
  const cn = def.conectar; conecta(cn.escotilla, cx, hy, [[cx, hy + 30], 'down']); cn.popa.forEach((x0, i) => conecta(x0, puertasX[i], yQ - 4, [[puertasX[i], yQ + 16], 'down']));
  const escot = doors[doors.length - 1 - cn.popa.length]; if (def.cerrada) escot.cerrada = def.cerrada;
  Object.assign(S0, { y0, y1, yQ, top, hy, cx, palosY, xl, xr, kyc, ty, yF }); // puntos con nombre, para las escenas y lo que se mira
  S0.anclas = { timon: [cx, ty + 14], timonel: [cx + 22, ty + 6], cofa: [cx + 18, palosY[0] + 6], bandera: [cx + 24, y0 + 22], cabrestante: [cx, kyc + 16], proa: [cx, y1 - 34], agua: [xl + 38, yE - 60], canon: [xl + 40, yQ + 46], centro: [cx + 30, (yQ + yE) / 2] };
  return { scenes: [S0, ...Bi.scenes], entrance: S0, sceneOfPt: Bi.sceneOfPt, def };
}

// los barcos de la historia (la Corneja, la Gaviota Blanca y la Tortuga Parda) pasan a la misma cubierta: alcázar con dos puertas, escaleras y castillo de proa.
// Debajo de la escotilla sigue lo que tenían; bajo el alcázar, un camarote y un pañol de popa.
function aCubiertaNueva(id, o) { const d = BARCOS[id], bj = d.bajo, x0 = bj.w + 4, esc = bj.puertas.find(p => p[4] === 'cubierta') || bj.puertas[0];
  d.dentro = { barco: true, w: x0 + 9, h: Math.max(bj.h, 4), cuartos: [...bj.cuartos, ['Camarote de popa', x0, 0, 5, 4, 'madera'], ['Pañol de popa', x0 + 5, 0, 4, 4, 'madera']], paredes: [...bj.paredes, [x0 + 5, 0, x0 + 5, 4]],
    puertas: [...bj.puertas, [x0 + 2, 4, 'h', 1], [x0 + 6.5, 4, 'h', 1]], ventanas: [...bj.ventanas, [x0 + 2, 0, 'h', 1, 'N']],
    muebles: [...bj.muebles, ['Cama', x0 + .3, .3, 1.4, 1.9], ['Baúl', x0 + 3.4, .3, 1.2, .8], ['Mesita', x0 + 3.6, 2.6, .9, .9], ['Sogas', x0 + 5.3, .3, 1.2, 1], ['Barriles', x0 + 7, 2.2, 1.6, 1.4], ['Cajas', x0 + 5.3, 2.4, 1.5, 1.2]] };
  Object.assign(d, o, { conectar: { escotilla: esc[0], popa: [x0 + 2, x0 + 6.5] }, construir: (i, def) => construirCubierta(i, def) }); }
aCubiertaNueva('corneja', { medidas: { B: 6.4, L: 16, Q: 4, F: 2.4, palos: [.5] }, ncanones: 1, colorCasco: '#2c2c34', colorFranja: '#5a5a66', colorVela: '#3a3a42' });
aCubiertaNueva('gaviota', { medidas: { B: 8, L: 22, Q: 4.8, F: 3, palos: [.38, .64] }, ncanones: 4, colorCasco: '#e8ecf2', colorFranja: '#2f4f9a', colorVela: '#f0f2f6' });
aCubiertaNueva('tortuga', { medidas: { B: 7.4, L: 19, Q: 4.4, F: 2.8, palos: [.4, .66] }, ncanones: 1, colorCasco: '#6a4428', colorFranja: '#8a2a2a', colorVela: '#d8c8a8' });
// lo que se mira en cada cubierta se coloca en sus puntos con nombre (el timón, la cofa, el cañón...)
const ANCLA_DE = [['timón', 'timon'], ['cofa', 'cofa'], ['cañón', 'canon'], ['bandera', 'bandera'], ['agua', 'agua'], ['cabrestante', 'cabrestante'], ['proa', 'proa']];
const anclaBarco = (id, k) => { const A = bld(id).entrance.anclas || {}, p = A[k] || A.centro; return [p[0] / T - MARGEN, p[1] / T - MARGEN]; };
