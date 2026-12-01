import { useEffect, useRef, useState, type FormEvent } from 'react';

/*
 * Simulated Nudge → Try → Transfer interaction, in LEARN's five steps:
 * Lead, Explain (nudge) → Attempt, Review (try) → Nail (transfer).
 * Every line below is fixed, local content. Nothing is sent anywhere:
 * no LLM, no backend, no analytics, no storage.
 */

type Stage = 'start' | 'nudge' | 'why' | 'subtract' | 'divide' | 'transfer' | 'done';
type Msg = { id: number; from: 'student' | 'copilot' | 'system'; text: string; tone?: 'ok' | 'retry' };
type Draft = Omit<Msg, 'id'>;

const PHASE: Record<Stage, 0 | 1 | 2 | 3 | 4> = {
  start: 0,
  nudge: 0,
  why: 1,
  subtract: 2,
  divide: 3,
  transfer: 4,
  done: 4,
};
const NUDGE_HINTS = [
  'Look at what is attached to 3x: a “+ 5”.',
  'Adding is undone by subtracting. Do it to both sides so the equation stays balanced.',
];
const STEPS = ['Lead', 'Explain', 'Attempt', 'Review', 'Nail'];
/* LEARN's five steps grouped into the loop's three stages. */
const PHASES = [
  { name: 'Nudge', steps: [0, 1] },
  { name: 'Try', steps: [2, 3] },
  { name: 'Transfer', steps: [4] },
];
const PHASE_OF = [0, 0, 1, 1, 2];

