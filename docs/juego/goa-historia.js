// Acto 2, días 1 a 4 (ver docs/goa.md): las pistas, la tasación de Vardán, el plan, la fiesta del marqués, la huida y el desalojo con la botadura.
// Si algo sale mal, la historia sigue: si Vardán te alcanza, tu compañero te saca; si no tienes barco, Ama Sel bota uno de serie.
OBJETOS.invitacion = { n: 'Invitación de la subasta', noVende: true, desc: 'Cartulina negra con un sello de cera gris: una balanza. «Loguetown. La noche de la luna llena. Trae lo que vale.» No lleva nombre: vale para quien la lleve.', acc: ['ver', 'Mirar'], icono: px => iconoPapel(px) };
OBJETOS.escritura = { n: 'Escritura de la costa', noVende: true, desc: 'La venta de la Terminal Gris a «Casa Vardán», firmada por el marqués de Albamar. Sin este papel, la orden de desalojo no vale nada.', acc: ['ver', 'Mirar'], icono: px => iconoPapel(px) };
const pistasGoa = () => ['goaPistaFina', 'goaPistaArchivo', 'goaPistaBarco'].filter(k => F[k]).length;
function pista(k, titulo, txt) { if (F[k]) return; F[k] = true; learn(['goa', titulo, txt]); if (pistasGoa() === 3) { learn(['goa', 'El desalojo tiene dueño', 'El marqués vendió la costa de la Terminal, que no es suya, a «Casa Vardán». Un barco negro sin bandera trae y lleva gente de noche a su mansión. Alguien viene a cobrar.']); encargo('Contárselo a Ama Sel', 'Ya sé quién está detrás del edicto. Ama Sel tiene que saberlo.'); } }
// ---------- temas nuevos de la gente: se añaden a los que ya tienen ----------
const TEMAS_HISTORIA = {
  fina: [{ id: 'h_edicto', need: () => F.goaTerminal || F.goaSelMedusa, ask: '¿Qué se cuenta del edicto?', a: () => (pista('goaPistaFina', 'Lo que dice Fina', 'Fina: el cochero del marqués, borracho, dijo en La Ballena que su señor «vendió algo que no es suyo». El rey no firma nada desde hace un año.'),
    ['(Baja la voz y te sirve agua sin que la pidas.)', 'Que no es del rey. El rey no firma nada desde hace un año.', 'El cochero del marqués estuvo aquí anoche, borracho como una cuba. Dijo que su señor «ha vendido algo que no es suyo».', 'Yo no he dicho nada. Tú no has oído nada.']) }],
  archivero: [{ id: 'h_escritura', need: () => F.goaPistaFina && !F.goaPistaArchivo, ask: '¿Hay alguna escritura nueva de la costa del este?', a: () => vaElegante() ? archivoAbre() : ['(Te mira la ropa de arriba abajo.)', 'Las escrituras son para los caballeros, no para los pescadores. Sin cita, no. Y con esa ropa, ni con cita.', '(Se le van los ojos a tu bolsa de dinero un segundo.)'] },
    { id: 'h_soborno', need: () => asked('archivero', 'h_escritura') && !F.goaPistaArchivo, ask: 'Dejar 50 ฿ sobre el mostrador', a: () => pagar(50) ? ['(Las monedas desaparecen como si nunca hubieran estado ahí.)', ...archivoAbre()] : ['(Buscas en la bolsa. No llega.) El archivero vuelve a sus papeles.'] }],
  pina: [{ id: 'h_barco', need: () => F.goaTerminal || F.goaPina, ask: '¿Habéis visto algo raro en el puerto?', a: () => (pista('goaPistaBarco', 'Lo que vieron los Gorriones', 'Los Gorriones vieron tres noches seguidas un barco negro, sin bandera, fondeado detrás del cabo. Manda un bote a la mansión del marqués.'),
    ['¿Raro? Un barco negro sin bandera. Fondea detrás del cabo cuando se va la luz.', 'Manda un bote al muelle de la Ciudad Alta y suben tíos con capa a la mansión del marqués. Tres noches seguidas.', 'Lucho dice que son fantasmas. Lucho es tonto.']) }],
  ama_sel: [{ id: 'h_cuenta', need: () => pistasGoa() === 3 && !F.goaTasacion, ask: 'Ya sé quién está detrás del edicto.', a: () => ['(Deja el cincel.) Cuenta.', '(Le cuentas lo de la escritura, Casa Vardán y el barco negro.)', '...Un puerto escondido para quien no quiere que lo vean. Aquí, donde la Marina no entra.', 'Si viene alguien a «cobrar» la costa, lo veremos pronto. Esa gente no manda cartas: viene en persona.'] }],
  coque: [{ id: 'h_memorial', need: () => F.goaTasacion, ask: '¿Qué vamos a hacer, abuela?', a: () => ['Lo que hicimos cuando ardió todo: quedarnos.', 'Esa gente necesita un papel para echarnos. Sin papel, la Guardia no se mueve. La capitana Duval es dura, pero no es una ladrona.', 'Si me traes ese papel, sé muy bien dónde ponerlo. (Mira el fuego del Memorial.)'] }],
};
function archivoAbre() { pista('goaPistaArchivo', 'La escritura del Archivo', 'En el Archivo Real hay una copia: la costa de la Terminal Gris, vendida hace una semana a «Casa Vardán». La firma el marqués de Albamar.');
  return ['(Saca un legajo con cinta roja y lo abre sin dejártelo tocar.)', 'Venta de la costa del este, «llamada Terminal Gris». Comprador: Casa Vardán. Firmada hace una semana.', 'Vendedor... el marqués de Albamar, como «administrador de la costa». (Frunce el ceño.) Ese cargo no lo había visto nunca.']; }
