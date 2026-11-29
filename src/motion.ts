import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/*
 * Page motion. Only dependency: Lenis, for wheel/trackpad smoothing.
 * - [data-reveal]  → gets .pre until it scrolls into view; children marked
 *                    [data-stagger] get an --i index for staggered delays.
 * - [data-scroll]  → gets --p (0 → 1) as it travels up through the viewport,
 *                    for parallax and scroll-linked fills. Only visible
 *                    elements are updated, once per frame.
 * - .stage         → pins the hero while a window opens out of its glow and
 *                    becomes the next scene (scroll-driven, eased).
 * - Lenis          → slower, weighted wheel scrolling; touch stays native.
 * - header         → solid after the hero; hides on scroll down, returns on up.
 * - <details>      → open and close with a height animation.
 * Everything is skipped when the reader prefers reduced motion, and the page
 * is fully readable before (or without) any of it running.
 */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function reveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  els.forEach((el) => {
    const groups = [el, ...el.querySelectorAll<HTMLElement>('[data-stagger]')].filter((g) => g.matches('[data-stagger]'));
    groups.forEach((g) => [...g.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))));
  });
  if (reduced() || !('IntersectionObserver' in window)) return () => {};
  els.forEach((el) => {
    // Already on screen at load (e.g. a deep link): don't hide it first.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) el.classList.add('in', 'settled');
    else el.classList.add('pre');
  });
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target as HTMLElement;
        t.classList.remove('pre');
        t.classList.add('in');
        // Once the entrance has played, drop its long transitions so
        // scroll-linked movement (parallax) tracks the finger directly.
        window.setTimeout(() => t.classList.add('settled'), 2200);
        io.unobserve(t);
      }),
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );
  els.forEach((el) => el.classList.contains('pre') && io.observe(el));
  return () => io.disconnect();
}

function scrollProgress() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-scroll]')];
  if (!els.length) return () => {};
  if (reduced()) {
    els.forEach((el) => el.style.setProperty('--p', '1'));
    return () => {};
  }
  const visible = new Set<HTMLElement>();
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement))),
  );
  els.forEach((el) => io.observe(el));

  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = window.innerHeight;
    visible.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty('--p', p.toFixed(4));
    });
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  // First pass for everything, so nothing starts at an undefined value.
  els.forEach((el) => visible.add(el));
  update();
  visible.clear();
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) visible.add(el);
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  return () => {
    io.disconnect();
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    cancelAnimationFrame(frame);
  };
}


const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/*
 * The hero is pinned for a while. As you scroll: the words lift away, then the
 * glow opens into a window that grows to fill the screen, revealing the next
 * scene, whose cards then drop in. The stage releases into the page below.
 */
function stage() {
  const el = document.querySelector<HTMLElement>('.stage');
  const band = el?.querySelector<HTMLElement>('.band');
  if (!el || !band || reduced()) return () => {};
  document.documentElement.classList.add('has-stage');

  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = window.innerHeight;
    const travel = el.offsetHeight - vh;
    const s = clamp01((window.scrollY - el.offsetTop) / Math.max(1, travel));

    const lift = easeOut(clamp01(s / 0.2));
    const open = easeInOut(clamp01((s - 0.13) / 0.47));
    const cards = clamp01((s - 0.4) / 0.34);
    const hold = clamp01((s - 0.55) / 0.45);

    // Window geometry in px: closed → a wide pill in the glow → full bleed.
    // Height starts at ~half the width so it reads as a pill on phones too.
    const W = band.clientWidth;
    const H = band.clientHeight;
    const w = W * open;
    const h = Math.min(H, w * 0.5 + (H - w * 0.5) * open * open);
    const top = Math.max(0, (H - h) / 2);
    const left = Math.max(0, (W - w) / 2);
    const r = (h / 2) * Math.pow(1 - open, 1.4);
    band.style.clipPath =
      open <= 0.001 ? 'inset(50% 50%)' : `inset(${top.toFixed(1)}px ${left.toFixed(1)}px round ${r.toFixed(1)}px)`;
    band.style.visibility = open <= 0.001 ? 'hidden' : '';

    el.style.setProperty('--lift', lift.toFixed(4));
    el.style.setProperty('--open', open.toFixed(4));
    el.style.setProperty('--cards', cards.toFixed(4));
    el.style.setProperty('--hold', hold.toFixed(4));
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  return () => {
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    cancelAnimationFrame(frame);
    document.documentElement.classList.remove('has-stage');
  };
}

/* Weighted, slower wheel scrolling. Touch devices keep native momentum. */
let lenis: Lenis | null = null;

/* Scroll the page to y, gliding through Lenis when it's running. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
}

function smoothScroll() {
  if (reduced()) return () => {};
  lenis = new Lenis({
    lerp: 0.07,
    wheelMultiplier: 0.8,
    smoothWheel: true,
    syncTouch: false,
    anchors: true,
    autoRaf: true,
    allowNestedScroll: true,
  });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

function header() {
  const nav = document.querySelector<HTMLElement>('.nav');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!nav || !hero) return () => {};
  let last = window.scrollY;
  let frame = 0;
  const update = () => {
    frame = 0;
    const y = window.scrollY;
    const st = document.querySelector<HTMLElement>('.has-stage .stage');
    const threshold = st
      ? st.offsetTop + (st.offsetHeight - window.innerHeight) * 0.42
      : hero.offsetHeight - nav.offsetHeight;
    const solid = y > threshold;
    nav.classList.toggle('is-solid', solid);
    // Hide while reading downward; bring back on any upward scroll or near the top.
    const hide = solid && y > last + 4 && !nav.contains(document.activeElement);
    if (hide) nav.classList.add('is-hidden');
    else if (y < last - 4 || !solid) nav.classList.remove('is-hidden');
    last = y;
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', queue, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  return () => {
    window.removeEventListener('scroll', queue);
    cancelAnimationFrame(frame);
  };
}

function accordions() {
  const easing = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
  const handlers: [HTMLElement, (e: Event) => void][] = [];
  document.querySelectorAll<HTMLDetailsElement>('.faq details').forEach((d) => {
    const summary = d.querySelector('summary');
    if (!summary) return;
    const onClick = (e: Event) => {
      if (reduced()) return;
      e.preventDefault();
      if (d.dataset.busy) return;
      d.dataset.busy = '1';
      const from = d.offsetHeight;
      const opening = !d.open;
      if (opening) d.open = true;
      const to = opening ? d.offsetHeight : summary.offsetHeight + 1;
      d.style.overflow = 'hidden';
      const body = d.querySelector('p');
      body?.animate(
        opening
          ? [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 1 }, { opacity: 0 }],
        { duration: opening ? 420 : 220, easing },
      );
      const a = d.animate({ height: [`${from}px`, `${to}px`] }, { duration: opening ? 420 : 320, easing });
      a.onfinish = () => {
        if (!opening) d.open = false;
        d.style.overflow = '';
        delete d.dataset.busy;
      };
    };
    summary.addEventListener('click', onClick);
    handlers.push([summary, onClick]);
  });
  return () => handlers.forEach(([el, fn]) => el.removeEventListener('click', fn));
}

export function initMotion() {
  const root = document.documentElement;
  root.classList.add('js');
  const cleanups = [stage(), reveals(), scrollProgress(), header(), accordions(), smoothScroll()];
  // Start the hero sequence once fonts are in, so words don't reflow mid-animation.
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    root.classList.add('is-ready');
  };
  document.fonts?.ready.then(start);
  const t = window.setTimeout(start, 700);
  return () => {
    window.clearTimeout(t);
    cleanups.forEach((c) => c());
  };
}
