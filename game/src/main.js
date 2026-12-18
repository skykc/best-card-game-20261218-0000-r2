// MEGA MENDUNG AGUNG — pengendali utama.
// Layar: judul → meja (8 kain campaign) → akhir kain → draft → … → ledger.
// Satu kartu tiap giliran ke kain bersama 4×4: selesaikan combo sendiri
// atau blokir pola telegraf rival. Intent rival selalu terlihat, hint
// beralasan, undo sepasang langkah, jurus pewarna, codex, keyboard penuh.

import { CLOTHS, DRAFT_POOL } from "./data/campaign.js";
import { RIVAL_BY_ID } from "./data/rivals.js";
import { starterDeckIds, CARD_BY_ID } from "./data/cards.js";
import { motifName, MOTIF_BY_ID } from "./data/motifs.js";
import { clothDialogue, comboReaction, draftComment } from "./data/dialogue.js";
import { unlockedAchievements } from "./data/achievements.js";
import {
  createMatch, applyMove, cloneState, evaluate, startTurn, isClothOver,
  finishCloth, dyeHandCard, dyeUnlockCell, cardDef, makeRng, shuffle,
} from "./rules/engine.js";
import { cellName } from "./rules/combos.js";
import { chooseRivalMove } from "./ai/rival-brain.js";
import { bestHints } from "./ai/hint.js";
import { tableScreen } from "./view/table.js";
import {
  titleScreen, codexScreen, draftScreen, clothEndScreen, campaignEndScreen,
  howtoOverlay, dyeOverlay, galleryScreen,
} from "./view/screens.js";
import { initFx, burstAt, comboBurstAt, petalRain, elementCenter, shake } from "./fx/fx.js";
import { sfx, ensureAudio, setMuted, isMuted } from "./fx/audio.js";

const app = document.getElementById("app");
const toastEl = document.getElementById("toast");
const SAVE_KEY = "mega-mendung-agung-save-v1";

let screen = "title"; // title | table | codex | draft | cloth-end | campaign-end
let codexReturn = "title";
let overlay = null; // howto | dye
let campaign = null;
let state = null;
let rival = null;
let ui = freshUi();
let undoSnapshot = null;
let draftChoices = [];
let lastClothResultText = "";
let mercyThread = 0;
let toastTimer = null;

function freshUi() {
  return {
    selected: null,
    cursor: 5,
    hint: null,
    hint2: null,
    hintCell: null,
    intent: null,
    intentCell: null,
    justPlaced: null,
    dealt: false,
    rivalThinking: false,
    banner: "",
    canUndo: false,
    muted: isMuted(),
    selectedMotif: null,
  };
}

function newCampaign(seedBase) {
  return {
    clothIndex: 0,
    results: Array(8).fill(null),
    ledger: Array(8).fill(null),
    deckIds: starterDeckIds(),
    relics: {},
    supply: {},
    seedBase: seedBase ?? Math.floor(Math.random() * 1_000_000),
    retries: 0,
    achievements: [],
  };
}

