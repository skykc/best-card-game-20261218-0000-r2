// Layar selain meja: judul, codex (motif/combo/rival), draft antar kain
// + peta campaign, dan ledger akhir kain / akhir campaign dengan score
// breakdown rinci. Keempat frame screenshot berasal dari layar-layar ini
// dan meja permainan — semuanya render asli kode game.

import { MOTIFS, motifSvg, wheelHtml, motifName } from "../data/motifs.js";
import { COMBOS } from "../data/combos.js";
import { RIVALS } from "../data/rivals.js";
import { CLOTHS } from "../data/campaign.js";
import { CARD_BY_ID, CARD_POOL, abilityText } from "../data/cards.js";
import { LORE } from "../data/lore.js";
import { GLOSSARY } from "../data/glossary.js";
import { ACHIEVEMENTS } from "../data/achievements.js";
import { topbar, scaleFooter, cardHtml, brandMark } from "./table.js";

export function titleScreen({ hasSave, muted }) {
  const fanCards = ["parang-11", "kawung-10", "mega-12", "truntum-11", "sekar-10"].map(
    (id) => ({ cardId: id, motif: CARD_BY_ID[id].motif, dyed: false }),
  );
  return `<div class="screen">
    ${topbar(`
      <button class="btn ghost small" data-action="gallery">🃏 Galeri 72 Kartu (G)</button>
      <button class="btn ghost small" data-action="codex">📖 Codex (C)</button>
      <button class="btn ghost small" data-action="sound">${muted ? "🔇 Suara mati" : "🔊 Suara"}</button>
    `)}
    <div class="title-wrap">
      <div class="title-left">
        <div class="title-kicker">Duel sulam batik · kain bersama 4×4</div>
        <div class="title-big">MEGA<br>MENDUNG<br>AGUNG</div>
        <p class="title-tag">Tiap giliran taruh <b>1 kartu motif</b> ke kain bersama — selesaikan <b>combo sendiri</b> atau <b>blokir pola telegraf rival</b>. Satu kartu tidak bisa keduanya.</p>
        <div class="title-rule">✦ ✦ ✦</div>
        <div class="title-cta">
          <button class="btn primary huge" data-action="start">🧵 Mulai Campaign 8 Kain</button>
          ${hasSave ? `<button class="btn huge" data-action="continue">Lanjutkan</button>` : ""}
          <button class="btn huge ghost" data-action="howto">Cara Main</button>
        </div>
        <div class="title-stats">
          <div class="stat-chip"><div class="num">72</div><div class="lbl">Kartu sulam</div></div>
          <div class="stat-chip"><div class="num">5</div><div class="lbl">Motif counter</div></div>
          <div class="stat-chip"><div class="num">18</div><div class="lbl">Combo bernama</div></div>
          <div class="stat-chip"><div class="num">5</div><div class="lbl">Rival AI</div></div>
          <div class="stat-chip"><div class="num">8</div><div class="lbl">Kain campaign</div></div>
        </div>
      </div>
      <div class="title-right">
        <div class="fan">${fanCards.map((c) => cardHtml(c, { asButton: false })).join("")}</div>
        <div class="panel">
          <h3>Roda counter lima motif</h3>
          ${wheelHtml()}
          <div class="wheel-caption">Parang › Kawung › Truntum › Mega Mendung › Sekar Jagad › Parang. Bersebelahan dengan kartu rival yang kamu counter: <b>+2 poin per tetangga</b> dan <b>+1 pewarna</b>.</div>
        </div>
        <div class="panel">
          <h2>Cara menang satu kain</h2>
          <ol class="howto-list">
            <li><span class="step">1</span><span>Taruh kartu motif ke sel kosong kain 4×4. Kartu kuat makan <b>benang</b>; combo mengembalikannya.</span></li>
            <li><span class="step">2</span><span>Susun <b>18 combo bernama</b> (baris, sudut, silang, cincin, tangga…) — combo aktif menyala emas di kain.</span></li>
            <li><span class="step">3</span><span>Baca <b>intent rival</b> yang selalu ditelegrafkan: blokir sel incarannya, atau kejar combomu sendiri.</span></li>
            <li><span class="step">4</span><span>Pakai <b>pewarna</b> untuk jurus motif: ganti motif kartu di tangan, atau buka sel terkunci lilin.</span></li>
          </ol>
        </div>
      </div>
    </div>
    ${scaleFooter('<span class="kbd">Enter</span> mulai · <span class="kbd">C</span> codex · keyboard + mouse penuh')}
  </div>`;
}

