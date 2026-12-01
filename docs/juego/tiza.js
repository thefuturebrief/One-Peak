// Tiza: escenas dibujadas a mano alzada sobre una pizarra (rediseño, ver docs/tiza.md).
// Reglas: un foco por escena; horizonte fijo; lo de delante tapa lo de detrás (cada forma cerrada borra la pizarra antes de dibujarse);
// todo apoya en algo; figuras con volumen; tres rellenos (rayado, polvo, rayado denso); color con significado (amarillo luz, rojo peligro, azul Marina).
// pizarra(escenas, fin) las pasa una por una.
const TZ_COL = { b: '245,240,228', a: '242,211,107', r: '232,130,110', z: '142,198,232' }, TZW = 640, TZH = 360;
const TZ_FONDO = (() => { const [c, g] = mkCanvas(TZW, TZH); g.fillStyle = '#1b211e'; g.fillRect(0, 0, TZW, TZH);
  for (let k = 0; k < 30; k++) { const x = hash(k, 1, 13) * TZW, y = hash(k, 2, 13) * TZH, r = 40 + hash(k, 3, 13) * 130, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(230,240,230,.035)'); gr.addColorStop(1, 'rgba(230,240,230,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(230,240,230,.018)'; g.lineWidth = 28; g.lineCap = 'round'; for (let k = 0; k < 8; k++) { const y = 30 + hash(k, 5, 13) * 300, x = hash(k, 4, 13) * 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140 + hash(k, 6, 13) * 200, y + (hash(k, 7, 13) - .5) * 30); g.stroke(); }
  for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(255,255,255,${hash(k, 8, 13) * .05})`; g.fillRect(hash(k, 9, 13) * TZW, hash(k, 10, 13) * TZH, 1, 1); } return c; })();
// ---------- geometría ----------
const tzCirc = (cx, cy, rx, ry = rx, n = 28, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const tzOla = (x0, y, x1, amp = 3, paso = 16, fase = 0) => { const p = []; for (let x = x0; x <= x1; x += 4) p.push([x, y + Math.sin((x + fase) / paso * Math.PI) * amp]); return p; };
const tzS = (p, o = {}) => ({ p, ...o }); // trazo: w grosor, c color, borra (tapa lo de atrás), h rayado (ángulo), denso, polvo, cerrar, ola
const tzC = (p, o = {}) => tzS(p, { cerrar: true, borra: true, ...o }); // forma cerrada que tapa lo de detrás
const tzCurva = (a, b, c, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
const tzRect = (x0, y0, x1, y1, o = {}) => tzC([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], o);
// ---------- piezas ----------
// figura con volumen; pose de cada brazo: quieto | saluda | señala | corre; señas: capucha, capa, oscuro, moño, gorra (color), pañuelo (color)
function tzFigura(x, y, h, o = {}) { const r = h * .13, hy = y - h + r, sh = y - h + r * 2.25, cin = y - h * .46, d = o.dir || 1, out = [];
  const ancho = h * .16, falda = o.capa ? h * .24 : o.falda ? h * .22 : h * .15, bajo = o.capa ? y - h * .06 : o.falda ? y - h * .2 : cin;
  if (!o.capa && !o.sentado) { const ab = o.pose === 'corre' ? h * .14 : h * .05; out.push(tzS([[x - h * .05, cin], [x - ab - h * .02, y]], { w: Math.max(2.4, h * .065) }), tzS([[x + h * .05, cin], [x + ab * (o.pose === 'corre' ? 1.2 : 1) + h * .02, y - (o.pose === 'corre' ? h * .05 : 0)]], { w: Math.max(2.4, h * .065) })); }
  out.push(tzC([[x - ancho, sh], [x + ancho, sh], [x + falda, bajo], [x - falda, bajo]], { w: 2, h: o.oscuro ? .9 : 1.1, denso: !!o.oscuro }));
  const brazo = (lado, pose) => { const bx = x + lado * ancho * .9, w = Math.max(2.2, h * .055); if (pose === 'saluda') return tzS([[bx, sh + 2], [bx + lado * h * .12, sh - h * .1], [bx + lado * h * .14, sh - h * .24]], { w });
    if (pose === 'señala') return tzS([[bx, sh + 2], [bx + lado * h * .3, sh - h * .04]], { w }); if (pose === 'corre') return tzS([[bx, sh + 2], [bx + lado * h * .14, sh + h * .14], [bx + lado * h * .2, sh + h * .06]], { w });
    return tzS([[bx, sh + 2], [bx + lado * h * .04, sh + h * .3]], { w }); };
  out.push(brazo(-1, o.izq || 'quieto'), brazo(1, o.der || 'quieto'));
  out.push(tzC(tzCirc(x, hy, r, r * 1.05, 16), { w: 2, polvo: true }));
  if (o.capucha) out.push(tzC([[x - r * 1.5, sh + 6], ...tzCirc(x, hy, r * 1.45, r * 1.55, 16, Math.PI * .95, Math.PI * 2.05), [x + r * 1.5, sh + 6], [x + r * .7, hy + r * .9], ...tzCirc(x, hy + r * .2, r * .8, r * .8, 8, 0, Math.PI).reverse().slice(1, -1), [x - r * .7, hy + r * .9]], { w: 2, h: .8, denso: true }));
  if (o.moño) out.push(tzC(tzCirc(x - d * r * .6, hy - r * .9, r * .45, r * .4, 10), { w: 1.5, polvo: true }));
  if (o.gorra) out.push(tzC([[x - r * 1.2, hy - r * .4], [x + r * 1.2, hy - r * .4], [x + r * .9, hy - r * 1.3], [x - r * .9, hy - r * 1.3]], { w: 1.5, c: o.gorra, polvo: true }));
  if (o.pañuelo) out.push(tzS([[x - r, hy - r * .5], [x + r, hy - r * .5], [x - d * r * 1.6, hy - r * .1]], { w: 1.5, c: o.pañuelo }));
  return out; }
// barco de perfil con casco que tapa, velas hinchadas, jarcia y bandera; o.popa: una figura al timón
function tzBarco(x, y, L, o = {}) { const Hh = L * .13, out = [], dark = !!o.oscuro;
  const casco = [[x, y - Hh * .95], [x + L * .9, y - Hh * .8], [x + L, y - Hh * 1.25], [x + L * .9, y + Hh * .25], [x + L * .12, y + Hh * .32], [x + L * .02, y - Hh * .2]];
  const palos = o.palos || [.36, .66], alto = L * (o.alto || .78);
  for (const f of palos) { const mx = x + L * f; out.push(tzS([[mx, y - Hh * .9], [mx, y - Hh - alto]], { w: 2.4 })); }
  out.push(tzS([[x + L * palos[0], y - Hh - alto], [x + L * 1.12, y - Hh * 1.4]], { w: 1 }), tzS([[x + L * palos[palos.length - 1], y - Hh - alto], [x + L * .02, y - Hh * 1.1]], { w: 1 }));
  palos.forEach((f, k) => { const mx = x + L * f, top = y - Hh - alto, n = o.velas || 2;
    for (let v = 0; v < n; v++) { const a = top + alto * (.08 + v * .44), b = a + alto * (n === 1 ? .7 : .38), an = L * (.17 - v * .015), bulge = L * .05;
      const pts = [[mx - an, a], [mx + an, a], ...tzCurva([mx + an, a], [mx + an + bulge, (a + b) / 2], [mx + an * 1.05, b], 8).slice(1), [mx - an * 1.05, b], ...tzCurva([mx - an * 1.05, b], [mx - an + bulge * .6, (a + b) / 2], [mx - an, a], 8).slice(1)];
      out.push(tzS([[mx - an - 4, a], [mx + an + 4, a]], { w: 2 }), tzC(pts, { w: 1.6, h: dark ? .5 : null, denso: dark, polvo: !dark })); }
    out.push(tzC([[mx, top - 2], [mx + L * .08, top + 3 + Math.sin(k) * 2], [mx + L * .07, top + 8], [mx, top + 11]], { w: 1.4, c: o.bandera || 'b', polvo: true })); });
  if (o.popa) out.push(...tzFigura(x + L * .1, y - Hh * .95, L * .2, o.popa));
  out.push(tzC(casco, { w: 2.4, h: .45, denso: dark }));
  if (!dark) for (let i = 0; i < (L > 120 ? 6 : 3); i++) { const px = x + L * (.2 + i * (L > 120 ? .12 : .22)); out.push(tzC([[px, y - Hh * .55], [px + L * .03, y - Hh * .55], [px + L * .03, y - Hh * .2], [px, y - Hh * .2]], { w: 1, polvo: true })); }
  out.push(tzS([[x + L, y - Hh * 1.25], [x + L * 1.16, y - Hh * 1.7]], { w: 1.6 }));
  return out; }
// isla: contorno de colinas; devuelve el trazo y la altura del suelo para apoyar cosas encima
function tzIsla(x0, x1, base, picos, o = {}) { const f = x => base - picos.reduce((m, [cx, h, w]) => m + h * Math.exp(-(((x - cx) / w) ** 2)), 0); const p = []; for (let x = x0; x <= x1; x += 6) p.push([x, Math.min(base, f(x) + (x - x0 < 30 ? (30 - (x - x0)) * .4 : 0) + (x1 - x < 30 ? (30 - (x1 - x)) * .4 : 0))]);
  return { trazo: tzC([...p, [x1, base + 4], [x0, base + 4]], { w: 2.2, h: o.h ?? -.5 }), y: f }; }
const tzCasa = (x, y, w, h, o = {}) => [tzC([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], { w: 1.8 }), tzC([[x - w / 2 - 4, y - h], [x, y - h - h * .75], [x + w / 2 + 4, y - h]], { w: 1.8, h: o.paja ? -.6 : .6 }),
  ...(o.luz ? [tzC([[x - w * .3, y - h * .7], [x - w * .08, y - h * .7], [x - w * .08, y - h * .4], [x - w * .3, y - h * .4]], { w: 1, c: 'a', polvo: true })] : []), tzC([[x + w * .08, y], [x + w * .08, y - h * .55], [x + w * .3, y - h * .55], [x + w * .3, y]], { w: 1 })];
const tzFaro = (x, y, h, haz) => [tzC([[x - 9, y], [x - 6, y - h], [x + 6, y - h], [x + 9, y]], { w: 2 }), tzS([[x - 8, y - h * .35], [x + 8, y - h * .35]], { w: 1.2, c: 'r' }), tzS([[x - 7, y - h * .68], [x + 7, y - h * .68]], { w: 1.2, c: 'r' }),
  tzC([[x - 7, y - h], [x - 7, y - h - 10], [x + 7, y - h - 10], [x + 7, y - h]], { w: 1.2, c: 'a', polvo: true }), tzC([[x - 9, y - h - 10], [x, y - h - 19], [x + 9, y - h - 10]], { w: 2 }),
  ...(haz ? [tzC([[x + 7, y - h - 5], [x + haz, y - h - 30], [x + haz, y - h + 16]], { w: 1, c: 'a', polvo: true, borra: false })] : [])];
const tzPajaro = (x, y, k = 1) => tzS([[x - 8 * k, y - 3 * k], [x - 3 * k, y], [x, y - 2 * k], [x + 3 * k, y], [x + 8 * k, y - 3 * k]], { w: 1.2 });
const tzLuna = (x, y, r) => [tzC(tzCirc(x, y, r, r, 30), { w: 2, polvo: true }), tzS(tzCirc(x + r * .3, y - r * .15, r * .18, r * .18, 10), { w: 1 }), tzS(tzCirc(x - r * .35, y + r * .3, r * .1, r * .1, 8), { w: 1 })];
const tzEstrellas = (n, s = 0) => Array.from({ length: n }, (_, i) => { const x = 30 + hash(i, 4 + s) * 580, y = 20 + hash(i, 5 + s) * 120, r = 2 + hash(i, 6 + s) * 2; return tzS([[x - r, y], [x + r, y], [x, y], [x, y - r], [x, y + r]], { w: 1 }); });
const tzMar = (y0, n, x0 = 0, x1 = TZW, amp = 3) => Array.from({ length: n }, (_, k) => tzS(tzOla(x0 + (k % 2) * 18, y0 + k * (12 + k * 2), x1 - (k % 2) * 24, amp - k * .3 * amp / 3, 14 + k * 3, k * 30), { w: k ? 1.1 : 1.8, ola: true }));
const tzSol = (x, y, r, rayos = true) => [tzC(tzCirc(x, y, r, r, 26, Math.PI, Math.PI * 2), { w: 2, c: 'a', polvo: true }), ...(rayos ? Array.from({ length: 7 }, (_, i) => { const a = Math.PI + (i + .5) / 7 * Math.PI; return tzS([[x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6)], [x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)]], { w: 1.4, c: 'a' }); }) : [])];
const tzMuelle = (x0, x1, y, postes) => [tzC([[x0, y], [x1, y], [x1, y + 10], [x0, y + 10]], { w: 2, h: 0 }), ...postes.map(x => tzS([[x, y + 10], [x, TZH - 8]], { w: 2.4 }))];
const tzHumo = (x, y, alto, k = 1) => tzS(Array.from({ length: 18 }, (_, i) => [x + Math.sin(i * .7) * (3 + i * .6) * k, y - i * alto / 17]), { w: 1.4, polvo: true });
const tzRosa = (x, y, r, ang) => [tzC(tzCirc(x, y, r, r, 24), { w: 1.4 }), tzS([[x, y - r - 5], [x, y + r + 5]], { w: 1 }), tzS([[x - r - 5, y], [x + r + 5, y]], { w: 1 }), tzS([[x - Math.cos(ang) * r * .8, y - Math.sin(ang) * r * .8], [x + Math.cos(ang) * r * .8, y + Math.sin(ang) * r * .8]], { w: 2, c: 'r' })];
// ---------- escenas (guion en docs/tiza.md) ----------
const ESC = {
  kale: () => { const I = tzIsla(130, 520, 238, [[250, 64, 70], [360, 44, 60], [460, 58, 46]]), on = x => I.y(x) + 2; return [
    tzS([[24, 238], [616, 238]], { w: 1 }), ...[[90, 70], [126, 82], [540, 62]].map(([x, y]) => tzPajaro(x, y)),
    tzC(tzCirc(78, 66, 22, 22, 24), { w: 1.4 }), tzS([[78, 38], [78, 94]], { w: 1 }), tzS([[50, 66], [106, 66]], { w: 1 }), tzS([[66, 80], [90, 52]], { w: 2, c: 'r' }),
    I.trazo, ...[176, 196].flatMap(x => [tzS([[x, on(x)], [x, on(x) - 12]], { w: 2 }), tzC(tzCirc(x, on(x) - 18, 9, 8, 14), { w: 1.6, h: .9 })]),
    ...tzCasa(236, on(236), 26, 18, { paja: true, luz: true }), ...tzCasa(272, on(272), 24, 16), ...tzCasa(306, on(306), 22, 15, { luz: true }),
    tzS([[352, on(352)], [352, on(352) - 16]], { w: 2 }), tzS(tzCirc(352, on(352) - 7, 6, 4, 10, 0, Math.PI), { w: 2 }), tzS([[347, on(352) - 13], [357, on(352) - 13]], { w: 1.5 }),
    ...tzFaro(476, on(476), 46, 590), ...tzMar(246, 4), ...tzBarco(64, 272, 46, { palos: [.5], velas: 1 })]; },
  casa: () => { const L = tzIsla(-30, 670, 250, [[110, 70, 150], [560, 46, 150]], { h: -.35 }); return [
    tzPajaro(470, 70), tzPajaro(500, 84, .8), L.trazo,
    tzC([[232, 196], [232, 152], [252, 152], [252, 210]], { w: 2 }), tzHumo(242, 146, 90, 1.2), // chimenea con humo en espiral
    ...tzCasa(320, 290, 220, 104, { paja: true, luz: true }),
    tzS([[0, 290], [640, 290]], { w: 2 }), ...tzFigura(364, 290, 46, { moño: true, falda: true }),
    ...[60, 96, 132, 168, 472, 508, 544, 580].map(x => tzC([[x - 4, 316], [x - 4, 288 + 12], [x, 294], [x + 4, 300], [x + 4, 316]], { w: 1.6 })), tzS([[44, 302], [184, 302]], { w: 1.6 }), tzS([[456, 302], [596, 302]], { w: 1.6 }),
    ...[110, 136, 520].map(x => tzS(tzCirc(x, 334, 4, 4, 8), { w: 1, c: 'r' }))]; },
  corso: () => [
    ...tzSol(470, 228, 30), tzS([[0, 228], [640, 228]], { w: 1 }), ...tzMar(236, 4), tzPajaro(390, 120), tzPajaro(416, 132, .8),
    tzC([[150, 360], [490, 360], [372, 262], [268, 262]], { w: 2, h: 0 }), ...[282, 298, 314, 334, 360].map((y, i) => tzS([[262 - i * 18, y], [378 + i * 18, y]], { w: 1 })),
    ...tzFigura(296, 336, 86), ...tzFigura(352, 336, 56, { der: 'señala' })],
  padre: () => [
    tzRect(0, 300, 640, 360, { w: 2, h: 0 }), tzS([[0, 300], [640, 300]], { w: 2 }),
    tzRect(404, 74, 540, 196, { w: 2.4 }), tzS([[404, 150], [540, 150]], { w: 1, c: 'z' }), ...tzBarco(466, 152, 34, { palos: [.5], velas: 1 }), tzS([[472, 74], [472, 196]], { w: 1.6 }), tzS([[404, 135], [540, 135]], { w: 1.6 }),
    tzRect(578, 120, 640, 300, { w: 2.4 }), tzS(tzCirc(592, 214, 3, 3, 8), { w: 1.6 }),
    tzRect(130, 230, 350, 300, { w: 2.4, h: .5 }), tzS([[140, 254], [340, 254]], { w: 1.4 }), tzS([[140, 278], [340, 278]], { w: 1.4 }), ...[200, 280].map(x => tzS(tzCirc(x, 266, 3, 3, 8), { w: 1.4 })),
    tzRect(186, 112, 294, 228, { w: 3.4 }), tzRect(200, 126, 280, 214, { w: 1.2, h: .8, denso: true }),
    ...Array.from({ length: 7 }, (_, k) => tzC(tzCirc(366 + k * 32, 334 - k * 5 + (k % 2) * 8, 5, 3, 10), { w: 1.2 }))],
  negro: () => [
    ...tzLuna(110, 78, 30), ...tzEstrellas(12), tzS([[20, 232], [620, 232]], { w: 1 }),
    ...tzBarco(260, 236, 250, { oscuro: true, bandera: 'r', velas: 2, alto: .6 }),
    tzC(tzCirc(395, 128, 13, 11, 16), { w: 1.6, c: 'r' }), ...[-8, -3, 2, 7].map((dx, i) => tzS([[395 + dx, 137], [395 + dx + Math.sin(i) * 3, 152 + i % 2 * 4]], { w: 1.4, c: 'r' })),
    ...tzMar(244, 4), ...tzMuelle(0, 190, 290, [40, 100, 160]),
    tzS([[176, 290], [176, 256]], { w: 2 }), tzC([[169, 256], [183, 256], [183, 242], [169, 242]], { w: 1.4, c: 'a', polvo: true }), ...tzFigura(112, 290, 62)],
  zarpa_pirata: (o = {}) => { const K = tzIsla(-20, 250, 232, [[80, 44, 60], [180, 24, 40]], { h: -.4 }), on = x => K.y(x) + 2; return [
    ...tzLuna(560, 66, 20), ...tzEstrellas(8, 3), tzS([[0, 232], [640, 232]], { w: 1 }), K.trazo, ...tzFaro(196, on(196), 28, 84), ...tzCasa(96, on(96), 18, 12, { luz: true }),
    ...tzBarco(320, 250, 160, { palos: [.5], velas: 2, popa: { capucha: true, capa: true, oscuro: true } }), ...tzMar(256, 4),
    ...tzMuelle(0, 260, 296, [40, 120, 200]), ...tzFigura(130, 296, 64, { moño: true, falda: true }), ...tzFigura(176, 296, 44, o.promesa ? { der: 'señala' } : { der: 'saluda' })]; },
  noche: () => [
    ...tzEstrellas(16, 7), ...tzLuna(330, 104, 66), tzS([[0, 236], [640, 236]], { w: 1 }),
    ...Array.from({ length: 7 }, (_, k) => tzS([[330 - 22 + k * 2 - (k % 2) * 10, 246 + k * 13], [330 + 22 - k * 2 + (k % 2) * 6, 246 + k * 13]], { w: 1.4, c: 'a' })),
    ...tzBarco(120, 250, 96, { palos: [.5], velas: 2 }), ...tzMar(252, 5, 0, TZW, 5),
    ...(typeof tiene === 'function' && tiene('brujula') ? tzRosa(574, 306, 24, -.5) : [])],
  shells: () => { const L = tzIsla(250, 650, 248, [[430, 104, 120], [560, 60, 80]]), on = x => L.y(x) + 2; return [
    ...tzSol(560, on(560) - 6, 34), tzS([[20, 248], [620, 248]], { w: 1 }), L.trazo,
    tzC([[370, on(430) - 34], [370, on(370) + 4], [490, on(490) + 4], [490, on(430) - 34]], { w: 2, h: .5 }), ...Array.from({ length: 7 }, (_, i) => tzC([[374 + i * 17, on(430) - 34], [374 + i * 17, on(430) - 42], [384 + i * 17, on(430) - 42], [384 + i * 17, on(430) - 34]], { w: 1.2 })),
    tzS([[430, on(430) - 42], [430, on(430) - 74]], { w: 2 }), tzC([[430, on(430) - 74], [456, on(430) - 68], [430, on(430) - 62]], { w: 1.4, c: 'z', polvo: true }), tzS([[436, on(430) - 68], [442, on(430) - 71], [448, on(430) - 68]], { w: 1.2, c: 'z' }),
    ...tzCasa(312, on(312), 24, 17, { luz: true }), ...tzCasa(520, on(520), 22, 15), ...tzCasa(548, on(548), 20, 14, { luz: true }), ...tzMar(256, 4),
    tzC([[0, 296], [0, 360], [250, 360], [220, 322], [130, 304]], { w: 2, polvo: true }),
    tzC([[34, 306], [124, 306], [112, 320], [44, 320]], { w: 2, h: .5 }), tzS([[60, 306], [74, 290]], { w: 2 }), tzS([[98, 306], [90, 288]], { w: 2 }),
    ...tzFigura(166, 322, 78, { capa: true, capucha: true, oscuro: true }), ...tzFigura(214, 326, 60, { der: 'señala' })]; },
  huida: () => [
    tzS([[20, 226], [620, 226]], { w: 1 }), tzIsla(-30, 230, 226, [[60, 70, 90], [170, 30, 50]]).trazo,
    tzC([[0, 170], [100, 170], [100, 140], [0, 140]], { w: 1.6, h: .5 }), tzS([[60, 140], [60, 118]], { w: 1.6 }), tzC([[60, 118], [78, 122], [60, 126]], { w: 1.2, c: 'z', polvo: true }),
    ...tzBarco(330, 266, 230, { velas: 2 }), ...tzMar(240, 4), ...tzMuelle(0, 230, 300, [30, 90, 150, 210]),
    ...tzFigura(206, 300, 60, { gorra: 'z', der: 'señala' }), ...tzFigura(398, 236, 30, { der: 'saluda' }), ...tzFigura(424, 237, 34, { izq: 'saluda' }), tzPajaro(520, 80), tzPajaro(548, 96, .8)],
  botadura: () => [ // tu barco baja por la grada entre humo y antorchas; en el muelle, una figura de guantes blancos
    tzS([[0, 236], [640, 236]], { w: 1 }), ...[[520, 70], [560, 90]].map(([x, y]) => tzPajaro(x, y)), ...[90, 140, 190].map((x, k) => tzHumo(x, 200, 70 + k * 10, 1)),
    tzC([[0, 300], [0, 200], [60, 196], [120, 210], [200, 236], [250, 236]], { w: 2, h: -.5 }), tzS([[60, 248], [330, 300]], { w: 3 }), tzS([[40, 262], [310, 318]], { w: 3 }),
    ...tzBarco(250, 268, 190, { palos: [.42, .68], velas: 2 }), ...tzMar(256, 4, 0, TZW, 4), ...[[226, 242], [300, 226], [372, 214]].map(([x, y]) => tzS(tzCirc(x + 200, y + 70, 10, 4, 12), { w: 1.4 })),
    ...[40, 120].flatMap(x => [tzS([[x, 214], [x, 190]], { w: 2 }), tzC([[x - 4, 190], [x + 4, 190], [x + 2, 178], [x - 2, 178]], { w: 1.2, c: 'a', polvo: true })]),
    ...tzMuelle(470, 640, 300, [500, 560, 620]), ...tzFigura(560, 300, 58, { capa: true }), tzS([[548, 266], [544, 272]], { w: 2.4 }), tzS([[572, 266], [576, 272]], { w: 2.4 })],
  goa: () => [ // rumbo a Goa: desde la cubierta, de espaldas; al fondo, lejísimos, el humo de la Terminal Gris
    ...tzSol(420, 212, 40), tzS([[0, 212], [640, 212]], { w: 1 }), tzIsla(560, 680, 212, [[620, 12, 40]], { h: -.4 }).trazo, ...[588, 606, 624].map((x, k) => tzHumo(x, 204, 40 + k * 8, .6)), ...tzMar(222, 4),
    tzS([[70, 0], [70, 300]], { w: 4 }), tzS([[70, 30], [240, 290]], { w: 1.2 }), tzS([[70, 70], [190, 290]], { w: 1.2 }),
    ...tzFigura(276, 312, 78, { sentado: true }), ...tzFigura(346, 312, 70, { sentado: true }),
    tzRect(0, 290, 640, 360, { w: 2, h: 0 }), tzS([[0, 270], [640, 270]], { w: 3 }), ...Array.from({ length: 16 }, (_, k) => tzS([[20 + k * 40, 270], [20 + k * 40, 290]], { w: 2 })),
    tzS(tzCirc(520, 326, 26, 10, 20), { w: 1.6 }), tzS(tzCirc(520, 326, 16, 6, 16), { w: 1.2 }), tzPajaro(300, 110), tzPajaro(330, 98, .8)],
};
// ---------- dibujo: lo de delante borra lo de detrás, después el relleno y la línea de tiza ----------
const largo = p => p.reduce((L, q, i) => i ? L + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
function tzRelleno(g, st, col, k, seed) { const xs = st.p.map(q => q[0]), ys = st.p.map(q => q[1]), x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys) - 6, y1 = Math.max(...ys) + 6;
  if (st.polvo) { g.fillStyle = `rgba(${col},.13)`; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let i = 0; i < Math.min(900, (x1 - x0) * (y1 - y0) / 30); i++) { g.fillStyle = `rgba(${col},.2)`; g.fillRect(x0 + hash(i, k, seed) * (x1 - x0), y0 + hash(k, i, seed) * (y1 - y0), 2, 1); } }
  if (st.h != null) { const a = st.h, step = st.denso ? 3 : 6, dx = Math.cos(a), dy = Math.sin(a), R0 = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; g.strokeStyle = `rgba(${col},${st.denso ? .5 : .32})`; g.lineWidth = 1;
    for (let o = -R0; o < R0; o += step) { const j = (hash(o | 0, k, seed) - .5) * 1.4; g.beginPath(); g.moveTo(cx - dx * R0 - dy * (o + j), cy - dy * R0 + dx * (o + j)); g.lineTo(cx + dx * R0 - dy * (o - j), cy + dy * R0 + dx * (o - j)); g.stroke(); } } }
function chalkDraw(g, trazos, prog, seed, t = 0) { const Ls = trazos.map(s => largo(s.p)), total = Ls.reduce((a, b) => a + b, 0) || 1; let hecho = prog * total; g.lineCap = 'round'; g.lineJoin = 'round';
  trazos.forEach((st, k) => { const L = Ls[k]; if (hecho <= 0) return; const f = Math.min(1, hecho / (L || 1)); hecho -= L; const col = TZ_COL[st.c || 'b'], w = st.w || 2;
    const camino = () => { g.beginPath(); st.p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    if (st.cerrar && st.borra !== false) { g.save(); camino(); g.clip(); g.globalAlpha = Math.min(1, f * 3); g.drawImage(TZ_FONDO, 0, 0); g.globalAlpha = 1; if (f >= 1) tzRelleno(g, st, col, k, seed); g.restore(); }
    else if (st.cerrar && f >= 1) { g.save(); camino(); g.clip(); tzRelleno(g, st, col, k, seed); g.restore(); }
    let acc = 0; const lim = f * L, pts = [st.p[0]]; for (let i = 1; i < st.p.length; i++) { const a = st.p[i - 1], b = st.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l <= lim) { pts.push(b); acc += l; } else { const u = (lim - acc) / (l || 1); pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); break; } }
    const mov = st.ola && prog >= 1 ? Math.sin(t * 1.5 + k) * 2 : 0;
    for (let pass = 0; pass < 2; pass++) { g.strokeStyle = `rgba(${col},${pass ? .32 : .9})`; g.lineWidth = pass ? w * .45 : w * 1.15; g.beginPath(); pts.forEach(([x, y], i) => { const j = (hash(i, pass + k * 3, seed) - .5) * (pass ? 1.5 : .8); i ? g.lineTo(x + j + mov, y - j) : g.moveTo(x + j + mov, y - j); }); if (st.cerrar && f >= 1) g.closePath(); g.stroke(); }
    if (f < 1) { const [x, y] = pts[pts.length - 1]; g.fillStyle = `rgba(${col},.5)`; for (let i = 0; i < 3; i++) g.fillRect(Math.round(x + (hash(i, k, seed + 9) - .5) * 6), Math.round(y + (hash(k, i, seed + 9) - .5) * 6), 1, 1); } });
}
// pasa escenas [{d, t}] con su texto; fin() al terminar. opts.cierre: html que se muestra al final en vez de seguir
function pizarra(escenas, fin, opts = {}) {
  keyHandler = null; const ov = document.createElement('div'); ov.className = 'tiza'; ov.innerHTML = `<canvas width="640" height="360" aria-hidden="true"></canvas><p aria-live="polite"></p>${opts.saltar === false ? '' : '<button type="button" class="skip">Saltar</button>'}${opts.cierre ? `<div class="fin" hidden>${opts.cierre}</div>` : ''}`;
  app.appendChild(ov); const c = ov.querySelector('canvas'), g = c.getContext('2d'), p = ov.querySelector('p'); let i = 0, t0 = performance.now(), live = true; const DUR = 3500, trazos = [], quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const end = () => { if (!live) return; live = false; if (opts.cierre) { p.remove(); const f = ov.querySelector('.fin'); f.hidden = false; f.querySelector('button') && f.querySelector('button').focus(); return; } ov.remove(); keyHandler = null; fin && fin(); };
  const next = () => { if (performance.now() - t0 < DUR) { t0 -= DUR; return; } i++; if (i >= escenas.length) return end(); t0 = performance.now(); p.classList.remove('on'); p.textContent = ''; };
  // al terminar el dibujo, la cámara se acerca muy despacio (3 % en 9 s) y el mar se mueve apenas
  const frame = now => { if (!live || !ov.isConnected) return; const prog = quieto ? 1 : Math.min(1, (now - t0) / DUR), t = (now - t0) / 1000, z = quieto ? 1 : 1 + Math.min(1, t / 9) * .035; trazos[i] = trazos[i] || escenas[i].d();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TZ_FONDO, 0, 0); g.setTransform(z, 0, 0, z, -TZW * (z - 1) / 2, -TZH * (z - 1) / 2); g.drawImage(TZ_FONDO, 0, 0); chalkDraw(g, trazos[i], prog < 1 ? (prog < .5 ? 2 * prog * prog : 1 - (-2 * prog + 2) ** 2 / 2) : 1, i + 1 + (opts.semilla || 0), t);
    if (prog >= 1 && !p.classList.contains('on')) { p.textContent = escenas[i].t; p.classList.add('on'); }
    if (prog >= 1 && now - t0 > DUR + 4600 && !opts.manual) next(); requestAnimationFrame(frame); };
  ov.onclick = e => { if (e.target.classList.contains('skip')) { i = escenas.length; end(); } else if (live) next(); };
  keyHandler = e => { if (!live) return; if (e.key === 'Escape' && opts.saltar !== false) { i = escenas.length; end(); } else if (['Enter', ' ', 'e', 'E'].includes(e.key)) next(); };
  requestAnimationFrame(frame); return ov;
}
// la introducción después del prólogo
function intro(done) { show(''); attract.on = false; pizarra([
  { d: ESC.kale, t: 'Kalé. Una isla pequeña del East Blue que no sale en ningún mapa.' },
  { d: ESC.casa, t: 'Vives con tu madre, Marla, en la casa del tejado de paja.' },
  { d: ESC.corso, t: 'Y con Corso, tu hermano pequeño, que te sigue a todas partes.' },
  { d: ESC.padre, t: 'De tu padre solo sabes una cosa: un invierno se fue. Y tu madre no habla de él.' },
  { d: ESC.negro, t: 'Tienes diecisiete años. Y anoche entró en el puerto un barco con bandera negra.' }], done); }