function saveGame() {
  try {
    if (campaign) localStorage.setItem(SAVE_KEY, JSON.stringify(campaign));
  } catch {
    /* penyimpanan boleh gagal; permainan tetap jalan */
  }
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* abaikan */
  }
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function logEvent(html) {
  state.log.push(html);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

function eventsToLog(events, side) {
  for (const e of events) {
    if (e.type === "combo") {
      logEvent(`<span class="${side === "player" ? "gold" : "bad"}">${e.text}</span>`);
    } else if (e.type === "counter") {
      logEvent(`<span class="${side === "player" ? "good" : "bad"}">${e.text}</span>`);
    } else if (e.type === "place") {
      logEvent(side === "player" ? `Kamu: <b>${e.text}</b>` : `${rival.name.split(" ")[0]}: ${e.text}`);
    } else {
      logEvent(e.text);
    }
  }
}

function refreshIntent() {
  if (!state || state.over) {
    ui.intent = null;
    ui.intentCell = null;
    return;
  }
  ui.intent = chooseRivalMove(state, rival);
  ui.intentCell = ui.intent ? ui.intent.move.cell : null;
}

function bannerForTurn() {
  const cloth = state.cloth;
  const dlg = clothDialogue(cloth.id);
  const sub = state.turnCount === 0 && dlg ? `${dlg.rivalLine} ${dlg.tip}` : cloth.story;
  return `Giliranmu menyulam — kain ${campaign.clothIndex + 1}/8 ${cloth.name}<span class="sub">${sub}</span>`;
}

function startCloth() {
  const cloth = CLOTHS[campaign.clothIndex];
  rival = RIVAL_BY_ID[cloth.rival];
  state = createMatch({
    cloth,
    clothIndex: campaign.clothIndex,
    playerDeckIds: campaign.deckIds,
    relics: campaign.relics,
    supply: campaign.supply,
    mercyThread,
    seed: campaign.seedBase + campaign.clothIndex * 7919 + campaign.retries * 104729,
  });
  campaign.supply = {};
  undoSnapshot = null;
  ui = freshUi();
  ui.dealt = true;
  ui.banner = bannerForTurn();
  ui.selected = firstAffordable();
  ui.selectedMotif = ui.selected !== null ? state.player.hand[ui.selected].motif : null;
  refreshIntent();
  screen = "table";
  render();
  sfx.deal();
  setTimeout(() => {
    ui.dealt = false;
  }, 700);
}

function firstAffordable() {
  const idx = state.player.hand.findIndex((e) => cardDef(e).cost <= state.player.thread);
  return idx === -1 ? null : idx;
}

function render() {
  let html = "";
  if (screen === "title") {
    html = titleScreen({ hasSave: Boolean(loadSave()), muted: isMuted() });
  } else if (screen === "codex" || screen === "gallery") {
    html = codexScreen({});
  } else if (screen === "gallery") {
    html = galleryScreen();
  } else if (screen === "table") {
    ui.canUndo = Boolean(undoSnapshot);
    ui.muted = isMuted();
    html = tableScreen({ state, campaign, rival, ui });
  } else if (screen === "draft") {
    html = draftScreen({ campaign, choices: draftChoices, lastResult: lastClothResultText });
  } else if (screen === "cloth-end") {
    html = clothEndScreen({ state, campaign, rival, evaluation: evaluate(state) });
  } else if (screen === "campaign-end") {
    html = campaignEndScreen({ campaign });
  }
  if (overlay === "howto") html += howtoOverlay();
  if (overlay === "dye" && state && ui.selected !== null) {
    html += dyeOverlay({
      entry: state.player.hand[ui.selected],
      lockedCells: [...state.locked].map(cellName),
    });
  }
  app.innerHTML = html;
}

function cellElement(index) {
  return app.querySelector(`[data-cell="${index}"]`);
}

function fxForEvents(events, side) {
  for (const e of events) {
    if (e.type === "place") {
      const el = cellElement(e.cell);
      const c = elementCenter(el);
      burstAt(c.x, c.y, { count: 16, colors: [MOTIF_BY_ID[e.motif].color, "#f6d488", "#fff3d6"] });
    }
    if (e.type === "combo") {
      const el = cellElement(e.cell);
      const c = elementCenter(el);
      comboBurstAt(c.x, c.y, "#e8b64c");
      sfx.combo(events.filter((x) => x.type === "combo").length);
    }
    if (e.type === "counter") sfx.counter();
    if (e.type === "lock") sfx.wax();
    if (e.type === "unlock") sfx.unlock();
  }
  if (!events.some((e) => e.type === "combo")) {
    if (side === "player") sfx.place();
    else sfx.rivalPlace();
  }
}

function playerPlace(handIndex, cellIndex) {
  if (screen !== "table" || ui.rivalThinking || state.over) return;
  const entry = state.player.hand[handIndex];
  if (!entry) return;
  const def = cardDef(entry);
  if (state.board[cellIndex] || state.locked.has(cellIndex)) {
    if (state.locked.has(cellIndex) && state.player.dye > 0) {
      // Klik sel terkunci dengan kartu terpilih = tawaran membuka via pewarna.
      if (dyeUnlockCell(state, "player", cellIndex)) {
        logEvent(`Jurus pewarna membuka sel <b>${cellName(cellIndex)}</b>.`);
        sfx.unlock();
        refreshIntent();
        render();
        toast(`Sel ${cellName(cellIndex)} terbuka. Sekarang taruh kartumu.`);
        return;
      }
    }
    sfx.error();
    shake(cellElement(cellIndex));
    toast(state.locked.has(cellIndex) ? "Sel terkunci lilin — pakai pewarna (D) untuk membukanya." : "Sel sudah terisi.");
    return;
  }
  if (def.cost > state.player.thread) {
    sfx.error();
    shake(app.querySelector(`[data-hand-index="${handIndex}"]`));
    toast(`Benang kurang: ${def.name} butuh ${def.cost}, benangmu ${state.player.thread}. Combo mengembalikan benang!`);
    return;
  }

  undoSnapshot = cloneState(state);
  const events = applyMove(state, "player", handIndex, cellIndex);
  eventsToLog(events, "player");
  if (events.some((e) => e.type === "combo")) {
    const reaction = comboReaction(rival.id, state.turnCount);
    if (reaction) logEvent(`<i>${reaction}</i>`);
  }
  ui.justPlaced = cellIndex;
  ui.hint = null;
  ui.hint2 = null;
  ui.hintCell = null;
  ui.selected = firstAffordable();
  ui.selectedMotif = ui.selected !== null ? state.player.hand[ui.selected].motif : null;

  if (isClothOver(state)) {
    endCloth();
    render();
    fxForEvents(events, "player");
    return;
  }
  ui.rivalThinking = true;
  ui.banner = `${rival.name} sedang berpikir…<span class="sub">“${rival.taunts[state.turnCount % rival.taunts.length]}”</span>`;
  render();
  fxForEvents(events, "player");
  setTimeout(rivalTurn, 780);
}

function rivalTurn() {
  if (!state || state.over) return;
  startTurn(state, "rival");
  const choice = chooseRivalMove(state, rival);
  if (!choice) {
    // Rival tidak punya langkah: giliran kembali, benang pemain mengalir.
    logEvent(`${rival.name.split(" ")[0]} kehabisan langkah legal.`);
    beginPlayerTurn();
    return;
  }
  const events = applyMove(state, "rival", choice.move.handIndex, choice.move.cell);
  eventsToLog(events, "rival");
  ui.justPlaced = choice.move.cell;
  if (isClothOver(state)) {
    ui.rivalThinking = false;
    endCloth();
    render();
    fxForEvents(events, "rival");
    return;
  }
  beginPlayerTurn();
  fxForEvents(events, "rival");
}

function beginPlayerTurn() {
  const income = startTurn(state, "player");
  ui.rivalThinking = false;
  ui.banner = bannerForTurn();
  if (ui.selected === null || !state.player.hand[ui.selected]) {
    ui.selected = firstAffordable();
  }
  ui.selectedMotif = ui.selected !== null ? state.player.hand[ui.selected]?.motif : null;
  refreshIntent();
  render();
  if (income > 0) {
    // denyut kecil pada HUD benang
    const el = document.getElementById("hud-thread");
    if (el?.animate) el.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320 });
  }
}

