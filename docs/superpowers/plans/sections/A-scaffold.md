# (section file — merges into the master plan; written by the Phase A author)

## Phase A: Scaffold & toolchain

When this phase is done: a Vite 7 + React 19 + TypeScript-strict + Tailwind v4 repo exists at the repo root, exactly on tech.md §3's layout; `npm run dev` serves an empty Stage shell (header wordmark, empty body, perch-rail hairline) with every ux.md §6/§5/§4 token live in light and dark; `npm test` is green across both Vitest projects (engine: node, app: jsdom); `npm run lint` enforces tech.md §3's engine/content import boundary (proven by a deliberate violation that was caught, then removed); `npm run validate:content` and `npm run build` pass; CLAUDE.md records the real commands.
Depends on: nothing — this is the first phase. Every other phase (B engine, C content, D shell, E card loop, F mascot, G screens, H devpanel) builds inside this scaffold.
**One sanctioned deviation, stated once:** tech.md §1 pins pnpm 10; this build standardizes on **npm** (per the plan's command rules). The lockfile is `package-lock.json`; every `pnpm X` in tech.md reads as `npm run X` here. Nothing else about tech.md's toolchain changes.

---

- [ ] **Task A.1: Verify the toolchain and put the repo under git**

  Run (PowerShell or any shell, from `c:\Users\dima\Documents\codes\phoebe`):

  ```
  node --version
  npm --version
  ```

  Expected: Node **≥ 22.12** (tech.md §1 — required by Vite 7). If lower, install Node 22 LTS before continuing. Any npm ≥ 10 is fine.

  The directory is not yet a git repo (only `CLAUDE.md`, `product-idea-doc.md`, `docs/` exist). Initialize and commit the docs as the baseline:

  ```
  git init
  git add CLAUDE.md product-idea-doc.md docs
  git commit -m "chore: init repo with design docs"
  ```

- [ ] **Task A.2: Scaffold Vite react-ts at the repo root**

  Per tech.md §2, scaffold at the **repo root**, not a subfolder:

  ```
  npm create vite@latest . -- --template react-ts
  ```

  The directory is non-empty, so the CLI prompts. Answer exactly:

  - "Current directory is not empty. Please choose how to proceed:" → **Ignore files and continue**. ⚠️ **Never choose "Remove existing files" — it would delete `docs/` and `CLAUDE.md`.**
  - "Package name:" (if asked) → accept `phoebe`.
  - Any "use rolldown-vite?" / "install and start now?" extras → **No** (we install deps explicitly in A.4/A.5).

  Then install the template's own dependencies:

  ```
  npm install
  ```

  Expected: `package.json`, `index.html`, `src/`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `eslint.config.js`, `.gitignore` now exist alongside `docs/`.

- [ ] **Task A.3: Delete template cruft**

  These template files are replaced by canon files in later tasks; remove them now so nothing stale survives:

  ```
  Remove-Item src/App.css, src/App.tsx, src/index.css, public/vite.svg -Force
  Remove-Item src/assets -Recurse -Force
  ```

  (Keep `src/main.tsx` for now — A.16 overwrites it. Keep the template `eslint.config.js` — A.9 overwrites it.)

- [ ] **Task A.4: Install runtime dependencies (tech.md §1 pinned majors)**

  ```
  npm install tailwindcss @tailwindcss/vite zod zustand motion @radix-ui/react-icons @fontsource-variable/spline-sans @fontsource-variable/spline-sans-mono clsx tailwind-merge tw-animate-css
  ```

  Notes: `clsx` + `tailwind-merge` power shadcn's `cn()` (A.12); `tw-animate-css` is shadcn-v4's animation utility layer (its sheet/dialog transitions are transform/opacity only, inside tech.md §12's compositor rule). Verify in `package.json`: tailwindcss is 4.x, zod 4.x, zustand 5.x, motion 12.x, react/react-dom 19.x (from the template).

- [ ] **Task A.5: Install dev dependencies (tech.md §2 list + vitest coverage)**

  ```
  npm install -D vitest jsdom @vitest/coverage-v8 @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/node tsx eslint @eslint/js typescript-eslint eslint-plugin-import prettier
  ```

  Verify: vitest 3.x, typescript ≥ 5.8 (template), vite 7.x (template). `eslint-plugin-import` is installed per tech.md §2's dep list; the boundary itself uses core `no-restricted-*` rules (tech.md §3), so the plugin stays unwired in v0.5.

- [ ] **Task A.6: Replace the three tsconfigs with one strict tsconfig**

  Delete the template's project-reference pair (a single config makes tech.md §14's `tsc --noEmit` work verbatim):

  ```
  Remove-Item tsconfig.app.json, tsconfig.node.json -Force
  ```

  Overwrite `c:\Users\dima\Documents\codes\phoebe\tsconfig.json` with exactly:

  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "lib": ["ES2022", "DOM", "DOM.Iterable"],
      "module": "ESNext",
      "moduleResolution": "bundler",
      "jsx": "react-jsx",
      "strict": true,
      "noUncheckedIndexedAccess": true,
      "verbatimModuleSyntax": true,
      "noEmit": true,
      "isolatedModules": true,
      "skipLibCheck": true,
      "esModuleInterop": true,
      "forceConsistentCasingInFileNames": true,
      "noUnusedLocals": true,
      "noUnusedParameters": true,
      "noFallthroughCasesInSwitch": true,
      "types": ["vite/client", "node"],
      "baseUrl": ".",
      "paths": {
        "@/*": ["./src/*"],
        "@engine": ["./src/engine/index.ts"],
        "@engine/*": ["./src/engine/*"],
        "@content": ["./src/content/index.ts"],
        "@content/*": ["./src/content/*"]
      }
    },
    "include": ["src", "scripts", "vite.config.ts"]
  }
  ```

  `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, and the `@`/`@engine`/`@content` paths are tech.md §2's exact requirements. **The bare `"@engine"`/`"@content"` entries are load-bearing:** Phases D and F import the barrels via the bare specifiers (`import { seedFromString } from '@engine'`), and TypeScript's `/*` wildcard patterns do **not** match a bare specifier — without these two lines `npm run typecheck` fails with TS2307 even though Vite's prefix aliases (A.7) resolve both forms. (The DOM lib is global; the ESLint boundary in A.9 — not the type system — is what keeps DOM usage out of `src/engine`/`src/content`.)

