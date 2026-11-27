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
document.querySelectorAll(".m-small, .m-letter").forEach(el => el.innerHTML = mandalaSVG("#a5192b", "rgba(212,175,55,.5)"));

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
    watchEnvelope();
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

// =============== Envelope (opens on scroll or tap) ===============
const envelope = document.getElementById("envelope");
let envOpened = false;
function openEnvelope() {
  if (envOpened) return;
  envOpened = true;
  envelope.classList.add("open");
  document.getElementById("envHint").textContent = "Save the date";
  if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
  setTimeout(() => {
    const r = envelope.getBoundingClientRect();
    for (let i = 0; i < 22; i++) {
      const s = document.createElement("div");
      s.className = "sparkle"; s.textContent = "✦";
      s.style.left = "50%"; s.style.top = "20%";
      s.style.fontSize = (10 + Math.random() * 16) + "px";
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 120;
      s.style.setProperty("--x", Math.cos(a) * d + "px");
      s.style.setProperty("--y", Math.sin(a) * d + "px");
      envelope.appendChild(s);
      setTimeout(() => s.remove(), 1300);
    }
    if (typeof confetti === "function") {
      confetti({ particleCount: 160, spread: 110, startVelocity: 40,
        origin: { y: Math.min(0.9, Math.max(0.1, (r.top + r.height * 0.3) / window.innerHeight)) },
        colors: ["#d4af37", "#f08a24", "#f7b733", "#a5192b", "#ffffff"] });
    }
  }, 1500);
}
envelope.addEventListener("click", openEnvelope);
function watchEnvelope() {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { setTimeout(openEnvelope, 350); io.disconnect(); } });
    }, { threshold: 0.75 });
    io.observe(envelope);
  } else {
    window.addEventListener("scroll", () => {
      const r = envelope.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.6) openEnvelope();
    });
  }
}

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