function endCloth() {
  const ev = finishCloth(state);
  const won = state.winner === "player";
  campaign.results[campaign.clothIndex] = won ? "win" : state.winner === "draw" ? "draw" : "lose";
  campaign.ledger[campaign.clothIndex] = { player: ev.player.total, rival: ev.rival.total };
  lastClothResultText = won
    ? `Kain ${campaign.clothIndex + 1} dimenangi ${ev.player.total}–${ev.rival.total}.`
    : `Kain ${campaign.clothIndex + 1} selesai ${ev.player.total}–${ev.rival.total}.`;
  mercyThread = 0;
  const campaignWins = campaign.results.filter((r) => r === "win").length;
  const campaignPoints = campaign.ledger.reduce((sum, l) => sum + (l?.player ?? 0), 0);
  const fresh = unlockedAchievements(
    { ev, winner: state.winner, campaignWins, campaignPoints },
    campaign.achievements ?? [],
  );
  if (fresh.length > 0) {
    campaign.achievements = [...(campaign.achievements ?? []), ...fresh.map((a) => a.id)];
    setTimeout(() => toast(`🏅 Pencapaian terbuka: ${fresh.map((a) => `${a.icon} ${a.name}`).join(" · ")}`), 600);
  }
  saveGame();
  screen = "cloth-end";
  if (won) {
    sfx.win();
    setTimeout(() => petalRain(90), 250);
  } else if (state.winner === "rival") {
    sfx.lose();
  }
}

function openDraft() {
  campaign.clothIndex += 1;
  const rng = makeRng(campaign.seedBase + campaign.clothIndex * 31337);
  draftChoices = shuffle(DRAFT_POOL, rng).slice(0, 3);
  screen = "draft";
  saveGame();
  render();
  sfx.draft();
}

