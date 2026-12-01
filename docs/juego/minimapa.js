// Minimapa: la isla desde arriba, arriba a la derecha. Tú (flecha), tu compañero y tres marcas:
//   ! dorado: la misión principal (lo mismo que busca la brújula) · ! blanco: alguien tiene algo nuevo que contar · ?: un sitio que aún no has mirado.
// M lo esconde o lo muestra; un clic lo agranda con la leyenda.
const MINI = { on: true, grande: false, base: null, isla: null, t: 0 };
function miniBase() { if (MINI.base && MINI.isla === S.isla) return MINI.base;
  const k = 200 / WORLD.w, W = Math.round(WORLD.w * k), H = Math.round(WORLD.h * k), [c, g] = mkCanvas(W * 2, H * 2); g.scale(2, 2);
  g.fillStyle = '#25506a'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(WORLD.ground, 0, 0, W, H);
  for (const s of WORLD.doors) { const [x, y, w, h] = s.foot; g.fillStyle = 'rgba(40,28,24,.85)'; g.fillRect(x * k, y * k - 2, w * k, h * k + 2); g.fillStyle = 'rgba(255,240,220,.18)'; g.fillRect(x * k, y * k - 2, w * k, 1); }
  MINI.isla = S.isla; return MINI.base = { c, k, W, H }; }
// dónde está una escena en el mapa: la calle tal cual; un interior, en la puerta de su edificio
function enMapa(o) { if (!o) return null; if (!o.scene || o.scene === 'town') return [o.x, o.y]; const b = WORLD.doors.find(s => s.id === o.scene.split(':')[0]); return b ? b.door : null; }
function marcasMini() { const out = [], o = typeof objetivo === 'function' && objetivo(), m = enMapa(o); if (m) out.push(['mision', ...m]);
  for (const n of PEOPLE) if (n.name && n.topics && n.scene !== 'none' && n.id !== F.stCompa && n.topics.some(t => (t.learn || t.marca) && !t.tienda && (!t.need || t.need()) && !asked(n.id, t.id))) { const p = enMapa(n); if (p && !(m && Math.hypot(p[0] - m[0], p[1] - m[1]) < 20)) out.push(['algo', ...p]); }
  if (F.goaCita === 'llego') { const c = P(F.stCompa); if (c && c.scene === 'town') out.push(['algo', c.x, c.y]); } // tu compañero te espera con noticias
  for (const ob of OBJS) if (ob.scene === 'town' && ob.label && !F['visto ' + ob.label] && (!ob.si || ob.si())) out.push(['interes', ob.x, ob.y]);
  return out; }
function dibujarMinimapa(now) { const cv2 = document.getElementById('minimapa'); if (!cv2) return; const fuera = G.scene !== 'town' || !MINI.on || cv.hidden || G.paused && !MINI.grande;
  cv2.parentElement.hidden = fuera; if (fuera || now - MINI.t < 90) return; MINI.t = now;
  const B = miniBase(); if (cv2.width !== B.c.width) { cv2.width = B.c.width; cv2.height = B.c.height; } const g = cv2.getContext('2d'), k = B.k * 2; g.drawImage(B.c, 0, 0);
  if (G.cam) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.strokeRect(G.cam[0] * k, G.cam[1] * k, G.VW * k, G.VH * k); }
  const pin = (x, y, r, fondo, txt, tinta) => { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x, y + 1.5, r + 1.5, 0, 7); g.fill(); g.fillStyle = fondo; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = tinta; g.font = `900 ${r * 1.5}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + .5); };
  const lado = (x, y) => [Math.max(10, Math.min(cv2.width - 10, x * k)), Math.max(10, Math.min(cv2.height - 10, y * k))];
  const M = marcasMini(); for (const [t, x, y] of M.filter(q => q[0] !== 'mision')) { const [px, py] = lado(x, y); t === 'algo' ? pin(px, py, 7, '#fffaf0', '!', '#2a3a6a') : pin(px, py, 7, '#6fa8dc', '?', '#fff'); }
  const ms = M.find(q => q[0] === 'mision'); if (ms) { const [px, py] = lado(ms[1], ms[2]), pul = (now / 900) % 1; g.strokeStyle = `rgba(242,193,78,${1 - pul})`; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 9 + pul * 10, 0, 7); g.stroke(); pin(px, py, 9, '#f2c14e', '!', '#2a1206'); }
  const c = F.stCompa && P(F.stCompa); if (c && c.scene === 'town') { g.fillStyle = '#5ad0c0'; g.strokeStyle = '#10302c'; g.lineWidth = 1.5; g.beginPath(); g.arc(c.x * k, c.y * k, 4, 0, 7); g.fill(); g.stroke(); }
  const a = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[G.dir] || 0; g.save(); g.translate(G.x * k, G.y * k); g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = '#1a1210'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, -6); g.lineTo(-3, 0); g.lineTo(-6, 6); g.closePath(); g.stroke(); g.fill(); g.restore(); }
function montarMinimapa() { if (document.getElementById('minimapa')) return; const d = document.createElement('div'); d.className = 'mini glass'; d.hidden = true;
  d.innerHTML = `<canvas id="minimapa" aria-label="Mapa de la isla"></canvas><div class="ley" aria-hidden="true"><span><i class="m">!</i>Misión</span><span><i class="a">!</i>Algo que contar</span><span><i class="q">?</i>Sin mirar</span><span><i class="c"></i>Compañero</span></div>`;
  d.title = 'Mapa (M) · clic para agrandar'; d.onclick = () => { MINI.grande = !MINI.grande; d.classList.toggle('grande', MINI.grande); }; document.getElementById('hud').appendChild(d); }
