// Robar en las casas: cofres, baúles, cómodas, alacenas, escritorios y despensas se pueden «registrar» una sola vez.
// Lo que hay depende de la casa (lujo, normal, pobre). Si alguien te ve, grita, y sube tu mala fama (S.infamia).
// Robar a quien no tiene nada te endurece (corazón -1). Las consecuencias grandes se guardan en banderas (F.goaCollar) para el Acto 3.
OBJETOS.plata = { n: 'Cubiertos de plata', precio: 320, desc: 'Seis cucharas y seis tenedores con un escudo grabado. Pesan como una mala conciencia.', icono: px => iconoAnillo(px) };
OBJETOS.collar_bodas = { n: 'Collar de bodas de la marquesa', precio: 10000, noVende: true, desc: 'Perlas grises y un zafiro como un huevo de paloma. En Goa lo reconocería cualquiera: no se puede vender aquí. En Loguetown hay quien compra sin preguntar.', icono: px => iconoAnillo(px) };
const CONTENEDOR = /^(cofre|baul|comoda|alacena|escritorio|despensa|botellero)/;
const NOMBRE_C = { cofre: 'el cofre', baul: 'el baúl', comoda: 'la cómoda', alacena: 'la alacena', escritorio: 'el escritorio', despensa: 'la despensa', botellero: 'el botellero' };
const sinTilde = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// lo que hay dentro, según la casa: [probabilidad, qué] con qué = número (berries), id de objeto o null
const BOTIN = { lujo: [[.45, () => 80 + Math.floor(Math.random() * 220)], [.25, 'anillo'], [.15, 'plata'], [.15, null]], normal: [[.55, () => 5 + Math.floor(Math.random() * 35)], [.45, null]], pobre: [[.3, () => 1 + Math.floor(Math.random() * 5)], [.7, null]] };
// en la mansión, cada sitio tiene lo suyo
const BOTIN_FIJO = { 'mansion:Dormitorio del marqués:comoda': 'anillo', 'mansion:Despacho del marqués:cofre': 600, 'mansion:Comedor de gala:alacena': 'plata', 'mansion:Comedor de gala:botellero': 90 };
function objetosRobo() { const out = []; for (const b of PLANO.edificios) { if (!b.int || b.id === 'casa') continue;
  b.int.muebles.forEach(([label, x, y, w, h], i) => { const k = sinTilde(label).match(CONTENEDOR); if (!k || (b.id === 'mansion' && k[1] === 'escritorio')) return; // el escritorio del marqués es parte de la historia
    const key = b.id + ':' + i, R0 = b.int.cuartos.find(([, rx, ry, rw, rh]) => x + w / 2 > rx && x + w / 2 < rx + rw && y + h / 2 > ry && y + h / 2 < ry + rh); if (!R0) return;
    const [cuarto, , ry, , rh] = R0, debajo = y + h + .55 < ry + rh - .2, at = debajo ? [x + w / 2, y + h + .55] : [x + w / 2, y - .3]; // si está contra la pared de abajo, se registra desde arriba
    out.push({ id: 'rb:' + key, scene: b.id, at, label: 'Registrar ' + NOMBRE_C[k[1]], si: () => !(S.registrado || {})[key], act: () => registrar(b, key, k[1], cuarto) }); }); } return out; }
function testigo() { return PEOPLE.filter(n => n.scene === G.scene && n.id !== F.stCompa && !n.duerme && n.scene !== 'none' && Math.hypot(n.x - G.x, n.y - G.y) < 230).sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y))[0]; }
function registrar(b, key, tipo, cuarto) { const t = testigo();
  if (t) { S.infamia = (S.infamia || 0) + 1; t.dir = dirTo(t, G); emote(t, '!!', 1400); bubble(t, pick(['¡Eh! ¿Qué haces ahí?', '¡Ladrón! ¡Al ladrón!', '¡Las manos quietas!']), 2000); temblor(200, 3);
    if (!F['robo visto ' + b.id]) { F['robo visto ' + b.id] = true; learn(['yo', 'Me vieron robar', `En ${b.n} me pillaron con las manos en ${NOMBRE_C[tipo]}. Esto se va a saber.`]); } if (F.goaFiesta === 'dentro') F.goaVisto = true; return; }
  S.registrado = { ...(S.registrado || {}), [key]: true }; const estilo = LUJO.has(b.id) ? 'lujo' : POBRE.has(b.id) || /^chabola/.test(b.id) ? 'pobre' : 'normal', fijo = BOTIN_FIJO[`${b.id}:${cuarto}:${tipo}`];
  let que = fijo; if (que === undefined) { let r = Math.random(); for (const [p, q] of BOTIN[estilo]) { if ((r -= p) <= 0) { que = typeof q === 'function' ? q() : q; break; } } }
  if (estilo === 'pobre') { S.ax.corazon = (S.ax.corazon || 0) - 1; }
  if (que == null) return note(estilo === 'pobre' ? '(Revuelves entre cuatro trapos y una lata vacía. No hay nada. Te sientes peor de lo que esperabas.)' : `(Revuelves ${NOMBRE_C[tipo]} sin hacer ruido. Papeles, ropa doblada... nada que valga la pena.)`);
  if (typeof que === 'number') { cobrar(que); sfx('moneda'); return note(`(En ${NOMBRE_C[tipo]}, una bolsita olvidada: ${que} ฿.)`); }
  darObjeto(que); }
// la fama: lo que la gente cuenta de ti
const famaDe = () => { const i = S.infamia || 0; return i <= 0 ? 'Limpia' : i < 3 ? 'Se murmura' : i < 6 ? 'Ladrón conocido' : 'Buscado'; };
