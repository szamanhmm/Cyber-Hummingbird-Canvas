# Cyber Hummingbird Canvas

Procedural 38-facet low-poly wireframe hummingbird and multi-fork circuit branch built purely on **HTML5 2D Canvas**. Ships with **Day Mode** and **Night Mode** palettes, DOM-aware target hover and beak-tap reaction, dorsal wing folding, cursor head-tracking, and interactive click-triggered vertex wave ripples.

**Zero Three.js. Zero WebGL. Zero heavy `.glb` asset downloads.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0891b2?style=flat-square)](https://szamanhmm.github.io/Cyber-Hummingbird-Canvas/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=flat-square)](./LICENSE)
[![Author](https://img.shields.io/badge/Author-C4U_TECH_%C2%B7_Saifuz_Zaman-0891b2?style=flat-square)](https://c4utech.com)

> **See it live in production:** [vulndrift.com](https://vulndrift.com) (hero section, toggle Day/Night in the header).
> Created by **Saifuz Zaman** at **C4U TECH** ([c4utech.com](https://c4utech.com)).

![Cyber Hummingbird Canvas animated demo](./assets/demo.gif)

---

## Features

- **30x+ lighter than Three.js + `.glb` models:** Single lightweight Canvas component with zero external runtime dependencies.
- **Day Mode + Night Mode out of the box:** Curated light palette (deep slate + teal) and dark palette (ice cyan + sapphire) plus custom `palette` overrides.
- **DOM-aware flight choreography:** Automatically measures any `targetRef` headline word via `ResizeObserver`:
  1. `0.00s - 0.85s`: Agile cubic-Bezier swoop across the viewport with wingtip trail dots.
  2. `0.85s - 2.85s`: Hovers beside your target word for `2.0s`, performs a beak tap, and fires `onTargetTouchChange(true)` so UI text/accent reacts.
  3. `2.85s - 3.80s`: Fast arc to the right-hand branch stage.
  4. `3.80s - 4.35s`: Smooth touchdown with vertex-morphed dorsal wing folding and spring branch bounce.
- **Interactive when perched:** Click the hummingbird to trigger a 2.1s crystal vertex-distortion ripple, wing shimmer-fan, sonar pulse ring, and branch expansion.
- **React + TypeScript AND Vanilla JS:** Copy `src/CyberHummingbird.tsx` into any React app, or grab `vanilla/cyber-hummingbird.js` for plain HTML/Webflow/WordPress/Astro sites.
- **Accessibility:** Automatically settles immediately in perched state when `prefers-reduced-motion: reduce` is enabled.

---

## Quick Start (Run Local Playground)

```bash
npm install
npm run dev
```

Open `http://localhost:5173` and toggle between Day Mode and Night Mode or click the perched bird.

---

## Copy-Paste Into Your React Project (1 File, Zero Deps)

Copy [`src/CyberHummingbird.tsx`](./src/CyberHummingbird.tsx) into your project and render:

```tsx
import { useRef, useState } from 'react';
import { CyberHummingbird } from './CyberHummingbird';

export function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const [touched, setTouched] = useState(false);

  return (
    <section className="relative overflow-hidden">
      <h1>
        Watch Geometry <span ref={wordRef} style={{ color: touched ? '#dc2626' : 'inherit' }}>React</span>
      </h1>

      {/* Optional right-hand stage container to bound the branch */}
      <div ref={stageRef} style={{ minHeight: 360 }} />

      <CyberHummingbird
        theme="light" // or "dark"
        stageRef={stageRef}
        targetRef={wordRef}
        onTargetTouchChange={setTouched}
      />
    </section>
  );
}
```

### Vanilla HTML / JS Usage

Copy [`vanilla/cyber-hummingbird.js`](./vanilla/cyber-hummingbird.js) (see working demo in [`vanilla/index.html`](./vanilla/index.html)):

```html
<script src="./cyber-hummingbird.js"></script>
<script>
  const bird = window.createCyberHummingbird({
    container: document.getElementById('bird-hero'),
    stageEl: document.getElementById('bird-stage'),
    targetEl: document.getElementById('target-word'),
    theme: 'light', // 'light' | 'dark'
    onTargetTouch: (active) => {
      document.getElementById('target-word').classList.toggle('touched', active);
    },
  });
</script>
```

---

## Component Props (`CyberHummingbirdProps`)

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `theme` | `'light' \| 'dark'` | `'light'` | Switches between Day Mode and Night Mode palettes. |
| `stageRef` | `RefObject<HTMLElement \| null>` | Auto | Bounds the multi-fork branch to a responsive stage element. |
| `targetRef` | `RefObject<HTMLElement \| null>` | Auto | Element the bird hovers beside for 2s and beak-taps. |
| `onTargetTouchChange` | `(touched: boolean) => void` | `undefined` | Fires when beak taps target word and settles after departure. |
| `onStatusChange` | `(status: 'PATROLLING' \| 'PERCHED') => void` | `undefined` | Notifies state changes. |
| `replayKey` | `number` | `0` | Increment from parent state to replay patrol flight. |
| `palette` | `Partial<CyberBirdPalette>` | `undefined` | Override any wireframe, facet, branch, or leaf color token. |
| `showHud` | `boolean` | `true` | Shows or hides the bottom-right status and Replay strip. |
| `hudPrefix` | `string` | `'BIRD'` | Custom status label prefix in the HUD. |

---

## Repository Structure

```text
assets/
  demo.gif                     Day & Night animated preview
src/
  CyberHummingbird.tsx         Standalone React + TypeScript component (0 external deps)
  App.tsx                      Interactive Day / Night demo playground
  index.css                    Editorial Day / Night CSS variables
  main.tsx
vanilla/
  cyber-hummingbird.js         Standalone Vanilla JS / HTML5 Canvas build (0 deps)
  index.html                   Plain HTML demo
NOTICE.md                      Attribution guide
LICENSE                        MIT License (C4U TECH / Saifuz Zaman)
```

---

## License & Attribution

Licensed under the [MIT License](./LICENSE). You are free to copy, customize, and ship this in personal or commercial projects—just keep the copyright and license header intact in the source file.

Public credit is not required, though a shoutout to [C4U TECH](https://c4utech.com) (Saifuz Zaman) is always appreciated. If this saved you build time or inspired your hero section, consider leaving a [Star on GitHub](https://github.com/szamanhmm/Cyber-Hummingbird-Canvas)!
