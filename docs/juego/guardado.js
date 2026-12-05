// Guardado de partida: en este navegador (localStorage). Se guarda solo al cambiar de lugar y en momentos clave,
// y a mano desde la pausa. No se guarda durante el ataque a la plaza ni durante la fiesta del marqués (los invitados no se guardan):
// si sales ahí, vuelves al último guardado de antes.
// Ranuras: una automática y tres a mano. «Continuar» carga la más reciente. Cada partida lleva su versión de formato y,
// al leerla, se convierte paso a paso a la actual (MIGRAR). La partida también se puede bajar como archivo y volver a subir.
const VERSION_GUARDADO = 2, RANURAS = ['auto', '1', '2', '3'], CLAVE_VIEJA = 'onepeak-partida-v1', claveDe = r => 'onepeak-ranura-' + r;
const sePuedeGuardar = () => !cv.hidden && !(F.campana && !F.invitacion) && !G.lapse && !(F.zarpado && S.isla === 'kale') && !F.noGuardar && !PRUEBA && !['dentro', 'huida', 'fuera'].includes(F.goaFiesta); // en una escena de prueba no se toca la partida
const metaDe = d => { const m = d.G.minutes, h = Math.floor(m % 1440 / 60); return { nombre: d.player.name, isla: d.S.isla || 'kale', dia: Math.floor(m / 1440) + 1, hora: `${h}:${String(Math.floor(m % 60)).padStart(2, '0')}`, compa: d.F.stCompa || null }; };
const MIGRAR = { 1: d => ({ ...d, v: 2, meta: metaDe(d) }) }; // v1 → v2: se le agrega el resumen para la lista de ranuras
// lo que entra de afuera (un archivo, o un guardado viejo) se revisa antes de usarlo
const valido = d => !!d && typeof d === 'object' && Number.isInteger(d.v) && d.v >= 1 && d.v <= VERSION_GUARDADO && !!d.S && typeof d.S === 'object' && !!d.F && typeof d.F === 'object'
  && !!d.G && typeof d.G.scene === 'string' && Number.isFinite(d.G.minutes) && !!d.player && typeof d.player.name === 'string' && d.player.name.length <= 40 && !/[<>]/.test(d.player.name) && Number.isFinite(d.t);
function migrar(d) { if (!valido(d)) return null; while (d.v < VERSION_GUARDADO) d = MIGRAR[d.v](d); return d; }
function leerRanura(r) { try { let t = localStorage.getItem(claveDe(r)); if (!t && r === 'auto') t = localStorage.getItem(CLAVE_VIEJA); return t ? migrar(JSON.parse(t)) : null; } catch (e) { return null; } }
const leerGuardado = () => RANURAS.map(leerRanura).filter(Boolean).sort((a, b) => b.t - a.t)[0] || null; // la más reciente
function fotoPartida() { const flags = {}; for (const [k, v] of Object.entries(F)) if (['string', 'number', 'boolean'].includes(typeof v)) flags[k] = v;
  if (F.plazaFight) flags.plazaFight = { won: !!F.plazaFight.won, protected: !!F.plazaFight.protected, down: !!F.plazaFight.down };
  const d = { v: VERSION_GUARDADO, t: Date.now(), player: { name: player.name, last: player.last, look: player.look }, S: JSON.parse(JSON.stringify(S)), DIARY, F: flags,
    G: { scene: G.scene, x: Math.round(G.x), y: Math.round(G.y), dir: G.dir, minutes: G.minutes } }; d.meta = metaDe(d); return d; }
