
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [], stars = [];

function resize() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = H + 20;
    this.size = Math.random() * 2 + .5;
    this.speed = Math.random() * .5 + .2;
    this.opacity = 0;
    this.maxOpacity = Math.random() * .4 + .1;
    this.color = Math.random() > .5 ? '59,130,246' : '139,92,246';
    this.sway = (Math.random() - .5) * .3;
  }
  update() {
    this.y -= this.speed;
    this.x += this.sway;
    this.opacity = Math.min(this.maxOpacity, this.opacity + .005);
    if (this.y < -20) this.reset();
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = `rgb(${this.color})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class ShootingStar {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x = Math.random() * W * .65;
    this.y = init ? Math.random() * H : -30;
    this.len = Math.random() * 200 + 120;
    this.speed = Math.random() * 6 + 5;
    this.angle = Math.PI / 5 + (Math.random() * .3 - .15);
    this.vx = Math.cos(this.angle) * this.speed;
    this.vy = Math.sin(this.angle) * this.speed;
    this.opacity = 0;
    this.life = 0;
    this.maxLife = Math.random() * 60 + 60;
    const t = [
      ['255,255,255', '180,210,255'],
      ['255,255,255', '200,180,255'],
      ['220,230,255', '139,92,246']
    ][Math.floor(Math.random() * 3)];
    this.cC = t[0];
    this.cT = t[1];
    this.w = Math.random() * 1.5 + .8;
    this.delay = init ? 0 : Math.random() * 300;
    this.waiting = this.delay > 0;
  }
  update() {
    if (this.waiting) { this.delay--; if (this.delay <= 0) this.waiting = false; return; }
    this.x += this.vx;
    this.y += this.vy;
    this.life++;
    if (this.life < 20) this.opacity = this.life / 20;
    else if (this.life > this.maxLife - 20) this.opacity = (this.maxLife - this.life) / 20;
    else this.opacity = 1;
    if (this.life >= this.maxLife || this.x > W + 200 || this.y > H + 200) this.reset();
  }
  draw() {
    if (this.waiting || this.opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.opacity * .95;
    const tx = this.x - Math.cos(this.angle) * this.len;
    const ty = this.y - Math.sin(this.angle) * this.len;
    const g = ctx.createLinearGradient(tx, ty, this.x, this.y);
    g.addColorStop(0, `rgba(${this.cT},0)`);
    g.addColorStop(.6, `rgba(${this.cT},.15)`);
    g.addColorStop(1, `rgba(${this.cC},.9)`);
    ctx.strokeStyle = g;
    ctx.lineWidth = this.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    const hg = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 4);
    hg.addColorStop(0, `rgba(${this.cC},1)`);
    hg.addColorStop(.4, `rgba(${this.cC},.6)`);
    hg.addColorStop(1, `rgba(${this.cC},0)`);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

for (let i = 0; i < 80; i++) { const p = new Particle(); p.y = Math.random() * H; particles.push(p); }
for (let i = 0; i < 3; i++) stars.push(new ShootingStar());

function animCanvas() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  stars.forEach(s => { s.update(); s.draw(); });
  requestAnimationFrame(animCanvas);
}
animCanvas();


const revEls = document.querySelectorAll('.reveal, .timeline-item');
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) setTimeout(() => e.target.classList.add('visible'), 60);
  });
}, { threshold: .1 });
revEls.forEach(el => revObs.observe(el));

const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.skill-bar-fill').forEach(b => {
        b.style.width = b.dataset.width + '%';
      });
      barObs.unobserve(e.target);
    }
  });
}, { threshold: .3 });
document.querySelectorAll('.skill-bars').forEach(el => barObs.observe(el));


(function () {
  const track    = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.carousel-card'));
  const N = cards.length;
  let cur = 0;


  function visCount() {
    if (window.innerWidth < 600) return 1;
    if (window.innerWidth < 900) return 2;
    return 3;
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const pages = N - visCount() + 1;
    for (let i = 0; i < pages; i++) {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
    }
  }


  function goTo(idx) {
    const max = N - visCount();
    cur = Math.max(0, Math.min(idx, max));

    const gap = 24; /* 1.5rem gap */
    const trackW = track.parentElement.clientWidth;
    const cardW = (trackW - gap * (visCount() - 1)) / visCount();
    const offset = cur * (cardW + gap);

    track.style.transform = `translateX(-${offset}px)`;

    dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) =>
      d.classList.toggle('active', i === cur)
    );

    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur >= N - visCount();
  }

  prevBtn.addEventListener('click', () => goTo(cur - 1));
  nextBtn.addEventListener('click', () => goTo(cur + 1));

  window.addEventListener('resize', () => {
    buildDots();
    goTo(Math.min(cur, N - visCount()));
  });

  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(dx < 0 ? cur + 1 : cur - 1);
  });


  buildDots();
  goTo(0);
})();


const hamburger = document.getElementById('navHamburger');
const navLinks  = document.getElementById('navLinks');
const overlay   = document.getElementById('navOverlay');

function openMenu() {
  hamburger.classList.add('open');
  navLinks.classList.add('open');
  overlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  overlay.classList.remove('show');
  document.body.style.overflow = '';
}
hamburger.addEventListener('click', () => {
  navLinks.classList.contains('open') ? closeMenu() : openMenu();
});
overlay.addEventListener('click', closeMenu);

const hn = document.querySelector('.hero h1 .name');
if (hn) {
  hn.addEventListener('mouseenter', () => {
    hn.style.filter = 'blur(1px)';
    setTimeout(() => { hn.style.filter = 'blur(0)'; }, 100);
  });
}
