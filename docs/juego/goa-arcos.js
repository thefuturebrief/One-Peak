// Acto 2, lo que se juega aparte de la historia principal (ver docs/goa.md):
// el camino de los tejados (tres saltos con la ronda abajo), y el arco de cada compañero en Goa.
// Rufo cocina en La Ballena un plato con algo de cada barrio; Nerea juega a las siete y media contra un conde por un pase;
// Niklas pelea contra Mola en la Fosa. Cada arco deja algo para la fiesta o para el desalojo.
OBJETOS.pez_espada = { n: 'Pez espada', noVende: true, desc: 'De la lonja, de esta mañana. Para el plato de Rufo: el mar del puerto.', icono: px => iconoFrasco(px) };
OBJETOS.azafran = { n: 'Azafrán', noVende: true, desc: 'Unas hebras rojas en un papelito, más caras que el oro. Para el plato de Rufo: el lujo de la Ciudad Alta.', icono: px => iconoPapel(px) };
OBJETOS.guindilla = { n: 'Guindillas del Memorial', noVende: true, desc: 'Secadas al calor del fuego del Memorial. Para el plato de Rufo: el fuego de la Terminal.', icono: px => iconoFrasco(px) };
OBJETOS.pase = { n: 'Pase del conde de Brisa', noVende: true, desc: 'Una tarjeta con el sello del conde: «El portador es mi invitado.» En la puerta de la mansión, vale más que un traje.', acc: ['ver', 'Mirar'], icono: px => iconoPapel(px) };
DOCS.pase = () => `<div class="papel doc" role="dialog" aria-label="Pase del conde"><h4>Mansión de Albamar</h4><p style="text-align:center">El portador es mi invitado.</p><p class="firmas"><span></span><span>Conde de Brisa</span></p><i class="sello"></i></div>`;
const enAntesDeLaFiesta = () => S.isla === 'goa' && !F.goaFiesta;
const conCompa = id => F.stCompa === id && enAntesDeLaFiesta();
function minijuego(label) { G.paused = true; const box = document.createElement('div'); box.className = 'minijuego glass'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', label);
  document.getElementById('overlays').appendChild(box); document.getElementById('hud').classList.add('talking');
  return [box, () => { box.remove(); keyHandler = null; document.getElementById('hud').classList.remove('talking'); G.paused = false; }]; }

