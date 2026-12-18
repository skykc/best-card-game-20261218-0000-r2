// Ambil 4 screenshot 1280x720 dari adegan panggung game (?scene=...).
// Adegan dibangun lewat engine asli, jadi frame adalah render sungguhan.
// Butuh puppeteer dari shot-tools: NODE_PATH=~/workspace/makefun/shot-tools/node_modules
// atau jalankan dari folder shot-tools. Server statis dinyalakan sendiri.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..");
const PORT = 8931;

const SCENES = [
  ["cover", "1-cover.jpg", 23],
  ["codex", "2-codex.jpg", 20261218],
  ["draft", "3-draft-campaign.jpg", 20261218],
  ["ledger", "4-victory-ledger.jpg", 20261218],
];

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
      /* coba kandidat berikutnya */
    }
  }
  throw new Error("puppeteer tidak ditemukan");
}

const server = spawn("python3", ["-m", "http.server", String(PORT), "--directory", join(repo, "game")], {
  stdio: "ignore",
});
try {
  await new Promise((r) => setTimeout(r, 900));
  const puppeteer = await loadPuppeteer();
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--window-size=1280,720"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  mkdirSync(join(repo, "screenshots"), { recursive: true });
  for (const [scene, file, seed] of SCENES) {
    await page.goto(`http://127.0.0.1:${PORT}/index.html?scene=${scene}&seed=${seed}`, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });
    await new Promise((r) => setTimeout(r, 650));
    const path = join(repo, "screenshots", file);
    await page.screenshot({ path, type: "jpeg", quality: 82 });
    console.log(file, statSync(path).size, "byte");
  }
  await browser.close();
} finally {
  server.kill();
}
