/*
 * Page motion, kept small and dependency-free.
 * - [data-reveal]  → gets .pre until it scrolls into view; children marked
 *                    [data-stagger] get an --i index for staggered delays.
 * - [data-scroll]  → gets --p (0 → 1) as it travels up through the viewport,
 *                    for parallax and scroll-linked fills. Only visible
 *                    elements are updated, once per frame.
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

function header() {
  const nav = document.querySelector<HTMLElement>('.nav');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!nav || !hero) return () => {};
  let last = window.scrollY;
  let frame = 0;
  const update = () => {
    frame = 0;
    const y = window.scrollY;
    const solid = y > hero.offsetHeight - nav.offsetHeight;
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
  const cleanups = [reveals(), scrollProgress(), header(), accordions()];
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