// ---------- los tejados ----------
// Vista de lado, de noche. Abajo, la ronda barre la calle con el farol. Se salta cuando el haz se va lejos del hueco.
// Caerse no mata: Pina te agarra. Pero la teja que se suelta hace ruido, y la casa sabrá que alguien anda arriba.
function cornisa() { return new Promise(fin => { const [box, cerrar] = minijuego('Los tejados');
  box.innerHTML = '<canvas width="600" height="260"></canvas><p class="nar"></p><div class="row"><button type="button" class="btn">Saltar <kbd>Espacio</kbd></button></div>';
  const g = box.querySelector('canvas').getContext('2d'), nar = box.querySelector('.nar'), btn = box.querySelector('button');
  const TEJ = [[10, 150, 128], [176, 136, 262], [316, 154, 404], [458, 130, 590]], VEL = [1.1, 1.45, 1.8];
  const TXT = ['Pina, en un susurro: «Cuando el farol de la ronda se vaya lejos, saltas. Ni antes ni después.»', 'Lucho ya está en el siguiente tejado, haciéndote señas. El alero cruje bajo tus pies.', 'El último: el balcón del marqués. Abajo, la ronda se ha parado a encender una pipa y mira hacia arriba.'];
  let paso = 0, ruido = 0, anim = null, t0 = performance.now(), raf = 0;
  const haz = now => 300 + Math.sin((now - t0) / 1000 * VEL[Math.min(paso, 2)] * 2) * 270; // dónde cae la luz a la altura de los tejados
  const hueco = () => (TEJ[paso][2] + TEJ[paso + 1][0]) / 2, seguro = now => Math.abs(haz(now) - hueco()) > 115;
  const forma = (x, y, s, c, brazos) => { g.fillStyle = c; g.beginPath(); g.arc(x, y - 21 * s, 4.2 * s, 0, 7); g.fill(); g.fillRect(x - 4 * s, y - 17 * s, 8 * s, 11 * s); g.fillRect(x - 4 * s, y - 6 * s, 3 * s, 6 * s); g.fillRect(x + 1 * s, y - 6 * s, 3 * s, 6 * s);
    if (brazos) { g.fillRect(x - 6 * s, y - 28 * s, 2 * s, 12 * s); g.fillRect(x + 4 * s, y - 28 * s, 2 * s, 12 * s); } };
  const sil = (x, y, s, acc, brazos) => { forma(x - 1.5, y - 1.5, s, '#8a9ad0', brazos); forma(x, y, s, '#05050a', brazos); g.fillStyle = acc; g.fillRect(x - 4 * s, y - 17 * s, 8 * s, 2 * s); }; // borde de luz de luna
  const dib = now => { const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2a3460'); g.fillStyle = gr; g.fillRect(0, 0, 600, 260);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,230,${.25 + hash(i, 1, 4) * .6})`; g.fillRect(hash(i, 2, 4) * 600 | 0, hash(i, 3, 4) * 110 | 0, 1, 1); }
    g.fillStyle = 'rgba(240,236,216,.1)'; g.beginPath(); g.arc(70, 46, 30, 0, 7); g.fill(); g.fillStyle = '#f0ecd8'; g.beginPath(); g.arc(70, 46, 15, 0, 7); g.fill();
    g.fillStyle = '#161e3c'; for (let x = 0; x < 600; x += 26) { const h = 40 + hash(x, 5, 4) * 46; g.fillRect(x, 196 - h, 25, h + 64); }
    g.fillStyle = '#1c2448'; g.fillRect(440, 64, 150, 140); g.beginPath(); g.moveTo(430, 66); g.lineTo(515, 34); g.lineTo(600, 66); g.fill(); // la mansión al fondo
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { g.fillStyle = hash(r, c, 9) < .72 ? '#ffcc66' : '#2a3050'; g.fillRect(452 + c * 22, 80 + r * 28, 8, 12); }
    g.fillStyle = '#04060c'; g.fillRect(0, 226, 600, 34); const hx = haz(now); // la calle, la ronda y su farol
    g.fillStyle = seguro(now) || paso > 2 ? 'rgba(255,220,120,.13)' : 'rgba(255,200,90,.24)'; g.beginPath(); g.moveTo(300, 236); g.lineTo(hx - 58, 112); g.lineTo(hx + 58, 112); g.fill();
    sil(300, 250, .9, '#2a3a6a'); g.fillStyle = '#ffd070'; g.fillRect(304, 232, 3, 4);
    TEJ.forEach(([x0, y, x1], i) => { g.fillStyle = '#100a0e'; g.fillRect(x0, y + 8, x1 - x0, 260); g.fillStyle = '#4a2622'; g.fillRect(x0 - 4, y, x1 - x0 + 8, 10);
      for (let x = x0 - 4; x < x1 + 4; x += 6) { g.fillStyle = '#6a3a30'; g.fillRect(x, y + 1, 4, 3); g.fillStyle = '#2a1414'; g.fillRect(x + 4, y, 1, 10); } g.fillStyle = '#8a4a3a'; g.fillRect(x0 - 4, y + 9, x1 - x0 + 8, 2);
      if (i % 2) { g.fillStyle = '#100a0e'; g.fillRect(x0 + 18, y - 22, 12, 22); g.fillStyle = '#2a1a18'; g.fillRect(x0 + 16, y - 24, 16, 3); }
      for (let w = 0; w < 2; w++) { g.fillStyle = hash(i, w, 3) < .5 ? '#3a2a1a' : '#ffbb55'; g.fillRect(x0 + 24 + w * 40, y + 40, 8, 12); } });
    let px = TEJ[paso][2] - 16, py = TEJ[paso][1], colgado = false;
    if (anim) { const k = Math.min(1, (now - anim.t0) / (anim.ok ? 650 : 1100)), [ax, ay] = [TEJ[paso][2] - 16, TEJ[paso][1]], [bx, by] = [TEJ[paso + 1][0] + 18, TEJ[paso + 1][1]];
      if (anim.ok) { px = ax + (bx - ax) * k; py = ay + (by - ay) * k - Math.sin(k * Math.PI) * 42; }
      else if (k < .45) { const q = k / .45; px = ax + (TEJ[paso + 1][0] - 2 - ax) * q; py = ay - Math.sin(q * Math.PI) * 30 + q * 26; colgado = q > .9; } // no llega: se agarra del alero
      else { px = TEJ[paso + 1][0] - 2; py = by + 26 - (k - .45) / .55 * 26; colgado = k < .95; if (k < .6) { g.fillStyle = '#6a3a30'; g.fillRect(hueco() - 2, by + 30 + (k - .45) * 600, 5, 3); } } } // la teja cae
    if (paso < 3) sil(TEJ[Math.min(paso + 1, 3)][0] + (anim && !anim.ok ? 6 : 34), TEJ[Math.min(paso + 1, 3)][1], 1.1, '#8a3a2a', !anim); // Pina
    sil(px, py, 1.6, '#c8402e', colgado);
    if (paso < 3 && !anim) { const ok = seguro(now); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(16, 14, 200, 12); g.fillStyle = ok ? '#6ad08a' : '#e0604a'; g.fillRect(16, 14, 200 * Math.max(0, Math.min(1, Math.abs(haz(now) - hueco()) / 300)), 12);
      g.fillStyle = '#fff'; g.font = '600 11px sans-serif'; g.fillText(ok ? 'AHORA' : 'ESPERA', 222, 24); } };
  const listo = () => { anim = null; paso++; if (paso >= 3) { cancelAnimationFrame(raf); setTimeout(() => { cerrar(); fin(ruido); }, 900); } };
  const saltar = () => { if (anim || paso >= 3) return; const now = performance.now(), ok = seguro(now); anim = { t0: now, ok };
    if (ok) nar.textContent = pick(['Caes en cuclillas sobre las tejas. Ni un ruido.', 'Las tejas aguantan. Lucho te choca la mano sin hacer ruido.', 'Aterrizas. El corazón te va más fuerte que los pies.']) + (paso < 2 ? ' ' + TXT[paso + 1] : '');
    else { ruido++; sfx('golpe'); temblor(220, 4); nar.textContent = '¡No llegas! Te agarras del alero; una teja se suelta y revienta en la calle. Abajo: «¿Quién anda ahí?» Pina tira de tu muñeca con todas sus fuerzas.' + (paso < 2 ? ' ' + TXT[paso + 1] : ''); }
    setTimeout(listo, ok ? 650 : 1100); };
  btn.onclick = saltar; keyHandler = e => { if ([' ', 'e', 'E', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); saltar(); } };
  nar.textContent = TXT[0]; const loop = now => { dib(now); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); btn.focus(); }); }

