# Phoebe v0.5 — Tech Architecture

*Workstream G. Status: DESIGNED — implementation-ready. Owner: tech. Last updated: 2026-06-10 (reconciled per adjudications-2026-06-10.md).*

This document is the build contract for the v0.5 prototype. Other workstreams (content A, gameplay economy B, mascot C, copy D, UX/UI E, paywall F) plug into the schemas, events, and tuning surface defined here. **Precedence note (binding, per the adjudication memo): this doc loses every mechanics conflict.** The schema, scheduler, XP, streak, and sitting sections below are literal transcriptions of [gameplay.md](gameplay.md) §13 and [content.md](content.md) §10 — the architecture treats their decisions as *data, not code*. Where this doc owns a number it is implementation technique only, marked `[G]`.

Locked product decisions respected throughout: neverending stream, zero leave-penalty, no daily deck, no self-rating, mc4 + type-in-by-promotion + breather formats, five-box draws-only shuffle, chain/streak/XP/mascot with restraint, no timers, localStorage-only, no backend, no accounts/payments/extension in v0.5 (but paywall strategy and portability designed in).

---

## 1. Stack

**Confirmed: Vite + React + TypeScript + Tailwind + shadcn/ui.** No challenge. Reasons it is right, not just acceptable:

- No backend, no SSR, no SEO needs → a static SPA. Next.js/Remix would add a server mental model we will never use and *hurt* the extension port (extension popups are file-served SPAs; a Vite SPA build is already 95% of an extension popup build).
- shadcn/ui satisfies the user's explicit preference and gives us owned, editable component source — important because we will bend every component toward sharp-corner monochrome.
- The one genuinely product-specific constraint: **Phoebe runs while the host machine is busy** (an AI agent is compiling/thinking — that's the whole premise). CPU contention is the normal operating condition, not the edge case. This drives the animation and bundle decisions below.

### Pinned choices

| Concern | Decision | Version to pin at scaffold (known-good majors) |
|---|---|---|
| Runtime | Node | 22 LTS (≥22.12, required by Vite 7) |
| Package manager | pnpm | 10.x |
| Build | Vite | 7.x |
| UI | React + react-dom | 19.x |
| Language | TypeScript, `strict: true` | ≥5.8 |
| Styling | **Tailwind v4** (CSS-first, `@tailwindcss/vite`) | 4.1+ |
| Components | shadcn/ui (new-york style, neutral base, CSS vars, **radius 0**) | latest CLI |
| Animation | **`motion` (motion/react) for choreography; raw CSS transform for the flip itself** | 12.x |
| App state | zustand | 5.x |
| Validation | zod (the engine's **only** runtime dependency) | 4.x |
| Tests | Vitest (+ RTL for the thin component layer) | 3.x |
| Icons | `@radix-ui/react-icons` | 1.x |
| Fonts | `@fontsource-variable/spline-sans`, `@fontsource-variable/spline-sans-mono` | latest |

### Tailwind v4, not v3

v4. Three concrete reasons:

1. **Container queries are built in** — the card surface is styled with `@container` units against its stage, not the viewport. That is exactly how a component stays correct at browser-popup size (~400×600) and desktop simultaneously. This is the portability requirement turned into a CSS primitive.
2. CSS-first `@theme` config: our design tokens (monochrome scale, the six category colors) live in one CSS file that the extension/mobile ports can lift wholesale. No `tailwind.config.js` to translate.
3. shadcn/ui has been v4-native since early 2025; there is no compatibility tax anymore.

### Framer Motion vs CSS for the flip

**Split decision, deliberately:**

- **The flip itself is pure CSS** — a `transform: rotateY` transition on a `preserve-3d` container with `backface-visibility: hidden` faces. Flips are a solved CSS problem; the transition runs entirely on the compositor thread, which means it stays 60fps *even when the main thread is busy* — and on this product, the user's machine is by definition under load. A JS-driven 3D flip is a worse version of a free one.
  - Spec: container `perspective: 1200px`; inner wrapper `transition: transform 480ms cubic-bezier(0.2, 0.7, 0.1, 1)`; flip = single class toggle. `will-change: transform` applied on answer-select, removed after `transitionend`. Final easing/duration numbers are `[E-tunable]` — exposed as CSS custom properties `--flip-duration` / `--flip-ease`. **Flip physics are identical for all outcomes** — no reclaim "thunk"; the reclaim's color pulse fires post-reveal as part of the cascade (R13, rendering owned by E).
- **`motion` (the framer-motion successor, imported from `motion/react`) handles choreography**: card draw-in/exit (`AnimatePresence mode="wait"` — exit completes, the stage sits empty, then the draw), the settle spring after a draw, chain counter ticks, mascot reaction transitions. Interruptible exits and springs are miserable in raw CSS and `motion` earns its ~30 KB gz there. Everything it animates is still restricted to `transform`/`opacity` (see §12).
  - **The inhale is structural (R5):** `DRAW_GAP_MS = 600` of genuinely empty stage between exit-complete and draw-start — default 600, dev-panel tunable, **never overlapped**. No `popLayout`, no crossfade between cards, ever. The empty frame is the product's anti-doomscroll signature; the architecture makes it impossible to accidentally optimize away.
- Reduced motion is **binary**: reduction applies when the OS `prefers-reduced-motion` is set OR the manual Settings toggle is on (`Settings.motion = 'reduced'`) — there is no 'full' override of the OS preference. When reduced: flip degrades to a 160ms crossfade; draw/exit become fades; springs become tweens. One `useMotionPolicy()` hook decides; no component checks the media query directly.

---

## 2. Scaffold plan

Scaffold at the **repo root** (this is a single-product repo; `docs/` coexists with the app). Exact sequence:

```bash
# 1. Scaffold (repo is non-empty; choose "Ignore files and continue" at the prompt)
pnpm create vite@latest . --template react-ts

# 2. Tailwind v4
pnpm add tailwindcss @tailwindcss/vite

# 3. Core runtime deps
pnpm add zod zustand motion @radix-ui/react-icons \
  @fontsource-variable/spline-sans @fontsource-variable/spline-sans-mono

# 4. Dev deps
pnpm add -D vitest jsdom @testing-library/react @testing-library/user-event \
  @testing-library/jest-dom @types/node tsx \
  eslint @eslint/js typescript-eslint eslint-plugin-import prettier

# 5. shadcn (after configuring tsconfig paths + vite aliases — CLI reads them)
pnpm dlx shadcn@latest init        # style: new-york, base: neutral, CSS vars: yes
pnpm dlx shadcn@latest add button dialog sheet switch slider tooltip separator scroll-area
```

Config work in the same commit:

- `vite.config.ts`: `@tailwindcss/vite` plugin; aliases `@` → `src`, `@engine` → `src/engine`, `@content` → `src/content`; `test.projects` for the two Vitest projects (§6 of test strategy, see §13).
- `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, matching `paths`.
- `src/styles/index.css`: `@import "tailwindcss";` + `@theme` tokens + `@custom-variant dark (&:where(.dark, .dark *));` + the flip CSS. Set shadcn `--radius: 0rem` — sharp corners are a token, not a per-component override.
- `public/manifest.webmanifest` + `<link rel="manifest">` in `index.html` (R18.4): name `phoebe.`, `display: standalone`, monochrome-appropriate icons, light/dark theme colors. Installability only — **no service worker in v0.5** (§12).
- `eslint.config.js`: flat config + the boundary rules (§3).
- Prettier: defaults, `printWidth: 100`. No bikeshedding.
- `.gitignore` already exists; add `node_modules`, `dist`, `coverage`.

Theme tokens (concrete starting values; workstream E refines):

```css
@theme {
  --font-sans: "Spline Sans Variable", system-ui, sans-serif;
  --font-mono: "Spline Sans Mono Variable", ui-monospace, monospace;
}
:root  { --background: #ffffff; --foreground: #0a0a0a; }
.dark  { --background: #0a0a0a; --foreground: #fafafa; }
/* category accents — the ONLY hues in the app (R13). One per launch category;
   values owned by workstream E. Red does not exist. */
:root  { --cat-words: …; --cat-maps: …; --cat-timelines: …;
         --cat-concepts: …; --cat-wetware: …; --cat-matter: …; }
/* Confidence is NEVER a hue. The five-step ink ramp — unseen hollow · missed 15%
   + hatched (non-color cue) · shaky 35% · solid 60% · settled 100% — is foreground
   opacity + pattern, derived in component CSS. No --conf-* tokens exist. (R13) */
/* No verdict hue exists anywhere in the token set: no --correct, no right/miss color
   (A27). Verdict squares render in ink; the stamp text is the non-color cue. */
```

Dark mode: class strategy on `<html>`, settings-driven (`light | dark | system`), `system` resolved via `matchMedia` listener. Default: `system`.

---

## 3. Repo layout & the portability boundary

**Single package, not a monorepo.** Workspace plumbing buys nothing for a solo prototype. Portability is enforced with an *import boundary* instead; when the extension port actually starts, `src/engine` + `src/content` lift into a workspace package in an afternoon because they will already have zero illegal imports.

```
phoebe/
├─ CLAUDE.md  product-idea-doc.md  docs/
├─ index.html  package.json  vite.config.ts  tsconfig.json
├─ eslint.config.js  components.json
├─ public/                      # favicon, og image, manifest.webmanifest
├─ scripts/
│  └─ validate-content.ts       # build-time content gate (§9), run via tsx
└─ src/
   ├─ engine/                   # ★ THE PORTABLE CORE — pure TS, zero React, zero DOM
   │  ├─ index.ts               # public API barrel; app imports ONLY from here
   │  ├─ types.ts               # all shared types (Card, Progress, …)
   │  ├─ schemas.ts             # zod schemas for cards + persisted state
   │  ├─ economy.ts             # every gameplay constant, one object — gameplay.md §13 verbatim
   │  ├─ rng.ts                 # mulberry32, shuffle, pickWeighted
   │  ├─ boxes.ts               # five-box model: box = f(seen, consecutiveCorrect)
   │  ├─ scheduler.ts           # drawNext: force rule, warm start, lottery, constraints
   │  ├─ sitting.ts             # sitting reducer: answer/flip/next; 30-min resume window
   │  ├─ xp.ts  streak.ts  combo.ts
   │  ├─ answers.ts             # type-in normalization + typo tolerance
   │  ├─ ledger.ts              # derived summaries for the Ledger screen (R3)
   │  ├─ eventlog.ts            # local-first event log, append-only (R18.5)
   │  ├─ entitlements.ts        # isCategoryUnlocked() — paywall seam (F)
   │  ├─ persistence.ts         # StorageAdapter, versioned envelope, load/save
   │  ├─ migrations.ts          # ordered migration registry
   │  └─ *.test.ts              # co-located vitest, node environment
   ├─ content/                  # also React-free; data only
   │  ├─ index.ts               # allCards, cardsByCategory, categories, breathers
   │  ├─ categories.ts          # Category records (six launch categories, content.md §1)
   │  ├─ breathers.ts
   │  ├─ opening.json           # the Opening Run — 15 ids in order, ships as data (content.md §10)
   │  └─ cards/
   │     └─ <category-id>.ts    # one file per category, defineCards(...)
   ├─ app/                      # React shell — the swappable part
   │  ├─ App.tsx  store.ts      # zustand store; ALL mutations route through engine
   │  ├─ events.ts              # tiny pub/sub fanning EngineEvents to UI/mascot
   │  ├─ screens/               # SessionScreen, CategoriesScreen, LedgerScreen, SettingsScreen
   │  ├─ components/            # CardStage, FlipCard, ChoiceList, TypeIn, DriftCard,
   │  │                         # PerchRail (mascot + chain counter), Wordmark
   │  ├─ dev/DevPanel.tsx       # lazy chunk (§10 of this doc)
   │  └─ hooks/                 # useMotionPolicy, useTheme, useKeyboard
   ├─ components/ui/            # shadcn-generated primitives
   ├─ lib/utils.ts              # cn()
   ├─ styles/index.css
   └─ main.tsx
```

### Boundary enforcement (ESLint, fails `pnpm lint`)

```js
// eslint.config.js — the rules that keep the core portable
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
}
```

Three injection rules make the core portable *and* testable, and they are absolute:

1. **No clock** — every engine function that needs time takes `now: number` (epoch ms). (The engine barely wants one anyway: all scheduling is measured in draws, never wall-clock. The sanctioned wall-clock uses are A24's enumeration: the streak day, the 30-minute sitting window, and `firstPlayedAt` for the day-14 export reminder — nothing else touches the clock. Event-log entries record the passed-in `now` as diagnostic metadata only; the scheduler never reads it back.)
2. **No entropy** — every function that needs randomness takes an `Rng`.
3. **No storage** — persistence goes through an injected `StorageAdapter`.

The app shell is the only place that touches `Date.now()`, seeds, and `localStorage`. The future extension popup provides `chrome.storage`-backed adapters and reuses everything else.

### Routing: none (plus the back-button shim)

Views are a store enum (`session | categories | ledger | settings`), not URLs. An extension popup has no meaningful URL bar; building navigation around routes would be anti-portability. The only URL the app reads is the `?dev` flag at boot (§10). No react-router in v0.5.

**The `history.pushState` shim (R20):** entering a sub-view (`categories`, `ledger`, `settings`) pushes one history entry; `popstate` maps back to the store enum. The shim covers all three sub-views. That is the *entire* navigation claim — the browser back button exits a sub-view and nothing more. No deep links, no URL state, no further promises.

---

## 4. Data schema (full TypeScript)

Everything below lives in `src/engine/types.ts` with mirroring zod schemas in `schemas.ts`. Types are the documentation; zod is the runtime gate (content at build time, persisted state at load time). **The card shape is content.md §10, transcribed; the state shape is gameplay.md §13, transcribed.** Field-level deviations are defects.

### 4.1 Categories & cards

```ts
export type CategoryId = 'words' | 'maps' | 'timelines' | 'concepts' | 'wetware' | 'matter';
// The six launch categories are final (content.md §1; adjudication R20 strikes all
// placeholder names). Free pair: words + maps. The engine still treats the id as
// data wherever practical so adding a seventh is a content change, not surgery.

export interface Category {                  // content.md §10 category schema (authored in categories.ts — A6)
  id: CategoryId;
  name: string;             // mono-caps chip text: "WETWARE"
  tier: 'free' | 'premium'; // paywall doc contract (F)
  accent: string;           // CSS var token, e.g. "--cat-wetware" — the ONLY hue source
  preview?: string[];       // exactly 10 hand-ordered card ids — locked categories only
  order: number;            // display order
}

// ONE quiz-card shape. Every quiz card is mc4-based; type-in is a *promotion of
// the same card*, not a separate format. (content.md §2.3 — the old TypeInCard
// interface is deleted per R1.)
export interface QuizCard {                  // content.md §10 canonical card schema
                                             //  (TS-authored, A6 — no cards.json exists)
  id: string;               // "<category>-NNN", zero-padded: "words-014". Stable forever
                            //  — memory keys on it; renaming a card id is a migration.
  category: CategoryId;
  difficulty: 1 | 2 | 3 | 4;                 // D1–D4 ladder (content.md §5)
  prompt: string;           // ≤90 chars (R2, zod-enforced)
  options: [string, string, string, string]; // exactly 4, each ≤36 chars (R2);
                            // shuffled at draw time with the session Rng — authors
                            // never encode position — EXCEPT when `ordered`.
  answerIndex: 0 | 1 | 2 | 3;
  ordered: boolean;         // true → render options in given (ascending) order, no shuffle
  payoff: string;           // ≤140 hard / ≤110 target (R2); mandatory. THE quality bar (A).
  payoff2?: string;         // optional second-tier payoff, shown from the 2nd encounter
                            //  where authored (R17); absent → re-encounter context sub-line (D)
  misconception: boolean;   // a famous wrong belief is among the distractors → scheduler signal
  family: string | null;    // sibling-separation key; global strings, work across categories
  opener?: boolean;         // curated warm-start opener pool (R9, gameplay.md §6.4)
  typein: null | {          // non-null ⇒ type-in *eligible* (promotion rule, §5)
    prompt: string | null;  //  null → reuse mc4 prompt; non-null → inverted recall prompt
    answer: string;         //  ≤12 chars (R2), single canonical token, unambiguous spelling
    accept?: string[];      //  alias list; entries must normalize distinct
  };
  tags?: string[];
  // `source` exists at authoring time only: the validator requires it (no source,
  // no card) and the build STRIPS it from the client bundle (content.md §13).
}

// "drift" on-screen (R15); "breather" is the internal term (content.md §2.4).
// One line on an empty card, micro-label as the only chrome, tap anywhere, no flip,
// no button, no back face. Combo-transparent, zero XP, no memory state — fully
// transparent to the economy. NO attribution field: quoted/attributed breathers
// are banned (R15); house-written only.
export interface BreatherCard {              // content.md §10 breather schema (authored in breathers.ts — A6)
  id: string;               // "still-NNN"
  kind: 'rotator' | 'mirror';
  text: string;             // one line; ≤120 chars [G default — canon per A7]
}

export type Card = QuizCard | BreatherCard;

// The render form is DERIVED at draw time — never stored on the card:
export type RenderForm = 'mc4' | 'typein';
// typein iff card.typein != null AND the card's consecutiveCorrect ≥ 2 (content §2.3).
// Any miss in any form demotes back to mc4 (cc resets to 0). The one cold exception:
// opening.json slot 9 (potassium) carries {"scriptedForm":"typein"}.
```

### 4.2 Per-card memory & the five boxes

```ts
// gameplay.md §13 per-card state, transcribed. EWMA confidence is deleted (R1):
// a card's box is a pure function of one stored counter. Trivially auditable.
export interface CardMemory {
  consecutiveCorrect: number;        // cc — the one counter; box is derived f(seen, cc)
  timesSeen: number;
  timesCorrect: number;
  timesMissed: number;
  lastSeenDraw: number;              // global drawCounter value when last shown
  assignedGap: number | null;        // B1 gap roll, stored at miss time (auditable)
  lastMissSittingId: number | null;  // splits Recover (this sitting) from Reclaim (earlier)
  everSettled: boolean;              // settle bonus fires once, ever
  reclaimCount: number;
  recoverCount: number;
}

export type Box = 'B0' | 'B1' | 'B2' | 'B3' | 'B4';
export function boxFor(m: CardMemory | undefined): Box;
// B0 Unseen: never answered · B1 Missed: seen, cc = 0 · B2 Shaky: cc = 1 ·
// B3 Solid: cc = 2 · B4 Settled: cc ≥ 3.
// Transitions: correct → cc++. Wrong → cc = 0 — full drop to B1 from anywhere,
// INCLUDING B4. First-try correct lands in B2 (skips Missed). Box is never stored,
// always computed. The word is Settled, not Mastered.
```

### 4.3 Progress — one persisted object, sittings included

```ts
// gameplay.md §13 global state, transcribed, plus the paywall pool counters
// (gameplay §12: "gameplay state, persisted alongside shuffle state") and the
// one-time beat flags the adjudicated special cards need.
//
// THE SITTING LIVES HERE, IN LOCALSTORAGE — sessionStorage is deleted (R1).
// A sitting is a run of activity with gaps ≤ 30 minutes (SITTING_GAP_MIN);
// closing the tab and returning within 30 minutes resumes the same sitting AND
// combo. Zero leave-penalty, honored literally.
export interface Progress {                  // persisted: localStorage 'phoebe.progress'
  // — stream position —
  drawCounter: number;                       // global; ALL scheduling is measured in draws
  sittingId: number;
  lastActivityAt: number;                    // epoch ms — the 30-min sitting window
  sittingQuizCardCount: number;              // drives the card-30 leave-nudge
  combo: number;                             // renders as "chain ×n" at ≥3 (R6/R11)
  breatherCountdown: number;                 // quiz cards until next drift (re-rolled 10–14)
  nudgeShownThisSitting: boolean;
  // — economy —
  xp: number;                                // level is DERIVED from xp, never stored
  streak: number;
  bestStreak: number;
  lastActiveDay: string | null;              // local-time 'YYYY-MM-DD'
  graceUsedOn: string | null;                // 'YYYY-MM-DD' of the bridged day
  lifetimeReclaims: number;                  // THE headline stat of the entire app
  lifetimeAnswers: number;
  longestCombo: number;
  // — memory —
  cards: Record<string, CardMemory>;         // keyed by card id; sparse (only seen cards)
  openingRunIndex: number | null;            // 0–14 during the Opening Run; null after
  focusCategory: CategoryId | null;          // the Focus pin (gameplay §2.5; in §13's schema, ratified A5)
  previewsDrawn: Partial<Record<CategoryId, number>>;  // one-time pools, locked categories
  // — one-time beats (R7/R15/R18 special cards + voice §8's one-time strings;
  //   each fires exactly once, ever) —
  oneTime: Partial<Record<
    'firstCorrectTeach' | 'firstMissTeach' | 'firstDriftTeach' | 'firstPinLine' |
    'fallbackNotice' | 'graceDisclosure' | 'chainCaption' |
    'ritualInterstitial' | 'saturationCard' | 'exportReminder', true>>;
  // chainCaption = ux §8's "it counts. quietly." — fires the first time the chain
  // reaches ×3, which may be during the Opening Run OR after it (hence persisted).
  firstPlayedAt: number | null;              // day-14 export reminder anchors here
                                             //  (R18.3; sanctioned clock use — A24)
  // — in-flight card (so a mid-card reload within the sitting renders identically) — [G]
  live: { seed: number; currentCardId: string | null;
          optionOrder: number[] | null; phase: 'front' | 'revealed' } | null;
}
```

Size sanity: 240 cards × ~150 bytes of JSON state ≈ 36 KB worst case. localStorage's ~5 MB is two orders of magnitude away. Non-issue, checked.

### 4.4 Settings & entitlements

```ts
export interface Settings {                 // persisted: 'phoebe.settings'
  theme: 'light' | 'dark' | 'system';       // default 'system'
  motion: 'system' | 'reduced';             // default 'system'. BINARY: effective
                                            //  reduction = OS prefers-reduced-motion OR
                                            //  the manual 'reduced' toggle. No 'full'
                                            //  value — the OS pref is joined, never overridden.
  sound: 'on' | 'off';                      // default 'off'; flag exists so a future
}                                           //  flip-thock doesn't need a migration
// Settings.enabledCategories is DELETED (R1/R4): per-category toggles do not exist
// in v0.5. The single Focus pin (Progress.focusCategory) is the only stream filter.

export interface Entitlements {             // persisted: 'phoebe.entitlements'
  plan: 'free' | 'plus';                    // v0.5 default: 'free' (R1). The dev-panel
}                                           //  toggle is the only "subscriber" in v0.5.
// 'plus' survives ONLY as this internal plan-enum; the user-facing offer name is
// "Full Deck" everywhere (R6, paywall.md canon).
// engine/entitlements.ts
export function isCategoryUnlocked(cat: Category, e: Entitlements): boolean;
// Locked categories still contribute their remaining preview cards to tile-initiated
// preview play (paywall.md §4); the stream itself draws free categories only on 'free'.
```

Keeping entitlements in its own tiny persisted object means the future accounts system replaces *one read*, not a migration of `Progress`.

### 4.5 Persistence envelope, keys, migrations

```ts
export interface Envelope<T> { v: number; updatedAt: number; data: T }

export const STORAGE_KEYS = {
  progress: 'phoebe.progress',          // localStorage — includes the sitting block
  settings: 'phoebe.settings',          // localStorage
  entitlements: 'phoebe.entitlements',  // localStorage
  events: 'phoebe.events',              // localStorage — local-first event log (R18.5)
  devMode: 'phoebe.devmode',            // localStorage
  devTuning: 'phoebe.dev.tuning',       // localStorage
} as const;
// 'phoebe.session' (sessionStorage) is deleted (R1). Nothing ephemeral remains:
// the sitting must survive a tab close to honor the 30-minute resume window.

export const PERSIST_VERSION = 1;       // single version for all envelopes

// Async by design: localStorage wraps in resolved promises today;
// chrome.storage.local (genuinely async) drops in for the extension port.
export interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

// migrations.ts — ordered registry, each step moves v → v+1
export interface Migration { from: number; migrate(data: unknown): unknown }
export const PROGRESS_MIGRATIONS: Migration[] = [
  // Worked example for when v2 lands (e.g. adding per-card 'suspended'):
  // { from: 1, migrate: (d) => ({ ...(d as ProgressV1),
  //     cards: mapValues((d as ProgressV1).cards, c => ({ ...c, suspended: false })) }) },
];

export async function loadProgress(s: StorageAdapter, now: number): Promise<Progress>;
export async function saveProgress(s: StorageAdapter, p: Progress, now: number): Promise<void>;
// loadX never throws. Pipeline: read → JSON.parse → run pending migrations in order
// → zod-parse the result. ANY failure: copy the raw blob to
// `${key}.corrupt-${now}` (forensics), return defaultProgress(). The app always boots.
```

Write strategy: the store subscribes to its own changes and schedules a save **debounced at 250 ms**, plus an immediate flush on `visibilitychange → hidden` and `pagehide`. The user can slam the tab shut mid-flip and lose at most a quarter-second of state.

### 4.6 The local event log (R18.5)

```ts
// eventlog.ts — local-first, append-only, capped ring buffer (default ≈2,000 entries
// [G — canon per A7]).
// Never sent anywhere; no network code exists. Dev-panel readable; included in the
// JSON export. Powers honest tuning later.
export type LogEvent =
  | { t: number; type: 'sitting-start'; sittingId: number; returnGapMin: number | null;
      reclaimsAvailable: number }            // reclaim-availability at sitting start
  | { t: number; type: 'sitting-end'; sittingId: number; cards: number }
  | { t: number; type: 'preview-start'; category: CategoryId; remaining: number };
```

---

## 5. Engine API surface

The engine is a **functional core**: pure functions over immutable state. No classes, no internal mutable singletons, no event emitter inside the core — `submitAnswer` *returns* events; the app shell fans them out. `src/engine/index.ts` re-exports exactly this surface; the app imports nothing deeper.

```ts
// ───────── rng.ts ─────────
export type Rng = () => number;                       // uniform [0, 1)
export function createRng(seed: number): Rng;         // mulberry32 (32-bit, 4 lines, fast)
export function seedFromString(s: string): number;    // FNV-1a — '?seed=banana' works
export function randInt(rng: Rng, min: number, max: number): number;  // inclusive
export function shuffle<T>(rng: Rng, items: readonly T[]): T[];       // Fisher–Yates, copies
export function pickWeighted<T>(rng: Rng, items: readonly T[],
                                weight: (item: T) => number): T;

// ───────── boxes.ts ─────────
export function boxFor(m: CardMemory | undefined): Box;          // §4.2 — pure, 3 lines
export function renderFormFor(card: QuizCard, m: CardMemory | undefined,
                              scripted?: RenderForm): RenderForm;
// 'typein' iff card.typein != null && (m?.consecutiveCorrect ?? 0) >= TYPEIN_PROMOTE_AT_CC.
// scripted overrides (Opening Run slot 9 only).

// ───────── economy.ts ─────────
export interface Economy { /* every constant in §6's table */ }
export const DEFAULT_ECONOMY: Economy;
// gameplay.md §13 verbatim + the adjudicated extensions (R5/R11/R16). Deep-merged
// with dev-panel overrides at boot. Workstream B edits this one file (or live-tunes
// in the panel); no gameplay constant is allowed to live anywhere else.

// ───────── scheduler.ts ─────────
export interface DrawContext {
  pool: readonly QuizCard[];           // after Focus-pin + entitlement filtering
  breathers: readonly BreatherCard[];
  progress: Readonly<Progress>;
  economy: Economy;
}
export function drawNext(rng: Rng, ctx: DrawContext):
  { card: Card; form: RenderForm; progress: Progress };
// Full algorithm in §6. Exposed pieces for distribution tests:
export function eligibleBoxes(ctx: DrawContext): Box[];
export function gapFor(box: Box, m: CardMemory, eco: Economy): number;

// ───────── sitting.ts ─────────
export function touchSitting(p: Progress, now: number, rng: Rng, eco: Economy): Progress;
// now − lastActivityAt ≤ SITTING_GAP_MIN minutes → same sitting (combo intact).
// Longer → new sittingId; combo, sittingQuizCardCount, nudgeShownThisSitting reset;
// breatherCountdown re-rolled; NOTHING ELSE is touched. Nothing decays while you're gone.

export type Answer =
  | { kind: 'choice'; optionIndex: number }
  | { kind: 'typein'; text: string }     // empty/whitespace text = the give-up path:
                                         // flips, counts as a miss (R14). The "Reveal
                                         // (counts as a miss)" button submits exactly this.
  | { kind: 'breather' };                // tap-through acknowledge, nothing more

export type EngineEvent =
  | { type: 'answered'; cardId: string; correct: boolean; form: RenderForm;
      fuzzyMatched: boolean }                            // true iff a type-in graded correct ONLY
                                                         //  via Damerau–Levenshtein ≤1 (never exact,
                                                         //  always false for mc4/breathers) — the UI's
                                                         //  signal for voice §5.3's near-miss sub-line
                                                         //  at arbitration rank 5 (voice §8)
  | { type: 'xp'; amount: number; total: number }      // amount = the FULL stacked sum —
                                                       //  the UI renders it whole (R20)
  | { type: 'level-up'; level: number }
  | { type: 'chain'; value: number }                   // every correct; UI shows at ≥ comboShowAt
  | { type: 'chain-broken'; was: number }              // drives the CHAIN_FADE_MS fade ONLY —
                                                       //  zero copy, ever (R11)
  | { type: 'streak-extended'; days: number }          // first qualifying answer of a new day
  | { type: 'recovered'; cardId: string }              // correct on B1, missed THIS sitting —
                                                       //  stamps RECOVERED., the 4th fixed stamp
                                                       //  (A1), with the full stacked tick
  | { type: 'reclaimed'; cardId: string }              // correct on B1, missed an EARLIER sitting
  | { type: 'settled'; cardId: string };               // reached B4 for the first time, ever

export interface Outcome {
  correct: boolean | null;             // null for breathers
  correctAnswer: string | null;        // canonical answer for the back face
  payoff: string | null;               // payoff2 substituted from 2nd encounter where authored
  xpGained: number;
  events: EngineEvent[];               // ordered; the mascot's entire input signal (tiers T1–T4, C)
}

export function submitAnswer(p: Progress, card: Card, form: RenderForm, answer: Answer,
                             now: number, rng: Rng,
                             eco: Economy): { progress: Progress; outcome: Outcome };
// The one entry point for the loop's beat. Composes: answers.ts grading
// (matchTypeIn's 'fuzzy' grade propagates to the answered event's `fuzzyMatched`
// flag; economy-identical to 'exact') → cc/box
// transition → Recover/Reclaim detection (lastMissSittingId vs sittingId) → settle
// bonus (everSettled flips once) → combo → xp → streak → B1 gap roll on a miss
// (B1_EARLY 6–12, or B1_LATE 15–25 when the miss lands after quiz card
// LATE_MISS_AFTER_CARD (8) of the sitting — card 9 on; R16, names per A4)
// → stats counters → events.
// Pure: same inputs, same outputs, always.

// ───────── answers.ts ─────────
export function normalizeAnswer(s: string): string;
// NFKC → lowercase → strip diacritics (NFD, drop \p{M}) → collapse whitespace →
// trim → strip surrounding quotes/trailing '.' — "  Bogotá. " === "bogota"
export type TypeInMatch = 'exact' | 'fuzzy' | 'none';
export function matchTypeIn(input: string, t: NonNullable<QuizCard['typein']>,
                            eco: Economy): TypeInMatch;
// NOT a bare boolean — the UI must know when a match was forgiving. 'exact':
// normalized match against answer + accept[]. 'fuzzy': for answers ≥5 chars only,
// Damerau–Levenshtein distance ≤1 (transposition counts as one edit) — NEVER for
// short/symbol answers — "K" must be "K" (content §2.3). Both grade correct;
// 'fuzzy' additionally sets `fuzzyMatched: true` on the 'answered' event, which
// drives voice §5.3's near-miss sub-line ("Close enough. We're not monsters.")
// at sub-line arbitration rank 5 (voice §8). Typo forgiveness is honest: we're
// testing memory, not typing. [B-tunable]

// ───────── xp.ts ─────────
export interface XpBreakdown { base: number; reclaim: number; recover: number;
                               settle: number; chain: number; total: number }
export function xpForAnswer(args: {
  form: RenderForm; boxBefore: Box; correct: boolean;
  isReclaim: boolean; isRecover: boolean; settledNow: boolean; comboAfter: number;
}, eco: Economy): XpBreakdown;
// gameplay.md §4, transcribed: correct MC 10 / type-in 15; correct on B4 half-pays
// 5 / 8; wrong 2; Reclaim +15; Recover +5; settle bonus +10 (once, ever);
// chain bonus +2 (≥3) / +5 (≥10), HARD CAP +5 flat forever, computed on the
// post-answer combo. Max single card: type-in reclaim at full chain = 15+15+5 = 35.
// Deterministic and monotonic — no lucky drops, ever.
export function levelForXp(xp: number, eco: Economy): number;
// Cumulative XP to reach level L = 80 × (L−1)², for L ≤ 20. Past 20: flat +3,000
// per level, forever. (gameplay.md §5.1 — the linear curve is deleted, R1.)
// Titles: 1–20 authored (voice.md); past 20 procedural every 5 levels (R18.6, voice owns rule).
export function levelProgress(xp: number, eco: Economy):
  { level: number; into: number; needed: number };

// ───────── streak.ts ─────────
export function localDayKey(now: number): string;          // local tz, 'YYYY-MM-DD'
export function updateStreak(p: Progress, now: number):
  { progress: Progress; extended: boolean };
// A day counts at ≥1 quiz answer (right or wrong; breathers don't count).
// WEEKEND-AWARE (R10): Saturday/Sunday absences never break the streak —
//   missedWeekdays = count of Mon–Fri days strictly between lastActiveDay and today.
//   0 → streak+1 (same day: no-op) · 1, with grace available → streak+1, grace
//   consumed (graceUsedOn = the bridged day) · otherwise → streak = 1.
//   graceAvailable: graceUsedOn is null or ≥8 days old (1 per rolling 7, weekdays only).
// Never purchasable, no funeral, break is silent. bestStreak kept forever.
// Travel/timezone jumps resolve to the local clock; documented quirk, not a bug.

// ───────── combo.ts ─────────
export function updateCombo(combo: number, correct: boolean | null): number;
// correct → +1 · wrong → 0 · breather/level-up/nudge (null) → unchanged — silence
// has no score. Renders as "chain": invisible below comboShowAt (3, fixed —
// R12); milestones CHAIN_MILESTONES = [5,10,20,50,100] (R11/A4); mascot perk
// reactions at ×5/×10, the sally at ×20/×50/×100 (A4); break = one CHAIN_FADE_MS
// (600ms) fade, zero copy.

// ───────── ledger.ts ─────────
export interface LedgerSummary {
  reclaimed: number;                   // lifetime — THE headline stat, above level/streak
  level: number; xpInto: number; xpNeeded: number;
  streak: number; bestStreak: number;
  deckShape: Record<CategoryId, Record<Box, number>>;   // the five-step ink ramp data
  perCategory: Record<CategoryId, { met: number; settled: number; total: number }>;
                                       // honest collector fuel: "settled 31 / 50" (R3)
  cardsMet: number; answers: number; settledTotal: number; longestRun: number;
  rematchesWaiting: number;            // gap-eligible B1 cards from previous sittings
}
export function summarizeLedger(p: Progress, allCards: readonly QuizCard[],
                                categories: readonly Category[]): LedgerSummary;
// The Ledger renders this and only this. NO accuracy %, NO days-with-phoebe,
// NO calendars, NO time-spent — not computed, not stored as aggregates, so they
// cannot leak into the UI later (R3). Pure → fully unit-tested; the extension's
// mini-ledger reuses it untouched.
```

---

## 6. Scheduler design (gameplay.md §2, transcribed)

All scheduling is measured in **draws** (`drawCounter`), never wall-clock time. Nothing decays while you're gone; nothing is ever "overdue" in calendar terms. The wall-clock recency factor and the 4-band weighted shuffle are deleted (R1).

**Eligibility gaps** (draws since `lastSeenDraw`):

| Box | Gap |
|---|---|
| B0 | none — new cards always eligible |
| B1 | **rolled uniformly at miss time and stored** (`assignedGap`): `B1_EARLY` 6–12, or **`B1_LATE` 15–25 when the miss landed after quiz card `LATE_MISS_AFTER_CARD` (8) of the sitting** — i.e. card 9 on (R16 — lands a designed fraction of misses cross-sitting; names per A4) |
| B2 | 25 |
| B3 | 70 |
| B4 | 200 |

**`drawNext` order of operations:**

1. **Opening Run.** While `openingRunIndex != null`, play `opening.json` in order (15 slots; slot 10 is a breather; slot 9 is the scripted cold type-in). B1 gaps from the run's designed misses tick normally but may not interrupt the run. **Post-run pickup (first post-run draw only):** the draw immediately after the run prefers a gap-eligible B1 card from the run's designed misses, warm-start-style — overrides the lottery once, then normal order resumes; a no-op if no such card exists; the fire is logged in the draw trace (§10). This is what puts the user's first Recover on schedule by rule rather than lottery luck (gameplay §2.2 step 3 / §2.4).
2. **Filter** the pool by the Focus pin and entitlements (locked categories contribute only their remaining preview cards, via tile-initiated preview play — paywall.md §4).
3. **Force rule (safety net):** if any B1 card has waited > `FORCE_B1_MULTIPLIER ×` its `assignedGap`, draw the oldest such card now. Fires at most once per `FORCE_B1_MIN_SPACING` draws — misses must not rot, but a comeback sitting is never all-misses.
4. **Warm start (first draw of a sitting only):** (a) a gap-eligible B1 card from a *previous* sitting if one exists, else (b) a card from the curated opener pool (`opener: true`); prefer mc4 over type-in for the opening beat. Overrides the lottery. (No hidden difficulty manipulation beyond this disclosed rule — R9.)
5. **Breather interleave:** when `breatherCountdown` hits 0, draw an unrecent breather and re-roll the countdown at `randInt(10, 14)` quiz cards. Never the first card of a sitting; never consecutive; **never immediately after a wrong answer**; **deferred while combo ≥ 4** (slots in after the run breaks, displaced one further by the never-after-a-miss rule). Cadence is blind to performance, full stop (R15).
6. **Lottery:** a box is *eligible* if it holds ≥1 off-gap card. Sample a box by weight, renormalized over eligible boxes only — renormalization does the era-shaping for free (day one is naturally new-heavy; a mature deck is naturally review-heavy):

   | Box | Weight |
   |---|---|
   | B0 Unseen | 35 |
   | B1 Missed | 25 |
   | B2 Shaky | 20 |
   | B3 Solid | 12 |
   | B4 Settled | 8 |

7. **Within-box pick:** B1–B4 pick uniformly among the **`WITHIN_BOX_TOP_K` (3) most-overdue** eligible cards (overdue = draws since seen ÷ gap) — except in B1, where **missed misconception cards sort first among the top-K** (`MISCONCEPTION_B1_PRIORITY`, R16: correcting a belief outranks teaching a fact). B0 cards come in **authored order**: pick a category uniformly among categories holding unseen cards (respecting the category constraint), then take that category's next authored card.
8. **Constraints** (precedence: hard floors > forced picks > soft constraints; soft constraints resample once, then allow — never fight the math twice):
   - **Hard:** same card never within `SAME_CARD_FLOOR` (5) draws; same `family` never within `FAMILY_FLOOR` (5) draws (R16).
   - **Soft:** max 2 consecutive cards from one category (suspended under a Focus pin); never two type-in renders in a row.
9. **Fallback — the stream never stalls:** if no box has an eligible card (small pinned pools, fully settled decks), draw the highest overdue ratio. Degrades gracefully into a spaced round-robin; the UI notes it once, ever (`oneTime.fallbackNotice`). All-settled pinned category: fallback + B4 half-pay — playable, calm, not an XP fountain.

The **leave-nudge** is dealt at quiz card `LEAVE_NUDGE_AT_CARD` (30) of a sitting, once per sitting. There is no card-60 nag.

**Constants (`DEFAULT_ECONOMY` — gameplay.md §13, transcribed key-for-key in §13's order; one name and one value per constant):**

```ts
BOX_WEIGHTS          = { B0: 35, B1: 25, B2: 20, B3: 12, B4: 8 }
GAPS_DRAWS           = { B1_EARLY: [6, 12],       // misses at quiz cards 1–8 of a sitting
                         B1_LATE:  [15, 25],      // misses after card 8 — lands cross-sitting (R16; name per A4)
                         B2: 25, B3: 70, B4: 200 }// B1 rolled at miss time, stored
LATE_MISS_AFTER_CARD = 8                          // late window = misses AFTER this quiz-card index (A4)
MISCONCEPTION_B1_PRIORITY = true                  // missed misconception cards sort first in B1's top-K (R16)
WITHIN_BOX_TOP_K     = 3                          // pick among K most-overdue
SAME_CARD_FLOOR      = 5                          // hard anti-repeat, in draws
FAMILY_FLOOR         = 5                          // hard sibling separation (R16)
MAX_SAME_CATEGORY    = 2                          // consecutive, soft (resample once)
FORCE_B1_MULTIPLIER  = 2                          // force if waited > 2× assignedGap
FORCE_B1_MIN_SPACING = 5                          // draws between forced picks
XP = { correctMC: 10, correctTypeIn: 15,
       settledMC: 5, settledTypeIn: 8,
       wrong: 2, reclaim: 15, recover: 5, settleBonus: 10,
       comboLow: 2, comboHigh: 5,                 // ≥3 / ≥10, hard cap 5
       comboShowAt: 3, comboHighAt: 10 }          // comboShowAt fixed at 3 (R12)
LEVEL_CURVE          = { coeff: 80, exponent: 2, tailDelta: 3000, tailStart: 20 }
PROCEDURAL_TITLE_EVERY = 5                        // past L20: mono-voice titles every 5 levels (R18.6)
SITTING_GAP_MIN      = 30                         // minutes; localStorage-persisted
BREATHER_GAP         = { min: 10, max: 14 }       // quiz cards, uniform jitter
BREATHER_DEFER_AT_COMBO = 4
LEAVE_NUDGE_AT_CARD  = 30                         // quiz cards, once per sitting
STREAK_GRACE_WINDOW  = 7                          // rolling days, 1 grace (weekdays only)
STREAK_WEEKEND_EXEMPT = true                      // Sat/Sun absences never break the streak (R10)
CHAIN_MILESTONES     = [5, 10, 20, 50, 100]       // R11/A4; mascot perk at ×5/×10, sally at ×20/×50/×100
CHAIN_FADE_MS        = 600                        // the single break-fade constant (R11)
MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]
DRAW_GAP_MS          = 600                        // the inhale — never overlapped (R5)
// — content extension, not in gameplay §13 —
TYPEIN_PROMOTE_AT_CC = 2                          // content.md §2.3 promotion threshold
```

All constants are dev-panel editable. The scheduler is ~100 lines of pure code and is the most heavily tested module in the repo (§13).

What this is *not*: an SRS. No due dates, no intervals, no ease factors, nothing decays while you're away, nothing is ever "overdue". The product promise — start/stop anytime, zero leave-penalty — is enforced by the absence of any time term in the math at all: scheduling is draws-only, and the only sanctioned gameplay clocks are A24's enumeration: the streak day, the sitting window, and `firstPlayedAt` (the day-14 export reminder). Honest by construction, and auditable: the gap roll is stored, the draw reasoning is loggable (§10).

---

## 7. Deterministic randomness

- Generator: **mulberry32** — 32-bit, ~4 lines, passes the statistical tests that matter at our scale, and trivially portable.
- **Every** random act flows through an explicitly passed `Rng`: box lottery, within-box picks, option shuffling, B1 gap rolls, breather spacing. `Math.random` is ESLint-banned in `src/engine` and `src/content` (§3).
- The session seed: `Date.now() >>> 0` by default (app shell's job), or pinned via `?seed=42` / `?seed=banana` (`seedFromString`) / the dev panel. The active seed is stored in `Progress.live` and displayed in the dev panel — any odd scheduling moment is reproducible by copying one number.
- Option order for an mc4 render derives from the session Rng at draw time and is recorded in `Progress.live.optionOrder`, so a mid-card reload renders the identical card. `ordered: true` cards skip the shuffle and render ascending.
- Tests run on fixed seeds with golden expectations; distribution tests run 10k draws on a seed and assert box frequencies within tolerance (§13).

---

## 8. App shell architecture

- **One zustand store** (`src/app/store.ts`). It holds `{ progress, settings, entitlements, currentCard, renderForm, lastOutcome, view, devMode }`. Every gameplay mutation is a thin action that calls an engine function with `(now, rng, economy)` injected and writes the returned state back. The store contains **zero game logic** — if a reviewer finds an `if (correct)` in `store.ts` deciding anything beyond presentation, that's a defect.
- **Events**: `submitAnswer`'s `outcome.events` are pushed through `src/app/events.ts` (a 20-line typed pub/sub). Subscribers: the mascot (its entire behavioral input — workstream C maps the `EngineEvent` union to reaction tiers T1–T4), the chain counter, the level-up card trigger, the event log. This decouples mascot work from gameplay work completely.
- **Boot sequence** (`main.tsx`): create adapters → `await` the `load*` calls → `touchSitting(now)` → hydrate store → resolve theme class → render. One awaited paint, no flash of default state, no loading spinner (localStorage reads are ~1 ms; the await is for the adapter interface, not actual latency).
- **Views**: `view: 'session' | 'categories' | 'ledger' | 'settings'` in the store, plus the `history.pushState` shim covering all three sub-views (§3). The app opens directly into `session` — the product is the card, not a menu. **CategoriesScreen** is a first-class quiet page (ux.md §2/§9): the tile grid + MIX row driving the focus/MIX play model (`Progress.focusCategory`), where a locked-tile tap deals a preview card immediately (paywall.md §4) — the primary paywall entry surface. The stats page is named **Ledger** everywhere, including the codebase (R3).
- **The card stage**: `CardStage` renders a fixed-aspect card surface sized with container-query units, designed at ~360 px max measure. The dev panel's **popup frame** toggle wraps the entire app in a 400×600 frame — the extension-size constraint is testable from day one, not discovered at port time.
- **The perch rail** (R12): the entire persistent session chrome is one component — a 1px full-width hairline, Phoebe at the left end (40px; 32px in the popup frame), chain counter at the right end. Bird, rule, number. The keyboard hint may share the rail's right side during the first 10 cards only. Mascot timing budget is mascot.md §11's: reactions start +150ms after reveal, complete ≤1200ms; idle blink 3–8s.
- **Copy-card** (R18.1): a small affordance on the card back; `navigator.clipboard.writeText` of a clean text snippet — no scores, no streaks, no links. Plain text only, exactly what's on the card. The retell impulse gets a button. The snippet template is voice.md §5.11's, **verbatim**:

  ```
  {prompt}
  {answer}

  {payoff}

  phoebe.
  ```

  The `{payoff}` slot carries **the single payoff that was displayed on this flip**: where `payoff2` was shown (2nd+ encounter, authored — R17), it *substitutes* for `payoff` — the snippet never carries both. Worked example:

  ```
  The word 'quarantine' literally means…
  forty days

  Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries.

  phoebe.
  ```
- **Shell-dealt non-quiz cards** (R4/R9/R18): the post-Opening-Run ritual interstitial, the free-pool saturation card (fires when every free card has `timesSeen ≥ 1`), and the day-14 export reminder (fires when `now − firstPlayedAt ≥ 14 days` — a sanctioned clock use, A24) are dealt by the shell as non-quiz cards using the one card grammar (ux.md §11), each gated by its `Progress.oneTime` flag. The **welcome-back card** (R9; ux.md §11, voice.md §5.9, gameplay.md §6.4) is on this list too but is **repeatable, not oneTime-gated**: trigger = ≥7 local days between `lastActiveDay` and today, dealt **before the warm-start first draw** of the sitting; the absence count renders as quiet system copy, never an accusation. All of these: zero XP, combo-transparent, no memory state — like breathers.
- **Error boundary** (brand voice, workstream D may rewrite): headline “Something broke.” body “Not your brain — the app. Your progress is safe.” button “Pick the cards back up”. The handler re-reads persisted state; because `load*` never throws (§4.5), recovery is one click.

---

## 9. Content pipeline

**Authoring format: TypeScript files, not JSON — but the record shape is content.md §10's canonical schema, byte for byte** (ratified canon — A6; `opening.json` is the one literal JSON artifact; no `cards.json` exists at any stage). One file per category in `src/content/cards/`, plus `breathers.ts`; the Opening Run ships as data in `opening.json` (15 ids in order; slot 10 a breather id; slot 9 carries `{"scriptedForm":"typein"}`). TS gives authors (mostly Claude) autocomplete against the schema, inline comments for fact-check notes, and literal-type validation while typing — JSON has none of that and we'd lose comments.

```ts
// src/content/cards/words.ts  (shape per content.md §10, canonical)
import { defineCards } from '../define';

export default defineCards('words', [
  {
    id: 'words-001',
    difficulty: 1,
    prompt: "The word 'quarantine' literally means…",
    options: ['forty days', 'clean room', 'four walls', 'quiet place'],
    answerIndex: 0,
    ordered: false,
    payoff: 'Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries.',
    misconception: false,
    family: null,
    typein: null,
    opener: true,
    tags: ['etymology'],
    source: "OED 'quarantine'; Venetian quarantena; 1377 Ragusa ordinance",
  },
  // …
]);
```

- `defineCards(categoryId, cards)` zod-parses **at module init in dev** — a malformed card fails the next hot reload, not a later build.
- **Build-time gate**: `scripts/validate-content.ts` (run via `tsx`, wired into `pnpm validate:content`, `pnpm check`, and `prebuild`) re-validates everything plus cross-card rules zod can't see locally:
  - globally unique ids; quiz ids match `^[a-z]+-\d{3}$` and their category prefix; breather ids match `^still-\d{3}$`
  - exactly 4 options, exactly 1 correct; options distinct from each other (case/whitespace-insensitive); no negated stems, no all/none-of-the-above *(string heuristics, advisory)*
  - **length budgets (R2, verbatim): prompt ≤ 90 · option ≤ 36 · payoff ≤ 140 hard (warn > 110 target) · type-in answer ≤ 12** · breather ≤ 120 `[G — canon per A7]` — popup-size text budgets, enforced, not vibes
  - `typein.accept` entries normalize to distinct values; no accept entry equals another option
  - **length parity** *(content.md §4 lint)*: per category, the correct answer is the longest option on ≤ 25% of cards
  - **numeric spreads** *(content.md §4 lint)*: magnitude cards ≥ 2× apart, `ordered: true` options actually ascending
  - `family` keys used by ≥ 2 cards (a singleton family is a typo); ≤ 1 misconception distractor flagged per card
  - `preview` lists: exactly 10 valid ids, locked categories only, no duplicates; `opening.json`: 15 slots, all ids exist, slot constraints hold; the opener pool (`opener: true`) is non-empty
  - every card has a `source`; the build **strips `source` from the client bundle**
  - prints a per-category count table vs. the volume plan and **fails if any category is under its floor**. **v0.5 floors (R17): WORDS 40 · MAPS 40 · TIMELINES/CONCEPTS/WETWARE/MATTER 18 each (~152 quiz cards) + 24 breathers**, drafted at ~250 for the cull. The backfill to 240 is a launch-blocking commitment for v1.0 — the floors are data the validator reads, so raising them is a one-line change.
- **Loading: static import, no lazy loading.** ~150 cards ≈ 60–80 KB of source ≈ **15–25 KB gzipped** — cheaper than the machinery to lazy-load it, and it makes the app fully offline-capable by default (relevant: idle moments often coincide with flaky hotel/conference wifi). `src/content/index.ts` exports `allCards`, `cardsByCategory`, `categories`, `breathers`, `opening`.
- Content carries **no styling, no JSX, no markdown** in v0.5 — plain strings only. If workstream A needs emphasis later, we add a constrained inline notation behind a schema version bump, not HTML.

---

## 10. Dev panel

- **Gating**: always available when `import.meta.env.DEV`. In production builds: visiting `?dev=1` sets `localStorage['phoebe.devmode'] = '1'` (and `?dev=0` clears it) — the URL flag is a **flag-setter only**, not an entry point. **Entry points (the complete set, per ux.md §2/§13 and voice.md §5.15):** `Ctrl+.` toggles the panel; tapping the Settings version string five times (which also sets the flag and reveals the persistent `developer` row in Settings); and the menu's `DEV` row when the flag is set. **No rail chrome:** the perch rail stays bird + rule + number (R12) — no wrench icon, no dev affordance there, ever; the first-10-cards keyboard hint is the rail's only disclosed exception. The panel is a **lazy chunk** (`React.lazy`) mounted only when the flag is set — regular users never download or parse it.
- **Surface**: a shadcn `Sheet` sliding from the right, monospace, deliberately undesigned. Sections (the canon list per R19 — this doc's sections + gameplay's auto-player + read-only per-card state):

| Section | Controls |
|---|---|
| Seed & clock | show/copy session seed; set seed + restart sitting; `now` offset in hours/days (streak/grace/weekend cases without waiting for midnight); **advance `drawCounter` by N without drawing** (expire gaps on demand) |
| Force draw | next card by id, by category, by box, by format; next-breather; next-reclaim-opportunity (stage a chosen card in B1, off-gap, `lastMissSittingId` in the past) |
| Card state | **read-only per-card JSON view** (R19): box, cc, lastSeenDraw, assignedGap, overdue ratio, timesMissed, reclaimCount; live box counts; global draw counter. *No editable state table — staging happens via Force draw and Simulate, through real engine paths* |
| Draw trace | a toggle that emits **structured console logs** per draw (R19 — no in-panel UI): eligible boxes, renormalized weights, roll, within-box candidates, constraint resamples, force-rule/warm-start fires. The shuffle must be auditable, or "is this honest?" is asserted instead of verified |
| Progress | grant XP; jump to level; fire the level-up card on demand; set streak (incl. "played Friday" weekend case one-click); set combo / fire chain milestones / trigger the break fade; reset progress (with confirm); **reset onboarding** (re-arms the Opening Run flag + first-10-cards hints — ux §8/§13); force sitting end/start; set quiz-card count (test the card-30 nudge) |
| Simulate | the auto-player (gameplay §14): run N synthetic answers against a configurable accuracy-by-box profile (default ≈ {B0 .62, B1 .75, B2 .80, B3 .88, B4 .93}); dump box distribution over time, XP/day, reclaim rate, levels-by-day. **Presets replace fixtures** (R19): fresh user · day-7 user · mature deck (B0 exhausted) · all-settled pinned category |
| Economy | live editors for every `Economy` field incl. `DRAW_GAP_MS`; a dev-only **motion-speed multiplier** beside the timing fields (scales motion durations for slow-mo/fast QA — a dev override, not a `Settings` value; ux §13); overrides persist to `phoebe.dev.tuning` and deep-merge over `DEFAULT_ECONOMY` at boot; "reset to defaults" |
| Entitlements | plan toggle free ⇄ plus — **the only "subscriber" in v0.5** (R1); reset preview pools; set pool size (paywall.md dev controls) |
| Mascot | fire any mascot reaction/state; toggle sleep pose; preview reduced motion (mascot.md §7.4/§12 — stays per R19) |
| Events | read the local event log (R18.5), newest first; clear it |
| Card zoo | renders one of each render form in each phase (mc4 front, type-in front, revealed-right, revealed-not-quite, **revealed-recovered**, revealed-reclaimed — all four fixed stamps, A1 — drift, every shell-dealt special card incl. welcome-back) for visual QA in both themes, with an in-panel **light ⇄ dark theme toggle** (ux §13; serves the Frame too) |
| Frame | **popup frame** toggle: wraps the app in 400×600 — the extension-size acceptance test |
| Save | export save to clipboard as JSON (**includes the event log**); import from paste; "corrupt my save" (writes garbage, proves §4.5 recovery); state nuke |

- **How it manipulates state**: only through store actions and engine functions — the same code paths as gameplay, plus a handful of dev-only store actions that still write through `Progress` normally. The panel never pokes localStorage directly except export/import/corrupt.

---

## 11. Fonts & icons

- **Fonts: self-hosted via Fontsource variable packages** — `@fontsource-variable/spline-sans` and `@fontsource-variable/spline-sans-mono`, latin subset, woff2, one variable file per family (~30–45 KB each). Imported in `main.tsx`; Vite fingerprints and serves them same-origin. No Google Fonts requests: no third-party connection (privacy, offline, and extension CSP all want this), no CONNECT latency.
- `font-display: swap` with a `system-ui` fallback stack. CLS risk from swap is neutralized structurally: the card stage has fixed dimensions and text containers reserve their boxes, so a font swap repaints glyphs without moving layout (§12: CLS = 0 is asserted, not hoped).
- **Icons: `@radix-ui/react-icons`** — the shadcn-native pairing, 15×15 geometric, tree-shaken per-icon imports. Budget: the whole app should use **≤ 15 distinct icons**; an icon inventory beyond that is a smell against "one thought per screen". Mascot is *not* an icon — it's its own SVG component (workstream C) driven by `EngineEvent`s.

---

## 12. Performance & quality bar

Operating assumption: **the host machine is busy** — an AI agent is hammering CPU/IO in the next window. Test with DevTools 6× CPU throttle as the *default* check, not the stress check.

Hard budgets (checked at build via `pnpm build` output; regressions are defects):

| Metric | Budget |
|---|---|
| Total JS, gzipped | ≤ 200 KB hard cap, ~170 KB expected (react-dom ~53, motion ~30, zod ~14, zustand ~1, shadcn/radix ~15, engine+app+content ~55) |
| Fonts | ≤ 100 KB total woff2 |
| LCP (broadband) / (Slow 4G) | < 1.0 s / < 2.5 s — LCP element is text; this is mostly bundle discipline |
| CLS | 0. Fixed card-stage dimensions; no late-loading layout |
| Flip/draw frame rate | 60 fps under 6× CPU throttle — guaranteed by compositor-only animation (transform/opacity only; no width/height/top/left/box-shadow animation anywhere; ESLint can't check this, code review must) |
| Lighthouse | ≥ 95 Performance / Accessibility / Best Practices |
| Interaction → flip start | < 50 ms (answer handling is sync engine math; nothing awaits) |

Tactics, all cheap: single-page static build; code-split only `DevPanel` (and `LedgerScreen` if it ever grows charts); web manifest for installability (R18.4) but **no service worker in v0.5** (an update-staleness machine we don't need — static hosting + small bundle is already instant on repeat visits); keyboard-first answering (1–4 keys for options, Enter to flip/next) which is both an a11y win and the actual usage pattern for someone mid-coding-session.

Accessibility floor (part of the quality bar, not a later pass): full keyboard play; visible focus rings (monochrome makes great focus styles); `aria-live="polite"` on the reveal result; right/not-quite never communicated by color alone (the verdict stamp is text, and the missed step of the confidence ramp carries a hatch pattern as its non-color cue — R13); both themes ≥ WCAG AA contrast including the six category accents.

---

## 13. Test strategy

**Vitest, two projects** in `vite.config.ts` `test.projects`:

1. **`engine`** — environment `node`, includes `src/engine/**/*.test.ts` + `src/content/**/*.test.ts`. This is where TDD happens; the engine is pure functions with injected clock/rng/storage, so tests are trivial to write and fast to run. Coverage gate: **95% lines on `src/engine`** (cheap to hit for pure code; the gate exists to catch dead branches in the scheduler).
2. **`app`** — environment `jsdom` + Testing Library, includes `src/app/**/*.test.tsx`. Deliberately thin.

What gets TDD'd in the engine (the actual spec-by-test list):

- `rng`: determinism (same seed → same sequence), shuffle is a permutation, `pickWeighted` respects zero weights.
- `boxes`: cc transition table (first-try correct → B2; wrong from B4 → B1; re-miss stays B1); promotion boundary (`renderFormFor` flips at cc = 2, demotes on miss); scripted-form override.
- `scheduler`: gap eligibility per box; B1 gap rolled in [6,12] (and [15,25] for misses after quiz card `LATE_MISS_AFTER_CARD` = 8 — R16/A4) and stored; force rule fires at >2× gap, ≤ once per 5 draws; warm start picks cross-sitting B1 else opener; lottery renormalization over eligible boxes (10k-draw distribution test on a fixed seed); within-box top-3 by overdue ratio; misconception-first in B1; SAME_CARD_FLOOR and FAMILY_FLOOR honored (hard); category and type-in soft constraints resample once; breather spacing in [10,14], never first, never post-miss, deferred at combo ≥ 4; Opening Run sequence integrity; fallback round-robin on an all-settled pinned pool; tiny-pool degradation.
- `xp`: full award table (MC 10 / type-in 15 / B4 5·8 / wrong 2 / reclaim +15 / recover +5 / settle +10); chain bonus cap at +5; max-card = 35; level curve table for L2–L21 (80×(L−1)², then +3,000 flat); monotonicity.
- `streak`: same-day idempotence; weekday +1; **Friday → Monday bridges with no grace consumed (R10)**; single weekday miss consumes grace; second miss in window resets; answers at 23:59 vs 00:01 across a local midnight; DST transition day.
- `sitting`: resume within 30 min keeps sitting + combo; 31-min gap resets combo/quiz-count/nudge flag and nothing else; leave-nudge at quiz card 30 once per sitting.
- `answers`: normalization table ("  Bogotá. " → "bogota"); accept lists; Damerau–Levenshtein edge cases (transposition = 1 edit; short answers stay exact — "K" must be "K"); `matchTypeIn` grade table (`'exact'` vs `'fuzzy'` vs `'none'`; `fuzzyMatched` true on the answered event only when DL ≤1 saved it — false for exact matches and all mc4 answers); **empty submit = miss (R14)**.
- `ledger`: summary math; per-category met/settled counts; rematch count = gap-eligible cross-sitting B1; **asserts the summary type contains no accuracy/time fields (R3, enforced by shape)**.
- `persistence/migrations`: load fresh; load each versioned fixture blob (a `fixtures/` dir gains one frozen JSON per schema version, forever); corrupt blob → backup written + defaults returned + no throw; migration chain runs in order.
- `eventlog`: append, ring-buffer cap, sitting-start records return gap + reclaim availability.
- `sitting reducer` golden test: scripted 30-answer sitting on seed 42 asserting the full Outcome/event stream — the regression net for "did tuning change gameplay".
- `content`: validate-content rules each have a failing-fixture test; plus the live content must pass it (content errors fail `pnpm test`, not just `pnpm build`).

Component tests (few, targeted): FlipCard phase machine (selecting an option locks input, reveal shows stamp + payoff, Enter advances); TypeIn submit path (normalization wired; **Reveal button and empty submit both flip-as-miss**); ChoiceList keyboard play (1–4 keys); DevPanel gating (absent without flag). Nothing else — shadcn primitives and visual styling are not unit-tested.

Manual (a `docs/design/qa-checklist.md` grows with the build): motion *feel* under 6× throttle — including the never-overlapped 600ms inhale; popup frame at 400×600; light/dark sweep via card zoo; font rendering on Windows/macOS; reduced-motion sweep; "corrupt my save" recovery.

**No Playwright/e2e in v0.5.** A localStorage SPA with a 95%-covered pure engine and four component tests doesn't earn an e2e suite's maintenance bill. Revisit at the extension milestone where real browser APIs enter.

---

## 14. Commands (to record in CLAUDE.md once scaffolded)

```md
## Stack & commands

Vite 7 + React 19 + TS (strict) + Tailwind v4 + shadcn/ui + motion + zustand + zod.
pnpm 10 / Node 22. Engine in `src/engine` is pure TS (no React/DOM/clock/rng/storage
imports — ESLint-enforced); app shell in `src/app`. See docs/design/tech.md.

- `pnpm dev`              — dev server (dev panel auto-enabled)
- `pnpm build`            — typecheck + content validation + production build
- `pnpm preview`          — serve the production build
- `pnpm test`             — vitest run, both projects (engine: node, app: jsdom)
- `pnpm test:watch`       — vitest watch (TDD loop; engine project is the usual target)
- `pnpm lint`             — eslint (includes engine-boundary rules)
- `pnpm typecheck`        — tsc --noEmit
- `pnpm validate:content` — zod + cross-card checks over all seed cards, count table
- `pnpm check`            — typecheck + lint + test + validate:content. Green before
                            every commit; this is the definition of "works".
```

`package.json` scripts implementing the above:

```json
{
  "scripts": {
    "dev": "vite",
    "prebuild": "pnpm typecheck && pnpm validate:content",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate:content": "tsx scripts/validate-content.ts",
    "check": "pnpm typecheck && pnpm lint && pnpm test && pnpm validate:content"
  }
}
```

---

## 15. Handoffs & contracts with other workstreams

| Workstream | What tech provides | What tech needs back |
|---|---|---|
| A — Content | canonical `QuizCard`/`BreatherCard` schema (content.md §10, transcribed), `defineCards`, R2 budgets in the validator (90/36/140·110/12), per-file authoring layout, `opening.json` loader | ~150 cards at v0.5 floors (40/40/18×4) + 24 breathers; opener flags; preview pools; the 240 backfill for v1.0 |
| B — Gameplay economy | `Economy` object (gameplay §13 verbatim, one file), dev-panel live editors, the auto-player/simulate harness, golden sitting test as regression net | tuned values; any *new* mechanic needs an engine function + events, request via schema change |
| C — Mascot | the `EngineEvent` union as the complete behavioral input (reclaimed/recovered/settled/chain/level-up distinct); perch-rail mount point + event bus; reduced-motion policy hook; dev triggers | SVG component + state machine mapping events → reaction tiers T1–T4 |
| D — Voice/copy | every string in the shell isolated in component props or a `copy.ts`; error-boundary + dev-panel copy as placeholders-in-voice; copy-card snippet assembly; `fuzzyMatched` on the `answered` event as the trigger for the near-miss sub-line (voice §5.3, arbitration rank 5) | final microcopy inventory incl. verdict sub-lines, one-time card copy, procedural title rule past L20 |
| E — UX/UI | tokens in `@theme` (category hues only — confidence is an ink ramp, not tokens), container-query card stage, popup frame toggle, flip mechanism with `--flip-duration`/`--flip-ease` knobs, `DRAW_GAP_MS` knob, card zoo | screen map, type scale, final motion values, the six category color values, perch-rail visual spec |
| F — Paywall | `Category.tier`, `Entitlements` (default **free**), `isCategoryUnlocked()`, preview-pool counters in `Progress`, dev plan toggle + pool reset | locked-tile → preview-deal flow (R8), exhaustion paywall card content |

### Risks, named

1. **Schema churn from parallel workstreams** — mitigated by the versioned envelope + migration registry from day one; changing `Progress` is a 10-line migration, not a save wipe.
2. **Flip feel is unprovable in advance** — mitigated by making duration/easing CSS variables and shipping the card zoo early; tuning feel is a 30-second loop, not a rebuild.
3. **mulberry32 / lottery weights produce a subtly boring shuffle** — mitigated by the distribution tests making the behavior *visible* (box frequencies printed in test output), the draw-trace console logs, and every constant being dev-editable.
4. **Bundle creep from shadcn additions** — mitigated by the 200 KB hard cap checked at every build and the ≤15-icon budget.

---

## 16. Decision log

- **2026-06-10 — reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md).** This doc loses every mechanics conflict; the following were regenerated as transcriptions or amended:
  - **R1:** schema/engine/scheduler/XP/streak/sitting sections rewritten as literal transcriptions of gameplay.md §13 (five-box `consecutiveCorrect` model, draws-only scheduling, B1 gap roll, lottery weights, Recover/Reclaim split, settle bonus, B4 half-pay, weekend-aware grace, 30-min localStorage-persisted sitting) and content.md §10 (mc4 base + `typein` promotion, `ordered`, `misconception`, `family`, difficulty 1–4, `opening.json`, preview pools). **Deleted:** EWMA confidence + 4-band model, wall-clock recencyFactor, linear level curve, sessionStorage sittings, separate `TypeInCard` format, `Settings.enabledCategories`, `--conf-*` hue tokens, `BreatherCard.attribution`. Entitlements default **free**; the dev toggle is the only v0.5 subscriber.
  - **R2:** validator budgets set to prompt ≤90 · option ≤36 · payoff ≤140 hard / ≤110 target · type-in answer ≤12.
  - **R5:** `DRAW_GAP_MS = 600`, dev-tunable, never overlapped; `AnimatePresence mode="wait"`.
  - **R6:** `plan: 'plus'` retained as internal enum only; offer name is Full Deck; combo renders as "chain".
  - **R10/R11/R12:** weekend-aware streak + weekday grace; `CHAIN_MILESTONES = [5,10,20,50,100]`, `CHAIN_FADE_MS = 600`, `chain-broken` emits zero copy; perch rail is the footer; `comboShowAt = 3` fixed.
  - **R13:** confidence rendering is the five-step monochrome ink ramp; category colors are the only hues.
  - **R14:** type-in give-up = Reveal button / empty submit, both flip-as-miss, in the engine's grading path.
  - **R15:** breathers ("drift") are house-written, no attribution, no flip/back face; cadence 10–14 blind to performance, deferred at chain ≥ 4.
  - **R16:** `MISCONCEPTION_B1_PRIORITY`, `FAMILY_FLOOR = 5`, late-miss B1 gap 15–25 added to the scheduler + config.
  - **R17:** v0.5 volume floors ~150 (40/40/18×4); `payoff2` optional field; 240 backfill recorded as v1.0 launch-blocker.
  - **R18:** web manifest (no service worker); local-first event log spec (`phoebe.events`, in export, dev-readable); copy-card snippet format; one-time saturation/export-reminder/ritual cards; procedural titles past L20 noted.
  - **R19:** dev panel canon list — this doc's sections + auto-player + read-only per-card JSON; editable card-state table cut; draw trace is console logs behind a toggle; fixtures became simulate presets; mascot triggers stay.
  - **R20:** `history.pushState` shim documented as the entire back-button claim; category placeholders replaced by the final six; reclaim XP tick renders the full stacked amount; Ledger naming throughout.
  - **Unchanged:** stack, Tailwind v4, repo layout + injection boundaries, validator pipeline, deterministic RNG, test strategy, perf budgets, fonts/icons, commands.
- **2026-06-10 — verification-pass fixes (post-reconciliation, same memo).**
  - `view` enum extended to `'session' | 'categories' | 'ledger' | 'settings'`; `CategoriesScreen` added to `src/app/screens/` (the tile grid + MIX quiet page, focus/MIX play model, locked-preview entry — ux §2/§9); the `pushState` shim covers all three sub-views.
  - §6 constants block re-transcribed **key-for-key** from gameplay §13: `GAPS_DRAWS = { B1_early: [6,12], B1_late: [15,25], B2: 25, B3: 70, B4: 200 }`, `B1_LATE_FROM_CARD = 9` (replaces `LATE_MISS_AFTER_CARD = 8` — one name, one value), `PROCEDURAL_TITLE_EVERY = 5` and `STREAK_WEEKEND_EXEMPT = true` added; `TYPEIN_PROMOTE_AT_CC` kept, marked as the content.md §2.3 extension.
  - Dev-mode entry set aligned with ux §2/§13 + voice §5.15: `Ctrl+.`, the Settings `developer` row (version ×5 taps), and the menu `DEV` row; the perch-rail wrench icon deleted (R12 — bird, rule, number only); `?dev=1`/`?dev=0` kept as the production flag-setter only.
  - Welcome-back card added to §8's shell-dealt non-quiz list (trigger ≥7 local days since `lastActiveDay`, dealt before the warm-start draw, repeatable — R9; ux §11, voice §5.9, gameplay §6.4); `Progress.oneTime` union extended with `firstCorrectTeach`, `graceDisclosure`, and `chainCaption` (voice §8, ux §8).
  - **Fuzzy-match signal wired for voice §5.3:** `matchTypeIn` returns `'exact' | 'fuzzy' | 'none'` instead of a bare boolean, and the `answered` EngineEvent carries `fuzzyMatched: boolean` — true only when a type-in graded correct solely via Damerau–Levenshtein ≤1. It drives the near-miss sub-line ("Close enough. We're not monsters.") at sub-line arbitration rank 5 (voice §8); XP/box/combo are unaffected (a fuzzy correct is a correct).
- **2026-06-10 — final pass per Addendum A.**
  - **Leftover minors:** §8's copy-card section now carries voice §5.11's snippet template **verbatim** (`{prompt}` / `{answer}` / blank / `{payoff}` / blank / `phoebe.`) and states the snippet carries the single displayed payoff — `payoff2` *substitutes*, never adds. `Settings.motion` collapsed to binary `'system' | 'reduced'` (effective reduction = OS pref OR the manual toggle; the `'full'` override is deleted; §1 motion-policy note matched). Dev-panel table synced with ux §13's canon list: **reset onboarding** added to Progress, **light ⇄ dark theme toggle** added to Card zoo (serving the Frame), dev-only **motion-speed multiplier** noted in the Economy editor.
  - **A1:** RECOVERED. recorded as the fourth fixed stamp — the `recovered` EngineEvent comment maps to it; the card zoo renders all four revealed states.
  - **A2:** `CHAIN_FADE_MS = 600` confirmed already canonical here — no change needed.
  - **A4:** constant names ratified — `GAPS_DRAWS.B1_EARLY/B1_LATE = [6,12]/[15,25]` and `LATE_MISS_AFTER_CARD = 8` (supersedes the verification-pass `B1_LATE_FROM_CARD = 9`; identical semantics — the late window is misses *after* card 8, i.e. card 9 on); `CHAIN_MILESTONES = [5,10,20,50,100]` confirmed; mascot tier mapping noted (perk ×5/×10, sally ×20/×50/×100; MASCOT_COMBO_BEATS stays dead).
  - **A5:** `Progress.focusCategory` confirmed present (ratified into gameplay §13's schema).
  - **A6:** TS authoring confirmed canonical; `cards.json`/`categories.json`/`breathers.json` residue scrubbed from §4.1's schema comments — `opening.json` is the one literal JSON artifact.
  - **A7:** breather ≤120 chars and the ≈2,000-entry event-log ring buffer marked as ratified canon defaults (still tech-owned `[G]`).
  - **A24:** clock enumeration aligned in §3/§6/§8 — sanctioned wall-clock uses are the streak day, the sitting window, and `firstPlayedAt`; event-log timestamps documented as diagnostic-only metadata the scheduler never reads back.
  - **A27:** confirmed no verdict hue token exists anywhere in the token set; an explicit no-`--correct` note added to §2's `@theme` block (verdict squares render in ink).

---

*Everything above survives the question "is this honest?": no dark-pattern hooks in the architecture, no decay timers, no engagement mechanics hidden in the scheduler math — scheduling is draws-only and the absence of time pressure is structurally enforced, the gap roll is stored where the dev panel can show it, the typo tolerance favors the user, and the biggest award in the game exists to let you win back a card you missed.*
