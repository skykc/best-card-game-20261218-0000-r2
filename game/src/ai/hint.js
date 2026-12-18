// Hint beralasan satu langkah: bukan sekadar "langkah terbaik", tetapi
// langkah terbaik + kenapa, dalam bahasa meja sulam. Hint menimbang
// perolehan poin, penyelesaian combo, blokir telegraf rival, counter
// tetangga, dan sisa benang — urutan prioritas yang sama dengan pemain baik.

import { legalMoves, cardDef } from "../rules/engine.js";
import { cellName } from "../rules/combos.js";
import { motifName } from "../data/motifs.js";
import { scoreMove } from "./rival-brain.js";

const HINT_WEIGHTS = {
  score: 1.15,
  combo: 2.0,
  block: 1.7,
  counter: 1.3,
  cheap: 0.35,
  center: 0.7,
  corner: 0.4,
  mimic: 0,
};

/**
 * Dua langkah terbaik pemain (kedua hanya ditampilkan dengan relik
 * Kacamata Empu). intentCell = sel incaran rival yang ditelegrafkan.
 */
export function bestHints(state, intentCell = null) {
  const moves = legalMoves(state, "player");
  if (moves.length === 0) return [];
  const scored = moves.map((move) => {
    const s = scoreMove(state, "player", move, HINT_WEIGHTS);
    // Memblokir sel incaran rival bernilai ekstra: rencananya batal.
    if (intentCell !== null && move.cell === intentCell) s.total += 3.2;
    return s;
  });
  scored.sort((a, b) => b.total - a.total);
  const picked = [];
  for (const s of scored) {
    if (picked.some((p) => p.move.cell === s.move.cell && p.move.handIndex === s.move.handIndex)) continue;
    picked.push({ ...s, reason: explainHint(state, s, intentCell) });
    if (picked.length >= 2) break;
  }
  return picked;
}

export function explainHint(state, scored, intentCell = null) {
  const def = scored.def ?? cardDef(scored.entry);
  const cell = cellName(scored.move.cell);
  const motif = motifName(scored.entry.motif);
  const parts = [];
  if (scored.comboEvents.length > 0) {
    const names = scored.comboEvents
      .map((e) => e.text.split("!")[0].replace("COMBO ", ""))
      .join(" + ");
    parts.push(`menyelesaikan combo ${names}`);
  }
  if (intentCell !== null && scored.move.cell === intentCell) {
    parts.push("memblokir sel incaran rival yang ditelegrafkan");
  } else if (scored.block >= 4) {
    parts.push("memotong pola combo rival sebelum jadi");
  }
  if (scored.counter >= 2) {
    parts.push(`${motif} meng-counter tetangga rival (+2 per tetangga)`);
  }
  if (state.cloth.doubleMotif === scored.entry.motif) {
    parts.push(`${motif} bernilai ganda di kain ini`);
  }
  if (parts.length === 0) {
    if ([5, 6, 9, 10].includes(scored.move.cell)) parts.push("merebut jantung kain");
    else if (def.cost === 0) parts.push("gratis, benang tetap utuh untuk kartu besar");
    else parts.push(`nilai ${def.value} yang efisien untuk ${def.cost} benang`);
  }
  const gain = scored.myGain > 0 ? ` (+${scored.myGain} poin)` : "";
  return {
    main: `Taruh ${def.name} (${motif} ${def.value}) di ${cell}${gain}.`,
    why: `Alasan: ${parts.join("; ")}.`,
  };
}
