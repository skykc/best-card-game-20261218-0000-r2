// Mesin pertandingan satu kain: giliran bergantian menaruh satu kartu ke
// kain bersama 4x4. Selesaikan combo sendiri ATAU blokir pola telegraf
// rival — satu kartu tidak bisa keduanya. Itulah seluruh permainannya,
// dan seluruh kedalamannya: roda counter lima motif, 18 combo bernama,
// benang yang dimakan kartu kuat dan dikembalikan combo, serta pewarna
// untuk jurus motif (ganti motif kartu di tangan / buka sel terkunci).

import { CARD_BY_ID, starterDeckIds, rivalDeckIds } from "../data/cards.js";
import { counters, motifName } from "../data/motifs.js";
import { detectCombos, neighborsOf, cellName } from "./combos.js";

export const HAND_SIZE = 5;
export const MAX_THREAD = 14;
export const MAX_DYE = 8;
export const COUNTER_BONUS = 2;

// RNG deterministik (mulberry32) supaya playtest dan screenshot stabil.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(ids, rng) {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function handCard(cardId) {
  const def = CARD_BY_ID[cardId];
  return { cardId, motif: def.motif, dyed: false };
}

/**
 * Buat state pertandingan baru.
 * opts: { cloth, clothIndex, playerDeckIds, relics, supply, seed, mercyThread }
 */
export function createMatch(opts) {
  const rng = makeRng(opts.seed ?? 12345);
  const cloth = opts.cloth;
  const relics = opts.relics ?? {};
  const supply = opts.supply ?? {};
  const handSize = HAND_SIZE + (relics["hand-size"] ? 1 : 0);

  const playerDeck = shuffle(opts.playerDeckIds ?? starterDeckIds(), rng);
  const rivalDeck = shuffle(rivalDeckIds(opts.clothIndex ?? 0), rng);

  const state = {
    cloth,
    clothIndex: opts.clothIndex ?? 0,
    board: Array(16).fill(null),
    locked: new Set(cloth.locked ?? []),
    turn: "player",
    turnCount: 0,
    over: false,
    winner: null,
    handSize,
    relics,
    player: {
      deck: playerDeck,
      hand: [],
      thread: Math.min(MAX_THREAD, cloth.startThread + (relics["thread-start"] ? 3 : 0) + (supply.thread ?? 0) + (opts.mercyThread ?? 0)),
      dye: Math.min(MAX_DYE, cloth.startDye + (relics["dye-start"] ? 2 : 0) + (supply.dye ?? 0)),
      discard: [],
    },
    rival: {
      deck: rivalDeck,
      hand: [],
      thread: Math.min(MAX_THREAD, cloth.startThread + 1),
      dye: cloth.startDye,
      discard: [],
    },
    comboFired: new Set(),
    lastMove: null,
    lastPlayerMotif: null,
    log: [],
  };
  drawUpTo(state, "player");
  drawUpTo(state, "rival");
  return state;
}

export function drawUpTo(state, side) {
  const p = state[side];
  const target = side === "player" ? state.handSize : HAND_SIZE;
  while (p.hand.length < target && p.deck.length > 0) {
    p.hand.push(handCard(p.deck.pop()));
  }
}

export function cloneState(state) {
  return {
    ...state,
    board: state.board.map((c) => (c ? { ...c } : null)),
    locked: new Set(state.locked),
    player: {
      ...state.player,
      deck: [...state.player.deck],
      hand: state.player.hand.map((h) => ({ ...h })),
      discard: [...state.player.discard],
    },
    rival: {
      ...state.rival,
      deck: [...state.rival.deck],
      hand: state.rival.hand.map((h) => ({ ...h })),
      discard: [...state.rival.discard],
    },
    comboFired: new Set(state.comboFired),
    lastMove: state.lastMove ? { ...state.lastMove } : null,
    log: [...state.log],
  };
}

export function emptyCells(state) {
  const out = [];
  state.board.forEach((cell, i) => {
    if (!cell && !state.locked.has(i)) out.push(i);
  });
  return out;
}

export function cardDef(handEntry) {
  return CARD_BY_ID[handEntry.cardId];
}

export function canAfford(state, side, handIndex) {
  const entry = state[side].hand[handIndex];
  if (!entry) return false;
  return cardDef(entry).cost <= state[side].thread;
}

/** Semua langkah legal satu pihak: [{ handIndex, cell }] */
export function legalMoves(state, side) {
  const cells = emptyCells(state);
  const moves = [];
  state[side].hand.forEach((entry, handIndex) => {
    if (cardDef(entry).cost > state[side].thread) return;
    for (const cell of cells) moves.push({ handIndex, cell });
  });
  return moves;
}

