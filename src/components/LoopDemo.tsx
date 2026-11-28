import { useEffect, useRef, useState, type FormEvent } from 'react';

/*
 * Simulated Nudge → Try → Transfer interaction.
 * Every line below is fixed, local content. Nothing is sent anywhere:
 * no LLM, no backend, no analytics, no storage.
 */

type Stage = 'start' | 'nudge' | 'why' | 'subtract' | 'divide' | 'transfer' | 'done';
type Msg = { from: 'student' | 'copilot' | 'system'; text: string; tone?: 'ok' | 'retry' };

const PHASE: Record<Stage, 0 | 1 | 2> = {
  start: 0,
  nudge: 0,
  why: 0,
  subtract: 1,
  divide: 1,
  transfer: 2,
  done: 2,
};
const PRESENCE: Record<Stage, number> = {
  start: 1,
  nudge: 1,
  why: 1,
  subtract: 0.55,
  divide: 0.55,
  transfer: 0,
  done: 0,
};

const NUDGE_HINTS = [
  'Look at what is attached to 3x: a “+ 5”.',
  'Adding is undone by subtracting. Do it to both sides so the equation stays balanced.',
];

function parseAnswer(raw: string): number | null {
  const cleaned = raw.replace(/\s+/g, '').replace(/^x=/i, '').replace(/^3x=/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

const START_MSGS: Msg[] = [
  { from: 'system', text: 'Homework Coach mode · Algebra 1 · teacher-approved course materials' },
];

export function LoopDemo() {
  const [stage, setStage] = useState<Stage>('start');
  const [log, setLog] = useState<Msg[]>(START_MSGS);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [value, setValue] = useState('');
  const [transferMisses, setTransferMisses] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstAction = useRef<HTMLButtonElement>(null);
  const userActed = useRef(false);

  const say = (...m: Msg[]) => setLog((l) => [...l, ...m]);

  // Keep the newest message visible without moving the page itself.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  // After each step, put keyboard focus on the next control (only after the user has interacted).
  useEffect(() => {
    if (!userActed.current) return;
    const t = window.setTimeout(() => {
      if (inputRef.current) inputRef.current.focus({ preventScroll: true });
      else firstAction.current?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(t);
  }, [stage]);

  const go = (s: Stage) => {
    userActed.current = true;
    setValue('');
    setStage(s);
  };

  const reset = () => {
    setLog(START_MSGS);
    setHintsUsed(0);
    setTransferMisses(0);
    go('start');
  };

  const ask = () => {
    say(
      { from: 'student', text: 'Can you just give me the answer to 3x + 5 = 20?' },
      {
        from: 'copilot',
        text: 'I won’t hand you the answer — but I’ll help you get there. What could you do first to get x by itself?',
      },
    );
    go('nudge');
  };

  const nudgeChoice = (choice: 'sub' | 'div' | 'add') => {
    userActed.current = true;
    if (choice === 'sub') {
      say(
        { from: 'student', text: 'Subtract 5 from both sides.' },
        { from: 'copilot', text: 'Good move. Before you do it — why does that work?', tone: 'ok' },
      );
      go('why');
    } else if (choice === 'div') {
      say(
        { from: 'student', text: 'Divide 20 by 3.' },
        {
          from: 'copilot',
          text: 'Dividing now would leave the + 5 tangled up with 3x. What is being added to 3x — and how could you undo it?',
          tone: 'retry',
        },
      );
    } else {
      say(
        { from: 'student', text: 'Add 5 to both sides.' },
        {
          from: 'copilot',
          text: 'That gives 3x + 10 = 25 — further from x alone. Which operation undoes “+ 5”?',
          tone: 'retry',
        },
      );
    }
  };

  const hint = () => {
    userActed.current = true;
    say({ from: 'student', text: 'Can I get a hint?' }, { from: 'copilot', text: NUDGE_HINTS[hintsUsed] });
    setHintsUsed((h) => h + 1);
  };

  const whyChoice = (good: boolean) => {
    userActed.current = true;
    if (good) {
      say(
        { from: 'student', text: 'It undoes the + 5, and doing it to both sides keeps the equation balanced.' },
        {
          from: 'copilot',
          text: 'Exactly — that’s the reasoning. Now you do the arithmetic. I’ll stay quieter.',
          tone: 'ok',
        },
      );
      go('subtract');
    } else {
      say(
        { from: 'student', text: 'Because 5 is the smaller number.' },
        {
          from: 'copilot',
          text: 'Size isn’t the reason. Think about what “+ 5” is doing to 3x, and what keeps both sides equal.',
          tone: 'retry',
        },
      );
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    userActed.current = true;
    const n = parseAnswer(value);
    const shown = value.trim() || '(blank)';
    if (stage === 'subtract') {
      if (n === 15) {
        say(
          { from: 'student', text: `3x = ${shown.replace(/^3x\s*=\s*/i, '')}` },
          { from: 'copilot', text: '3x = 15. One step left — you choose it.', tone: 'ok' },
        );
        go('divide');
      } else {
        say(
          { from: 'student', text: `3x = ${shown}` },
          { from: 'copilot', text: 'Check the right side: what is 20 − 5?', tone: 'retry' },
        );
        setValue('');
      }
    } else if (stage === 'divide') {
      if (n === 5) {
        say(
          { from: 'student', text: 'x = 5' },
          {
            from: 'copilot',
            text: 'Check: 3 × 5 + 5 = 20 ✓. Now I’m stepping back. Try a new one on your own.',
            tone: 'ok',
          },
          { from: 'system', text: 'Copilot is off for the transfer problem. No hints.' },
        );
        go('transfer');
      } else {
        const tip =
          n === 45
            ? '3x means 3 times x. Multiplying undoes nothing here — what undoes “times 3”?'
            : 'Plug it in: does 3 × (your answer) equal 15?';
        say({ from: 'student', text: `x = ${shown}` }, { from: 'copilot', text: tip, tone: 'retry' });
        setValue('');
      }
    } else if (stage === 'transfer') {
      if (n === 4) {
        say({ from: 'system', text: 'Solved independently: 4 × 4 + 3 = 19 ✓', tone: 'ok' });
        go('done');
      } else {
        setTransferMisses((m) => m + 1);
        setValue('');
      }
    }
  };

  const phase = PHASE[stage];
  const presence = PRESENCE[stage];
  const solo = stage === 'transfer' || stage === 'done';

  return (
    <div className={`demo ${solo ? 'is-solo' : ''}`} data-stage={stage}>
      <div className="demo-rail" aria-hidden="true">
        <ol className="demo-phases">
          {['Nudge', 'Try', 'Transfer'].map((p, i) => (
            <li key={p} className={i === phase ? 'is-now' : i < phase ? 'is-past' : ''}>
              <span className="demo-phase-n">0{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
        <div className="presence">
          <span className="presence-label">Copilot presence</span>
          <span className="presence-track">
            <span className="presence-fill" style={{ transform: `scaleX(${presence})` }} />
          </span>
          <span className="presence-value">{presence === 0 ? 'Off' : presence === 1 ? 'Guiding' : 'Fading'}</span>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {`Step: ${['Nudge', 'Try', 'Transfer'][phase]}. Copilot ${presence === 0 ? 'is off' : presence === 1 ? 'is guiding' : 'is fading out'}.`}
      </p>

      <div className="demo-body">
        <div className="demo-problem">
          <span className="demo-problem-label">{solo ? 'Transfer problem' : 'Homework problem'}</span>
          <span className="demo-eq">{solo ? '4x + 3 = 19' : '3x + 5 = 20'}</span>
        </div>

        <div
          className="demo-log"
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Simulated conversation"
          tabIndex={0}
        >
          {log.map((m, i) => (
            <p key={i} className={`msg msg-${m.from} ${m.tone ? `msg-${m.tone}` : ''}`}>
              <span className="msg-who">{m.from === 'student' ? 'You' : m.from === 'copilot' ? 'Copilot' : 'System'}</span>
              <span className="msg-text">{m.text}</span>
            </p>
          ))}
        </div>

        <div className="demo-controls">
          {stage === 'start' && (
            <button ref={firstAction} className="btn btn-primary" onClick={ask}>
              Just give me the answer
            </button>
          )}

          {stage === 'nudge' && (
            <fieldset className="choices">
              <legend>Choose your first step</legend>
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
                  I’m stuck — give me a hint ({NUDGE_HINTS.length - hintsUsed} left)
                </button>
              )}
            </fieldset>
          )}

          {stage === 'why' && (
            <fieldset className="choices">
              <legend>Explain your reasoning</legend>
              <button ref={firstAction} className="choice" onClick={() => whyChoice(false)}>
                Because 5 is the smaller number
              </button>
              <button className="choice" onClick={() => whyChoice(true)}>
                It undoes the + 5 and keeps both sides balanced
              </button>
            </fieldset>
          )}

          {(stage === 'subtract' || stage === 'divide' || stage === 'transfer') && (
            <form className="answer" onSubmit={submit}>
              <label htmlFor="demo-input">
                {stage === 'subtract' && 'Subtract 5 from both sides. What is left?'}
                {stage === 'divide' && 'Now finish it. What is x?'}
                {stage === 'transfer' && 'Solve 4x + 3 = 19 on your own. What is x?'}
              </label>
              <div className="answer-row">
                <span className="answer-prefix" aria-hidden="true">
                  {stage === 'subtract' ? '3x =' : 'x ='}
                </span>
                <input
                  id="demo-input"
                  ref={inputRef}
                  inputMode="decimal"
                  autoComplete="off"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  aria-describedby={stage === 'transfer' && transferMisses > 0 ? 'transfer-fb' : undefined}
                />
                <button type="submit" className="btn btn-primary">
                  Check
                </button>
              </div>
              {stage === 'transfer' && transferMisses > 0 && (
                <p id="transfer-fb" className="feedback feedback-retry" role="status">
                  Not yet. Check it yourself: does 4 × (your answer) + 3 equal 19? A miss here is a signal to
                  practice — not a grade.
                </p>
              )}
            </form>
          )}

          {stage === 'done' && (
            <div className="feedback feedback-ok" role="status">
              <strong>You solved the next problem without help.</strong> That is the success measure — not how
              many messages you sent. You asked for an answer, got a question, explained a step, finished the
              first problem, and solved a new one alone.
            </div>
          )}

          <button className="btn btn-ghost demo-reset" onClick={reset} ref={stage === 'done' ? firstAction : undefined}>
            ↺ Reset the loop
          </button>
        </div>
      </div>
    </div>
  );
}
