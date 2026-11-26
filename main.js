// Reveal elements quietly as they enter the viewport
const revealElements = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  // Show above-the-fold hero elements immediately on mobile and desktop
  document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 }
  );

  revealElements.forEach((el) => {
    if (!el.classList.contains('is-visible')) {
      observer.observe(el);
    }
  });
}

// Interactive cursor-tracking 3D tilt for desktop pointer devices
const heroVisual = document.querySelector('.hero-visual');
const screenshotFrame = document.querySelector('.screenshot-frame');

if (heroVisual && screenshotFrame && supportsHover && !prefersReducedMotion) {
  const getRestTilt = () => {
    if (window.innerWidth <= 640) return { rx: 2.5, ry: -4, rz: 0, scale: 1 };
    if (window.innerWidth <= 900) return { rx: 4, ry: -7, rz: 0, scale: 1 };
    return { rx: 6, ry: -14, rz: 1, scale: 1 };
  };

  const current = getRestTilt();
  let target = getRestTilt();
  let rafId = null;

  const renderTilt = () => {
    const ease = 0.12;
    current.rx += (target.rx - current.rx) * ease;
    current.ry += (target.ry - current.ry) * ease;
    current.rz += (target.rz - current.rz) * ease;
    current.scale += (target.scale - current.scale) * ease;

    const shadowX = (-current.ry * 1.4).toFixed(1);
    const shadowY = (24 + current.rx * 0.9).toFixed(1);

    screenshotFrame.style.transform = `rotateY(${current.ry.toFixed(2)}deg) rotateX(${current.rx.toFixed(2)}deg) rotateZ(${current.rz.toFixed(2)}deg) scale3d(${current.scale.toFixed(4)}, ${current.scale.toFixed(4)}, 1)`;
    screenshotFrame.style.boxShadow = `${shadowX}px ${shadowY}px 70px rgba(0, 0, 0, 0.72)`;

    const settled =
      Math.abs(target.rx - current.rx) < 0.01 &&
      Math.abs(target.ry - current.ry) < 0.01 &&
      Math.abs(target.rz - current.rz) < 0.01 &&
      Math.abs(target.scale - current.scale) < 0.001;

    if (!settled) {
      rafId = requestAnimationFrame(renderTilt);
    } else {
      rafId = null;
    }
  };

  const startLoop = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(renderTilt);
    }
  };

  heroVisual.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;

    const rect = heroVisual.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    target = {
      rx: -ny * 18,
      ry: nx * 24,
      rz: -nx * 1.5,
      scale: 1.015,
    };
    startLoop();
  });

  heroVisual.addEventListener('pointerleave', () => {
    target = getRestTilt();
    startLoop();
  });

  window.addEventListener('resize', () => {
    if (!heroVisual.matches(':hover')) {
      target = getRestTilt();
      startLoop();
    }
  });
}