// ---------- Nerea: las siete y media contra el conde de Brisa ----------
// Baraja española de cuarenta. Del 1 al 7 valen lo que dicen; sota, caballo y rey, medio punto. Pasarse de siete y media es perder.
// La banca es el conde: pide hasta llegar a seis y deja los empates al invitado. Nerea lee al conde y te sopla cómo es la siguiente carta.
// Con la pista se gana la partida (al mejor de tres) unas seis veces de cada diez; sin ella, cinco (simulado).
const PALOS = { oros: '#9a6a10', copas: '#a82a2a', espadas: '#2a4a7a', bastos: '#3a6a2a' }, FIG = { 10: 'Sota', 11: 'Caballo', 12: 'Rey' };
const valorCarta = c => c.v <= 7 ? c.v : .5, sumaMano = m => m.reduce((s, c) => s + valorCarta(c), 0);
const cartaHTML = (c, tapada) => tapada ? '<i class="carta tapada"></i>' : `<i class="carta" style="--palo:${PALOS[c.p]}"><b>${c.v <= 7 ? c.v : FIG[c.v][0]}</b><small>${c.v <= 7 ? '' : FIG[c.v] + ' de '}${c.p}</small></i>`;
function sieteYMedia() { return new Promise(fin => { const [box, cerrar] = minijuego('Siete y media');
  const baraja = []; for (const p of Object.keys(PALOS)) for (const v of [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]) baraja.push({ p, v });
  const barajar = () => { for (let i = baraja.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [baraja[i], baraja[j]] = [baraja[j], baraja[i]]; } };
  let tuya = [], suya = [], gano = 0, pierdo = 0, fase = 'tu', msg = '', mazo = [];
  const nueva = () => { barajar(); mazo = baraja.slice(); tuya = [mazo.pop()]; suya = [mazo.pop()]; fase = 'tu'; msg = pista(); pinta(); };
  const pista = () => { const v = valorCarta(mazo[mazo.length - 1]), cats = ['figura', 'baja', 'alta']; let c = v === .5 ? 0 : v <= 3 ? 1 : 2; if (Math.random() > .9) c = (c + 1 + (Math.random() * 2 | 0)) % 3; // Nerea acierta nueve de cada diez
    return `Nerea, sin mover los labios: «${['Figura. Medio punto.', 'Baja. Del uno al tres.', 'Alta. Del cuatro para arriba.'][c]}» (El conde se ha tocado el anillo.)`; };
  const pinta = () => { const fuera = fase === 'fin' || fase === 'resultado';
    box.innerHTML = `<div class="mesa"><div class="mano"><b>Conde de Brisa · banca</b><div class="cartas">${suya.map((c, i) => cartaHTML(c, !fuera && fase === 'tu' && i === 0)).join('')}</div><span>${fuera || fase !== 'tu' ? sumaMano(suya) : '?'}</span></div>
      <div class="mano"><b>Tú</b><div class="cartas">${tuya.map(c => cartaHTML(c)).join('')}</div><span>${sumaMano(tuya)}</span></div></div>
      <p class="nar">${msg}</p><div class="marcador">Manos: <b>${gano}</b> – <b>${pierdo}</b> · gana quien llegue a dos</div><div class="row">${fase === 'tu' ? '<button type="button" class="btn" data-a="pedir">Pedir carta <kbd>1</kbd></button><button type="button" class="btn ghost" data-a="plantar">Plantarse <kbd>2</kbd></button>' : fase === 'resultado' ? '<button type="button" class="btn" data-a="otra">Siguiente mano <kbd>1</kbd></button>' : '<button type="button" class="btn" data-a="salir">Levantarse de la mesa <kbd>1</kbd></button>'}</div>`;
    const bs = [...box.querySelectorAll('button')]; bs.forEach(b => b.onclick = () => accion(b.dataset.a)); bs[0] && bs[0].focus(); };
  const cierra = (ganaste, txt) => { if (ganaste) gano++; else pierdo++; msg = txt; fase = gano === 2 || pierdo === 2 ? 'fin' : 'resultado';
    if (fase === 'fin') msg += gano === 2 ? ' El conde tira las cartas sobre el tapete y se ríe sin ganas: «Nunca juegues con una mujer que mira el mar así.»' : ' El conde recoge el dinero con dos dedos: «La banca nunca pierde, joven. Casi nunca.»'; pinta(); };
  const accion = a => { if (a === 'pedir') { tuya.push(mazo.pop()); const s = sumaMano(tuya); if (s > 7.5) return cierra(false, `Te pasas: ${s}. El conde ni sonríe; solo recoge.`); if (s === 7.5) return accion('plantar'); msg = pista(); return pinta(); }
    if (a === 'plantar') { fase = 'banca'; const t = sumaMano(tuya); while (sumaMano(suya) < 6) suya.push(mazo.pop()); const s = sumaMano(suya);
      return s > 7.5 ? cierra(true, `El conde pide, pide... y se pasa: ${s}. Nerea no dice nada, pero se le escapa media sonrisa.`) : s > t ? cierra(false, `El conde se planta con ${s}; tú tienes ${t}. Mano para la banca.`) : cierra(true, s === t ? `Empate a ${s}. «En mi mesa, los empates son del invitado. Uno es un caballero.»` : `El conde se planta con ${s}. Tú tienes ${t}. Mano tuya.`); }
    if (a === 'otra') return nueva(); if (a === 'salir') { cerrar(); fin(gano === 2); } };
  keyHandler = e => { const b = [...box.querySelectorAll('button')][+e.key - 1]; if (b) { e.preventDefault(); b.click(); } };
  nueva(); }); }

