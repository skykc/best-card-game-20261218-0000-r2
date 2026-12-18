// Otak rival: menilai setiap langkah legal dengan menimbang hasil
// simulasi menurut habits rivalnya. Panel intent memakai penilaian yang
// sama — yang ditelegrafkan adalah langkah yang benar-benar akan diambil
// rival bila papan tidak berubah. Memblokirnya sungguh mengubah rencananya.

import { legalMoves, simulateMove, evaluate, cardDef, emptyCells } from "../rules/engine.js";
import { neighborsOf, cellName } from "../rules/combos.js";
import { counters, motifName, counteredBy } from "../data/motifs.js";

function positionalBonus(cell, weights) {
  const center = [5, 6, 9, 10].includes(cell) ? weights.center : 0;
  const corner = [0, 3, 12, 15].includes(cell) ? weights.corner : 0;
  return center + corner;
}

/** Seberapa besar langkah ini menyakiti rencana combo lawan berikutnya. */
function blockValue(state, side, cell) {
  const other = side === "player" ? "rival" : "player";
  // Sel yang dikelilingi dua+ sel lawan bermotif sama adalah sel penyelesaian.
  const around = neighborsOf(cell)
    .map((n) => state.board[n])
    .filter((c) => c && c.side === other);
  if (around.length < 2) return 0;
  const counts = {};
  for (const c of around) counts[c.motif] = (counts[c.motif] ?? 0) + 1;
  const best = Math.max(...Object.values(counts));
  return best >= 2 ? best * 2.2 : 0;
}

function counterValue(state, side, motif, cell) {
  const other = side === "player" ? "rival" : "player";
  let v = 0;
  for (const n of neighborsOf(cell)) {
    const nb = state.board[n];
    if (!nb || nb.side !== other) continue;
    if (counters(motif, nb.motif) && !nb.anchor) v += 2;
    if (counters(nb.motif, motif)) v -= 1.6; // jangan parkir di mulut counter
  }
  return v;
}

/**
 * Nilai satu langkah dari sudut pandang `side` dengan bobot habits.
 * Mengembalikan rincian supaya intent/hint bisa menjelaskan alasannya.
 */
export function scoreMove(state, side, move, weights) {
  const entry = state[side].hand[move.handIndex];
  const def = cardDef(entry);
  const before = evaluate(state);
  const { state: after, events, evaluation: afterEv } = simulateMove(
    state,
    side,
    move.handIndex,
    move.cell,
  );
  const other = side === "player" ? "rival" : "player";
  const myGain = afterEv[side].total - before[side].total;
  const theirLoss = before[other].total - afterEv[other].total;
  const comboEvents = events.filter((e) => e.type === "combo");
  const comboGain = comboEvents.reduce(
    (s, e) => s + (afterEv[side].combos.find((c) => c.comboId === e.comboId)?.points ?? 0),
    0,
  );
  const block = blockValue(state, side, move.cell);
  const counter = counterValue(state, side, entry.motif, move.cell);
  const cheap = Math.max(0, 4 - def.cost) * 0.55;
  const position = positionalBonus(move.cell, weights);
  let mimic = 0;
  if (weights.mimic > 0 && state.lastPlayerMotif) {
    // Peniru: mainkan motif yang meng-counter motif terakhir pemain,
    // atau motif yang sama persis untuk mencuri polanya.
    if (counters(entry.motif, state.lastPlayerMotif)) mimic = 2.4;
    else if (entry.motif === state.lastPlayerMotif) mimic = 1.4;
  }
  const threadAfter = after[side].thread;
  const total =
    myGain * weights.score +
    theirLoss * 0.8 +
    comboGain * (weights.combo - 1) * 0.55 +
    block * weights.block +
    counter * weights.counter +
    cheap * weights.cheap +
    position +
    mimic * weights.mimic +
    threadAfter * 0.06;
  return {
    move,
    entry,
    def,
    total,
    myGain,
    theirLoss,
    comboEvents,
    block,
    counter,
    cheap,
    position,
    mimic,
    threadAfter,
    after,
  };
}

/** Langkah terbaik rival + alasan terbaca untuk panel intent. */
export function chooseRivalMove(state, rival) {
  const moves = legalMoves(state, "rival");
  if (moves.length === 0) return null;
  let best = null;
  for (const move of moves) {
    const scored = scoreMove(state, "rival", move, rival.weights);
    if (!best || scored.total > best.total) best = scored;
  }
  return { ...best, reason: explainRivalMove(state, rival, best) };
}

export function explainRivalMove(state, rival, scored) {
  const cell = cellName(scored.move.cell);
  const motif = motifName(scored.entry.motif);
  if (scored.comboEvents.length > 0) {
    return `${rival.name} akan menyelesaikan combo ${scored.comboEvents[0].text.split("!")[0].replace("COMBO ", "")} dengan ${motif} di ${cell}. Blokir sel itu sekarang!`;
  }
  if (scored.block >= 4 && rival.habit === "blocker") {
    return `${rival.name} mengincar ${cell} untuk memblokir pola combomu. Siapkan ancaman kedua.`;
  }
  if (scored.counter >= 2) {
    return `${motif} di ${cell} akan meng-counter kartumu di sebelahnya (+2 per tetangga).`;
  }
  if (rival.habit === "hoarder" && scored.def.cost <= 1) {
    return `${rival.name} main murah dulu (${scored.def.name}) sambil menimbun benang untuk akhir kain.`;
  }
  if (rival.habit === "mimic" && scored.mimic > 0) {
    return `${rival.name} meniru motif terakhirmu dan memutarnya jadi counter di ${cell}.`;
  }
  if ([5, 6, 9, 10].includes(scored.move.cell)) {
    return `${rival.name} merebut jantung kain di ${cell} dengan ${motif} ${scored.def.value}.`;
  }
  return `${rival.name} berencana menaruh ${scored.def.name} (${motif} ${scored.def.value}) di ${cell}.`;
}

/** Ancaman combo pemain yang bisa diselesaikan giliran ini (untuk AI blok). */
export function threateningCells(state, side) {
  const cells = new Set();
  for (const move of legalMoves(state, side)) {
    const { events } = simulateMove(state, side, move.handIndex, move.cell);
    if (events.some((e) => e.type === "combo")) cells.add(move.cell);
  }
  return cells;
}

export { emptyCells, counteredBy };
