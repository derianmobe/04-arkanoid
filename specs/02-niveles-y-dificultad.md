# SPEC 02 — Niveles con dificultad creciente

> **Estado:** Aprovado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-30
> **Objetivo:** Añadir a Brickfall cinco niveles propios en los que la pelota va más rápida y hay más bloques duros en cada nivel.

## Alcance

**Dentro:**

- Cinco niveles con disposición propia. El nivel 1 es el actual.
- Velocidad de pelota distinta por nivel, constante durante el nivel.
- Más bloques grises (2 golpes) en cada nivel.
- Pantalla entre niveles que espera Espacio o clic.
- Número de nivel en el marcador.
- Vidas y puntuación que se conservan entre niveles.
- Victoria al superar el nivel 5.
- Partida nueva siempre desde el nivel 1.
- README actualizado.

**Fuera de alcance (para specs futuros):**

- Pala más corta por nivel.
- Bloques indestructibles.
- Bloques duros de otros colores.
- Niveles sin fin.
- Selector de nivel o progreso guardado.
- Vidas extra.
- Aceleración de la pelota dentro de un nivel.
- Power-ups.

## Modelo de datos

```js
// js/levels.js
const LEVELS = [
  { ballSpeed: 420, rows: ['GGGGGGGGGGG', '.RRRRRRRRR.' /* ... */] },
  // ... 5 entradas
];

// js/game.js — cambios en state
const state = {
  screen: 'start', // nuevo valor: 'levelclear'
  level: 0, // índice en LEVELS, de 0 a 4
  // el resto no cambia
};
```

Cada fila es un texto de 11 caracteres, uno por columna. La rejilla se centra en horizontal y la primera fila empieza en `y = 60`, como hoy.

| Carácter | Color en el código | Color en pantalla | Puntos | Golpes |
| -------- | ------------------ | ----------------- | ------ | ------ |
| `G`      | `gray`             | Gris              | 70     | 2      |
| `R`      | `red`              | Rojo              | 60     | 1      |
| `M`      | `magenta`          | Violeta           | 50     | 1      |
| `H`      | `hotpink`          | Naranja           | 40     | 1      |
| `Y`      | `yellow`           | Amarillo          | 30     | 1      |
| `V`      | `green`            | Azul              | 20     | 1      |
| `C`      | `cyan`             | Verde             | 10     | 1      |
| `.`      | —                  | Hueco             | —      | —      |

### Disposiciones

Nivel 1, pirámide invertida (420 px/s):

```
GGGGGGGGGGG
.RRRRRRRRR.
.MMMMMMMMM.
..HHHHHHH..
...YYYYY...
....VVV....
.....C.....
```

Nivel 2, columnas (450 px/s):

```
GG.GG.GG.GG
RR.RR.RR.RR
MM.MM.MM.MM
HH.HH.HH.HH
YY.YY.YY.YY
VV.VV.VV.VV
GG.CC.CC.GG
```

Nivel 3, rombo (480 px/s):

```
.....G.....
....GRG....
...GRMRG...
..GRMHMRG..
.GRMHGHMRG.
..GRMHMRG..
...GRMRG...
....GRG....
.....G.....
```

Nivel 4, marcos (510 px/s):

```
GGGGGGGGGGG
G.........G
G.RRRRRRR.G
G.R.....R.G
G.R.MMM.R.G
G.R.....R.G
G.RRRRRRR.G
```

Nivel 5, muro (540 px/s):

```
GGGGGGGGGGG
RRRRRRRRRRR
GGGGG.GGGGG
MMMMMMMMMMM
GGG.GGG.GGG
HHHHHHHHHHH
YYYYYYYYYYY
```

| Nivel     | Velocidad | Bloques | Grises | Puntos    |
| --------- | --------- | ------- | ------ | --------- |
| 1         | 420       | 45      | 11     | 2260      |
| 2         | 450       | 56      | 12     | 2480      |
| 3         | 480       | 41      | 17     | 2470      |
| 4         | 510       | 46      | 23     | 2960      |
| 5         | 540       | 74      | 30     | 4080      |
| **Total** |           | **262** | **93** | **14250** |

### Convenciones

