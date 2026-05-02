/* ================================================================
   Bashar Thamer — Portfolio Interactivity
   Three.js bg · custom cursor · 3D tilt · reveals · counters
================================================================ */

/* ---------- 1. Three.js animated 3D background ---------- */
(function init3DBackground() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('bg-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 14;

  // Floating geometric shapes (icosahedrons + torus knots)
  const group = new THREE.Group();
  scene.add(group);

  const accentColors = [0x7c5cff, 0x22d3ee, 0xff5cb1, 0xffb86b];
  const geometries = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TorusGeometry(0.8, 0.25, 16, 60),
    new THREE.TetrahedronGeometry(1.1, 0),
  ];

  const shapes = [];
  for (let i = 0; i < 14; i++) {
    const geo = geometries[i % geometries.length];
    const mat = new THREE.MeshBasicMaterial({
      color: accentColors[i % accentColors.length],
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const mesh = new THREE.Mesh(geo, mat);

    // Spread across space
    mesh.position.set(
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 14 - 4
    );
    const s = 0.5 + Math.random() * 1.4;
    mesh.scale.setScalar(s);

    mesh.userData.spinX = (Math.random() - 0.5) * 0.005;
    mesh.userData.spinY = (Math.random() - 0.5) * 0.005;
    mesh.userData.floatPhase = Math.random() * Math.PI * 2;
    mesh.userData.floatSpeed = 0.3 + Math.random() * 0.4;
    mesh.userData.baseY = mesh.position.y;

    group.add(mesh);
    shapes.push(mesh);
  }

  // Particle field
  const particleGeo = new THREE.BufferGeometry();
  const particleCount = 600;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i]   = (Math.random() - 0.5) * 40;
    positions[i+1] = (Math.random() - 0.5) * 30;
    positions[i+2] = (Math.random() - 0.5) * 30 - 5;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xaab0d2,
    size: 0.04,
    transparent: true,
    opacity: 0.55,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Mouse parallax
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Scroll parallax
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();

    // Smooth mouse
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    // Animate shapes
    shapes.forEach((m, i) => {
      m.rotation.x += m.userData.spinX;
      m.rotation.y += m.userData.spinY;
      m.position.y = m.userData.baseY + Math.sin(t * m.userData.floatSpeed + m.userData.floatPhase) * 0.4;
    });

    // Group reacts to mouse
    group.rotation.y = mouse.x * 0.25;
    group.rotation.x = mouse.y * 0.18;

    // Subtle scroll-driven camera sweep
    camera.position.y = -scrollY * 0.0015;

    // Particles drift
    particles.rotation.y += 0.0006;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ---------- 2. Custom cursor ---------- */
(function customCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  }
  loop();

  document.querySelectorAll('a, button, .tilt, .chip').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
})();

/* ---------- 3. 3D tilt on cards ---------- */
(function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const tiltEls = document.querySelectorAll('.tilt');

  tiltEls.forEach((el) => {
    let rect = null;
    el.addEventListener('mouseenter', () => {
      rect = el.getBoundingClientRect();
    });
    el.addEventListener('mousemove', (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 14;
      const rotX = (0.5 - y) * 14;
      el.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
      rect = null;
    });
  });
})();

/* ---------- 4. Scroll reveal ---------- */
(function reveal() {
  const targets = document.querySelectorAll(
    '.section-header, .glass-card, .cert-card, .stat'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => io.observe(el));
})();

/* ---------- 5. Counter animation for hero stats ---------- */
(function counters() {
  const nums = document.querySelectorAll('.stat-num');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  nums.forEach(n => io.observe(n));
})();

/* ---------- 6. Nav: hide on scroll down, show on scroll up ---------- */
(function navBehavior() {
  const nav = document.querySelector('.glass-nav');
  if (!nav) return;
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 80 && y > lastY) {
      nav.style.transform = 'translateX(-50%) translateY(-130%)';
    } else {
      nav.style.transform = 'translateX(-50%) translateY(0)';
    }
    lastY = y;
  }, { passive: true });
})();

/* ---------- 7. Mobile menu burger ---------- */
(function burger() {
  const nav = document.querySelector('.glass-nav');
  const btn = document.querySelector('.nav-burger');
  if (!nav || !btn) return;
  btn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => nav.classList.remove('open'));
  });
})();