export function codexScreen({ backLabel = "← Kembali" }) {
  const motifItems = MOTIFS.map(
    (m) => `<div class="codex-item">
      <div class="motif-row">${motifSvg(m.id, 44)}
        <div>
          <div class="m-name" style="color:${m.light}">${m.name} <span style="color:var(--ink-faint);font-size:12px">· ${m.shape}</span></div>
          <div class="m-beats">Meng-counter ${motifName(m.beats)} — ${m.beatVerb}.</div>
          <div class="m-desc">${m.philosophy}</div>
        </div>
      </div>
    </div>`,
  ).join("");
  const comboItems = COMBOS.map(
    (c) => `<div class="codex-item">
      <div class="ci-head"><span class="ci-name">✦ ${c.name}</span><span class="ci-pts">+${c.points} poin</span></div>
      <div class="ci-desc">${c.desc}</div>
      <div class="ci-fx">${c.fxText} <span style="color:var(--ink-faint)">${c.lore}</span></div>
    </div>`,
  ).join("");
  const rivalItems = RIVALS.map(
    (r) => `<div class="codex-item">
      <div class="motif-row">
        <span class="rival-portrait" style="width:52px;height:52px;--rc:${r.color};--rc-soft:${r.soft}">${motifSvg(r.motif, 34)}</span>
        <div>
          <div class="m-name" style="color:var(--gold-2)">${r.name}</div>
          <div class="m-beats">${r.title} · motif ${motifName(r.motif)}</div>
          <div class="m-desc">${r.desc}</div>
        </div>
      </div>
    </div>`,
  ).join("");
  return `<div class="screen">
    ${topbar(`<button class="btn" data-action="back">${backLabel} (Esc)</button>`)}
    <div class="codex-wrap">
      <div class="panel codex-col">
        <h2>5 Motif & Roda Counter</h2>
        <div style="margin-bottom:10px">${wheelHtml()}</div>
        <div class="codex-list">${motifItems}</div>
      </div>
      <div class="panel codex-col">
        <h2>18 Combo Bernama</h2>
        <div class="codex-list">${comboItems}</div>
      </div>
      <div class="panel codex-col">
        <h2>5 Rival & Habits-nya</h2>
        <div class="codex-list">${rivalItems}</div>
      </div>
    </div>
    ${scaleFooter()}
  </div>`;
}

export function campaignMapHtml(campaign) {
  return `<div class="campaign-map">${CLOTHS.map((cloth, i) => {
    const result = campaign.results[i];
    let cls = "map-node";
    let resultText = "belum disulam";
    if (result === "win") { cls += " done"; resultText = "✓ MENANG"; }
    else if (result === "lose") { cls += " lost"; resultText = "✗ KALAH"; }
    else if (i === campaign.clothIndex) { cls += " now"; resultText = "▶ KAIN INI"; }
    const ledger = campaign.ledger[i];
    if (ledger) resultText += ` ${ledger.player}–${ledger.rival}`;
    return `<div class="${cls}">
      <div class="mn-num">KAIN ${i + 1}/8</div>
      <div class="mn-name">${cloth.name}</div>
      <div class="mn-mod">${cloth.modName}</div>
      <div class="mn-result">${resultText}</div>
    </div>`;
  }).join("")}</div>`;
}

export function draftScreen({ campaign, choices, lastResult }) {
  const cards = choices
    .map((choice, i) => {
      let art = "";
      if (choice.kind === "card") {
        const def = CARD_BY_ID[choice.cardId];
        art = motifSvg(def.motif, 84);
      } else if (choice.kind === "relic") {
        art = `<span style="font-size:72px;line-height:1">🏺</span>`;
      } else {
        art = `<span style="font-size:72px;line-height:1">${choice.supply === "thread" ? "🧵" : "🎨"}</span>`;
      }
      const kindLabel =
        choice.kind === "card" ? "Kartu untuk dekmu" : choice.kind === "relic" ? "Relik bengkel" : "Bekal sekali pakai";
      return `<button class="draft-card" data-draft-index="${i}" type="button">
        <div class="dc-kind">${kindLabel} · tombol ${i + 1}</div>
        <div class="dc-art">${art}</div>
        <div class="dc-name">${choice.name}</div>
        <div class="dc-desc">${choice.desc}</div>
        <div class="dc-pick">PILIH INI →</div>
      </button>`;
    })
    .join("");
  const next = CLOTHS[campaign.clothIndex];
  return `<div class="screen">
    ${topbar(`<button class="btn ghost small" data-action="codex">📖 Codex (C)</button>`)}
    <div class="center-wrap">
      <div>
        <div class="center-title">Draft Antar Kain — Pilih 1 dari 3</div>
        <p class="center-sub" style="margin-top:8px">${lastResult} Berikutnya: <b>Kain ${campaign.clothIndex + 1}/8 — ${next.name}</b> (${next.modName}: ${next.modDesc})</p>
      </div>
      <div class="draft-row">${cards}</div>
      ${campaignMapHtml(campaign)}
    </div>
    ${scaleFooter('<span class="kbd">1</span>–<span class="kbd">3</span> pilih draft · peta campaign 8 kain di atas')}
  </div>`;
}