function temasHistoria() { for (const [id, ts] of Object.entries(TEMAS_HISTORIA)) { const n = P(id); if (!n) continue; n.topics = n.topics || []; for (const t of ts) if (!n.topics.some(x => x.id === t.id)) n.topics.unshift(t); }
  const c = F.stCompa && P(F.stCompa); if (c && !c.topics.some(t => t.id === 'h_plan')) c.topics.unshift(
    { id: 'h_plan', need: () => F.goaTasacion && !F.goaPlan, ask: '¿Cómo entramos a esa fiesta?', a: () => { later(300, elegirPlan); return ['La invitación y la escritura están en el despacho del marqués. La fiesta es esta noche, a las ocho.', 'Se me ocurren tres maneras de entrar...']; } },
    { id: 'h_noche', need: () => F.goaPlan && !F.goaFiesta && (hourNow() < 19.5 && hourNow() > 4), ask: 'Esperemos a que se haga de noche.', a: () => { later(400, () => timelapse(Math.floor(G.minutes / 1440) * 1440 + 20 * 60, 2600)); return ['(Os sentáis en un banco a ver pasar la tarde. El sol baja detrás de la muralla.)']; } });
  if (!OBJS.some(o => o.id === 'h_fiesta')) OBJS.push({ id: 'h_fiesta', scene: 'town', x: 12.5 * T, y: 11.5 * T, label: 'Ir a la fiesta', si: () => F.goaPlan && !F.goaFiesta, act: entrarFiesta }); }