// ---------- Rufo: un plato con algo de cada barrio ----------
const ingredientesRufo = () => ['pez_espada', 'azafran', 'guindilla'].filter(tiene).length;
async function platoRufo() { const r = P('rufo'), fi = P('fina'); for (const id of ['pez_espada', 'azafran', 'guindilla']) quitarObjeto(id); cineOn();
  await dialogo(r, ['(Rufo se ata el delantal de Fina con dos vueltas.) Pez espada del puerto, azafrán de arriba, guindilla de la Terminal. Un plato que no sabe de qué barrio es.', 'Diez minutos. Que no entre nadie en la cocina.']);
  const s = SC[G.scene], pc = s && s.doors.find(d => d.to && SC[d.to] && /Cocina/.test(SC[d.to].name)), sitio = [r.x, r.y];
  if (pc) { await anda(r, [pc.r[0] + pc.r[2] / 2, pc.r[1] + pc.r[3] / 2], 90); r.scene = 'none'; }
  await esperar(500); narr(['(De la cocina sale humo, un grito, otro grito y luego un olor que hace callar a toda la taberna.)']); while (G.talking) await esperar(150);
  for (const n of PEOPLE.filter(n => n.scene === G.scene && n !== fi && n !== r)) { n.dir = 'up'; emote(n, '!', 1600); }
  if (pc) { Object.assign(r, { scene: G.scene, x: pc.r[0] + pc.r[2] / 2, y: pc.r[1] + pc.r[3] / 2 }); await anda(r, sitio, 70); }
  await dialogo(fi, ['(Fina prueba una cucharada. Se queda quieta. Prueba otra.)', '...Esto sabe a Goa entera. A la de arriba y a la de abajo.', 'El cocinero mayor del marqués cena aquí la víspera de cada fiesta. Mañana le hablo de ti, chico. Esa cocina va a necesitar manos.']);
  await dialogo(r, ['(Rufo se limpia las manos en el delantal, rojo hasta las orejas.)', 'Mi padre decía que un cocinero sin mar es medio cocinero. Hoy he tenido el mar, la montaña y el fuego en una sartén.']);
  cobrar(120); S.aff.rufo = aff('rufo') + 2; F.goaRufo = 'hecho'; encargoHecho('El plato de Rufo', 'Fina lo probó y se quedó callada. Le hablará de Rufo al cocinero mayor del marqués.');
  learn(['goa', 'El plato de Rufo', 'Rufo cocinó en La Ballena un plato con algo de cada barrio. Fina le hablará de él al cocinero mayor del marqués: la cocina de la fiesta nos espera.']); cineOff(); guardarAuto(); }

