// Periódico: cada mañana (7 a 10 h), la primera vez que estás al aire libre, baja un News Coo con el diario. 10 ฿.
// Ver docs/mapa-periodico.md. Las noticias no se repiten; primero lo tuyo, después lo local y los rumores; el mundo rellena.
// Los que compras quedan en el diario, pestaña «Periódicos».
const COMPLICE = { rufo: 'un cocinero', nerea: 'una mujer con un libro', niklas: 'un exrecluta con una lanza' };
const NOTICIAS = [
  // lo tuyo
  { id: 'shells_estatua', tipo: 'tuyo', si: () => F.estatua === 'rota', grab: 'estatua', tit: 'Escándalo en Shells Town: destrozan la estatua del capitán Brisco el día de su inauguración',
    txt: () => `Un joven desconocido y su cómplice, ${COMPLICE[F.stCompa] || 'un forastero'}, escapan en un mercante. ${F.stSeverin === 'ganaste' ? 'Hirió al cadete D. Severin, que jura atraparlos.' : 'El cadete D. Severin, que llegó a tenerlos al alcance, jura atraparlos.'}` },
  { id: 'shells_fuga', tipo: 'tuyo', si: () => F.stHuida && F.estatua !== 'rota', grab: 'barco', tit: 'Fuga en Shells Town: dos jóvenes burlan a la Marina en pleno desfile',
    txt: () => `Se ignora qué buscaban en la base. Uno de ellos iba acompañado de ${COMPLICE[F.stCompa] || 'un forastero'}. El capitán Brisco no ha querido hacer declaraciones.` },
  { id: 'goa_botadura', tipo: 'tuyo', si: () => typeof progresoBarco === 'function' && typeof barcoDe === 'function' && barcoDe() && progresoBarco() >= 2, grab: 'barco', tit: 'La Terminal Gris bota un barco nuevo a días del desalojo',
    txt: () => 'Los vecinos de la Terminal celebraron la botadura con lo poco que tienen. El barco, de unos forasteros muy jóvenes, aún no tiene bandera conocida.' },
  { id: 'goa_collar', tipo: 'tuyo', si: () => F.goaCollar, tit: 'Desaparece el collar de bodas de la marquesa de Albamar durante la fiesta de su esposo', txt: () => 'Perlas grises y un zafiro «del tamaño de un huevo de paloma». El marqués ha pedido ayuda a la Marina; se habla de un capitán enviado desde Loguetown. Los invitados describen a un joven «demasiado bien vestido para ser de aquí».' },
  // lo local
  { id: 'goa_edicto', tipo: 'local', si: () => S.isla === 'goa', grab: 'ciudad', tit: 'Goa: la Terminal Gris, desalojada en cinco días por orden del Consejo',
    txt: () => 'El edicto lo firma el marqués Teodoro de Albamar como «administrador de la costa», un cargo que nadie recuerda que existiera. La Guardia Real ejecutará la orden.' },
  { id: 'goa_visita', tipo: 'local', si: () => S.isla === 'goa' && (typeof diaG !== 'function' || diaG() >= 1), grab: 'ciudad', tit: 'La Ciudad Alta prepara la visita de un noble de fuera',
    txt: () => 'Se habla de un «tasador» al servicio de compradores muy ricos. Llega con escolta de la Marina, cosa rara para un civil.' },
  { id: 'goa_fiesta', tipo: 'local', si: () => S.isla === 'goa', tit: 'El marqués de Albamar celebrará una fiesta el cuarto día de la luna nueva',
    txt: () => 'Solo con invitación. La sastrería Lis no da abasto con los encargos de levitas.' },
  { id: 'goa_guardia', tipo: 'local', si: () => S.isla === 'goa' && F.goaTerminal, tit: 'La Guardia Real dobla las rondas en el puerto de Goa',
    txt: () => '«Por la seguridad de los visitantes», dice el Consejo. En la Terminal lo llaman de otra manera.' },
  // rumores (cuando esté el mapa del mundo, cada uno revelará su isla)
  { id: 'rumor_orange', tipo: 'rumor', tit: 'Un pirata con un león se hace fuerte cerca de Orange Town', txt: () => 'Los vecinos dicen que el león obedece a un domador con un sombrero de piel. El cuartel más cercano «estudia el caso».' },
  { id: 'rumor_syrup', tipo: 'rumor', tit: 'En Villa Syrup, un chico avisa cada mañana de que vienen piratas', txt: () => 'Nadie le cree. Algunos vecinos piden a la Marina que lo detenga por escándalo.' },
  { id: 'rumor_baratie', tipo: 'rumor', grab: 'barco', tit: 'Un restaurante flotante del East Blue sirve a piratas y marines en la misma mesa', txt: () => 'Su cocinero jefe tiene una pata de palo y muy mal carácter. Dicen que nadie paga dos veces si no le gusta la sopa.' },
  { id: 'rumor_subasta', tipo: 'rumor', tit: 'Loguetown: se anuncia una subasta privada «de antigüedades»', txt: () => 'Nadie sabe quién vende ni quién compra. Las invitaciones, dicen, no se pagan con dinero.' },
  { id: 'rumor_fruta', tipo: 'rumor', tit: 'Un mercader jura haber visto una fruta del diablo en el East Blue', txt: () => 'La describe con espirales y un sabor «a castigo». Pide por ella el precio de una isla.' },
  // el mundo
  { id: 'mundo_piratas', tipo: 'mundo', grab: 'barco', tit: 'La Marina refuerza las patrullas en el East Blue tras la ola de nuevos piratas', txt: () => 'Desde la ejecución del Rey de los Piratas, no hay semana sin una bandera nueva. La mayoría no pasa del primer invierno.' },
  { id: 'mundo_recompensas', tipo: 'mundo', tit: 'En el East Blue, una recompensa de más de diez millones sigue siendo rara', txt: () => 'El Gobierno insiste: «El mar más pacífico del mundo sigue siéndolo». Los aseguradores no opinan lo mismo.' },
  { id: 'mundo_grandline', tipo: 'mundo', grab: 'mar', tit: 'Tres barcos desaparecen a la entrada de la Grand Line', txt: () => 'Ni restos ni supervivientes. Los marinos veteranos lo llaman «el primer peaje».' },
  { id: 'mundo_trigo', tipo: 'mundo', tit: 'Sube el trigo en los mares del sur', txt: () => 'Tres cosechas malas seguidas. Los panaderos del East Blue avisan: el pan subirá antes del invierno.' },
  { id: 'mundo_cuartel', tipo: 'mundo', tit: 'La Marina abre un cuartel nuevo en el East Blue', txt: () => 'Doscientos hombres y un capitán con fama de severo. La isla elegida aún es secreto «por razones operativas».' },
  { id: 'mundo_cazador', tipo: 'mundo', tit: 'Un cazador de piratas entrega a tres capitanes en una semana', txt: () => 'No da su nombre y cobra en efectivo. Los marines lo llaman «colaborador»; los piratas, de otra forma.' },
  { id: 'mundo_faro', tipo: 'mundo', grab: 'mar', tit: 'Se apaga el faro de una isla del East Blue y dos barcos encallan', txt: () => 'El farero dice que alguien le robó el aceite. La isla no sale en las cartas oficiales.' },
  { id: 'mundo_nieve', tipo: 'mundo', tit: 'Nieve en pleno verano en una isla del norte', txt: () => 'Los científicos del Gobierno lo atribuyen «al clima de la zona». Los vecinos, a otra cosa.' },
];
const noticia = id => NOTICIAS.find(n => n.id === id);
// arma un número: 1 de lo tuyo si hay, hasta 2 locales o rumores, y el mundo rellena hasta 3 (o 4 si sobra)
function armarPeriodico() { const leidas = new Set(S.noticias || []), ok = n => !leidas.has(n.id) && (!n.si || n.si()), de = t => NOTICIAS.filter(n => n.tipo === t && ok(n));
  const out = [...de('tuyo').slice(0, 1), ...de('local').slice(0, 1), ...de('rumor').slice(0, 1)]; for (const n of [...de('local').slice(1), ...de('mundo')]) { if (out.length >= 3) break; out.push(n); }
  if (out.length < 4 && de('mundo').length > 3) out.push(de('mundo').find(n => !out.includes(n))); return out.filter(Boolean).map(n => n.id); }
