/* ===========================================================
   PokéChess — TYPE SUMO
   ===========================================================
   ONE-LINE PITCH
   Two teams of 5 Pokémon stand on a 5×5 dohyō (sumo ring).
   On your turn you CHARGE into an adjacent tile. If an enemy
   is there, you push them — but how far they go depends on
   Pokémon-type effectiveness. Push them OFF the ring and they
   are KO'd. Take out the enemy 👑 Champion to win.

   PUSH RULES (the soul of the game)
   - 0×  no effect ........ you wasted your charge
   - ½×  not very effective you BOUNCE BACK 1 tile (and KO yourself if cornered!)
   - 1×  normal ........... target slides 1 tile
   - 2×  super effective .. target slides 2 tiles
   Pushes CASCADE: if your target slams into a third piece, that
   piece slides too. Edges of the ring are deadly — chain pushes
   can ring-out two pieces with one charge.

   The strategic core is:
   - Positioning (don't get cornered)
   - Type matchups (don't charge a Fire type into Water)
   - Lateral juke (sidestep into a better matchup)
   - Champion defense (your 👑 must not get ring-out'd)
   =========================================================== */


// ----- Sprites: Pokémon Showdown PC-box icon sheet
// Pixel-art icons (40×30 each) in a 12-col grid keyed by Pokédex number.
// Formula matches Showdown's own getPokemonIcon():
//   left = -(num % 12) * 40
//   top  = -floor(num/12) * 30
const ICON_SHEET = 'https://play.pokemonshowdown.com/sprites/pokemonicons-sheet.png?v21';
const ICON_W = 40, ICON_H = 30;

// Pokédex numbers (gen-5 roster)
const DEX = {
  beartic:    614,
  galvantula: 596,
  serperior:  497,
  excadrill:  530,
  reshiram:   643,
  chandelure: 609,
  samurott:   503,
  zekrom:     644,
  mienshao:   620,
  krookodile: 553,
};

function iconStyle(name) {
  const num = DEX[name] || 0;
  const left = -(num % 12) * ICON_W;
  const top  = -Math.floor(num / 12) * ICON_H;
  return {
    backgroundImage: `url('${ICON_SHEET}')`,
    backgroundPosition: `${left}px ${top}px`,
    backgroundRepeat: 'no-repeat',
    width: `${ICON_W}px`,
    height: `${ICON_H}px`,
    imageRendering: 'pixelated',
  };
}
function applyIcon(el, name, scale = 1) {
  const s = iconStyle(name);
  el.style.backgroundImage = s.backgroundImage;
  el.style.backgroundPosition = s.backgroundPosition;
  el.style.backgroundRepeat = s.backgroundRepeat;
  el.style.width = s.width;
  el.style.height = s.height;
  el.style.imageRendering = s.imageRendering;
  if (scale !== 1) {
    el.style.transform = `scale(${scale})`;
    el.style.transformOrigin = 'center';
  }
}


