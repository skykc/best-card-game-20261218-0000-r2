// 72 kartu sulam: 60 kartu motif (12 per motif) + 12 kartu pusaka.
// Nilai 1-9, biaya benang 0-4. Kartu kuat makan benang; combo dan
// kemampuan mengembalikannya — benang adalah rem sekaligus bahan bakar.

const ABILITY_TEXT = {
  none: "",
  thread: "Saat ditaruh: +2 benang.",
  dye: "Saat ditaruh: +1 pewarna.",
  boost: "Saat ditaruh: tetangga kawan +1 nilai.",
  wax: "Saat ditaruh: lilin menutup 1 sel kosong.",
  unravel: "Saat ditaruh: buka 1 sel terkunci.",
  anchor: "Jangkar: kebal counter tetangga rival.",
  echo: "Gema: +1 untuk tiap motif sama di kain.",
};

export function abilityText(ability) {
  return ABILITY_TEXT[ability] ?? "";
}

// Nama + rasa tiap kartu per motif. Urutan sejajar dengan kurva nilai
// di bawah: kartu awal murah dan ringan, kartu akhir mahal dan menentukan.
const PARANG_NAMES = [
  ["Parang Kecil", "Pisau pertama yang belajar berani miring."],
  ["Parang Rusak", "Pola keraton yang dulu hanya untuk raja."],
  ["Parang Barong", "Miringnya besar, langkahnya tidak ragu."],
  ["Ombak Selatan", "Gelombang yang tidak pernah selesai datang."],
  ["Parang Klitik", "Kecil-kecil tajam, untuk sudut sempit."],
  ["Lereng Merapi", "Garis miring menuruni lereng yang panas."],
  ["Parang Curigo", "Setajam keris pusaka di pinggang dalang."],
  ["Arus Bengawan", "Arus sungai yang memotong dataran."],
  ["Parang Tuding", "Menunjuk satu titik dan tidak berpaling."],
  ["Sabit Panen", "Sabit yang pulang membawa padi."],
  ["Parang Agung", "Pisau agung pembuka barisan kain."],
  ["Maharani Parang", "Yang terakhir ditaruh, yang pertama diingat."],
];
const KAWUNG_NAMES = [
  ["Kawung Picis", "Lingkaran kecil seharga sekeping picis."],
  ["Kawung Bribil", "Empat lingkaran mungil yang rajin bertemu."],
  ["Buah Aren Muda", "Masih hijau, sudah berani seimbang."],
  ["Kawung Sen", "Koin kuno yang berputar di telapak tangan."],
  ["Kawung Geger", "Lingkaran yang bergetar menahan tawa."],
  ["Kawung Prabu", "Keseimbangan yang pantas untuk takhta."],
  ["Empat Penjuru", "Utara selatan timur barat, semua pulang."],
  ["Kawung Beten", "Rapat dan teduh seperti rumpun bambu."],
  ["Lingkaran Rembulan", "Purnama yang dibagi empat dengan adil."],
  ["Kawung Ndil", "Kecil di kain, besar di ingatan."],
  ["Kawung Agung", "Empat lingkaran besar penopang kain."],
  ["Maharaja Kawung", "Pusat dari segala keseimbangan."],
];
const TRUNTUM_NAMES = [
  ["Truntum Kecil", "Bintang pertama setelah hujan reda."],
  ["Bintang Pagi", "Yang paling akhir padam di langit timur."],
  ["Melati Bersemi", "Cinta yang tumbuh lagi, kata para empu."],
  ["Truntum Sari", "Inti sari dari taburan bintang kecil."],
  ["Tabur Bintang", "Segenggam cahaya dilempar ke kain."],
  ["Truntum Wulan", "Bintang yang mengawal rembulan pulang."],
  ["Bintang Kejora", "Penunjuk arah bagi yang tersesat."],
  ["Truntum Agung", "Bintang besar di tengah taburan kecil."],
  ["Lintang Waluku", "Rasi bajak penanda musim tanam."],
  ["Truntum Kencana", "Bintang emas yang tidak pernah redup."],
  ["Bintang Penjaga", "Berjaga di sudut kain semalaman."],
  ["Mahadewi Truntum", "Ibu dari semua bintang yang bersemi."],
];
const MEGA_NAMES = [
  ["Mega Tipis", "Awan pertama yang berani mendung."],
  ["Mendung Pagi", "Langit Cirebon sebelum pasar buka."],
  ["Mega Berlapis", "Tiga lapis sabar dalam satu tarikan canting."],
  ["Awan Pesisir", "Awan yang hafal bau garam dan terasi."],
  ["Mega Kelana", "Awan pengembara yang singgah sebentar."],
  ["Hujan Rintik", "Rintik yang sopan, tidak mengagetkan."],
  ["Mega Biru Tua", "Gradasi terdalam dari tujuh lapis biru."],
  ["Awan Peneduh", "Berteduh dulu, bertarung kemudian."],
  ["Mega Agung", "Awan agung yang menaungi seluruh kain."],
  ["Badai Senyap", "Diam-diam mengumpulkan seluruh hujan."],
  ["Mega Kencana", "Awan bertepi emas saat senja turun."],
  ["Maharatu Mega", "Ratu awan yang memutuskan kapan hujan turun."],
];
const SEKAR_NAMES = [
  ["Sekar Kecil", "Bunga pertama yang mekar di pekarangan."],
  ["Sekar Jagad Muda", "Peta dunia yang masih belajar mekar."],
  ["Bunga Telon", "Tiga warna dalam satu kelopak."],
  ["Sekar Kedaton", "Bunga taman keraton yang dijaga ketat."],
  ["Sekar Menur", "Putih bersih, harumnya sampai ke dapur."],
  ["Bunga Dunia", "Setiap daerah menyumbang satu kelopak."],
  ["Sekar Pijetan", "Ditekan canting, mekarnya makin tegas."],
  ["Sekar Rambat", "Merambat pelan, melilit yang keras."],
  ["Sekar Agung", "Bunga agung di tengah peta kain."],
  ["Sekar Kencana", "Kelopak emas yang tidak layu-layu."],
  ["Sekar Penjaga Taman", "Berjaga di gerbang taman semalaman."],
  ["Mahadewi Sekar", "Ibu dari semua bunga di dunia."],
];