function breakdownTable(ev, rivalName) {
  const row = (label, a, b) =>
    `<tr><td>${label}</td><td class="num">${a}</td><td class="num">${b}</td></tr>`;
  const comboList = (side) =>
    ev[side].combos.length
      ? ev[side].combos.map((c) => `${c.name} +${c.points}`).join(" · ")
      : "tidak ada combo";
  return `<div class="panel breakdown">
    <table>
      <tr><th>Rincian skor kain</th><th class="num">Kamu</th><th class="num">${rivalName}</th></tr>
      ${row("Nilai sel di kain", ev.player.base, ev.rival.base)}
      ${row("Bonus counter tetangga (+2)", ev.player.counterPts, ev.rival.counterPts)}
      ${row("Poin combo bernama", ev.player.comboPts, ev.rival.comboPts)}
      ${row("Sel yang dipegang", ev.player.cells, ev.rival.cells)}
      <tr class="total"><td>TOTAL</td><td class="num">${ev.player.total}</td><td class="num">${ev.rival.total}</td></tr>
    </table>
    <p style="margin-top:10px;font-size:13.5px;color:var(--ink-dim);line-height:1.55">
      <b style="color:var(--good)">Combomu:</b> ${comboList("player")}<br>
      <b style="color:#ffb3a7">Combo rival:</b> ${comboList("rival")}
    </p>
  </div>`;
}

export function clothEndScreen({ state, campaign, rival, evaluation }) {
  const won = state.winner === "player";
  const draw = state.winner === "draw";
  const verdict = won ? "KAIN MENANG!" : draw ? "KAIN IMBANG" : "KAIN KALAH";
  const verdictCls = won ? "win" : draw ? "draw" : "lose";
  const line = won ? rival.loseLine : draw ? "Dua empu, satu kain, tidak ada yang mengalah." : rival.winLine;
  const isLast = campaign.clothIndex >= CLOTHS.length - 1;
  const cta = won
    ? isLast
      ? `<button class="btn primary huge" data-action="finish-campaign">🏆 Lihat Ledger Campaign</button>`
      : `<button class="btn primary huge" data-action="to-draft">Draft Antar Kain →</button>`
    : `<button class="btn primary huge" data-action="retry">↩ Coba Lagi Kain Ini (+1 benang awal)</button>
       <button class="btn huge ghost" data-action="quit">Ke Judul</button>`;
  return `<div class="screen">
    ${topbar(`<button class="btn ghost small" data-action="codex">📖 Codex (C)</button>`)}
    <div class="center-wrap">
      <div>
        <div class="verdict ${verdictCls}">${verdict}</div>
        <p class="center-sub" style="margin-top:8px">Kain ${campaign.clothIndex + 1}/8 — ${state.cloth.name} selesai <b>${evaluation.player.total}–${evaluation.rival.total}</b> melawan ${rival.name}.<br><i>“${line}”</i></p>
      </div>
      ${breakdownTable(evaluation, rival.name.split(" ")[0])}
      <div class="title-cta" style="justify-content:center">${cta}</div>
      ${campaignMapHtml(campaign)}
    </div>
    ${scaleFooter('<span class="kbd">Enter</span> lanjut · score breakdown rinci di atas')}
  </div>`;
}

