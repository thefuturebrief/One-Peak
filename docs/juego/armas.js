// Armas: catálogo, grados, dibujo en el personaje (piezas LPC recoloreadas) e iconos para la bolsa (dibujados por código).
// Los nombres son originales. Los grados son los del mundo, y las armas con grado ocupan solo los huecos que el canon deja sin nombre.
const GRADOS = { saijo: 'Saijō Ō Wazamono', o: 'Ō Wazamono', ryo: 'Ryō Wazamono', waza: 'Wazamono', sin: 'Sin grado' };
// tipo: nombre, grupo (comun, oficio, personaje), familia (corte, golpe, asta, distancia, fuego). La pieza LPC se llama igual que el tipo (assets/armas/<tipo>.png)
const TIPO = {
  daga: ['Daga', 'comun', 'corte'], espada_corta: ['Espada corta', 'comun', 'corte'], sable: ['Sable', 'comun', 'corte'], lanza: ['Lanza', 'comun', 'asta'], hacha: ['Hacha de leñador', 'comun', 'golpe'],
  martillo: ['Martillo', 'comun', 'golpe'], garrote: ['Garrote', 'comun', 'golpe'], arco: ['Arco', 'comun', 'distancia'], tirachinas: ['Tirachinas', 'comun', 'distancia'], pistola: ['Pistola', 'comun', 'fuego'], mosquete: ['Mosquete', 'comun', 'fuego'],
  mandoble: ['Mandoble', 'oficio', 'corte'], maza: ['Maza', 'oficio', 'golpe'], cimitarra: ['Cimitarra', 'oficio', 'corte'], estoque: ['Estoque', 'oficio', 'corte'], ballesta: ['Ballesta', 'oficio', 'distancia'], alabarda: ['Alabarda', 'oficio', 'asta'], pico: ['Pico', 'oficio', 'golpe'],
  katana: ['Katana', 'personaje', 'corte'], guadana: ['Guadaña', 'personaje', 'asta'], tridente: ['Tridente', 'personaje', 'asta'], lanza_larga: ['Lanza larga', 'personaje', 'asta'], lanza_dragon: ['Lanza dragón', 'personaje', 'asta'], mangual: ['Mangual', 'personaje', 'golpe'],
  hacha_guerra: ['Hacha de guerra', 'personaje', 'golpe'], mandoble_fino: ['Mandoble fino', 'personaje', 'corte'], latigo: ['Látigo', 'personaje', 'golpe'], bumeran: ['Bumerán', 'personaje', 'distancia'], baston: ['Bastón', 'comun', 'asta'],
};
const TIPOS = Object.fromEntries(Object.entries(TIPO).map(([k, v]) => [k, v[0]]));
const GRUPOS = { comun: 'Común', oficio: 'De oficio', personaje: 'De personaje' };
// las que puedes elegir al empezar: las más distintas entre sí
const INICIALES = ['sable', 'mandoble', 'espada_corta', 'martillo', 'hacha', 'lanza', 'arco', 'daga'];
// hoja de oscuro a claro
const HOJA = {
  acero: ['#2a2e38', '#5c6474', '#9aa4b4', '#e4ecf4'], negra: ['#08080e', '#1a1a24', '#30303c', '#5e5e70'], plata: ['#2c3448', '#6a7898', '#b4c4e0', '#f4f8ff'],
  oro: ['#4a3010', '#8a6420', '#d6a83a', '#fff0a8'], bronce: ['#3a2210', '#7a4a22', '#b8783a', '#e8b878'], carmesi: ['#2a0a10', '#6a1a24', '#b8343e', '#f08a8a'],
  verdemar: ['#0a2a2a', '#1e5a56', '#3a9a8e', '#9ae8d8'], oxido: ['#2a1a12', '#5a3a24', '#8a6a4a', '#c0a080'], madera: ['#3a2414', '#6a4228', '#9a6a3e', '#c8965a'],
  hueso: ['#4a4030', '#8a7a60', '#c8b898', '#f4ecd8'], azul: ['#0c1a3a', '#24407a', '#4a78c8', '#a8c8ff'],
};
// id, nombre, tipo, grado, hoja, aura (color o nada), descripción
const ARMAS = [
  ['tsukikage', 'Tsukikage', 'katana', 'saijo', 'plata', '#8ab4ff', 'Dicen que su filo solo se ve de noche. De día parece una hoja vulgar, y por eso sigue sin dueño.'],
  ['umibozu', 'Umibōzu', 'lanza', 'saijo', 'verdemar', '#5ae0c8', 'Una lanza de asta negra que pesa como un mástil. Quien la empuña dice que oye el mar dentro.'],
  ['shiranami', 'Shiranami', 'sable', 'o', 'acero', '#e8f4ff', 'Ola blanca. Hoja larga, curva suave. Corta la espuma sin mojarse, según los que la vieron.'],
  ['rompemares', 'Rompemares', 'hacha_guerra', 'o', 'negra', '#c83a3a', 'Hacha de abordaje de hoja negra. Partió el palo mayor de un galeón de un solo golpe.'],
  ['durgan', 'Durgan', 'mandoble', 'o', 'oro', '#ffd27a', 'Espada ancha de empuñadura dorada. Sus dueños nunca mueren en la cama.'],
  ['colibri', 'Colibrí', 'estoque', 'ryo', 'plata', null, 'Ligero como una pluma. Pica tres veces antes de que veas la primera.'],
  ['kagero', 'Kagerō', 'katana', 'ryo', 'carmesi', null, 'Hoja de reflejos rojos. Tiembla como el aire caliente cuando se desenvaina.'],
  ['campana', 'Campana de Bronce', 'maza', 'ryo', 'bronce', null, 'Suena al golpear. Los marineros dicen que se oye desde la otra punta del puerto.'],
  ['diente', 'Diente de Sirena', 'daga', 'ryo', 'hueso', null, 'Hoja de hueso blanco, más dura que el acero. Nadie sabe de qué animal salió.'],
  ['arpon_norte', 'Arpón del Norte', 'lanza', 'ryo', 'azul', null, 'Forjado para cazar reyes marinos. Tiene la punta mellada por algo muy grande.'],
  ['nagi', 'Nagi', 'katana', 'waza', 'acero', null, 'Calma chicha. Una katana honrada, sin historia, que no falla.'],
  ['viento_sur', 'Viento Sur', 'espada_corta', 'waza', 'acero', null, 'Espada de oficial retirado. Bien equilibrada, mejor cuidada.'],
  ['lenadora', 'Leñadora', 'hacha', 'waza', 'acero', null, 'Empezó cortando troncos en un astillero y acabó cortando otras cosas.'],
  ['aguja', 'Aguja de Plata', 'estoque', 'waza', 'plata', null, 'Fina como un hilo. Se dobla y no se rompe.'],
  ['garza', 'Garza', 'lanza', 'waza', 'acero', null, 'Lanza de punta larga y asta de fresno. Un pescador de Goa la usaba para los tiburones del cabo.'],
  ['escama', 'Escama', 'daga', 'waza', 'verdemar', null, 'Daga corta de hoja verdosa. Cabe en una bota.'],
  ['astillero', 'Martillo de Astillero', 'martillo', 'waza', 'acero', null, 'Clavaba quillas. Ahora rompe cascos.'],
  ['colmillo_negro', 'Colmillo Negro', 'guadana', 'ryo', 'negra', null, 'La guadaña de «Garra» Dorne. La hoja es curva como un garfio y está mellada en tres sitios.'],
  ['remo', 'Remo', 'baston', 'sin', 'madera', null, 'El remo de Brin. Lleva cuarenta años en el agua y un día en la espalda de un pirata.'],
  ['reglamento', 'Espada de reglamento', 'espada_corta', 'sin', null, null, 'La espada corta de los marines rasos. Fea, fiable y sin nombre.'],
].map(([id, n, tipo, grado, hoja, aura, desc]) => ({ id, n, tipo, grado, hoja, aura, desc }));
// las armas de tu padre: una por cada tipo inicial, viejas pero buenas
const DEL_PADRE = { sable: 'Marejada', mandoble: 'Rompeolas', espada_corta: 'Aguja de Proa', martillo: 'Ancla de Mano', hacha: 'Hacha de Proa', lanza: 'Arpón Viejo', arco: 'Arco de Gaviero', daga: 'Colmillo' };
for (const [tipo, n] of Object.entries(DEL_PADRE)) ARMAS.push({ id: 'padre_' + tipo, n, tipo, grado: 'sin', hoja: 'oxido', desc: 'Era de tu padre. Está gastada y huele a sal, pero aguanta.' });
for (const tipo of INICIALES) ARMAS.push({ id: 'madera_' + tipo, n: TIPOS[tipo] + ' de madera', tipo, grado: 'sin', hoja: 'madera', desc: 'De entrenamiento. Duele igual, pero no corta.' });
const DESC_TIPO = { comun: 'Un arma corriente, de las que se venden en cualquier puerto.', oficio: 'Un arma de oficio: hace falta saber usarla.', personaje: 'No es un arma que lleve cualquiera.' };
for (const [tipo, [n, gr]] of Object.entries(TIPO)) if (!ARMAS.some(a => a.id === tipo)) ARMAS.push({ id: tipo, n, tipo, grado: 'sin', hoja: null, desc: DESC_TIPO[gr] });
// calidades de las armas comunes y de oficio (armería de Goa): la corriente es el tipo a secas
const CALIDAD = { tosca: ['Tosca', .6, 'oxido', 'Hoja con óxido y mellas. Sirve, pero no le pidas mucho.', -3], fina: ['Fina', 2.5, 'plata', 'Acero pulido y bien templado. Aguanta más y corta mejor.', 4] };
for (const [tipo, [n, gr]] of Object.entries(TIPO)) if (gr !== 'personaje' && TIPO[tipo][2] !== 'fuego') for (const [c, [cn, , hoja, d]] of Object.entries(CALIDAD))
  ARMAS.push({ id: tipo + '__' + c, n: `${n} ${cn.toLowerCase()}`, tipo, grado: 'sin', hoja, calidad: c, desc: d });