// ---------- día 2: la tasación ----------
async function tasacion() { F.goaTasacion = true; cineOn(); const c = F.stCompa && P(F.stCompa), M = [80, 54], torre = WORLD.sprites.find(s => s.canvas && Math.abs(s.key - 56 * T) < 40 && Math.abs(s.x + s.canvas.width / 2 - 76 * T) < 60);
  const V = sumarNpc('vardan', 'vardan', 'Celso Vardán', 'town', [72, 40]), Sv = sumarNpc('severin', 'severin', 'Cadete Darío Severin', 'town', [71, 40.6]), Mq = P('marques');
  G.x = 82 * T; G.y = 52 * T; G.dir = 'left'; if (c) { c.scene = 'town'; c.x = 83.2 * T; c.y = 52.6 * T; c.goal = null; }
  if (Mq) Object.assign(Mq, { scene: 'town', x: 70.5 * T, y: 39.4 * T, goal: null, quieto: true, cita: true });
  G.foco = tPx(80, 50); await camara(tPx(73, 42), 1600);
  await Promise.all([anda(V, tPx(...M), 70), anda(Sv, tPx(78.6, 52.6), 70), Mq ? anda(Mq, tPx(77.4, 51.6), 70) : esperar(0)]); await camara(tPx(78, 53), 900);
  await dialogo(V, ['(Un hombre alto, de guantes blancos, mira la Terminal como quien mira un mueble en una almoneda.)', 'Así que esto es la costa. Agua profunda, lejos de la Marina, y nadie que la reclame. Perfecto.', '¿Cuánto vale esto? (Se acerca a una torre de chatarra y apoya un dedo en el hierro.)']);
  sfx('golpe'); await esperar(300); for (let k = 0; k < 3; k++) { temblor(160, 4 - k); await esperar(220); } destello('rgba(255,240,220,.6)', 200); if (torre) torre.visible = () => !F.goaTasacion; F.goaTorre = true; sfx('golpe'); temblor(500, 8);
  await esperar(700); await dialogo(V, ['(La torre entera tiembla con un zumbido agudo, cada vez más alto... y se deshace en polvo y tornillos.)', 'Nada. Vale nada. Como todo lo que hay aquí.', '(Se gira. Sus ojos se paran en ti un segundo de más.) ...Qué corazón tan ruidoso tiene ese chico.']);
  Sv.dir = dirTo(Sv, G); await dialogo(Sv, ['(Severin, con la gorra de la Marina, se pone rígido al verte.)', 'Tú. ¿Aquí también? ...No es asunto mío. Hoy soy el escolta del marqués. Castigado, gracias a ti.']);
  if (Mq) await dialogo(Mq, ['(El marqués se seca el sudor con un pañuelo de encaje.)', 'Señor Vardán, la fiesta de esta noche... allí firmaremos lo que falta y le entregaré... lo que hemos hablado.']);
  await dialogo(V, ['Esta noche, entonces. Traiga la escritura y le daré su invitación, marqués. Loguetown le espera.']);
  await Promise.all([anda(V, tPx(72, 40), 80), anda(Sv, tPx(71, 40.6), 80), Mq ? anda(Mq, tPx(70.5, 39.4), 80) : esperar(0)]); for (const n of [V, Sv]) n.scene = 'none'; if (Mq) Object.assign(Mq, { cita: false, quieto: false });
  cineOff(); learn(['goa', 'El Tasador', 'Ha llegado Celso Vardán, «el Tasador». Tocó una torre de chatarra y la deshizo en polvo. Esta noche, en la fiesta del marqués, cambian la escritura de la costa por una invitación a una subasta en Loguetown. Severin viene de escolta.']);
  encargo('La fiesta del marqués', 'Esta noche, a las ocho, en la mansión del marqués de Albamar. La invitación y la escritura estarán en su despacho.');
  if (c) { c.dir = dirTo(c, G); await globo(c, { rufo: '¿Has visto eso? Ese tipo deshace hierro con un dedo. Yo quería cocinar, no morir.', nerea: 'Una fruta del diablo. Tiene que ser eso. Y nos ha mirado. Te ha mirado a ti.', niklas: 'No es de la Marina, pero Severin le obedece. Eso me preocupa más que la torre.' }[F.stCompa], 2800); }
  guardarAuto(); }
function sumarNpc(id, sprite, name, scene, at) { let n = P(id); if (!n) { n = { id, sprite, name, dir: 'down', quieto: true, barks: { dia: [], tarde: [], noche: [] }, topics: [], greet: () => '...' }; PEOPLE.push(n); } Object.assign(n, { scene, x: at[0] * T, y: at[1] * T, goal: null }); return n; }
// ---------- el plan ----------
async function elegirPlan() { const c = P(F.stCompa), ops = [`Con ropa fina, por la puerta${vaElegante() ? '' : ' (hace falta ir bien vestido)'}.`, F.stCompa === 'rufo' ? 'De cocinero y pinche: Rufo entra por la cocina.' : 'Como criados: Fina conoce al mayordomo.', 'Por los tejados, con los Gorriones.'];
  const i = await elige(c, ['¿Por dónde?'], ops); F.goaPlan = ['ropa', 'criado', 'tejados'][i]; F.goaPase = true;
  await dialogo(c, [['Pues a la sastrería, si hace falta. Esta noche, en la puerta de la mansión. Que se te vea rico.', 'Esta noche, en la puerta de la mansión. Entramos por la cocina con las bandejas; nadie mira a la cara de quien sirve.', 'Pina dice que desde el tejado del Archivo se salta al balcón del despacho. Esta noche, en la puerta de la mansión: ellos te suben.'][i]]);
  learn(['goa', 'El plan', ['Entraré a la fiesta por la puerta, con ropa fina.', 'Entraré a la fiesta como criado, por la cocina.', 'Entraré a la fiesta por los tejados, con los Gorriones, directo al despacho.'][i]]); }
