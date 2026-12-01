// Capa WebGL sobre el lienzo del juego: brillo alrededor de las luces (más de noche), color según la hora, viñeta y grano.
// El lienzo 2D sigue dibujando todo; esta capa lo toma como textura cada cuadro. Opciones › Efectos visuales: altos (esto), normales, bajos.
// Si el navegador no tiene WebGL, se queda en normales sin decir nada.
const FX = { gl: null, cv: null, prog: null, tex: null, u: {}, falla: false };
const FX_VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }';
const FX_FS = `precision mediump float; uniform sampler2D t; uniform vec2 res; uniform float tiempo, noche, vig; uniform vec3 tinte; varying vec2 uv;
vec3 px(vec2 p) { return texture2D(t, (floor(p * res) + .5) / res).rgb; } // nítido, como el pixel art; el brillo sí se suaviza
void main() { vec3 c = px(uv), b = vec3(0.);
  float um = mix(.86, .62, noche); // de día solo brilla lo casi blanco; de noche, cualquier luz
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236; vec2 o = vec2(cos(a), sin(a)); vec3 s1 = texture2D(t, uv + o * 2.5 / res).rgb, s2 = texture2D(t, uv + o * 6. / res).rgb;
    b += s1 * max(dot(s1, vec3(.3, .59, .11)) - um, 0.) + .6 * s2 * max(dot(s2, vec3(.3, .59, .11)) - um, 0.); }
  c += b / 12. * mix(1.2, 3., noche);
  c = mix(c, c * tinte, .2); c = (c - .5) * 1.05 + .5;
  vec2 q = uv - .5; c *= 1. - vig * dot(q, q) * 1.5;
  c += (fract(sin(dot(floor(uv * res) + tiempo, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .022;
  gl_FragColor = vec4(c, 1.); }`;
function fxIniciar() { if (FX.gl || FX.falla) return !!FX.gl; try {
    const c = document.createElement('canvas'); c.id = 'fxgl'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;pointer-events:none;image-rendering:auto'; cv.after(c);
    const gl = c.getContext('webgl', { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: false }); if (!gl) throw 0;
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, FX_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FX_FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    FX.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, FX.tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    for (const n of ['res', 'tiempo', 'noche', 'vig', 'tinte']) FX.u[n] = gl.getUniformLocation(pr, n); Object.assign(FX, { gl, cv: c, prog: pr }); return true;
  } catch (e) { FX.falla = true; if (FX.cv) FX.cv.remove(); return false; } }
// tinte por hora: alba rosada, mediodía neutro, atardecer naranja, noche azul
function fxTinte(h) { const k = [[5, [.75, .8, 1.05]], [7, [1.08, .96, .95]], [10, [1, 1, 1]], [16, [1.02, 1, .97]], [18.5, [1.12, .94, .82]], [20, [.8, .84, 1.1]], [24, [.75, .8, 1.05]]];
  for (let i = 1; i < k.length; i++) if (h <= k[i][0]) { const [h0, a] = k[i - 1], [h1, b] = k[i], f = (h - h0) / (h1 - h0); return a.map((v, j) => v + (b[j] - v) * f); } return k[0][1]; }
function fxPintar(now) { const on = PREFS.visual === 'altos' && !cv.hidden && fxIniciar(); if (FX.cv) FX.cv.hidden = !on; cv.style.opacity = on ? 0 : ''; if (!on) return;
  // sin aceleración (o en un equipo flojo) esta capa hunde los cuadros por segundo: si en los primeros dos segundos va por debajo de 35
  // y nadie eligió los efectos a mano, se pasa a «normales» y se avisa. Una sola medición por partida.
  if (!PREFS.visualElegido && !FX.medido) { const m = FX.med = FX.med || { t0: now, n: 0 }; m.n++; if (now - m.t0 > 2000) { FX.medido = true; if (m.n / ((now - m.t0) / 1000) < 35) { PREFS.visual = 'normales'; guardarPrefs(); if (typeof avisoEscena === 'function') avisoEscena('Efectos visuales en «normales» para que el juego vaya fluido. Puedes cambiarlo en Opciones.'); return; } } }
  const gl = FX.gl, c = FX.cv, dpr = Math.min(1.5, devicePixelRatio || 1), w = Math.round(parseFloat(cv.style.width) * dpr), h = Math.round(parseFloat(cv.style.height) * dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.style.left = cv.style.left; c.style.top = cv.style.top; c.style.width = cv.style.width; c.style.height = cv.style.height; c.style.transform = cv.style.transform;
  gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, FX.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv);
  const hr = typeof hourNow === 'function' ? hourNow() : 12, dentro = G.scene !== 'town'; gl.uniform2f(FX.u.res, cv.width, cv.height); gl.uniform1f(FX.u.tiempo, Math.floor(now / 80) % 1000);
  gl.uniform1f(FX.u.noche, isNight(hr) ? 1 : 0); gl.uniform1f(FX.u.vig, dentro ? .55 : .4); gl.uniform3fv(FX.u.tinte, dentro ? [1.04, .99, .94] : fxTinte(hr)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
