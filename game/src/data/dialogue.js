// Dialog pembuka tiap kain: rival menyambut pemain dengan kalimat yang
// sekaligus mengajarkan habits-nya dan modifier kainnya. Ditampilkan di
// banner giliran pertama dan catatan meja sulam.

export const CLOTH_DIALOGUE = {
  "kain-1": {
    rivalLine: "Sari: “Kain pembuka tidak punya tipu daya. Susun barismu, dan aku susun barisku. Yang lebih rapi yang menang.”",
    tip: "Selesaikan combo pertamamu: tiga motif sama sebaris sudah cukup.",
  },
  "kain-2": {
    rivalLine: "Laras: “Malam ini Truntum bersinar ganda. Bintangku akan meledak lebih terang dari benangmu.”",
    tip: "Nilai Truntum dihitung ganda — rebut bintang besar, atau counter dengan Kawung.",
  },
  "kain-3": {
    rivalLine: "Bimo: “Kain ini retak di tengah, dan aku menjaga retaknya. Polamu tidak akan lewat sini.”",
    tip: "Dua sel tengah terkunci lilin. Pewarna membukanya; Bimo memblokir satu ancaman, buatlah dua.",
  },
  "kain-4": {
    rivalLine: "Ratna: “Angin pesisir membawa awan ganda. Mainkan motifmu, biar kutiru dan kuputar balik.”",
    tip: "Mega Mendung bernilai ganda. Ganti-ganti motif supaya tiruan Ratna meleset.",
  },
  "kain-5": {
    rivalLine: "Darma: “Gudang benangku terbuka. Kartu besar sejak awal — jangan harap aku main pelit hari ini.”",
    tip: "Benang melimpah untuk berdua. Kunci keunggulan sebelum kartu 8-9 Darma keluar.",
  },
  "kain-6": {
    rivalLine: "Sari: “Sudut kain ini berlapis emas dan terkunci. Barisku akan selesai tanpa sudut itu.”",
    tip: "Dua sudut berlawanan terkunci. Combo Empat Penjuru butuh pewarna untuk membuka sudut.",
  },
  "kain-7": {
    rivalLine: "Ratna: “Taman mekar serentak, Sekar Jagad ganda. Setiap kelopakmu akan kutiru.”",
    tip: "Sekar Jagad bernilai ganda, tetapi Mega Mendung meng-counter-nya. Umpan lalu counter.",
  },
  "kain-8": {
    rivalLine: "Laras: “Kain agung terakhir. Parang ganda, jantung terkunci, dan combo terbesar hidupku menunggu.”",
    tip: "Parang bernilai ganda; Sekar Jagad melilit Parang. Blokir telegraf combo Laras apa pun harganya.",
  },
};

export function clothDialogue(clothId) {
  return CLOTH_DIALOGUE[clothId] ?? null;
}

// Reaksi rival saat pemain menyelesaikan combo besar — dipilih bergiliran
// supaya meja terasa hidup tanpa mengulang kalimat yang sama.
export const COMBO_REACTIONS = {
  sari: [
    "Sari mengangkat alis: “Baris yang rapi. Aku harus lebih rapi lagi.”",
    "Sari: “Combo itu… tidak ada dalam rencanaku.”",
  ],
  bimo: [
    "Bimo: “Kamu membuat dua ancaman. Licik. Aku suka.”",
    "Bimo menggerutu: “Sel itu seharusnya kututup duluan.”",
  ],
  laras: [
    "Laras tertawa: “Ledakan yang bagus! Sekarang giliranku yang lebih besar.”",
    "Laras: “Bintangmu meledak duluan. Baiklah, kain ini jadi menarik.”",
  ],
  darma: [
    "Darma menghitung benangmu: “Combo mengembalikan benangmu. Gudangku masih lebih penuh.”",
    "Darma: “Poin bagus. Tapi akhir kain belum datang.”",
  ],
  ratna: [
    "Ratna: “Motif itu akan kutiru. Tunggu saja giliranku.”",
    "Ratna tersenyum: “Kamu mengajariku pola baru.”",
  ],
};

export function comboReaction(rivalId, turnCount) {
  const lines = COMBO_REACTIONS[rivalId];
  if (!lines) return null;
  return lines[turnCount % lines.length];
}

// Komentar empu bengkel saat draft dipilih, menurut jenis tawarannya.
export const DRAFT_COMMENTS = {
  card: [
    "Empu bengkel: “Kartu pusaka itu berat di tangan, ringan di kain. Bawa.”",
    "Empu bengkel: “Pilihan berani. Dekmu sekarang punya gigi.”",
    "Empu bengkel: “Kartu itu menunggu pemilik yang berani membayar benangnya.”",
  ],
  relic: [
    "Empu bengkel: “Relik mengubah bengkel, bukan hanya satu kain. Bijak.”",
    "Empu bengkel: “Benda itu akan bekerja untukmu di setiap kain berikutnya.”",
    "Empu bengkel: “Yang sabar membangun bengkel, yang menang di kain terakhir.”",
  ],
  supply: [
    "Empu bengkel: “Bekal untuk kain berikutnya. Jangan dihabiskan di giliran pertama.”",
    "Empu bengkel: “Resource di tangan lebih baik daripada rencana di kepala.”",
    "Empu bengkel: “Kain berikutnya akan terasa lebih ringan dengan bekal itu.”",
  ],
};

export function draftComment(kind, clothIndex) {
  const lines = DRAFT_COMMENTS[kind] ?? DRAFT_COMMENTS.card;
  return lines[clothIndex % lines.length];
}
