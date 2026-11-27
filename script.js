// =============== Mandala generator ===============
function mandalaSVG(stroke, fill) {
  const c = 100;
  let s = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${stroke}" stroke-width="0.8">`;
  const ring = (n, r1, r2, w, f) => {
    for (let i = 0; i < n; i++) {
      const a = (360 / n) * i;
      s += `<path transform="rotate(${a} ${c} ${c})" d="M${c} ${c - r1} C ${c + w} ${c - (r1 + r2) / 2}, ${c + w * 0.4} ${c - r2}, ${c} ${c - r2} C ${c - w * 0.4} ${c - r2}, ${c - w} ${c - (r1 + r2) / 2}, ${c} ${c - r1} Z" ${f ? `fill="${fill}"` : ""}/>`;
    }
  };
  [8, 14, 22, 40, 62, 84, 96].forEach(r => s += `<circle cx="${c}" cy="${c}" r="${r}"/>`);
  ring(8, 8, 22, 7, true);
  ring(16, 22, 40, 6, false);
  ring(16, 26, 38, 3, true);
  ring(24, 40, 62, 6, false);
  ring(32, 62, 84, 5, true);
  for (let i = 0; i < 48; i++) {
    const a = (Math.PI * 2 / 48) * i;
    s += `<circle cx="${c + Math.cos(a) * 90}" cy="${c + Math.sin(a) * 90}" r="2" fill="${fill}"/>`;
  }
  return s + "</svg>";
}
const GOLD = "#d4af37";
document.querySelectorAll(".m-door, .m-seal, .m-footer").forEach(el => el.innerHTML = mandalaSVG(GOLD, "rgba(212,175,55,.35)"));
document.querySelectorAll(".m-hero").forEach(el => el.innerHTML = mandalaSVG("#a5192b", "rgba(240,138,36,.35)"));
document.querySelectorAll(".m-small").forEach(el => el.innerHTML = mandalaSVG("#a5192b", "rgba(212,175,55,.5)"));

// =============== Toran (marigold garland) ===============
(function buildToran() {
  const toran = document.getElementById("toran");
  const n = Math.max(9, Math.floor(window.innerWidth / 34));
  for (let i = 0; i < n; i++) {
    const strand = document.createElement("div");
    strand.className = "strand";
    strand.style.animationDelay = (Math.random() * -4) + "s";
    const len = i % 2 === 0 ? 5 : 3;
    let html = '<div class="leaf"></div>';
    for (let b = 0; b < len; b++) html += `<div class="bead ${b % 2 ? "y" : ""}"></div>`;
    html += '<div class="bell"></div>';
    strand.innerHTML = html;
    toran.appendChild(strand);
  }
})();

// =============== Entry doors ===============
const entry = document.getElementById("entry");
const site = document.getElementById("site");
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");
document.body.classList.add("locked");

document.getElementById("openInvite").addEventListener("click", () => {
  try { music.currentTime = 10; music.play().then(() => musicBtn.classList.add("playing")).catch(() => {}); } catch (e) {}
  document.querySelector(".entry-center").classList.add("hide");
  document.querySelector(".door-left").classList.add("open");
  document.querySelector(".door-right").classList.add("open");
  if (navigator.vibrate) navigator.vibrate(150);

  setTimeout(() => { entry.style.opacity = "0"; }, 1600);
  setTimeout(() => {
    entry.style.display = "none";
    document.body.classList.remove("locked");
    site.classList.add("show");
    initScratch();
    reveal();
    startPetals();
    if (typeof confetti === "function") {
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.3 }, colors: ["#d4af37", "#f08a24", "#f7b733", "#a5192b", "#ffffff"] });
    }
  }, 2500);
});

musicBtn.addEventListener("click", () => {
  if (music.paused) { music.play(); musicBtn.classList.add("playing"); }
  else { music.pause(); musicBtn.classList.remove("playing"); }
});

// =============== Falling marigold / rose petals ===============
const petalColors = [
  "linear-gradient(135deg,#ffd56b,#f08a24)",
  "linear-gradient(135deg,#fff0a0,#f7b733)",
  "linear-gradient(135deg,#ff8a8a,#a5192b)",
  "linear-gradient(135deg,#ffb36b,#e0601a)"
];
function petal() {
  const p = document.createElement("div");
  p.className = "petal";
  p.style.left = Math.random() * 100 + "vw";
  p.style.background = petalColors[Math.floor(Math.random() * petalColors.length)];
  const size = 10 + Math.random() * 10;
  p.style.width = size + "px";
  p.style.height = size * 1.3 + "px";
  p.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
  p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
  const dur = 7 + Math.random() * 6;
  p.style.animationDuration = dur + "s";
  document.getElementById("petals").appendChild(p);
  setTimeout(() => p.remove(), dur * 1000);
}
function startPetals() {
  for (let i = 0; i < 10; i++) setTimeout(petal, i * 120);
  setInterval(petal, 1100);
}