// ----- Type chart (attacker vs defender) -----
const TYPE_CHART = {
  normal:   { rock: 0.5, ghost: 0,   steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2,   water: 0.5, grass: 0.5, ground: 2, rock: 2,  dragon: 0.5 },
  electric: { water: 2,  electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2,  grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2,  ice: 0.5, ground: 2,  flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2,  poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2,  poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2,   electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

function effectiveness(atkType, defTypes) {
  let m = 1;
  const chart = TYPE_CHART[atkType] || {};
  for (const dt of defTypes) {
    if (chart[dt] !== undefined) m *= chart[dt];
  }
  return m;
}

// Push power tier from effectiveness multiplier.
//   { force: 2 | 1 | 0, bounceback: bool, immune: bool }
function pushPower(eff) {
  if (eff === 0) return { force: 0, bounceback: false, immune: true,  label: 'No effect!' };
  if (eff >= 2)  return { force: 2, bounceback: false, immune: false, label: 'Super effective!' };
  if (eff >= 1)  return { force: 1, bounceback: false, immune: false, label: 'Normal push' };
  return            { force: 0, bounceback: true,  immune: false, label: 'Bounced back!' };
}


// ----- Roster -----
const ROSTER = {
  white: [
    { name: 'beartic',    label: 'Beartic',    atkType: 'ice',     defTypes: ['ice'] },
    { name: 'galvantula', label: 'Galvantula', atkType: 'bug',     defTypes: ['bug','electric'] },
    { name: 'reshiram',   label: 'Reshiram',   atkType: 'dragon',  defTypes: ['dragon','fire'], champion: true },
    { name: 'serperior',  label: 'Serperior',  atkType: 'grass',   defTypes: ['grass'] },
    { name: 'excadrill',  label: 'Excadrill',  atkType: 'ground',  defTypes: ['ground','steel'] },
  ],
  black: [
    { name: 'chandelure', label: 'Chandelure', atkType: 'fire',     defTypes: ['ghost','fire'] },
    { name: 'samurott',   label: 'Samurott',   atkType: 'water',    defTypes: ['water'] },
    { name: 'zekrom',     label: 'Zekrom',     atkType: 'dragon',   defTypes: ['dragon','electric'], champion: true },
    { name: 'mienshao',   label: 'Mienshao',   atkType: 'fighting', defTypes: ['fighting'] },
    { name: 'krookodile', label: 'Krookodile', atkType: 'ground',   defTypes: ['ground','dark'] },
  ],
};


// ----- State -----
const SIZE = 5;
let state;
let busy = false;

function makePiece(color, def, r, c) {
  return {
    color, name: def.name, label: def.label,
    atkType: def.atkType, defTypes: def.defTypes.slice(),
    champion: !!def.champion,
    r, c,
    id: `${color}-${def.name}-${Math.random().toString(36).slice(2,7)}`,
  };
}

function initialState() {
  const board = Array.from({length: SIZE}, () => Array(SIZE).fill(null));
  // Place Black on row 0 (top), White on row 4 (bottom)
  ROSTER.black.forEach((def, i) => {
    const p = makePiece('black', def, 0, i);
    board[0][i] = p;
  });
  ROSTER.white.forEach((def, i) => {
    const p = makePiece('white', def, SIZE - 1, i);
    board[SIZE - 1][i] = p;
  });
  return {
    board,
    turn: 'white',
    selected: null,
    validMoves: [],
    lastMove: null,
    koWhite: [],   // White pieces that lost (Black scored)
    koBlack: [],   // Black pieces that lost (White scored)
    winner: null,
    log: [],
    turnCount: 1,
  };
}


// ----- Geometry / moves -----
const inBounds = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

// 4-directional adjacency (cardinal); diagonals would muddy push physics
const DIRS = [
  { dr: -1, dc: 0, name: 'up',    arrow: '↑' },
  { dr:  1, dc: 0, name: 'down',  arrow: '↓' },
  { dr:  0, dc: -1, name: 'left', arrow: '←' },
  { dr:  0, dc:  1, name: 'right',arrow: '→' },
];

function getDirBetween(fromR, fromC, toR, toC) {
  return DIRS.find(d => fromR + d.dr === toR && fromC + d.dc === toC) || null;
}

// All possible charges for a piece: 4 adjacent cells if in bounds.
function chargeOptions(piece) {
  const opts = [];
  for (const d of DIRS) {
    const nr = piece.r + d.dr, nc = piece.c + d.dc;
    if (!inBounds(nr, nc)) continue;
    const tgt = state.board[nr][nc];
    if (tgt && tgt.color === piece.color) continue; // can't charge ally
    opts.push({ r: nr, c: nc, dir: d, target: tgt });
  }
  return opts;
}


// ----- Cascade slide is defined below executeCharge -----


// ----- Execute a charge -----
async function executeCharge(fromR, fromC, toR, toC) {
  const piece = state.board[fromR][fromC];
  if (!piece) return;
  const dir = getDirBetween(fromR, fromC, toR, toC);
  if (!dir) return;

  busy = true;
  state.selected = null;
  state.validMoves = [];

  const target = state.board[toR][toC];

  // Case 1: empty tile → simple step
  if (!target) {
    state.board[fromR][fromC] = null;
    state.board[toR][toC] = piece;
    piece.r = toR; piece.c = toC;
    state.lastMove = { fromR, fromC, toR, toC };
    logLine(piece.color, `${piece.label} steps ${dir.arrow}`);
    render();
    animatePiece(piece, `charging-${dir.name}`);
    await wait(280);
    endTurn();
    return;
  }

  // Case 2: enemy tile → sumo combat
  const eff = effectiveness(piece.atkType, target.defTypes);
  const pp = pushPower(eff);

  if (pp.immune) {
    // No effect: charger stays put, turn used
    state.lastMove = { fromR, fromC, toR, toC };
    logLine(piece.color, `${piece.label} charges ${target.label} → <span class="ko">NO EFFECT</span>`);
    popText(toR, toC, 'No effect!', 'immune');
    animatePiece(target, 'shaking');
    render();
    await wait(700);
    endTurn();
    return;
  }

  if (pp.bounceback) {
    const backR = fromR - dir.dr, backC = fromC - dir.dc;
    const cantRetreat = !inBounds(backR, backC) || state.board[backR][backC];

    if (cantRetreat && !inBounds(backR, backC)) {
      // Self ring-out: the charger flies off the back of the ring
      const dirOut = DIRS.find(d => d.dr === -dir.dr && d.dc === -dir.dc).name;
      piece.koFromR = fromR;
      piece.koFromC = fromC;
      piece.koDir = dirOut;
      state.board[fromR][fromC] = null;
      piece.r = -1; piece.c = -1;
      const list = piece.color === 'white' ? state.koWhite : state.koBlack;
      list.push(piece);
      logLine(piece.color, `${piece.label} bounced off ${target.label} and <span class="ko">FELL OFF THE RING</span>!`);
      popText(fromR, fromC, 'Ring-OUT!', 'ko');
      if (piece.champion) state.winner = piece.color === 'white' ? 'black' : 'white';
      state.lastMove = { fromR, fromC, toR, toC };
      render();
      queueKOAnimation(piece, { name: dirOut });
      await wait(900);
      if (state.winner) { showVictory(); return; }
      endTurn();
      return;
    }

    if (cantRetreat) {
      // Pinned against another piece — charger stays put
      logLine(piece.color, `${piece.label} bounces off ${target.label} but is wedged in place`);
      popText(toR, toC, 'Not very effective…', 'weak');
      state.lastMove = { fromR, fromC, toR, toC };
      render();
      animatePiece(target, 'shaking');
      await wait(800);
      endTurn();
      return;
    }

    // Standard bounceback: charger retreats one tile
    state.board[fromR][fromC] = null;
    state.board[backR][backC] = piece;
    piece.r = backR; piece.c = backC;
    logLine(piece.color, `${piece.label} bounces back off ${target.label}`);
    state.lastMove = { fromR, fromC, toR, toC };
    render();
    popText(toR, toC, 'Not very effective…', 'weak');
    animatePiece(target, 'shaking');
    await wait(800);
    endTurn();
    return;
  }

  // pp.force is 1 or 2 → push target with that momentum
  const koList = [];
  cascadeSlide(target, dir.dr, dir.dc, pp.force, koList);

  // Move charger 1 step forward into target's old square (which is now empty)
  // unless someone else got pushed into it (rare but possible if cascade)
  if (state.board[toR][toC] === null) {
    state.board[fromR][fromC] = null;
    state.board[toR][toC] = piece;
    piece.r = toR; piece.c = toC;
  }

  // Record KOs
  for (const ko of koList) {
    const list = ko.color === 'white' ? state.koWhite : state.koBlack;
    list.push(ko);
    if (ko.champion) state.winner = ko.color === 'white' ? 'black' : 'white';
  }

  state.lastMove = { fromR, fromC, toR, toC };
  const effLabel = pp.force === 2 ? `<span class="super">SUPER EFFECTIVE</span>` : 'pushed';
  const koTxt = koList.length
    ? ` · <span class="ko">RING-OUT: ${koList.map(k => k.label).join(', ')}</span>`
    : '';
  logLine(piece.color, `${piece.label} ${pp.force === 2 ? 'SLAMS' : 'shoves'} ${target.label} ${dir.arrow} ${effLabel}${koTxt}`);

  // Effects
  popText(toR, toC, pp.force === 2 ? 'Super effective!' : 'Push!', pp.force === 2 ? 'super' : 'normal');
  render();
  animatePiece(piece, `charging-${dir.name}`);
  if (target.r >= 0) animatePiece(target, 'shaking');
  for (const ko of koList) {
    queueKOAnimation(ko, dir);
  }

  await wait(850);
  if (state.winner) { showVictory(); return; }
  endTurn();
}

function endTurn() {
  state.turn = state.turn === 'white' ? 'black' : 'white';
  if (state.turn === 'white') state.turnCount++;
  busy = false;
  clearInspector();
  render();
}


// ----- DOM refs -----
const $board = document.getElementById('board');
const $turn  = document.getElementById('turn');
const $log   = document.getElementById('log');
const $insp  = document.getElementById('inspector');
const $koWhite = document.getElementById('ko-white');
const $koBlack = document.getElementById('ko-black');
const $reset = document.getElementById('reset');
const $modal = document.getElementById('modal');
const $modalTitle = document.getElementById('modal-title');
const $modalBody  = document.getElementById('modal-body');
const $modalClose = document.getElementById('modal-close');
const $dohyoLabel = document.getElementById('dohyo-label');


// ----- Build the board DOM (called once) -----
function buildBoard() {
  $board.innerHTML = '';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (r === Math.floor(SIZE/2) && c === Math.floor(SIZE/2)) cell.classList.add('center');
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.addEventListener('click', onCellClick);
      cell.addEventListener('mouseenter', onCellHover);
      cell.addEventListener('mouseleave', onCellLeave);
      $board.appendChild(cell);
    }
  }
}