function pickDraft(index) {
  const choice = draftChoices[index];
  if (!choice) return;
  if (choice.kind === "card") {
    campaign.deckIds.push(choice.cardId);
    toast(`${choice.name} masuk dekmu (${campaign.deckIds.length} kartu).`);
  } else if (choice.kind === "relic") {
    campaign.relics[choice.relic] = true;
    toast(`Relik ${choice.name} terpasang di bengkel.`);
  } else if (choice.kind === "supply") {
    campaign.supply[choice.supply] = (campaign.supply[choice.supply] ?? 0) + (choice.supply === "thread" ? 6 : 4);
    toast(`Bekal ${choice.name} siap untuk kain berikutnya.`);
  }
  saveGame();
  sfx.draft();
  startCloth();
  logEvent(`<i>${draftComment(choice.kind, campaign.clothIndex)}</i>`);
  render();
}

function doHint() {
  if (screen !== "table" || ui.rivalThinking) return;
  const hints = bestHints(state, ui.intentCell);
  if (hints.length === 0) {
    toast("Tidak ada langkah legal — benang atau sel habis.");
    sfx.error();
    return;
  }
  ui.hint = hints[0];
  ui.hint2 = campaign.relics["hint-plus"] ? hints[1] ?? null : null;
  ui.hintCell = hints[0].move.cell;
  ui.selected = hints[0].move.handIndex;
  ui.selectedMotif = state.player.hand[ui.selected].motif;
  ui.cursor = hints[0].move.cell;
  sfx.hint();
  render();
}

function doUndo() {
  if (screen !== "table" || ui.rivalThinking || !undoSnapshot) return;
  state = undoSnapshot;
  undoSnapshot = null;
  ui.hint = null;
  ui.hint2 = null;
  ui.hintCell = null;
  ui.justPlaced = null;
  ui.banner = bannerForTurn();
  ui.selected = firstAffordable();
  ui.selectedMotif = ui.selected !== null ? state.player.hand[ui.selected].motif : null;
  logEvent("Undo: sepasang langkah terakhir ditarik kembali.");
  refreshIntent();
  sfx.undo();
  render();
  toast("Undo berhasil — giliranmu lagi dari sebelum langkah terakhir.");
}

function doDye() {
  if (screen !== "table" || ui.rivalThinking) return;
  if (state.player.dye < 1) {
    toast("Pewarna habis. Counter tetangga rival untuk mendapat pewarna.");
    sfx.error();
    return;
  }
  if (ui.selected === null) ui.selected = firstAffordable();
  if (ui.selected === null) {
    toast("Tidak ada kartu di tangan untuk diwarnai.");
    return;
  }
  overlay = "dye";
  render();
}

// ---------- masukan ----------
app.addEventListener("click", (event) => {
  ensureAudio();
  const dyeBtn = event.target.closest("[data-dye-motif]");
  if (dyeBtn && state && ui.selected !== null) {
    const from = state.player.hand[ui.selected].motif;
    if (dyeHandCard(state, "player", ui.selected, dyeBtn.dataset.dyeMotif)) {
      logEvent(`Jurus pewarna: kartu di tangan berubah ${motifName(from)} → <b>${motifName(dyeBtn.dataset.dyeMotif)}</b>.`);
      ui.selectedMotif = dyeBtn.dataset.dyeMotif;
      sfx.dye();
      overlay = null;
      refreshIntent();
      render();
      toast(`Motif kartu jadi ${motifName(dyeBtn.dataset.dyeMotif)}.`);
    }
    return;
  }
  const draftBtn = event.target.closest("[data-draft-index]");
  if (draftBtn) {
    pickDraft(Number(draftBtn.dataset.draftIndex));
    return;
  }
  const actionBtn = event.target.closest("[data-action]");
  if (actionBtn) {
    handleAction(actionBtn.dataset.action);
    return;
  }
  const handBtn = event.target.closest("[data-hand-index]");
  if (handBtn && screen === "table") {
    selectHand(Number(handBtn.dataset.handIndex));
    return;
  }
  const cellEl = event.target.closest("[data-cell]");
  if (cellEl && screen === "table") {
    const cell = Number(cellEl.dataset.cell);
    ui.cursor = cell;
    if (ui.selected !== null) playerPlace(ui.selected, cell);
    else render();
  }
});

