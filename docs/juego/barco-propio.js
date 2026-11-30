// Tu barco, el de Ama Sel: se sube por la grada cuando está terminado y es tu casa.
// Cubierta según el modelo, con tus colores, tus cañones y tu mascarón; abajo, cocina, camarote y bodega.
// Al subir, tu compañero deja de seguirte y se pone a lo suyo: Rufo cocina, Nerea estudia las cartas, Niklas entrena en cubierta.
const PLANTA_PROPIO = { liebre: { L: 13, H: 5, mastiles: [6.2], ancho: [4, 3, 3] }, albatros: { L: 16, H: 6, mastiles: [5.4, 10.6], ancho: [5, 4, 3] }, tortuga: { L: 17, H: 7, mastiles: [4.8, 9, 13], ancho: [5, 4, 5] } };
function defPropio() { const b = barcoDe() || { modelo: 'liebre', vela: 'crudo', casco: 'natural', canones: 0 }, M = MODELOS[b.modelo], P = PLANTA_PROPIO[b.modelo], { L, H } = P, [wc, wk, wb] = P.ancho, W = wc + wk + wb;
  const nc = (M.can + (b.canones || 0)) / 2, canones = Array.from({ length: Math.ceil(nc) }, (_, i) => 3.2 + i * (L - 6) / Math.max(1, Math.ceil(nc) - 1 || 1)).slice(0, Math.ceil(nc));
  return { n: b.nombre || M.corto, isla: 'goa', estilo: M.tipo, L, H, mastiles: P.mastiles, timon: [2.2, H / 2], escotilla: [L * .55, H / 2], canones, cabrestante: [L - 2.4, H / 2], ancla: L - 1.2, farol: [1, 1.3], bandera: [1.7, H - .6],
    pasarela: [94, 62.4], bajada: [[94, 62], 'up'], pasarelaCubierta: L * .5, pasarelaArriba: true, sprite: null, tablon: 62,
    colorCasco: PIEZAS.casco.ops[b.casco][2][1], colorFranja: PIEZAS.casco.ops[b.casco][2][2], colorVela: PIEZAS.vela.ops[b.vela][2][1],
    visible: () => S.isla === 'goa' && !!barcoDe() && progresoBarco() >= 2, subir: () => null, cerrada: () => null,
    cosas: [['barrel', L * .45, .9], ['barrel', L * .45 + .7, .8], ['crate', L - 3.4, H - .3], ['soga', 3.4, H - .2]],
    bajo: { w: W, h: 6, cuartos: [['Cocina', 0, 0, wc, 6, 'madera'], ['Camarote', wc, 0, wk, 6, 'madera'], ['Bodega', wc + wk, 0, wb, 6, 'madera']], paredes: [[wc, 0, wc, 6], [wc + wk, 0, wc + wk, 6]],
      puertas: [[1.5, 0, 'h', 1, 'cubierta'], [wc, 4.2, 'v', 1], [wc + wk, 4.2, 'v', 1]], ventanas: [[0, 2.5, 'v', 1, 'O'], [W, 2.5, 'v', 1, 'E']],
      muebles: [['Fogón', 2.8, .3, 1.4, 1.2], ['Alacena', .3, .2, 1.2, .9], ['Mesa', .6, 3, 2.6, 1.3], ['Barriles', wc - 1.4, 4.2, 1.2, 1.5],
        ['Cama', wc + .3, 3.3, 1.6, 2.4], ['Escritorio', wc + wk - 2.3, .3, 2, 1.1], ['Baúl', wc + .4, .5, 1.2, .9], ['Cajas', wc + wk + .3, .3, wb - .6, 1.4], ['Sacos', wc + wk + .3, 4.2, 1.5, 1.4], ['Sogas', wc + wk + wb - 1.4, 2.4, 1.1, 1]] } }; }