// ---------- la fiesta ----------
const salaM = nombre => { const s = bld('mansion').scenes.find(s => s.rooms.some(r => r.n === nombre)); return s; };
const enSala = (nombre, x, y) => { const s = salaM(nombre); return [s.id, s.X(x), s.Y(y)]; };
function entrarFiesta() { const h = hourNow() % 24; if (h < 19.5 && h > 4) return note('La fiesta empieza a las ocho de la noche. Hay faroles colgados en el jardín y criados barriendo la entrada.');
  if (F.goaPlan === 'ropa' && !vaElegante()) return note('Un lacayo te mira la ropa y te cierra el paso: «Esta noche solo invitados, caballero... o lo que sea usted.» Hace falta ropa fina.');
  F.goaFiesta = 'dentro'; poblarFiesta(); const [sid, x, y] = F.goaPlan === 'tejados' ? enSala('Dormitorio del marqués', 31.4, 2) : F.goaPlan === 'criado' ? enSala('Cocina', 4, 15.6) : enSala('Vestíbulo', 12, 16.8);
  fade(() => { enter(sid, [x, y], F.goaPlan === 'tejados' ? 'right' : 'up'); later(500, () => narr([['(Un lacayo anuncia tu nombre falso con voz de trompeta. Nadie se gira: aquí todos fingen.)', '(El cocinero mayor te pone una bandeja de ostras en las manos. «Al salón. Sonríe y no hables.»)', '(Los Gorriones te izan por la cornisa hasta el balcón del dormitorio del marqués. La ventana está abierta.)'][['ropa', 'criado', 'tejados'].indexOf(F.goaPlan)],
    'Arañas encendidas, violines y olor a cera y a vino. El despacho del marqués está arriba, al fondo: se llega por la escalera de servicio de la galería y se entra por la biblioteca.'])); }); }
