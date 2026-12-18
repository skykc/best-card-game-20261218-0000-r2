// Uji aturan unit: roda counter, 18 pola combo, engine, AI intent, hint.
// Jalankan: node tools/test-rules.mjs — exit 1 bila ada yang gagal.
import { counters, counteredBy, MOTIF_IDS } from "../game/src/data/motifs.js";
import { CARD_POOL } from "../game/src/data/cards.js";
import { COMBOS } from "../game/src/data/combos.js";
import { RIVALS } from "../game/src/data/rivals.js";
import { CLOTHS, DRAFT_POOL } from "../game/src/data/campaign.js";
import { detectCombos } from "../game/src/rules/combos.js";
import {
  createMatch, applyMove, evaluate, dyeHandCard, dyeUnlockCell, legalMoves,
} from "../game/src/rules/engine.js";
import { chooseRivalMove } from "../game/src/ai/rival-brain.js";
import { bestHints } from "../game/src/ai/hint.js";

let passed = 0;
let failed = 0;
function check(label, cond) {
  if (cond) {
    passed++;
    console.log(`ok - ${label}`);
  } else {
    failed++;
    console.log(`GAGAL - ${label}`);
  }
}

// Skala konten sesuai judul submission
check("72 kartu", CARD_POOL.length === 72);
check("5 motif", MOTIF_IDS.length === 5);
check("18 combo", COMBOS.length === 18);
check("5 rival", RIVALS.length === 5);
check("8 kain campaign", CLOTHS.length === 8);
check("draft pool >= 20", DRAFT_POOL.length >= 20);
check("12 kartu per motif", MOTIF_IDS.every(
  (m) => CARD_POOL.filter((c) => c.motif === m && !c.pusaka).length === 12,
));
check("12 kartu pusaka", CARD_POOL.filter((c) => c.pusaka).length === 12);

// Roda counter lima: tiap motif meng-counter tepat satu, di-counter satu
check("parang > kawung", counters("parang", "kawung"));
check("kawung > truntum", counters("kawung", "truntum"));
check("truntum > mega", counters("truntum", "mega"));
check("mega > sekar", counters("mega", "sekar"));
check("sekar > parang", counters("sekar", "parang"));
check("tidak ada counter diri sendiri", MOTIF_IDS.every((m) => !counters(m, m)));
check("counteredBy konsisten", MOTIF_IDS.every((m) => counters(counteredBy(m), m)));

// Papan bantu untuk uji pola
function boardWith(entries) {
  const board = Array(16).fill(null);
  for (const [i, motif, side = "player"] of entries) {
    board[i] = { side, motif, value: 5, bonus: 0, cardId: "uji", name: "Uji" };
  }
  return board;
}
function hasCombo(board, comboId, side = "player") {
  return detectCombos(board, side).some((c) => c.comboId === comboId);
}

check("baris bertiga", hasCombo(boardWith([[0, "parang"], [1, "parang"], [2, "parang"]]), "baris-tiga"));
check("baris agung", hasCombo(boardWith([[4, "mega"], [5, "mega"], [6, "mega"], [7, "mega"]]), "baris-penuh"));
check("tiang bertiga", hasCombo(boardWith([[1, "kawung"], [5, "kawung"], [9, "kawung"]]), "kolom-tiga"));
check("tiang agung", hasCombo(boardWith([[2, "sekar"], [6, "sekar"], [10, "sekar"], [14, "sekar"]]), "kolom-penuh"));
check("empat penjuru", hasCombo(boardWith([[0, "truntum"], [3, "truntum"], [12, "truntum"], [15, "truntum"]]), "sudut-empat"));
check("jantung kain", hasCombo(boardWith([[5, "mega"], [6, "mega"], [9, "mega"], [10, "mega"]]), "pusat-empat"));
check("diagonal agung", hasCombo(boardWith([[0, "parang"], [5, "parang"], [10, "parang"], [15, "parang"]]), "diagonal-agung"));
check("silang motif", hasCombo(boardWith([[5, "kawung"], [1, "kawung"], [9, "kawung"], [4, "kawung"], [6, "kawung"]]), "silang-motif"));
check("anyaman X", hasCombo(boardWith([[5, "sekar"], [0, "sekar"], [2, "sekar"], [8, "sekar"], [10, "sekar"]]), "huruf-x"));
check("blok empat", hasCombo(boardWith([[0, "mega"], [1, "mega"], [4, "mega"], [5, "mega"]]), "blok-empat"));
check("pasangan ganda", hasCombo(boardWith([[0, "mega"], [1, "parang"], [4, "parang"], [5, "mega"]]), "pasangan-ganda"));
check("pagar tepi", hasCombo(boardWith([[12, "parang"], [13, "parang"], [14, "parang"]]), "tepi-baris"));
check("roda lima", hasCombo(boardWith([[0, "parang"], [1, "kawung"], [2, "truntum"], [3, "mega"], [4, "sekar"]]), "roda-lengkap"));
check("mayoritas", hasCombo(boardWith([[0, "mega"], [1, "mega"], [2, "mega"], [4, "mega"], [8, "mega"], [12, "mega"]]), "mayoritas"));
check("combo rival tidak bocor ke pemain",
  !hasCombo(boardWith([[0, "parang", "rival"], [1, "parang", "rival"], [2, "parang", "rival"]]), "baris-tiga", "player"));

// Engine: pertandingan utuh bisa dimainkan sampai selesai
const state = createMatch({ cloth: CLOTHS[2], clothIndex: 2, seed: 42 });
check("kain retak mulai dengan 2 sel terkunci", state.locked.size === 2);
check("tangan awal 5 kartu", state.player.hand.length === 5);
check("langkah legal ada", legalMoves(state, "player").length > 0);

const dyeBefore = state.player.dye;
check("jurus pewarna ganti motif", dyeHandCard(state, "player", 0,
  state.player.hand[0].motif === "parang" ? "mega" : "parang") && state.player.dye === dyeBefore - 1);
check("jurus pewarna buka kunci", dyeUnlockCell(state, "player", 5) && !state.locked.has(5));

const intent = chooseRivalMove(state, RIVALS[1]);
check("intent rival punya motif+sel+alasan",
  Boolean(intent && intent.entry.motif && intent.move.cell >= 0 && intent.reason.length > 10));
const hints = bestHints(state, intent?.move.cell);
check("hint beralasan ada", hints.length >= 1 && hints[0].reason.main.length > 10);

let guard = 0;
while (guard++ < 40) {
  const h = bestHints(state, null);
  if (h.length === 0) break;
  applyMove(state, "player", h[0].move.handIndex, h[0].move.cell);
  const r = chooseRivalMove(state, RIVALS[1]);
  if (r) applyMove(state, "rival", r.move.handIndex, r.move.cell);
  if (state.board.filter(Boolean).length >= 14) break;
}
const ev = evaluate(state);
check("evaluasi skor masuk akal", ev.player.total > 0 && ev.rival.total > 0);
check("tidak macet sebelum kain hampir penuh", state.board.filter(Boolean).length >= 12);

console.log(`\n${passed} lulus, ${failed} gagal`);
process.exit(failed === 0 ? 0 : 1);
