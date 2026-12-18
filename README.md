# MEGA MENDUNG AGUNG — duel sulam batik: 72 kartu, 5 motif, 18 combo, 5 rival

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/skykc/best-card-game-20261218-0000-r2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/skykc/best-card-game-20261218-0000-r2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Mekanik satu kalimat:** tiap giliran taruh 1 kartu motif ke kain bersama
4×4 — selesaikan combo sendiri **atau** blokir pola telegraf rival; satu
kartu tidak bisa keduanya.

![Meja permainan](screenshots/1-cover.jpg)

## Isi game

- **72 kartu sulam** — 60 kartu motif (12 per motif, nilai 2–9, biaya
  benang 0–4) + 12 kartu pusaka dari draft. Kemampuan saat ditaruh:
  +benang, +pewarna, angkat tetangga, lilin pengunci sel, gunting pembuka
  kunci, jangkar anti-counter, gema motif sama.
- **5 motif counter wheel** — Parang › Kawung › Truntum › Mega Mendung ›
  Sekar Jagad › Parang. Motif dibedakan warna **dan** bentuk (pisau
  diagonal, empat lingkaran, bintang, awan berlapis, bunga delapan
  kelopak) supaya terbaca dari thumbnail. Bersebelahan dengan kartu rival
  yang kamu counter: **+2 poin per tetangga** dan +1 pewarna.
- **18 combo bernama** dari pola kain — baris, kolom, sudut, jantung,
  diagonal, silang, X, cincin, tangga, pasangan ganda, blok empat, pagar
  tepi, lompat kuda, mayoritas, roda lima, kain penuh. Combo mengubah
  keadaan (benang kembali, pewarna, kunci sel, nilai tetangga naik),
  bukan sekadar +poin, dan combo aktif menyala emas di kain.
- **Dua resource** — **benang** (kartu kuat makan benang, combo
  mengembalikannya, +2 tiap giliran) dan **pewarna** (jurus motif: ganti
  motif kartu di tangan, atau buka sel terkunci lilin).
- **5 rival AI habits beda** — Sari sang penyelesai pola, Bimo sang
  pemblokir, Laras sang pemburu combo, Darma sang penimbun benang, Ratna
  sang peniru motif. **Panel intent selalu terlihat**: motif + sel
  incaran + alasan langkah berikutnya yang sungguh akan ia ambil.
- **Campaign 8 kain** dengan modifier bernama per kain (Kain Malam:
  Truntum bernilai ganda; Kain Retak: sel tengah terkunci; Kain Sudut
  Emas; Kain Agung Terakhir…) + **draft 3-pilih-1** antar kain (kartu
  pusaka / relik bengkel / bekal) + peta campaign dan ledger akhir.
- **Hint beralasan** satu langkah, **undo** sepasang langkah, **score
  breakdown** rinci di akhir kain, **codex** motif/combo/rival, **galeri
  72 kartu**, catatan bengkel, keyboard penuh, footer skala di tiap frame.
- **Feel** — file fx terpisah (deal/flip/snap/tween/partikel benang emas,
  hujan kelopak) + audio sulam/klik/gamelan WebAudio yang disintesis,
  tekstur kain batik prosedural, tanpa satu pun permintaan jaringan.

## Cara main

Klik kartu lalu klik sel kosong, atau keyboard: `1`–`6` pilih kartu,
panah gerakkan kursor, `Enter` taruh, `H` hint, `U` undo, `D` jurus
pewarna, `C` codex, `G` galeri, `Esc` kembali. Skor kain = nilai sel +
bonus counter tetangga + poin combo. Menang kain = lanjut + draft;
kalah = coba lagi dengan +1 benang awal. Menang 6 dari 8 kain untuk
gelar Empu Agung.

## Jalankan

Game adalah berkas statis di `game/` — sajikan folder itu dan buka di
browser desktop:

```sh
python3 -m http.server 8080 --directory game
# buka http://localhost:8080
```

Penyerahan (Node 22): `node main.ts` menyalin `game/` + `screenshots/`
ke folder keluaran (`MAKEFUN_OUTPUT_DIR`, default `/output`) dan menulis
`dossier.json` memakai `vendor/makefun-game.ts` dari kit.

Simulasi keseimbangan otomatis (pemain hint vs kelima rival, 8 kain):

```sh
node tools/simulate.mjs 25
```

## Struktur

```
main.ts                  titik masuk penyerahan (path relatif script)
vendor/makefun-game.ts   pustaka kit make.fun (utuh, tidak diubah)
game/index.html          halaman game
game/styles.css          lembar gaya bengkel sulam
game/assets/             tekstur kain batik prosedural
game/src/main.js         pengendali layar + masukan + adegan panggung
game/src/data/           motifs · cards (72) · combos (18) · rivals (5)
                         campaign (8 kain + draft) · lore bengkel
game/src/rules/          engine pertandingan · deteksi pola combo
game/src/ai/             rival-brain (intent) · habits · hint beralasan
game/src/view/           table (meja) · screens (judul/codex/draft/ledger)
game/src/fx/             fx partikel/tween · audio WebAudio
tools/simulate.mjs       simulasi campaign otomatis untuk keseimbangan
screenshots/             4 frame 1280×720 render asli game
```

## Lisensi

MIT — lihat [LICENSE](LICENSE). Tema, nama, motif gambar, dan bunyi
adalah karya orisinal untuk entri ini; nama motif batik (Parang, Kawung,
Truntum, Mega Mendung, Sekar Jagad) adalah warisan budaya Indonesia.

---

Entered on make.fun — https://make.fun/bounty/best-card-game-20261218-0000?ref=6en97dxm