// series: como los herreros que forjan varias hermanas de una misma hoja (ninguna es del canon; aún no están en ninguna tienda)
ARMAS.push(
  { id: 'marea_1', n: 'Marea Primera', tipo: 'sable', grado: 'waza', hoja: 'acero', serie: 'Las Mareas de Orrin', desc: 'La primera de tres hermanas que forjó Orrin el Sordo. Hoja ondulada como la resaca. Sus hermanas andan sueltas por el mar.' },
  { id: 'marea_2', n: 'Marea Segunda', tipo: 'sable', grado: 'waza', hoja: 'azul', serie: 'Las Mareas de Orrin', desc: 'La segunda Marea. Dicen que, juntas, las tres hojas cantan como el mar contra un casco.' },
  { id: 'marea_3', n: 'Marea Tercera', tipo: 'sable', grado: 'ryo', hoja: 'verdemar', serie: 'Las Mareas de Orrin', desc: 'La última y la mejor. Orrin se quedó sordo forjándola; desde entonces solo oía el mar.' },
  { id: 'boca_de_mero', n: 'Boca de Mero', tipo: 'sable', grado: 'waza', hoja: 'acero', desc: 'La hoja sale de la boca de un mero de bronce. Su dueño, un pirata de Loguetown, jura que el pez muerde.' });
// diseño propio de cada arma con nombre: así ninguna se parece a la del montón
const DISENO = {
  tsukikage: { guarda: 'luna', metal: 'plata', puno: '#1e2a4a', hoja: 'hamon', borla: '#8ab4ff', vaina: ['#101828', '#24345a'] }, shiranami: { guarda: 'flor', metal: 'plata', puno: '#d8dce4', trenza: '#6a7898', hoja: 'hamon' },
  durgan: { guarda: 'alas', metal: 'oro', puno: '#6a1a24', pomo: 'gema', gema: '#c8402e' }, colibri: { guarda: 'taza', metal: 'plata', puno: '#2a6a5a', pomo: 'anilla' },
  kagero: { guarda: 'tsuba_cuadrada', metal: 'hierro', puno: '#6a1a24', hoja: 'hamon', borla: '#c8402e', vaina: ['#2a0a10', '#5a1a24'] }, diente: { guarda: 'alas', metal: 'bronce', puno: '#4a6a7a' },
  nagi: { guarda: 'tsuba', metal: 'hierro', puno: '#2a2a3a' }, viento_sur: { guarda: 'cruz', metal: 'plata', puno: '#3a5a8a', pomo: 'anilla' }, aguja: { guarda: 'taza', metal: 'plata', puno: '#e8e2d0', hoja: 'grabado' },
  escama: { guarda: 'pez', color: '#3a9a8e', metal: 'bronce' }, boca_de_mero: { guarda: 'pez', color: '#c8743a', metal: 'bronce', puno: '#4a2c18', borla: '#c8402e' },
  marea_1: { guarda: 'flor', metal: 'plata', puno: '#24407a', hoja: 'hamon', pomo: 'anilla' }, marea_2: { guarda: 'flor', metal: 'plata', puno: '#24407a', hoja: 'hamon', pomo: 'anilla', borla: '#4a78c8' },
  marea_3: { guarda: 'flor', metal: 'oro', puno: '#1e5a56', hoja: 'hamon', pomo: 'gema', gema: '#3a9a8e', borla: '#9ae8d8' },
  umibozu: { asta: ['#0e1414', '#22302e'], borla: '#5ae0c8', cinta: '#3a9a8e' }, arpon_norte: { asta: ['#1a2440', '#2e4a8a'], cinta: '#e8e2d0' }, garza: { asta: ['#6a5a48', '#a89878'], borla: '#e8e2d0' },
  rompemares: { asta: ['#140c08', '#2c2028'], borla: '#c83a3a' }, lenadora: { asta: ['#4a2c18', '#8a5a34'], cinta: '#c8402e' }, astillero: { cinta: '#e8c860' }, campana: { cinta: '#d8a060' }, colmillo_negro: { borla: '#8a1a1a' } };
for (const a of ARMAS) if (DISENO[a.id]) a.diseno = DISENO[a.id];
const arma = id => ARMAS.find(a => a.id === id);
// lo que suma el arma al daño: la calidad o el grado
const bonoArma = id => { const a = id && arma(id); if (!a) return 0; return a.calidad ? CALIDAD[a.calidad][4] : { waza: 6, ryo: 9, o: 12, saijo: 16 }[a.grado] || 0; };

