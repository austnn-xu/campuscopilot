import { Cite } from './components/Cite';
import { HeroVisual } from './components/HeroVisual';
import { LoopDemo } from './components/LoopDemo';
import { sources } from './sources';

function Meets() {
  return (
    <span className="mark mark-yes">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg>
      <span className="sr-only">Meets: </span>
    </span>
  );
}
function Fails() {
  return (
    <span className="mark mark-no">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M3.5 12.5 12.5 3.5" /></svg>
      <span className="sr-only">Does not meet: </span>
    </span>
  );
}
function Unclear() {
  return (
    <span className="mark mark-maybe">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg>
      <span className="sr-only">Unclear: </span>
    </span>
  );
}

const requirements = [
  {
    req: 'Help is available when a teacher isn’t',
    a: [<Meets key="m" />, 'Always on'],
    b: [<Meets key="m" />, 'Always on, within teacher-set modes'],
    caused: false,
  },
  {
    req: 'Doesn’t hand over submission-ready answers',
    a: [<Fails key="f" />, 'Answering is the product'],
    b: [<Meets key="m" />, 'Hint-first; help fades step by step'],
    caused: true,
  },
  {
    req: 'Teachers control use per assignment',
    a: [<Fails key="f" />, 'One mode for homework, projects and exams'],
    b: [<Meets key="m" />, 'Homework, Project and Exam modes'],
    caused: true,
  },
  {
    req: 'Shows the student can work independently',
    a: [<Fails key="f" />, 'Can only count usage'],
    b: [<Meets key="m" />, 'Ends in an unaided transfer problem'],
    caused: true,
  },
  {
    req: 'Grounded in the actual course',
    a: [<Unclear key="u" />, 'General model, unknown sources'],
    b: [<Meets key="m" />, 'Teacher-approved course materials'],
    caused: true,
  },
];

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="thread-rail" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Campus Copilot, back to top">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="brand-mark">
            <path d="M4 19 C 9 17, 12 12, 14 8" />
            <path d="M16 6.5 l3-2" className="brand-fade" />
          </svg>
          Campus Copilot
        </a>
        <span className="concept-tag">Student concept<span className="tag-long"> · Simulated prototype</span></span>
        <nav aria-label="Sections">
          <ul>
            <li><a href="#loop">Loop</a></li>
            <li><a href="#rules">Rules</a></li>
            <li><a href="#safety">Safety</a></li>
            <li><a href="#pilot">Pilot</a></li>
            <li><a href="#sources">Sources</a></li>
          </ul>
        </nav>
      </header>

      <main id="main">
        {/* 1 — HERO */}
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Ready. Set. Lead. 2026 · Technology Division</p>
            <h1 id="hero-title">
              The tutor that knows when to <em>step back.</em>
            </h1>
            <p className="lede">
              Campus Copilot is a proposed, school-controlled learning assistant that gives hints instead of
              answers — then steps away so students prove they can solve the next problem on their own.
            </p>
            <div className="loop-word" aria-label="The learning loop: Nudge, then Try, then Transfer">
              <span className="lw lw-1">Nudge</span>
              <span className="lw-arrow" aria-hidden="true">→</span>
              <span className="lw lw-2">Try</span>
              <span className="lw-arrow" aria-hidden="true">→</span>
              <span className="lw lw-3">Transfer</span>
            </div>
            <div className="cta-row">
              <a className="btn btn-primary" href="#loop">
                Try the learning loop
              </a>
              <a className="btn btn-ghost" href="#pilot">
                See the pilot plan
              </a>
            </div>
            <p className="recommend">
              <span className="recommend-k">Our recommendation</span>
              Don’t launch school-wide. Pilot in <strong>four classes for one semester</strong>, and expand only
              if pre-set learning, privacy, fairness, accessibility and teacher-workload measures are met.
            </p>
          </div>
          <div className="hero-art">
            <HeroVisual />
          </div>
          <p className="hero-disclaimer">
            A student proposal and simulated prototype — not a live school service, not a real AI tutor, and not
            endorsed by any school, SJNY, vendor or cited organization.
          </p>
        </section>

        {/* 2 — WHY */}
        <section className="section why" id="why" aria-labelledby="why-title">
          <p className="kicker"><span>01</span> Why this concept</p>
          <h2 id="why-title">Access to help is useful. An answer isn’t proof of learning.</h2>
          <div className="why-grid">
            <figure className="stat">
              <p className="stat-n">54%</p>
              <figcaption>
                of U.S. teens ages 13–17 reported ever using chatbots for schoolwork.
                <Cite n={1} />
              </figcaption>
            </figure>
            <div className="why-text">
              <p>
                Students already reach for AI. The question for a school isn’t <em>whether</em> help exists — it’s
                whether the help leaves students able to do the work themselves.
              </p>
              <p>
                In a field experiment with nearly 1,000 high-school math students in Turkey, students who
                practiced with unrestricted GPT scored 17% lower than the control group on a later exam taken
                without AI. A teacher-guided tutor version was not significantly different from control.
                <Cite n={2} />
              </p>
              <p className="why-punch">
                So Campus Copilot is designed around one measure:{' '}
                <strong>can the student do the next problem without it?</strong> Not how often they chat.
              </p>
              <p className="note">
                One study, one country, one subject — it motivates guided help and independent testing; it does
                not prove this concept will work.
              </p>
            </div>
          </div>
        </section>

        {/* 3 — DESIGN ITERATION */}
        <section className="section iterate" id="design" aria-labelledby="design-title">
          <p className="kicker"><span>02</span> Design iteration</p>
          <h2 id="design-title">We redesigned before we recommended.</h2>
          <ol className="story">
            <li><span>Need</span>Students need help when teachers aren’t available.</li>
            <li><span>First concept</span>A general chatbot that answers any question.</li>
            <li><span>Design review</span>It gives access — but also gives away answers, ignores assignment rules, and can’t show learning.</li>
            <li><span>Redesign</span>A course-grounded, hint-first tutor that fades help and ends in an independent check.</li>
            <li><span>Decision</span>Pilot in four classes. Measure. Then decide.</li>
          </ol>

          <div className="matrix" role="table" aria-label="Design requirements compared across two concepts">
            <div className="matrix-head" role="row">
              <span role="columnheader">Design requirement</span>
              <span role="columnheader">
                <small>Concept A</small>General answer chatbot
              </span>
              <span role="columnheader">
                <small>Concept B</small>Nudge → Try → Transfer
              </span>
            </div>
            {requirements.map((r) => (
              <div className={`matrix-row ${r.caused ? 'is-cause' : ''}`} role="row" key={r.req}>
                <span role="rowheader" className="matrix-req">
                  {r.req}
                  {r.caused && <em className="cause-tag">Triggered redesign</em>}
                </span>
                <span role="cell" className="matrix-a">{r.a}</span>
                <span role="cell" className="matrix-b">{r.b}</span>
              </div>
            ))}
          </div>
          <p className="note">
            We evaluated both concepts against our design requirements. This is design reasoning — no prototype
            has been tested with students.
          </p>
        </section>

        {/* 4 — INTERACTIVE PROTOTYPE */}
        <section className="section loop" id="loop" aria-labelledby="loop-title">
          <p className="kicker"><span>03</span> Interactive prototype</p>
          <div className="loop-head">
            <h2 id="loop-title">Try the learning loop.</h2>
            <p className="proto-badge">
              Concept prototype · scripted, local content · no AI, no data collected · not a live school product
            </p>
          </div>
          <div className="loop-steps" aria-hidden="true">
            <p><b>Nudge</b> A useful hint or question — not a finished answer.</p>
            <p><b>Try</b> You attempt the step and explain your reasoning.</p>
            <p><b>Transfer</b> Copilot steps away. You solve a similar problem alone.</p>
          </div>
          <LoopDemo />

          <ol className="paper-walkthrough" aria-label="Printed walkthrough of the demo">
            <li><b>Ask.</b> Student: “Can you just give me the answer to 3x + 5 = 20?”</li>
            <li><b>Nudge.</b> Copilot: “What could you do first to get x by itself?” Choices: divide 20 by 3 · subtract 5 from both sides · add 5 to both sides.</li>
            <li><b>Explain.</b> Student picks “subtract 5” and explains: it undoes the + 5 and keeps both sides balanced.</li>
            <li><b>Try.</b> Student writes 3x = 15, then x = 5. Copilot only checks; help is fading.</li>
            <li><b>Transfer.</b> Copilot turns off. New problem: 4x + 3 = 19. Student solves x = 4 with no hints.</li>
          </ol>
        </section>

        {/* 5 — CLASSROOM RULES */}
        <section className="section rules" id="rules" aria-labelledby="rules-title">
          <p className="kicker"><span>04</span> Classroom rules</p>
          <h2 id="rules-title">Three modes. The teacher sets the mode for every assignment.</h2>

          <div className="modes">
            <article className="mode mode-hw" aria-labelledby="m1">
              <div className="mode-switch" aria-hidden="true"><i /><i /><i /></div>
              <h3 id="m1"><small>Homework</small>Homework Coach</h3>
              <p className="mode-state">Copilot: <b>hints only</b></p>
              <ul>
                <li>Hints, explanations and practice problems.</li>
                <li>No finished, submission-ready answers.</li>
                <li>Ends with a problem you solve on your own.</li>
              </ul>
            </article>
            <article className="mode mode-proj" aria-labelledby="m2">
              <div className="mode-switch" aria-hidden="true"><i /><i /><i /></div>
              <h3 id="m2"><small>Projects</small>Project Rules</h3>
              <p className="mode-state">Copilot: <b>teacher-set per assignment</b></p>
              <ul>
                <li>The teacher lists what AI may be used for on this project.</li>
                <li>Students disclose meaningful AI help — generated ideas, text, code or solutions.</li>
              </ul>
            </article>
            <article className="mode mode-exam" aria-labelledby="m3">
              <div className="mode-switch" aria-hidden="true"><i /><i /><i /></div>
              <h3 id="m3"><small>Exams &amp; quizzes</small>Exam Lock</h3>
              <p className="mode-state">Copilot: <b>off by default</b></p>
              <ul>
                <li>On only if the teacher explicitly designs an AI-permitted assessment,</li>
                <li>or an approved accommodation allows it.</li>
              </ul>
            </article>
          </div>

          <div className="rules-split">
            <div>
              <h3 className="h-small">Teachers control</h3>
              <ul className="ticks">
                <li>The mode for each assignment</li>
                <li>Which course materials Copilot may draw on</li>
                <li>Turning it off for any assessment</li>
                <li>Reviewing and overriding any suggestion</li>
                <li>Class-level trends — aggregate by default, not individual surveillance</li>
              </ul>
            </div>
            <div>
              <h3 className="h-small">Disclosure, in plain language</h3>
              <p>
                If Copilot meaningfully shaped a project — ideas, text, code or a solution — say so in a short
                note: what you used it for, and what you did yourself. Disclosure lets teachers see your thinking
                and judge the work fairly. It is a normal part of the assignment, not a confession.
              </p>
              <blockquote className="disclosure">
                <span>Example note</span>
                “I used Campus Copilot for two hints on structuring my lab conclusion. The data analysis and the
                writing are mine.”
              </blockquote>
            </div>
          </div>

          <p className="never">
            <b>Never:</b> automated grading, placement, discipline, or cheating accusations. People make those
            decisions.
          </p>
        </section>

        {/* 6 — SAFETY & FAIRNESS */}
        <section className="section safety" id="safety" aria-labelledby="safety-title">
          <p className="kicker"><span>05</span> Safety &amp; fairness</p>
          <h2 id="safety-title">Specific risks, specific controls, and a person who decides.</h2>
          <p className="section-intro">
            Controls reduce risk; they don’t eliminate it. That’s why each one has a named human decision-maker
            and why the pilot measures incidents instead of assuming none.
          </p>

          <div className="rcd" role="table" aria-label="Risks, controls, and who decides">
            <div className="rcd-head" role="row">
              <span role="columnheader">Risk</span>
              <span role="columnheader">Control</span>
              <span role="columnheader">Final decision</span>
            </div>

            <div className="rcd-group" role="row"><span role="cell">Misuse</span></div>
            {[
              ['Copying Copilot’s output as homework', 'Homework Coach gives hints, not submission-ready answers; every session ends in an unaided problem.', 'Teacher'],
              ['Using it during a closed exam', 'Exam Lock is off by default; only a teacher or an approved accommodation turns it on.', 'Teacher · accommodation team'],
              ['Submitting fabricated information', 'Answers draw on approved course materials and show where they came from; a “report an error” button; students verify.', 'Student checks · teacher reviews'],
              ['Entering another student’s personal information', 'Prompt reminders not to share personal details; minimal identifiers; short, defined retention.', 'District privacy staff set rules'],
            ].map(([r, c, d]) => (
              <div className="rcd-row" role="row" key={r}>
                <span role="cell" className="rcd-risk">{r}</span>
                <span role="cell">{c}</span>
                <span role="cell" className="rcd-who">{d}</span>
              </div>
            ))}

            <div className="rcd-group" role="row">
              <span role="cell">Bias in recommendations <em>— scenarios to evaluate, not observed behavior</em></span>
            </div>
            {[
              ['A multilingual student’s writing style is mistaken for low subject knowledge', 'Judge understanding on the math or science, not phrasing; multilingual support; subgroup audits compare suggestions for students at the same performance level.', 'Teacher reviews and overrides'],
              ['Past grades keep steering a student to easier work after they’ve improved', 'Base suggestions on recent work; students can ask for harder practice and appeal; teachers see and can change any recommendation.', 'Student appeals · teacher decides'],
            ].map(([r, c, d]) => (
              <div className="rcd-row" role="row" key={r}>
                <span role="cell" className="rcd-risk">{r}</span>
                <span role="cell">{c}</span>
                <span role="cell" className="rcd-who">{d}</span>
              </div>
            ))}
          </div>

          <div className="safety-split">
            <div>
              <h3 className="h-small">Fair and responsible use</h3>
              <ul className="ticks">
                <li>Teacher review and override of any suggestion</li>
                <li>A clear way for students to appeal</li>
                <li>Subgroup audits of outcomes during the pilot</li>
                <li>Accessible design and multilingual options</li>
                <li>A meaningful alternative — equivalent help — for students who don’t use the tool</li>
              </ul>
            </div>
            <div>
              <h3 className="h-small">What we won’t claim</h3>
              <p>
                No detector or intent classifier can reliably determine cheating. In one 2023 study, seven
                AI-writing detectors flagged an average of 61.3% of 91 human-written TOEFL essays by non-native
                English writers as AI-generated.<Cite n={4} /> That is a warning about detector fairness on one
                essay set, not a general error rate. In Campus Copilot, a flag is never proof — any integrity
                concern is a teacher conversation under existing school policy.
              </p>
              <p className="note">
                Context: 59% of U.S. teens thought AI cheating was a regular occurrence at their school.
                <Cite n={1} /> That is a perception, not a measured rate of confirmed cheating.
              </p>
            </div>
          </div>

          <div className="privacy">
            <h3 className="h-small">Privacy</h3>
            <ul className="privacy-list">
              <li><b>District-approved vendor</b> reviewed before any pilot</li>
              <li><b>Minimal identifiers</b> — only what the course needs</li>
              <li><b>No model training</b> on student data</li>
              <li><b>Defined retention</b> and deletion schedule</li>
              <li><b>Limited staff access</b> to individual records</li>
              <li><b>Aggregate class trends</b> by default</li>
            </ul>
            <p>
              We are not claiming FERPA compliance — a design concept can’t be compliant; a reviewed contract and
              configuration can. District IT and privacy staff must review the vendor, the contract and the
              settings. FERPA arrangements with online providers can require direct school control over
              education-record data and limits on its use and redisclosure.<Cite n={5} />
            </p>
          </div>
        </section>

        {/* 7 — PILOT */}
        <section className="section pilot" id="pilot" aria-labelledby="pilot-title">
          <p className="kicker"><span>06</span> Whether to adopt</p>
          <h2 id="pilot-title">
            Not school-wide. <span className="ivory-dim">Yes to a</span> four-class, one-semester pilot.
          </h2>

          <div className="timeline" aria-label="Pilot timeline">
            <div className="tl-stage">
              <span className="tl-n">Before</span>
              <b>Set up &amp; review</b>
              District privacy review. Teachers and leaders agree on success criteria and thresholds — before
              seeing any results.
            </div>
            <div className="tl-stage tl-run">
              <span className="tl-n">One semester</span>
              <b>Pilot in four classes</b>
              <span className="lanes" aria-hidden="true"><i /><i /><i /><i /></span>
              A mix of subjects and grade levels chosen by the school, with a non-AI alternative available in
              every class.
            </div>
            <div className="tl-stage">
              <span className="tl-n">End</span>
              <b>Measure</b>
              Compare against the pre-set criteria below.
            </div>
          </div>

          <div className="gate">
            <div className="gate-criteria">
              <h3 className="h-small">Decision gate — every criterion must pass</h3>
              <ol>
                <li><b>Unaided transfer</b> Students solve new problems without AI, judged against a baseline the school sets.</li>
                <li><b>Subgroup outcome gaps</b> No group benefits less or is steered unfairly.</li>
                <li><b>Accessibility</b> Works for students with disabilities and multilingual learners.</li>
                <li><b>Teacher workload</b> Doesn’t add unsustainable work.</li>
                <li><b>Error &amp; privacy incidents</b> Logged, reviewed and within agreed limits.</li>
              </ol>
              <p className="note">
                Not success measures: number of chats, time in the app. Thresholds are set by the school before the
                pilot; we have no pilot results and don’t invent any.
              </p>
            </div>
            <div className="gate-out" aria-label="Outcomes">
              <div className="gate-yes"><b>All pass</b>Consider careful expansion</div>
              <div className="gate-no"><b>Any fail</b>Fix, re-pilot, or stop</div>
            </div>
          </div>
        </section>

        {/* 8 — SOURCES */}
        <section className="section sources" id="sources" aria-labelledby="sources-title">
          <p className="kicker"><span>07</span> Evidence &amp; sources</p>
          <h2 id="sources-title">What the evidence says — and what it doesn’t.</h2>
          <p className="section-intro">
            Rigorous K–12 evidence on AI tutors is still developing.<Cite n={6} /> Each study below covers a
            specific population; none proves this concept will work in a particular school.
          </p>
          <ol className="source-list">
            {sources.map((s) => (
              <li key={s.id} id={`src-${s.id}`} className="source">
                <span className="source-n">{s.id}</span>
                <div>
                  <p className="source-cite">
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.short} — “{s.title}”<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <span className="source-date">{s.publisher} · {s.date}</span>
                  </p>
                  <p>{s.finding}</p>
                  <dl>
                    <dt>Who</dt>
                    <dd>{s.population}</dd>
                    <dt>Limits</dt>
                    <dd>{s.limits}</dd>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Optional explore / print */}
        <section className="section explore" id="explore" aria-labelledby="explore-title">
          <h2 id="explore-title" className="h-small">Explore the prototype — optional</h2>
          <p>
            This site is an optional companion to a five-minute presentation; the board and pitch stand on their
            own. For a paper version, print this page — the interactive demo prints as a step-by-step walkthrough.
          </p>
          <button className="btn btn-ghost" onClick={() => window.print()}>
            Print the paper walkthrough
          </button>
        </section>
      </main>

      <footer className="footer">
        <p className="footer-names">Austin Xu · Aidan Shu · Ready. Set. Lead. 2026 Technology Division</p>
        <p>
          Campus Copilot is a student proposal with a simulated prototype. It is not an operational school service,
          not a real AI tutor, and not endorsed by any school, St. Joseph’s University New York, vendor or cited
          organization. This site uses no tracking, analytics, cookies or external AI services.
        </p>
      </footer>
    </>
  );
}
