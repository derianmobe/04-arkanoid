# Brickfall

Juego de romper bloques al estilo Arkanoid, hecho con HTML, CSS y JavaScript,
sin dependencias. Se juega en el navegador: cinco niveles y 3 vidas.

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
| Empezar, sacar, seguir, repetir | Espacio o clic |
| Pausar y reanudar       | P o Esc           |
| Silenciar               | M o botón de sonido |

### Reglas

- Rompe todos los bloques para superar el nivel. Ganas al superar el quinto.
- Cada nivel tiene la pelota más rápida y más bloques grises que el anterior.
- Las vidas y la puntuación se conservan entre niveles.
- Pierdes una vida cada vez que la pelota cae. Sin vidas, termina la partida y la
  siguiente empieza en el nivel 1.
- El punto de la pala donde golpea la pelota decide el ángulo: el centro la
  envía recta y los extremos, hasta 60° hacia su lado.
- El récord y la preferencia de silencio se guardan en el navegador.

### Puntuación

| Color    | Puntos por bloque | Golpes |
| -------- | ----------------- | ------ |
| Gris     | 70                | 2      |
| Rojo     | 60                | 1      |
| Violeta  | 50                | 1      |
| Naranja  | 40                | 1      |
| Amarillo | 30                | 1      |
| Azul     | 20                | 1      |
| Verde    | 10                | 1      |

### Niveles

| Nivel     | Forma              | Velocidad (px/s) | Bloques | Grises | Puntos    |
| --------- | ------------------ | ---------------- | ------- | ------ | --------- |
| 1         | Pirámide invertida | 420              | 45      | 11     | 2260      |
| 2         | Columnas           | 450              | 56      | 12     | 2480      |
| 3         | Rombo              | 480              | 41      | 17     | 2470      |
| 4         | Marcos             | 510              | 46      | 23     | 2960      |
| 5         | Muro               | 540              | 74      | 30     | 4080      |
| **Total** |                    |                  | **262** | **93** | **14250** |

La puntuación máxima es 14250.

## Estructura del proyecto

```
index.html      Página, canvas y carga de scripts
styles.css      Centrado y escalado del juego
js/
  sound.js      Sonidos y silencio
  input.js      Teclado y ratón
  levels.js     Disposición y velocidad de cada nivel
  draw.js       Dibujo del juego y de las pantallas
  game.js       Estado, bucle, física, colisiones y récord
assets/
  sounds/       Sonidos de rebote y rotura
  spritesheet*  Hoja de sprites y su código (el juego no los usa hoy)
specs/          Especificaciones
```

Los scripts son clásicos (sin `import` ni `export`), así que el orden de carga
en `index.html` importa. Los gráficos se dibujan directamente en el canvas.

Los mapas y las velocidades de los niveles están en `js/levels.js`. Los puntos,
los golpes y las vidas están al principio de `js/game.js`.

## Créditos

Hoja de sprites de Petraheim.