// Kurva 12 kartu per motif: [nilai, biaya benang, kemampuan, kelangkaan]
const CURVE = [
  [2, 0, "none", 1],
  [3, 0, "none", 1],
  [3, 1, "thread", 1],
  [4, 1, "none", 1],
  [4, 1, "dye", 2],
  [5, 2, "none", 2],
  [5, 2, "boost", 2],
  [6, 2, "echo", 2],
  [6, 3, "wax", 3],
  [7, 3, "anchor", 3],
  [8, 3, "unravel", 3],
  [9, 4, "boost", 3],
];

function motifCards(motif, names, prefix) {
  return names.map(([name, flavor], i) => {
    const [value, cost, ability, rarity] = CURVE[i];
    return {
      id: `${prefix}-${String(i + 1).padStart(2, "0")}`,
      name,
      flavor,
      motif,
      value,
      cost,
      ability,
      rarity,
      pusaka: false,
    };
  });
}

// 12 kartu pusaka: motifnya tetap satu, tetapi kemampuannya menggabungkan
// dua dunia — inilah kartu yang dicari lewat draft antar kain.
const PUSAKA = [
  { id: "pusaka-01", name: "Canting Emas", motif: "mega", value: 6, cost: 2, ability: "dye", rarity: 3, flavor: "Canting yang tidak pernah kehabisan malam panas." },
  { id: "pusaka-02", name: "Benang Perak", motif: "truntum", value: 5, cost: 1, ability: "thread", rarity: 3, flavor: "Satu gulung benang perak untuk semalam menyulam." },
  { id: "pusaka-03", name: "Lilin Lebah Agung", motif: "kawung", value: 6, cost: 2, ability: "wax", rarity: 3, flavor: "Lilin yang menutup sel seperti menutup rahasia." },
  { id: "pusaka-04", name: "Gunting Pusaka", motif: "parang", value: 7, cost: 3, ability: "unravel", rarity: 3, flavor: "Memotong benang kusut dan kunci yang membandel." },
  { id: "pusaka-05", name: "Jangkar Kain", motif: "sekar", value: 7, cost: 3, ability: "anchor", rarity: 3, flavor: "Sekali tertanam, counter rival tidak menggoyahnya." },
  { id: "pusaka-06", name: "Cermin Motif", motif: "mega", value: 5, cost: 2, ability: "echo", rarity: 3, flavor: "Memantulkan motif yang sama jadi kekuatan." },
  { id: "pusaka-07", name: "Wajan Pewarna", motif: "parang", value: 6, cost: 2, ability: "dye", rarity: 3, flavor: "Wajan sogan yang mendidih sejak subuh." },
  { id: "pusaka-08", name: "Jarum Tujuh", motif: "truntum", value: 7, cost: 3, ability: "boost", rarity: 3, flavor: "Tujuh jarum menjahit tetangga jadi lebih kuat." },
  { id: "pusaka-09", name: "Kain Mori Putih", motif: "kawung", value: 4, cost: 0, ability: "thread", rarity: 2, flavor: "Kain kosong yang menjanjikan segalanya." },
  { id: "pusaka-10", name: "Papan Cap Tembaga", motif: "sekar", value: 8, cost: 4, ability: "boost", rarity: 3, flavor: "Satu cap, seluruh baris ikut terangkat." },
  { id: "pusaka-11", name: "Kompor Malam", motif: "mega", value: 8, cost: 4, ability: "wax", rarity: 3, flavor: "Api kecil yang menjaga lilin tetap cair." },
  { id: "pusaka-12", name: "Mahakarya Agung", motif: "parang", value: 9, cost: 4, ability: "anchor", rarity: 3, flavor: "Kartu yang membuat rival berhenti tersenyum." },
].map((c) => ({ ...c, pusaka: true }));