// la gente de la fiesta: parejas que bailan, músicos en la tarima, camareros que van y vienen, invitados en la mesa, cocineros y un lacayo que se ha dormido arriba
const FIESTA = [];
function npcFiesta(id, sprite, nombre, sala, x, y, dir, extra = {}) { const [sid, px, py] = enSala(sala, x, y), n = sumarNpc(id, sprite, nombre, sid, [0, 0]); Object.assign(n, { x: px, y: py, dir, fiesta: true, ...extra }); FIESTA.push(n); return n; }
function poblarFiesta() { FIESTA.length = 0; const NOB = i => 'g_noble' + (i % 8 + 1), CRI = i => 'g_criado' + (i % 4 + 1), dice = l => () => pick(l);
  const charla = dice(['Encantador, ¿verdad? El marqués siempre tan generoso.', '¿Y usted de qué familia es? No me suena su cara.', 'Dicen que el caballero de los guantes viene de muy lejos.', 'El marqués se va a Loguetown. A una subasta, dicen. Qué misterio.', 'Pruebe las ostras. Las trajeron de Orange Town esta mañana.']);
  [[12, 3.6], [14.8, 3.6], [17.4, 3.6], [12.6, 6.4], [15.4, 6.4], [18, 6.4]].forEach(([x, y], k) => { const a = npcFiesta('fiesta_b' + k + 'a', NOB(k * 2), 'Invitado', 'Salón de baile', x, y, 'right', { baila: k, greet: charla }), b = npcFiesta('fiesta_b' + k + 'b', NOB(k * 2 + 1), 'Invitada', 'Salón de baile', x + 1, y, 'left', { baila: k + .5, greet: charla }); });
  ['g_mercader3', 'g_mercader6', 'g_noble5'].forEach((sp, k) => npcFiesta('fiesta_m' + k, sp, 'Músico', 'Salón de baile', 19.2 + k * .9, 1.4, 'down', { musico: k, greet: () => '(Sigue tocando sin mirarte.)' }));
  [[10.6, 9.6], [16.4, 8.8], [9.4, 4]].forEach(([x, y], k) => npcFiesta('fiesta_s' + k, NOB(k + 3), 'Invitado', 'Salón de baile', x, y, k ? 'left' : 'up', { greet: charla }));
  [[2, 4.4, 'up'], [4, 4.4, 'up'], [6, 4.4, 'up'], [2, 2.2, 'down'], [4.6, 2.2, 'down'], [2.4, 8.6, 'up'], [5, 8.6, 'up'], [3.6, 6.4, 'down']].forEach(([x, y, d], k) => npcFiesta('fiesta_c' + k, NOB(k + 1), 'Invitado', 'Comedor de gala', x, y, d, { greet: charla }));
  [['Salón de baile', [[10, 9.4], [20, 9.4], [20, 2.2], [10, 2.2]]], ['Comedor de gala', [[.8, 5.4], [7.2, 5.4]]], ['Salón de baile', [[11, 8.8], [11, 1.8]]]].forEach(([sala, ruta], k) => { const n = npcFiesta('fiesta_w' + k, CRI(k), 'Camarero', sala, ...ruta[0], 'down', { greet: () => '¿Una copa? ¿Ostras? (Ni te mira a la cara.)' }); n.ruta = ruta.map(([x, y]) => enSala(sala, x, y).slice(1)); n.paso_i = 0; });
  [[1.2, 12.4, 'up'], [3, 14.6, 'down']].forEach(([x, y, d], k) => npcFiesta('fiesta_k' + k, CRI(k + 2), 'Cocinero', 'Cocina', x, y, d, { greet: () => '¡Fuera de mi cocina si no llevas bandeja!' }));
  [[18.2, 12.4], [19.2, 12.4]].forEach(([x, y], k) => npcFiesta('fiesta_g' + k, NOB(k + 6), 'Invitado', 'Galería de retratos', x, y, 'up', { greet: () => 'El abuelo del marqués. Dicen que vendió media isla para pagarse ese retrato.' }));
  npcFiesta('fiesta_dormido', CRI(1), 'Lacayo', 'Pasillo alto', 39.6, 7.4, 'down', { duerme: true, greet: () => '(Ronca. Tiene una botella vacía en el regazo.)' });
  const V = sumarNpc('vardan', 'vardan', 'Celso Vardán', enSala('Salón de baile', 0, 0)[0], [0, 0]); const pv = enSala('Salón de baile', 20.6, 5.4); V.x = pv[1]; V.y = pv[2]; V.dir = 'left'; V.greet = () => 'Hay corazones que suenan a mentira. El suyo, por ejemplo.';
  const Mq = P('marques'); if (Mq) { const pm = enSala('Salón de baile', 15.4, 8.8); Object.assign(Mq, { scene: pm[0], x: pm[1], y: pm[2], dir: 'up', cita: true, quieto: true, goal: null }); }
  const Sv = sumarNpc('severin', 'severin', 'Cadete Darío Severin', enSala('Vestíbulo', 0, 0)[0], [0, 0]); const ps = enSala('Vestíbulo', 10.6, 14.6); Sv.x = ps[1]; Sv.y = ps[2]; Sv.dir = 'down'; Sv.greet = () => 'No me hables. Esta noche no te conozco.';
  if (!OBJS.some(o => o.id === 'h_escritorio')) { const [sid, x, y] = enSala('Despacho del marqués', 50.5, 3.3); OBJS.push({ id: 'h_escritorio', scene: sid, x, y, label: 'Abrir el escritorio', si: () => F.goaFiesta === 'dentro', act: robo }); } }
