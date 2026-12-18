// Pencapaian bengkel: 12 lencana yang diperiksa di akhir tiap kain dan
// di akhir campaign. Ditampilkan di ledger supaya campaign yang kalah
// pun tetap meninggalkan sesuatu untuk dibanggakan.

export const ACHIEVEMENTS = [
  {
    id: "combo-pertama",
    name: "Jahitan Pertama",
    desc: "Selesaikan combo pertamamu di satu kain.",
    icon: "🪡",
    check: (ctx) => ctx.ev.player.combos.length >= 1,
  },
  {
    id: "tiga-combo",
    name: "Tiga Pola Sekaligus",
    desc: "Akhiri kain dengan 3 combo aktif atau lebih.",
    icon: "✦",
    check: (ctx) => ctx.ev.player.combos.length >= 3,
  },
  {
    id: "roda-lima",
    name: "Roda Berputar Penuh",
    desc: "Aktifkan combo Roda Lima Sempurna.",
    icon: "🎡",
    check: (ctx) => ctx.ev.player.combos.some((c) => c.comboId === "roda-lengkap"),
  },
  {
    id: "kain-penuh",
    name: "Kain Penuh Agung",
    desc: "Pegang sel terbanyak saat kain terisi penuh.",
    icon: "🧵",
    check: (ctx) => ctx.ev.player.combos.some((c) => c.comboId === "kain-penuh"),
  },
  {
    id: "counter-12",
    name: "Penjinak Tetangga",
    desc: "Kumpulkan 12 poin counter atau lebih dalam satu kain.",
    icon: "⚔️",
    check: (ctx) => ctx.ev.player.counterPts >= 12,
  },
  {
    id: "menang-telak",
    name: "Menang Telak",
    desc: "Menangi satu kain dengan selisih 25 poin atau lebih.",
    icon: "🏆",
    check: (ctx) => ctx.ev.player.total - ctx.ev.rival.total >= 25,
  },
  {
    id: "menang-tipis",
    name: "Menang Setipis Benang",
    desc: "Menangi satu kain dengan selisih 3 poin atau kurang.",
    icon: "🍃",
    check: (ctx) => {
      const d = ctx.ev.player.total - ctx.ev.rival.total;
      return d > 0 && d <= 3;
    },
  },
  {
    id: "tanpa-combo-rival",
    name: "Kain Bersih",
    desc: "Menangi kain tanpa membiarkan rival menyelesaikan combo apa pun.",
    icon: "🤍",
    check: (ctx) => ctx.winner === "player" && ctx.ev.rival.combos.length === 0,
  },
  {
    id: "delapan-sel",
    name: "Penguasa Kain",
    desc: "Pegang 8 sel atau lebih di akhir satu kain.",
    icon: "👑",
    check: (ctx) => ctx.ev.player.cells >= 8,
  },
  {
    id: "campaign-6",
    name: "Empu Agung",
    desc: "Menangi 6 dari 8 kain campaign.",
    icon: "🏺",
    check: (ctx) => (ctx.campaignWins ?? 0) >= 6,
  },
  {
    id: "campaign-8",
    name: "Mahakarya Sempurna",
    desc: "Menangi kedelapan kain campaign.",
    icon: "💎",
    check: (ctx) => (ctx.campaignWins ?? 0) >= 8,
  },
  {
    id: "poin-500",
    name: "Lima Ratus Jahitan",
    desc: "Kumpulkan total 500 poin atau lebih dalam satu campaign.",
    icon: "🔢",
    check: (ctx) => (ctx.campaignPoints ?? 0) >= 500,
  },
];

/** Lencana yang baru terbuka dari konteks akhir kain/campaign. */
export function unlockedAchievements(ctx, already = []) {
  return ACHIEVEMENTS.filter((a) => !already.includes(a.id) && a.check(ctx));
}