/** Nilai efektif satu sel di papan (modifier kain + bonus permanen). */
export function cellValue(state, i) {
  const cell = state.board[i];
  if (!cell) return 0;
  let v = cell.value + (cell.bonus ?? 0);
  if (state.cloth.doubleMotif && cell.motif === state.cloth.doubleMotif) v *= 2;
  return v;
}

/**
 * Skor lengkap kedua pihak + rincian untuk layar akhir kain.
 * Poin = nilai sel + bonus counter tetangga + poin combo aktif.
 */
export function evaluate(state) {
  const sides = {};
  for (const side of ["player", "rival"]) {
    const other = side === "player" ? "rival" : "player";
    let base = 0;
    let counterPts = 0;
    let cells = 0;
    const motifCounts = {};
    state.board.forEach((cell, i) => {
      if (!cell || cell.side !== side) return;
      cells += 1;
      base += cellValue(state, i);
      motifCounts[cell.motif] = (motifCounts[cell.motif] ?? 0) + 1;
      for (const n of neighborsOf(i)) {
        const nb = state.board[n];
        if (nb && nb.side === other && counters(cell.motif, nb.motif) && !nb.anchor) {
          counterPts += COUNTER_BONUS;
        }
      }
    });
    const combos = detectCombos(state.board, side);
    const comboPts = combos.reduce((s, c) => s + c.points, 0);
    sides[side] = {
      base,
      counterPts,
      comboPts,
      combos,
      cells,
      motifCounts,
      total: base + counterPts + comboPts,
    };
  }
  return sides;
}

export function scoreDiff(state) {
  const ev = evaluate(state);
  return ev.player.total - ev.rival.total;
}

function firstEmptyCell(state, preferNear = null) {
  const cells = emptyCells(state);
  if (cells.length === 0) return null;
  if (preferNear !== null) {
    const near = neighborsOf(preferNear).filter((i) => cells.includes(i));
    if (near.length > 0) return near[0];
  }
  // kunci sel tengah dulu — paling mengganggu, paling terasa
  const order = [5, 6, 9, 10, 1, 2, 4, 7, 8, 11, 13, 14, 0, 3, 12, 15];
  return order.find((i) => cells.includes(i)) ?? cells[0];
}

/**
 * Terapkan satu langkah. Mengembalikan daftar kejadian untuk log/fx:
 * [{ type:'place'|'combo'|'ability'|'lock'|'unlock'|'counter', text, ... }]
 * State dimutasi; panggil cloneState dulu bila butuh snapshot (undo/AI).
 */