export function campaignEndScreen({ campaign }) {
  const wins = campaign.results.filter((r) => r === "win").length;
  const totalPlayer = campaign.ledger.reduce((s, l) => s + (l?.player ?? 0), 0);
  const totalRival = campaign.ledger.reduce((s, l) => s + (l?.rival ?? 0), 0);
  const champion = wins >= 6;
  const rows = CLOTHS.map((cloth, i) => {
    const l = campaign.ledger[i];
    const r = campaign.results[i];
    return `<tr>
      <td>Kain ${i + 1} — ${cloth.name}</td>
      <td>${cloth.modName}</td>
      <td class="num">${l ? `${l.player}–${l.rival}` : "—"}</td>
      <td class="num" style="color:${r === "win" ? "var(--good)" : r === "lose" ? "#ffb3a7" : "var(--ink-dim)"}">${r === "win" ? "✓ MENANG" : r === "lose" ? "✗ KALAH" : "—"}</td>
    </tr>`;
  }).join("");
  return `<div class="screen">
    ${topbar("")}
    <div class="center-wrap">
      <div>
        <div class="verdict ${champion ? "win" : "draw"}">${champion ? "🏆 EMPU AGUNG!" : "CAMPAIGN SELESAI"}</div>
        <p class="center-sub" style="margin-top:8px">Kamu memenangi <b>${wins} dari 8 kain</b> dengan total poin <b>${totalPlayer}–${totalRival}</b>. ${champion ? "Kain-kainmu layak dipajang di pendapa." : "Menang 6 kain atau lebih untuk gelar Empu Agung — sulam lagi!"}</p>
      </div>
      <div class="panel breakdown">
        <table>
          <tr><th>Ledger campaign</th><th>Modifier</th><th class="num">Skor</th><th class="num">Hasil</th></tr>
          ${rows}
          <tr class="total"><td>TOTAL 8 KAIN</td><td></td><td class="num">${totalPlayer}–${totalRival}</td><td class="num">${wins}/8</td></tr>
        </table>
      </div>
      
      <div class="combo-strip" style="max-width:900px">
        ${ACHIEVEMENTS.map((a) => {
          const got = (campaign.achievements ?? []).includes(a.id);
          return `<span class="combo-tag" style="${got ? "" : "opacity:.38"}" title="${a.desc}">${a.icon} ${a.name}${got ? " ✓" : ""}</span>`;
        }).join("")}
      </div>
      <div class="title-cta" style="justify-content:center">
        <button class="btn primary huge" data-action="start">🧵 Campaign Baru</button>
        <button class="btn huge ghost" data-action="quit">Ke Judul</button>
      </div>
    </div>
    ${scaleFooter()}
  </div>`;
}

export function howtoOverlay() {
  return `<div class="overlay" data-overlay="howto">
    <div class="overlay-card">
      <h2>Cara Main — MEGA MENDUNG AGUNG</h2>
      <p><b>Satu kalimat:</b> tiap giliran taruh 1 kartu motif ke kain bersama 4×4 — selesaikan combo sendiri <b>atau</b> blokir pola telegraf rival; satu kartu tidak bisa keduanya.</p>
      <p><b>Roda counter:</b> Parang › Kawung › Truntum › Mega Mendung › Sekar Jagad › Parang. Kartu yang bersebelahan (atas/bawah/kiri/kanan) dengan kartu rival yang di-counter-nya bernilai <b>+2 per tetangga</b> dan memberi +1 pewarna saat ditaruh.</p>
      <p><b>Benang 🧵</b> adalah biaya kartu kuat (0–4). Kamu dapat +2 benang tiap awal giliran, dan combo mengembalikan benang. <b>Pewarna 🎨</b> untuk jurus motif: ganti motif kartu di tanganmu, atau buka sel yang terkunci lilin — masing-masing 1 pewarna, kapan pun di giliranmu.</p>
      <p><b>18 combo bernama</b> dari pola kain (baris, kolom, sudut, jantung, diagonal, silang, X, cincin, tangga, pasangan, blok, pagar, lompat kuda, mayoritas, roda lima, kain penuh) memberi poin plus efek nyata: benang kembali, pewarna, kunci sel, atau nilai tetangga naik. Combo aktif menyala emas.</p>
      <p><b>Intent rival</b> selalu terlihat: motif, sel incaran, dan alasannya. Itu langkah yang sungguh akan ia ambil bila papan tidak berubah — blokir selnya dan rencananya batal. Lima rival punya habits berbeda: penyelesai pola, pemblokir, pemburu combo, penimbun benang, peniru motif.</p>
      <p><b>Campaign 8 kain</b> dengan modifier bernama (Truntum ganda, sel tengah terkunci, sudut emas…). Di antara kain ada <b>draft 3-pilih-1</b>: kartu pusaka, relik bengkel, atau bekal. Kalah satu kain boleh coba lagi dengan +1 benang awal.</p>
      <p><b>Keyboard:</b> <span class="kbd">1</span>–<span class="kbd">6</span> pilih kartu, panah gerakkan kursor, <span class="kbd">Enter</span> taruh, <span class="kbd">H</span> hint beralasan, <span class="kbd">U</span> undo sepasang langkah, <span class="kbd">D</span> jurus pewarna, <span class="kbd">C</span> codex, <span class="kbd">Esc</span> tutup/kembali.</p>
      <div class="overlay-actions"><button class="btn primary" data-action="close-overlay">Siap Menyulam</button></div>
    </div>
  </div>`;
}

