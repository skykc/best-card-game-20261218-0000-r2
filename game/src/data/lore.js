// Catatan bengkel: lore pendek yang muncul di codex dan mengikat tema
// sulam batik ke mekaniknya. Setiap entri menjelaskan satu sistem lewat
// cerita, supaya pemain belajar aturan sambil membaca dunia gamenya.

export const LORE = [
  {
    id: "lore-kain-bersama",
    title: "Kenapa Satu Kain Berdua?",
    body: "Di bengkel Mega Mendung Agung, dua empu menyulam kain yang sama dari dua sisi meja. Tidak ada kain pribadi: setiap jahitanmu mengubah pola lawan, dan setiap jahitan lawan mengubah polamu. Itulah sebabnya satu kartu selalu berarti dua pilihan — menyelesaikan polamu, atau merusak pola dia.",
    system: "Mekanik inti: selesaikan combo sendiri atau blokir telegraf rival.",
  },
  {
    id: "lore-roda",
    title: "Roda Lima Motif",
    body: "Empu tua menggantung roda kayu di dinding bengkel: Parang memotong Kawung, Kawung menelan Truntum, Truntum menusuk Mega Mendung, Mega Mendung menyiram Sekar Jagad, dan Sekar Jagad melilit Parang. Tidak ada motif terkuat; yang ada hanya motif yang tepat di sebelah yang salah.",
    system: "Counter tetangga: +2 poin per tetangga rival yang di-counter.",
  },
  {
    id: "lore-benang",
    title: "Benang Adalah Waktu",
    body: "Benang di bengkel ini bukan uang, melainkan waktu. Kartu besar memakan banyak benang karena polanya rumit dan lama disulam. Combo mengembalikan benang karena pola yang selesai menghemat jahitan berikutnya — empu yang rapi selalu punya sisa waktu.",
    system: "Resource benang: kartu kuat mahal, combo mengembalikan.",
  },
  {
    id: "lore-pewarna",
    title: "Jurus Pewarna",
    body: "Wajan pewarna tidak pernah dingin. Empu yang berani mencelup ulang kartu di tangannya bisa mengubah motifnya di tengah duel — mahal dan berisiko, tetapi satu celupan yang tepat membalikkan seluruh kain. Pewarna yang sama bisa melarutkan lilin yang mengunci sel.",
    system: "Resource pewarna: ganti motif kartu / buka sel terkunci.",
  },
  {
    id: "lore-lilin",
    title: "Lilin Penutup Sel",
    body: "Dalam membatik, malam (lilin) menutup bagian kain yang tidak boleh kena warna. Di meja duel, lilin menutup sel kosong supaya tidak ada yang bisa menyulam di sana. Sel terkunci bukan sel mati — pewarna bisa membukanya, dan gunting pusaka memotongnya begitu saja.",
    system: "Sel terkunci: dari kemampuan wax dan combo pagar/silang.",
  },
  {
    id: "lore-intent",
    title: "Membaca Tangan Rival",
    body: "Empu sejati tidak menyembunyikan niatnya; tangannya bergerak sebelum cantingnya menyentuh kain. Karena itu intent rival selalu terlihat: motif, sel incaran, dan alasannya. Yang tidak terlihat adalah apakah kamu berani mengorbankan combomu untuk memblokirnya.",
    system: "Panel intent: telegraf langkah rival berikutnya yang sebenarnya.",
  },
  {
    id: "lore-draft",
    title: "Draft Antar Kain",
    body: "Selesai satu kain, bengkel membuka lemari pusaka. Tiga benda ditawarkan, satu boleh dibawa: kartu pusaka untuk dekmu, relik yang mengubah cara bengkel bekerja, atau bekal benang dan pewarna. Pilihan draft yang baik membaca kain berikutnya, bukan kain yang baru lewat.",
    system: "Draft 3-pilih-1: kartu / relik / bekal antar kain.",
  },
  {
    id: "lore-delapan-kain",
    title: "Delapan Kain, Satu Pendapa",
    body: "Campaign ini adalah delapan kain yang harus selesai sebelum dipajang di pendapa: kain pembuka, kain malam berbintang, kain retak, kain pesisir, kain gudang, kain sudut emas, kain taman, dan kain agung terakhir. Setiap kain mengubah satu aturan; empu yang hanya hafal satu cara main akan kalah di kain ketiga.",
    system: "Campaign 8 kain dengan modifier bernama per kain.",
  },
  {
    id: "lore-undo",
    title: "Menarik Benang Kembali",
    body: "Bengkel mengizinkan satu penyesalan: tarik kembali sepasang langkah terakhir, jahitanmu dan jahitan rival. Bukan untuk menghapus kekalahan, melainkan untuk belajar membaca kain. Empu yang tidak pernah menarik benang tidak pernah tahu kenapa polanya rusak.",
    system: "Undo sepasang langkah (U).",
  },
  {
    id: "lore-hint",
    title: "Bisikan Empu",
    body: "Di sudut bengkel duduk empu tertua yang tidak lagi bertanding. Ia berbisik satu langkah beserta alasannya — bukan langkah yang pasti menang, melainkan langkah yang paling masuk akal dibaca dari kain. Mendengarkan bisikannya adalah cara tercepat belajar; melampauinya adalah cara menjadi empu.",
    system: "Hint beralasan satu langkah (H).",
  },
];