function cellEl(r, c) {
  if (r < 0 || c < 0) return null;
  return $board.children[r * SIZE + c];
}


// ----- Render full state -----
function render() {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = cellEl(r, c);
      // Wipe everything except center marker (handled in CSS via ::after)
      cell.innerHTML = '';
      cell.classList.remove('selected', 'last-from', 'last-to');
    }
  }
  if (state.lastMove) {
    const lm = state.lastMove;
    cellEl(lm.fromR, lm.fromC)?.classList.add('last-from');
    cellEl(lm.toR, lm.toC)?.classList.add('last-to');
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const p = state.board[r][c];
      if (p) renderPieceAt(cellEl(r, c), p);
    }
  }
  if (state.selected) {
    const sel = state.selected;
    cellEl(sel.r, sel.c)?.classList.add('selected');
    for (const m of state.validMoves) {
      const cell = cellEl(m.r, m.c);
      const hint = document.createElement('div');
      hint.className = 'hint-arrow ' + (m.target ? 'attack' : 'empty');
      hint.textContent = m.dir.arrow;
      cell.appendChild(hint);
    }
  }
  // Turn label
  $turn.textContent = state.winner
    ? (state.winner === 'white' ? '⚪ WHITE WINS' : '⚫ BLACK WINS')
    : (state.turn === 'white' ? "⚪ White's charge" : "⚫ Black's charge");
  $turn.className = 'turn ' + (state.turn === 'white' ? 'white-turn' : 'black-turn');
  // KO bins
  renderKOs();
  renderLog();
}

