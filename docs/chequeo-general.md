# Chequeo general del juego

Diciembre de 2026, con Kalé, Shells Town y Goa jugables (Actos 0 a 2).

## Cómo se hizo y qué no cubre
**Qué se midió:**
- se cargaron todas las escenas sueltas;
- se recorrió el Acto 2 entero con pruebas automáticas, y también los robos y los arcos de compañero;
- se midieron los cuadros por segundo en cuatro sitios, con los efectos en alto, normal y bajo;
- se jugó en un iPhone 13 emulado;
- se buscaron nombres globales repetidos entre los 29 scripts;
- se repasó el código de la economía, del guardado y del sonido.

**Qué no cubre:**
- No hubo partidas de personas. La diversión, el ritmo y la dificultad que se sienten jugando solo se pueden suponer.
- Tampoco se probó en un teléfono físico.
- Las cifras de rendimiento vienen de un navegador sin tarjeta gráfica: valen para comparar, no como números absolutos.

Cada punto dice si es un **hecho medido** o una **opinión**, y propone qué hacer.

---

## 1. Ya arreglado durante el chequeo

| Qué pasaba | Causa | Arreglo |
|---|---|---|
| Al recibir un objeto aparecía una etiqueta con su nombre interno («guindilla») en vez de la tarjeta con sonido. | `escenas.js` volvía a definir `aviso()` y pisaba la de `bolsa.js`. Pasaba en todo el juego, no solo en las escenas de prueba. | Renombrada a `avisoEscena()`. |
| Los cuadros de las casas salían como marcos vacíos. | Lo mismo con `cuadro()` en `decor.js` y `mundo.js`. | Decoración nueva en `adornos.js`. |
| Sin aceleración gráfica, el juego iba a **9 cuadros por segundo** desde el arranque. | Los efectos WebGL venían en «altos» por defecto, sin plan B. | Mide los dos primeros segundos y, si no llega a 35, baja a «normales» y avisa. Medido después: 60. Si eliges los efectos a mano, se respeta tu elección. |
| «Mirar» la escritura o la invitación mostraba el retrato de tu padre. | Esos objetos no tenían cómo dibujarse y caían en el caso por defecto. | Documentos legibles: escritura, legajo, invitación y pase. |
| Se podía guardar en mitad de la fiesta. Al volver, los invitados (que no se guardan) desaparecían. | `sePuedeGuardar` solo vigilaba la plaza de Kalé. | No se guarda desde que entras a la fiesta hasta que escapas. |
| Gente atascada en la puerta cuando iba de su casa al mismo edificio. | La ruta vacía nunca terminaba. | Llegan en el acto. |
| Sacudidas y fogonazos blancos aunque el sistema pida «reducir movimiento». | `temblor()` y `destello()` no lo miraban. Importa para la fotosensibilidad. | Respetan la preferencia. |
| En el móvil, los avisos tapaban la cruceta. | El aviso iba abajo, donde están los botones. | En pantallas táctiles va arriba. |
| Había capturas de pruebas subidas al repositorio, y las pruebas solo vivían en una carpeta temporal. | Las pruebas guardaban sus capturas en la carpeta del juego. | Capturas fuera del repositorio. Las pruebas pasan a `herramientas/pruebas/`, más `globales.js`, que avisa de nombres repetidos. |

---

## 2. Prioridad alta: lo que más cambia la experiencia

### 2.1 Robar no tiene consecuencias todavía
**Hecho:**
- Si te ven, sube `S.infamia`.
- Esa cifra solo se lee para poner una etiqueta en la ficha («Ladrón conocido»).
- Nadie del Acto 2 reacciona: ni tenderos, ni guardias, ni precios.
- Mientras tanto, registrar un cajón de una casa rica da unos 100 ฿ de media, y en Goa hay 18 cajones registrables. Robar es la actividad más rentable del juego y no cuesta nada.

**Propuesta (tres consecuencias que se ven enseguida):**
1. Si un tendero te vio, ese día no te atiende, y en ese barrio te cobran más (+10 % con «Se murmura», +25 % con «Ladrón conocido»).
2. Con «Ladrón conocido», a veces aparece una pareja de la Guardia que te pide los papeles. Pagas una multa, o huyes con la persecución que ya existe.
3. El periódico publica «Robos en la Ciudad Alta» y la gente lo comenta.

Lo de Loguetown (capitán, vicealmirante) sigue como está planeado; esto lo prepara.

### 2.2 La afinidad con los compañeros no cambia nada
**Hecho:**
- La afinidad sube en 12 sitios.
- Solo se lee una vez en todo el juego, y es con Marla, en Kalé.
- Ganarte a Rufo, Nerea o Niklas no abre ni cambia nada.

**Propuesta:**
- Umbrales con efecto: con afinidad 3, el compañero cuenta un recuerdo propio (una escena corta); con 5, ofrece una ayuda en una pelea (una opción más en el menú).
- Que el menú de tripulación lo muestre con palabras («confía en ti»), no con números.

### 2.3 Pelear es el pilar más flojo para un juego de piratas
**Hecho:**
- Hay cinco peleas en todo el juego: el duelo, la plaza, el Foso, Severin en Shells y Severin en Goa.
- Todas se resuelven con el mismo menú de opciones con riesgo.
- El arma sí cuenta: tipo, aturdir, esquivar, fuego.