function selectHand(index) {
  if (!state.player.hand[index]) return;
  ui.selected = index;
  ui.selectedMotif = state.player.hand[index].motif;
  sfx.select();
  render();
}

function handleAction(action) {
  ensureAudio();
  switch (action) {
    case "start":
      campaign = newCampaign();
      mercyThread = 0;
      saveGame();
      startCloth();
      break;
    case "continue": {
      const saved = loadSave();
      if (saved) {
        campaign = saved;
        mercyThread = 0;
        startCloth();
      }
      break;
    }
    case "howto":
      overlay = "howto";
      render();
      break;
    case "close-overlay":
      overlay = null;
      render();
      break;
    case "codex":
      codexReturn = screen;
      screen = "codex";
      render();
      break;
    case "gallery":
      codexReturn = screen;
      screen = "gallery";
      render();
      break;
    case "back":
      screen = codexReturn === "codex" ? "title" : codexReturn;
      render();
      break;
    case "sound":
      setMuted(!isMuted());
      render();
      break;
    case "quit":
      screen = "title";
      overlay = null;
      render();
      break;
    case "hint":
      doHint();
      break;
    case "undo":
      doUndo();
      break;
    case "dye":
      doDye();
      break;
    case "to-draft":
      openDraft();
      break;
    case "retry":
      campaign.retries += 1;
      mercyThread = 1;
      campaign.results[campaign.clothIndex] = null;
      campaign.ledger[campaign.clothIndex] = null;
      startCloth();
      break;
    case "finish-campaign":
      screen = "campaign-end";
      clearSave();
      render();
      petalRain(70);
      break;
    default:
      break;
  }
}

document.addEventListener("keydown", (event) => {
  ensureAudio();
  const key = event.key;
  if (key === "Escape") {
    if (overlay) {
      overlay = null;
      render();
    } else if (screen === "codex" || screen === "gallery") {
      handleAction("back");
    }
    return;
  }
  if (overlay) return;
  if (screen === "title") {
    if (key === "Enter") handleAction("start");
    if (key.toLowerCase() === "c") handleAction("codex");
    if (key.toLowerCase() === "g") handleAction("gallery");
    return;
  }
  if (screen === "draft") {
    const n = Number(key);
    if (n >= 1 && n <= 3) pickDraft(n - 1);
    if (key.toLowerCase() === "c") handleAction("codex");
    return;
  }
  if (screen === "cloth-end") {
    if (key === "Enter") {
      if (state.winner === "player") {
        handleAction(campaign.clothIndex >= CLOTHS.length - 1 ? "finish-campaign" : "to-draft");
      } else {
        handleAction("retry");
      }
    }
    if (key.toLowerCase() === "c") handleAction("codex");
    return;
  }
  if (screen === "campaign-end") {
    if (key === "Enter") handleAction("start");
    return;
  }
  if (screen !== "table") return;
  const lower = key.toLowerCase();
  if (lower === "h") return doHint();
  if (lower === "u") return doUndo();
  if (lower === "d") return doDye();
  if (lower === "c") return handleAction("codex");
  const n = Number(key);
  if (n >= 1 && n <= state.player.hand.length) {
    selectHand(n - 1);
    return;
  }
  const row = Math.floor(ui.cursor / 4);
  const col = ui.cursor % 4;
  if (key === "ArrowUp" && row > 0) ui.cursor -= 4;
  else if (key === "ArrowDown" && row < 3) ui.cursor += 4;
  else if (key === "ArrowLeft" && col > 0) ui.cursor -= 1;
  else if (key === "ArrowRight" && col < 3) ui.cursor += 1;
  else if (key === "Enter") {
    if (ui.selected !== null) playerPlace(ui.selected, ui.cursor);
    return;
  } else {
    return;
  }
  event.preventDefault();
  sfx.select();
  render();
});

