// Playtest otomatis di browser sungguhan: mulai campaign, pakai hint,
// taruh kartu, undo, jurus pewarna, selesaikan satu kain penuh, masuk
// draft, pilih draft, dan pastikan kain berikutnya mulai. Gagal keras
// (exit 1) bila ada langkah yang macet atau error konsol.
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..");
const PORT = 8932;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loadPuppeteer() {
  const candidates = [
    "puppeteer",
    join(process.env.HOME, "workspace/makefun/shot-tools/node_modules/puppeteer/lib/puppeteer/puppeteer.js"),
  ];
  for (const c of candidates) {
    try {
      const mod = await import(c);
      return mod.default ?? mod;
    } catch {
      /* kandidat berikutnya */
    }
  }
  throw new Error("puppeteer tidak ditemukan");
}

function assert(cond, label) {
  if (!cond) throw new Error(`PLAYTEST GAGAL: ${label}`);
  console.log(`ok - ${label}`);
}

const server = spawn("python3", ["-m", "http.server", String(PORT), "--directory", join(repo, "game")], {
  stdio: "ignore",
});
try {
  await sleep(900);
  const puppeteer = await loadPuppeteer();
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1280,720"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: "networkidle0" });
  assert(await page.$('[data-action="start"]'), "layar judul + tombol mulai");
  await page.click('[data-action="start"]');
  await sleep(400);
  assert((await page.evaluate(() => window.__game.screen)) === "table", "meja kain 1 mulai");
  assert(await page.$("#cloth .cell"), "kain 4x4 ter-render");
  assert(await page.$(".intent-box"), "panel intent rival terlihat");

  // Hint beralasan
  await page.keyboard.press("h");
  await sleep(200);
  const hint = await page.evaluate(() => window.__game.ui.hint?.reason?.main ?? null);
  assert(hint, `hint beralasan: ${hint}`);

  // Taruh kartu lewat klik sel hint, tunggu rival membalas
  const hintCell = await page.evaluate(() => window.__game.ui.hint.move.cell);
  await page.click(`[data-cell="${hintCell}"]`);
  await sleep(1300);
  const placed = await page.evaluate(
    () => window.__game.state.board.filter(Boolean).length,
  );
  assert(placed >= 2, `kartu pemain + balasan rival di kain (${placed} sel terisi)`);

  // Undo sepasang langkah
  await page.keyboard.press("u");
  await sleep(250);
  const afterUndo = await page.evaluate(
    () => window.__game.state.board.filter(Boolean).length,
  );
  assert(afterUndo === placed - 2, `undo menarik sepasang langkah (${placed} -> ${afterUndo})`);

  // Jurus pewarna: buka overlay lalu batalkan
  await page.keyboard.press("d");
  await sleep(250);
  assert(await page.$('[data-overlay="dye"]'), "overlay jurus pewarna terbuka");
  await page.keyboard.press("Escape");
  await sleep(150);

  // Codex lalu kembali
  await page.keyboard.press("c");
  await sleep(250);
  assert((await page.evaluate(() => window.__game.screen)) === "codex", "codex terbuka");
  await page.keyboard.press("Escape");
  await sleep(200);
  assert((await page.evaluate(() => window.__game.screen)) === "table", "kembali ke meja");

  // Selesaikan kain penuh memakai hint tiap giliran
  let guard = 0;
  while (guard++ < 40) {
    const screen = await page.evaluate(() => window.__game.screen);
    if (screen === "cloth-end") break;
    const thinking = await page.evaluate(() => window.__game.ui.rivalThinking);
    if (thinking) {
      await sleep(450);
      continue;
    }
    await page.keyboard.press("h");
    await sleep(120);
    const move = await page.evaluate(() => {
      const h = window.__game.ui.hint;
      return h ? { handIndex: h.move.handIndex, cell: h.move.cell } : null;
    });
    if (!move) {
      await sleep(600);
      continue;
    }
    await page.evaluate(
      (m) => window.__game.place(m.handIndex, m.cell),
      move,
    );
    await sleep(1050);
  }
  const endScreen = await page.evaluate(() => window.__game.screen);
  assert(endScreen === "cloth-end", `kain penuh selesai -> overlay akhir (${endScreen})`);
  const score = await page.evaluate(() => {
    const ev = window.__game.evaluate();
    return `${ev.player.total}-${ev.rival.total} winner=${window.__game.state.winner}`;
  });
  console.log(`skor akhir kain: ${score}`);

  // Lanjut: draft bila menang, coba lagi bila kalah — keduanya harus jalan
  const winner = await page.evaluate(() => window.__game.state.winner);
  if (winner === "player") {
    await page.click('[data-action="to-draft"]');
    await sleep(350);
    assert((await page.evaluate(() => window.__game.screen)) === "draft", "draft antar kain terbuka");
    await page.keyboard.press("1");
    await sleep(450);
    assert((await page.evaluate(() => window.__game.screen)) === "table", "pilih draft -> kain berikutnya mulai");
    const clothIndex = await page.evaluate(() => window.__game.campaign.clothIndex);
    assert(clothIndex === 1, `campaign maju ke kain 2 (index ${clothIndex})`);
  } else {
    await page.click('[data-action="retry"]');
    await sleep(450);
    assert((await page.evaluate(() => window.__game.screen)) === "table", "coba lagi kain -> meja mulai lagi");
  }

  // Jalur draft dari adegan panggung: pilih 1 dari 3 -> kain berikutnya
  await page.goto(`http://127.0.0.1:${PORT}/index.html?scene=draft&seed=7`, {
    waitUntil: "networkidle0",
  });
  await sleep(350);
  assert((await page.evaluate(() => window.__game.screen)) === "draft", "adegan draft terbuka");
  const deckBefore = await page.evaluate(() => window.__game.campaign.deckIds.length);
  await page.keyboard.press("1");
  await sleep(500);
  assert((await page.evaluate(() => window.__game.screen)) === "table", "draft kartu -> kain mulai");
  const deckAfter = await page.evaluate(() => window.__game.campaign.deckIds.length);
  assert(deckAfter === deckBefore + 1, `kartu draft masuk dek (${deckBefore} -> ${deckAfter})`);

  assert(errors.length === 0, `tanpa error konsol (${errors.join("; ") || "bersih"})`);
  await browser.close();
  console.log("PLAYTEST LULUS");
} finally {
  server.kill();
}
