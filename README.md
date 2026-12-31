# Brickfall

Juego de romper bloques al estilo Arkanoid, hecho con HTML, CSS y JavaScript,
sin dependencias. Se juega en el navegador: un nivel, 45 bloques y 3 vidas.

## Cómo jugar

No hay que instalar ni compilar nada. Desde la raíz del proyecto:

```sh
python3 -m http.server 8000
```

Después abre <http://localhost:8000> en un navegador moderno.

### Controles

| Acción                  | Teclado o ratón   |
| ----------------------- | ----------------- |
| Mover la pala           | ← →, A/D o ratón  |
| Empezar, sacar, repetir | Espacio o clic    |
| Pausar y reanudar       | P o Esc           |
| Silenciar               | M o botón de sonido |

### Reglas

- Rompe todos los bloques para ganar.
- Pierdes una vida cada vez que la pelota cae. Sin vidas, termina la partida.
- El punto de la pala donde golpea la pelota decide el ángulo: el centro la
  envía recta y los extremos, hasta 60° hacia su lado.
- El récord y la preferencia de silencio se guardan en el navegador.

### Puntuación

| Fila (de arriba abajo) | Bloques | Color    | Puntos por bloque | Golpes |
| ---------------------- | ------- | -------- | ----------------- | ------ |
| 1                      | 11      | Gris     | 70                | 2      |
| 2                      | 9       | Rojo     | 60                | 1      |
| 3                      | 9       | Violeta  | 50                | 1      |
| 4                      | 7       | Naranja  | 40                | 1      |
| 5                      | 5       | Amarillo | 30                | 1      |
| 6                      | 3       | Azul     | 20                | 1      |
| 7                      | 1       | Verde    | 10                | 1      |

La puntuación máxima es 2260.

## Estructura del proyecto

```
index.html      Página, canvas y carga de scripts
styles.css      Centrado y escalado del juego
js/
  sound.js      Sonidos y silencio
  input.js      Teclado y ratón
  draw.js       Dibujo del juego y de las pantallas
  game.js       Estado, bucle, física, colisiones y récord
assets/
  sounds/       Sonidos de rebote y rotura
  spritesheet*  Hoja de sprites y su código (el juego no los usa hoy)
specs/          Especificaciones
```

Los scripts son clásicos (sin `import` ni `export`), así que el orden de carga
en `index.html` importa. Los gráficos se dibujan directamente en el canvas.

Las reglas del nivel (filas, puntos, golpes y vidas) están al principio de
`js/game.js`.

## Créditos

Hoja de sprites de Petraheim.
