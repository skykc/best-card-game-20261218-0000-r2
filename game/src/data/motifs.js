// Lima motif batik dan roda counter-nya.
// Parang > Kawung > Truntum > Mega Mendung > Sekar Jagad > Parang.
// Tiap motif dibedakan WARNA dan BENTUK sekaligus (gate G-CG3):
// parang = pisau diagonal, kawung = empat lingkaran, truntum = bintang,
// mega mendung = awan berlapis, sekar jagad = bunga delapan kelopak.

export const MOTIFS = [
  {
    id: "parang",
    name: "Parang",
    shape: "pisau diagonal",
    color: "#e4572e",
    light: "#ffb59d",
    soft: "rgba(228,87,46,.42)",
    beats: "kawung",
    beatVerb: "memotong lingkaran",
    philosophy:
      "Parang lahir dari ombak pantai selatan: garis miring yang tidak pernah putus, lambang tekad yang terus maju dan tidak menoleh ke belakang.",
    tableTalk: "Parang menembus Kawung — pisau menembus lingkaran buah aren.",
    keywords: ["diagonal", "ombak", "tekad", "keris"],
  },
  {
    id: "kawung",
    name: "Kawung",
    shape: "empat lingkaran",
    color: "#f2b134",
    light: "#ffe1a1",
    soft: "rgba(242,177,52,.40)",
    beats: "truntum",
    beatVerb: "menelan bintang kecil",
    philosophy:
      "Kawung meniru irisan buah aren: empat lingkaran yang saling bertemu di tengah, lambang kesucian dan pengendalian diri yang seimbang.",
    tableTalk: "Kawung menelan Truntum — lingkaran besar menutup bintang kecil.",
    keywords: ["lingkaran", "aren", "seimbang", "suci"],
  },
  {
    id: "truntum",
    name: "Truntum",
    shape: "bintang bersudut",
    color: "#9b7ede",
    light: "#d9c8ff",
    soft: "rgba(155,126,222,.42)",
    beats: "mega",
    beatVerb: "menusuk awan",
    philosophy:
      "Truntum berarti tumbuh kembali: bintang-bintang kecil yang bertaburan seperti melati, lambang cinta yang bersemi lagi setelah lama layu.",
    tableTalk: "Truntum menusuk Mega Mendung — bintang menembus lapisan awan.",
    keywords: ["bintang", "melati", "tumbuh", "cinta"],
  },
  {
    id: "mega",
    name: "Mega Mendung",
    shape: "awan berlapis",
    color: "#3fa7d6",
    light: "#b5e2f7",
    soft: "rgba(63,167,214,.42)",
    beats: "sekar",
    beatVerb: "menyiram bunga",
    philosophy:
      "Mega Mendung dari Cirebon: awan hujan berlapis gradasi biru, lambang kesabaran — menahan amarah seperti awan menahan hujan sebelum turun.",
    tableTalk: "Mega Mendung menyiram Sekar Jagad — hujan meredam bunga yang mekar.",
    keywords: ["awan", "hujan", "sabar", "cirebon"],
  },
  {
    id: "sekar",
    name: "Sekar Jagad",
    shape: "bunga delapan kelopak",
    color: "#4fbf7a",
    light: "#b9efcb",
    soft: "rgba(79,191,122,.40)",
    beats: "parang",
    beatVerb: "melilit pisau",
    philosophy:
      "Sekar Jagad berarti bunga dunia: peta keindahan dari banyak daerah dalam satu kain, lambang keberagaman yang tumbuh subur dan melilit yang keras.",
    tableTalk: "Sekar Jagad melilit Parang — akar bunga menjinakkan pisau.",
    keywords: ["bunga", "dunia", "ragam", "subur"],
  },
];

export const MOTIF_BY_ID = Object.fromEntries(MOTIFS.map((m) => [m.id, m]));
export const MOTIF_IDS = MOTIFS.map((m) => m.id);

/** true bila motif a meng-counter motif b menurut roda lima. */
export function counters(a, b) {
  const m = MOTIF_BY_ID[a];
  return Boolean(m && m.beats === b);
}

/** Motif yang meng-counter motif ini (yang harus dihindari di sebelahnya). */
export function counteredBy(id) {
  const found = MOTIFS.find((m) => m.beats === id);
  return found ? found.id : null;
}

/** Motif berikutnya searah roda (untuk jurus pewarna). */
export function nextMotif(id) {
  const i = MOTIF_IDS.indexOf(id);
  return MOTIF_IDS[(i + 1) % MOTIF_IDS.length];
}

/** Jarak roda: 0 sama, 1 meng-counter, 4 di-counter, 2/3 netral jauh. */
export function wheelDistance(a, b) {
  const ia = MOTIF_IDS.indexOf(a);
  const ib = MOTIF_IDS.indexOf(b);
  if (ia < 0 || ib < 0) return -1;
  return (ib - ia + MOTIF_IDS.length) % MOTIF_IDS.length;
}