- [ ] **Task A.7: Write `vite.config.ts` — plugins, aliases, and the two Vitest projects**

  Overwrite `c:\Users\dima\Documents\codes\phoebe\vite.config.ts` with exactly:

  ```ts
  import { fileURLToPath, URL } from 'node:url';
  import { defineConfig } from 'vitest/config';
  import react from '@vitejs/plugin-react';
  import tailwindcss from '@tailwindcss/vite';

  // The `?dev` URL flag (tech.md §10) needs NO Vite config: it is a plain query
  // param read once at boot in src/main.tsx (a flag-setter only, never an entry
  // point). Nothing here may strip or rewrite query params.
  export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@engine': fileURLToPath(new URL('./src/engine', import.meta.url)),
        '@content': fileURLToPath(new URL('./src/content', import.meta.url)),
      },
    },
    test: {
      // tech.md §13: two projects — TDD lives in `engine` (node); `app` (jsdom) stays thin.
      // `globals: true` in BOTH projects is load-bearing: @testing-library/react only
      // registers its automatic afterEach(cleanup) when a global afterEach exists —
      // without it, DOM accumulates across tests and any multi-render suite (the menu,
      // FlipCard, the dev panel) fails with "Found multiple elements". Explicit
      // `import { describe… } from 'vitest'` lines in test files coexist with globals.
      projects: [
        {
          extends: true,
          test: {
            name: 'engine',
            environment: 'node',
            globals: true,
            include: ['src/engine/**/*.test.ts', 'src/content/**/*.test.ts'],
            // Until Phase B lands src/engine/rng.test.ts there are zero engine
            // tests; remove this line in Phase B's first task.
            passWithNoTests: true,
          },
        },
        {
          extends: true,
          test: {
            name: 'app',
            environment: 'jsdom',
            globals: true,
            include: ['src/app/**/*.test.tsx'],
            setupFiles: ['./src/app/test-setup.ts'],
          },
        },
      ],
      coverage: {
        provider: 'v8',
        include: ['src/engine/**'],
        // Phase B enables the gate the moment the first engine module exists:
        //   thresholds: { lines: 95 }   (tech.md §13 — 95% lines on src/engine)
      },
    },
  });
  ```

- [ ] **Task A.8: Scripts, prettier, gitignore — then the scaffold commit**

  In `c:\Users\dima\Documents\codes\phoebe\package.json`, replace the entire `"scripts"` block with tech.md §14's block (npm-adapted):

  ```json
  "scripts": {
    "dev": "vite",
    "prebuild": "npm run typecheck && npm run validate:content",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate:content": "tsx scripts/validate-content.ts",
    "check": "npm run typecheck && npm run lint && npm run test && npm run validate:content"
  }
  ```

  Create `c:\Users\dima\Documents\codes\phoebe\.prettierrc` (tech.md §2: "defaults, printWidth 100, no bikeshedding"):

  ```json
  { "printWidth": 100 }
  ```

  Open `.gitignore` (the template created it) and confirm these three entries exist, adding any that are missing (tech.md §2):

  ```
  node_modules
  dist
  coverage
  ```

  Commit:

  ```
  git add -A
  git commit -m "chore: scaffold vite + react 19 + ts strict toolchain"
  ```

