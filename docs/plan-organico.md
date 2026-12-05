# Plan: un juego más orgánico y más lindo

Diciembre de 2026. Sale de lo que pidió el autor después del chequeo general:

> «Que el juego sea lindo visualmente dentro de la calidad gráfica que marcamos, y que además sea un juego más orgánico, que esté bien armado.»

## Cómo vamos a trabajar
Hasta ahora fuimos rápido. Desde acá, el trabajo va **por bloques**, y cada bloque cierra con tu visto bueno antes de pasar al siguiente. Cada bloque sigue estos pasos:
1. **Diseño escrito**: qué se hace, qué sistema existente se reutiliza y cómo se ve cuando está terminado.
2. **Prototipo o lámina**: capturas para que decidas antes de tocar el juego entero.
3. **Implementación**, con pruebas automáticas.
4. **Entrega con capturas y lista de lo que falta.** Ningún bloque se da por cerrado si deja algo a medias.

**Regla para los sistemas:** no inventar sistemas desde cero. Se buscan sistemas probados en otros juegos y se adaptan, se mezclan o se reciclan. También se reutiliza lo que ya tenemos: la persecución, el salto con ritmo de los tejados, la lectura de gestos de las cartas, el cartel de SE BUSCA, el periódico y el plan de entrada de la mansión.

---

## Bloque 0. Cimientos (antes que nada)

**Guardado con versiones.**
- Cada cambio de formato trae su conversión.
- Tres ranuras y una automática.
- Exportar e importar la partida como archivo.

Sin esto, cada sistema nuevo puede romper partidas viejas.

**Dormir en cualquier isla.**
- **Estado actual:**
  - Kalé: se descansa en casa, solo antes de las 16:30.
  - Shells: la posada alquila cama, pero solo el primer día de la historia.
  - Goa: no hay dónde dormir.
- **Propuesta:** una sola función `dormir()` para todo el juego.
  - Cada isla con historia tiene siempre una posada (cama por berries).
  - El camarote del barco, gratis.
  - La casa en Kalé.
- Dormir hace avanzar el día, cura heridas leves y guarda la partida. Además hace correr los relojes de la fama y de la Marina (bloque 2).

**Navegar lleva tiempo.**
- **Estado actual:** el viaje entre islas dura siempre lo mismo.
- **Propuesta:**
  - El viaje dura días según la distancia.
  - Se come lo que llevas a bordo.
  - En el mar pasan cosas: tormentas, barcos, islas pequeñas.
- **Por qué va en este bloque:** sin esto, la ventaja de la navegante no tendría efecto.

---

## Bloque 1. La tripulación: afinidad con barra y niveles
**El sistema que se recicla:** la amistad de *Stardew Valley*.
- Hablar una vez al día suma.
- Los regalos suman según lo que le guste a cada uno.
- A ciertos niveles hay una escena propia.

Ya está probado, y ataja el problema de «hablar mil veces seguidas para subir».

### Cómo sube y cómo baja la barra
**Lo que suma:**
- **Charla del día:** suma una vez por día. Repetir no suma más.
- **Preguntas personales:** se abren según el nivel. Cuentan su historia de a poco: el pasado de Niklas en la academia, la madre de Nerea, el puerto de Rufo.
- **Regalos:** cada uno tiene objetos que le **encantan**, le **gustan**, le dan **igual** o **odia**.
  - Ejemplos: Rufo ama las especias raras; Nerea, las cartas náuticas y los instrumentos; Niklas, las armas bien cuidadas y la carne.
  - Un regalo por día. Se descubre qué les gusta probando o preguntando a otros.
- **Decisiones:** lo que haces en el mundo les importa.
  - Nerea no soporta que robes a los pobres.
  - Niklas se tensa si atacas a la Marina sin motivo.
  - Rufo valora que compartas la comida.

  Ninguna decisión es «correcta»: cada compañero tiene su moral.
- **El reparto del botín:** después de un golpe, eliges cuánto le das a cada uno. Es la forma pirata de mostrar confianza, y conecta el dinero con la afinidad.

**Lo que resta:** las decisiones que no le gustan y los regalos que odia. Nunca resta por no hablarle.

