// MEGA MENDUNG AGUNG — titik masuk penyerahan (Node 22, pustaka standar).
//
// Game-nya sendiri adalah folder game/ di sebelah file ini: berkas statis
// yang dibuka browser desktop secara offline (game/index.html + modul ES,
// tanpa pustaka dan tanpa permintaan jaringan). Program ini menyerahkan
// game tersebut: menyalin game/ dan screenshots/ ke folder keluaran lalu
// menulis dossier.json — ringkasan yang dibaca juri — memakai pustaka
// vendored make.fun di vendor/makefun-game.ts (disalin utuh dari kit).
//
// Semua path diselesaikan relatif terhadap file ini (import.meta.url),
// bukan direktori kerja, karena grader boleh menjalankannya dari mana saja.
// Di luar kontainer grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Sajikan game secara lokal untuk playtest:
//   python3 -m http.server 8080 --directory game
// lalu buka http://localhost:8080 (tambah ?scene=cover|codex|draft|ledger
// untuk adegan panggung screenshot).

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Batas penilai: teks dossier, maksimal 4 screenshot @256 KiB, dan ukuran
// folder game. Angka-angka ini meniru caps scorer supaya penolakan
// ketahuan di sini, bukan di grader.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

// Folder keluaran di grader adalah mount point: jangan pernah menghapus
// direktorinya sendiri. Buat bila belum ada, lalu kosongkan isinya satu
// per satu supaya run ulang tidak meninggalkan berkas basi.
function prepareOutput(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  prepareOutput(outDir);
  copyTree(join(here, "game"), join(outDir, "game"));
  const shotsFrom = join(here, "screenshots");
  if (existsSync(shotsFrom)) {
    copyTree(shotsFrom, join(outDir, "screenshots"));
  } else {
    mkdirSync(join(outDir, "screenshots"), { recursive: true });
  }

  try {
    const dossier = buildDossier(outDir, caps);
    writeFileSync(join(outDir, "dossier.json"), dossier);
    const shots = readdirSync(join(outDir, "screenshots")).length;
    console.log(
      `MEGA MENDUNG AGUNG: game + ${shots} screenshot disalin, dossier.json ${dossier.length} byte ditulis ke ${outDir}`,
    );
  } catch (err) {
    // buildDossier berhenti di penolakan pertama; cetak pesannya apa
    // adanya supaya batas yang dilanggar langsung terlihat, lalu gagal.
    console.error(`dossier ditolak: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}

main();