// ---------- adegan panggung untuk screenshot & playtest ----------
// ?scene=cover|codex|draft|ledger&seed=N membangun keadaan asli lewat
// engine (bukan mock): langkah dimainkan sungguhan oleh hint + rival.
function stageScene(scene, seed) {
  campaign = newCampaign(seed);
  if (scene === "codex") {
    screen = "codex";
    codexReturn = "title";
    render();
    return;
  }
  if (scene === "draft") {
    campaign.clothIndex = 3;
    campaign.results = ["win", "win", "win", null, null, null, null, null];
    campaign.ledger = [
      { player: 64, rival: 51 },
      { player: 71, rival: 58 },
      { player: 69, rival: 60 },
      null, null, null, null, null,
    ];
    campaign.deckIds.push("pusaka-01", "pusaka-05");
    campaign.relics = { "thread-start": true };
    lastClothResultText = "Kain 3 dimenangi 69–60 melawan Bimo sang pemblokir.";
    const rng = makeRng(seed + 999);
    // paksa campuran kartu + relik + bekal supaya frame draft kaya
    draftChoices = [
      DRAFT_POOL.find((d) => d.id === "draft-mahakarya"),
      DRAFT_POOL.find((d) => d.id === "draft-tangan"),
      DRAFT_POOL.find((d) => d.id === "draft-bekal-pewarna"),
    ];
    void rng;
    screen = "draft";
    render();
    return;
  }
  if (scene === "ledger") {
    campaign.clothIndex = 7;
    campaign.results = ["win", "win", "win", "win", "lose", "win", "win", "win"];
    campaign.ledger = [
      { player: 64, rival: 51 },
      { player: 71, rival: 58 },
      { player: 69, rival: 60 },
      { player: 77, rival: 63 },
      { player: 58, rival: 66 },
      { player: 72, rival: 61 },
      { player: 80, rival: 67 },
      { player: 84, rival: 70 },
    ];
    campaign.achievements = ["combo-pertama", "tiga-combo", "roda-lima", "counter-12", "menang-telak", "campaign-6", "poin-500"];
    screen = "campaign-end";
    render();
    return;
  }
  // cover: kain 4 melawan Ratna, dimainkan sungguhan sampai pertengahan
  campaign.clothIndex = 3;
  campaign.results = ["win", "win", "win", null, null, null, null, null];
  campaign.ledger = [
    { player: 64, rival: 51 },
    { player: 71, rival: 58 },
    { player: 69, rival: 60 },
    null, null, null, null, null,
  ];
  campaign.deckIds.push("pusaka-01", "pusaka-08", "mega-12");
  campaign.relics = { "thread-start": true, "hint-plus": true };
  startCloth();
  // Mainkan 5 pasang langkah: pemain memakai hint, rival memakai otaknya.
  for (let round = 0; round < 5; round++) {
    const hints = bestHints(state, ui.intentCell);
    if (hints.length === 0) break;
    const events = applyMove(state, "player", hints[0].move.handIndex, hints[0].move.cell);
    eventsToLog(events, "player");
    ui.justPlaced = hints[0].move.cell;
    startTurn(state, "rival");
    const choice = chooseRivalMove(state, rival);
    if (!choice) break;
    const rEvents = applyMove(state, "rival", choice.move.handIndex, choice.move.cell);
    eventsToLog(rEvents, "rival");
    ui.justPlaced = choice.move.cell;
    startTurn(state, "player");
  }
  ui.banner = bannerForTurn();
  ui.selected = firstAffordable();
  ui.selectedMotif = ui.selected !== null ? state.player.hand[ui.selected].motif : null;
  refreshIntent();
  const hints = bestHints(state, ui.intentCell);
  if (hints.length > 0) {
    ui.hint = hints[0];
    ui.hint2 = hints[1] ?? null;
    ui.hintCell = hints[0].move.cell;
    ui.selected = hints[0].move.handIndex;
    ui.selectedMotif = state.player.hand[ui.selected].motif;
    ui.cursor = hints[0].move.cell;
  }
  render();
}

initFx();
const params = new URLSearchParams(location.search);
const scene = params.get("scene");
if (scene) {
  stageScene(scene, Number(params.get("seed") ?? 20261218));
} else {
  render();
}

// Kait playtest otomatis (puppeteer): keadaan + aksi yang sama dengan UI.
window.__game = {
  get screen() { return screen; },
  get state() { return state; },
  get campaign() { return campaign; },
  get ui() { return ui; },
  start() { handleAction("start"); },
  hint() { doHint(); return ui.hint; },
  undo() { doUndo(); },
  place(handIndex, cell) { playerPlace(handIndex, cell); },
  evaluate() { return state ? evaluate(state) : null; },
  cardName(id) { return CARD_BY_ID[id]?.name; },
};