// ---------- el News Coo: baja volando, se posa a tu lado, espera ----------
const COO = { on: false };
const diaMundo = () => Math.floor(G.minutes / 1440) + 1;
function periodicoTick(now) { if (COO.on || G.paused || G.talking || G.scene !== 'town' || G.foco || !G.listo) return; const h = hourNow() % 24;
  if (h < 7 || h > 10 || S.cooDia === diaMundo() || !(F.stFin || S.isla === 'goa')) return;
  S.cooDia = diaMundo(); Object.assign(COO, { on: true, t0: now, fase: 'baja', x0: G.x + 180, y0: G.y - 200, x: G.x + 180, y: G.y - 200, tx: G.x + 26, ty: G.y - 2 }); sfx('aviso'); }
function cooOferta() { retratoCoo(); const n = armarPeriodico();
  if (!n.length) { COO.fase = 'vuela'; COO.t0 = performance.now(); return; }
  if (berries() < 10) { say({ name: 'News Coo', sprite: 'newscoo' }, { lines: ['(Te mira la bolsa, ve lo que hay y se va sin decir nada.)'], done: () => { COO.fase = 'vuela'; COO.t0 = performance.now(); } }); return; }
  say({ name: 'News Coo', sprite: 'newscoo' }, { lines: ['(Una gaviota con gorra de cartero se posa a tu lado y te tiende el periódico con el pico.) ¿Comprar el periódico? (10 ฿)'],
    opts: [{ t: 'Sí, dame uno.', then: () => { pagar(10); const num = (S.periodicos || []).length + 1, p = { n: num, dia: diaMundo(), ids: n }; S.periodicos = [...(S.periodicos || []), p]; S.noticias = [...(S.noticias || []), ...n];
      COO.fase = 'vuela'; COO.t0 = performance.now(); abrirPeriodico(p); comentarPeriodico(p); } },
    { t: 'Hoy no.', then: () => { COO.fase = 'ofendido'; COO.t0 = performance.now(); emote(COO, '!', 900); } }] }); }
