// Render meja permainan: kain 4x4 di tengah, HUD benang/pewarna dan
// skor duel di kiri, rival + intent + hint + log di kanan, tangan pemain
// di bawah kain. Semua yang menentukan keputusan terlihat dalam satu
// frame: roda counter, combo aktif menyala, incaran rival, skala footer.

import { MOTIF_BY_ID, motifSvg, wheelHtml, motifName } from "../data/motifs.js";
import { abilityText, rarityStars } from "../data/cards.js";
import { evaluate, cardDef, MAX_THREAD, MAX_DYE } from "../rules/engine.js";
import { cellName } from "../rules/combos.js";

export const SCALE_LINE =
  "<b>72 kartu</b> · <b>5 motif</b> counter wheel · <b>18 combo</b> bernama · <b>5 rival</b> AI · <b>8 kain</b> campaign · draft 3-pilih-1";

export function scaleFooter(extra = "") {
  return `<footer class="scale-footer">
    <span>MEGA MENDUNG AGUNG — ${SCALE_LINE}</span>
    <span class="keys-hint">${extra || '<span class="kbd">1</span>–<span class="kbd">6</span> pilih kartu · <span class="kbd">←↑↓→</span> kursor · <span class="kbd">Enter</span> taruh · <span class="kbd">H</span> hint · <span class="kbd">U</span> undo · <span class="kbd">D</span> pewarna · <span class="kbd">C</span> codex'}</span>
  </footer>`;
}