### Niveles
| Nivel | Nombre | Qué cambia |
|---|---|---|
| 1 | Conocido | Lo básico. |
| 2 | Compañero | Primera ventaja de su oficio y primera pregunta personal. |
| 3 | Amigo | Escena propia (su arco en la isla) y segunda ventaja. |
| 4 | Confidente | Ataque combinado contigo en las peleas. |
| 5 | Mano derecha | Solo para el primero que elegiste. Momentos propios en cada acto, y te cubre en las decisiones grandes. |

**La mano derecha:**
- El primer compañero que eliges empieza en nivel 2.
- Es el único que puede llegar a 5.
- Los que se sumen después pueden ser del mismo oficio. Hay que decidir cómo convive eso (preguntas al final).

### Ventajas por oficio
**Cocinero:**
- La cocina del barco: se cocina con ingredientes comprados o pescados.
- Cada nivel abre recetas.
- Los platos dan ventajas temporales:
  - más vida máxima en la próxima pelea;
  - curar una herida leve;
  - correr más rápido un día;
  - más resistencia al frío o al calor de una isla.
- Con nivel alto, te cocina el plato que pidas.
- El plato de Goa (pez espada, azafrán, guindillas) se vuelve la primera receta.

**Navegante:**
- Viajes más cortos, con una escala que se note.
  - **Ojo:** «1,5 %» sería imperceptible.
  - Propuesta: −10 % por nivel, hasta **un tercio menos de viaje** en el nivel máximo.
- Además:
  - predice tormentas (se evitan o se aprovechan);
  - abre rutas que sin ella no se ven;
  - marca en el mapa las islas pequeñas.

**Luchador:**
- Entrena contigo: sube tus estadísticas una vez por día.
- Pelea a tu lado en el sistema nuevo (bloque 5).
- Con nivel alto, te cubre en una pelea perdida.

**Oficios futuros:** médico, carpintero, tirador, músico. Mismo esquema: tres ventajas por oficio y una escena por nivel.

---

## Bloque 2. Fama, recompensa y la Marina
Ya está aprobado en líneas generales; queda ajustarlo jugando.

**Fama local, por isla:**
- Si un tendero te vio robar, ese día no te atiende.
- En ese barrio todo cuesta más: +10 % si «se murmura», +25 % si eres «ladrón conocido».
- Con «ladrón conocido», a veces aparece una pareja de la Guardia: multa, huida o pelea.
- La fama baja con los días, o más rápido con buenas acciones (bloque 3).

**Recompensa de la Marina, global:**
- Solo por actos grandes: el collar del marqués, pelear contra Severin, enfrentarte a la Marina.
- Tu cartel de SE BUSCA sale en el periódico.

**La Marina sube la presión día a día, si se sabe que estás en la isla:**
- **Día 1:** normal.
- **Día 2:** el doble de patrullas, que recorren las calles principales.
- **Día 3:** un control en el puerto. Para salir hay que esquivarlo, sobornar o pelear.
- Zarpar reinicia el contador.

**Bueno y malo no se anulan:** se lleva aparte la **fama buena** (ayudar a la gente) y la **mala fama**. La buena no borra la mala. Un pirata puede ser querido por el pueblo y buscado por la Marina a la vez.

---

## Bloque 3. La calle viva: sucesos y golpes

### Sucesos que pasan solos
Son plantillas que aparecen según el barrio y la hora, una a tres por día. No son misiones escritas para cada persona.

| Suceso | Lo que se reutiliza | Premio |
|---|---|---|
| Le roban el bolso a una señora | La persecución, más una pelea corta si el ladrón tiene arma | Berries según quién es la señora: una noble paga mucho, una pescadora te da de comer. |
| Pelea de borrachos en la taberna | Pelea | Fama buena, o te echan del local. |
| Un niño perdido | Buscar por el barrio | Afinidad con quien vaya contigo. |
| Un carro volcado | Ayudar a cargar, con el ritmo de los jornales | Berries. |
| Un gato en el tejado | El salto de los tejados | Una sonrisa y algo de fama buena. |
| Un cazarrecompensas te reconoce | Pelea | Solo si tienes recompensa. |

### Golpes: la fortuna pirata
**El plan de la fiesta del marqués se convierte en plantilla:**
1. **Reconocimiento:** pistas de vecinos, documentos, planos.
2. **Plan:** tres entradas posibles, según el compañero, la ropa o los contactos.
3. **Ejecución:** dentro hay testigos, guardias y el botín.
4. **Huida:** con persecución.

