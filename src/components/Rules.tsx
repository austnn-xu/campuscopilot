import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { scrollToY } from '../motion';

export const modes = [
  {
    id: 'homework',
    label: 'Homework',
    state: 'Hints only',
    body: 'Hints, explanations and practice problems. Copilot will not write a finished answer you could hand in, and each session ends with a problem you solve on your own.',
  },
  {
    id: 'projects',
    label: 'Projects',
    state: 'Teacher sets the rules',
    body: 'The teacher lists what AI may be used for on each project. If Copilot gave you real help, such as ideas, text, code or a solution, you add a short note saying what it did and what you did.',
    note: 'I used Copilot for two hints on how to structure my lab conclusion. The data analysis and writing are mine.',
  },
  {
    id: 'tests',
    label: 'Tests and quizzes',
    state: 'Off',
    body: 'Off by default. It is turned on only when a teacher designs a test around it, or when an approved accommodation calls for it.',
  },
] as const;

const N = modes.length;
/* How much of one step (in steps) a card change takes, centred on the boundary. */
const SWAP = 0.36;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function HomeworkCard() {
  return (
    <>
      <p className="card-head"><span className="dot" />Copilot · Homework</p>
      <div className="rc-chat">
        <p className="rc-bubble rc-me">Can you just do #4 for me?</p>
        <p className="rc-bubble rc-bot">
          I won’t write it for you, but I’ll get you there. What’s being done to x first?
        </p>
      </div>
      <div className="rc-foot">
        <span className="rc-chip">Hint 1 of 3</span>
        <span className="steps-dots"><i className="on" /><i /><i /></span>
      </div>
    </>
  );
}

function ProjectsCard({ note }: { note: string }) {
  return (
    <>
      <p className="card-head"><span className="dot" />Lab report · Teacher’s rules</p>
      <ul className="rc-rules">
        <li className="ok">Brainstorming ideas</li>
        <li className="ok">Feedback on structure</li>
        <li className="no">Writing your paragraphs</li>
      </ul>
      <blockquote className="rc-note">
        <span>AI-use note</span>“{note}”
      </blockquote>
    </>
  );
}

function TestsCard() {
  return (
    <>
      <p className="card-head"><span className="dot dot-off" />Copilot · Unit 3 test</p>
      <div className="rc-off">
        <svg className="rc-lock" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
          <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" />
        </svg>
        <p className="rc-off-title">Copilot is off</p>
        <p className="rc-off-sub">Just you and the test.</p>
      </div>
    </>
  );
}

/*
 * Homework → projects → tests, pinned and stepped through by scrolling.
 * Without the pin (reduced motion, print) it's an ordinary tab picker.
 */
export function Rules() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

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
      const s = p * N;
      el.style.setProperty('--s', s.toFixed(4));
      const idx = Math.min(N - 1, Math.floor(s));
      setActive((prev) => (prev === idx ? prev : idx));
      // --e: how far a card has risen into place. --x: how deep it has sunk
      // into the deck, one unit per later card that has landed on top of it.
      const enter = modes.map((_, i) => (i === 0 ? 1 : smooth(clamp01((s - i + SWAP / 2) / SWAP))));
      cards.current.forEach((c, i) => {
        if (!c) return;
        const depth = enter.slice(i + 1).reduce((a, b) => a + b, 0);
        c.style.setProperty('--e', enter[i].toFixed(4));
        c.style.setProperty('--x', depth.toFixed(4));
      });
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

  const choose = (i: number) => {
    const el = rootRef.current;
    if (!pinned || !el) return setActive(i);
    // Land in the middle of that step, where its card is fully settled.
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    scrollToY(top + travel * ((i + 0.5) / N));
  };

  const mode = modes[active];

  return (
    <section
      className={`rules ${pinned ? 'is-pinned' : ''}`}
      data-mode={mode.id}
      aria-labelledby="rules-title"
      ref={rootRef}
    >
      <div className="rules-pane">
        <div className="rules-inner">
          <div className="rules-copy">
            <p className="rules-eyebrow">The teacher picks the mode</p>
            <h2 id="rules-title">Homework, projects and tests</h2>
            <div className="rule-steps" role="tablist" aria-label="Assignment type">
              {modes.map((m, i) => (
                <button
                  key={m.id}
                  role="tab"
                  id={`tab-${m.id}`}
                  aria-selected={active === i}
                  aria-controls={`panel-${m.id}`}
                  className={`rule-step ${active === i ? 'is-on' : ''} ${i < active ? 'is-done' : ''}`}
                  style={{ ['--i' as string]: i }}
                  onClick={() => choose(i)}
                >
                  <span className="rs-num">0{i + 1}</span>
                  <span className="rs-text">
                    <span className="rs-label">{m.label}</span>
                    <span className="rs-state">{m.state}</span>
                  </span>
                  <span className="rs-bar" aria-hidden="true"><i /></span>
                </button>
              ))}
            </div>
            <div className="rule-bodies">
            {modes.map((m, i) => (
              <div
                key={m.id}
                role="tabpanel"
                id={`panel-${m.id}`}
                aria-labelledby={`tab-${m.id}`}
                className={`mode-card ${active === i ? 'is-on' : ''}`}
                hidden={active !== i}
              >
                <p className="mode-state">{m.label}: {m.state}</p>
                <p>{m.body}</p>
                {'note' in m && <p className="note-card">“{m.note}”</p>}
              </div>
            ))}
            </div>
          </div>

          <div className="rule-stage" aria-hidden="true">
            <span className="rule-num" key={active}>0{active + 1}</span>
            {modes.map((m, i) => (
              <div
                key={m.id}
                ref={(n) => {
                  cards.current[i] = n;
                }}
                className={`rule-card rule-card-${m.id} ${active === i ? 'is-on' : ''}`}
                style={{ zIndex: i + 1 }}
              >
                {m.id === 'homework' && <HomeworkCard />}
                {m.id === 'projects' && <ProjectsCard note={modes[1].note} />}
                {m.id === 'tests' && <TestsCard />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