// ---------- Niklas: la Fosa de Chatarra contra Mola ----------
async function fosaNiklas() { const n = P('niklas'), m = P('mola'); if (!n || !m) return;
  const ap = await elige(m, ['(Mola se cruje el cuello.) ¿El de la lanza quiere arena? Sin lanza. Aquí se pelea con lo que trae uno puesto.', '¿Apuestas algo, forastero?'], ['No apuesto.', 'Cincuenta por Niklas.', 'Cien por Niklas.']);
  let bet = [0, 50, 100][ap]; if (bet && !pagar(bet)) { bet = 0; await dialogo(m, ['(Miras la bolsa.) ...Ya. Apuesta con la boca, entonces.']); }
  cineOn(); for (const [q, x, d] of [[n, 99.2, 'right'], [m, 101.8, 'left']]) Object.assign(q, { scene: 'town', x: x * T, y: 55.6 * T, goal: null, quieto: true, cita: true, dir: d });
  G.x = 100.5 * T; G.y = 58.9 * T; G.dir = 'up'; corrillo([100.5, 55.4], 10); await camara(tPx(100.5, 56), 900);
  const golpe = (a, b, txt) => { a.act = { a: 'slash', t0: performance.now(), fps: 14 }; setTimeout(() => { b.act = { a: 'hurt', t0: performance.now(), fps: 8, stop: 2 }; sfx('golpe'); temblor(220, 5); setTimeout(() => b.act = null, 700); }, 260); return esperar(900).then(() => txt && narr([txt])); };
  const fuera = () => new Promise(r => { const t = setInterval(() => { if (!G.talking) { clearInterval(t); r(); } }, 120); });
  await globo(n, 'Sin lanza. Vale.', 1400); await anda(n, tPx(100.1, 55.6), 80); await golpe(n, m, '(Niklas entra rápido y le encaja dos golpes al costado. Mola ni parpadea.)'); await fuera();
  await golpe(m, n, '(Mola amaga con la derecha y carga con el hombro. Niklas sale volando hasta la cuerda. La Fosa ruge.)'); await fuera(); n.x = 98.8 * T;
  const i = await elige({ name: '', sprite: 'grumete' }, ['(Niklas se levanta con la ceja abierta. Mola vuelve a amagar con la derecha, igual que antes.)', '¡Grítale algo!'], ['¡Agáchate!', '¡Por la izquierda!', '¡Aguanta el golpe!']);
  const gana = i === 1; await anda(m, tPx(99.6, 55.6), 140);
  if (gana) { await anda(n, tPx(98.8, 56.6), 160); await golpe(n, m, '(Niklas se aparta a la izquierda. Mola pasa de largo, se come la cuerda y Niklas la tumba con un barrido. La Fosa se calla. Luego estalla.)'); }
  else await golpe(m, n, i === 0 ? '(Niklas se agacha... justo donde baja el hombro de Mola. Cae de espaldas y se queda mirando el cielo.)' : '(Niklas aguanta el golpe. Y otro. Al tercero, se sienta en la arena sin querer.)');
  await fuera(); m.dir = dirTo(m, n);
  await dialogo(m, gana ? ['(Mola se levanta despacio, se sacude la arena y le tiende la mano.) Tres temporadas sin caer. Me has tirado tú... y tu amigo, que grita bien.', 'En la Terminal se paga lo que se debe. Cuando vengan a echarnos, estaré delante.']
    : ['(Mola le tiende la mano a Niklas y lo levanta de un tirón.) Te has levantado dos veces. Aquí eso vale más que ganar.', 'Cuando vengan a echarnos de la Terminal, te quiero a mi lado. A los dos.']);
  if (gana && bet) cobrar(bet * 2); S.aff.niklas = aff('niklas') + (gana ? 2 : 1); F.goaFosa = gana ? 'gano' : 'perdio';
  learn(['goa', 'La Fosa', gana ? `Niklas tumbó a Mola en la Fosa de Chatarra${bet ? ` y cobré ${bet * 2} ฿ de la apuesta` : ''}. Mola dice que estará delante cuando vengan a echar a la Terminal.` : 'Mola tumbó a Niklas en la Fosa, pero lo levantó ella misma. Estará con nosotros cuando vengan a echar a la Terminal.']);
  for (const q of [n, m]) Object.assign(q, { quieto: false, cita: false, act: null }); disolver(); cineOff(); guardarAuto(); }

