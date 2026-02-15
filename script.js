const revealItems = document.querySelectorAll(".reveal");
const letterShell = document.getElementById("letter-shell");
const openLetterButton = document.getElementById("open-letter");
const burstButton = document.getElementById("launch-burst");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => revealObserver.observe(item));

openLetterButton?.addEventListener("click", () => {
  if (!letterShell) {
    return;
  }

  letterShell.classList.toggle("open");
  letterShell.scrollIntoView({ behavior: "smooth", block: "center" });
});

const canvas = document.getElementById("heart-canvas");
const ctx = canvas?.getContext("2d");
const particles = [];
let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;
let lastAutoSpawn = 0;

function setCanvasSize() {
  if (!canvas || !ctx) {
    return;
  }

  const ratio = window.devicePixelRatio || 1;
  viewportWidth = window.innerWidth;
  viewportHeight = window.innerHeight;
  canvas.width = Math.floor(viewportWidth * ratio);
  canvas.height = Math.floor(viewportHeight * ratio);
  canvas.style.width = `${viewportWidth}px`;
  canvas.style.height = `${viewportHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function spawnHeart(x, y, scale = 1) {
  particles.push({
    x,
    y,
    size: (6 + Math.random() * 12) * scale,
    speedY: 0.3 + Math.random() * 0.75,
    drift: (Math.random() - 0.5) * 1.1,
    alpha: 0.55 + Math.random() * 0.35,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    hue: 345 + Math.random() * 18
  });
}

function drawHeart(x, y, size, rotation, alpha, hue) {
  if (!ctx) {
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 18, size / 18);
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.bezierCurveTo(11, -18, 23, -5, 0, 17);
  ctx.bezierCurveTo(-23, -5, -11, -18, 0, -7);
  ctx.closePath();
  ctx.fillStyle = `hsla(${hue}, 76%, 62%, ${alpha})`;
  ctx.fill();
  ctx.restore();
}

function animate(timestamp = 0) {
  if (!ctx) {
    return;
  }

  ctx.clearRect(0, 0, viewportWidth, viewportHeight);

  if (timestamp - lastAutoSpawn > 220) {
    spawnHeart(Math.random() * viewportWidth, viewportHeight + 30, 0.9);
    lastAutoSpawn = timestamp;
  }

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.y -= particle.speedY;
    particle.x += particle.drift;
    particle.rotation += particle.spin;
    particle.alpha -= 0.0026;

    drawHeart(
      particle.x,
      particle.y,
      particle.size,
      particle.rotation,
      particle.alpha,
      particle.hue
    );

    if (particle.alpha <= 0 || particle.y < -40) {
      particles.splice(i, 1);
    }
  }

  window.requestAnimationFrame(animate);
}

function burstHearts(originX = viewportWidth * 0.5, originY = viewportHeight * 0.58) {
  for (let i = 0; i < 36; i += 1) {
    spawnHeart(
      originX + (Math.random() - 0.5) * 220,
      originY + (Math.random() - 0.5) * 130,
      1.12
    );
  }
}

burstButton?.addEventListener("click", () => burstHearts());

window.addEventListener("pointermove", (event) => {
  if (Math.random() < 0.07) {
    spawnHeart(event.clientX, event.clientY, 0.58);
  }
});

window.addEventListener("resize", setCanvasSize);

setCanvasSize();
animate();
