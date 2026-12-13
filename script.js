const opening = document.querySelector("#opening");
const openButton = document.querySelector("#openButton");
const mainContent = document.querySelector("#mainContent");
const musicButton = document.querySelector("#musicButton");
const topbar = document.querySelector(".topbar");
const backButton = document.querySelector("#backButton");
const petalField = document.querySelector("#petalField");

let audioContext = null;
let masterGain = null;
let musicTimer = null;
let isPlaying = false;
let step = 0;

openButton.addEventListener("click", () => {
  opening.classList.add("is-open");
  mainContent.setAttribute("aria-hidden", "false");
  window.setTimeout(() => {
    mainContent.classList.add("is-visible");
  }, 180);
  window.setTimeout(() => {
    opening.setAttribute("aria-hidden", "true");
  }, 1250);
});

function createFloatField() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  const heartField = document.createElement("div");
  heartField.className = "heart-field";
  heartField.setAttribute("aria-hidden", "true");
  document.body.appendChild(heartField);

  for (let i = 0; i < 12; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--size", `${7 + Math.random() * 9}px`);
    petal.style.setProperty("--opacity", `${0.24 + Math.random() * 0.38}`);
    petal.style.setProperty("--duration", `${10 + Math.random() * 10}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 18}s`);
    petal.style.setProperty("--drift", `${-120 + Math.random() * 240}px`);
    petalField.appendChild(petal);
  }

  for (let i = 0; i < 8; i += 1) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = "♥";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty("--size", `${10 + Math.random() * 15}px`);
    heart.style.setProperty("--opacity", `${0.16 + Math.random() * 0.24}`);
    heart.style.setProperty("--duration", `${12 + Math.random() * 12}s`);
    heart.style.setProperty("--delay", `${-Math.random() * 20}s`);
    heart.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    heartField.appendChild(heart);
  }
}

function startMusic() {
  audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") audioContext.resume();

  masterGain = masterGain || audioContext.createGain();
  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.075, audioContext.currentTime + 0.8);
  masterGain.connect(audioContext.destination);

  const melody = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 369.99, 440.0, 369.99, 329.63, 293.66];

  const playNote = () => {
    if (!isPlaying) return;
    const now = audioContext.currentTime;
    const frequency = melody[step % melody.length];
    step += 1;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + 1.9);
  };

  playNote();
  musicTimer = window.setInterval(playNote, 900);
  isPlaying = true;
  musicButton.classList.add("is-playing");
  musicButton.setAttribute("aria-pressed", "true");
  musicButton.setAttribute("aria-label", "Musiqani to‘xtatish");
  musicButton.querySelector(".music-label").textContent = "Tovush";
}

function stopMusic() {
  isPlaying = false;
  window.clearInterval(musicTimer);
  if (masterGain && audioContext) {
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), audioContext.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);
  }
  musicButton.classList.remove("is-playing");
  musicButton.setAttribute("aria-pressed", "false");
  musicButton.setAttribute("aria-label", "Musiqani yoqish");
  musicButton.querySelector(".music-label").textContent = "Musiqa";
}

musicButton.addEventListener("click", () => {
  if (isPlaying) stopMusic();
  else startMusic();
});

backButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

let previousScroll = window.scrollY;
window.addEventListener("scroll", () => {
  const currentScroll = window.scrollY;
  if (currentScroll > 180 && currentScroll > previousScroll) {
    topbar.classList.add("is-hidden");
  } else {
    topbar.classList.remove("is-hidden");
  }
  previousScroll = currentScroll;
}, { passive: true });

createFloatField();
