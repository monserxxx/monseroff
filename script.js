"use strict";

const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
const sections = navLinks.map((link) => document.querySelector(link.hash));
const header = document.querySelector(".site-header");
let navFrame = 0;

function updateNavigation() {
  navFrame = 0;
  const marker = header.getBoundingClientRect().bottom + 50;
  let current = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top > marker) break;
    current = section;
  }

  const pageEnd = document.documentElement.scrollHeight - window.innerHeight;
  if (pageEnd > 0 && window.scrollY >= pageEnd - 2) current = sections.at(-1);

  for (const link of navLinks) {
    if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function scheduleNavigation() {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigation, { passive: true });
window.addEventListener("resize", scheduleNavigation);
updateNavigation();

const copyButton = document.querySelector("#copy-handle");
const copyLabel = document.querySelector("#copy-label");
const copyStatus = document.querySelector("#copy-status");
const handle = document.querySelector("#contact-handle");
let copyTimer;

function copyFromFile(value) {
  const field = document.createElement("textarea");
  field.value = value;
  field.readOnly = true;
  field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
  document.body.append(field);

  try {
    field.select();
    return document.execCommand("copy");
  } finally {
    field.remove();
    copyButton.focus({ preventScroll: true });
  }
}

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const text = handle.textContent.trim();
  let copied = false;

  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    try {
      copied = copyFromFile(text);
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const selectedHandle = document.createRange();
    selectedHandle.selectNodeContents(handle);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(selectedHandle);
  }

  copyLabel.textContent = copied ? "Скопировано" : "Ник выделен";
  copyStatus.textContent = copied ? "Ник скопирован в буфер обмена." : "Ник выделен. Его можно скопировать вручную.";
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyLabel.textContent = "Скопировать ник";
    copyStatus.textContent = "";
  }, 2500);
});

const canvas = document.querySelector("#particles");
const context = canvas.getContext("2d");

if (context) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let particleFrame = 0;
  let previousTime = 0;
  let particles = [];

  function draw(time = 0) {
    const step = previousTime ? Math.min(32, time - previousTime) / 1000 : 0;
    previousTime = time;
    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      particle.y -= particle.speed * step;
      if (particle.y < -5) particle.y = height + 5;

      context.beginPath();
      context.fillStyle = "rgba(109, 245, 216, " + particle.alpha + ")";
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

    if (!reducedMotion.matches && !document.hidden) particleFrame = requestAnimationFrame(draw);
  }

  function resetCanvas() {
    cancelAnimationFrame(particleFrame);
    previousTime = 0;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = Math.min(100, Math.ceil(width * height / 9700));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.55 + Math.random() * 1.15,
      speed: 4 + Math.random() * 12,
      alpha: 0.10 + Math.random() * 0.32
    }));

    draw();
  }

  window.addEventListener("resize", resetCanvas);
  reducedMotion.addEventListener("change", resetCanvas);
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(particleFrame);
    previousTime = 0;
    if (!document.hidden) draw();
  });
  resetCanvas();
}
