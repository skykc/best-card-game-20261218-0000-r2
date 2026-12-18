// Deteksi 18 pola combo di kain 4x4.
// Sel papan: null atau { side, motif, value, bonus, cardId, anchor }.
// Combo hanya dihitung untuk sel milik satu pihak dengan motif sama
// (kecuali pasangan-ganda dan roda-lengkap yang memang campuran).

import { COMBOS, COMBO_BY_ID } from "../data/combos.js";
import { MOTIF_IDS } from "../data/motifs.js";

export const ROWS = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
];
export const COLS = [
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
];
export const DIAGS = [
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];
export const CORNERS = [0, 3, 12, 15];
export const CENTER4 = [5, 6, 9, 10];
export const EDGE_CELLS = [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15];

export function rowOf(i) {
  return Math.floor(i / 4);
}
export function colOf(i) {
  return i % 4;
}
export function cellName(i) {
  return `${"ABCD"[colOf(i)]}${rowOf(i) + 1}`;
}
export function neighborsOf(i) {
  const r = rowOf(i);
  const c = colOf(i);
  const out = [];
  if (r > 0) out.push(i - 4);
  if (r < 3) out.push(i + 4);
  if (c > 0) out.push(i - 1);
  if (c < 3) out.push(i + 1);
  return out;
}
export function diagNeighborsOf(i) {
  const r = rowOf(i);
  const c = colOf(i);
  const out = [];
  for (const dr of [-1, 1]) {
    for (const dc of [-1, 1]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) out.push(nr * 4 + nc);
    }
  }
  return out;
}

function owned(board, cells, side) {
  return cells.every((i) => board[i] && board[i].side === side);
}
function sameMotif(board, cells) {
  const m = board[cells[0]]?.motif;
  return Boolean(m) && cells.every((i) => board[i]?.motif === m);
}
function motifOf(board, cells) {
  return board[cells[0]]?.motif ?? null;
}

function windowsOf4(line) {
  // jendela 3 berurutan di dalam garis 4
  return [line.slice(0, 3), line.slice(1, 4)];
}

function blocks2x2() {
  const out = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const a = r * 4 + c;
      out.push([a, a + 1, a + 4, a + 5]);
    }
  }
  return out;
}

function crosses() {
  // bentuk + berpusat di sel yang punya 4 tetangga ortogonal
  const out = [];
  for (const center of [5, 6, 9, 10]) {
    out.push([center, center - 4, center + 4, center - 1, center + 1]);
  }
  return out;
}

function xShapes() {
  const out = [];
  for (const center of [5, 6, 9, 10]) {
    out.push([center, center - 5, center - 3, center + 3, center + 5]);
  }
  return out;
}

function stairs() {
  // tangga diagonal 4 sel: turun-kanan dan turun-kiri dari baris mana pun
  const out = [];
  for (let r = 0; r < 1; r++) {
    for (let c = 0; c < 1; c++) {
      out.push([r * 4 + c, (r + 1) * 4 + c + 1, (r + 2) * 4 + c + 2, (r + 3) * 4 + c + 3]);
    }
  }
  // tangga pendek 3 sel di semua posisi yang muat
  for (let r = 0; r <= 1; r++) {
    for (let c = 0; c <= 1; c++) {
      out.push([r * 4 + c, (r + 1) * 4 + c + 1, (r + 2) * 4 + c + 2]);
      out.push([r * 4 + c + 2, (r + 1) * 4 + c + 1, (r + 2) * 4 + c]);
    }
  }
  return out;
}

function knightTriples(board, side) {
  // tiga sel milik side bermotif sama yang saling terhubung lompatan kuda
  const moves = [
    [1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1],
  ];
  const knightNext = (i) => {
    const r = rowOf(i);
    const c = colOf(i);
    const out = [];
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) out.push(nr * 4 + nc);
    }
    return out;
  };
  const found = [];
  const seen = new Set();
  for (let a = 0; a < 16; a++) {
    if (!board[a] || board[a].side !== side) continue;
    for (const b of knightNext(a)) {
      if (!board[b] || board[b].side !== side || board[b].motif !== board[a].motif) continue;
      for (const c of knightNext(b)) {
        if (c === a || !board[c] || board[c].side !== side) continue;
        if (board[c].motif !== board[a].motif) continue;
        const cells = [a, b, c].sort((x, y) => x - y);
        const key = cells.join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        found.push(cells);
      }
    }
  }
  return found;
}

function edgeTriples() {
  const out = [];
  for (const line of [...ROWS, ...COLS]) {
    const isEdgeLine =
      line === ROWS[0] || line === ROWS[3] || line === COLS[0] || line === COLS[3];
    if (!isEdgeLine) continue;
    out.push(...windowsOf4(line));
  }
  return out;
}

/**
 * Semua instance combo aktif untuk satu pihak.
 * Mengembalikan [{ comboId, name, points, thread, dye, effect, cells, motif, key }]
 */