function comentarPeriodico(p) { const c = F.stCompa && P(F.stCompa); if (!c || c.scene !== G.scene || !p.ids.some(id => noticia(id).tipo === 'tuyo')) return;
  later(1200, () => bubble(c, { rufo: '«Un cocinero». Ni mi nombre. Qué falta de respeto.', nerea: '«Una mujer con un libro». Mejor así: sin nombre no hay recompensa.', niklas: '«Un exrecluta con una lanza». Mi padre se revolvería.' }[F.stCompa] || '¿Somos nosotros?', 3200)); }
// dibujo por código, con contorno como los personajes: cuerpo blanco, alas grises, gorra azul y bolso de cuero
function dibujarCooEn(g, x, y, ala, mira = 1) { const X = Math.round(x), Y = Math.round(y), P = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(X + a * mira - (mira < 0 ? w : 0), Y + b, w, h); };
  P(-6, -9, 13, 9, '#140c08'); P(-5, -8, 11, 7, '#f4f2ec'); P(-5, -3, 11, 2, '#d8d4cc'); P(4, -13, 6, 6, '#140c08'); P(5, -12, 4, 4, '#f4f2ec'); P(9, -11, 4, 2, '#140c08'); P(9, -11, 3, 1, '#f0a030');
  P(4, -15, 6, 3, '#140c08'); P(5, -15, 4, 2, '#2f4f9a'); P(8, -13, 3, 1, '#2f4f9a'); P(6, -11, 1, 1, '#140c08');
  P(-3, -8, 2, 6, '#5a3a20'); P(-6, -3, 5, 5, '#140c08'); P(-5, -2, 3, 3, '#8a5a32'); P(-1, 0, 1, 3, '#f0a030'); P(2, 0, 1, 3, '#f0a030');
  if (ala) { P(-10, -10 - ala, 10, 3, '#140c08'); P(-9, -9 - ala, 8, 1, '#9aa0a8'); } else { P(-7, -7, 7, 4, '#140c08'); P(-6, -6, 5, 2, '#9aa0a8'); } }
function dibujarCoo(g, cam, now) { if (!COO.on || G.scene !== 'town') return; const t = (now - COO.t0) / 1000, [cx, cy] = cam;
  if (COO.fase === 'baja') { const k = Math.min(1, t / 1.6), e = 1 - (1 - k) ** 3; COO.x = COO.x0 + (COO.tx - COO.x0) * e; COO.y = COO.y0 + (COO.ty - COO.y0) * e; if (k >= 1 && !G.talking) { COO.fase = 'posado'; COO.scene = 'town'; cooOferta(); } }
  if (COO.fase === 'vuela' || COO.fase === 'ofendido') { const tt = Math.max(0, t - (COO.fase === 'ofendido' ? .8 : .2)); COO.x += tt * 4; COO.y -= tt * 5; if (t > 3) { COO.on = false; return; } }
  const vuela = COO.fase !== 'posado', ala = vuela ? (Math.floor(now / 90) % 2 ? 3 : -2) : 0; if (!vuela) { g.fillStyle = 'rgba(20,10,5,.28)'; g.beginPath(); g.ellipse(COO.x - cx, COO.y - cy, 7, 2.5, 0, 0, 7); g.fill(); }
  dibujarCooEn(g, COO.x - cx, COO.y - cy, ala, COO.fase === 'vuela' || COO.fase === 'ofendido' ? 1 : (G.x < COO.x ? -1 : 1));
  if (COO.emo) { const E = COO.emo, tt = now - E.t0; if (tt < E.ms) drawEmote(g, E.s, COO.x - cx, COO.y - cy - 24, tt); } }