// ---------- en el personaje ----------
// assets/armas/<tipo>.png + armas.json: por animación, delante (f) y detrás (b): [y, celda, cuadros]
let ARMA_MAN = {}; const ARMA_IMG = {}, ARMA_TINTE = {};
const cargarArmas = async () => { try { ARMA_MAN = await (await fetch('assets/armas/armas.json')).json(); } catch (e) { ARMA_MAN = {}; } };
function atlasArma(tipo) { if (!(tipo in ARMA_IMG)) { ARMA_IMG[tipo] = null; loadImg('assets/armas/' + tipo + '.png').then(i => ARMA_IMG[tipo] = i, () => {}); } return ARMA_IMG[tipo]; }
// con qué animación del cuerpo ataca: la que el arma trae
const golpeDe = a => { if (!a) return 'slash'; if (TIPO[a.tipo][2] === 'fuego') return 'shoot'; const m = ARMA_MAN[a.tipo] || {}; return m.slash ? 'slash' : m.thrust ? 'thrust' : m.shoot ? 'shoot' : 'slash'; };
// color propio solo para las que lo tienen: la hoja (gris claro) toma la rampa; la madera tiñe todo
function tinte(a) { const im = atlasArma(a.tipo); if (!im || !a.hoja) return im; const k = a.id; if (ARMA_TINTE[k]) return ARMA_TINTE[k];
  const [c, g] = mkCanvas(im.width, im.height); g.drawImage(im, 0, 0); const id = g.getImageData(0, 0, c.width, c.height), d = id.data, ramp = HOJA[a.hoja].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]), todo = a.hoja === 'madera';
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (.3 * r + .59 * gg + .11 * b) / 255;
    if (todo || (mx > 70 && (mx - mn) / mx < .16)) { const t = Math.min(2.999, l * 3.2), k0 = Math.floor(t), f = t - k0, A = ramp[k0], B = ramp[k0 + 1]; d[i] = A[0] + (B[0] - A[0]) * f; d[i + 1] = A[1] + (B[1] - A[1]) * f; d[i + 2] = A[2] + (B[2] - A[2]) * f; } }
  g.putImageData(id, 0, 0); return ARMA_TINTE[k] = c; }
function drawArma(g, a, x, y, dir, anim, frame, tras) {
  if (TIPO[a.tipo] && TIPO[a.tipo][2] === 'fuego') return drawFuego(g, a, x, y, dir, anim, frame, tras);
  if (anim === 'hurt') return; const e = (ARMA_MAN[a.tipo] || {})[anim]; if (!e) return; const L = e[tras ? 'b' : 'f']; if (!L) return; const im = tinte(a); if (!im) return;
  const [y0, c, n] = L, f = Math.min(frame | 0, n - 1), off = (c - 64) / 2;
  g.drawImage(im, f * c, y0 + ROW[dir] * c, c, c, Math.round(x - 32 - off), Math.round(y - 60 - off), c, c);
}
// ---------- armas de fuego: un solo diseño de pistola y uno de mosquete, para todos ----------
// Se dibujan una vez (mirando a la derecha) y se colocan en la mano según el cuadro de la animación de disparo.
// La mano adelantada del cuerpo LPC en la pose de disparo (medida en las hojas base): x 50-51, y de 34 a 30 y vuelta a 34.
const MANO_DISP = [[38, 36], [38, 36], [46, 41], [49, 41], [49, 34], [50, 32], [50, 30], [50, 31], [50, 33], [50, 34], [50, 34], [50, 34], [50, 34]];
const FUEGO_SPR = {};
function spriteFuego(tipo, hoja) { const k = tipo + hoja; if (FUEGO_SPR[k]) return FUEGO_SPR[k]; const M = HOJA[hoja || 'acero'], O = '#140c08', W = ['#3a2214', '#6a4024', '#8e5a32', '#b07a48'], B = ['#6a4a14', '#b08a2a', '#e8c860'];
  let c, g, info; const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (tipo === 'mosquete') { [c, g] = mkCanvas(42, 10); // culata, llave, caja, cañón largo con abrazaderas y baqueta
    px(1, 3, 13, 5, O); px(0, 4, 2, 4, O); px(1, 4, 12, 3, W[1]); px(2, 4, 10, 1, W[2]); px(1, 7, 3, 1, O); px(1, 4, 1, 3, B[1]);   // culata con cantonera
    px(11, 3, 6, 4, O); px(12, 4, 4, 2, M[2]); px(12, 4, 4, 1, M[3]); px(14, 2, 2, 2, O); px(14, 2, 1, 1, M[2]);                    // llave y pedernal
    px(13, 6, 4, 3, O); px(14, 7, 2, 1, B[1]);                                                                                       // guardamonte
    px(16, 4, 16, 3, O); px(16, 5, 15, 1, W[1]); px(16, 4, 15, 1, W[2]);                                                            // caja de madera
    px(15, 2, 27, 3, O); px(16, 3, 25, 1, M[1]); px(16, 3, 25, 1, M[2]); px(16, 3, 24, 1, M[2]); px(17, 3, 22, 1, M[3]);             // cañón
    px(16, 6, 20, 1, '#2a1a10');                                                                                                     // baqueta
    for (const x of [22, 29]) { px(x, 2, 2, 5, O); px(x, 3, 1, 3, B[2]); } px(40, 1, 1, 2, M[3]); px(41, 2, 1, 3, O);              // abrazaderas, mira, boca
    info = { c, mano: [24, 4], boca: [41, 3], atras: 13 }; }
  else { [c, g] = mkCanvas(20, 11); // pistola de chispa: empuñadura curva con pomo, llave, cañón corto
    px(1, 4, 6, 7, O); px(2, 5, 4, 5, W[1]); px(2, 5, 2, 5, W[2]); px(0, 8, 4, 3, O); px(1, 9, 2, 1, B[1]);                     // empuñadura y pomo
    px(5, 2, 5, 5, O); px(6, 3, 3, 3, M[2]); px(6, 3, 3, 1, M[3]); px(7, 1, 2, 2, O);                                               // llave
    px(6, 6, 4, 3, O); px(7, 7, 2, 1, B[1]);                                                                                         // guardamonte
    px(8, 2, 12, 4, O); px(9, 3, 10, 2, M[1]); px(9, 3, 10, 1, M[2]); px(10, 3, 8, 1, M[3]); px(18, 2, 1, 1, M[3]);                 // cañón
    px(8, 5, 6, 1, W[1]);
    info = { c, mano: [3, 5], boca: [19, 4], atras: 0 }; }
  return FUEGO_SPR[k] = info; }
// coloca el arma con la mano en (hx, hy), mirando a la derecha (s = 1) o a la izquierda (s = -1)
function ponFuego(g, sp, hx, hy, s, ang = 0) { g.save(); g.translate(hx, hy); g.scale(s, 1); g.rotate(ang); g.drawImage(sp.c, -sp.mano[0], -sp.mano[1]); g.restore(); }
function fogonazo(g, x, y, s, k) { // k: 0 al disparar, 1 cuando se apaga
  if (k < .5) { const r = 6 * (1 - k * 1.6); g.fillStyle = 'rgba(255,240,170,.95)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = i % 2 ? r * .45 : r; g.lineTo(x + s * (Math.cos(a) * rr + r * .6), y + Math.sin(a) * rr * .7); } g.fill();
    g.fillStyle = 'rgba(255,150,50,.9)'; g.beginPath(); g.arc(x + s * 2, y, 2.2, 0, 7); g.fill(); }
  for (let i = 0; i < 3; i++) { const kk = Math.max(0, k - i * .12); if (kk <= 0) continue; g.fillStyle = `rgba(225,225,225,${.5 * (1 - kk)})`; g.beginPath(); g.arc(x + s * (4 + kk * 10 + i * 3), y - kk * 8 - i, 2 + kk * 4, 0, 7); g.fill(); } }
