/**
 * Custom illustration: a question becomes a hint, then independent work.
 * The brass "guidance thread" is solid at the start and fades to nothing —
 * the site's single motion motif.
 */
export function HeroVisual() {
  return (
    <svg
      className="hero-visual"
      viewBox="0 0 480 560"
      role="img"
      aria-labelledby="hv-title hv-desc"
    >
      <title id="hv-title">From question, to hint, to independent work</title>
      <desc id="hv-desc">
        Three panels. First, a student asks Copilot to just give the answer to 3x + 5 = 20. Second,
        Copilot replies with a question: what would undo the plus 5? Third, Copilot is off and the
        student solves a new problem, 4x + 3 = 19, on their own: x = 4. A gold guidance line connects
        the panels and fades away before the last one.
      </desc>
      <defs>
        <linearGradient id="hv-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--brass)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--brass)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Guidance thread: strong → fading → gone */}
      <path className="hv-thread hv-thread-1" pathLength={1} d="M78 158 C 78 196, 128 190, 150 222" />
      <path className="hv-thread-2" d="M196 344 C 196 380, 120 372, 104 402" stroke="url(#hv-fade)" />
      <circle className="hv-off" cx="100" cy="410" r="5" />

      {/* 1 — Question */}
      <g className="hv-frame hv-f1">
        <rect x="40" y="28" width="300" height="130" rx="4" className="hv-box hv-box-guided" />
        <text x="62" y="58" className="hv-label">01 · QUESTION</text>
        <text x="62" y="104" className="hv-eq">3x + 5 = 20</text>
        <text x="62" y="138" className="hv-quote">“Can you just give me x?”</text>
      </g>

      {/* 2 — Nudge */}
      <g className="hv-frame hv-f2">
        <rect x="112" y="222" width="336" height="122" rx="4" className="hv-box hv-box-guided" />
        <circle cx="134" cy="250" r="5" className="hv-dot" />
        <text x="148" y="255" className="hv-label">02 · NUDGE</text>
        <text x="134" y="296" className="hv-prompt">What would undo the + 5?</text>
        <text x="134" y="326" className="hv-sub">Copilot asks. It doesn’t answer.</text>
      </g>

      {/* 3 — Transfer, on your own */}
      <g className="hv-frame hv-f3">
        <rect x="40" y="410" width="408" height="128" rx="4" className="hv-box hv-box-own" />
        <text x="62" y="442" className="hv-label hv-label-own">03 · ON YOUR OWN — COPILOT OFF</text>
        <text x="62" y="492" className="hv-eq">4x + 3 = 19</text>
        <text x="290" y="492" className="hv-eq hv-answer">x = 4</text>
        <path d="M288 506 h 92" className="hv-underline" />
        <text x="62" y="522" className="hv-sub">A new problem. No hints.</text>
      </g>
    </svg>
  );
}