// ---------- temas nuevos para cada arco ----------
Object.assign(TEMAS_HISTORIA, {
  rufo: [{ id: 'a_cocina', need: () => conCompa('rufo') && !F.goaRufo, ask: '¿Te pasa algo, Rufo?', a: () => ['(Mira la cocina de La Ballena como quien mira un barco.) Esa cocina. Fina la tiene como un altar.', 'Si me la dejara un día... Haría un plato con algo de cada barrio. Pregúntaselo tú, que a mí me tiembla la voz.'] },
    { id: 'a_cocinar', need: () => conCompa('rufo') && F.goaRufo === 'busca' && ingredientesRufo() === 3 && G.scene.startsWith('ballena'), ask: 'Tenemos todo. A cocinar.', a: () => { later(300, platoRufo); return ['¡Por fin!']; } }],
  fina: [...TEMAS_HISTORIA.fina, { id: 'a_rufo', marca: true, need: () => conCompa('rufo') && !F.goaRufo, ask: '¿Le dejarías la cocina a Rufo un día?', a: () => { F.goaRufo = 'busca'; encargo('El plato de Rufo', 'Fina le deja la cocina de La Ballena a Rufo un día. Hace falta pez espada de la lonja, azafrán de la Ciudad Alta y guindillas de la Terminal.');
    return ['(Fina mira a Rufo de arriba abajo.) ¿Ese? ...Un día. Pero quiero un plato que tenga algo de cada barrio.', 'El mar del puerto, el lujo de arriba y el fuego de la Terminal. Si me traéis eso, la cocina es vuestra.']; } }],
  pescadera: [{ id: 'a_pez', marca: true, need: () => F.goaRufo === 'busca' && !tiene('pez_espada') && enAntesDeLaFiesta(), ask: 'Un pez espada, del mejor.', a: () => pagar(30) ? (darObjeto('pez_espada'), ['(Lo envuelve en hojas de higuera.) Treinta. De esta mañana; todavía mira.']) : ['Treinta berries, guapo. Sin berries, mira y no toques.'] }],
  perfumista: [{ id: 'a_azafran', marca: true, need: () => F.goaRufo === 'busca' && !tiene('azafran') && enAntesDeLaFiesta(), ask: '¿Vende azafrán?', a: () => pagar(60) ? (darObjeto('azafran'), ['Para perfumes, sí. ¿Para comer? Qué pecado. Sesenta.', '(Te da unas hebras rojas en un papelito doblado.)']) : ['Sesenta berries. El azafrán no se fía.'] }],
  coque: [...TEMAS_HISTORIA.coque, { id: 'a_guindilla', marca: true, need: () => F.goaRufo === 'busca' && !tiene('guindilla') && enAntesDeLaFiesta(), ask: '¿Tiene guindillas, abuela?', a: () => (darObjeto('guindilla'), ['(Saca un puñado de guindillas secas de un bolsillo del delantal.) Las secamos al calor del Memorial.', 'Que pique. Lo de aquí siempre pica.']) }],
  nerea: [{ id: 'a_conde', need: () => conCompa('nerea') && !F.goaNerea, ask: '¿Qué miras tanto?', a: () => { F.goaNerea = 'sabe';
    return ['(Nerea no aparta la vista de la posada.) A un conde. El de Brisa. Cada tarde baja a la posada a jugar a las siete y media, donde su mujer no le ve.', 'Pierde poco y paga con pases para la fiesta del marqués. Con un pase, nadie te mira la ropa en la puerta.', 'Yo leo corrientes. La gente también tiene corrientes. Vamos a por él.']; } }],
  conde: [{ id: 'a_partida', marca: true, need: () => F.goaNerea === 'sabe' && !tiene('pase'), ask: '¿Una partida de siete y media?', a: () => { if (!pagar(30)) return ['(Se le escapa una risita.) La mesa cuesta treinta berries, joven. Vuelva cuando las tenga.'];
    later(300, async () => { const ok = await sieteYMedia(); if (ok) { darObjeto('pase'); F.goaPaseNerea = true; S.aff.nerea = aff('nerea') + 2; learn(['goa', 'El pase del conde', 'Le gané al conde de Brisa a las siete y media, con Nerea leyéndole la cara. Su pase abre la puerta de la fiesta sin ropa fina.']);
      later(300, () => say(P('nerea'), { lines: ['(Nerea guarda el pase en tu bolsillo sin que el conde lo vea.) El anillo. Se lo toca cuando miente. Como el mar antes de una tormenta: siempre avisa.'] })); } });
    return ['(Baraja sin mirar las cartas.) Treinta a la mesa. La banca soy yo: me planto en seis, y los empates, para el invitado.']; } }],
  mola: [{ id: 'a_fosa', marca: true, need: () => conCompa('niklas') && !F.goaFosa, ask: 'Niklas quiere pelear en la Fosa.', a: () => { const h = hourNow(); if (h < 14 || h >= 20) return ['Por las tardes, en la Fosa. Ahora no.'];
    if (G.scene !== 'town') return ['Fuera. En la arena, no aquí.']; later(300, fosaNiklas); return ['(Mola mira a Niklas de arriba abajo, despacio.) ...Bien.']; } }],
});
// el conde juega por las tardes en la mesa de la posada (solo si Nerea te lo ha señalado)
function condeTick() { if (F.goaNerea !== 'sabe' || S.isla !== 'goa') return; const c = P('conde'), h = hourNow(), toca = h >= 14 && h < 22;
  if (!c) { const s = bld('posada_goa').scenes.find(s => s.rooms.some(r => r.n === 'Posada')); if (!s) return; const n = sumarNpc('conde', 'g_noble3', 'Conde de Brisa', toca ? s.id : 'none', [s.X(6.5) / T, s.Y(3.75) / T]); n.greet = () => '¿Juega, joven? Tiene cara de suerte. O de no tenerla.'; n.casaEscena = s.id; return; }
  const dentro = toca ? c.casaEscena : 'none'; if (c.scene !== dentro && !G.talking) c.scene = dentro; }