// =============== Scratch card ===============
const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
let drawing = false, scratched = false;

function initScratch() {
  const box = document.querySelector(".scratch-container");
  if (!box || !box.offsetWidth) return;
  const w = box.offsetWidth, h = box.offsetHeight;
  canvas.width = w; canvas.height = h;
  scratched = false;
  canvas.style.display = "block"; canvas.style.opacity = "1";
  ctx.globalCompositeOperation = "source-over";

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#f7e7a1"); g.addColorStop(0.5, "#d4af37"); g.addColorStop(1, "#a97c12");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  // mandala pattern on the gold
  const img = new Image();
  img.onload = () => {
    if (scratched) return;
    ctx.globalAlpha = 0.35;
    ctx.drawImage(img, w / 2 - h * 0.55, -h * 0.05, h * 1.1, h * 1.1);
    ctx.globalAlpha = 1;
    drawLabel();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(mandalaSVG("#7d1022", "rgba(125,16,34,.35)"));
  drawLabel();

  function drawLabel() {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#5c0a14";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 24px Cinzel, serif";
    ctx.fillText("Scratch Here", w / 2, h / 2 - 14);
    ctx.font = "italic 18px 'Cormorant Garamond', serif";
    ctx.fillText("to reveal the date", w / 2, h / 2 + 16);
    ctx.globalCompositeOperation = "destination-out";
  }
}
function pos(e) {
  const r = canvas.getBoundingClientRect();
  const t = e.touches && e.touches[0] ? e.touches[0] : e;
  return { x: t.clientX - r.left, y: t.clientY - r.top };
}
function scratch(e) {
  if (!drawing || scratched) return;
  if (e.cancelable) e.preventDefault();
  const p = pos(e);
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, Math.PI * 2); ctx.fill();
}
function check() {
  if (scratched) return;
  const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let clear = 0;
  for (let i = 3; i < d.length; i += 16) if (d[i] === 0) clear++;
  if (clear / (d.length / 16) > 0.55) revealDate();
}
canvas.addEventListener("mousedown", e => { drawing = true; scratch(e); });
canvas.addEventListener("mousemove", scratch);
window.addEventListener("mouseup", () => { if (drawing) { drawing = false; check(); } });
canvas.addEventListener("touchstart", e => { drawing = true; scratch(e); }, { passive: false });
canvas.addEventListener("touchmove", scratch, { passive: false });
window.addEventListener("touchend", () => { if (drawing) { drawing = false; check(); } });

function revealDate() {
  scratched = true;
  canvas.style.transition = "opacity .8s ease";
  canvas.style.opacity = "0";
  setTimeout(() => canvas.style.display = "none", 800);
  const box = document.querySelector(".scratch-container");
  for (let i = 0; i < 24; i++) {
    const s = document.createElement("div");
    s.className = "sparkle"; s.textContent = "✦";
    s.style.left = "50%"; s.style.top = "50%";
    s.style.fontSize = (10 + Math.random() * 16) + "px";
    const a = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 110;
    s.style.setProperty("--x", Math.cos(a) * dist + "px");
    s.style.setProperty("--y", Math.sin(a) * dist + "px");
    box.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
  if (typeof confetti === "function") {
    confetti({ particleCount: 200, spread: 120, startVelocity: 45, origin: { y: 0.6 }, colors: ["#d4af37", "#f08a24", "#f7b733", "#a5192b", "#ffffff"] });
  }
  if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
}
let lastW = window.innerWidth;
window.addEventListener("resize", () => {
  if (scratched || window.innerWidth === lastW) return;
  lastW = window.innerWidth;
  if (site.classList.contains("show")) initScratch();
});

// =============== Countdown (6:30 PM India time) ===============
const target = new Date("2027-01-01T18:30:00+05:30").getTime();
const pad = n => String(n).padStart(2, "0");
function tick() {
  let d = Math.max(0, target - Date.now());
  document.getElementById("days").textContent = pad(Math.floor(d / 864e5));
  document.getElementById("hours").textContent = pad(Math.floor(d % 864e5 / 36e5));
  document.getElementById("minutes").textContent = pad(Math.floor(d % 36e5 / 6e4));
  document.getElementById("seconds").textContent = pad(Math.floor(d % 6e4 / 1e3));
}
tick(); setInterval(tick, 1000);

// =============== Scroll reveal ===============
const items = document.querySelectorAll(".reveal");
function reveal() {
  items.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 80) el.classList.add("show");
  });
}
window.addEventListener("scroll", reveal);