function parseAnswer(raw: string): number | null {
  const cleaned = raw.replace(/\s+/g, '').replace(/^x=/i, '').replace(/^3x=/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let nextId = 1;

export function LoopDemo() {
  const [stage, setStage] = useState<Stage>('start');
  const [log, setLog] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [value, setValue] = useState('');
  const [transferMisses, setTransferMisses] = useState(0);
  const [shake, setShake] = useState(false);

  const stageRef = useRef<Stage>('start');
  const pending = useRef<{ timer: number; replies: Draft[]; next?: Stage } | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstAction = useRef<HTMLButtonElement>(null);
  const userActed = useRef(false);

  const push = (drafts: Draft[]) => setLog((l) => [...l, ...drafts.map((d) => ({ ...d, id: nextId++ }))]);

  const go = (s: Stage) => {
    userActed.current = true;
    stageRef.current = s;
    setValue('');
    setStage(s);
  };

  // Land any reply that is still "typing" right away, so fast users never lose input.
  const flush = () => {
    const p = pending.current;
    if (!p) return;
    window.clearTimeout(p.timer);
    pending.current = null;
    push(p.replies);
    setTyping(false);
    if (p.next) go(p.next);
  };

  // The student's line appears at once; Copilot "types" briefly before answering.
  const respond = (student: Draft | null, replies: Draft[], next?: Stage) => {
    userActed.current = true;
    flush();
    if (student) push([student]);
    const delay = reducedMotion() ? 0 : 700;
    if (!delay) {
      push(replies);
      if (next) go(next);
      return;
    }
    setTyping(true);
    const timer = window.setTimeout(flush, delay);
    pending.current = { timer, replies, next };
  };

  useEffect(() => () => {
    if (pending.current) window.clearTimeout(pending.current.timer);
  }, []);

  // Keep the newest message in view without moving the page itself.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [log, typing]);

  // After each step, put keyboard focus on the next control (only after the user has interacted).
  useEffect(() => {
    if (!userActed.current) return;
    const t = window.setTimeout(() => {
      if (inputRef.current) inputRef.current.focus({ preventScroll: true });
      else firstAction.current?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Controls are inert while Copilot "types"; hand focus back when it's done.
  useEffect(() => {
    if (typing || !userActed.current) return;
    if (inputRef.current) inputRef.current.focus({ preventScroll: true });
    else firstAction.current?.focus({ preventScroll: true });
  }, [typing]);

  const reset = () => {
    if (pending.current) window.clearTimeout(pending.current.timer);
    pending.current = null;
    setTyping(false);
    setLog([]);
    setHintsUsed(0);
    setTransferMisses(0);
    go('start');
  };

  const ask = () =>
    respond(
      { from: 'student', text: 'Can you just give me the answer to 3x + 5 = 20?' },
      [{ from: 'copilot', text: 'I won’t give you the answer, but I’ll get you there. What could you do first to get x by itself?' }],
      'nudge',
    );

  const nudgeChoice = (choice: 'sub' | 'div' | 'add') => {
    if (choice === 'sub') {
      respond(
        { from: 'student', text: 'Subtract 5 from both sides.' },
        [{ from: 'copilot', text: 'Good move. Before you do it, why does that work?', tone: 'ok' }],
        'why',
      );
    } else if (choice === 'div') {
      respond({ from: 'student', text: 'Divide 20 by 3.' }, [
        {
          from: 'copilot',
          text: 'Dividing now would leave the + 5 tangled up with 3x. What is being added to 3x, and how could you undo it?',
          tone: 'retry',
        },
      ]);
    } else {
      respond({ from: 'student', text: 'Add 5 to both sides.' }, [
        { from: 'copilot', text: 'That gives 3x + 10 = 25, which is further from x alone. Which operation undoes “+ 5”?', tone: 'retry' },
      ]);
    }
  };

  const hint = () => {
    const h = Math.min(hintsUsed, NUDGE_HINTS.length - 1);
    setHintsUsed((n) => n + 1);
    respond({ from: 'student', text: 'Can I get a hint?' }, [{ from: 'copilot', text: NUDGE_HINTS[h] }]);
  };

  const whyChoice = (good: boolean) => {
    if (good) {
      respond(
        { from: 'student', text: 'It undoes the + 5, and doing it to both sides keeps the equation balanced.' },
        [{ from: 'copilot', text: 'That’s the reasoning. Now you do the arithmetic.', tone: 'ok' }],
        'subtract',
      );
    } else {
      respond({ from: 'student', text: 'Because 5 is the smaller number.' }, [
        { from: 'copilot', text: 'Size isn’t the reason. Think about what “+ 5” is doing to 3x, and what keeps both sides equal.', tone: 'retry' },
      ]);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    flush();
    userActed.current = true;
    const s = stageRef.current;
    const n = parseAnswer(value);
    const shown = value.trim().replace(/^(3x|x)\s*=\s*/i, '') || '(blank)';
    setValue('');
    if (s === 'subtract') {
      if (n === 15) {
        respond({ from: 'student', text: '3x = 15' }, [{ from: 'copilot', text: '3x = 15. One step left, and you choose it.', tone: 'ok' }], 'divide');
      } else {
        respond({ from: 'student', text: `3x = ${shown}` }, [{ from: 'copilot', text: 'Check the right side: what is 20 − 5?', tone: 'retry' }]);
      }
    } else if (s === 'divide') {
      if (n === 5) {
        respond(
          { from: 'student', text: 'x = 5' },
          [
            { from: 'copilot', text: 'Check: 3 × 5 + 5 = 20 ✓. Now I’m stepping back. Try a new one on your own.', tone: 'ok' },
            { from: 'system', text: 'Copilot is now off.' },
          ],
          'transfer',
        );
      } else {
        const tip = n === 45 ? '3x means 3 times x. What undoes “times 3”?' : 'Plug it in: does 3 × your answer equal 15?';
        respond({ from: 'student', text: `x = ${shown}` }, [{ from: 'copilot', text: tip, tone: 'retry' }]);
      }
    } else if (s === 'transfer') {
      // Copilot is off here, so the check is instant and silent.
      if (n === 4) {
        push([{ from: 'system', text: '4 × 4 + 3 = 19. Solved alone.', tone: 'ok' }]);
        go('done');
      } else {
        setTransferMisses((m) => m + 1);
        if (!reducedMotion()) setShake(true);
      }
    }
  };

  const phase = PHASE[stage];
  const solo = stage === 'transfer' || stage === 'done';

  return (
    <div className={`demo ${solo ? 'is-solo' : ''}`} data-stage={stage}>
      <div className="demo-top">
        <ol className="demo-steps" aria-label="Learning loop: Nudge, Try, Transfer">
          {PHASES.map((ph, k) => (
            <li key={ph.name} className={`demo-phase ${k === PHASE_OF[phase] ? 'is-now' : ''}`}>
              <span className="dp-name">{ph.name}</span>
              <ol className="dp-steps">
                {ph.steps.map((i) => (
                  <li
                    key={STEPS[i]}
                    className={i === phase ? 'is-now' : i < phase ? 'is-past' : ''}
                    aria-current={i === phase ? 'step' : undefined}
                  >
                    <span className="ds-first">{STEPS[i][0]}</span>
                    <span className="ds-rest">{STEPS[i].slice(1)}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
        <button className="demo-reset" onClick={reset} ref={stage === 'done' ? firstAction : undefined}>
          Start over
        </button>
      </div>

      <div className="demo-problem">
        <span className="demo-problem-label" key={`l-${solo}`}>
          {solo ? 'Copilot is off. Solve it alone.' : 'Homework · Algebra 1'}
        </span>
        <span className="demo-eq" key={`e-${solo}`}>
          {solo ? '4x + 3 = 19' : '3x + 5 = 20'}
        </span>
      </div>

      <div className="demo-log" data-lenis-prevent ref={logRef} role="log" aria-live="polite" aria-label="Simulated conversation" tabIndex={0}>
        {log.map((m) => (
          <p key={m.id} className={`msg msg-${m.from} ${m.tone ? `msg-${m.tone}` : ''}`}>
            {m.from === 'copilot' && (
              <span className="msg-who">
                <span className="dot" />
                Copilot
              </span>
            )}
            <span className="msg-text">{m.text}</span>
          </p>
        ))}
        {typing && (
          <p className="msg msg-copilot msg-typing" aria-label="Copilot is typing">
            <span className="typing-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </p>
        )}
      </div>

      <div className={`demo-controls ${typing ? 'is-waiting' : ''}`} key={stage} inert={typing}>
        {stage === 'start' && (
          <div className="start-row">
            <button ref={firstAction} className="pill pill-pink start-btn" onClick={ask}>
              Just give me the answer
            </button>
            <span className="start-cue" aria-hidden="true">
              <span className="start-cue-arrow" /> Click here to start
            </span>
          </div>
        )}

        {stage === 'nudge' && (
          <fieldset className="choices">
            <legend>Your first step</legend>
            <button ref={firstAction} className="choice" onClick={() => nudgeChoice('div')}>
              Divide 20 by 3
            </button>
            <button className="choice" onClick={() => nudgeChoice('sub')}>
              Subtract 5 from both sides
            </button>
            <button className="choice" onClick={() => nudgeChoice('add')}>
              Add 5 to both sides
            </button>
            {hintsUsed < NUDGE_HINTS.length && (
              <button className="choice choice-hint" onClick={hint}>
                Give me a hint
              </button>
            )}
          </fieldset>
        )}

        {stage === 'why' && (
          <fieldset className="choices">
            <legend>Why does it work?</legend>
            <button ref={firstAction} className="choice" onClick={() => whyChoice(false)}>
              Because 5 is the smaller number
            </button>
            <button className="choice" onClick={() => whyChoice(true)}>
              It undoes the + 5 and keeps both sides equal
            </button>
          </fieldset>
        )}

        {(stage === 'subtract' || stage === 'divide' || stage === 'transfer') && (
          <form className="answer" onSubmit={submit}>
            <label htmlFor="demo-input">
              {stage === 'subtract' && 'Subtract 5 from both sides. What is left?'}
              {stage === 'divide' && 'Now finish it. What is x?'}
              {stage === 'transfer' && 'What is x?'}
            </label>
            <div className="answer-row">
              <span className="answer-prefix" aria-hidden="true">
                {stage === 'subtract' ? '3x =' : 'x ='}
              </span>
              <input
                id="demo-input"
                ref={inputRef}
                className={shake ? 'shake' : ''}
                onAnimationEnd={() => setShake(false)}
                inputMode="decimal"
                autoComplete="off"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-describedby={stage === 'transfer' && transferMisses > 0 ? 'transfer-fb' : undefined}
              />
              <button type="submit" className="pill pill-dark">
                Check
              </button>
            </div>
            {stage === 'transfer' && transferMisses > 0 && (
              <p id="transfer-fb" className="feedback" role="status" key={transferMisses}>
                Not yet. Check it yourself: does 4 × your answer + 3 equal 19? A miss here means more practice. It
                isn’t a grade.
              </p>
            )}
          </form>
        )}

        {stage === 'done' && (
          <p className="feedback feedback-ok" role="status">
            <strong>Solved without help.</strong> That’s what Campus Copilot would measure: whether you can do the next
            problem, not how many messages you sent.
          </p>
        )}
      </div>
    </div>
  );
}
