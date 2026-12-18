# Catatan Desain — MEGA MENDUNG AGUNG

Dokumen ini mencatat keputusan desain dan alasan di baliknya, supaya
pembaca kode (dan juri) bisa melihat sistemnya, bukan hanya hasilnya.

## Mekanik satu kalimat

Tiap giliran taruh 1 kartu motif ke kain bersama 4×4 — selesaikan combo
sendiri **atau** blokir pola telegraf rival; satu kartu tidak bisa
keduanya. Seluruh kedalaman game adalah konsekuensi kalimat ini:

- Kainnya **bersama**, jadi setiap sel yang kamu ambil adalah sel yang
  rival tidak bisa ambil, dan sebaliknya.
- Intent rival **ditelegrafkan**, jadi keputusan blokir selalu informasi
  sempurna — kalah bukan karena tidak tahu, tetapi karena memilih lain.
- Combo butuh pola, pola butuh giliran, dan giliran adalah resource
  yang dibagi berdua.

## Tiga sistem yang saling mengunci

1. **Roda counter lima motif** (Parang › Kawung › Truntum › Mega
   Mendung › Sekar Jagad › Parang). Lima, bukan empat, supaya tidak ada
   pasangan yang saling meng-counter dan tidak ada motif yang aman di
   semua sisi. Bonus +2 per tetangga rival yang di-counter membuat
   posisi relatif sama pentingnya dengan nilai kartu.
2. **18 combo bernama** dari pola kain. Combo memberi poin **dan**
   mengubah keadaan: benang kembali, pewarna bertambah, sel terkunci
   lilin, nilai garis naik. Combo yang hanya +poin terasa seperti
   hadiah; combo yang mengubah resource terasa seperti strategi.
3. **Dua resource**: benang (biaya kartu kuat, dikembalikan combo,
   mengalir +2/giliran) dan pewarna (jurus motif: ganti motif kartu di
   tangan, buka sel terkunci). Benang adalah rem tempo; pewarna adalah
   katup pelepas saat pola buntu.

Ketiganya mengunci: counter memberi pewarna, pewarna memperbaiki pola,
pola jadi combo, combo mengembalikan benang, benang membeli kartu yang
meng-counter. Memutus satu mata rantai adalah cara kalah yang paling
umum — dan yang paling bisa dipelajari.

## Rival yang terbaca

Lima rival adalah lima kebijakan menimbang langkah yang berbeda di atas
mesin penilaian yang sama (`ai/rival-brain.js` + bobot di
`data/rivals.js`): penyelesai pola, pemblokir, pemburu combo, penimbun
benang, peniru motif. Panel intent menjalankan penilaian yang sama
untuk rival, jadi yang ditelegrafkan adalah langkah yang sungguh akan
diambilnya bila papan tidak berubah. Memblokir sel incarannya sungguh
membatalkan rencananya — bukan animasi pura-pura.

Hint pemain memakai mesin yang sama dengan bobot pemain baik, ditambah
nilai memblokir sel incaran, dan selalu menjelaskan alasannya dalam
bahasa meja: combo apa yang selesai, pola rival apa yang terpotong,
counter apa yang kena.

## Campaign dan draft

8 kain, modifier bernama per kain, rival bergilir. Modifier mengubah
satu aturan per kain (motif bernilai ganda, sel terkunci, benang
melimpah) supaya strategi kain sebelumnya tidak otomatis menang di kain
berikutnya. Draft 3-pilih-1 antar kain menawarkan tiga jenis kekuatan:
kartu pusaka (dek), relik (aturan permanen), bekal (resource sekali
pakai). Kalah satu kain boleh coba lagi dengan +1 benang awal — campaign
tidak pernah buntu, tetapi ledger mencatat kekalahannya.

## Keseimbangan

`tools/simulate.mjs` memainkan pemain-hint melawan kelima rival di
kedelapan kain (dek tumbuh lewat draft seperti campaign asli). Hasil
terakhir: winrate pemain-hint **54%** dengan kurva kesulitan naik
(kain 1–2 ramah, kain 6–8 keras) dan 0 kain macet dari 200 permainan.
Pemain manusia punya undo, jurus pewarna, dan waktu berpikir — tiga hal
yang tidak dipakai pemain-hint — jadi 54% adalah lantai, bukan langit.

Uji aturan (`tools/test-rules.mjs`, 39 pemeriksaan) menjaga roda
counter, pola combo, jurus pewarna, intent, dan hint. Uji ini pernah
menangkap bug nyata: id pola baris/kolom/diagonal tidak cocok dengan
data combo sehingga enam combo tidak pernah terdeteksi. Perbaikannya
satu tabel pemetaan; pelajarannya: pola yang tidak diuji adalah pola
yang tidak ada.

## Keterbacaan thumbnail

Motif dibedakan warna **dan** bentuk: parang pisau diagonal oranye,
kawung empat lingkaran emas, truntum bintang ungu, mega mendung awan
biru berlapis, sekar jagad bunga hijau delapan kelopak. Nilai kartu
besar di pojok, biaya benang berupa pil, pemilik sel berlabel KAMU/RIVAL
dengan bingkai hijau/merah, combo aktif menyala emas, sel incaran rival
berbingkai merah berlabel. Footer skala tercetak di setiap frame:
72 kartu · 5 motif · 18 combo · 5 rival · 8 kain · draft 3-pilih-1.

## Feel

Lapisan feel terpisah per tugas: `fx/fx.js` (partikel benang emas,
ledakan combo, hujan kelopak, tween angka, guncangan penolakan),
`fx/audio.js` (klik canting, gesekan benang, denting pelog untuk combo,
gamelan mini untuk menang — semua disintesis WebAudio, tanpa file
suara), animasi CSS deal/snap/combo-pop, dan tekstur kain batik
prosedural di `game/assets/`. Struktur file per tugas
(data/rules/ai/view/fx) adalah outline yang dibaca juri.

## Yang sengaja tidak ada

- Tidak ada jaringan, akun, atau analitik. Game statis offline penuh.
- Tidak ada keberuntungan tersembunyi: dek diacak, tetapi intent,
  skor, dan rincian combo selalu terbuka.
- Tidak ada tema pinjaman: nama, motif gambar, rival, dan bunyi orisinal;
  nama motif batik adalah warisan budaya Indonesia.