// ---------- la posada El Farol Azul: cama para la noche ----------
const camaPagada = () => F.goaCama === diaDe() || (hourNow() < 7 && F.goaCama === diaDe() - 1); // la noche pagada sigue valiendo pasada la medianoche
TEMAS_HISTORIA.posadero = [{ id: 'cama', need: () => S.isla === 'goa' && !camaPagada(), ask: 'Quiero una cama para esta noche. (25 ฿)', a: () => pagar(25) ? (F.goaCama = diaDe(), ['(Te da una llave con una borla azul.) La del fondo, la que da al patio. El desayuno no está incluido, pero el olor sí.']) : ['Veinticinco berries la noche. Aquí no se fía, que esto es una posada, no una iglesia.'] }];
function camaGoa() { if (S.isla !== 'goa' || OBJS.some(o => o.id === 'g_cama')) return; const [sc, [x, y]] = place('posada_goa', [1.1, 2.55]);
  OBJS.push({ id: 'g_cama', scene: sc, x, y, label: 'Dormir', si: camaPagada, act: () => pasarNoche('Te tumbas en la cama del Farol Azul. Por la ventana entra el ruido del puerto, cada vez más lejos.', 'Te despiertas con las campanas de la Ciudad Alta y olor a pan. Un día nuevo en Goa.') }); }