function fiestaTick(now) { if (F.goaFiesta !== 'dentro' && F.goaFiesta !== 'huida') return;
  for (const n of FIESTA) { if (n.scene !== G.scene) continue;
    if (n.baila != null) { const t = now / 1000 + n.baila * 1.3; n.dx = Math.round(Math.sin(t * 3) * 2); if (Math.floor(t * .7) % 4 === 3 && !n.giro) { n.giro = true; n.dir = n.dir === 'right' ? 'left' : 'right'; } if (Math.floor(t * .7) % 4 !== 3) n.giro = false; }
    if (n.ruta && !n.goal) { n.paso_i = (n.paso_i + 1) % n.ruta.length; n.goal = { x: n.ruta[n.paso_i][0], y: n.ruta[n.paso_i][1], speed: 55 }; }
    if (n.musico != null && now > (n.proxNota || 0)) { bubble(n, ['♪', '♫', '♪ ♪'][n.musico], 900); n.proxNota = now + 2400 + n.musico * 700; }
    if (n.duerme && now > (n.proxZ || 0)) { emote(n, 'zzz', 1800); n.proxZ = now + 3600; } } }
async function robo() { F.goaFiesta = 'huida'; darObjeto('invitacion'); darObjeto('escritura'); learn(['goa', 'El robo', 'En el escritorio del despacho del marqués: la invitación de la subasta y la escritura de la costa. Las tengo yo.']);
  await esperar(1200); await dialogo({ name: 'Celso Vardán', sprite: 'vardan' }, ['(Desde abajo, a través del suelo, una voz tranquila.) Ahí estás. Tu corazón late como un tambor de feria.']);
  sfx('golpe'); destello('rgba(255,250,235,.85)', 260); temblor(700, 10); await esperar(400);
  narr(['(Abajo, la araña del salón revienta en mil pedazos. Gritos. Los cristales de la biblioteca tiemblan en sus marcos.)', 'Vardán sube. Vuelve por donde viniste —biblioteca, pasillo, escalera de servicio, galería, vestíbulo— y sal al jardín. Corriendo (Mayús), es más lento que tú.']);
  const V = P('vardan'); Object.assign(V, { scene: 'none', goal: null, sigue: performance.now() + 5000 }); F.goaCaza = 0; F.goaAtrapado = 0; }
// la persecución: Vardán entra por la misma puerta por la que entraste tú, unos segundos después; nunca aparece encima tuyo.
// Si te alcanza, tu compañero lo frena una vez; la segunda, te saca por una ventana al jardín y la historia sigue.
function cazaTick(now) { if (F.goaFiesta !== 'huida' || G.talking || G.paused || CINE.on) return; const V = P('vardan'); if (!V) return;
  if (G.scene === 'town') return finHuida();
  if (V.scene !== G.scene) { if (!V.sigue) V.sigue = now + 2600; const e = G.entrada || [G.x, G.y]; if (now > V.sigue && Math.hypot(G.x - e[0], G.y - e[1]) > 80) { V.sigue = 0; Object.assign(V, { scene: G.scene, x: e[0], y: e[1], goal: null }); bubble(V, pick(['Te oigo.', 'No corras. Te cansas y suenas más.', '¿Cuánto vale tu vida? Poco.']), 1400); } return; }
  if (now < (F.goaCaza || 0)) { V.goal = null; return; }
  V.goal = { x: G.x, y: G.y, speed: 96 }; if (Math.hypot(V.x - G.x, V.y - G.y) < 22) atrapado(V, now); }
function atrapado(V, now) { V.goal = null; F.goaAtrapado = (F.goaAtrapado || 0) + 1; temblor(300, 6);
  if (F.goaAtrapado === 1) { F.goaCaza = now + 3200; const e = G.entrada || [V.x, V.y]; V.x = e[0]; V.y = e[1];
    narr([{ rufo: '(Rufo aparece con una bandeja de plata y se la estampa a Vardán en la cara. «¡Corre, idiota!»)', nerea: '(Nerea le tira un candelabro a los pies. El Tasador tropieza. «¡Sigue, no mires atrás!»)', niklas: '(Niklas cruza el asta de la lanza delante de Vardán y aguanta el empujón. «¡Vete!»)' }[F.stCompa] || '(Alguien empuja una mesa entre los dos. Ganas unos segundos.)']); return; }
  V.scene = 'none'; narr(['(Los dedos enguantados se cierran en tu hombro. Todo zumba: los cristales, los dientes, el aire.)', { rufo: '(Rufo le vacía una sopera hirviendo por la espalda y te arrastra por la ventana del comedor.)', nerea: '(Nerea rompe la ventana con una silla y tira de ti hacia el jardín.)', niklas: '(Niklas lo derriba con el asta y te empuja por la ventana. Caéis los dos al jardín.)' }[F.stCompa] || '(Te zafas y saltas por una ventana.)']);
  const sale = () => { if (G.talking) return later(300, sale); fade(() => { enter('town', tPx(12.5, 12.2), 'down'); }); }; sale(); }