export function motifName(id) {
  return MOTIF_BY_ID[id]?.name ?? id;
}

/**
 * Gambar SVG satu motif. Bentuknya sengaja sangat berbeda satu sama lain
 * supaya kartu terbaca dari thumbnail tanpa membaca teksnya.
 */
export function motifSvg(id, size = 56) {
  const m = MOTIF_BY_ID[id];
  if (!m) return "";
  const c = m.color;
  const l = m.light;
  const open = `<svg viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${m.name}" xmlns="http://www.w3.org/2000/svg">`;
  const close = "</svg>";
  switch (id) {
    case "parang":
      // Tiga pisau diagonal sejajar dengan mata melengkung.
      return (
        open +
        `<path d="M10 54 L34 10 q7 3 5 12 L20 58 q-8 3-10-4z" fill="${c}"/>` +
        `<path d="M26 58 L48 16 q7 3 5 11 L36 60 q-8 3-10-2z" fill="${l}" opacity=".92"/>` +
        `<path d="M6 40 L18 18 q5 2 4 8 L12 44 q-6 2-6-4z" fill="${l}" opacity=".65"/>` +
        `<circle cx="50" cy="50" r="4" fill="${c}"/><circle cx="14" cy="12" r="3" fill="${l}"/>` +
        close
      );
    case "kawung":
      // Empat lingkaran aren bertemu di tengah.
      return (
        open +
        `<circle cx="32" cy="18" r="13" fill="none" stroke="${c}" stroke-width="6"/>` +
        `<circle cx="32" cy="46" r="13" fill="none" stroke="${c}" stroke-width="6"/>` +
        `<circle cx="18" cy="32" r="13" fill="none" stroke="${l}" stroke-width="6"/>` +
        `<circle cx="46" cy="32" r="13" fill="none" stroke="${l}" stroke-width="6"/>` +
        `<circle cx="32" cy="32" r="5" fill="${c}"/>` +
        close
      );
    case "truntum":
      // Bintang delapan sudut dengan titik melati di sekelilingnya.
      return (
        open +
        `<path d="M32 4 L38 24 L58 18 L42 32 L58 46 L38 40 L32 60 L26 40 L6 46 L22 32 L6 18 L26 24 Z" fill="${c}"/>` +
        `<circle cx="32" cy="32" r="7" fill="${l}"/>` +
        `<circle cx="10" cy="10" r="3" fill="${l}"/><circle cx="54" cy="10" r="3" fill="${l}"/>` +
        `<circle cx="10" cy="54" r="3" fill="${l}"/><circle cx="54" cy="54" r="3" fill="${l}"/>` +
        close
      );
    case "mega":
      // Awan berlapis tiga gradasi khas Mega Mendung.
      return (
        open +
        `<path d="M8 26 q4-13 18-12 q5-8 15-6 q12 2 13 12 q8 1 7 8 q-1 6-9 6 L16 34 q-9 0-8-8z" fill="${c}"/>` +
        `<path d="M12 40 q4-10 15-9 q5-6 13-4 q10 2 10 9 q7 1 6 6 q-1 5-8 5 L19 47 q-8 0-7-7z" fill="${l}" opacity=".9"/>` +
        `<path d="M18 54 q3-7 11-6 q4-4 10-3 q7 1 7 6 q5 1 4 4 q-1 4-6 4 L23 59 q-6 0-5-5z" fill="${c}" opacity=".75"/>` +
        close
      );
    case "sekar":
      // Bunga delapan kelopak dengan putik emas.
      return (
        open +
        [0, 45, 90, 135, 180, 225, 270, 315]
          .map(
            (deg) =>
              `<ellipse cx="32" cy="15" rx="8" ry="14" fill="${c}" opacity=".92" transform="rotate(${deg} 32 32)"/>`,
          )
          .join("") +
        `<circle cx="32" cy="32" r="8" fill="#e8b64c"/>` +
        `<circle cx="32" cy="32" r="3.5" fill="#8a5a33"/>` +
        close
      );
    default:
      return open + close;
  }
}

/** Roda counter sebagai deretan chip dengan panah, untuk frame permainan. */
export function wheelHtml(activeId = null) {
  const parts = [];
  MOTIFS.forEach((m, i) => {
    const ring = activeId === m.id ? "box-shadow:0 0 0 2px #fff;" : "";
    parts.push(
      `<span class="wheel-node" style="--mc:${m.color};${ring}" title="${m.name} ${m.beatVerb} ${motifName(m.beats)}">${motifSvg(m.id, 22)}${m.name}</span>`,
    );
    if (i < MOTIFS.length) parts.push(`<span class="wheel-arrow" aria-hidden="true">›</span>`);
  });
  parts.push(
    `<span class="wheel-node" style="--mc:${MOTIFS[0].color}">${motifSvg(MOTIFS[0].id, 22)}${MOTIFS[0].name}</span>`,
  );
  return `<div class="wheel" aria-label="Roda counter lima motif">${parts.join("")}</div>`;
}
