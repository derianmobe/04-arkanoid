# SPEC 01 — MVP jugable de Brickfall

> **Estado:** Aprovado
> **Depende de:** ninguno
> **Fecha:** 2026-12-30
> **Objetivo:** Crear un juego original de romper bloques, Brickfall, con un nivel jugable de principio a fin en el navegador.

## Alcance

**Dentro:**

- Un nivel con 45 bloques en una disposición propia.
- Pala controlada con teclado (flechas y A/D) y ratón.
- Pelota que se lanza con Espacio o clic, con ángulo según el punto de impacto en la pala.
- 3 vidas, puntuación, victoria, derrota y reinicio.
- Bloques de un solo golpe, con animación de explosión.
- Sonidos de rebote y de rotura.
- Pausa con P o Esc.
- Pantalla de inicio.
- Récord guardado en `localStorage`.
- Canvas de 800×600 escalado a la ventana sin deformar.
- Textos del juego en inglés.
- Crédito visible a Petraheim por el spritesheet.

**Fuera de alcance (para specs futuros):**

- Varios niveles.
- Power-ups.
- Bloques que aguantan varios golpes.
- Aceleración de la pelota.
- Controles táctiles.
- Tabla de récords con varios puestos.
- Control de volumen o silencio.

## Modelo de datos

```js
// js/game.js
const state = {
  screen: 'start', // 'start' | 'serve' | 'playing' | 'paused' | 'won' | 'lost'
  pausedFrom: null, // 'serve' | 'playing'
  score: 0,
  highScore: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [
    /* { x, y, w: 64, h: 32, color, points, alive } */
  ],
  explosions: [
    /* { x, y, w, h, color, elapsed } */
  ],
};
```

Convenciones:

- El origen de coordenadas está arriba a la izquierda, en píxeles lógicos de 800×600.
- Las velocidades van en píxeles por segundo y el tiempo entre fotogramas se limita a 1/30 s.
- La pelota va a 420 px/s. La pala va a 600 px/s con teclado.
- El ángulo de salida de la pala va de −60° a +60° respecto a la vertical.
- El récord se guarda en la clave `brickfall:highscore:v1`.

Disposición del nivel: filas centradas, la primera en `y = 60`, sin separación entre bloques.

| Fila | Bloques | Color     | Puntos |
| ---- | ------- | --------- | ------ |
| 1    | 11      | `gray`    | 70     |
| 2    | 9       | `red`     | 60     |
| 3    | 9       | `magenta` | 50     |
| 4    | 7       | `hotpink` | 40     |
| 5    | 5       | `yellow`  | 30     |
| 6    | 3       | `green`   | 20     |
| 7    | 1       | `cyan`    | 10     |

La puntuación máxima es 2260.

Archivos:

- `index.html`: canvas, crédito y carga de scripts.
- `styles.css`: centrado y escalado del canvas.
- `js/sound.js`: carga y reproducción de los dos sonidos.
- `js/input.js`: teclado y ratón.
- `js/draw.js`: dibujo del juego y de las pantallas.
- `js/game.js`: estado, bucle, física, colisiones y récord.

Los scripts son clásicos, sin `import` ni `export`. Se cargan en este orden: `assets/spritesheet.js`, `js/sound.js`, `js/input.js`, `js/draw.js`, `js/game.js`.

## Plan de implementación

1. Crear `index.html` y `styles.css` con el canvas 800×600 escalado y el crédito. Verificar que la proporción se mantiene al cambiar el tamaño de la ventana.
2. Crear `js/draw.js` y `js/game.js`. Cargar el spritesheet y dibujar pala, pelota y los 45 bloques.
3. Crear `js/input.js` y el bucle de juego. Mover la pala con teclado y ratón sin que salga del área.
4. Añadir el saque y el movimiento de la pelota, con rebote en paredes, techo y pala.
5. Añadir la colisión con bloques: rompe un bloque por fotograma, invierte el eje de menor solapamiento y suma sus puntos.
6. Añadir la animación de explosión de 4 fotogramas durante `EXPLOSION_DURATION`.
7. Añadir vidas, puntuación en pantalla, victoria, derrota y reinicio.
8. Añadir la pantalla de inicio y la pausa.
9. Crear `js/sound.js` y reproducir los sonidos en rebotes y roturas.
10. Añadir la lectura y escritura del récord, y mostrarlo en pantalla.

## Criterios de aceptación

- [ ] Con `python3 -m http.server 8000`, el juego carga sin errores en la consola.
- [ ] La pantalla de inicio muestra «Brickfall», y Espacio o clic pasa al saque.
- [ ] Flechas, A/D y ratón mueven la pala, que nunca sale del área.
- [ ] En el saque, la pelota sigue a la pala hasta pulsar Espacio o hacer clic.
- [ ] Un impacto en el lado izquierdo de la pala envía la pelota a la izquierda, y en el derecho, a la derecha.
- [ ] La pelota rebota en las paredes, el techo y la pala.
- [ ] Cada bloque se rompe de un golpe, explota y suma los puntos de su fila.
- [ ] Los rebotes y las roturas suenan.
- [ ] Perder la pelota resta una vida y vuelve al saque.
- [ ] Perder la tercera vida muestra la pantalla de derrota.
- [ ] Romper los 45 bloques muestra la pantalla de victoria con 2260 puntos.
- [ ] En las pantallas de victoria o derrota, Espacio o clic empieza una partida nueva con 3 vidas y 0 puntos.
- [ ] P o Esc pausa y reanuda, y en pausa nada se mueve.
- [ ] El récord se conserva al recargar la página.
- [ ] El juego funciona aunque `localStorage` no esté disponible.
- [ ] El canvas se escala a la ventana sin deformarse y el ratón sigue alineado con la pala.
- [ ] El crédito a Petraheim es visible.

## Decisiones

- **Sí:** juego original llamado Brickfall, con disposición propia. No se copian el nombre ni los niveles de Arkanoid.
- **Sí:** textos en inglés, como pidió el usuario.
- **Sí:** teclado y ratón. **No:** táctil, para no ampliar el MVP.
- **Sí:** 800×600 escalado. **No:** tamaño fijo ni formato vertical.
- **Sí:** ángulo según la pala, con velocidad constante. **No:** rebote simple, porque no da control. **No:** aceleración, por ahora.
- **Sí:** scripts clásicos en varios archivos, compatibles con `spritesheet.js` y sin build. **No:** módulos ES ni un solo archivo.
- **Sí:** 3 vidas y un nivel. **No:** varios niveles en este spec.
- **Sí:** disposición, puntos, velocidades y ángulos de este documento. Son valores propuestos en la redacción y se pueden ajustar al revisarlo.

## Riesgos

| Riesgo                                                  | Mitigación                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| El navegador bloquea el audio antes de una interacción. | La partida empieza con clic o Espacio. Los errores de `play()` se ignoran. |
| La pelota atraviesa bloques tras cambiar de pestaña.    | El tiempo entre fotogramas se limita a 1/30 s.                             |
| `localStorage` no está disponible.                      | Lectura y escritura con `try/catch`; el récord queda en memoria.           |
| El spritesheet no carga.                                | El juego no arranca y el error aparece en la consola.                      |

## Lo que **no** entra en este spec

Varios niveles, power-ups, bloques resistentes, aceleración, controles táctiles, tabla de récords y control de volumen. Cada uno, si llega, va en su propio spec.