export function brandMark(size = 44) {
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#12263f"/>
    <path d="M6 40 q6-16 20-14 q6-9 17-7 q13 2 14 13 q9 1 8 9 q-1 7-10 7 L15 48 q-10 0-9-8z" fill="#3fa7d6"/>
    <path d="M12 52 q4-9 13-8 q5-6 12-4 q9 2 9 8 q6 1 5 5 q-1 4-7 4 L18 57 q-7 0-6-5z" fill="#b5e2f7" opacity=".9"/>
    <circle cx="50" cy="14" r="5" fill="#e8b64c"/>
  </svg>`;
}

export function topbar(actionsHtml = "") {
  return `<header class="topbar">
    <div class="brand">${brandMark()}
      <div>
        <h1>MEGA MENDUNG AGUNG</h1>
        <div class="brand-sub">Duel sulam batik · kain bersama 4×4</div>
      </div>
    </div>
    <div class="topbar-actions">${actionsHtml}</div>
  </header>`;
}

export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const motif = MOTIF_BY_ID[entry.motif];
  const classes = ["card"];
  if (opts.selected) classes.push("selected");
  if (opts.unaffordable) classes.push("unaffordable");
  if (opts.hint) classes.push("hint-card");
  if (opts.dealt) classes.push("dealt");
  const style = `--mc:${motif.color};--mc-soft:${motif.soft};--mc-light:${motif.light};${opts.delay ? `animation-delay:${opts.delay}ms;` : ""}`;
  const ability = abilityText(def.ability);
  const tag = opts.asButton === false ? "div" : "button";
  const attrs =
    tag === "button"
      ? `type="button" data-hand-index="${opts.handIndex ?? ""}" aria-label="${def.name}, motif ${motif.name}, nilai ${def.value}, biaya ${def.cost} benang"`
      : "";
  return `<${tag} class="${classes.join(" ")}" style="${style}" ${attrs} title="${def.name} — ${def.flavor}">
    <span class="card-top">
      <span class="card-value">${def.value}</span>
      <span class="card-cost ${def.cost === 0 ? "free" : ""}">${def.cost === 0 ? "GRATIS" : `🧵 ${def.cost}`}</span>
    </span>
    ${opts.keyLabel ? `<span class="card-key">${opts.keyLabel}</span>` : ""}
    <span class="card-rarity">${rarityStars(def.rarity)}</span>
    <span class="card-art">${motifSvg(entry.motif, 56)}</span>
    <span class="card-motif">${motif.name}${entry.dyed ? " ✦diwarnai" : ""}</span>
    <span class="card-name">${def.name}</span>
    ${ability ? `<span class="card-ability">${ability}</span>` : ""}
  </${tag}>`;
}

function pips(value, max, kind) {
  let html = "";
  for (let i = 0; i < max; i++) {
    html += `<span class="pip ${i < value ? `on-${kind}` : ""}"></span>`;
  }
  return `<div class="pips">${html}</div>`;
}

function campaignStrip(campaign) {
  const dots = campaign.results
    .map((r, i) => {
      let cls = "campaign-dot";
      let label = String(i + 1);
      if (r === "win") { cls += " done"; label = "✓"; }
      else if (r === "lose") { cls += " lost"; label = "✗"; }
      else if (i === campaign.clothIndex) { cls += " now"; label = String(i + 1); }
      return `<span class="${cls}" title="Kain ${i + 1}">${label}</span>`;
    })
    .join("");
  return `<div>
    <div style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-dim);margin-bottom:5px">Campaign 8 kain</div>
    <div class="campaign-strip">${dots}</div>
  </div>`;
}

function clothHtml(state, ui) {
  const ev = evaluate(state);
  const glowCells = new Set();
  for (const combo of [...ev.player.combos, ...ev.rival.combos]) {
    for (const c of combo.cells) glowCells.add(c);
  }
  const cells = state.board.map((cell, i) => {
    const classes = ["cell"];
    if (!cell && !state.locked.has(i)) classes.push("empty");
    if (state.locked.has(i)) classes.push("locked");
    if (ui.cursor === i) classes.push("cursor");
    if (ui.hintCell === i) classes.push("hint-cell");
    if (ui.intentCell === i && !cell) classes.push("intent-cell");
    if (glowCells.has(i)) classes.push("combo-glow");
    if (ui.justPlaced === i) classes.push("just-placed");
    let inner = `<span class="cell-coord">${cellName(i)}</span>`;
    if (state.locked.has(i) && !cell) {
      inner += `<span class="wax">🕯️</span><span class="lock-lbl">TERKUNCI LILIN</span>`;
    } else if (cell) {
      const motif = MOTIF_BY_ID[cell.motif];
      const owner = cell.side === "player" ? "mine" : "theirs";
      const ownerLbl = cell.side === "player" ? "KAMU" : "RIVAL";
      const bonus = cell.bonus > 0 ? `<span class="pbonus">+${cell.bonus}</span>` : "";
      const doubled =
        state.cloth.doubleMotif === cell.motif ? `<span class="pbonus" style="left:auto;right:34px">×2</span>` : "";
      inner += `<span class="placed ${owner}" style="--mc:${motif.color};--mc-soft:${motif.soft}" title="${cell.name} — ${motif.name}">
        ${bonus}${doubled}<span class="pv">${cell.value + (cell.bonus ?? 0)}</span>
        ${motifSvg(cell.motif, 52)}
        <span class="powner">${ownerLbl} · ${motif.name.toUpperCase()}</span>
      </span>`;
    }
    return `<div class="${classes.join(" ")}" data-cell="${i}" role="button" tabindex="-1" aria-label="Sel ${cellName(i)}">${inner}</div>`;
  });
  return `<div class="cloth" id="cloth">${cells.join("")}</div>`;
}

function comboStrip(state) {
  const ev = evaluate(state);
  const tags = [];
  for (const c of ev.player.combos) {
    tags.push(`<span class="combo-tag">✦ ${c.name} +${c.points}</span>`);
  }
  for (const c of ev.rival.combos) {
    tags.push(`<span class="combo-tag rival">✦ ${c.name} +${c.points} (rival)</span>`);
  }
  if (tags.length === 0) {
    return `<div class="combo-strip"><span style="font-size:12.5px;color:var(--ink-faint)">Belum ada combo aktif — susun pola motif yang sama (baris, sudut, silang, cincin…).</span></div>`;
  }
  return `<div class="combo-strip">${tags.join("")}</div>`;
}

function logHtml(log) {
  const items = log.slice(-4).map((line) => `<li>${line}</li>`).join("");
  return `<div class="log-box"><div class="log-lbl">Catatan meja sulam</div><ul>${items || "<li>Kain dibentangkan. Giliranmu menyulam duluan.</li>"}</ul></div>`;
}

/**
 * Seluruh layar meja. ui: { selected, cursor, hint, intent, justPlaced,
 * banner, canUndo, dyeMode }
 */
export function tableScreen({ state, campaign, rival, ui }) {
  const ev = evaluate(state);
  const diff = ev.player.total - ev.rival.total;
  const diffText =
    diff > 0
      ? `Kamu unggul <b>${diff}</b> poin`
      : diff < 0
        ? `Rival unggul <b>${-diff}</b> poin`
        : "Skor imbang";
  const hand = state.player.hand
    .map((entry, i) =>
      cardHtml(entry, {
        handIndex: i,
        keyLabel: String(i + 1),
        selected: ui.selected === i,
        unaffordable: cardDef(entry).cost > state.player.thread,
        hint: ui.hint && ui.hint.move.handIndex === i,
        dealt: ui.dealt,
        delay: i * 70,
      }),
    )
    .join("");
  const rivalBacks = state.rival.hand
    .map(() => `<span class="card-back" title="Kartu rival">${motifSvg(rival.motif, 30)}</span>`)
    .join("");
  const intent = ui.intent;
  const intentHtml = intent
    ? `<div class="intent-box">
        <div class="intent-lbl">⚠ Intent rival — telegraf langkah berikutnya</div>
        <div class="intent-main">${motifName(intent.entry.motif)} ${intent.def.value} → sel ${cellName(intent.move.cell)}</div>
        <div class="intent-why">${intent.reason}</div>
      </div>`
    : `<div class="intent-box"><div class="intent-lbl">Intent rival</div>
        <div class="intent-why">Rival kehabisan langkah legal. Kain hampir selesai.</div></div>`;
  const hintHtml = ui.hint
    ? `<div class="hint-box">
        <div class="hint-lbl">💡 Hint empu</div>
        <div class="hint-main">${ui.hint.reason.main}</div>
        <div class="hint-why">${ui.hint.reason.why}</div>
        ${ui.hint2 ? `<div class="hint-why" style="margin-top:6px"><b>Alternatif:</b> ${ui.hint2.reason.main} ${ui.hint2.reason.why}</div>` : ""}
      </div>`
    : `<div class="hint-box">
        <div class="hint-lbl">💡 Hint empu</div>
        <div class="hint-why">Tekan <span class="kbd">H</span> atau tombol Hint untuk saran langkah beralasan.</div>
      </div>`;

  return `<div class="screen">
    ${topbar(`
      <button class="btn ghost small" data-action="codex">📖 Codex (C)</button>
      <button class="btn ghost small" data-action="sound">${ui.muted ? "🔇 Suara mati" : "🔊 Suara"}</button>
      <button class="btn ghost small" data-action="quit">Keluar</button>
    `)}
    <div class="table-wrap">
      <div class="col">
        <div class="panel" style="padding:13px 15px">
          <h3>Roda counter 5 motif</h3>
          ${wheelHtml(ui.selectedMotif)}
          <div class="wheel-caption">Kiri <b>meng-counter</b> kanan: bersebelahan dengan rival yang di-counter = <b>+2/tetangga</b>, +1 pewarna.</div>
        </div>
        <div class="hud-row">
          <div class="hud-box thread">
            <div class="hud-lbl"><span>🧵 Benang</span><span>/${MAX_THREAD}</span></div>
            <div class="hud-num" id="hud-thread">${state.player.thread}</div>
            ${pips(state.player.thread, MAX_THREAD, "thread")}
            <div class="hud-sub">Kartu kuat makan benang; combo mengembalikan. +2/giliran.</div>
          </div>
          <div class="hud-box dye">
            <div class="hud-lbl"><span>🎨 Pewarna</span><span>/${MAX_DYE}</span></div>
            <div class="hud-num" id="hud-dye">${state.player.dye}</div>
            ${pips(state.player.dye, MAX_DYE, "dye")}
            <div class="hud-sub">Jurus motif: ganti motif kartu / buka sel terkunci.</div>
          </div>
        </div>
        <div class="panel" style="padding:13px 15px">
          <div class="score-duel">
            <div class="score-side me"><div class="who">Kamu</div><div class="pts" id="score-me">${ev.player.total}</div></div>
            <div class="score-vs">vs</div>
            <div class="score-side rival"><div class="who">${rival.name.split(" ")[0]}</div><div class="pts" id="score-rival">${ev.rival.total}</div></div>
          </div>
          <div class="score-note">${diffText} · nilai sel ${ev.player.base}–${ev.rival.base} · counter ${ev.player.counterPts}–${ev.rival.counterPts} · combo ${ev.player.comboPts}–${ev.rival.comboPts}</div>
        </div>
        ${campaignStrip(campaign)}
        <div class="turn-banner ${ui.rivalThinking ? "rival-turn" : ""}">${ui.banner}</div>
      </div>

      <div class="col col-center">
        <div class="cloth-frame">
          <div class="cloth-head">
            <span class="cloth-name">Kain ${campaign.clothIndex + 1}/8 — ${state.cloth.name}</span>
            <span class="cloth-mod"><b>${state.cloth.modName}:</b> ${state.cloth.modDesc}</span>
          </div>
          ${clothHtml(state, ui)}
          <div class="cloth-foot">
            <span>Sisa sel kosong: <b>${state.board.filter((c, i) => !c && !state.locked.has(i)).length}</b> · terkunci: <b>${state.locked.size}</b></span>
            <span>Dek kamu ${state.player.deck.length} · dek rival ${state.rival.deck.length}</span>
          </div>
        </div>
        ${comboStrip(state)}
        <div class="hand-zone">
          <div class="hand-lbl"><span>Tanganmu — klik kartu lalu klik sel, atau</span> <span class="kbd">1</span>–<span class="kbd">${state.player.hand.length}</span> <span>+ panah +</span> <span class="kbd">Enter</span></div>
          <div class="hand" id="hand">${hand || '<span style="color:var(--ink-dim)">Tangan kosong — kain selesai.</span>'}</div>
        </div>
      </div>

      <div class="col">
        <div class="panel" style="padding:13px 15px">
          <div class="rival-card">
            <div class="rival-portrait" style="--rc:${rival.color};--rc-soft:${rival.soft}">${motifSvg(rival.motif, 46)}</div>
            <div>
              <div class="rival-name">${rival.name}</div>
              <div class="rival-title">${rival.title} · motif ${motifName(rival.motif)}</div>
              <div class="rival-habit">${rival.desc}</div>
            </div>
          </div>
          <div style="margin-top:10px">
            <div class="hand-lbl" style="justify-content:center">Tangan rival · 🧵 ${state.rival.thread} · 🎨 ${state.rival.dye}</div>
            <div class="rival-hand" style="margin-top:6px">${rivalBacks}</div>
          </div>
        </div>
        ${intentHtml}
        ${hintHtml}
        <div class="action-row">
          <button class="btn" data-action="hint" ${ui.rivalThinking ? "disabled" : ""}>💡 Hint (H)</button>
          <button class="btn" data-action="undo" ${ui.canUndo && !ui.rivalThinking ? "" : "disabled"}>↩ Undo (U)</button>
          <button class="btn" data-action="dye" ${state.player.dye > 0 && !ui.rivalThinking ? "" : "disabled"}>🎨 Pewarna (D)</button>
        </div>
        ${logHtml(state.log)}
      </div>
    </div>
    ${scaleFooter()}
  </div>`;
}