function renderPieceAt(cell, piece) {
  const wrap = document.createElement('div');
  wrap.className = 'piece ' + piece.color;
  wrap.dataset.id = piece.id;
  const sprite = document.createElement('div');
  sprite.className = 'sprite';
  applyIcon(sprite, piece.name);
  wrap.appendChild(sprite);
  // type dots
  const dots = document.createElement('div');
  dots.className = 'type-dots';
  for (const t of piece.defTypes) {
    const d = document.createElement('span');
    d.className = 'dot ' + t;
    dots.appendChild(d);
  }
  wrap.appendChild(dots);
  // champion crown
  if (piece.champion) {
    const cr = document.createElement('div');
    cr.className = 'crown';
    cr.textContent = '👑';
    wrap.appendChild(cr);
  }
  // name banner
  const name = document.createElement('div');
  name.className = 'name-banner';
  name.textContent = piece.label;
  wrap.appendChild(name);
  cell.appendChild(wrap);
}

function renderKOs() {
  $koWhite.innerHTML = '';
  $koBlack.innerHTML = '';
  const fillCap = (p, parent) => {
    const el = document.createElement('div');
    el.className = 'cap';
    el.title = p.label;
    applyIcon(el, p.name);
    parent.appendChild(el);
  };
  for (const p of state.koWhite) fillCap(p, $koWhite);
  for (const p of state.koBlack) fillCap(p, $koBlack);
}