- [ ] **Task A.9: Write `eslint.config.js` with the engine/content import boundary**

  Overwrite `c:\Users\dima\Documents\codes\phoebe\eslint.config.js` with exactly the following. The boundary block is **tech.md §3 transcribed verbatim** — do not rename, reword, or "improve" any pattern or message:

  ```js
  import js from '@eslint/js';
  import globals from 'globals';
  import reactHooks from 'eslint-plugin-react-hooks';
  import tseslint from 'typescript-eslint';

  export default tseslint.config(
    { ignores: ['dist', 'coverage'] },
    {
      files: ['**/*.{ts,tsx}'],
      extends: [
        js.configs.recommended,
        ...tseslint.configs.recommended,
        reactHooks.configs['recommended-latest'],
      ],
      languageOptions: { globals: globals.browser },
    },
    // ── The portability boundary (tech.md §3) — the rules that keep the core portable.
    // src/engine and src/content are pure TS: zero React, zero DOM, no ambient
    // randomness, no system clock, no direct browser storage. The app shell is the
    // only place that touches Date.now(), seeds, and localStorage.
    {
      files: ['src/engine/**', 'src/content/**'],
      rules: {
        'no-restricted-imports': ['error', {
          patterns: [
            { group: ['react', 'react-dom', 'react/*', 'motion', 'motion/*', 'zustand', 'zustand/*'],
              message: 'engine/content are React-free. UI concerns live in src/app.' },
            { group: ['@/*', '../app/*', '**/app/**'],
              message: 'engine/content must not import from the app shell.' },
          ],
        }],
        'no-restricted-properties': ['error',
          { object: 'Math', property: 'random', message: 'Use the injected Rng (rng.ts).' },
          { object: 'Date',  property: 'now',    message: 'Take `now: number` as a parameter.' },
        ],
        'no-restricted-globals': ['error',
          { name: 'localStorage', message: 'Use the injected StorageAdapter.' },
          { name: 'window', message: 'No DOM in the engine.' },
          { name: 'document', message: 'No DOM in the engine.' }],
      },
    },
  );
  ```

  Run `npm run lint`. Expected: exits clean (the only `.ts`/`.tsx` files so far are `vite.config.ts` and the template `src/main.tsx`/`src/vite-env.d.ts`).

- [ ] **Task A.10: Prove the boundary bites — deliberate violation, then remove it**

  Create `c:\Users\dima\Documents\codes\phoebe\src\engine\_boundary-violation.ts` (this file is a throwaway fixture — it is never committed):

  ```ts
  // DELIBERATE boundary-violation fixture (Task A.10). Proves `npm run lint`
  // catches every banned import/identifier in src/engine. DELETE after the check.
  import { useState } from 'react';

  export function Smuggle(): number {
    const [n] = useState(0);
    document.title = 'nope';
    localStorage.setItem('phoebe.progress', 'nope');
    return n + window.innerWidth + Math.random() + Date.now();
  }
  ```

  Run:

  ```
  npm run lint
  ```

  Expected: **exit code 1** with **6 errors**, all in `src/engine/_boundary-violation.ts`:

  1. `no-restricted-imports` — "engine/content are React-free. UI concerns live in src/app." (the `react` import)
  2. `no-restricted-globals` — "No DOM in the engine." (`document`)
  3. `no-restricted-globals` — "Use the injected StorageAdapter." (`localStorage`)
  4. `no-restricted-globals` — "No DOM in the engine." (`window`)
  5. `no-restricted-properties` — "Use the injected Rng (rng.ts)." (`Math.random`)
  6. `no-restricted-properties` — "Take `now: number` as a parameter." (`Date.now`)

  If any of the six does **not** appear, the boundary config is wrong — fix A.9 before proceeding. Then delete the fixture:

  ```
  Remove-Item src/engine/_boundary-violation.ts -Force
  ```

  Run `npm run lint` again — expected: clean exit. Commit:

  ```
  git add -A
  git commit -m "chore: enforce engine/content import boundary in eslint"
  ```