// tras: capa de detrás del cuerpo (mosquete colgado a la espalda)
function drawFuego(g, a, x, y, dir, anim, f, tras) {
  const sp = spriteFuego(a.tipo, a.hoja), rifle = a.tipo === 'mosquete', s = dir === 'left' ? -1 : 1, fr = Math.min(12, f | 0);
  g.save(); g.translate(Math.round(x - 32), Math.round(y - 60)); // coordenadas del cuadro de 64 x 64
  if (anim === 'shoot' && !tras) {
    if (dir === 'left' || dir === 'right') { const [mx, my] = MANO_DISP[fr], hx = s > 0 ? mx - 1 : 64 - mx, hy = my + 1, retro = fr === 8 ? 2 : fr === 9 ? 1 : 0, ang = fr < 4 ? .9 - fr * .22 : fr === 8 ? -.12 : fr === 9 ? -.05 : 0;
      ponFuego(g, sp, hx - s * retro, hy, s, ang);
      if (fr >= 8) { const bx = hx + s * (sp.boca[0] - sp.mano[0]), by = hy + (sp.boca[1] - sp.mano[1]) - (fr === 8 ? 2 : 0); fogonazo(g, bx, by, s, (fr - 8) / 5); } }
    else if (dir === 'down' && fr >= 4) { const cx = 27, cy = 33; g.fillStyle = '#140c08'; g.fillRect(cx - 3, cy - 3, 7, rifle ? 8 : 6); g.fillStyle = HOJA[a.hoja || 'acero'][2]; g.fillRect(cx - 2, cy - 2, 5, 4); g.fillStyle = '#050505'; g.beginPath(); g.arc(cx + .5, cy, 1.4, 0, 7); g.fill();
      if (rifle) { g.fillStyle = '#6a4024'; g.fillRect(cx - 2, cy + 2, 5, 3); }
      if (fr >= 8 && fr < 10) { const r = fr === 8 ? 5 : 3; g.fillStyle = 'rgba(255,240,170,.9)'; g.beginPath(); for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2, rr = i % 2 ? r * .4 : r; g.lineTo(cx + .5 + Math.cos(an) * rr, cy + 1 + Math.sin(an) * rr); } g.fill(); } }
  } else if (anim !== 'shoot' && anim !== 'hurt') {
    if (rifle) { // colgado a la espalda, en diagonal; de frente asoma por encima del hombro
      const detras = dir !== 'up'; if (tras === detras) { g.save(); if (dir === 'left' || dir === 'right') { g.translate(32 - s * 10, 32); g.scale(s, 1); g.rotate(-1.75); } else { g.translate(dir === 'up' ? 31 : 30, dir === 'up' ? 33 : 30); g.rotate(dir === 'up' ? -1.1 : -2.25); } g.drawImage(sp.c, -21, -4); g.restore(); } }
    else if (!tras && dir !== 'up') { // pistola en la funda: cuero en la cadera y la culata asomando
      const hx = dir === 'down' ? 39 : 32 - s * 2, hy = 41; g.fillStyle = '#140c08'; g.fillRect(hx - 2, hy - 1, 5, 7); g.fillStyle = '#5a3a20'; g.fillRect(hx - 1, hy, 3, 5); g.fillStyle = '#7a5030'; g.fillRect(hx - 1, hy, 1, 5);
      g.fillStyle = '#140c08'; g.fillRect(hx - 2 + (dir === 'left' ? -1 : 1), hy - 5, 3, 5); g.fillStyle = '#8e5a32'; g.fillRect(hx - 1 + (dir === 'left' ? -1 : 1), hy - 4, 1, 3); }
  }
  g.restore();
}

// ---------- icono (bolsa, tienda, avisos) ----------
// Pixel art de 32 x 32: cada pieza se traza en vector, se pasa a píxeles enteros (sin medios tonos) y al final se contornea.
// Casi todas se diseñan de pie (punta arriba, centro en 0,0, de -20 a 20) y se giran 45° para que apunten arriba a la derecha.
// espadas: largo de hoja, ancho, curva, guarda, largo del puño
const FORMA_ESPADA = { daga: [12, 3, 0, 'cruz', 4], espada_corta: [17, 3, 0, 'cruz', 5], sable: [20, 2.6, .5, 'cazoleta', 5], mandoble: [24, 4, 0, 'cruz', 7], mandoble_fino: [24, 2.6, 0, 'cruz', 7],
  cimitarra: [18, 3.4, .9, 'cruz', 5], katana: [22, 2.2, .35, 'tsuba', 7], estoque: [24, 1.4, 0, 'taza', 5] };