// el retrato del diálogo
function retratoCoo() { if (SHEETS.newscoo) return; const [c, g] = mkCanvas(64, 4 * 64); g.save(); g.scale(2.4, 2.4); dibujarCooEn(g, 12, (ROW.down * 64 + 34) / 2.4, 0); g.restore(); SHEETS.newscoo = c; }
// ---------- la portada ----------
const GRABADOS = { estatua: () => [tzRect(250, 260, 390, 300, { w: 2, h: .5 }), tzRect(272, 230, 368, 260, { w: 2 }), tzC([[300, 230], [306, 160], [320, 150], [338, 158], [342, 230]], { w: 2, h: .8 }), tzC([[330, 300], [372, 300], [362, 284], [340, 288]], { w: 2, h: .5, denso: true }), tzC(tzCirc(420, 290, 10, 10, 14), { w: 2, h: .6, denso: true }), tzS([[200, 300], [460, 300]], { w: 2 }), ...[[238, 130], [400, 120], [430, 170]].map(([x, y]) => tzS([[x, y], [x + 14, y - 10]], { w: 1.4 }))],
  barco: () => [tzS([[0, 250], [640, 250]], { w: 1 }), ...tzBarco(220, 262, 200, { velas: 2 }), ...tzMar(262, 3), tzPajaro(470, 90)],
  ciudad: () => [tzS([[0, 270], [640, 270]], { w: 1 }), tzRect(140, 200, 500, 270, { w: 2, h: .5 }), ...[140, 230, 320, 410, 500].map(x => tzRect(x - 16, 150, x + 16, 200, { w: 2, h: .7 })), tzC([[290, 150], [320, 90], [350, 150]], { w: 2, h: -.6 }), ...[180, 270, 360, 450].map(x => tzRect(x - 6, 226, x + 6, 246, { w: 1.4 })), ...tzMar(282, 3)],
  mar: () => [...tzLuna(480, 100, 40), tzS([[0, 230], [640, 230]], { w: 1 }), ...tzMar(240, 5, 0, TZW, 6), ...tzBarco(150, 250, 70, { palos: [.5], velas: 1 })] };
function grabado(tipo) { const [c, g] = mkCanvas(TZW, TZH); g.drawImage(TZ_FONDO, 0, 0); chalkDraw(g, GRABADOS[tipo](), 1, 5, 0); return c; }
function abrirPeriodico(p) { G.paused = true; const ns = p.ids.map(noticia).filter(Boolean), [cab, ...resto] = ns, ov = document.getElementById('overlays'), d = document.createElement('div'); d.className = 'periodico-ov';
  d.innerHTML = `<article class="periodico" role="dialog" aria-label="Periódico del día ${p.dia}"><header><small>N.º ${1180 + p.n} · Día ${p.dia} · 10 berries</small><h1>Noticias Económicas del Mundo</h1><div class="regla"></div></header>
    <h2>${cab.tit}</h2>${cab.grab ? '<figure class="grab"></figure>' : ''}<p class="ent">${cab.txt()}</p>
    <div class="cols">${resto.map(n => `<section><h3>${n.tit}</h3><p>${n.txt()}</p></section>`).join('')}</div>
    <button type="button" class="cerrar">Doblar el periódico</button></article>`;
  ov.appendChild(d); if (cab.grab) d.querySelector('.grab').appendChild(grabado(cab.grab));
  const cerrar = () => { d.remove(); G.paused = false; keyHandler = null; }; d.querySelector('.cerrar').onclick = cerrar; d.onclick = e => { if (e.target === d) cerrar(); }; keyHandler = e => { if (e.key === 'Escape' || e.key === 'Enter') cerrar(); }; d.querySelector('.cerrar').focus(); }