- [ ] **Task A.11: Write the canonical token file `src/styles/index.css`**

  Create the directory `src/styles` and write `c:\Users\dima\Documents\codes\phoebe\src\styles\index.css` with exactly the following. Every value is transcribed from ux.md §6 (color), §5 (type + spacing), §4 (motion), §1 (breakpoints), and tech.md §2 (fonts, radius, dark variant). Do not round, rename, or substitute values:

  ```css
  @import 'tailwindcss';
  @import 'tw-animate-css';

  /* Dark mode: class strategy on <html> (tech.md §2). Settings-driven
     light|dark|system; 'system' resolved via matchMedia — Phase D's useTheme. */
  @custom-variant dark (&:where(.dark, .dark *));

  /* ════════════════════════════════════════════════════════════════════
     Phoebe tokens — ux.md §6 (color), §5 (type/spacing), §4 (motion).
     Raw light/dark values live on :root/.dark; the @theme inline block
     below maps them into Tailwind utility namespaces.
     ════════════════════════════════════════════════════════════════════ */

  :root {
    color-scheme: light;

    /* ── ux.md §6 — monochrome, light ── */
    --bg: #ffffff;                      /* page AND card surface */
    --ink: #111110;                     /* primary text, card border, inverted fills, focus ring */
    --ink-2: #6f6f6a;                   /* secondary text */
    --ink-3: #a6a6a1;                   /* hints, metadata, rules — never load-bearing text */
    --line: #e6e6e2;                    /* option borders, dividers, hairlines, the perch rail */
    --press: rgb(17 17 16 / 0.04);      /* hover/press fills: ink @ 4% */

    /* ── ux.md §6 — six category slots, light. The ONLY hues in the app (R13).
       They render ONLY as 8px squares (card chip, tiles, Ledger rows) — never
       text, fills, or backgrounds. Slot → category assignment belongs to
       Workstream A: Phase C's categories.ts adds the six alias lines here
       (e.g. `--cat-words: var(--cat-1);`) when it assigns hues.
       There is NO --correct, NO --wrong, NO red, anywhere (ux §6, A27). ── */
    --cat-1: #a87b2d;                   /* ochre  */
    --cat-2: #6e66a8;                   /* violet */
    --cat-3: #2f7e7a;                   /* teal   */
    --cat-4: #5e7e3e;                   /* moss   */
    --cat-5: #4a6e96;                   /* slate  */
    --cat-6: #8a4f6d;                   /* plum   */

    /* Confidence is NOT a hue and gets NO tokens (R13/A27 — tech's --conf-*
       tokens are deleted). It renders as a five-step monochrome ink ramp,
       derived in component CSS where bands render:
         B0 unseen  = hollow (1px ink outline, no fill)
         B1 missed  = ink @ 15% + diagonal hatch (the non-color cue)
         B2 shaky   = ink @ 35%
         B3 solid   = ink @ 60%
         B4 settled = ink @ 100%
       Always doubled with bar length — never opacity alone. */

    /* ── ux.md §4 — motion durations (chrome fades; the card has mass) ── */
    --dur-1: 120ms;
    --dur-2: 180ms;
    --dur-3: 240ms;
    --dur-4: 360ms;

    /* The flip knobs (tech.md §1 — [E-tunable], exposed as custom properties).
       ux.md §4 owns the physics: rotateX, spring/flip ≈520ms, ~3° overshoot;
       Phase E's motion spring is authoritative — this ease is the CSS fallback. */
    --flip-duration: 520ms;
    --flip-ease: cubic-bezier(0.2, 0.7, 0.1, 1);

    /* The inhale (R5): DRAW_GAP_MS = 600 — genuinely empty stage between
       exit-complete and draw-start, never overlapped. Runtime source of truth
       is Economy.DRAW_GAP_MS (gameplay §13, dev-tunable); Phase E syncs this
       CSS mirror from it. */
    --draw-gap: 600ms;

    /* ── shadcn semantic layer — mapped onto ux tokens, never independent
       values. Flips with .dark automatically because the underlying vars flip. ── */
    --radius: 0rem;                     /* sharp corners are a token, not a habit (tech §2) */
    --background: var(--bg);
    --foreground: var(--ink);
    --card: var(--bg);                  /* page bg = card bg; the 1px ink border defines the card (ux §6) */
    --card-foreground: var(--ink);
    --popover: var(--bg);
    --popover-foreground: var(--ink);
    --primary: var(--ink);              /* inverted fill: ink bg, bg text */
    --primary-foreground: var(--bg);
    --secondary: var(--press);
    --secondary-foreground: var(--ink);
    --muted: var(--press);
    --muted-foreground: var(--ink-2);
    --accent: var(--press);
    --accent-foreground: var(--ink);
    --destructive: var(--ink);          /* red does not exist (ux §6) — destructive renders in ink */
    --destructive-foreground: var(--bg);
    --border: var(--line);
    --input: var(--line);
    --ring: var(--ink);                 /* focus ring is ink (tech §12 a11y floor) */
  }

  .dark {
    color-scheme: dark;

    /* ── ux.md §6 — monochrome, dark ── */
    --bg: #0c0c0b;
    --ink: #f2f2ef;
    --ink-2: #9a9a95;
    --ink-3: #5c5c58;
    --line: #262624;
    --press: rgb(242 242 239 / 0.08);   /* ink @ 8% */

    /* ── ux.md §6 — category slots, dark ── */
    --cat-1: #c9a45a;
    --cat-2: #9b93d6;
    --cat-3: #5fb3ae;
    --cat-4: #8fae6b;
    --cat-5: #7da3c9;
    --cat-6: #bc7e9d;
  }

  @theme inline {
    /* ── fonts (tech.md §2/§11 — Fontsource variable, self-hosted) ── */
    --font-sans: 'Spline Sans Variable', system-ui, sans-serif;
    --font-mono: 'Spline Sans Mono Variable', ui-monospace, monospace;

    /* ── spacing: 4px base grid (ux §5). Scale 4/8/12/16/24/32/48/64 =
       spacing-1/2/3/4/6/8/12/16. ── */
    --spacing: 4px;

    /* ── breakpoints (ux §1 — exactly three; base 320 is the design master) ── */
    --breakpoint-sm: 480px;             /* Stage/card padding 24 → 32 */
    --breakpoint-md: 768px;             /* hover states active; Phoebe at 40px */

    /* ── colors → utilities (bg-bg, text-ink, border-line, bg-cat-1 …) ── */
    --color-bg: var(--bg);
    --color-ink: var(--ink);
    --color-ink-2: var(--ink-2);
    --color-ink-3: var(--ink-3);
    --color-line: var(--line);
    --color-press: var(--press);
    --color-cat-1: var(--cat-1);
    --color-cat-2: var(--cat-2);
    --color-cat-3: var(--cat-3);
    --color-cat-4: var(--cat-4);
    --color-cat-5: var(--cat-5);
    --color-cat-6: var(--cat-6);

    /* ── shadcn utility names used inside generated primitives ── */
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-popover: var(--popover);
    --color-popover-foreground: var(--popover-foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);
    --color-accent: var(--accent);
    --color-accent-foreground: var(--accent-foreground);
    --color-destructive: var(--destructive);
    --color-destructive-foreground: var(--destructive-foreground);
    --color-border: var(--border);
    --color-input: var(--input);
    --color-ring: var(--ring);

    /* ── radius: every step is 0 — any rounded-* utility emits 0 (tech §2) ── */
    --radius-xs: 0;
    --radius-sm: 0;
    --radius-md: 0;
    --radius-lg: 0;
    --radius-xl: 0;
    --radius-2xl: 0;
    --radius-3xl: 0;
    --radius-4xl: 0;

    /* ── eases (ux §4) ── */
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);   /* entrances */
    --ease-in: cubic-bezier(0.4, 0, 1, 1);        /* exits */

    /* ── type scale (ux §5 — token t-<name> → utility text-<name>).
       Faces (Sans vs Mono) and UPPER/lower casing are applied per-component:
       "if the user is meant to think it, Sans; if the app is stating it, Mono."
       Weights: Sans 400/500, Mono 400/500. Nothing heavier exists. No italics. ── */
    --text-prompt-short: 2rem;              /* 32px — prompts ≤60 chars */
    --text-prompt-short--line-height: 1.25;
    --text-prompt: 1.5rem;                  /* 24px — prompts 61–75 chars */
    --text-prompt--line-height: 1.35;
    --text-prompt-long: 1.3125rem;          /* 21px — prompts 76–90 chars (R2 fit-proof) */
    --text-prompt-long--line-height: 1.35;
    --text-answer: 1.75rem;                 /* 28px Sans 500 — revealed answer */
    --text-answer--line-height: 1.25;
    --text-answer--letter-spacing: -0.01em;
    --text-answer--font-weight: 500;
    --text-payoff: 1.0625rem;               /* 17px — payoff line, full ink */
    --text-payoff--line-height: 1.5;
    --text-option: 1rem;                    /* 16px — MC option labels */
    --text-option--line-height: 1.4;
    --text-body: 0.9375rem;                 /* 15px — settings, prose, category names */
    --text-body--line-height: 1.5;
    --text-verdict: 0.8125rem;              /* 13px Mono 500 UPPER — RIGHT. / NOT QUITE. … */
    --text-verdict--line-height: 1.2;
    --text-verdict--letter-spacing: 0.08em;
    --text-verdict--font-weight: 500;
    --text-data: 0.8125rem;                 /* 13px Mono — ×4, +25, day 34, sub-lines */
    --text-data--line-height: 1.4;
    --text-data--letter-spacing: 0.02em;
    --text-label: 0.75rem;                  /* 12px Mono 500 UPPER — chip labels, section heads */
    --text-label--line-height: 1.3;
    --text-label--letter-spacing: 0.08em;
    --text-label--font-weight: 500;
    --text-micro: 0.6875rem;                /* 11px Mono lower — hints, captions, wordmark */
    --text-micro--line-height: 1.3;
    --text-micro--letter-spacing: 0.02em;
    --text-input: 1.25rem;                  /* 20px Mono — type-in field */
    --text-input--line-height: 1.3;
    --text-input--letter-spacing: 0.02em;
    --text-numeral: 2.5rem;                 /* 40px Mono — Ledger big numerals; level-up card */
    --text-numeral--line-height: 1.1;
    --text-numeral--letter-spacing: -0.02em;
  }

  @layer base {
    * {
      border-color: var(--line);
    }
    body {
      background-color: var(--bg);
      color: var(--ink);
      font-family: var(--font-sans);
    }
  }
  ```

  (No flip keyframes/transforms live here yet — `FlipCard` is Phase E's deliverable; it consumes `--flip-duration`/`--flip-ease`/`--draw-gap` from this file. The spring parameters in ux §4 are JS-side `motion` values, also Phase E.)

- [ ] **Task A.12: shadcn/ui init — `components.json` + `cn()`**

  tech.md §2 runs `shadcn init` interactively; we produce its exact artifacts deterministically instead (style **new-york**, base **neutral**, CSS variables **yes**, radius **0** — the radius is already a token, `--radius: 0rem`, from A.11).

  Create `c:\Users\dima\Documents\codes\phoebe\components.json`:

  ```json
  {
    "$schema": "https://ui.shadcn.com/schema.json",
    "style": "new-york",
    "rsc": false,
    "tsx": true,
    "tailwind": {
      "config": "",
      "css": "src/styles/index.css",
      "baseColor": "neutral",
      "cssVariables": true,
      "prefix": ""
    },
    "iconLibrary": "radix",
    "aliases": {
      "components": "@/components",
      "ui": "@/components/ui",
      "utils": "@/lib/utils",
      "lib": "@/lib",
      "hooks": "@/app/hooks"
    }
  }
  ```

  (`hooks` points at `src/app/hooks` — that is where tech.md §3's repo layout puts `useMotionPolicy`/`useTheme`/`useKeyboard`.)

  Create `c:\Users\dima\Documents\codes\phoebe\src\lib\utils.ts` (tech.md §3 layout: `lib/utils.ts # cn()`):

  ```ts
  import { clsx, type ClassValue } from 'clsx';
  import { twMerge } from 'tailwind-merge';

  export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
  }
  ```

- [ ] **Task A.13: Add the eight shadcn primitives and commit the theme**

  tech.md §2's exact component set:

  ```
  npx shadcn@latest add button dialog sheet switch slider tooltip separator scroll-area
  ```

  Expected: files appear under `src/components/ui/` (button.tsx, dialog.tsx, sheet.tsx, switch.tsx, slider.tsx, tooltip.tsx, separator.tsx, scroll-area.tsx) and the CLI installs their `@radix-ui/*` deps. If the CLI asks to overwrite `src/styles/index.css`, **decline** — A.11's file is canon.

  Then verify the toolchain still passes:

  ```
  npm run typecheck
  npm run lint
  ```

  Expected: both clean. (If a generated component trips `noUnusedLocals` or a lint rule, fix it inside that component file — shadcn code is owned, editable source by design.) Commit:

  ```
  git add -A
  git commit -m "feat: tailwind v4 design tokens and shadcn primitives"
  ```

- [ ] **Task A.14: Web manifest + favicon placeholder**

  Create `c:\Users\dima\Documents\codes\phoebe\public\manifest.webmanifest` (tech.md §2, R18.4 — name `phoebe.`, standalone, installability only, **no service worker in v0.5**). The description is voice.md §5.1's first line, verbatim:

  ```json
  {
    "name": "phoebe.",
    "short_name": "phoebe.",
    "description": "Flashcards for while the machines think.",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#FFFFFF",
    "theme_color": "#FFFFFF",
    "icons": [
      { "src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any" }
    ]
  }
  ```

  Create `c:\Users\dima\Documents\codes\phoebe\public\favicon.svg` — a monochrome placeholder (ink square, mono "p."; the real mark waits for the asset pass alongside Phase F's mascot work):

  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" fill="#111110"/>
    <text x="32" y="45" font-family="ui-monospace, monospace" font-size="34"
          fill="#F2F2EF" text-anchor="middle">p.</text>
  </svg>
  ```

- [ ] **Task A.15: Rewrite `index.html`**

  Overwrite `c:\Users\dima\Documents\codes\phoebe\index.html` with exactly (title is the wordmark, voice.md §4: lowercase, terminal period; light/dark theme colors are ux §6's `--bg` pair):

  ```html
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>phoebe.</title>
      <meta name="description" content="Flashcards for while the machines think." />
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0C0C0B" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="manifest" href="/manifest.webmanifest" />
    </head>
    <body>
      <div id="root"></div>
      <script type="module" src="/src/main.tsx"></script>
    </body>
  </html>
  ```

- [ ] **Task A.16: Write `src/main.tsx` — fonts, styles, and the `?dev` flag passthrough**

  Overwrite `c:\Users\dima\Documents\codes\phoebe\src\main.tsx` with exactly:

  ```tsx
  import { StrictMode } from 'react';
  import { createRoot } from 'react-dom/client';
  // Self-hosted variable fonts (tech.md §11) — Vite fingerprints and serves them
  // same-origin; no Google Fonts request ever.
  import '@fontsource-variable/spline-sans';
  import '@fontsource-variable/spline-sans-mono';
  import './styles/index.css';
  import App from './app/App';

  // ?dev flag passthrough (tech.md §10): the URL flag is a FLAG-SETTER only,
  // never an entry point. In production builds, ?dev=1 arms dev mode and ?dev=0
  // clears it; the panel itself (Phase H) reads the flag and lazy-loads.
  // 'phoebe.devmode' = STORAGE_KEYS.devMode (tech.md §4.5 — Phase B exports the
  // constant; the shell switches to importing it in Phase H).
  const dev = new URLSearchParams(window.location.search).get('dev');
  if (dev === '1') localStorage.setItem('phoebe.devmode', '1');
  if (dev === '0') localStorage.removeItem('phoebe.devmode');

  // Phase D replaces this minimal mount with tech.md §8's boot sequence:
  // create adapters → await load* → touchSitting(now) → hydrate store →
  // resolve theme class → render.
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  ```

- [ ] **Task A.17: Write the empty Stage shell `src/app/App.tsx`**

  Create `c:\Users\dima\Documents\codes\phoebe\src\app\App.tsx` with exactly:

  ```tsx
  import { HamburgerMenuIcon } from '@radix-ui/react-icons';

  // The Stage (ux.md §1): one vertical column, max-width 480px, centered,
  // horizontal padding 24px (base) / 32px (sm:).
  //   Header 48px — wordmark left (t-micro mono at ink-3, ux §16.14; lowercase
  //     with terminal period, voice §4), ≡ menu glyph right (44px hit target).
  //   Body flex-1, min-height 420px — EMPTY until Phase I mounts CardStage.
  //   Footer 48px — the perch rail zone: a 1px full-width hairline at its top
  //     edge. Phase F perches the mascot at its left end, the chain counter at
  //     its right (bird, rule, number — R12).
  // Phase D builds real navigation/menu into this skeleton; do not add chrome here.
  export default function App() {
    return (
      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-bg px-6 text-ink sm:px-8">
        <header className="flex h-12 shrink-0 items-center justify-between">
          <span className="font-mono text-micro text-ink-3">phoebe.</span>
          <button
            type="button"
            aria-label="menu"
            className="flex size-11 items-center justify-center text-ink-2"
          >
            <HamburgerMenuIcon aria-hidden="true" />
          </button>
        </header>
        <main className="min-h-[420px] flex-1" />
        <footer className="h-12 shrink-0 border-t border-line" />
      </div>
    );
  }
  ```

- [ ] **Task A.18: Manual verification — tokens live in both themes, then commit**

  ```
  npm run dev
  ```

  Open `http://localhost:5173` and check, in order:

  1. **Light theme:** pure white page (`#FFFFFF`); `phoebe.` top-left, tiny (11px), grey (`#A6A6A1` — ink-3), monospace; ≡ icon top-right; a single 1px hairline (`#E6E6E2`) near the bottom — the perch rail. Body is empty. Nothing has a rounded corner.
  2. **Fonts:** DevTools → Elements → select the wordmark → Computed → `font-family` resolves to **Spline Sans Mono Variable** (not the fallback). Network tab: woff2 files served from `localhost` only — **zero requests to fonts.googleapis.com/gstatic** (tech §11).
  3. **Dark theme:** in the DevTools console run `document.documentElement.classList.add('dark')` — page flips to `#0C0C0B`, wordmark to `#5C5C58`, hairline to `#262624`. Run `...classList.remove('dark')` to flip back. (The real `light|dark|system` setting is Phase D's `useTheme`.)
  4. **Popup size:** DevTools responsive mode at **400×600** (tech §8's extension-size target): layout holds, no horizontal scrollbar, header/hairline intact. (The dev-panel popup-frame toggle proper is Phase H.)
  5. **Manifest:** DevTools → Application → Manifest shows name `phoebe.`, standalone, the favicon icon, **no service worker registered**.

  All five pass → commit:

  ```
  git add -A
  git commit -m "feat: stage shell, theme tokens live, manifest and dev-flag passthrough"
  ```

- [ ] **Task A.19: Wire the jsdom test project — setup file + Stage smoke test**

  Create `c:\Users\dima\Documents\codes\phoebe\src\app\test-setup.ts`:

  ```ts
  import '@testing-library/jest-dom/vitest';

  // jsdom ships no matchMedia, but Phase D's useTheme/useMotionPolicy hooks call it
  // at mount — so every test that renders <App /> (this file's smoke test included,
  // once D.16 mounts useTheme) needs a baseline stub. Tests that must DRIVE the
  // media query (useTheme.test.tsx) override this with their own vi.stubGlobal stub.
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    window.matchMedia = ((query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList) as typeof window.matchMedia;
  }
  ```

  (RTL's automatic between-test DOM cleanup is armed by A.7's `globals: true` — it registers on the global `afterEach`. The explicit vitest imports below coexist with globals.)

  Create `c:\Users\dima\Documents\codes\phoebe\src\app\App.test.tsx`. This is a scaffold smoke test proving the jsdom project + RTL + jest-dom wiring works end to end (the canon component tests — FlipCard, TypeIn, ChoiceList, DevPanel — arrive with their components in Phases E and H, per tech.md §13). It stays valid verbatim after Phase D's App rewrite: the new Header still renders the wordmark and the `aria-label="menu"` button, and the matchMedia stub above covers the `useTheme` mount effect:

  ```tsx
  import { describe, expect, it } from 'vitest';
  import { render, screen } from '@testing-library/react';
  import App from './App';

  describe('Stage shell', () => {
    it('renders the wordmark and the menu affordance', () => {
      render(<App />);
      expect(screen.getByText('phoebe.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'menu' })).toBeInTheDocument();
    });
  });
  ```

  Run the app project alone, then the full suite:

  ```
  npx vitest run --project app
  npm test
  ```

  Expected (first command): `Test Files  1 passed (1)` / `Tests  2 passed... ` — actually 1 test with 2 assertions: `Tests  1 passed (1)`. Expected (second command): the `app` project passes its 1 test; the `engine` project reports no test files and **passes** (the `passWithNoTests: true` from A.7 — Phase B removes it). Exit code 0 for both. Commit:

  ```
  git add -A
  git commit -m "test: stage shell smoke test on the jsdom project"
  ```

- [ ] **Task A.20: Bootstrap `scripts/validate-content.ts` (the gate Phase C must replace)**

  tech.md §9's full validator ships with the content in Phase C. Until then `npm run validate:content`, `npm run check`, and `prebuild` need a gate that is honest about the zero-content state — and that **refuses to pass** if content appears without the real validator. Create `c:\Users\dima\Documents\codes\phoebe\scripts\validate-content.ts`:

  ```ts
  // Bootstrap content gate (Phase A). Phase C REPLACES this entire file with the
  // full validator (tech.md §9: zod re-validation, cross-card rules, R2 length
  // budgets, per-category floor table). Until then no content modules exist, so
  // there is nothing to validate — and if content appears while this bootstrap
  // is still here, the gate fails on purpose.
  import { existsSync } from 'node:fs';
  import { resolve } from 'node:path';

  const contentEntry = resolve(import.meta.dirname, '../src/content/index.ts');

  if (existsSync(contentEntry)) {
    console.error(
      'validate-content: src/content/index.ts exists but scripts/validate-content.ts is still ' +
        'the Phase A bootstrap. Replace it with the full validator (tech.md §9, Phase C).',
    );
    process.exit(1);
  }

  console.log('validate-content: no content modules yet (src/content lands in Phase C). 0 cards checked.');
  ```

  Run:

  ```
  npm run validate:content
  ```

  Expected: prints `validate-content: no content modules yet (src/content lands in Phase C). 0 cards checked.` and exits 0. Commit:

  ```
  git add -A
  git commit -m "chore: bootstrap validate-content gate pending the phase C validator"
  ```

- [ ] **Task A.21: Run the full gate and the build-budget check**

  ```
  npm run check
  ```

  Expected: typecheck → lint → test → validate:content, all green, exit 0. This command is the project's definition of "works" (tech.md §14) — every later phase commits only on a green `npm run check`.

  ```
  npm run build
  ```

  Expected: `prebuild` (typecheck + validate:content) passes, then Vite prints the dist table with gzip sizes. Verify against tech.md §12's hard budgets:

  - **Total JS, gzipped ≤ 200 KB** (sum the `gzip:` column for `.js` assets — at this stage expect roughly 60–90 KB; react-dom dominates).
  - **Fonts ≤ 100 KB total woff2** for the latin files actually loaded — confirm via A.18's Network tab if in doubt (two variable files at ~30–45 KB each).

  Record the two numbers in the commit body so regressions are diffable:

  ```
  git add -A
  git commit -m "chore: verify check gate and build budgets" -m "JS gz: <n> KB (cap 200). Latin woff2: <n> KB (cap 100)."
  ```

  (If `git status` shows nothing to commit, skip the commit — the gate run itself was the task.)

- [ ] **Task A.22: Record the real stack & commands in CLAUDE.md**

  In `c:\Users\dima\Documents\codes\phoebe\CLAUDE.md`, replace the entire `## Stack & commands` section (currently "Not yet established…") with tech.md §14's block, npm-adapted:

  ```md
  ## Stack & commands

  Vite 7 + React 19 + TS (strict) + Tailwind v4 + shadcn/ui + motion + zustand + zod.
  npm / Node 22. Engine in `src/engine` is pure TS (no React/DOM/clock/rng/storage
  imports — ESLint-enforced); app shell in `src/app`. See docs/design/tech.md.

  - `npm run dev`              — dev server (dev panel auto-enabled)
  - `npm run build`            — typecheck + content validation + production build
  - `npm run preview`          — serve the production build
  - `npm test`                 — vitest run, both projects (engine: node, app: jsdom)
  - `npm run test:watch`       — vitest watch (TDD loop; engine project is the usual target)
  - `npm run lint`             — eslint (includes engine-boundary rules)
  - `npm run typecheck`        — tsc --noEmit
  - `npm run validate:content` — zod + cross-card checks over all seed cards, count table
  - `npm run check`            — typecheck + lint + test + validate:content. Green before
                                 every commit; this is the definition of "works".
  ```

  Also update the surrounding prose if it still claims "There is no code yet" / "not even a git repo yet" — both are now false; trim those clauses (leave the product-doc guidance intact). Commit:

  ```
  git add CLAUDE.md
  git commit -m "docs: record stack and commands in CLAUDE.md"
  ```

---

### Phase A exit criteria (all must hold)

- `npm run dev` shows the empty Stage shell: wordmark, ≡ glyph, empty body, perch-rail hairline — tokens correct in light AND dark (manual `.dark` class), at desktop AND 400×600.
- `npm test` green (app smoke test passes; engine project passes empty pending Phase B).
- `npm run lint` green — and demonstrably catches all six boundary violations (react import, `window`, `document`, `localStorage`, `Math.random`, `Date.now`) inside `src/engine`/`src/content` (A.10's fixture proved it).
- `npm run check` and `npm run build` green; JS ≤ 200 KB gz, fonts ≤ 100 KB.
- Repo layout matches tech.md §3 for everything that exists so far: `src/styles/index.css`, `src/app/App.tsx`, `src/lib/utils.ts`, `src/components/ui/*`, `scripts/validate-content.ts`, `public/manifest.webmanifest`, `index.html`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `components.json`.
- CLAUDE.md's "Stack & commands" is current.

### Handoffs out of Phase A

- **Phase B (engine):** writes into `src/engine/` under the now-enforced boundary; removes `passWithNoTests` and enables the 95%-lines coverage threshold (A.7 comments mark both spots); exports `STORAGE_KEYS` (tech.md §4.5) — `src/main.tsx` carries the `'phoebe.devmode'` literal until Phase H switches it to the constant.
- **Phase C (content):** replaces `scripts/validate-content.ts` (A.20's bootstrap fails loudly until it does); adds the six `--cat-<id>: var(--cat-N)` alias lines to `src/styles/index.css` when `categories.ts` assigns hues to ux §6's slots.
- **Phase D (shell):** replaces A.16's minimal mount with tech.md §8's boot sequence and builds navigation/menu/theme (`useTheme`) into A.17's skeleton.
- **Phases E + I (card loop & integration):** Phase I mounts the `CardStage` stream container in the empty body; Phase E's `FlipCard` renders inside it and consumes `--flip-duration`, `--flip-ease`, `--draw-gap`, the springs of ux §4, and the type-scale utilities — all from this file (A.11 owns them; no later phase recreates them).
- **Phase F (mascot):** perches on the A.17 footer rail; replaces `public/favicon.svg`'s placeholder at the asset pass.
- **Phase H (devpanel):** lazy-loads behind the `'phoebe.devmode'` flag that A.16 already arms via `?dev=1`.
