import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/* The five steps every session follows. The first letters spell LEARN. */
export const learnSteps: { word: string; caption: string; moment: ReactNode }[] = [
  {
    word: 'Lead',
    caption: 'You drive. Ask for the answer and Copilot asks you a question back.',
    moment: (
      <>
        <p className="lm-who"><span className="dot" />Copilot</p>
        <p>What could you do first to get x by itself?</p>
      </>
    ),
  },
  {
    word: 'Explain',
    caption: 'Say why your step works before you take it.',
    moment: (
      <>
        <p className="lm-who lm-you">You</p>
        <p>Subtracting 5 from both sides keeps them equal.</p>
      </>
    ),
  },
  {
    word: 'Attempt',
    caption: 'Do the math yourself, one step at a time.',
    moment: (
      <p className="lm-eq">
        <span>3x + 5 = 20</span>
        <span>3x = 15</span>
        <span>x = 5</span>
      </p>
    ),
  },
  {
    word: 'Review',
    caption: 'Copilot checks your work. It never redoes it for you.',
    moment: (
      <>
        <p className="lm-who"><span className="dot" />Copilot</p>
        <p>Check: 3 × 5 + 5 = 20 ✓</p>
      </>
    ),
  },
  {
    word: 'Nail',
    caption: 'Copilot switches off. You solve a new one alone.',
    moment: (
      <>
        <p className="lm-who"><span className="dot dot-off" />Copilot off</p>
        <p className="lm-eq"><span>4x + 3 = 19</span><span>x = 4</span></p>
        <p className="lm-solved">Solved without help</p>
      </>
    ),
  },
];

const N = learnSteps.length;
/* The three stages of the loop, and which stage each LEARN step belongs to. */
export const phases = ['Nudge', 'Try', 'Transfer'] as const;
export const phaseOf = [0, 0, 1, 1, 2];
/* Scroll distance (in steps) one word takes to write itself out. */
const WRITE = 0.45;
/* Extra steps of scroll after the last word, for the closing state. */
const TAIL = 0.8;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/*
 * Pinned acrostic: scrolling writes out each word from its letter, one at a
 * time, with what that step looks like beside it. Without the pin (reduced
 * motion, print) it's a plain list with every caption written out.
 */
export function Learn() {
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useLayoutEffect(() => {
    if (!reducedMotion()) setPinned(true);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!pinned || !el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const travel = el.offsetHeight - window.innerHeight;
      const p = clamp01(-el.getBoundingClientRect().top / Math.max(1, travel));
      const s = p * (N + TAIL);
      items.current.forEach((li, i) => li?.style.setProperty('--w', smooth(clamp01((s - i) / WRITE)).toFixed(4)));
      const idx = Math.min(N - 1, Math.floor(s));
      setActive((prev) => (prev === idx ? prev : idx));
      const end = s >= N + 0.1;
      setDone((prev) => (prev === end ? prev : end));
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
    };
  }, [pinned]);

  return (
    <section
      className={`learn ${pinned ? 'is-pinned' : ''} ${done ? 'is-done' : ''}`}
      id="learn"
      aria-labelledby="learn-title"
      ref={rootRef}
    >
      <div className="learn-pane">
        <div className="learn-inner">
          <div className="learn-head">
            <h2 id="learn-title">Every session, five steps</h2>
            <p>Three stages: Nudge, Try, Transfer. Read the first letters down.</p>
            <ol className="learn-phases" aria-label="Stages">
              {phases.map((ph, k) => {
                const on = !pinned || done || phaseOf[active] === k;
                return (
                  <li
                    key={ph}
                    className={on ? 'is-on' : ''}
                    aria-current={pinned && !done && phaseOf[active] === k ? 'step' : undefined}
                    style={{ ['--span' as string]: phaseOf.filter((x) => x === k).length }}
                  >
                    <span className="lp-name">{ph}</span>
                    <span className="lp-letters" aria-hidden="true">
                      {learnSteps.filter((_, i) => phaseOf[i] === k).map((st) => st.word[0]).join(' ')}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <ol className="learn-list" aria-label="The five steps">
            {learnSteps.map((step, i) => (
              <li
                key={step.word}
                ref={(n) => {
                  items.current[i] = n;
                }}
                className={`learn-item ${pinned && !done && active === i ? 'is-on' : ''}`}
              >
                <p className="learn-word">
                  <span className="lw-first">{step.word[0]}</span>
                  <span className="lw-rest">{step.word.slice(1)}</span>
                </p>
                <p className="learn-cap">{step.caption}</p>
              </li>
            ))}
          </ol>

          <div className="learn-side" aria-hidden={!pinned}>
            {learnSteps.map((step, i) => (
              <div key={step.word} className={`learn-detail ${!done && active === i ? 'is-on' : ''}`}>
                <p className="ld-cap">{step.caption}</p>
                <div className="learn-moment">{step.moment}</div>
              </div>
            ))}
            <div className={`learn-detail learn-end ${done ? 'is-on' : ''}`}>
              <p className="ld-cap">That’s the whole loop, start to finish. Try it on one homework problem.</p>
              <a className="pill pill-dark" href="#demo" tabIndex={done ? 0 : -1}>
                Try it yourself
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