export function dyeOverlay({ entry, lockedCells }) {
  const def = CARD_BY_ID[entry.cardId];
  const choices = MOTIFS.filter((m) => m.id !== entry.motif)
    .map(
      (m) => `<button class="dye-choice" data-dye-motif="${m.id}" style="--mc:${m.color}">${motifSvg(m.id, 26)} Jadi ${m.name}</button>`,
    )
    .join("");
  const unlockNote =
    lockedCells.length > 0
      ? `<p style="margin-top:12px">Atau klik sel terkunci lilin di kain untuk membukanya (1 pewarna). Sel terkunci sekarang: <b>${lockedCells.join(", ")}</b>.</p>`
      : `<p style="margin-top:12px">Tidak ada sel terkunci saat ini.</p>`;
  return `<div class="overlay" data-overlay="dye">
    <div class="overlay-card">
      <h2>🎨 Jurus Pewarna</h2>
      <p>Warnai ulang <b>${def.name}</b> (sekarang ${motifName(entry.motif)} ${def.value}) menjadi motif lain — 1 pewarna. Motif baru bisa menyelesaikan combo atau meng-counter tetangga rival.</p>
      <div class="dye-row">${choices}</div>
      ${unlockNote}
      <div class="overlay-actions"><button class="btn ghost" data-action="close-overlay">Batal (Esc)</button></div>
    </div>
  </div>`;
}

export function galleryScreen() {
  const byMotif = MOTIFS.map((motif) => {
    const cards = CARD_POOL.filter((c) => c.motif === motif.id && !c.pusaka);
    return `<div class="panel" style="padding:13px 15px">
      <h3 style="color:${motif.light}">${motif.name} — ${motif.shape} · meng-counter ${motifName(motif.beats)}</h3>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        ${cards.map((c) => cardHtml({ cardId: c.id, motif: c.motif, dyed: false }, { asButton: false })).join("")}
      </div>
    </div>`;
  }).join("");
  const pusaka = CARD_POOL.filter((c) => c.pusaka);
  return `<div class="screen">
    ${topbar(`<button class="btn" data-action="back">← Kembali (Esc)</button>`)}
    <div style="flex:1;overflow-y:auto;padding:4px 18px 12px;display:flex;flex-direction:column;gap:14px">
      <div class="center-title" style="font-size:36px">Galeri 72 Kartu Sulam</div>
      <p class="center-sub" style="margin:0 auto">60 kartu motif (12 per motif: nilai 2–9, biaya benang 0–4) + 12 kartu pusaka dari draft. Kemampuan saat ditaruh: benang, pewarna, angkat tetangga, lilin pengunci, gunting pembuka, jangkar anti-counter, gema motif sama.</p>
      ${byMotif}
      <div class="panel" style="padding:13px 15px">
        <h3>12 Kartu Pusaka — hanya dari draft antar kain</h3>
        <div style="display:flex;gap:9px;flex-wrap:wrap">
          ${pusaka.map((c) => cardHtml({ cardId: c.id, motif: c.motif, dyed: false }, { asButton: false })).join("")}
        </div>
        <p style="margin-top:10px;font-size:13.5px;color:var(--ink-dim);line-height:1.55">${pusaka
          .map((c) => `<b style="color:var(--gold-2)">${c.name}</b> (${motifName(c.motif)} ${c.value}, 🧵${c.cost}) ${abilityText(c.ability)}`)
          .join(" · ")}</p>
      </div>
      <div class="panel" style="padding:13px 15px">
        <h3>Catatan Bengkel</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          ${LORE.map(
            (l) => `<div class="codex-item"><div class="ci-name">${l.title}</div>
              <div class="ci-desc">${l.body}</div>
              <div class="ci-fx">${l.system}</div></div>`,
          ).join("")}
        </div>
      </div>
    </div>
      <div class="panel" style="padding:13px 15px">
        <h3>Glosarium Bengkel Sulam</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          ${GLOSSARY.map((g) => `<div class="codex-item"><span class="ci-name">${g.term}</span><div class="ci-desc">${g.meaning}</div></div>`).join("")}
        </div>
      </div>
    </div>
    ${scaleFooter()}
  </div>`;
}

export { brandMark };
