# ♟️ PokéChess — Type Sumo

¡Ajedrez se encuentra con el sumo Pokémon! Dos equipos de 5 Pokémon luchan sobre un **dohyō** (ring de sumo) de 5×5. En tu turno cargas contra una casilla adyacente y, si hay un enemigo, lo empujas. Lo lejos que vuele depende de la **efectividad de tipos**. Sácalo del ring para un KO y derrota al 👑 Campeón rival para ganar.

## ✨ Características

- 🥋 Combate por turnos sobre un dohyō de 5×5 con mecánica de empuje tipo sumo.
- 🔥 Empujes basados en efectividad de tipos Pokémon: 2× (slam 2 casillas), 1× (empuje 1), ½× (¡rebotas tú!), 0× (sin efecto).
- 🎱 Empujes en **cascada**: las piezas chocan entre sí como billar y pueden encadenar ring-outs.
- 👑 Defiende a tu Campeón; si cae fuera del ring, pierdes.
- 🔍 Inspector con perfil de sumo de cada Pokémon y previsualización del empuje al pasar el cursor.
- 📜 Registro de batalla y panel de KOs por bando.
- 🌸 Detalles visuales (pétalos cayendo, ambiente de dohyō) y sprites icono de Pokémon Showdown.

## 🚀 Cómo jugar / ejecutar

No necesita build ni dependencias. Abre el archivo en tu navegador:

```
open index.html
```

O sírvelo localmente:

```
python3 -m http.server 8000
# luego abre http://localhost:8000
```

## 🎮 Controles

- Haz clic en tu Pokémon y luego en una casilla **adyacente** para cargar.
- Casilla vacía → te mueves. Casilla con enemigo → empuje de sumo.
- Pasa el cursor sobre una casilla enemiga para previsualizar el empuje.
- Botón **↻ New Match** para reiniciar la partida.

## 🛠️ Tecnología

- JavaScript puro (vanilla), sin frameworks ni build.
- HTML + CSS (grid y animaciones).
- Sprites icono de [Pokémon Showdown](https://play.pokemonshowdown.com/) por CDN.

## 📦 Parte de mi colección de juegos

Uno más de mis juegos hobby. ¡Disfruta! 🎮
