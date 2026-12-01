// Avisa si dos scripts del juego definen el mismo nombre global (function/const/let/var arriba del todo).
// Pasó dos veces: cuadro() en decor.js y mundo.js, y aviso() en bolsa.js y escenas.js; el último en cargarse pisa al otro sin error.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), defs = {};
for (const f of scripts) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^(?:async\s+)?function\s+([\w$]+)|^(?:const|let|var)\s+([\w$]+)\s*=/gm)) (defs[m[1] || m[2]] = defs[m[1] || m[2]] || []).push(f);
const dup = Object.entries(defs).filter(([, fs]) => fs.length > 1);
for (const [n, fs] of dup) console.log(`${n}: ${fs.join(', ')}`); console.log(dup.length ? `${dup.length} nombre(s) repetido(s)` : `sin repetidos (${scripts.length} scripts, ${Object.keys(defs).length} nombres)`); process.exit(dup.length ? 1 : 0);
