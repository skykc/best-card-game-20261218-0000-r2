// Simulasi campaign otomatis: pemain hint melawan kelima rival di
// kedelapan kain, ratusan kali, untuk memeriksa keseimbangan dan bahwa
// tidak ada kain yang macet. Jalankan: node tools/simulate.mjs [n]
import { CLOTHS } from "../game/src/data/campaign.js";
import { RIVAL_BY_ID } from "../game/src/data/rivals.js";
import { starterDeckIds } from "../game/src/data/cards.js";
import {
  createMatch, applyMove, startTurn, isClothOver, finishCloth, evaluate,
} from "../game/src/rules/engine.js";
import { chooseRivalMove } from "../game/src/ai/rival-brain.js";
import { bestHints } from "../game/src/ai/hint.js";

const N = Number(process.argv[2] ?? 40);
let totalWins = 0;
let totalGames = 0;
let totalMargin = 0;
let stalls = 0;

for (let clothIndex = 0; clothIndex < CLOTHS.length; clothIndex++) {
  const cloth = CLOTHS[clothIndex];
  const rival = RIVAL_BY_ID[cloth.rival];
  let wins = 0;
  let draws = 0;
  let margin = 0;
  let combos = 0;
  for (let g = 0; g < N; g++) {
    // Dek pemain tumbuh lewat draft antar kain, seperti campaign asli.
    const drafted = [
      "pusaka-01", "pusaka-05", "mega-12", "pusaka-08",
      "parang-12", "pusaka-10", "truntum-12",
    ].slice(0, clothIndex);
    const state = createMatch({
      cloth,
      clothIndex,
      playerDeckIds: [...starterDeckIds(), ...drafted],
      relics: clothIndex >= 2 ? { "thread-start": true } : {},
      seed: 1000 + clothIndex * 100003 + g * 7919,
    });
    let guard = 0;
    while (!isClothOver(state) && guard++ < 60) {
      const intent = chooseRivalMove(state, rival);
      const hints = bestHints(state, intent ? intent.move.cell : null);
      if (hints.length === 0) {
        // pemain macet: lewati giliran dengan benang masuk
        startTurn(state, "player");
        if (guard > 40) break;
        continue;
      }
      const ev1 = applyMove(state, "player", hints[0].move.handIndex, hints[0].move.cell);
      combos += ev1.filter((e) => e.type === "combo").length;
      if (isClothOver(state)) break;
      startTurn(state, "rival");
      const choice = chooseRivalMove(state, rival);
      if (choice) applyMove(state, "rival", choice.move.handIndex, choice.move.cell);
      startTurn(state, "player");
    }
    if (guard >= 60) stalls++;
    const ev = finishCloth(state);
    if (state.winner === "player") wins++;
    else if (state.winner === "draw") draws++;
    margin += ev.player.total - ev.rival.total;
    totalGames++;
  }
  totalWins += wins;
  totalMargin += margin;
  console.log(
    `Kain ${clothIndex + 1} ${cloth.name} vs ${rival.name} (${rival.title}): ` +
      `menang ${wins}/${N} seri ${draws} margin rata-rata ${(margin / N).toFixed(1)} combo pemain ${(combos / N).toFixed(1)}/kain`,
  );
}
console.log(
  `TOTAL: winrate pemain-hint ${((totalWins / totalGames) * 100).toFixed(1)}% ` +
    `(${totalWins}/${totalGames}), margin rata-rata ${(totalMargin / totalGames).toFixed(1)}, macet ${stalls}`,
);
void evaluate;