export const CARD_POOL = [
  ...motifCards("parang", PARANG_NAMES, "parang"),
  ...motifCards("kawung", KAWUNG_NAMES, "kawung"),
  ...motifCards("truntum", TRUNTUM_NAMES, "truntum"),
  ...motifCards("mega", MEGA_NAMES, "mega"),
  ...motifCards("sekar", SEKAR_NAMES, "sekar"),
  ...PUSAKA,
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

/** Dek awal pemain: 30 kartu seimbang (6 per motif, tanpa pusaka). */
export function starterDeckIds() {
  const ids = [];
  for (const prefix of ["parang", "kawung", "truntum", "mega", "sekar"]) {
    for (const n of [1, 2, 3, 5, 7, 9]) ids.push(`${prefix}-${String(n).padStart(2, "0")}`);
  }
  return ids;
}

/** Dek rival diskalakan menurut kain campaign (makin akhir makin berat). */
export function rivalDeckIds(clothIndex) {
  const ids = [];
  const tiers =
    clothIndex < 2
      ? [1, 2, 4, 5, 6, 8]
      : clothIndex < 5
        ? [2, 3, 5, 6, 8, 10]
        : [3, 5, 7, 8, 10, 12];
  for (const prefix of ["parang", "kawung", "truntum", "mega", "sekar"]) {
    for (const n of tiers) ids.push(`${prefix}-${String(n).padStart(2, "0")}`);
  }
  if (clothIndex >= 4) ids.push("pusaka-12");
  if (clothIndex >= 6) ids.push("pusaka-05");
  return ids;
}

export function rarityStars(rarity) {
  return "★".repeat(rarity) + "☆".repeat(Math.max(0, 3 - rarity));
}