export function detectCombos(board, side) {
  const found = [];
  const push = (comboId, cells, motif = null) => {
    const def = COMBO_BY_ID[comboId];
    if (!def) return;
    const sorted = [...cells].sort((a, b) => a - b);
    found.push({
      comboId,
      name: def.name,
      points: def.points,
      thread: def.thread,
      dye: def.dye,
      effect: def.effect,
      cells: sorted,
      motif: motif ?? motifOf(board, sorted),
      key: `${side}:${comboId}:${sorted.join(",")}`,
    });
  };

  const linePatterns = [
    ["baris-tiga", ROWS.flatMap(windowsOf4)],
    ["baris-penuh", ROWS],
    ["kolom-tiga", COLS.flatMap(windowsOf4)],
    ["kolom-penuh", COLS],
    ["diagonal-agung", DIAGS],
    ["tepi-baris", edgeTriples()],
    ["tangga-naik", stairs()],
  ];
  for (const [comboId, lines] of linePatterns) {
    for (const cells of lines) {
      if (owned(board, cells, side) && sameMotif(board, cells)) push(comboId, cells);
    }
  }

  if (owned(board, CORNERS, side) && sameMotif(board, CORNERS)) push("sudut-empat", CORNERS);
  if (owned(board, CENTER4, side) && sameMotif(board, CENTER4)) push("pusat-empat", CENTER4);

  for (const cells of crosses()) {
    if (owned(board, cells, side) && sameMotif(board, cells)) push("silang-motif", cells);
  }
  for (const cells of xShapes()) {
    if (owned(board, cells, side) && sameMotif(board, cells)) push("huruf-x", cells);
  }

  // Cincin tepi: minimal 8 sel tepi milik side bermotif sama.
  for (const motif of MOTIF_IDS) {
    const cells = EDGE_CELLS.filter(
      (i) => board[i] && board[i].side === side && board[i].motif === motif,
    );
    if (cells.length >= 8) push("cincin", cells, motif);
  }

  for (const cells of blocks2x2()) {
    if (!owned(board, cells, side)) continue;
    if (sameMotif(board, cells)) {
      push("blok-empat", cells);
    } else {
      const counts = {};
      for (const i of cells) counts[board[i].motif] = (counts[board[i].motif] ?? 0) + 1;
      const vals = Object.values(counts).sort();
      if (vals.length === 2 && vals[0] === 2 && vals[1] === 2) {
        push("pasangan-ganda", cells, null);
      }
    }
  }

  for (const cells of knightTriples(board, side)) push("kuda-lompat", cells);

  // Mayoritas motif: 6+ sel satu motif.
  for (const motif of MOTIF_IDS) {
    const cells = [];
    board.forEach((cell, i) => {
      if (cell && cell.side === side && cell.motif === motif) cells.push(i);
    });
    if (cells.length >= 6) push("mayoritas", cells, motif);
  }

  // Roda lima: kelima motif hadir di sel milik side.
  const present = new Set();
  const ownCells = [];
  board.forEach((cell, i) => {
    if (cell && cell.side === side) {
      present.add(cell.motif);
      ownCells.push(i);
    }
  });
  if (present.size === 5) push("roda-lengkap", ownCells, null);

  // Kain penuh: semua sel terisi (atau terkunci) dan side memegang terbanyak.
  const filled = board.filter(Boolean).length;
  if (filled >= 14) {
    const mine = board.filter((c) => c && c.side === side).length;
    const theirs = filled - mine;
    if (mine > theirs) push("kain-penuh", ownCells, null);
  }

  // Dedupe: baris penuh juga mengandung baris bertiga — simpan yang terbesar
  // saja per garis supaya poin tidak dobel secara membingungkan.
  return dedupeCombos(found);
}

function dedupeCombos(list) {
  const byKey = new Map();
  for (const item of list) {
    if (!byKey.has(item.key)) byKey.set(item.key, item);
  }
  const items = [...byKey.values()];
  const suppressed = new Set();
  const contains = (big, small) => small.cells.every((c) => big.cells.includes(c));
  for (const big of items) {
    for (const small of items) {
      if (big === small) continue;
      const pair =
        (big.comboId === "baris-penuh" && small.comboId === "baris-tiga") ||
        (big.comboId === "kolom-penuh" && small.comboId === "kolom-tiga") ||
        (big.comboId === "diagonal-agung" && small.comboId === "tangga-naik") ||
        (big.comboId === "blok-empat" && small.comboId === "pasangan-ganda");
      if (pair && contains(big, small)) suppressed.add(small.key);
    }
  }
  return items
    .filter((i) => !suppressed.has(i.key))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}

export function comboPointsTotal(instances) {
  return instances.reduce((sum, c) => sum + c.points, 0);
}

export { COMBOS };