async function finHuida() { F.goaFiesta = 'fuera'; const V = P('vardan'); if (V) V.scene = 'none'; for (const n of FIESTA) n.scene = 'none'; const Sv = sumarNpc('severin', 'severin', 'Cadete Darío Severin', 'town', [12.5, 13.6]); Sv.dir = 'up'; G.paused = true;
  await esperar(300); const i = await elige(Sv, ['(En el jardín, entre los setos, Severin te corta el paso con la espada desenvainada.)', 'Alto. ...El Tasador quiere eso que llevas. Si te dejo pasar, se lo debo a él. Si te detengo, también.'], ['Entonces no le debas nada a nadie. Apártate.', 'Pues pelea. Esta vez no hay desfile.']);
  const deja = i === 0 && (F.stSeverin === 'perdiste' || (S.ax.corazon || 0) >= 0);
  if (deja) { await dialogo(Sv, ['(Te mira largo rato. Baja la espada.) ...Vete. No te he visto.', 'Pero en Loguetown no habrá jardín. Ni favores.']); F.goaSeverin = 'paso'; return escapeFiesta(); }
  pelea({ kind: 'severin', foe: Sv, foeName: 'Cadete Darío Severin', foeMax: 90, rounds: 3, arma: S.arma, hitP: .62, dmgBase: 12, fin: f => { F.goaSeverin = f.won ? 'ganaste' : 'pelea'; later(600, escapeFiesta); } }); }
async function escapeFiesta() { const Sv = P('severin'); if (Sv) Sv.scene = 'none'; G.paused = true; learn(['goa', 'La huida', `Escapé de la mansión con la invitación y la escritura. ${F.goaSeverin === 'paso' ? 'Severin me dejó pasar en el jardín.' : 'Me crucé con Severin en el jardín.'} Vardán me oyó el corazón a través de una pared.`]);
  narr(['(Saltas el muro del jardín y corres por la ciudad dormida hasta el puente. Bram te abre sin preguntar.)', 'Pasáis la noche escondidos en el taller de Ama Sel. Nadie duerme.']);
  const espera = () => { if (G.talking) return later(400, espera); fade(() => { enter('town', tPx(92.5, 60.8), 'down'); G.minutes = (Math.floor(G.minutes / 1440) + 1) * 1440 + 6 * 60; F.goaFiesta = 'hecha'; G.paused = false; later(800, desalojo); }); }; later(600, espera); }