const METAL = { oro: ['#6a4a14', '#b08a2a', '#e8c860'], plata: ['#3c4250', '#9aa4b4', '#eef2f6'], hierro: ['#1c1e24', '#4a4e58', '#80868e'], bronce: ['#3a2210', '#9a6230', '#d8a060'] };
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// pintaArma: la misma pieza para el icono (icono: true, cabe en 32 x 32) o para llevarla encima (ángulo y escala libres; funda: envainada).
// Devuelve el lienzo recortado y el punto de enganche (la guarda en las espadas; el centro, o «ancla», en lo demás).
function pintaArma(a, { ang = Math.PI / 4, k: k0 = 1, funda = false, icono = false, ancla = [0, 0] } = {}) {
  const N = 32, W2 = 64, [lc, lg] = mkCanvas(W2, W2), H = HOJA[a.hoja || 'acero'], O = '#140c08', M = ['#3a2414', '#6a4228', '#9a6a3e', '#c8965a'], Au = ['#6a4a14', '#b08a2a', '#e8c860'], t = a.tipo;
  let k = k0, work = new ImageData(W2, W2), anc = ancla;
  // pinta una pieza: fn traza con fill/stroke en blanco; lo que cubre más de la mitad del píxel queda del color dado
  const capa = (col, fn, rot = true) => { lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W2, W2); lg.translate(W2 / 2, W2 / 2); lg.scale(k, k); if (rot) lg.rotate(ang); else lg.translate(-16, -16);
    lg.fillStyle = lg.strokeStyle = '#fff'; lg.lineCap = 'round'; lg.lineJoin = 'round'; fn(lg); const s = lg.getImageData(0, 0, W2, W2).data, d = work.data, [r, gg, b] = hexRGB(col);
    for (let i = 0; i < s.length; i += 4) if (s[i + 3] >= 128) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; } };
  const caja = () => { let x0 = W2, y0 = W2, x1 = -1, y1 = -1; for (let y = 0; y < W2; y++) for (let x = 0; x < W2; x++) if (work.data[(y * W2 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; };
  const dibuja = () => {
  const R = (x, y, w, h) => q => q.fillRect(x, y, w, h), P = pts => q => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); },
    Ln = (pts, w) => q => { q.lineWidth = w; q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); }, C = (x, y, r) => q => { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  // diseño propio de las armas con nombre (ver DISENO): guarda, pomo, puño, metal de las guarniciones, rasgos de la hoja, borla, asta y cintas
  const DZ = a.diseno || {}, Mt = DZ.metal ? METAL[DZ.metal] : Au, PU = DZ.puno || (t === 'katana' ? '#2a2a3a' : M[1]);
  const borla = (x, y) => { if (!DZ.borla) return; capa(DZ.borla, Ln([[x, y], [x + .6, y + 3.4]], 1)); capa(DZ.borla, C(x + .8, y + 4.6, 1.5)); };
  const asta = (y0, y1, w = 2.4) => { const [ca, cb] = DZ.asta || [M[1], M[2]]; capa(ca, R(-w / 2, y1, w, y0 - y1)); capa(cb, R(-w / 2, y1, w / 2, y0 - y1)); if (DZ.cinta) for (const yy of [y1 + 2, y1 + 5, y0 - 6]) capa(DZ.cinta, R(-w / 2 - .3, yy, w + .6, 1.2)); borla(w / 2 + .2, y1 + 1.5); };
  if (FORMA_ESPADA[t]) { const [Lb, W, cur, guard0, gl] = FORMA_ESPADA[t], guard = DZ.guarda || guard0, tot = Lb + gl + 4, y0 = tot / 2, gy = y0 - 2 - gl - 1, n = 16;
    const eje = s => [cur * 9 * s * s, gy - 1 - s * Lb], ancho = s => (t === 'cimitarra' ? W * (1 + .5 * Math.min(1, s / .75)) : W) * (s < .8 ? 1 : (1 - s) / .2);
    anc = [0, gy]; const izq = [], der = []; for (let k = 0; k <= n; k++) { const s = k / n, [x, y] = eje(s), w = ancho(s) / 2; izq.push([x - w, y]); der.unshift([x + w, y]); }
    if (funda) { const fw = s => Math.max(W, 2.4) / 2 + .6 - (s > .9 ? (s - .9) * 6 : 0), fi = [], fd = []; for (let k = 0; k <= n; k++) { const s = k / n, [x, y] = eje(s); fi.push([x - fw(s), y]); fd.unshift([x + fw(s), y]); }
      const cue = DZ.vaina || (t === 'katana' ? ['#14141c', '#2e2e3c'] : ['#3a2214', '#6a4228']); capa(cue[0], P([...fi, ...fd])); capa(cue[1], Ln(fi.slice(1, n - 1).map(([x, y]) => [x + .8, y]), 1));
      capa(Mt[1], P([...fi.slice(0, 2), ...fd.slice(-2)])); capa(Mt[1], P([...fi.slice(n - 2), ...fd.slice(0, 2)])); }
    else { if (DZ.hoja === 'dientes') for (let k = 3; k < n - 2; k += 2) { const [x, y] = der[n - k], [x2, y2] = der[n - k - 1]; capa(H[1], P([[x, y], [x + 1.4, (y + y2) / 2], [x2, y2]])); }
      capa(H[1], P([...izq, ...der])); capa(H[2], P([...izq, ...der.map(([x, y], i) => [x - Math.max(0, ancho(1 - i / n) * .45), y])])); // filo claro del lado de fuera
      capa(H[3], Ln(izq.slice(1, n - 1).map(([x, y]) => [x + .6, y]), 1));
      if (DZ.hoja === 'hamon') capa(H[3], Ln(izq.slice(1, n - 2).map(([x, y], k) => [x + ancho(k / n) * .55 + Math.sin(k * 1.7) * .35, y]), .9));
      if (DZ.hoja === 'grabado') for (let k = 2; k < n - 4; k += 2) { const [x, y] = eje(k / n); capa(DZ.tinta || '#f2c14e', R(x - .45, y, .9, .9)); }
      if (DZ.hoja === 'doble' && W >= 2.4) for (const dx of [-.5, .5]) capa(H[1], Ln([[dx, gy - 2], [dx, gy - 1 - Lb * .55]], .8));
      else if (W >= 3 && !cur) capa(H[1], Ln([[0, gy - 2], [0, gy - 1 - Lb * .6]], 1)); } // acanaladura
    capa(PU, R(-1.3, gy + 1, 2.6, gl + .5)); if (t === 'katana' || DZ.puno) for (let k = 0; k < gl; k += 2) capa(DZ.trenza || '#d8d0c0', R(-.5, gy + 1.5 + k, 1, 1));
    if (guard === 'cruz') { const G = W / 2 + 3; capa(Mt[1], R(-G, gy - .5, 2 * G, 2)); capa(Mt[2], R(-G, gy - .5, 2 * G, 1)); }
    if (guard === 'tsuba') { capa(Mt[0], q => { q.beginPath(); q.ellipse(0, gy + .5, 3.4, 1.4, 0, 0, 7); q.fill(); }); capa(Mt[1], R(-2.4, gy, 4.8, 1)); }
    if (guard === 'tsuba_cuadrada') { capa(Mt[0], R(-3.6, gy - .7, 7.2, 2.8)); capa(Mt[1], R(-2.9, gy - .2, 5.8, 1.3)); capa(Mt[2], R(-2.9, gy - .2, 5.8, .6)); }
    if (guard === 'flor') { for (const dx of [-2.7, 0, 2.7]) capa(Mt[1], C(dx, gy + .5, dx ? 1.5 : 2)); capa(Mt[2], C(-.4, gy, .8)); }
    if (guard === 'luna') { capa(Mt[1], q => { q.lineWidth = 1.7; q.beginPath(); q.arc(0, gy + 3, 4.6, Math.PI * 1.12, Math.PI * 1.88); q.stroke(); }); capa(Mt[2], C(0, gy - 1.4, .9)); }
    if (guard === 'alas') { capa(Mt[1], Ln([[-5.5, gy - 3.4], [-2, gy - .4], [0, gy + .6], [2, gy - .4], [5.5, gy - 3.4]], 1.7)); capa(Mt[2], Ln([[-5, gy - 3.4], [-2, gy - .9]], .8)); }
    if (guard === 'calavera') { capa('#e8e2d0', C(0, gy + .2, 2.9)); capa('#e8e2d0', R(-1.6, gy + 1.6, 3.2, 1.6)); capa('#140c08', R(-1.7, gy - .4, 1.2, 1.3)); capa('#140c08', R(.5, gy - .4, 1.2, 1.3)); }
    if (guard === 'pez') { const pc = DZ.color || '#d0703a'; capa(pc, q => { q.beginPath(); q.ellipse(0, gy + .6, 2.8, 4.2, 0, 0, 7); q.fill(); }); capa(pc, P([[0, gy + 3.6], [-3.8, gy + 6.6], [-.6, gy + 5.4], [.6, gy + 5.4], [3.8, gy + 6.6]]));
      capa(pc, P([[-2.6, gy], [-4.6, gy + 1.8], [-2.4, gy + 2]])); capa(pc, P([[2.6, gy], [4.6, gy + 1.8], [2.4, gy + 2]])); capa('#f4ecd8', C(-.9, gy - 1.6, .8)); capa('#140c08', R(-1.1, gy - 1.8, .6, .6)); capa('#f0b080', Ln([[1.2, gy - 1], [1.2, gy + 2.6]], .7)); }
    if (guard === 'cazoleta') { capa(Mt[1], R(-3, gy - .5, 6, 2)); capa(Mt[1], q => { q.lineWidth = 1.2; q.beginPath(); q.moveTo(3, gy + .5); q.quadraticCurveTo(5, y0 - 2, .5, y0 - 1); q.stroke(); }); }
    if (guard === 'taza') { capa(Mt[1], C(0, gy + 1, 3.2)); capa(Mt[2], C(-.6, gy + .4, 1.4)); capa(Mt[1], R(-4.5, gy - .5, 9, 1.2)); }
    if (DZ.pomo === 'anilla') capa(Mt[1], q => { q.lineWidth = 1.1; q.beginPath(); q.arc(0, y0 - .4, 1.6, 0, 7); q.stroke(); });
    else if (DZ.pomo === 'gema') { capa(Mt[1], C(0, y0 - 1, 2)); capa(DZ.gema || '#c8402e', P([[0, y0 - 2.6], [1.3, y0 - 1], [0, y0 + .6], [-1.3, y0 - 1]])); }
    else { capa(Mt[1], C(0, y0 - 1, 1.8)); capa(Mt[2], R(-.8, y0 - 2, 1, 1)); }
    borla(.4, y0); }
  else if (t === 'hacha') { asta(19, -17); capa(H[1], R(-3.4, -18, 7, 6)); capa(H[2], P([[3, -18.5], [8.5, -21.5], [10.5, -14.5], [8.5, -7.5], [3, -11.5]])); capa(H[3], Ln([[9, -20.5], [10, -14.5], [8.5, -8.5]], 1)); capa(H[1], R(-3.4, -18, 1.5, 6)); }
  else if (t === 'hacha_guerra') { asta(20, -16); for (const s of [1, -1]) { capa(H[1], P([[s * 1.5, -18], [s * 7, -22.5], [s * 11.5, -14.5], [s * 7, -5.5], [s * 1.5, -10]])); capa(H[2], P([[s * 3, -17], [s * 7, -20.5], [s * 10, -14.5], [s * 7, -7.5], [s * 3, -11]])); capa(H[3], Ln([[s * 7.5, -21], [s * 11, -14.5], [s * 7.5, -6.5]], 1)); }
    capa(H[1], P([[-1.4, -17], [0, -22], [1.4, -17]])); capa(H[1], R(-2, -18, 4, 9)); }
  else if (t === 'martillo') { asta(20, -13); capa(H[1], R(-7.5, -20, 15, 8)); capa(H[2], R(-7.5, -20, 15, 5.5)); capa(H[3], R(-7.5, -20, 15, 1.4)); capa(H[3], R(-7.5, -20, 1.4, 6)); capa(M[0], R(-1.6, -12.5, 3.2, 1.6)); }
  else if (t === 'maza') { asta(20, -10, 2.6); capa(M[0], R(-1.6, 12, 3.2, 6)); capa(H[1], C(0, -15, 4.8)); for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3 + Math.PI / 6; capa(H[2], P([[Math.cos(an - .35) * 3, -15 + Math.sin(an - .35) * 3], [Math.cos(an) * 7.5, -15 + Math.sin(an) * 7.5], [Math.cos(an + .35) * 3, -15 + Math.sin(an + .35) * 3]])); }
    capa(H[2], C(0, -15, 3)); capa(H[3], C(-1.2, -16.4, 1.3)); capa(H[2], C(0, -21.5, 1.4)); }
  else if (t === 'pico') { asta(20, -14); const arco = [], dentro = []; for (let k = 0; k <= 20; k++) { const u = k / 20, an = (-165 + 150 * u) * Math.PI / 180, th = .4 + 2.8 * Math.pow(Math.sin(Math.PI * u), .7), r = 12;
      arco.push([Math.cos(an) * (r + th / 2), -5 + Math.sin(an) * (r + th / 2)]); dentro.unshift([Math.cos(an) * (r - th / 2), -5 + Math.sin(an) * (r - th / 2)]); }
    capa(H[1], P([...arco, ...dentro])); capa(H[3], Ln(arco.slice(3, 18).map(([x, y]) => [x * .96, -5 + (y + 5) * .96]), 1)); capa(H[1], R(-2.2, -18.5, 4.4, 5)); }
  else if (t === 'garrote') { capa(M[1], P([[-1.4, 20], [1.4, 20], [3.2, -5], [4.2, -14], [2.8, -20], [-2.8, -20], [-4.2, -14], [-3.2, -5]])); capa(M[2], P([[-1.4, 20], [0, 20], [-.5, -5], [-1, -14], [-.5, -19.5], [-2.8, -19.5], [-4, -14], [-3, -5]]));
    for (const [x, y] of [[1.5, -11], [-1.5, -3], [1, 4]]) capa(M[0], R(x, y, 1.5, 1.5)); capa(M[0], R(-1.8, 12, 3.6, 7)); capa(M[1], R(-1.8, 13, 3.6, 1)); }
  else if (t === 'mangual') { asta(20, 3); capa(H[1], R(-1.8, 1.5, 3.6, 2.5)); capa(H[1], Ln([[0, 1.5], [2, -3], [3.5, -7], [5.5, -10]], 1.1)); for (const [x, y] of [[1, -1], [2.6, -5], [4.4, -8.6]]) capa(H[2], C(x, y, 1));
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; capa(H[1], P([[7 + Math.cos(an - .4) * 4, -15 + Math.sin(an - .4) * 4], [7 + Math.cos(an) * 8, -15 + Math.sin(an) * 8], [7 + Math.cos(an + .4) * 4, -15 + Math.sin(an + .4) * 4]])); }
    capa(H[1], C(7, -15, 4.8)); capa(H[2], C(6.4, -15.6, 3.4)); capa(H[3], C(5.4, -16.6, 1.2)); }
  else if (t === 'lanza' || t === 'lanza_larga' || t === 'lanza_dragon') { const larga = t === 'lanza_larga'; asta(21, -12, larga ? 2 : 2.4);
    capa(H[1], P(larga ? [[0, -23], [1.8, -17], [1.2, -12], [-1.2, -12], [-1.8, -17]] : [[0, -23], [3, -16.5], [1.5, -11.5], [-1.5, -11.5], [-3, -16.5]])); capa(H[2], P(larga ? [[0, -22], [1.2, -17], [.6, -12.5], [-.6, -12.5], [-1.2, -17]] : [[0, -22], [2, -16.5], [.8, -12.5], [-1, -12.5], [-2, -16.5]]));
    capa(H[3], Ln([[-.4, -21], [-.4, -13]], 1)); capa(Au[1], R(-1.8, -12, 3.6, 2));
    if (t === 'lanza_dragon') { capa('#8a1a1a', P([[-1.5, -10], [-5, -6], [-4, -1], [-2, -4], [-1.5, 1], [0, -9]])); capa('#c8402e', P([[-1.5, -10], [-4, -6], [-3, -3], [-1, -8]])); } }
  else if (t === 'tridente') { asta(21, -11); capa(H[1], R(-6.4, -13, 12.8, 2.4)); for (const x of [-5.4, 0, 5.4]) { const top = x ? -20 : -23; capa(H[2], R(x - .9, top + 2, 1.8, -top - 13)); capa(H[2], P([[x, top], [x + 2, top + 3.4], [x - 2, top + 3.4]])); } capa(H[3], R(-.9, -19, .9, 6)); }
  else if (t === 'alabarda') { asta(21, -14); capa(H[2], P([[0, -23], [1.8, -17.5], [-1.8, -17.5]])); capa(H[1], R(-1.6, -18, 3.2, 7));
    capa(H[1], P([[1.5, -17], [5, -18.5], [9, -21], [10, -13], [8, -7.5], [1.5, -11]])); capa(H[2], P([[3, -16.5], [8.6, -19.5], [9.3, -13], [7.8, -8.6], [3, -11.5]])); capa(H[3], Ln([[9, -20], [9.6, -13], [8, -8.5]], 1));
    capa(H[1], P([[-1.5, -16], [-6.5, -18.5], [-4.5, -14.5], [-1.5, -12.5]])); }
  else if (t === 'guadana') { capa(M[1], Ln([[0, 21], [-.8, 4], [0, -17]], 2.4)); capa(M[2], Ln([[-.6, 20], [-1.3, 4], [-.6, -16]], 1)); capa(M[1], R(-.5, 2, 4, 1.8));
    const sp = [], ed = []; for (let k = 0; k <= 16; k++) { const u = k / 16, qx = (a0, c0, b0) => (1 - u) * (1 - u) * a0 + 2 * u * (1 - u) * c0 + u * u * b0; sp.push([qx(.5, -8, -17), qx(-19, -22.5, -10)]); ed.unshift([qx(.5, -7, -17), qx(-14.5, -16.5, -10)]); }
    capa(H[2], P([...sp, ...ed])); capa(H[3], Ln(ed.slice(1, 14), 1)); capa(H[1], Ln(sp.slice(0, 12), 1)); }
  else if (t === 'baston') { asta(21, -21, 2.6); capa(Au[1], R(-1.8, 18.5, 3.6, 2.5)); capa(Au[1], R(-1.8, -21, 3.6, 2.5)); capa(M[0], R(-1.5, -2, 3, 5)); }
  else if (t === 'arco') { capa(M[1], q => { q.lineWidth = 2.6; q.beginPath(); q.arc(-9, 0, 20, -1.05, 1.05); q.stroke(); }); capa(M[2], q => { q.lineWidth = 1; q.beginPath(); q.arc(-9.6, 0, 20, -.95, .95); q.stroke(); });
    capa('#e8e2d0', Ln([[1, -17.3], [1, 17.3]], 1)); capa(M[0], R(9.4, -3, 2.8, 6)); capa(M[3], Ln([[-6, 0], [15, 0]], 1)); capa(H[2], P([[18, 0], [14.5, -2], [14.5, 2]])); capa('#e8e2d0', P([[-6, 0], [-3, -2.4], [-1, -2.4], [-3, 0], [-1, 2.4], [-3, 2.4]])); }
  else if (t === 'ballesta') { capa(M[1], R(-1.8, -8, 3.6, 27)); capa(M[2], R(-1.8, -8, 1.6, 27)); capa(M[0], R(-1, 6, 2, 5)); capa(H[1], q => { q.lineWidth = 2.4; q.beginPath(); q.arc(0, 8, 17, -2.25, -.89); q.stroke(); });
    capa('#e8e2d0', Ln([[-10.7, -5.2], [0, 1], [10.7, -5.2]], 1)); capa(M[3], Ln([[0, 1], [0, -19]], 1)); capa(H[2], P([[0, -22], [1.6, -18.5], [-1.6, -18.5]])); }
  else if (t === 'tirachinas') { capa(M[1], Ln([[16, 29], [16, 18]], 3), false); capa(M[1], Ln([[16, 19], [10, 6]], 2.6), false); capa(M[1], Ln([[16, 19], [22, 6]], 2.6), false); capa(M[2], Ln([[15.4, 28], [15.4, 19], [9.6, 7]], 1), false);
    capa('#8a4a2a', Ln([[10, 7], [13, 14], [19, 14], [22, 7]], 1), false); capa(M[0], R(14, 13, 4, 2.5), false); }
  else if (t === 'bumeran') { capa(M[1], q => { q.lineWidth = 5; q.beginPath(); q.moveTo(4, 24); q.quadraticCurveTo(16, 0, 28, 24); q.stroke(); }, false); capa(M[3], q => { q.lineWidth = 1; q.beginPath(); q.moveTo(5.5, 22); q.quadraticCurveTo(16, 1.5, 26.5, 22); q.stroke(); }, false); capa('#c8402e', R(14.5, 11, 3, 2), false); }
  else if (t === 'latigo') { capa(M[1], Ln([[4, 28], [10, 21]], 3), false); capa(Au[1], C(3.8, 28.2, 1.8), false); capa('#7a4a2a', q => { q.lineWidth = 1.6; q.beginPath(); q.moveTo(10, 21); q.bezierCurveTo(31, 17, 1, 8, 27, 3); q.stroke(); }, false); capa('#a86a3a', q => { q.lineWidth = 1; q.beginPath(); q.moveTo(10.5, 20.5); q.bezierCurveTo(28, 17, 4, 10, 20, 5.5); q.stroke(); }, false); }
  else if (t === 'pistola') { // la misma pistola de chispa que llevan en la mano: culata curva con pomo, llave, cañón corto
    capa(M[1], P([[5, 15], [11, 15], [13, 18], [9, 27], [3.5, 27], [2.5, 24.5]]), false); capa(M[2], P([[6, 16], [10.5, 16], [8, 25], [4.5, 25.5]]), false); capa(Au[1], R(2, 24.5, 6, 3), false);
    capa(M[1], R(10, 13, 15, 3), false); capa(H[1], R(10, 9.5, 20, 4), false); capa(H[2], R(10, 10, 19.5, 2.5), false); capa(H[3], R(11, 10, 18, 1), false); capa(H[2], R(28.5, 8.5, 1.5, 1.5), false);
    capa(H[1], R(9, 8.5, 6, 5.5), false); capa(H[2], R(10, 9.5, 4, 3.5), false); capa(H[1], P([[10, 9], [9, 5], [11.5, 5.5], [12, 9]]), false); capa(Au[1], q => { q.lineWidth = 1.2; q.beginPath(); q.arc(14, 17, 2.8, 0, Math.PI); q.stroke(); }, false); }
  else if (t === 'mosquete') { capa(M[1], P([[-3.4, 21], [3.4, 21], [2.6, 11], [1.6, 4], [-1.4, 4], [-2.6, 11]])); capa(M[2], P([[-3.4, 21], [-.5, 21], [-.4, 11], [-.4, 4], [-1.4, 4], [-2.6, 11]])); capa(Au[1], R(-3.4, 20, 6.8, 1.8));
    capa(M[1], R(-1.6, -12, 3.2, 17)); capa(H[1], R(-1, -23, 2, 23)); capa(H[2], R(-.6, -22.5, 1.2, 22)); for (const y of [-6, -13]) capa(Au[1], R(-2, y, 4, 1.4)); capa(H[1], R(1.4, 1, 2.6, 4)); capa(H[2], R(2, 1.5, 1.4, 2)); capa(Au[1], q => { q.lineWidth = 1.1; q.beginPath(); q.arc(-1.6, 6.5, 2.2, Math.PI / 2, Math.PI * 1.5); q.stroke(); }); }
  };
  // si no entra en 30 x 30 (para el contorno), se redibuja más chico: escalar el vector no ensucia los píxeles
  dibuja(); let [bx, by, bw, bh] = caja(); if (icono && (bw > 30 || bh > 30)) { k = k0 * 29.5 / Math.max(bw, bh); work = new ImageData(W2, W2); dibuja(); [bx, by, bw, bh] = caja(); }
  const NW = icono ? N : bw + 2, NH = icono ? N : bh + 2, [c, g] = mkCanvas(NW, NH), px_ = g.getImageData(0, 0, NW, NH), ox = icono ? Math.round((N - bw) / 2) - bx : 1 - bx, oy = icono ? Math.round((N - bh) / 2) - by : 1 - by;
  for (let y = 0; y < W2; y++) for (let x = 0; x < W2; x++) { const X = x + ox, Y = y + oy, i = (y * W2 + x) * 4; if (X < 0 || Y < 0 || X >= NW || Y >= NH || !work.data[i + 3]) continue; const j = (Y * NW + X) * 4; for (let q = 0; q < 4; q++) px_.data[j + q] = work.data[i + q]; }
  // contorno de 1 px alrededor de todo
  const d = px_.data, lleno = i => d[i * 4 + 3] === 255 && !(d[i * 4] === 20 && d[i * 4 + 1] === 12 && d[i * 4 + 2] === 8), borde = [], [or, og, ob] = hexRGB(O);
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { const i = y * NW + x; if (d[i * 4 + 3]) continue; if ((x > 0 && lleno(i - 1)) || (x < NW - 1 && lleno(i + 1)) || (y > 0 && lleno(i - NW)) || (y < NH - 1 && lleno(i + NW))) borde.push(i); }
  for (const i of borde) { d[i * 4] = or; d[i * 4 + 1] = og; d[i * 4 + 2] = ob; d[i * 4 + 3] = 255; }
  g.putImageData(px_, 0, 0);
  const [qx, qy] = anc, ca = Math.cos(ang), sa = Math.sin(ang), rot = !['tirachinas', 'bumeran', 'latigo', 'pistola'].includes(t), lx = rot ? qx * ca - qy * sa : qx, ly = rot ? qx * sa + qy * ca : qy;
  return { c, g, ax: W2 / 2 + k * lx + ox, ay: W2 / 2 + k * ly + oy }; }