function guardar(manual, ranura = 'auto') {
  if (!sePuedeGuardar()) return false; const d = fotoPartida();
  try { localStorage.setItem(claveDe(ranura), JSON.stringify(d)); if (ranura === 'auto') localStorage.removeItem(CLAVE_VIEJA); } catch (e) { if (manual) note('No se pudo guardar: este navegador no deja guardar datos.'); return false; }
  avisoGuardado(ranura === 'auto' ? 'Partida guardada' : `Guardada en la ranura ${ranura}`); return true;
}
let ultimoAuto = 0;
function guardarAuto() { const now = performance.now(); if (now - ultimoAuto < 4000) return; if (guardar()) ultimoAuto = now; }
function avisoGuardado(txt = 'Partida guardada') { const el = document.createElement('div'); el.className = 'guardado'; el.textContent = txt; document.getElementById('overlays').appendChild(el); setTimeout(() => el.classList.add('out'), 1400); setTimeout(() => el.remove(), 2000); }
// ---------- la lista de ranuras: para guardar (desde la pausa) o para cargar (desde el menú) ----------
const escHTML = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function filaRanura(r, d) { const m = d && d.meta, isla = m && ((ISLAS[m.isla] && ISLAS[m.isla].n) || m.isla);
  return `<button class="ranura" type="button" data-r="${r}"${d || r !== 'auto' ? '' : ' disabled'}><b>${r === 'auto' ? 'Automática' : 'Ranura ' + r}</b>${m ? `<span>${escHTML(m.nombre)} · ${escHTML(isla)} · día ${m.dia}, ${m.hora}${m.compa ? ' · con ' + escHTML(m.compa[0].toUpperCase() + m.compa.slice(1)) : ''}</span><small>${new Date(d.t).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</small>` : '<span class="vacia">Vacía</span>'}</button>`; }
function bajarArchivo(d) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })); a.download = `one-peak-dia${d.meta.dia}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
// desde la pausa: elegir en qué ranura guardar, o bajar la partida como archivo
function ranurasGuardar(volver) { const ov = document.getElementById('overlays'), el = document.createElement('div'); el.className = 'pausa glass'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Guardar partida');
  el.innerHTML = `<div class="kick">Guardar en…</div><div class="ranuras">${['1', '2', '3'].map(r => filaRanura(r, leerRanura(r))).join('')}</div><div class="pb"><button class="btn ghost" type="button" data-a="bajar">Bajar como archivo</button><button class="btn ghost" type="button" data-a="v">Volver</button></div><small>Lo que haya en la ranura se reemplaza. El archivo sirve para llevar la partida a otro navegador.</small>`;
  ov.appendChild(el); const cierra = () => { el.remove(); volver && volver(); };
  el.querySelectorAll('.ranura').forEach(b => b.onclick = () => { if (guardar(true, b.dataset.r)) { el.remove(); closePause(); } });
  el.querySelector('[data-a="bajar"]').onclick = () => bajarArchivo(fotoPartida()); el.querySelector('[data-a="v"]').onclick = cierra; el.querySelector('.ranura').focus(); }
// desde el menú: cargar una ranura o subir un archivo
function ranurasCargar() { show(`<div class="col"><div class="kick">Cargar partida</div><div class="glass ranuras" style="padding:12px">${RANURAS.map(r => filaRanura(r, leerRanura(r))).join('')}</div>
    <p class="aviso-carga" role="status"></p><div class="row"><label class="btn ghost" tabindex="0">Subir un archivo<input type="file" accept=".json,application/json" hidden></label><button class="btn ghost" type="button" id="back">Volver</button></div></div>`);
  root.querySelectorAll('.ranura:not(:disabled)').forEach(b => b.onclick = () => { const d = leerRanura(b.dataset.r); if (d) continuar(d); });
  const file = root.querySelector('input[type=file]'), msg = root.querySelector('.aviso-carga'); const lab = file.parentElement; lab.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } };
  file.onchange = () => { const f = file.files[0]; if (!f) return; if (f.size > 5e6) { msg.textContent = 'Ese archivo es demasiado grande para ser una partida.'; return; }
    f.text().then(t => { let d = null; try { d = migrar(JSON.parse(t)); } catch (e) {} if (d) continuar(d); else msg.textContent = 'Ese archivo no es una partida de One Peak.'; }); };
  document.getElementById('back').onclick = menu; }
// continuar: se rehace el mundo como al empezar y encima se pone lo guardado
function continuar(d = leerGuardado()) {
  if (!d) return menu();
  // se arranca en Kalé y restaurar() viaja a la isla guardada
  reset(); Object.assign(S, d.S, { isla: 'kale' }); Object.assign(player, d.player); for (const k in DIARY) DIARY[k] = d.DIARY[k] || [];
  aplicarAspecto(player.look); startGame(d);
}
function restaurar(d) {
  Object.assign(F, d.F); G.minutes = d.G.minutes;
  if (tiene('brujula')) document.getElementById('compBtn').hidden = false;
  if (F.caja) { const o = OBJS.find(o => o.label === 'Cavar'); if (o) o.label = 'Mirar'; }
  if (F.invitacion) restaurarNoche(); else { rutinas(true); if (F.mesaCorso && !F.campana) moveNpc(P('corso'), 'casa', [5.6, 8], 'down'); }
  const isla = d.S.isla || 'kale';
  if (isla === 'kale') return enter(d.G.scene, [d.G.x, d.G.y], d.G.dir);
  G.paused = true; irAIsla(isla).then(() => { const I = ISLA(); I.restaurar && I.restaurar(d); enter(d.G.scene, [d.G.x, d.G.y], d.G.dir); G.paused = false; });
}
// de noche: la plaza ya pasó; vuelven el forastero y la teniente a sus sitios y todos a sus frases de despedida
function restaurarNoche() {
  F.campana = F.plaza = F.refuerzos = true; P('dorne').scene = 'none';
  npcAdd('forastero', 'forastero', 'Forastero', 'town', [9.6, 21.9], 'left'); npcAdd('teniente', 'teniente', 'Teniente Breda Nisi', 'town', [44.5, 14.6], 'down', { arma: 'estoque' });
  atardecerEstado();
}
