import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Cite } from './components/Cite';
import { LoopDemo } from './components/LoopDemo';
import { sources } from './sources';
import { initMotion } from './motion';

/* Printing should show every answer and every rule, not just the open ones. */
function usePrintExpand() {
  useEffect(() => {
    const open = () => document.querySelectorAll('details').forEach((d) => d.setAttribute('open', ''));
    window.addEventListener('beforeprint', open);
    return () => window.removeEventListener('beforeprint', open);
  }, []);
}

function Mark() {
  return (
    // Disc with the C and dot cut out, so the page shows through (dark on the
    // hero, light once the nav turns solid).
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
      <mask id="mark-cut">
        <rect width="24" height="24" fill="#fff" />
        <path
          d="M14.59 8.74A4.61 4.61 0 1 0 14.59 15.26"
          fill="none"
          stroke="#000"
          strokeWidth="1.92"
          strokeLinecap="round"
        />
        <circle cx="16.7" cy="12" r="1.05" fill="#000" />
      </mask>
      <circle cx="12" cy="12" r="12" mask="url(#mark-cut)" />
    </svg>
  );
}

const modes = [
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

const questions: { q: string; a: ReactNode }[] = [
  {
    q: 'What stops students from just copying?',
    a: (
      <>
        Homework mode won’t produce a finished answer, and every session ends with a problem solved without
        help. Some students will still look for ways around it, so the pilot counts misuse incidents instead of
        assuming there won’t be any.
      </>
    ),
  },
  {
    q: 'Can it be used during a test?',
    a: <>Only if the teacher turns it on for that test, or an approved accommodation requires it. It is off by default.</>,
  },
  {
    q: 'How would you catch cheating?',
    a: (
      <>
        Not with an AI detector. They aren’t reliable enough to accuse anyone: in a 2023 study, seven detectors
        flagged an average of 61.3% of 91 essays by non-native English writers as AI-written.
        <Cite n={4} /> If a teacher is worried about a student’s work, that becomes a conversation under the
        school’s existing policy.
      </>
    ),
  },
  {
    q: 'What happens to student data?',
    a: (
      <>
        Before any pilot, district IT and privacy staff review the vendor, the contract and the settings. We would
        ask for as few identifiers as possible, no training on student data, a fixed deletion schedule, limited
        staff access, and class-level trends by default. We are not claiming FERPA compliance, because that depends
        on the contract and setup. Federal guidance notes these arrangements can require the school to keep direct
        control of education records and to limit how a vendor uses and shares them.
        <Cite n={5} />
      </>
    ),
  },
  {
    q: 'Could its suggestions be biased?',
    a: (
      <>
        Yes, and the pilot should test for it. Two cases we would check: a multilingual student’s writing style
        being read as weak subject knowledge, and old grades steering a student toward easier work after they’ve
        improved. These are scenarios to test, not behavior we have observed. Teachers can see and override any
        suggestion, students can appeal, and results are compared across student groups.
      </>
    ),
  },
  {
    q: 'Do students have to say they used it?',
    a: (
      <>
        On projects, yes. A short note on what Copilot helped with and what the student did. It shows the teacher
        the student’s own thinking, so the work can be graded fairly.
      </>
    ),
  },
  {
    q: 'What about students who don’t want to use it?',
    a: (
      <>
        They get equivalent help another way, such as office hours or peer tutoring. The tool itself also needs
        accessible design and multilingual options before it reaches any class.
      </>
    ),
  },
  {
    q: 'So should the school adopt it?',
    a: (
      <>
        Not school-wide, not yet. We recommend a one-semester pilot in four classes, with the measures below
        agreed before it starts.
      </>
    ),
  },
];

const measures = [
  ['Students solve new problems without AI', 'Compared with a baseline the school sets'],
  ['No group of students falls behind', 'Outcomes compared across student groups'],
  ['It works for every student', 'Accessibility and multilingual checks'],
  ['Teacher workload stays manageable', 'Reported by the pilot teachers'],
  ['Errors and privacy incidents stay rare', 'Every incident logged and reviewed'],
];

const quoteSource = [
  { text: 'In one study of nearly 1,000 high school math students, those who practiced with an unrestricted chatbot scored', mark: false },
  { text: '17% lower', mark: true },
  { text: 'on a later test taken without it.', mark: false },
];
let quoteCount = 0;
const quoteParts = quoteSource.map((p) => {
  const part = { ...p, offset: quoteCount };
  quoteCount += p.text.split(' ').length;
  return part;
});
const QUOTE_WORDS = quoteCount;

/* Each word fades from muted to ink as the quote scrolls through view. */
function words(text: string, offset: number) {
  return text.split(' ').map((w, i) => (
    <span className="w" key={i} style={{ ['--i' as string]: offset + i }}>
      {w}{' '}
    </span>
  ));
}

export default function App() {
  const [mode, setMode] = useState<(typeof modes)[number]['id']>('homework');
  const pickerRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const btn = pickerRef.current?.querySelector<HTMLButtonElement>('button.is-on');
      if (btn) setPill({ y: btn.offsetTop, w: btn.offsetWidth, h: btn.offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [mode]);
  useEffect(() => initMotion(), []);
  usePrintExpand();

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <a className="brand" href="#top">
          <Mark />
          Campus Copilot
        </a>
        <nav aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#questions">Questions</a>
          <a href="#pilot">Pilot</a>
          <a className="pill pill-light" href="#demo">
            Try it
          </a>
        </nav>
      </header>

      <main id="main">
        <div className="stage">
        <div className="stage-pin">
        <section className="hero grain" id="top" aria-labelledby="hero-title">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-inner">
            <h1 id="hero-title" aria-label="The tutor that knows when to step back">
              {'The tutor that knows when to step back'.split(' ').map((w, i) => (
                <span key={i}>
                  <span className="word" aria-hidden="true" style={{ ['--i' as string]: i }}>
                    {w}
                  </span>{' '}
                </span>
              ))}
            </h1>
            <p className="hero-sub">
              A proposed study assistant for high school. It answers with hints, then hands the next problem back to
              the student.
            </p>
          </div>
          <div className="hero-bottom">
          <div className="scroll-cue hero-late" aria-hidden="true">
            <span className="scroll-cue-label">
              Scroll down
              <i />
            </span>
          </div>
          <a className="play hero-late" href="#demo">
            <span>Try the learning loop · 1 min</span>
            <span className="play-btn" aria-hidden="true">
              <svg viewBox="0 0 16 16"><path d="M5 3.5v9l7-4.5z" /></svg>
            </span>
          </a>
          <p className="hero-foot hero-late">
            A student proposal for Ready. Set. Lead. 2026. Not a real school service. <a href="#pilot">See the pilot plan</a>
          </p>
          </div>
        </section>

        <section className="band" aria-label="What Campus Copilot looks like in use" style={{ ['--n' as string]: 13 }}>
          <div className="band-bg grain" aria-hidden="true" />
          {/* --i sets the drop-in order (scattered, not left to right); --depth sets parallax */}
          <div className="float f1" aria-hidden="true" style={{ ['--depth' as string]: 60, ['--i' as string]: 0 }}>
            <p className="card-head"><span className="dot" />Copilot</p>
            <p>What could you do first to get x by itself?</p>
            <span className="tag">hint</span>
          </div>
          <div className="float bubble f5" aria-hidden="true" style={{ ['--depth' as string]: 25, ['--i' as string]: 1 }}>
            Can you just give me the answer to 3x + 5 = 20?
          </div>
          <div className="float f2" aria-hidden="true" style={{ ['--depth' as string]: 90, ['--i' as string]: 3 }}>
            <p className="card-head"><span className="dot" />Teacher settings</p>
            <dl className="mini">
              <dt>Homework</dt><dd>Hints only</dd>
              <dt>Projects</dt><dd>Teacher sets</dd>
              <dt>Tests</dt><dd>Off</dd>
            </dl>
          </div>
          <div className="float f3" aria-hidden="true" style={{ ['--depth' as string]: 45, ['--i' as string]: 9 }}>
            <p className="card-head"><span className="dot dot-off" />Copilot off</p>
            <p className="eq-sm">4x + 3 = 19</p>
            <p className="solved">x = 4 · solved without help</p>
          </div>
          <div className="float chip f4" aria-hidden="true" style={{ ['--depth' as string]: 70, ['--i' as string]: 11 }}>
            <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
            AI-use note added to project
          </div>

          <div className="float f6 extra" aria-hidden="true" style={{ ['--depth' as string]: 35, ['--i' as string]: 2 }}>
            <p className="card-head"><span className="dot" />Hint 2 of 3</p>
            <p>Adding is undone by subtracting. Do it to both sides.</p>
            <span className="steps-dots"><i className="on" /><i className="on" /><i /></span>
          </div>
          <div className="float f7 extra" aria-hidden="true" style={{ ['--depth' as string]: 80, ['--i' as string]: 4 }}>
            <p className="card-head"><span className="dot" />Drawing on</p>
            <p className="src-line"><span className="doc" />Algebra 1 · Lesson 3.2 notes</p>
            <p className="src-line"><span className="doc" />Teacher’s worked examples</p>
          </div>
          <div className="float f8" aria-hidden="true" style={{ ['--depth' as string]: 50, ['--i' as string]: 5 }}>
            <p className="card-head"><span className="dot" />Your turn</p>
            <p>Why does subtracting 5 work?</p>
            <span className="opts"><span>Keeps both sides equal</span><span className="ghost">5 is smaller</span></span>
          </div>
          <div className="float bubble bubble-light f9" aria-hidden="true" style={{ ['--depth' as string]: 20, ['--i' as string]: 6 }}>
            <span className="typing-dots"><i /><i /><i /></span>
          </div>
          <div className="float chip f10" aria-hidden="true" style={{ ['--depth' as string]: 65, ['--i' as string]: 7 }}>
            <svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" /></svg>
            Unit 4 test · Copilot locked
          </div>
          <div className="float f11 extra" aria-hidden="true" style={{ ['--depth' as string]: 40, ['--i' as string]: 8 }}>
            <p className="card-head"><span className="dot" />Class trends · aggregate only</p>
            <span className="bars"><i style={{ height: '40%' }} /><i style={{ height: '62%' }} /><i style={{ height: '48%' }} /><i style={{ height: '78%' }} /><i style={{ height: '70%' }} /></span>
            <p className="solved">No individual tracking by default</p>
          </div>
          <div className="float chip f12 extra" aria-hidden="true" style={{ ['--depth' as string]: 85, ['--i' as string]: 10 }}>
            <svg viewBox="0 0 16 16"><path d="M8 2.5l4.5 1.8v3.4c0 2.8-2 4.9-4.5 5.8-2.5-.9-4.5-3-4.5-5.8V4.3z" /></svg>
            No training on student data
          </div>
          <div className="float chip chip-dark f13 extra" aria-hidden="true" style={{ ['--depth' as string]: 55, ['--i' as string]: 12 }}>
            Give me harder practice
            <svg viewBox="0 0 16 16"><path d="M6 3.5l4.5 4.5L6 12.5" /></svg>
          </div>
        </section>
        </div>
        </div>

        <section className="intro" data-reveal aria-labelledby="intro-title">
          <h2 id="intro-title" className="eyebrow">Why we’re proposing it</h2>
          <p>
            More than half of U.S. teens say they have used a chatbot for schoolwork.
            <Cite n={1} /> Campus Copilot is our idea of what a school-run version could look like: one judged by
            whether students can solve the next problem on their own.
          </p>
        </section>

        <div id="how">
          <section className="row" data-reveal aria-labelledby="r1">
            <div className="row-text">
              <h2 id="r1">Hints first</h2>
              <p>Ask for the answer and Copilot asks you a question back. It explains only as much as you need.</p>
            </div>
            <div className="panel">
              <div className="card">
                <p className="card-head"><span className="dot" />Copilot</p>
                <p>I won’t give you the answer, but I’ll get you there. What could you do first to get x by itself?</p>
              </div>
              <div className="reply">Subtract 5 from both sides</div>
            </div>
          </section>

          <section className="row row-flip" data-reveal aria-labelledby="r2">
            <div className="row-text">
              <h2 id="r2">Then it steps away</h2>
              <p>Every session ends with a similar problem. Copilot switches off and you solve it alone.</p>
            </div>
            <div className="panel">
              <div className="card">
                <p className="card-head"><span className="dot dot-off" />Copilot is off for this one</p>
                <p className="eq">4x + 3 = 19</p>
                <p className="typing">
                  <span className="typed">x = 4</span>
                  <span className="caret" aria-hidden="true" />
                </p>
              </div>
            </div>
          </section>

          <section className="row" data-reveal aria-labelledby="r3">
            <div className="row-text">
              <h2 id="r3">Teachers set the rules</h2>
              <p>Hints only for homework. The teacher’s rules for projects. Off for tests.</p>
            </div>
            <div className="panel">
              <div className="card">
                <p className="card-head"><span className="dot" />Algebra 1 · Period 3</p>
                <ul className="toggles">
                  <li>Homework <span className="toggle on" aria-label="on" /></li>
                  <li>Projects <span className="toggle half" aria-label="teacher set" /></li>
                  <li>Unit 4 test <span className="toggle" aria-label="off" /></li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <figure className="quote" data-reveal data-scroll>
          <blockquote style={{ ['--n' as string]: QUOTE_WORDS }}>
            {quoteParts.map((part, pi) =>
              part.mark ? (
                <mark key={pi}>{words(part.text, part.offset)}</mark>
              ) : (
                <span key={pi}>{words(part.text, part.offset)}</span>
              ),
            )}
          </blockquote>
          <figcaption>
            Bastani et al., PNAS, 2025.
            <Cite n={2} /> Students in Turkey. A version with teacher-designed guardrails showed no significant drop.
            One study can’t prove our design works, which is why we propose a pilot.
          </figcaption>
        </figure>

        <section className="demo-section" id="demo" data-reveal aria-labelledby="demo-title">
          <div className="center-head">
            <h2 id="demo-title">Try it</h2>
            <p>One homework problem, scripted. Nothing you type leaves this page.</p>
          </div>
          <div className="panel panel-wide">
            <LoopDemo />
          </div>
          <ol className="paper-walkthrough" aria-label="Printed walkthrough of the demo">
            <li>The student asks for the answer to 3x + 5 = 20.</li>
            <li>Copilot asks what they could do first to get x by itself.</li>
            <li>The student picks “subtract 5 from both sides” and explains why it works.</li>
            <li>The student finds 3x = 15, then x = 5, while Copilot only checks.</li>
            <li>Copilot switches off. The student solves 4x + 3 = 19 alone: x = 4.</li>
          </ol>
        </section>

        <section className="row" data-reveal aria-labelledby="iter-title">
          <div className="row-text">
            <h2 id="iter-title">How the idea changed</h2>
            <p>
              We started with a chatbot that answers anything. Checked against what a school needs, it fell short in
              three places, so we redesigned it.
            </p>
            <p className="fine">This is design reasoning. We haven’t tested it with students.</p>
          </div>
          <div className="panel">
            <div className="versus">
              <div className="card">
                <p className="card-head"><span className="dot dot-off" />First idea</p>
                <p className="vs-title">Answers any question</p>
                <ul className="vs-list no">
                  <li>Gives finished answers</li>
                  <li>Same rules for homework and tests</li>
                  <li>Can only count how much it’s used</li>
                </ul>
              </div>
              <div className="card card-hl">
                <p className="card-head"><span className="dot" />Redesign</p>
                <p className="vs-title">Hints, then steps away</p>
                <ul className="vs-list yes">
                  <li>Hints, never answers to hand in</li>
                  <li>Teacher sets the mode per assignment</li>
                  <li>Ends with a problem solved alone</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="rules" data-reveal aria-labelledby="rules-title">
          <div className="center-head">
            <h2 id="rules-title">Homework, projects and tests</h2>
          </div>
          <div className="picker" role="tablist" aria-label="Assignment type" ref={pickerRef}>
            {pill && (
              <span
                className="picker-pill"
                aria-hidden="true"
                style={{ transform: `translate(-50%, ${pill.y}px)`, width: pill.w, height: pill.h }}
              />
            )}
            {modes.map((m) => (
              <button
                key={m.id}
                role="tab"
                id={`tab-${m.id}`}
                aria-selected={mode === m.id}
                aria-controls={`panel-${m.id}`}
                className={mode === m.id ? 'is-on' : ''}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          {modes.map((m) => (
            <div
              key={m.id}
              role="tabpanel"
              id={`panel-${m.id}`}
              aria-labelledby={`tab-${m.id}`}
              className={`mode-card ${mode === m.id ? 'is-on' : ''}`}
              hidden={mode !== m.id}
            >
              <p className="mode-state">{m.label}: {m.state}</p>
              <p>{m.body}</p>
              {'note' in m && <p className="note-card">“{m.note}”</p>}
            </div>
          ))}
          <p className="never">
            Copilot never grades, places, disciplines or accuses a student. People make those calls.
          </p>
        </section>

        <section className="faq" id="questions" data-reveal aria-labelledby="faq-title">
          <h2 id="faq-title">Questions we expect</h2>
          <div className="faq-list" data-stagger>
            {questions.map((item, i) => (
              <details key={item.q} open={i === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="pilot" id="pilot" data-reveal aria-labelledby="pilot-title">
          <h2 id="pilot-title" className="eyebrow">Our recommendation</h2>
          <p className="pilot-line">
            Pilot it in <mark>four classes for one semester.</mark> Expand only if every measure passes.
          </p>
          <ul className="measures" data-stagger>
            {measures.map(([m, how]) => (
              <li key={m}>
                <span>{m}</span>
                <span>{how}</span>
              </li>
            ))}
          </ul>
          <p className="fine center">
            The school sets the pass marks before the pilot starts. We have no pilot results yet. Number of chats and
            time spent in the app don’t count as success.
          </p>
          <div className="outcomes" data-stagger>
            <p><b>All pass</b> Consider expanding</p>
            <p><b>Any fail</b> Fix it, pilot again, or stop</p>
          </div>
        </section>

        <section className="sources" id="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">Sources</h2>
          <p className="fine">
            Good evidence on AI tutors in K–12 schools is still developing.
            <Cite n={6} /> Each study covers a specific group of students.
          </p>
          <ol>
            {sources.map((s) => (
              <li key={s.id} id={`src-${s.id}`}>
                <span className="src-n">{s.id}</span>
                <div>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.short}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <p>{s.finding}</p>
                  <p className="fine">{s.population} {s.limits}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="footer grain">
        <div className="footer-inner" data-reveal data-stagger>
          <p className="footer-title">Jericho</p>
          <p className="footer-title">Austin Xu and Aidan Shu</p>
          <p>Ready. Set. Lead. 2026 · Technology Division</p>
          <button className="pill pill-gold" onClick={() => window.print()}>
            Print a paper version
          </button>
        </div>
        <div className="footer-base">
          <p>A student proposal. The demo is simulated, and Campus Copilot is not a real school service.</p>
          <p>No tracking or cookies.</p>
        </div>
      </footer>
    </>
  );
}