function iconoArma(a, px = 64) { const { c, g } = pintaArma(a, { icono: true }), N = 32;
  if (a.aura) { g.globalCompositeOperation = 'destination-over'; const gr = g.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, a.aura + 'aa'); gr.addColorStop(1, a.aura + '00'); g.fillStyle = gr; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'source-over'; }
  const [o, og2] = mkCanvas(px, px); og2.imageSmoothingEnabled = false; og2.drawImage(c, 0, 0, px, px); return o;
}

// ---------- lo que llevas encima: dos ganchos en el cinto y uno a la espalda ----------
// Las largas van a la espalda con correa en bandolera; las cortas, envainadas en la cadera. Para pelear se desenvaina el arma «de pelea» (S.arma).
const A_LA_ESPALDA = new Set(['mandoble', 'mandoble_fino', 'lanza', 'lanza_larga', 'lanza_dragon', 'tridente', 'alabarda', 'guadana', 'baston', 'arco', 'ballesta', 'mosquete', 'hacha_guerra', 'pico', 'garrote', 'mangual']);
const CUELGA = new Set(['martillo', 'maza', 'hacha']); // del cinto por el mango, con la cabeza arriba
const dondeVa = id => { if (id === 'farol') return 'cinto'; const a = arma(id); return a ? (A_LA_ESPALDA.has(a.tipo) ? 'espalda' : 'cinto') : null; };
// los tres huecos; si S.arma no está colgada en ninguno (te la dieron en una escena), se ve en su sitio natural
function equipo(persistir) { const E = { izq: null, der: null, espalda: null, ...(S.cinto || {}) };
  for (const k of ['izq', 'der', 'espalda']) if (E[k] && !tiene(E[k]) && E[k] !== S.arma) E[k] = null;
  if (S.arma && tiene(S.arma) && !Object.values(E).includes(S.arma)) { const v = dondeVa(S.arma); if (v === 'espalda') E.espalda = S.arma; else if (!E.der) E.der = S.arma; else if (!E.izq) E.izq = S.arma; else E.der = S.arma; }
  if (persistir) S.cinto = E; return E; }