// ---------- día 4, al amanecer: el desalojo, la escritura en el fuego y la botadura ----------
async function desalojo() { if (F.goaDesalojo) return; F.goaDesalojo = true; cineOn(); const c = F.stCompa && P(F.stCompa), co = P('coque'), du = P('duval'), as = P('ama_sel');
  if (!barcoDe()) { S.barco = { modelo: 'liebre', nombre: '', vela: 'crudo', casco: 'natural', mascaron: 'ninguno', refuerzo: false, canones: 0, compras: {}, desde: G.minutes - 24 * 60 }; }
  S.barco.desde = Math.min(S.barco.desde, G.minutes - 24 * 60); // listo para salir
  const V = sumarNpc('vardan', 'vardan', 'Celso Vardán', 'town', [72, 40]), gs = [0, 1, 2, 3].map(i => sumarNpc('h_guardia' + i, 'g_guardia' + (i % 5 + 1), 'Guardia Real', 'town', [71 + i * .6, 41 + (i % 2)]));
  if (du) Object.assign(du, { scene: 'town', x: 71 * T, y: 39.4 * T, goal: null, cita: true, quieto: true }); if (co) Object.assign(co, { scene: 'town', x: 84.2 * T, y: 46.6 * T, goal: null, cita: true, quieto: true, dir: 'down' });
  if (as) Object.assign(as, { scene: 'town', x: 95.5 * T, y: 62.2 * T, goal: null, cita: true, quieto: true, dir: 'left' }); if (c) Object.assign(c, { scene: 'town', x: 91.5 * T, y: 61.2 * T, goal: null });
  G.x = 85.5 * T; G.y = 48 * T; G.dir = 'left'; G.foco = tPx(80, 46);
  await camara(tPx(76, 44), 1400); await Promise.all([anda(V, tPx(80.5, 47), 70), ...gs.map((g, i) => anda(g, tPx(78.4 + i * .8, 49 + (i % 2) * .8), 70)), du ? anda(du, tPx(79.4, 46.2), 70) : esperar(0)]);
  await dialogo(V, ['Buenos días, Terminal. Vengo a por lo que es mío.', '(A ti.) Y a por el papel que te llevaste anoche, chico del corazón ruidoso.']);
  if (du) await dialogo(du, ['(La capitana Duval no se mueve.) Señor Vardán: sin escritura, esta orden no vale. Es la ley de Goa, no la de su subasta.', 'Si el papel no aparece, la Guardia se vuelve al cuartel.']);
  await dialogo(V, ['Entonces aparecerá.']);
  await dialogo(co, ['(La Abuela Coque te tiende la mano, temblando y firme a la vez.) Dame ese papel, hijo. Sé muy bien dónde ponerlo.']); quitarObjeto('escritura');
  await anda(co, tPx(84.2, 46), 40); co.dir = 'up'; sfx('golpe'); destello('rgba(255,170,80,.55)', 500); await dialogo(co, ['(Echa la escritura al fuego del Memorial. El papel se retuerce y se hace ceniza entre las cintas de colores.)', 'Aquí ya ardió una vez todo. Esto no se lo damos a nadie.']);
  learn(['goa', 'La escritura, en el fuego', 'La Abuela Coque quemó la escritura en el Memorial del Fuego. Sin papel, la Guardia de Duval se retira. Vardán no.']);
  if (du) { await dialogo(du, ['...No hay escritura. Guardia: al cuartel.']); du.goal = null; gs.forEach(g => anda(g, tPx(72, 40), 80)); }
  await dialogo(V, ['(Se quita un guante, despacio.) Qué desperdicio de buena tasación.', '(El aire empieza a zumbar. Los cristales de las chabolas tiemblan.)']); temblor(600, 6);
  await dialogo(as, ['(Desde la grada, Ama Sel grita con una voz que no le conocías.) ¡Calzos fuera! ¡Al barco, críos, ahora!']);
  await camara(tPx(93, 64), 900); F.goaBotando = performance.now(); sfx('golpe'); temblor(900, 5); await esperar(3300); F.barcoBotado = true; cineOff();
  fade(() => finActo2()); }
function finActo2() { const b = barcoDe(), nb = b.nombre || MODELOS[b.modelo].corto, c = COMPA[F.stCompa]; F.goaFin = true; guardar();
  pizarra([{ d: ESC.botadura, t: `${laDe(nb).replace(/^./, m => m.toUpperCase())} bajó por la grada entre humo y antorchas y tocó el agua por primera vez. Desde el muelle, Vardán se puso el guante: «Entonces esa invitación es tuya. Nos vemos en Loguetown.»` },
    { d: ESC.goa, t: `Goa se hizo pequeña detrás. En el otro muelle, el barco del marqués zarpaba también, con Severin a bordo. ${c ? c.n + ' miraba la invitación negra sin decir nada.' : ''} Rumbo a Loguetown.` }], null,
    { cierre: `<b>Fin del Acto 2</b><span>${fullName()} · a bordo de ${laDe(nb)}${c ? ' · con ' + c.nc : ''}</span><small>El Acto 3 empieza en Loguetown: la subasta, Vardán y tu fruta.</small><div class="row"><button type="button" class="btn ghost" id="finmenu">Volver al menú</button></div>`, semilla: 61 });
  const m = document.getElementById('finmenu'); if (m) m.onclick = () => location.reload(); keyHandler = null; }
// ---------- cada cuadro ----------
function historiaTick(now) { temasHistoria(); cazaTick(now); fiestaTick(now);
  if (!F.goaTasacion && !CINE.on && !G.talking && !G.paused && G.scene === 'town' && G.x > 74 * T && G.y > 44 * T && (pistasGoa() === 3 || diaG() >= 2) && F.goaTerminal) { const h = hourNow() % 24; if (h > 8 && h < 19) tasacion(); } }
