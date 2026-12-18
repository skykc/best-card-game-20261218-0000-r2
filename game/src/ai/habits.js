// Habits lima rival sebagai kebijakan yang bisa dibaca dan dilawan.
// Bobot numeriknya tinggal di data/rivals.js; file ini menjelaskan apa
// arti tiap bobot, kapan habit itu berbahaya, dan cara melawannya —
// teks yang sama dipakai codex dan panel intent.

export const HABIT_GUIDE = {
  finisher: {
    label: "Penyelesai Pola",
    watches: "Baris dan kolomnya sendiri yang tinggal satu sel.",
    dangerWhen: "Dua atau tiga motif samanya sudah sejajar di satu garis.",
    counterPlay: "Blokir sel penyelesaian yang ditelegrafkan, atau selesaikan combomu yang lebih besar di giliran yang sama.",
    tell: "Intent-nya menyebut nama combo yang akan ia selesaikan.",
  },
  blocker: {
    label: "Pemblokir Ulung",
    watches: "Pola combomu yang hampir jadi, bukan polanya sendiri.",
    dangerWhen: "Kamu hanya punya satu ancaman combo dalam satu giliran.",
    counterPlay: "Buat dua ancaman sekaligus di dua tempat; ia hanya punya satu kartu untuk memblokir.",
    tell: "Intent-nya mengincar sel di tengah pola motif samamu.",
  },
  hunter: {
    label: "Pemburu Combo",
    watches: "Combo besar dan counter tetangga, berapa pun biaya benangnya.",
    dangerWhen: "Benangnya penuh dan kain masih banyak sel kosong di tengah.",
    counterPlay: "Paksa dia boros di awal: rebut jantung kain dan kunci sel penyelesaian combonya.",
    tell: "Intent-nya kartu mahal bermotif meng-counter kartumu.",
  },
  hoarder: {
    label: "Penimbun Benang",
    watches: "Gudang benangnya; kartu murah dulu, kartu 8-9 di akhir kain.",
    dangerWhen: "Sel kosong tinggal sedikit dan benangnya masih di atas delapan.",
    counterPlay: "Kunci keunggulan poin sebelum akhir kain; jangan sisakan sel bernilai besar untuknya.",
    tell: "Intent-nya kartu murah padahal ia mampu membayar yang mahal.",
  },
  mimic: {
    label: "Peniru Motif",
    watches: "Motif terakhir yang kamu mainkan, lalu memutarnya jadi counter.",
    dangerWhen: "Kamu memainkan motif yang sama dua giliran berturut-turut.",
    counterPlay: "Ganti-ganti motifmu; tiruannya meleset dan combonya tidak pernah sejajar.",
    tell: "Intent-nya bermotif meng-counter motif terakhirmu.",
  },
};

export function habitGuide(habit) {
  return HABIT_GUIDE[habit] ?? null;
}

/** Ringkasan satu baris untuk panel rival di meja. */
export function habitSummary(rival) {
  const guide = habitGuide(rival.habit);
  if (!guide) return rival.desc;
  return `${guide.label}: mengawasi ${guide.watches.toLowerCase()} Lawan dengan: ${guide.counterPlay}`;
}

/**
 * Seberapa berbahaya intent rival saat ini, 0-3, untuk warna peringatan.
 * Combo yang akan selesai = 3, blokir/counter besar = 2, biasa = 1.
 */
export function intentDanger(intent) {
  if (!intent) return 0;
  if (intent.comboEvents?.length > 0) return 3;
  if (intent.block >= 4 || intent.counter >= 4) return 2;
  if (intent.myGain >= 9) return 2;
  return 1;
}

export const DANGER_LABEL = ["aman", "waspada", "berbahaya", "COMBO RIVAL AKAN JADI"];