// cadera de cada lado, centro de la espalda y ángulo de la pieza según hacia dónde miras (cuadro LPC de 64: pies en y = 60)
const CADERA = { down: { der: [22, 47], izq: [42, 47] }, up: { der: [42, 47], izq: [22, 47] }, right: { der: [31, 47], izq: [34, 47] }, left: { der: [30, 47], izq: [33, 47] } }; // la cintura del LPC: donde empieza el pantalón
const EQ_SPR = {};
function piezaEncima(id, hueco, dir) { const key = id + hueco + dir; if (EQ_SPR[key]) return EQ_SPR[key]; const a = arma(id); if (!a) return null;
  let ang, k, funda = false, ancla = [0, 0];
  if (hueco === 'espalda') { k = .68; ang = { up: .6, down: -.6, right: -.45, left: .45 }[dir]; }
  else { k = .55; const izqPant = (dir === 'down' && hueco === 'izq') || (dir === 'up' && hueco === 'der') || dir === 'left'; // la pieza cae hacia fuera o hacia atrás
    if (CUELGA.has(a.tipo)) { ang = Math.PI + (dir === 'right' ? .45 : dir === 'left' ? -.45 : izqPant ? -.18 : .18); ancla = [0, 6]; k = .4; } // por el mango, la cabeza abajo
    else { funda = !!FORMA_ESPADA[a.tipo]; ang = dir === 'right' ? Math.PI + .7 : dir === 'left' ? Math.PI - .7 : Math.PI + (izqPant ? -.22 : .22); ancla = [0, -6]; } }
  return EQ_SPR[key] = pintaArma(a, { ang, k, funda, ancla }); }
