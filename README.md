<div align="center">

<img src="docs/screenshots/01-title.png" width="640">

# ♟️ PokéChess — Type Sumo

*¡Ajedrez se encuentra con el sumo Pokémon! Empuja a tus rivales fuera del dohyō usando la efectividad de tipos.* 🥋

[![▶ Jugar ahora](https://img.shields.io/badge/%E2%96%B6-Jugar%20ahora-brightgreen?style=for-the-badge)](https://gavilanbe.github.io/pokechess/)

![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![HTML5 + CSS3](https://img.shields.io/badge/HTML5%20%2B%20CSS3-e34f26?style=flat-square&logo=html5&logoColor=white)
![Sin dependencias](https://img.shields.io/badge/build-cero%20dependencias-blueviolet?style=flat-square)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green?style=flat-square)

</div>

---

## 🕹️ Qué es esto

**PokéChess — Type Sumo** es un juego de tablero por turnos donde dos equipos de **5 Pokémon** se enfrentan sobre un **dohyō** (ring de sumo) de 5×5. No hay puntos de vida ni ataques al uso: en tu turno **cargas** contra una casilla adyacente y, si hay un enemigo, lo **empujas**. Lo lejos que vuele depende de la **efectividad de tipos** Pokémon.

- 🔥 Empujes basados en efectividad de tipos: **2×** (slam, 2 casillas) · **1×** (empuje, 1 casilla) · **½×** (¡rebotas tú!) · **0×** (sin efecto).
- 🎱 Empujes en **cascada**: las piezas chocan entre sí como billar y pueden encadenar varios ring-outs con una sola carga.
- 👑 Cada equipo tiene un **Campeón**. Si lo sacas del ring, ganas la partida.
- 🔍 Inspector con el perfil de sumo de cada Pokémon y previsualización del empuje al pasar el cursor.
- 📜 Registro de batalla y panel de KOs (ring-outs) por bando.

## 📖 La historia

Sobre la arcilla del **dohyō**, bajo una lluvia de pétalos, dos colosales dragones legendarios miden sus fuerzas: el blanco **Reshiram** 🤍 y el negro **Zekrom** 🖤, cada uno acompañado de cuatro guerreros de su confianza. Aquí no se gana con golpes, sino con **empuje, posición y dominio de los tipos**. El primero que fuerce al 👑 Campeón rival a pisar fuera del ring se alza como vencedor del torneo. Defiende al tuyo… y no te dejes acorralar.

## 🎮 Cómo se juega

| Acción | Cómo |
| --- | --- |
| **Seleccionar pieza** | Haz clic en uno de tus Pokémon (el del turno activo) |
| **Cargar / moverse** | Clic en una casilla **adyacente** (cardinal): vacía → te mueves; con enemigo → empuje de sumo |
| **Previsualizar empuje** | Pasa el cursor sobre una casilla enemiga para ver el resultado en el Inspector |
| **Deseleccionar** | Vuelve a hacer clic sobre la pieza seleccionada |
| **Nueva partida** | Botón **↻ New Match** (arriba a la derecha) |

> Recuerda: empujar con efectividad **½×** te hace **rebotar**, y si estás contra el borde puedes auto-eliminarte. ¡Cuidado dónde te plantas!

## 📸 Capturas

| En partida | Acción |
| --- | --- |
| <img src="docs/screenshots/02-play.png" width="400"> | <img src="docs/screenshots/03-action.png" width="400"> |

## ▶️ Jugar

**Online:** 👉 **[gavilanbe.github.io/pokechess](https://gavilanbe.github.io/pokechess/)**

**En local** (no necesita build ni dependencias):

```bash
python3 -m http.server 8000
```

Luego abre **http://localhost:8000** en tu navegador. (O simplemente abre `index.html` directamente.)

## 🛠️ Bajo el capó

- **JavaScript puro (vanilla)**, sin frameworks ni paso de build.
- **HTML + CSS** con CSS Grid para el tablero 5×5 y animaciones (cargas, KOs voladores, texto de combate flotante, pétalos cayendo).
- **Tabla de tipos completa** (18 tipos) que calcula la efectividad atacante-vs-defensor para decidir la fuerza del empuje.
- **Empujes en cascada recursivos**: una carga puede arrastrar a varias piezas en fila y provocar ring-outs encadenados.
- **Sprites icono** de [Pokémon Showdown](https://play.pokemonshowdown.com/) servidos por CDN (icon-sheet posicionado por número de Pokédex).
- Roster de gen-5: Reshiram, Zekrom, Beartic, Galvantula, Serperior, Excadrill, Chandelure, Samurott, Mienshao y Krookodile.

## 📦 Créditos

Publicado por [@gavilanbe](https://github.com/gavilanbe). 🎮

## 📄 Licencia

[MIT](LICENSE)