- La velocidad sale de `LEVELS[state.level].ballSpeed` y sustituye a `BALL_SPEED`.
- El récord sigue en `brickfall:highscore:v1`. El nivel no se guarda.
- `js/levels.js` es un script clásico y se carga antes de `js/game.js`.

## Plan de implementación

1. Crear `js/levels.js` con los cinco niveles y cargarlo en `index.html`. El juego sigue igual.
2. En `js/game.js`, construir los bloques desde el mapa de `LEVELS[state.level]` y quitar `LEVEL_ROWS`. El nivel 1 se ve igual que antes.
3. Usar la velocidad del nivel en `bounceOffPaddle` y quitar `BALL_SPEED`.
4. Al romper el último bloque: en los niveles 1 a 4, sumar 1 a `state.level` y pasar a `levelclear`; en el 5, pasar a `won`. En `levelclear`, Espacio o clic crea los bloques del nivel y pasa al saque. `newGame` vuelve al nivel 1. La pantalla `levelclear` se dibuja en `js/draw.js` con el título «LEVEL n» y el texto «Press Space or click to continue», y no muestra la pelota.
5. En `js/draw.js`, mostrar «LEVEL n» en el marcador, a la izquierda de las vidas.
6. Actualizar `README.md`: niveles, puntuación y estructura del proyecto.

## Criterios de aceptación

- [ ] El juego carga con `python3 -m http.server 8000` sin errores en la consola.
- [ ] Una partida nueva empieza en el nivel 1, con la misma disposición que antes.
- [ ] El marcador muestra el número de nivel actual.
- [ ] Romper el último bloque de los niveles 1 a 4 muestra «LEVEL 2» a «LEVEL 5».
- [ ] La pantalla entre niveles no avanza hasta pulsar Espacio o hacer clic.
- [ ] Después de esa pantalla aparecen los bloques del nivel nuevo y la pelota sobre la pala.
- [ ] Cada nivel tiene la disposición, la velocidad y el número de grises de la tabla.
- [ ] Todo bloque gris necesita 2 golpes y muestra la grieta tras el primero.
- [ ] Las vidas y la puntuación no cambian al pasar de nivel.
- [ ] Superar el nivel 5 sin fallar bloques muestra «YOU WIN» con 14250 puntos.
- [ ] Tras «GAME OVER» o «YOU WIN», la partida nueva empieza en el nivel 1 con 3 vidas y 0 puntos.
- [ ] El récord se conserva al recargar la página.

## Decisiones

- **Sí:** 5 niveles y victoria. **No:** 3, 10 ni niveles sin fin.
- **Sí:** dificultad por velocidad y bloques duros. **No:** pala más corta ni bloques indestructibles.
- **Sí:** 420, 450, 480, 510 y 540 px/s, para una subida suave.
- **Sí:** los bloques duros son siempre grises, así la regla es clara. **No:** marca nueva para otros colores.
- **Sí:** 3 vidas para toda la partida. **No:** recuperar vidas al pasar de nivel.
- **Sí:** reinicio siempre en el nivel 1. **No:** guardar progreso.
- **Sí:** pantalla entre niveles con tecla. **No:** paso automático.
- **Sí:** mapas de texto en `js/levels.js`, fáciles de editar. **No:** filas centradas como `LEVEL_ROWS`, porque no permiten huecos.
- **Sí:** disposiciones 2 a 5 propuestas en la redacción. Se pueden ajustar al revisar; si cambian, hay que actualizar la tabla de totales.
- **Sí:** misma clave de récord. Los récords anteriores siguen válidos.

## Riesgos

| Riesgo                                                      | Mitigación                                                                                          |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| A 540 px/s la pelota atraviesa bloques.                     | Con el límite de 1/30 s avanza 18 px como máximo, menos que los 32 px de alto de un bloque.         |
| Llegar al nivel 5 a mano hace lenta la prueba.              | Para probar, cambiar `state.level` desde la consola del navegador antes de romper el último bloque. |
| Los niveles altos resultan demasiado difíciles con 3 vidas. | Ajustar mapas y velocidades en `js/levels.js` tras jugarlos.                                        |

## Lo que **no** entra en este spec

Pala más corta, bloques indestructibles, niveles sin fin, selector de nivel, vidas extra y power-ups. Cada uno, si llega, va en su propio spec.