function renderLog() {
  $log.innerHTML = '';
  for (const e of state.log) {
    const div = document.createElement('div');
    div.className = 'entry';
    div.innerHTML = e;
    $log.appendChild(div);
  }
  $log.scrollTop = $log.scrollHeight;
}


// ----- Effects -----
function popText(r, c, text, cls) {
  const cell = cellEl(r, c);
  if (!cell) return;
  const el = document.createElement('div');
  el.className = 'fx-text ' + (cls || '');
  el.textContent = text;
  // Position over the cell
  const rect = cell.getBoundingClientRect();
  const boardRect = $board.getBoundingClientRect();
  el.style.left = `${rect.left - boardRect.left + rect.width / 2}px`;
  el.style.top  = `${rect.top  - boardRect.top  + rect.height * 0.2}px`;
  $board.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

function animatePiece(piece, animClass) {
  // The piece may have just moved; locate its element by id post-render
  setTimeout(() => {
    const node = document.querySelector(`.piece[data-id="${piece.id}"]`);
    if (!node) return;
    node.classList.remove('charging-up','charging-down','charging-left','charging-right','shaking');
    void node.offsetWidth;
    node.classList.add(animClass);
  }, 0);
}

// KO'd piece flies off in the push direction. We render a temporary
// "ghost" sprite on the from-cell that animates outward, since the piece
// has been removed from the board state already.
function queueKOAnimation(piece, dir) {
  setTimeout(() => {
    // Build a temporary piece element at the last on-board location of the KO.
    // Because cascadeSlide updates state.board immediately, the cell where
    // they fell off is the cell they were in before being knocked off the edge.
    // We compute that by reversing dir from off-board to the last in-bounds cell.
    // But we lost their last position — easier: we render a ghost at the edge of the board.
    const ghost = document.createElement('div');
    ghost.className = 'piece ' + piece.color + ' ko-' + (piece.koDir || dir.name);
    ghost.style.position = 'absolute';
    ghost.style.pointerEvents = 'none';
    ghost.style.width = `${$board.clientWidth / SIZE * 0.92}px`;
    ghost.style.height = `${$board.clientWidth / SIZE * 0.92}px`;
    // Place at the edge nearest the push direction
    const sq = $board.clientWidth / SIZE;
    let r, c;
    if (piece.koDir === 'up')    { r = 0; c = guessEdgeCol(piece, dir); }
    else if (piece.koDir === 'down') { r = SIZE - 1; c = guessEdgeCol(piece, dir); }
    else if (piece.koDir === 'left') { r = guessEdgeRow(piece, dir); c = 0; }
    else                             { r = guessEdgeRow(piece, dir); c = SIZE - 1; }
    ghost.style.left = `${c * sq + sq * 0.04}px`;
    ghost.style.top  = `${r * sq + sq * 0.04}px`;
    const sprite = document.createElement('div');
    sprite.className = 'sprite';
    applyIcon(sprite, piece.name);
    ghost.appendChild(sprite);
    $board.appendChild(ghost);
    // KO sound effect (visual): pop text "RING-OUT"
    popText(r, c, `${piece.label} OUT!`, 'ko');
    setTimeout(() => ghost.remove(), 700);
  }, 0);
}

// We track where the KO'd piece WAS (the edge cell) by remembering it in
// state when it fell off. Simpler approach: stash position in piece.koFromR/C.
function guessEdgeCol(piece, dir) {
  // Stored fallback
  if (piece.koFromC !== undefined) return piece.koFromC;
  // Fall back to current/dir-based default
  return 0;
}
function guessEdgeRow(piece, dir) {
  if (piece.koFromR !== undefined) return piece.koFromR;
  return 0;
}


// ----- Interaction -----
function onCellClick(e) {
  if (busy || state.winner) return;
  const r = +e.currentTarget.dataset.r;
  const c = +e.currentTarget.dataset.c;
  const piece = state.board[r][c];

  if (state.selected) {
    if (state.selected.r === r && state.selected.c === c) {
      deselect();
      return;
    }
    const move = state.validMoves.find(m => m.r === r && m.c === c);
    if (move) {
      executeCharge(state.selected.r, state.selected.c, r, c);
      return;
    }
    if (piece && piece.color === state.turn) {
      selectPiece(r, c);
      return;
    }
    deselect();
    return;
  }
  if (piece && piece.color === state.turn) {
    selectPiece(r, c);
  } else if (piece) {
    showInspector(piece);
  }
}

function selectPiece(r, c) {
  const p = state.board[r][c];
  state.selected = { r, c };
  state.validMoves = chargeOptions(p);
  showInspector(p);
  render();
}
function deselect() {
  state.selected = null;
  state.validMoves = [];
  clearInspector();
  render();
}

function onCellHover(e) {
  if (busy) return;
  const r = +e.currentTarget.dataset.r;
  const c = +e.currentTarget.dataset.c;
  const piece = state.board[r][c];
  if (state.selected) {
    const m = state.validMoves.find(x => x.r === r && x.c === c);
    if (m && m.target) {
      const charger = state.board[state.selected.r][state.selected.c];
      showInspector(m.target, { charger });
      return;
    }
  }
  if (piece) showInspector(piece);
}
function onCellLeave() {
  if (state.selected) {
    const p = state.board[state.selected.r][state.selected.c];
    if (p) showInspector(p);
  }
}


// ----- Inspector -----
function showInspector(piece, opts = {}) {
  const { charger } = opts;
  const num = DEX[piece.name] || 0;
  const left = -(num % 12) * ICON_W;
  const top  = -Math.floor(num / 12) * ICON_H;
  let html = '';
  html += `<div class="head">`;
  html += `  <div class="ava-wrap"><div class="ava" style="background-image:url('${ICON_SHEET}');background-position:${left}px ${top}px;"></div></div>`;
  html += `  <div class="meta">`;
  html += `    <div class="name">${piece.label} ${piece.champion ? '👑' : ''}</div>`;
  html += `    <div class="role">${piece.color}</div>`;
  html += `    <div class="types">`;
  for (const t of piece.defTypes) html += `<span class="pill">${t}</span>`;
  html += `      <span class="pill atk">⚡ ${piece.atkType}</span>`;
  html += `    </div>`;
  html += `  </div>`;
  html += `</div>`;
  if (charger) {
    const eff = effectiveness(charger.atkType, piece.defTypes);
    const pp = pushPower(eff);
    let cls, verdict, sub;
    if (pp.immune) { cls = 'immune'; verdict = `NO EFFECT (0×)`; sub = `${charger.label} can't push ${piece.label}.`; }
    else if (pp.force === 2) { cls = 'super'; verdict = `SLAM! (${eff}×)`; sub = `${piece.label} slides 2 tiles. Possible ring-out!`; }
    else if (pp.force === 1) { cls = 'normal'; verdict = `Push (${eff}×)`; sub = `${piece.label} slides 1 tile.`; }
    else if (pp.bounceback)  { cls = 'weak'; verdict = `Bounce back (${eff}×)`; sub = `${charger.label} is pushed back. Beware ring-outs!`; }
    html += `<div class="preview">`;
    html += `  <div><b>${charger.label}</b> charges <b>${piece.label}</b></div>`;
    html += `  <div class="verdict ${cls}">${verdict}</div>`;
    html += `  <div>${sub}</div>`;
    html += `</div>`;
  }
  $insp.innerHTML = html;
}
function clearInspector() {
  $insp.innerHTML = `<div class="hint">Click a Pokémon to see its sumo profile. Hover an enemy tile to preview the push.</div>`;
}


// ----- Logging -----
function logLine(color, html) {
  const cls = color === 'white' ? 'w' : 'b';
  state.log.push(`<span class="${cls}">${state.turnCount}${color === 'white' ? '.' : '…'} ${html}</span>`);
}


// ----- KO tracking helpers -----
// Final cascadeSlide definition: same as above but stashes koFromR/koFromC
// for the KO animation. JS function-declaration hoisting makes this the one
// that actually runs (the earlier declaration is overwritten at parse time).
function cascadeSlide(piece, dr, dc, momentum, koList) {
  if (momentum <= 0) return;
  const nr = piece.r + dr, nc = piece.c + dc;
  if (!inBounds(nr, nc)) {
    const dirName = DIRS.find(d => d.dr === dr && d.dc === dc).name;
    piece.koFromR = piece.r;
    piece.koFromC = piece.c;
    piece.koDir = dirName;
    state.board[piece.r][piece.c] = null;
    piece.r = -1; piece.c = -1;
    koList.push(piece);
    return;
  }
  const occupant = state.board[nr][nc];
  if (occupant) {
    cascadeSlide(occupant, dr, dc, momentum, koList);
    if (state.board[nr][nc] === null) {
      state.board[piece.r][piece.c] = null;
      state.board[nr][nc] = piece;
      piece.r = nr; piece.c = nc;
      cascadeSlide(piece, dr, dc, momentum - 1, koList);
    }
    return;
  }
  state.board[piece.r][piece.c] = null;
  state.board[nr][nc] = piece;
  piece.r = nr; piece.c = nc;
  cascadeSlide(piece, dr, dc, momentum - 1, koList);
}


// ----- Win -----
function showVictory() {
  busy = true;
  setTimeout(() => {
    $modalTitle.textContent = state.winner === 'white' ? '⚪ WHITE TRIUMPHS' : '⚫ BLACK TRIUMPHS';
    const champ = state.winner === 'white' ? 'Reshiram' : 'Zekrom';
    const loser = state.winner === 'white' ? 'Zekrom' : 'Reshiram';
    $modalBody.innerHTML = `${champ} stands tall as the last 👑 in the dohyō.<br/>${loser} has been forced from the ring.`;
    $modal.classList.remove('hidden');
  }, 700);
}
$modalClose.addEventListener('click', () => { $modal.classList.add('hidden'); newGame(); });
$reset.addEventListener('click', () => { $modal.classList.add('hidden'); newGame(); });


// ----- Helpers -----
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }


// ----- Boot -----
function newGame() {
  state = initialState();
  busy = false;
  buildBoard();
  render();
  clearInspector();
}

newGame();