const pxLinea = (g, x0, y0, x1, y1, col, w = 2) => { g.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, 1); };
function faroCinto(g, x, y) { const X = Math.round(x) - 3, Y = Math.round(y); g.fillStyle = '#140c08'; g.fillRect(X + 2, Y - 1, 3, 2); g.fillRect(X, Y + 1, 7, 9); g.fillStyle = '#b08a2a'; g.fillRect(X + 1, Y + 2, 5, 1); g.fillRect(X + 1, Y + 8, 5, 1);
  g.fillStyle = '#ffe08a'; g.fillRect(X + 1, Y + 3, 5, 5); g.fillStyle = '#fff6d0'; g.fillRect(X + 3, Y + 4, 1, 3); }
function fundaPistola(g, x, y, dir) { const hx = Math.round(x), hy = Math.round(y); g.fillStyle = '#140c08'; g.fillRect(hx - 2, hy - 1, 5, 7); g.fillStyle = '#5a3a20'; g.fillRect(hx - 1, hy, 3, 5); g.fillStyle = '#7a5030'; g.fillRect(hx - 1, hy, 1, 5);
  const s = dir === 'left' ? -1 : 1; g.fillStyle = '#140c08'; g.fillRect(hx - 2 + s, hy - 5, 3, 5); g.fillStyle = '#8e5a32'; g.fillRect(hx - 1 + s, hy - 4, 1, 3); }
// tras: la capa de detrás del cuerpo; fuera: el id que tienes en la mano y no va colgado
function drawEquipo(g, x, y, dir, tras, fuera) { const E = equipo(), X0 = Math.round(x - 32), Y0 = Math.round(y - 60), cue = '#3a2214';
  const esp = E.espalda !== fuera && E.espalda, espDelante = dir === 'up';
  if (esp && tras !== espDelante) { const p = piezaEncima(esp, 'espalda', dir); if (p) { const [bx, by] = { up: [32, 38], down: [32, 36], right: [26, 36], left: [38, 36] }[dir]; g.drawImage(p.c, Math.round(X0 + bx - p.ax), Math.round(Y0 + by - p.ay)); } }
  if (tras) { for (const h of ['izq', 'der']) { const id = E[h]; if (!id || id === fuera || !((dir === 'right' && h === 'izq') || (dir === 'left' && h === 'der'))) continue; pieza(h, id); } return; }
  // correa en bandolera y cinto
  if (esp) { if (dir === 'down') pxLinea(g, X0 + 24, Y0 + 33, X0 + 39, Y0 + 46, cue); else if (dir === 'up') pxLinea(g, X0 + 39, Y0 + 33, X0 + 24, Y0 + 46, cue); else pxLinea(g, X0 + (dir === 'right' ? 33 : 31), Y0 + 33, X0 + (dir === 'right' ? 30 : 34), Y0 + 46, cue); }
  if (E.izq || E.der) { const [a0, a1] = dir === 'down' || dir === 'up' ? [20, 44] : [26, 38]; g.fillStyle = cue; g.fillRect(X0 + a0, Y0 + 45, a1 - a0, 2); if (dir === 'down') { g.fillStyle = '#b08a2a'; g.fillRect(X0 + 31, Y0 + 45, 3, 2); } }
  for (const h of ['izq', 'der']) { const id = E[h]; if (!id || id === fuera || (dir === 'right' && h === 'izq') || (dir === 'left' && h === 'der')) continue; pieza(h, id); }
  function pieza(h, id) { const [hx, hy] = CADERA[dir][h], px = X0 + hx, py = Y0 + hy;
    if (id === 'farol') return faroCinto(g, px, py); const a = arma(id); if (!a) return; if (a.tipo === 'pistola') return fundaPistola(g, px, py, dir);
    const p = piezaEncima(id, h, dir); if (p) g.drawImage(p.c, Math.round(px - p.ax), Math.round(py - p.ay)); } }
const llevaFarol = () => { const E = equipo(); return E.izq === 'farol' || E.der === 'farol'; };