**Opinión:** el menú está bien para momentos de historia, pero hay pocas peleas y no se puede pelear por voluntad propia. Para un juego de One Piece, se nota la falta.

**Propuesta:**
- **La Fosa abierta como actividad:** escalera de rivales hasta Mola, con premio y fama, distinta de la mala fama del robo.
- **Cazarrecompensas** que te buscan si tu fama sube.
- **Más estilos de golpe en el menú:** cada arma con una opción propia (la lanza mantiene a distancia; la pistola dispara una vez y luego no).

Es lo que más hará falta cuando llegue la fruta en el Acto 3.

### 2.4 El guardado es frágil para lo que viene
**Hecho:**
- Hay una sola ranura y un formato `v: 1` sin migración.
- Solo se guardan los valores simples de `F`; cualquier estado en objetos se pierde.

**Riesgo:** cuando cambie la forma de los datos del Acto 3, las partidas viejas pueden romperse sin aviso.

**Propuesta:**
- Una función `migrar(data)` por versión.
- Tres ranuras.
- Una prueba que guarde en cada punto de control de la historia, recargue y compruebe que se puede seguir.

---

## 3. Prioridad media

### 3.1 La decoración de fuera
El pedido era «dentro y fuera». Dentro ya está hecho y pendiente de tu visto bueno. Fuera faltan:
- jardineras con flores según el barrio;
- faroles de pared encendidos de noche;
- carteles de oficio colgados;
- ropa tendida en la Terminal;
- bancos y fuentes en la Ciudad Alta.

Se hará con el mismo método: primero una lámina, después pruebas, y tú decides.

### 3.2 Ganar dinero honradamente
**Hecho:**
- Los cobros fijos de todo el juego son 13, entre 20 y 150 ฿ (más lo que sale de los arcos y las apuestas).
- Las piezas del barco cuestan de 150 a 800 ฿.
- No hay trabajos que se puedan repetir.

**Propuesta:**
- Jornales con un minijuego corto, en la línea de los tejados: descargar en la lonja, calafatear en el astillero, repartir pan.
- Pocos berries por jornal, pero seguros. Así robar es una tentación y no la única salida.

### 3.3 Cada isla con su música
**Hecho:** Shells y Goa usan de día el tema de Kalé.

**Propuesta:**
- Shells: una marcha militar con pífano.
- Goa: guitarra y acordeón, más rápida en la Ciudad Central y más lenta en la Terminal.

Se sintetizan igual que los demás temas.

### 3.4 Los arcos de compañero, también fuera de Goa
Hoy los arcos propios solo existen en Goa. En Shells cada compañero tiene su presentación, pero no un arco. Con la afinidad funcionando (2.2), un arco por isla da sentido a elegir compañero.

### 3.5 Marcas en el minimapa para lo nuevo · arreglado
**Hecho:** el minimapa solo ponía «!» en los temas que escriben en el diario, así que los arcos nuevos no se marcaban. Ahora los temas pueden llevar `marca: true`, y los de los arcos (Fina con Rufo, la lonja, la perfumería, Coque, el conde, Mola) se marcan.

---

## 4. Prioridad baja: pulido y salud del código

**Líneas muy largas y comentarios a mitad de línea.**
- **Hecho:** hoy, tres veces, un `//` puesto en medio de una línea larga se tragó el resto del código. Las pruebas lo atraparon siempre, pero el patrón es peligroso.
- **Norma:** el comentario va al final de una instrucción completa, o en una línea propia.

**800 nombres globales en 29 scripts.**
- `globales.js` ahora lo vigila.
- Pasar a módulos sería una reforma grande, y hoy no lo justifica.

**Peso.**
- **Hecho:** 17 MB de imágenes (248 PNG). Al entrar en Goa se bajan 17,4 MB; en Shells, 10,4 MB.
- **Propuesta:** convertir a WebP las hojas de personajes y cargar por isla. Calculo, sin medirlo, que reduciría un 40 % la carga en el móvil.

**Siete y media.**
- Se simuló: con la pista de Nerea se gana la partida unas 6 de cada 10 veces; sin ella, 5.
- Si en las partidas reales se siente injusto, se puede subir el acierto de Nerea del 90 al 95 %.

**Texto.** El juego habla en castellano de España, como corresponde. Conviene una pasada de un lector humano a los textos de Goa para cazar giros americanos que se hayan colado.

---

## 5. Lo que está bien y conviene no tocar
- **Rendimiento del motor:** el dibujo en 2D tarda unos 3 ms por cuadro. Hay mucho margen.
- **La historia de Goa** se recorre entera de punta a punta, y si fallas, sigue: Vardán, Severin, los tejados.
- **El móvil** tiene cruceta, botón de acción, correr y pellizco para el zoom, y no da errores.
- **La decoración por estilo** (rico, normal, pobre) cuenta quién vive en cada casa sin decir una palabra.

---

## 6. Orden propuesto
1. Consecuencias del robo (2.1) y afinidad con efecto (2.2): son cortas y cambian cómo se juega lo que ya existe.
2. La Fosa como actividad y cazarrecompensas (2.3), antes del Acto 3.
3. Guardado con versiones y ranuras (2.4), **antes** de empezar Loguetown.
4. Decoración de fuera (3.1), cuando apruebes la de dentro.
5. Jornales (3.2) y música por isla (3.3).
6. Peso de las imágenes y pasada de textos (4).
