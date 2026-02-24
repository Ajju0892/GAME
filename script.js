/* ============================================================
   BATTLE DOMINION — script.js
   Particle Systems · Antigravity Physics · Interactive Effects
   ============================================================ */

// ── Utility ───────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Loading Screen ────────────────────────────────────────────
(() => {
  const bar = $('#loadingBar');
  const screen = $('#loadingScreen');
  let progress = 0;
  const interval = setInterval(() => {
    progress += randInt(3, 12);
    if (progress >= 100) {
      progress = 100;
      bar.style.width = '100%';
      clearInterval(interval);
      setTimeout(() => screen.classList.add('hidden'), 400);
    }
    bar.style.width = progress + '%';
  }, 120);
})();

// ── Mobile Nav Toggle ─────────────────────────────────────────
const navToggle = $('#navToggle');
const navLinks = $('#navLinks');
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
// Close nav when a link is tapped
$$('.nav-links a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ── Hero Particle Canvas ──────────────────────────────────────
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: 0, y: 0 };
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    this.init();
    this.animate();
  }

  resize() {
    this.w = this.canvas.width = this.canvas.parentElement.offsetWidth;
    this.h = this.canvas.height = this.canvas.parentElement.offsetHeight;
  }

  init() {
    const count = Math.min(Math.floor(this.w * this.h / 6000), 200);
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    const colors = ['rgba(255,34,68,', 'rgba(0,212,255,', 'rgba(180,74,255,', 'rgba(255,106,0,'];
    const color = colors[randInt(0, colors.length - 1)];
    return {
      x: rand(0, this.w),
      y: rand(0, this.h),
      vx: rand(-0.4, 0.4),
      vy: rand(-0.3, -0.8), // float upward
      size: rand(1, 3),
      alpha: rand(0.2, 0.7),
      color,
      life: rand(100, 300),
      maxLife: 300,
      pulse: rand(0, Math.PI * 2),
    };
  }

  animate() {
    this.ctx.clearRect(0, 0, this.w, this.h);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Antigravity float upward + slight horizontal sway
      p.x += p.vx + Math.sin(p.pulse) * 0.3;
      p.y += p.vy;
      p.pulse += 0.02;
      p.life--;

      // Mouse interaction — push away
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        p.x += dx / dist * 1.5;
        p.y += dy / dist * 1.5;
      }

      // Recycle dead particles
      if (p.life <= 0 || p.y < -10 || p.x < -10 || p.x > this.w + 10) {
        this.particles[i] = this.createParticle();
        this.particles[i].y = this.h + 10;
        continue;
      }

      // Draw
      const a = p.alpha * (p.life / p.maxLife);
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color + a + ')';
      this.ctx.fill();

      // Glow
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color + (a * 0.15) + ')';
      this.ctx.fill();
    }

    // Draw connections between close particles
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = `rgba(255,34,68,${0.06 * (1 - dist / 100)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// Initialize hero particle system
const heroCanvas = $('#hero-canvas');
if (heroCanvas) new ParticleSystem(heroCanvas);

// ── Parallax on Hero (mouse move) ─────────────────────────────
const heroContent = $('.hero-content');
window.addEventListener('mousemove', (e) => {
  if (!heroContent) return;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;
  heroContent.style.transform = `translate(${dx * 12}px, ${dy * 8}px)`;
});

// ── Scroll Reveal (IntersectionObserver) ──────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, parseInt(delay));
    }
  });
}, { threshold: 0.15 });

$$('.reveal').forEach(el => revealObserver.observe(el));

// ── Blood Splash Effect ──────────────────────────────────────
function spawnSplash(x, y) {
  const count = randInt(8, 16);
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.classList.add('splash-particle');
    const angle = rand(0, Math.PI * 2);
    const distance = rand(30, 90);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.setProperty('--dx', dx + 'px');
    particle.style.setProperty('--dy', dy + 'px');
    particle.style.width = rand(4, 10) + 'px';
    particle.style.height = particle.style.width;
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 600);
  }
}

// ── Floating Damage Numbers ───────────────────────────────────
function spawnDamageNumber(x, y) {
  const el = document.createElement('div');
  el.classList.add('damage-number');
  el.textContent = randInt(50, 999);
  el.style.left = (x + rand(-30, 30)) + 'px';
  el.style.top = (y - 20) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ── Screen Shake ──────────────────────────────────────────────
function screenShake() {
  document.body.classList.add('screen-shake');
  setTimeout(() => document.body.classList.remove('screen-shake'), 300);
}

// ── Play Button Click Effects ─────────────────────────────────
const btnPlay = $('#btnPlay');
if (btnPlay) {
  btnPlay.addEventListener('click', (e) => {
    spawnSplash(e.clientX, e.clientY);
    spawnDamageNumber(e.clientX, e.clientY);
    screenShake();
  });
}

// ── Game Card Click Effects ───────────────────────────────────
$$('.game-card').forEach(card => {
  card.addEventListener('click', (e) => {
    spawnSplash(e.clientX, e.clientY);
    spawnDamageNumber(e.clientX, e.clientY);
    screenShake();
  });

  // Shockwave on hover
  card.addEventListener('mouseenter', function (e) {
    const rect = this.getBoundingClientRect();
    const shock = document.createElement('div');
    shock.classList.add('shockwave');
    shock.style.position = 'absolute';
    shock.style.left = (e.clientX - rect.left) + 'px';
    shock.style.top = (e.clientY - rect.top) + 'px';
    this.appendChild(shock);
    setTimeout(() => shock.remove(), 500);
  });
});

// ── Weapon Card Click Effects ─────────────────────────────────
$$('.weapon-card').forEach(card => {
  card.addEventListener('click', (e) => {
    spawnSplash(e.clientX, e.clientY);
    spawnDamageNumber(e.clientX, e.clientY);
    screenShake();
  });
});

// ── Leaderboard Data & Rendering ──────────────────────────────
const leaderboardData = [
  { name: 'SHADOWREAPER',  score: 98750, wins: 342 },
  { name: 'VOIDHUNTER',    score: 87420, wins: 298 },
  { name: 'BLAZEWALKER',   score: 82100, wins: 276 },
  { name: 'IRONWARDEN',    score: 76540, wins: 251 },
  { name: 'STORMCALLER',   score: 71200, wins: 234 },
  { name: 'NIGHTCLAW',     score: 65800, wins: 218 },
  { name: 'CRIMSONBLADE',  score: 60100, wins: 195 },
  { name: 'DARKVEIL',      score: 54300, wins: 178 },
  { name: 'THUNDERFIST',   score: 48900, wins: 162 },
  { name: 'ASHENPHOENIX',  score: 43500, wins: 149 },
];

function renderLeaderboard() {
  const container = $('#leaderboardRows');
  if (!container) return;

  container.innerHTML = leaderboardData.map((player, i) => {
    const rank = i + 1;
    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
    const rankColor = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : '';
    const initials = player.name.slice(0, 2);
    return `
      <div class="lb-row ${rankClass}" style="animation: slideInLeft .5s ease ${i * .08}s both">
        <div class="lb-rank ${rankColor}">#${rank}</div>
        <div class="lb-player">
          <div class="lb-avatar">${initials}</div>
          <div class="lb-name">${player.name}</div>
        </div>
        <div class="lb-score">${player.score.toLocaleString()}</div>
        <div class="lb-wins">${player.wins} W</div>
      </div>
    `;
  }).join('');
}
renderLeaderboard();

// ── Navbar Background on Scroll ───────────────────────────────
const navbar = $('#navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.style.background = 'rgba(10,10,15,.95)';
  } else {
    navbar.style.background = 'rgba(10,10,15,.75)';
  }
});

// ── Floating Social Icon Hover Glow ───────────────────────────
$$('.footer-socials a').forEach(icon => {
  icon.addEventListener('mouseenter', (e) => {
    spawnSplash(e.clientX, e.clientY);
  });
});

// ── Ambient Fire / Smoke Particles (on game-modes section) ────
class AmbientParticles {
  constructor(section) {
    this.section = section;
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';
    section.style.position = 'relative';
    section.insertBefore(this.canvas, section.firstChild);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.init();
    this.animate();
  }

  resize() {
    this.w = this.canvas.width = this.section.offsetWidth;
    this.h = this.canvas.height = this.section.offsetHeight;
  }

  init() {
    const count = Math.min(Math.floor(this.w / 20), 60);
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: rand(0, this.w),
        y: rand(0, this.h),
        vx: rand(-0.2, 0.2),
        vy: rand(-0.5, -1.2),
        size: rand(1, 2.5),
        alpha: rand(0.1, 0.4),
        color: Math.random() > 0.5 ? '255,106,0' : '255,34,68',
      });
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -5) { p.y = this.h + 5; p.x = rand(0, this.w); }

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      this.ctx.fill();
    }
    requestAnimationFrame(() => this.animate());
  }
}

// Add ambient particles to game-modes and weapons sections
const gameModes = $('#game-modes');
const weaponsSection = $('#weapons');
if (gameModes) new AmbientParticles(gameModes);
if (weaponsSection) new AmbientParticles(weaponsSection);

// ── Smooth Section Scroll on Nav Click ────────────────────────
$$('.nav-links a').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── Energy Burst on Hover for Energy Dividers ─────────────────
$$('.energy-divider').forEach(div => {
  div.addEventListener('mouseenter', () => {
    div.style.opacity = '0.8';
    setTimeout(() => div.style.opacity = '0.3', 400);
  });
});

console.log('%c⚔ BATTLE DOMINION LOADED ⚔', 'color:#ff2244;font-size:20px;font-family:monospace;font-weight:bold;');
