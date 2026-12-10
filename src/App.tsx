import { useEffect, useRef, useState } from 'react';
import { CyberHummingbird, CyberBirdTheme } from './CyberHummingbird';

const USAGE_SNIPPET = `import { useRef, useState } from 'react';
import { CyberHummingbird } from './CyberHummingbird';

export function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const [touched, setTouched] = useState(false);

  return (
    <section className="relative overflow-hidden">
      <h1>
        Watch Your Interface <span ref={wordRef}>React.</span>
      </h1>
      <div ref={stageRef} className="min-h-[360px]" />
      <CyberHummingbird
        theme="light"
        stageRef={stageRef}
        targetRef={wordRef}
        onTargetTouchChange={setTouched}
      />
    </section>
  );
}`;

export function App() {
  const [theme, setTheme] = useState<CyberBirdTheme>('light');
  const [targetTouched, setTargetTouched] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const targetWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(USAGE_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="ch-page">
      <header className="ch-nav">
        <div className="ch-nav-inner">
          <div className="ch-brand">
            <span className="ch-brand-mark">
              CYBER<span>HUMMINGBIRD</span>
            </span>
            <a
              href="https://c4utech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="ch-attr-pill"
              title="Created by C4U TECH (Saifuz Zaman)"
            >
              BY C<span>4</span>U TECH
            </a>
          </div>

          <div className="ch-nav-actions">
            <a
              href="https://vulndrift.com"
              target="_blank"
              rel="noopener noreferrer"
              className="ch-live-link"
            >
              <span>Live on VulnDrift</span>
              <span aria-hidden="true">-&gt;</span>
            </a>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="ch-icon-btn"
              title={theme === 'light' ? 'Switch to Night Mode' : 'Switch to Day Mode'}
              aria-label={theme === 'light' ? 'Switch to Night Mode' : 'Switch to Day Mode'}
            >
              {theme === 'light' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <section className="ch-hero ch-grid">
        <div className="ch-container" style={{ width: '100%' }}>
          <div className="ch-hero-grid">
            <div className="ch-copy">
              <div className="ch-eyebrow">
                <span className="ch-eyebrow-line" aria-hidden="true" />
                <span>Procedural HTML5 Canvas / Day &amp; Night Mode</span>
              </div>

              <h1 className="ch-title">
                Watch Geometry{' '}
                <span
                  ref={targetWordRef}
                  className={`ch-target-word ${targetTouched ? 'is-touched' : ''}`}
                >
                  React
                </span>
                <span className="ch-title-accent">In Pure Code.</span>
              </h1>

              <p className="ch-lead">
                A zero-dependency, 38-facet low-poly hummingbird rendered on HTML5 Canvas. It sweeps in across your viewport, hovers beside a live DOM target for 2 seconds with a beak-tap pulse, and perches on a geometric branch with interactive vertex ripples.
              </p>

              <div className="ch-specs">
                <span>38 Low-Poly Facets</span>
                <span>/</span>
                <span>Day &amp; Night Palettes</span>
                <span>/</span>
                <span>0 KB Three.js / WebGL</span>
                <span>/</span>
                <span>Click Bird to Pulse Wave</span>
              </div>

              <div className="ch-actions">
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  className="ch-btn-primary"
                >
                  Replay Flight
                </button>
                <a
                  href="https://vulndrift.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ch-btn-secondary"
                >
                  See Live on VulnDrift -&gt;
                </a>
              </div>
            </div>

            <div ref={stageRef} className="ch-stage" aria-hidden="true" />
          </div>
        </div>

        <CyberHummingbird
          theme={theme}
          stageRef={stageRef}
          targetRef={targetWordRef}
          onTargetTouchChange={setTargetTouched}
          replayKey={replayKey}
          hudPrefix="SENTINEL"
        />
      </section>

      <section className="ch-details">
        <div className="ch-container">
          <div className="ch-details-grid">
            <article className="ch-detail-cell">
              <div className="ch-detail-num">01 / CHOREOGRAPHY</div>
              <h2>DOM-Aware Flight Path</h2>
              <p>
                Measures any target span with ResizeObserver, hovers cleanly beside the final character for 2.0 seconds, triggers a subtle crimson tap callback, then swoops to perch.
              </p>
            </article>
            <article className="ch-detail-cell">
              <div className="ch-detail-num">02 / INTERACTION</div>
              <h2>Click Wave &amp; Head Tracking</h2>
              <p>
                Perched on its multi-fork circuit branch, the hummingbird follows pointer angle smoothly and unleashes a traveling 2.1-second crystal vertex ripple when clicked.
              </p>
            </article>
            <article className="ch-detail-cell">
              <div className="ch-detail-num">03 / DUAL THEME</div>
              <h2>Day &amp; Night Native</h2>
              <p>
                Pre-tuned palettes for light surfaces (slate + deep teal) and dark surfaces (ice cyan + sapphire) swap cleanly in real time with zero reload.
              </p>
            </article>
          </div>

          <div className="ch-snippet-wrap">
            <div className="ch-snippet-head">
              <span>src/CyberHummingbird.tsx (Drop-in React Usage)</span>
              <button type="button" onClick={handleCopy} className="ch-copy-btn">
                {copied ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <pre className="ch-snippet-code">
              <code>{USAGE_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </section>

      <footer className="ch-footer">
        <div className="ch-footer-inner">
          <span>
            Original Design &amp; Code by{' '}
            <a href="https://c4utech.com" target="_blank" rel="noopener noreferrer">
              C4U TECH
            </a>{' '}
            (Saifuz Zaman)
          </span>
          <span>
            Live Production Demo:{' '}
            <a href="https://vulndrift.com" target="_blank" rel="noopener noreferrer">
              vulndrift.com
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