export function applyMove(state, side, handIndex, cellIndex) {
  const events = [];
  const p = state[side];
  const entry = p.hand[handIndex];
  if (!entry) return events;
  const def = cardDef(entry);
  if (state.board[cellIndex] || state.locked.has(cellIndex)) return events;
  if (def.cost > p.thread) return events;

  p.thread -= def.cost;
  p.hand.splice(handIndex, 1);
  const placed = {
    side,
    cardId: entry.cardId,
    name: def.name,
    motif: entry.motif,
    value: def.value,
    bonus: 0,
    anchor: def.ability === "anchor",
    dyed: entry.dyed,
  };
  state.board[cellIndex] = placed;
  state.turnCount += 1;
  state.lastMove = { side, cell: cellIndex, motif: entry.motif, name: def.name };
  if (side === "player") state.lastPlayerMotif = entry.motif;

  events.push({
    type: "place",
    side,
    cell: cellIndex,
    motif: entry.motif,
    text: `${def.name} (${motifName(entry.motif)} ${def.value}) ditaruh di ${cellName(cellIndex)}.`,
  });

  // Bonus counter langsung terasa: pewarna bertambah saat men-counter.
  let counterHits = 0;
  for (const n of neighborsOf(cellIndex)) {
    const nb = state.board[n];
    if (nb && nb.side !== side && counters(entry.motif, nb.motif) && !nb.anchor) {
      counterHits += 1;
    }
  }
  if (counterHits > 0) {
    p.dye = Math.min(MAX_DYE, p.dye + 1);
    events.push({
      type: "counter",
      side,
      cell: cellIndex,
      text: `${motifName(entry.motif)} meng-counter ${counterHits} tetangga rival: +${counterHits * COUNTER_BONUS} poin, +1 pewarna.`,
    });
  }

  // Kemampuan kartu saat ditaruh.
  switch (def.ability) {
    case "thread":
      p.thread = Math.min(MAX_THREAD, p.thread + 2);
      events.push({ type: "ability", side, cell: cellIndex, text: `${def.name}: +2 benang.` });
      break;
    case "dye":
      p.dye = Math.min(MAX_DYE, p.dye + 1);
      events.push({ type: "ability", side, cell: cellIndex, text: `${def.name}: +1 pewarna.` });
      break;
    case "boost": {
      let boosted = 0;
      for (const n of neighborsOf(cellIndex)) {
        const nb = state.board[n];
        if (nb && nb.side === side) {
          nb.bonus = (nb.bonus ?? 0) + 1;
          boosted += 1;
        }
      }
      if (boosted > 0) {
        events.push({ type: "ability", side, cell: cellIndex, text: `${def.name}: ${boosted} tetangga kawan +1 nilai.` });
      }
      break;
    }
    case "wax": {
      const target = firstEmptyCell(state, cellIndex);
      if (target !== null) {
        state.locked.add(target);
        events.push({ type: "lock", side, cell: target, text: `Lilin menutup sel ${cellName(target)}.` });
      }
      break;
    }
    case "unravel": {
      const lockedCells = [...state.locked];
      if (lockedCells.length > 0) {
        const target = lockedCells[0];
        state.locked.delete(target);
        events.push({ type: "unlock", side, cell: target, text: `${def.name} membuka kunci sel ${cellName(target)}.` });
      }
      break;
    }
    case "echo": {
      const same = state.board.filter(
        (c) => c && c.side === side && c.motif === entry.motif,
      ).length;
      const gain = Math.max(0, same - 1);
      if (gain > 0) {
        placed.bonus = (placed.bonus ?? 0) + gain;
        events.push({ type: "ability", side, cell: cellIndex, text: `Gema ${motifName(entry.motif)}: +${gain} nilai.` });
      }
      break;
    }
    default:
      break;
  }

  // Combo yang baru terbentuk: efek resource hanya sekali per instance.
  const combosNow = detectCombos(state.board, side);
  for (const combo of combosNow) {
    if (state.comboFired.has(combo.key)) continue;
    if (!combo.cells.includes(cellIndex) && combo.comboId !== "kain-penuh") continue;
    state.comboFired.add(combo.key);
    if (combo.thread > 0) p.thread = Math.min(MAX_THREAD, p.thread + combo.thread);
    if (combo.dye > 0) p.dye = Math.min(MAX_DYE, p.dye + combo.dye);
    if (combo.effect === "boost-line") {
      for (const i of combo.cells) {
        if (state.board[i]) state.board[i].bonus = (state.board[i].bonus ?? 0) + 1;
      }
    }
    if (combo.effect === "lock") {
      const target = firstEmptyCell(state, cellIndex);
      if (target !== null) state.locked.add(target);
    }
    events.push({
      type: "combo",
      side,
      cell: cellIndex,
      comboId: combo.comboId,
      cells: combo.cells,
      text: `COMBO ${combo.name}! +${combo.points} poin${combo.thread ? `, +${combo.thread} benang` : ""}${combo.dye ? `, +${combo.dye} pewarna` : ""}.`,
    });
  }

  drawUpTo(state, side);
  return events;
}

/** Jurus pewarna: ganti motif kartu di tangan (biaya 1 pewarna). */
export function dyeHandCard(state, side, handIndex, newMotif) {
  const p = state[side];
  const entry = p.hand[handIndex];
  if (!entry || p.dye < 1 || entry.motif === newMotif) return false;
  p.dye -= 1;
  entry.motif = newMotif;
  entry.dyed = true;
  return true;
}

/** Jurus pewarna: buka sel terkunci (biaya 1 pewarna). */
export function dyeUnlockCell(state, side, cellIndex) {
  const p = state[side];
  if (p.dye < 1 || !state.locked.has(cellIndex)) return false;
  p.dye -= 1;
  state.locked.delete(cellIndex);
  return true;
}

/** Awal giliran: benang mengalir masuk supaya tidak pernah benar-benar macet. */
export function startTurn(state, side) {
  const p = state[side];
  let income = 2;
  if (side === "player" && state.relics["thread-income"]) income += 1;
  p.thread = Math.min(MAX_THREAD, p.thread + income);
  drawUpTo(state, side);
  return income;
}

export function isClothOver(state) {
  if (emptyCells(state).length === 0) return true;
  const playerStuck = legalMoves(state, "player").length === 0 && state.player.hand.length === 0;
  const rivalStuck = legalMoves(state, "rival").length === 0 && state.rival.hand.length === 0;
  return playerStuck && rivalStuck;
}

export function finishCloth(state) {
  const ev = evaluate(state);
  state.over = true;
  if (ev.player.total > ev.rival.total) state.winner = "player";
  else if (ev.rival.total > ev.player.total) state.winner = "rival";
  else state.winner = "draw";
  return ev;
}

/** Simulasi cepat satu langkah di salinan state, untuk AI dan hint. */
export function simulateMove(state, side, handIndex, cellIndex) {
  const copy = cloneState(state);
  const events = applyMove(copy, side, handIndex, cellIndex);
  return { state: copy, events, evaluation: evaluate(copy) };
}
