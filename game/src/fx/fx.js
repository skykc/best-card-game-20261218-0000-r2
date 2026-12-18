// Lapisan feel: partikel benang emas, ledakan combo, hujan kelopak saat
// menang, dan tween kecil untuk angka HUD. Semua digambar di satu canvas
// overlay yang tidak pernah menghalangi klik.

let canvas = null;
let ctx2d = null;
let particles = [];
let rafId = null;
let lastTime = 0;

export function initFx() {
  canvas = document.getElementById("fx-canvas");
  if (!canvas) return;
  ctx2d = canvas.getContext("2d");
  resize();
  window.addEventListener("resize", resize);
}

function resize() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function spawn(particle) {
  particles.push(particle);
  if (!rafId) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!ctx2d) return;
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.vx *= p.drag;
    p.rotation += p.spin * dt;
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx2d.save();
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate(p.rotation);
    ctx2d.globalAlpha = alpha;
    ctx2d.fillStyle = p.color;
    if (p.shape === "petal") {
      ctx2d.beginPath();
      ctx2d.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
      ctx2d.fill();
    } else if (p.shape === "thread") {
      ctx2d.strokeStyle = p.color;
      ctx2d.lineWidth = 2;
      ctx2d.beginPath();
      ctx2d.moveTo(-p.size, 0);
      ctx2d.quadraticCurveTo(0, p.size * 0.7, p.size, 0);
      ctx2d.stroke();
    } else if (p.shape === "star") {
      drawStar(ctx2d, p.size);
    } else {
      ctx2d.beginPath();
      ctx2d.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
      ctx2d.fill();
    }
    ctx2d.restore();
  }
  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function drawStar(c, size) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? size : size * 0.42;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  c.fill();
}

const GOLD = ["#e8b64c", "#f6d488", "#fff3d6", "#7fd4c1"];

/** Semburan benang emas di titik layar (mis. sel yang baru ditaruh). */
export function burstAt(x, y, { count = 22, colors = GOLD, power = 210 } = {}) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = power * (0.35 + Math.random() * 0.85);
    spawn({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      gravity: 340,
      drag: 0.985,
      size: 4 + Math.random() * 7,
      color: colors[i % colors.length],
      shape: ["thread", "dot", "star"][i % 3],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 9,
      life: 0.7 + Math.random() * 0.7,
      maxLife: 1.4,
    });
  }
}

/** Ledakan combo: lebih besar, warna motif yang menyelesaikan combo. */
export function comboBurstAt(x, y, motifColor) {
  burstAt(x, y, {
    count: 46,
    colors: [motifColor, "#e8b64c", "#fff3d6", motifColor],
    power: 320,
  });
}

/** Hujan kelopak sekar untuk layar menang. */
export function petalRain(count = 90) {
  const w = window.innerWidth;
  const colors = ["#4fbf7a", "#e77fb1", "#f6d488", "#9b7ede", "#3fa7d6"];
  for (let i = 0; i < count; i++) {
    spawn({
      x: Math.random() * w,
      y: -30 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 70,
      vy: 90 + Math.random() * 130,
      gravity: 26,
      drag: 0.995,
      size: 7 + Math.random() * 9,
      color: colors[i % colors.length],
      shape: "petal",
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 4,
      life: 3.4 + Math.random() * 1.6,
      maxLife: 5,
    });
  }
}

/** Pusat elemen di koordinat layar, untuk menembak partikel tepat sasaran. */
export function elementCenter(el) {
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Tween angka HUD dari nilai lama ke baru (skor terasa hidup). */
export function tweenNumber(el, from, to, durationMs = 450) {
  if (!el) return;
  if (from === to) {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(from + (to - from) * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Guncangan kecil untuk langkah yang ditolak (benang kurang dll). */
export function shake(el) {
  if (!el || !el.animate) return;
  el.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-7px)" },
      { transform: "translateX(6px)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 320, easing: "ease-out" },
  );
}