**Golpes previstos:**
- casas nobles;
- bancos (uno por isla grande);
- barcos de la Marina;
- cámaras de subastas.

**Consecuencias:**
- Cada golpe sube la recompensa y la presión de la Marina.
- El botín se reparte con la tripulación (bloque 1).

---

## Bloque 4. Dinero con sentido: subastas y objetos con habilidad
**Subastas:**
- Cada tantos días en las islas grandes; Loguetown es la primera.
- Lotes posibles:
  - frutas del diablo (raras, respetando `docs/frutas-criterio.md`: nadie come dos);
  - armas con grado y filo;
  - ropa con habilidad;
  - objetos únicos;
  - lujos que solo sirven para presumir.

  Ejemplos de ropa con habilidad: una capa oscura hace que te vean menos al robar; un traje de gala hace que los nobles te hablen.
- **Pujar se juega**, reutilizando la lectura de gestos de las cartas:
  - cada rival tiene su tope y sus señales;
  - la navegante, o quien tenga buen ojo, te sopla cuándo un rival está por rendirse.

**Gastos que importan:**
- mejoras del barco (velocidad, bodega, cañones);
- la cocina del barco;
- comida para los viajes;
- sobornos en los controles;
- el reparto del botín.

---

## Bloque 5. Peleas (varios bloques de días)
**Los sistemas probados que proponemos mezclar:**

| De dónde | Qué se toma | Por qué encaja |
|---|---|---|
| *Chrono Trigger* | La pelea sucede en el mismo mapa, sin pantalla aparte. Los compañeros atacan juntos (técnicas dobles). | Más orgánico. Ya tenemos animaciones de ataque y golpe. Las técnicas dobles salen del nivel 4 de afinidad. |
| *Sea of Stars* y *Paper Mario* | Turnos con **botón a tiempo**: si aprietas justo al golpear, haces más daño; si aprietas justo al recibir, bloqueas. | Ya existe el ritmo de los tejados y de los jornales. Se juega sin reflejos de acción, así que anda bien en el teléfono. |
| *Slay the Spire* | El enemigo **muestra lo que va a hacer** en el próximo turno. | De entrada se ve a medias. Con el Haki de observación, más adelante, se ve entero, con usos limitados por pelea, como pediste. |
| *Octopath Traveler* | **Romper la guardia**: cada enemigo tiene debilidades (corte, golpe, fuego, perforación...). Si le pegas con lo que le duele, se aturde. | Le da sentido a los grados y tipos de arma que ya tenemos. |

**El entorno cuenta:** sillas, barriles, la araña de la mansión o el agua del muelle aparecen como opciones según dónde peleas.

**Las frutas del diablo:**
- Cada fruta es una lista de técnicas.
- Gastan **voluntad**, una barra que se llena peleando.
- Sus efectos salen de una biblioteca de efectos visuales: fuego, rayo, hielo, humo, papel, goma, sombra... Cada fruta es una configuración de esos efectos, más uno o dos efectos propios.

**Cómo se trabaja:**
1. Primero, un prototipo de una sola pelea (tú contra un matón en el puerto) para afinar el ritmo.
2. Después se pasan a este sistema las cinco peleas que ya existen.
3. Después, las frutas.

---

## Bloque 6. Calidad visual al nivel de los mejores juegos hechos por fans
**La idea:** lo mismo que hacen los fan games de Pokémon con los gráficos originales. Mismo estilo, mucho más vivo.

**Mundo:**
- **Clima por isla:** lluvia con charcos y salpicaduras, niebla de mañana, viento que mueve banderas, toldos y ropa tendida.
- **Agua:** reflejos de barcos y casas, espuma en la orilla, luz que brilla en el mar al atardecer.
- **Partículas:** polvo al correr, hojas, chispas de la herrería, brasas de la Terminal, gaviotas que se espantan.
- **Animados:** antorchas, banderas, olas, humo de chimeneas.
- **Luz:**
  - sombras de los personajes según el farol más cercano de noche;
  - un tono de color propio por isla y por hora, con la capa WebGL que ya existe.