Object.defineProperty(BARCOS, 'propio', { get: () => defPropio(), enumerable: true, configurable: true });
// si cambias velas, casco o cañones en el astillero, el barco se vuelve a armar
let FIRMA_PROPIO = ''; function refrescarPropio() { const f = JSON.stringify(barcoDe()); if (f === FIRMA_PROPIO) return; FIRMA_PROPIO = f; if (BLD.propio) { for (const s of BLD.propio.scenes) delete SC[s.id]; delete BLD.propio; } }
Object.defineProperty(MIRAR_BARCO, 'propio', { enumerable: true, configurable: true, get: () => { const d = defPropio(); return [
  ['Mirar el timón', d.timon[0], d.timon[1] + .7, () => [`El timón de la ${d.n}. Todavía huele a resina y a las manos de Ama Sel.`, '(Lo giras un poco. Cruje. Es tuyo.)']],
  ['Mirar la bandera', d.bandera[0], d.bandera[1] + .4, () => ['Una bandera negra, sin dibujo todavía.', 'Habrá que pensarla. Lo que se pinta ahí no se borra.']],
  ['Mirar el cabrestante', d.cabrestante[0], d.cabrestante[1] + .7, () => ['El cabrestante es nuevo; el ancla, no. Ama Sel dice que un ancla con historia agarra mejor.']]]; } });
// la tripulación a bordo: cada uno tiene su sitio y su manera de matar el tiempo
const PUESTO = { rufo: { donde: 'cocina', x: 3.4, y: 1.9, dir: 'up', anim: 'slash', cada: 2600, dice: ['¡Prueba esto! No, espera, falta sal.', 'Un barco sin cocina es una balsa con ambiciones.', 'Hoy, guiso de lo que haya. Mañana, lo mismo pero mejor.'] },
  nerea: { donde: 'camarote', x: -1.3, y: 1.9, dir: 'up', anim: null, cada: 4000, dice: ['Si salimos con la marea de la tarde, ganamos medio día.', 'Esta carta tiene un error en el cabo de Goa. Lo he corregido.', 'Las corrientes del East Blue son tranquilas. Demasiado tranquilas.'] },
  niklas: { donde: 'cubierta', x: 9, y: 2.2, dir: 'right', anim: 'thrust', cada: 2200, dice: ['Uno, dos. Uno, dos. Mi padre contaba hasta mil.', 'La cubierta se mueve menos que el patio de la base. Bien.', 'Si nos abordan, que sea por la proa. Ahí estaré.'] } };
function sitioPuesto(p) { const I = BLD.propio; if (!I) return null; if (p.donde === 'cubierta') return [I.scenes[0].id, (p.x + MARGEN) * T, (p.y + MARGEN) * T];
  const sc = I.scenes.find(s => s.name && s.name.includes(p.donde === 'cocina' ? 'Cocina' : 'Camarote')); if (!sc) return null; const r = sc.rooms[0], x = p.x < 0 ? r.x + r.w + p.x : r.x + p.x; return [sc.id, sc.X(x), sc.Y(p.y)]; }
function tripulacionBarco(now) { refrescarPropio(); const c = F.stCompa && P(F.stCompa), p = c && PUESTO[F.stCompa]; if (!c || !p) return false;
  if (!G.scene.startsWith('propio:')) { if (c.aBordo) { c.aBordo = false; c.act = null; } return false; }
  const s = sitioPuesto(p); if (!s) return false; if (!c.aBordo) { c.aBordo = true; Object.assign(c, { scene: s[0], x: s[1], y: s[2], dir: p.dir, goal: null, quieto: true, proxAnim: now + 1200, proxDice: now + 3500 });
    if (!F.barcoPisado) { F.barcoPisado = true; later(600, () => narr([`(Subes a la ${BARCOS.propio.n}. La madera nueva cruje bajo tus pies.)`, 'Es tuyo. Bueno, vuestro.'])); learn(['goa', 'Nuestro barco', `Subí por primera vez a la ${BARCOS.propio.n}. Tiene cocina, camarote y bodega. Es lo más parecido a una casa desde Kalé.`]); } }
  if (c.scene === G.scene && now > c.proxAnim && !G.talking) { if (p.anim) act(c, p.anim, { fps: 10 }); else emote(c, '…', 1200); c.dir = p.dir; c.proxAnim = now + p.cada + Math.random() * 900; }
  if (c.scene === G.scene && now > c.proxDice && !G.talking && Math.hypot(c.x - G.x, c.y - G.y) < 200) { bubble(c, pick(p.dice), 2600); c.proxDice = now + 14000 + Math.random() * 8000; }
  return true; }