- **Decoración de fuera:** mismo método aprobado para dentro (lámina, pruebas y tu visto bueno).

**Peleas:**
- un instante de pausa al golpear;
- estela de los cortes;
- números de daño con peso;
- polvo y chispas;
- cámara que se acerca en los golpes fuertes.

**Las frutas:** la biblioteca de efectos del bloque 5, con un efecto de pantalla en las técnicas grandes.

**Herramientas:**
- PixelLab o SpriteCook se usan solo con tu permiso, porque gastan créditos.
- Las pruebas de período gratuito no alcanzan para producir en serio.

---

## Bloque 7. Banda sonora por isla
**Límite honesto:** hoy la música se sintetiza en el navegador. Suena coherente, pero tiene techo.

**Opciones:**
- **(a) Mejorar el sintetizador:** más instrumentos, reverberación, mezcla. Gratis, sin archivos, con estilo chiptune.
- **(b) Música en archivos.** Calidad mucho mayor, pero hace falta resolver de dónde sale:
  - temas con licencia libre;
  - generados con IA (cuesta créditos, y hay que revisar la licencia);
  - un compositor.

**En cualquier caso,** cada isla debería tener:
- un tema que se reconozca solo con oírlo, con sus variantes de día, de noche y de tensión;
- temas propios para los personajes importantes.

---

## Bloque 8. Arcos de compañero con escenas
- Se abren con el nivel de afinidad (nivel 3 y nivel 5).
- El compañero **actúa** en la escena: pelea a tu lado, cocina, lleva el timón en la tormenta. No es solo una charla.
- Usan la plantilla de Goa: un deseo, un obstáculo y un favor que cambia la historia principal.

---

## Bloque 9. Código mantenible
- Control automático antes de cada entrega: un hook de git con `node --check` y `globales.js`.
- Imágenes a WebP y carga por isla.
- Los sistemas nuevos (afinidad, sucesos, golpes, peleas) en archivos propios, con datos separados del código. Así sumar un compañero o un suceso es agregar datos, no programar.

---

## Orden propuesto
1. Bloque 0: cimientos (guardado, dormir, viajes con tiempo).
2. Bloque 1: tripulación con afinidad, porque todo lo demás se cuelga de ella.
3. Bloque 5: prototipo de pelea. Va antes que los sucesos y los golpes, porque estos piden peleas.
4. Bloque 6: calidad visual, en paralelo con todo lo demás, de a una mejora por vez.
5. Bloques 2, 3 y 4: fama, calle viva y dinero.
6. Bloques 7 y 8: música y arcos.
7. Recién entonces, Loguetown.

## Decisiones tomadas (5 de diciembre)
- **Tripulación:** cada oficio aparece una sola vez.
  - El primero se elige entre Rufo, Nerea y Niklas.
  - Los siguientes llegan al azar entre los oficios que faltan, en ciudades de reclutamiento.
  - Cada uno aparece en el lugar natural de su oficio en esa ciudad (la navegante en el puerto o en la cartografía, el músico en la taberna, el carpintero en una obra).
  - Los personajes son siempre los mismos; cambia dónde y cómo te los encuentras.
- **Música:** el punto medio entre calidad y facilidad. Nuestro secuenciador, con muestras de instrumentos reales de licencia libre (a confirmar la licencia antes de usarlas).
- **Orden:** primero los cimientos; después la pelea.
- **Hecho del bloque 0:**
  - guardado con 3 ranuras más la automática, versiones, conversión de las partidas viejas, y bajar y subir la partida como archivo;
  - cama en la posada de Goa (25 ฿, se duerme hasta las 7, cura lo tratado).
- **Del bloque 0 queda:** viajes con días (diseño pendiente de aprobación).

## Preguntas abiertas (antes)
1. Cuando aparezca un segundo cocinero (o navegante, o luchador), ¿conviven los dos en la tripulación o hay que elegir?
2. ¿Te sirven *Chrono Trigger*, *Sea of Stars*, *Slay the Spire* y *Octopath* como referencias de pelea, o tienes otros juegos en mente?
3. Música: ¿mejoramos el sintetizador o vamos a archivos? Si son archivos, ¿de dónde salen?
4. ¿Arrancamos por los cimientos y la tripulación, o prefieres la pelea primero?
