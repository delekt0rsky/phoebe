## Phase F: Mascot (Phoebe the bird)

When this phase is done: `src/app/components/Phoebe.tsx` (one hand-authored 96×96 inline SVG + a small state machine exposing the canonical `mascot.set()` / `mascot.react()` surface), `src/app/components/phoebe.css` (every idle layer, reaction, sleep/wake, growth and reduced-motion keyframe), `src/app/components/mascotReactions.ts` (pure, tested priority/governance logic), and the bird mounted on the perch rail at 40px (32px popup). All geometry, timing, and governance numbers are transcribed from **mascot.md §3–§7 and §11** (§11 is the single source of truth for all mascot timing, binding per adjudication R12).
Depends on: Phase A scaffold (Vite/Vitest/aliases/tokens), Phase B engine (`EngineEvent`, `DEFAULT_ECONOMY`, `levelForXp`, `localDayKey` from `src/engine/index.ts`), Phase D shell (`PerchRail` in `src/app/components/PerchRail.tsx`, the zustand store in `src/app/store.ts`, `useMotionPolicy` in `src/app/hooks/`).
Consumed by: Phase E (one `mascot.react(...)` call at reveal-visible — contract in Task F.15), Phase G (96px start surface, 24px Ledger), Phase H (dev panel Mascot section drives `mascot.set()` directly).
This phase introduces **zero user-facing strings** — Phoebe is mute, permanently (mascot.md §8, voice.md §1). It also ships no semantic color: `currentColor` and `var(--background)` only, forever (mascot.md §2 rule 6). The 16px `favicon.svg` (mascot.md §3.3) is static brand chrome, **not part of the animated component work — but it ships at the end of this phase (Task F.17)**: the asset pass exports it from Task F.5's geometry, replacing the scaffold/shell placeholders (A.14's `favicon.svg`, D.4's `icon.svg`). No earlier phase can produce it — the geometry doesn't exist until F.5.

> **Test-file naming note (applies to every test in this phase):** tech.md §13's `app` Vitest project globs `src/app/**/*.test.tsx`, so even pure-TS mascot tests use the `.test.tsx` extension. Run them with plain `npx vitest run <path>`.

---

### Task F.1: `pickReaction` — the §4.3 priority ladder (TDD)

Priority when events stack on one flip: **level-up > reclaim > settled > chain milestone > recovered > correct/wrong** (mascot.md §4.3 rule 3, mirroring gameplay.md §10's tiers T4 > T3 > T2 > T1). Chain milestone tier mapping per Addendum A4: ×5 → double flick, ×10 → fluff, ×20/×50/×100 → the sally.

- [ ] **Step 1: Write the failing test.** Create `src/app/components/mascotReactions.test.tsx` with exactly this content:

```tsx
// src/app/components/mascotReactions.test.tsx
// .test.tsx extension required by the app project glob (tech.md §13) — no JSX in this file.
import { describe, expect, it } from 'vitest';
import { pickReaction, type MascotReactFlags } from './mascotReactions';

const base: MascotReactFlags = {
  correct: true,
  isReclaim: false,
  isRecover: false,
  settledNow: false,
  chainMilestone: null,
  leveledUp: false,
};

describe('pickReaction — §4.3: level-up > reclaim > settled > chain milestone > recovered > verdict', () => {
  it('plays the verdict when nothing stacks', () => {
    expect(pickReaction(base)).toBe('correct');
    expect(pickReaction({ ...base, correct: false })).toBe('wrong');
  });

  it('maps chain milestones to their moves (A4: perk at x5/x10, the sally at x20/x50/x100)', () => {
    expect(pickReaction({ ...base, chainMilestone: 5 })).toBe('chain5');
    expect(pickReaction({ ...base, chainMilestone: 10 })).toBe('chain10');
    expect(pickReaction({ ...base, chainMilestone: 20 })).toBe('sally');
    expect(pickReaction({ ...base, chainMilestone: 50 })).toBe('sally');
    expect(pickReaction({ ...base, chainMilestone: 100 })).toBe('sally');
  });

  it('recovered outranks the plain hop; a milestone outranks recovered (within-T2 tie-break, §4.3)', () => {
    expect(pickReaction({ ...base, isRecover: true })).toBe('recovered');
    expect(pickReaction({ ...base, isRecover: true, chainMilestone: 5 })).toBe('chain5');
  });

  it('settled (T3) outranks every chain milestone (T2), even the sally', () => {
    expect(pickReaction({ ...base, settledNow: true, chainMilestone: 100 })).toBe('settled');
  });

  it('reclaim outranks settled (within-T3: the unprompted look outranks the deep pump, §4.3)', () => {
    expect(pickReaction({ ...base, isReclaim: true, settledNow: true })).toBe('reclaim');
  });

  it('level-up (T4) outranks everything', () => {
    expect(
      pickReaction({
        correct: true,
        isReclaim: true,
        isRecover: true,
        settledNow: true,
        chainMilestone: 100,
        leveledUp: true,
      }),
    ).toBe('levelup');
  });
});
```

- [ ] **Step 2: Run it and watch it fail.** Run `npx vitest run src/app/components/mascotReactions.test.tsx` — expect a module-resolution failure: `Failed to resolve import "./mascotReactions" from "src/app/components/mascotReactions.test.tsx"`.
- [ ] **Step 3: Minimal implementation.** Create `src/app/components/mascotReactions.ts`:

```ts
// src/app/components/mascotReactions.ts
// Pure mascot logic — no React, no DOM. Canon: mascot.md §4.3 (governance), §5.2 (behavior set),
// §7.2 (integration surface), §11 (every number that matters — the single timing source, R12).

// mascot.md §7.2 — the state union, verbatim:
export type MascotState =
  | 'idle' | 'thinking' | 'correct' | 'wrong' | 'recovered' | 'reclaim'
  | 'settled' | 'chain5' | 'chain10' | 'sally' | 'levelup' | 'streak'
  | 'draw' | 'drift' | 'asleep' | 'wake' | 'look';

// For the dev panel's "Fire mascot reaction" select (mascot.md §7.4 — Phase H consumes this).
export const MASCOT_STATES: readonly MascotState[] = [
  'idle', 'thinking', 'correct', 'wrong', 'recovered', 'reclaim', 'settled',
  'chain5', 'chain10', 'sally', 'levelup', 'streak', 'draw', 'drift',
  'asleep', 'wake', 'look',
];

// mascot.md §7.2 — flag names match tech.md's flip resolution (xpForAnswer args).
export interface MascotReactFlags {
  correct: boolean;
  isReclaim: boolean;
  isRecover: boolean;
  settledNow: boolean;
  chainMilestone: number | null; // 5 | 10 | 20 | 50 | 100 | null
  leveledUp: boolean;
}

// §4.3 rule 3: level-up > reclaim > settled > chain milestone > recovered > correct/wrong.
export function pickReaction(f: MascotReactFlags): MascotState {
  if (f.leveledUp) return 'levelup';
  if (f.isReclaim) return 'reclaim';
  if (f.settledNow) return 'settled';
  if (f.chainMilestone === 5) return 'chain5';
  if (f.chainMilestone === 10) return 'chain10';
  if (f.chainMilestone !== null) return 'sally'; // 20 / 50 / 100 — the only flight in the app
  if (f.isRecover) return 'recovered';
  return f.correct ? 'correct' : 'wrong';
}
```

- [ ] **Step 4: Run again, expect green.** `npx vitest run src/app/components/mascotReactions.test.tsx` — 6 passing tests.
- [ ] **Step 5: Commit.** `git add src/app/components/mascotReactions.ts src/app/components/mascotReactions.test.tsx` then `git commit -m "feat: mascot reaction priority ladder per mascot.md 4.3"`

---

### Task F.2: `reactFlagsFromEvents` — EngineEvent stream → one structured `react()` call (TDD)

The `EngineEvent[]` on `Outcome.events` (from `submitAnswer` in `src/engine/sitting.ts`, Phase B) is the mascot's entire behavioral input (tech.md §8, §15-C). This function condenses one flip's stream into the §7.2 flags object.

- [ ] **Step 1: Write the failing test.** Append to `src/app/components/mascotReactions.test.tsx`:

```tsx
import { reactFlagsFromEvents } from './mascotReactions';
import { DEFAULT_ECONOMY, type EngineEvent } from '@engine';

describe('reactFlagsFromEvents — one flip of EngineEvents → the §7.2 react() flags', () => {
  it('maps a plain correct answer (chain below a milestone)', () => {
    const events: EngineEvent[] = [
      { type: 'answered', cardId: 'words-001', correct: true, form: 'mc4', fuzzyMatched: false },
      { type: 'chain', value: 2 },
      { type: 'xp', amount: 10, total: 120 },
    ];
    expect(reactFlagsFromEvents(events, DEFAULT_ECONOMY.CHAIN_MILESTONES)).toEqual({
      correct: true,
      isReclaim: false,
      isRecover: false,
      settledNow: false,
      chainMilestone: null,
      leveledUp: false,
    });
  });

  it('flags a milestone only at exact CHAIN_MILESTONES values', () => {
    const at = (value: number): EngineEvent[] => [
      { type: 'answered', cardId: 'maps-002', correct: true, form: 'mc4', fuzzyMatched: false },
      { type: 'chain', value },
    ];
    expect(reactFlagsFromEvents(at(20), DEFAULT_ECONOMY.CHAIN_MILESTONES).chainMilestone).toBe(20);
    expect(reactFlagsFromEvents(at(21), DEFAULT_ECONOMY.CHAIN_MILESTONES).chainMilestone).toBeNull();
  });

  it('maps a wrong answer', () => {
    const events: EngineEvent[] = [
      { type: 'answered', cardId: 'words-003', correct: false, form: 'mc4', fuzzyMatched: false },
      { type: 'chain-broken', was: 7 },
      { type: 'xp', amount: 2, total: 122 },
    ];
    expect(reactFlagsFromEvents(events, DEFAULT_ECONOMY.CHAIN_MILESTONES).correct).toBe(false);
  });

  it('collects a stacked flip (synthetic): reclaimed + settled + milestone + level-up on one card', () => {
    const events: EngineEvent[] = [
      { type: 'answered', cardId: 'words-014', correct: true, form: 'typein', fuzzyMatched: false },
      { type: 'reclaimed', cardId: 'words-014' },
      { type: 'recovered', cardId: 'words-014' },
      { type: 'settled', cardId: 'words-014' },
      { type: 'chain', value: 5 },
      { type: 'xp', amount: 35, total: 900 },
      { type: 'level-up', level: 4 },
    ];
    expect(reactFlagsFromEvents(events, DEFAULT_ECONOMY.CHAIN_MILESTONES)).toEqual({
      correct: true,
      isReclaim: true,
      isRecover: true,
      settledNow: true,
      chainMilestone: 5,
      leveledUp: true,
    });
  });
});
```

- [ ] **Step 2: Run, expect fail.** `npx vitest run src/app/components/mascotReactions.test.tsx` — fails with `No matching export in "src/app/components/mascotReactions.ts" for import "reactFlagsFromEvents"`.
- [ ] **Step 3: Minimal implementation.** Append to `src/app/components/mascotReactions.ts`:

```ts
import type { EngineEvent } from '@engine';

// tech.md §8: outcome.events is the mascot's entire input signal. This condenses one flip's
// stream into the single structured call mascot.md §7.2 specifies. Pass
// DEFAULT_ECONOMY.CHAIN_MILESTONES (= [5, 10, 20, 50, 100], R11/A4) as `chainMilestones`.
export function reactFlagsFromEvents(
  events: readonly EngineEvent[],
  chainMilestones: readonly number[],
): MascotReactFlags {
  const answered = events.find(
    (e): e is Extract<EngineEvent, { type: 'answered' }> => e.type === 'answered',
  );
  const chain = events.find(
    (e): e is Extract<EngineEvent, { type: 'chain' }> => e.type === 'chain',
  );
  return {
    correct: answered?.correct ?? false,
    isReclaim: events.some((e) => e.type === 'reclaimed'),
    isRecover: events.some((e) => e.type === 'recovered'),
    settledNow: events.some((e) => e.type === 'settled'),
    chainMilestone:
      chain !== undefined && chainMilestones.includes(chain.value) ? chain.value : null,
    leveledUp: events.some((e) => e.type === 'level-up'),
  };
}
```

(Note: the `import type` line goes at the top of the file with the other imports.)
- [ ] **Step 4: Run, expect green.** `npx vitest run src/app/components/mascotReactions.test.tsx` — all tests pass.
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: map EngineEvent stream to mascot react flags"`

---

### Task F.3: Timing constants and the 1200ms governance cap (TDD)

mascot.md §11: reactions start **+150ms** after reveal, hard cap **1200ms**; **wake is 1300ms, the one licensed exception** (Addendum A21). These constants live here, not in `Economy` — gameplay constants belong to `src/engine/economy.ts` (Phase B); mascot timing is mascot.md §11's own table.

- [ ] **Step 1: Write the failing test.** Append to `src/app/components/mascotReactions.test.tsx`:

```tsx
import { REACTION_CAP_MS, REACTION_DELAY_MS, REACTION_MS } from './mascotReactions';

describe('timing — mascot.md §11 is the single source (binding per R12)', () => {
  it('reactions start +150ms after the reveal is visible', () => {
    expect(REACTION_DELAY_MS).toBe(150);
  });

  it('every transient state completes within the 1200ms hard cap — except wake (1300ms, A21)', () => {
    expect(REACTION_CAP_MS).toBe(1200);
    for (const [state, ms] of Object.entries(REACTION_MS)) {
      if (state === 'wake') {
        expect(ms).toBe(1300);
        continue;
      }
      expect(ms, `${state} must finish <= ${REACTION_CAP_MS}ms`).toBeLessThanOrEqual(REACTION_CAP_MS);
    }
  });
});
```

- [ ] **Step 2: Run, expect fail.** `npx vitest run src/app/components/mascotReactions.test.tsx` — `No matching export ... for import "REACTION_CAP_MS"`.
- [ ] **Step 3: Implement.** Append to `src/app/components/mascotReactions.ts`:

```ts
// mascot.md §11 — reactions start +150ms after the flip's reveal is visible (§4.3 rule 2).
export const REACTION_DELAY_MS = 150;
// mascot.md §11 — hard completion cap; wake (1300ms) is the one licensed exception (A21).
export const REACTION_CAP_MS = 1200;

// Transient-state durations, ms. Sources: mascot.md §5.2 totals, §5.1 draw glance, §5.3 wake.
// 'wrong' is 800, not the table's "~700": the doc's own beat math (80 antic + 200 hit +
// the 180/140/200 slow blink starting at the apex) lands at ~800; §5.2's tilde is approximate
// and §11's 1200 cap is what binds.
export const REACTION_MS: Partial<Record<MascotState, number>> = {
  correct: 570,   // the hop
  wrong: 800,     // the tilt
  chain5: 520,    // double flick
  chain10: 320,   // the fluff
  sally: 900,     // the only flight
  recovered: 790, // the perked hop
  reclaim: 800,   // the look (unprompted) + settling wag
  settled: 940,   // the deep pump
  levelup: 1100,  // the call
  streak: 520,    // noticed — double wag on the draw beat
  look: 700,      // the look, on request (tap)
  draw: 450,      // draw glance + deterministic wag (§5.1)
  wake: 1300,     // §5.3 — licensed exception (A21)
};
```

- [ ] **Step 4: Run, expect green.** `npx vitest run src/app/components/mascotReactions.test.tsx`
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: mascot timing table per mascot.md 11 with 1200ms cap test"`

---

### Task F.4: `growthStageForLevel` + `isLongAbsence` (TDD)

Growth stage = count of `MASCOT_GROWTH_LEVELS` thresholds ≤ current level (mascot.md §5.4); sleep threshold = 7 days (mascot.md §5.3, §11).

- [ ] **Step 1: Write the failing test.** Append to `src/app/components/mascotReactions.test.tsx`:

```tsx
import { growthStageForLevel, isLongAbsence } from './mascotReactions';

describe('growthStageForLevel — §5.4: count of MASCOT_GROWTH_LEVELS thresholds <= level', () => {
  it('steps at L5 / L10 / L15 / L20, cumulative and permanent', () => {
    const g = (lvl: number) => growthStageForLevel(lvl, DEFAULT_ECONOMY.MASCOT_GROWTH_LEVELS);
    expect(g(1)).toBe(0);
    expect(g(4)).toBe(0);
    expect(g(5)).toBe(1);
    expect(g(9)).toBe(1);
    expect(g(10)).toBe(2);
    expect(g(15)).toBe(3);
    expect(g(20)).toBe(4);
    expect(g(63)).toBe(4);
  });
});

describe('isLongAbsence — §5.3: asleep on first open after >= 7 days away', () => {
  it('sleeps at exactly 7 days, not at 6', () => {
    expect(isLongAbsence('2026-06-03', '2026-06-10')).toBe(true);
    expect(isLongAbsence('2026-06-04', '2026-06-10')).toBe(false);
  });
  it('a new user (lastActiveDay null) is never asleep — she has not been waiting', () => {
    expect(isLongAbsence(null, '2026-06-10')).toBe(false);
  });
});
```

- [ ] **Step 2: Run, expect fail.** `npx vitest run src/app/components/mascotReactions.test.tsx` — `No matching export ... for import "growthStageForLevel"`.
- [ ] **Step 3: Implement.** Append to `src/app/components/mascotReactions.ts`:

```ts
// §5.4: growth stage 0–4, handed to the component as a prop; derives from the level the
// engine already persists (nothing new is stored — mascot.md §12-G).
export function growthStageForLevel(level: number, growthLevels: readonly number[]): number {
  return growthLevels.filter((l) => l <= level).length;
}

// §5.3 / §11: sleep threshold 7 days. Both arguments are engine localDayKey strings
// ('YYYY-MM-DD'); Date.parse reads them as UTC midnight, consistently for both.
export const SLEEP_AFTER_DAYS = 7;
export function isLongAbsence(lastActiveDay: string | null, todayKey: string): boolean {
  if (lastActiveDay === null) return false;
  return (Date.parse(todayKey) - Date.parse(lastActiveDay)) / 86_400_000 >= SLEEP_AFTER_DAYS;
}
```

- [ ] **Step 4: Run, expect green.** `npx vitest run src/app/components/mascotReactions.test.tsx`
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: mascot growth stage and long-absence helpers"`

---

### Task F.5: The SVG — `Phoebe.tsx` markup (geometry transcribed from mascot.md §3.1–§3.2)

One hand-authored inline SVG. No images, no Lottie, no sprite sheets, no animation library, no rAF loop (mascot.md §7.1). DOM structure follows §7.1's snippet, with two deliberate wrappers it implies but doesn't draw: `.face-profile` (one opacity surface for the hard-cut pose swap, and the thing reduced-motion can leave alone) and `.eyes-front` (so the front-face slow blink is one `scaleY`).

- [ ] **Step 1: Create the component.** Create `src/app/components/Phoebe.tsx`:

```tsx
// src/app/components/Phoebe.tsx
// Phoebe the Eastern Phoebe. Geometry: mascot.md §3.1 (coordinates normative — tune by eye,
// preserve ratios). Ink only: currentColor + var(--background), forever (§2 rule 6, §3.4).
// Drawn in three-quarter-left profile, facing right — toward the card (§3.1).
import { useState } from 'react';
import './phoebe.css';
import type { MascotState } from './mascotReactions';

export interface PhoebeProps {
  /** mascot.md §3.3 size ladder. 16px is the static favicon, not this component. */
  size: 96 | 40 | 32 | 24;
  /** §5.4 idle growth stage = growthStageForLevel(level, MASCOT_GROWTH_LEVELS). */
  growthStage?: 0 | 1 | 2 | 3 | 4;
  /** §4.3 rule 1 — card face-up, unanswered: breath + blink only. */
  thinking?: boolean;
  /** §5.3 — first open after >= 7 days away. */
  asleep?: boolean;
  /** Ledger placement (§6.2): calm static idle — breath + blink only, never reactive. */
  calm?: boolean;
  /** From useMotionPolicy() (tech.md §1): OS prefers-reduced-motion OR Settings.motion === 'reduced'. */
  reducedMotion?: boolean;
}

export function Phoebe({
  size,
  growthStage = 0,
  thinking = false,
  asleep = false,
  calm = false,
  reducedMotion = false,
}: PhoebeProps) {
  const [state] = useState<MascotState>(asleep ? 'asleep' : thinking ? 'thinking' : 'idle');

  return (
    <svg
      className="phoebe"
      viewBox="0 0 96 96"
      width={size}
      height={size}
      aria-hidden="true"
      data-state={state}
      data-thinking={thinking || undefined}
      data-size={size}
      data-growth={growthStage}
      data-motion={reducedMotion ? 'reduced' : undefined}
    >
      <defs>
        {/* Lid clip = the eye socket circle (§3.1 #5): a body-colored lid sliding inside it. */}
        <clipPath id="phoebe-eye-clip">
          <circle cx="63" cy="30" r="5.5" />
        </clipPath>
      </defs>

      <g className="root">
        {/* §3.1 #2 — tail: square-cut trapezoid, root edge (26,59)-(26,65), tip 21 left, 5 wide.
            Sharp 90-degree corners, no rounding. Pivot at root center (26,62); rest -20deg (CSS). */}
        <g className="tail">
          <polygon points="26,59 5,59.5 5,64.5 26,65" />
        </g>

        {/* §3.1 #1 — body: union of head circle c(60,32) r16 and body ellipse c(47,58) rx23 ry21,
            faired into one comma silhouette, no neck pinch; crest bump ~3 units above the head
            circle near (55,15) — the field mark, the only feature detail the silhouette gets. */}
        <path
          className="body"
          d="M 55 13.5
             C 61 12.5 68.5 15.5 72.8 21.5
             C 75 24.8 76 28.3 76 32
             C 76 37.5 73.6 42.6 69.8 46.2
             C 71.4 49.6 70.6 54.4 70 58
             C 68.6 67.4 62.4 75.2 53 78
             C 51 78.6 49 79 47 79
             C 34.3 79 24 69.6 24 58
             C 24 47.4 32.6 38.6 43.6 37.2
             C 44.6 30.4 47.4 23.4 51.6 18
             C 52.6 16.2 53.7 14.6 55 13.5
             Z"
        />

        {/* §3.1 #8–9 — legs: two 1.5-unit strokes; feet baseline y = 86 aligns to the perch rail.
            Hidden below 48px rendered size (CSS, by data-size). */}
        <g className="legs">
          <line x1="40" y1="77" x2="38" y2="86" />
          <line x1="53" y1="77" x2="55" y2="86" />
        </g>

        <g className="head">
          {/* §3.1 #6–7 — beak: two wedges; closed they read as one stubby flat triangle ~9 long.
              The top wedge rotates -12deg at its base for exactly one event: the call (§5.2). */}
          <g className="face-profile">
            <g className="beak-top">
              <polygon points="75,30 84,33 75,35" />
            </g>
            <g className="beak-bottom">
              <polygon points="75,34 83,34.5 75,37" />
            </g>
            {/* §3.1 #3 — eye socket: knockout circle, cuteness lives here. */}
            <circle className="eye" cx="63" cy="30" r="5.5" />
            {/* §3.1 #4 — pupil: offset forward and up; resting gaze is at the card, reading along. */}
            <circle className="pupil" cx="64.5" cy="29" r="2.75" />
            {/* §3.1 #5 — lid: 12x12 rect clipped to the eye, parked above; blink = scaleY 0 -> 1,
                origin top. Body-colored, so a closed eye vanishes into the silhouette. */}
            <g clipPath="url(#phoebe-eye-clip)">
              <rect className="lid" x="57" y="24.5" width="12" height="12" />
            </g>
          </g>

          {/* §3.2 — the front-facing pose ("the look"): hidden by default, hard-swapped, never
              morphed. Two knockout eyes r4.5 at (50,30)/(66,30), pupils r2.25, 5x4 diamond beak
              at (58,36). Used for exactly two events: reclaim and tap. */}
          <g className="face-front">
            <g className="eyes-front">
              <circle className="eye-front" cx="50" cy="30" r="4.5" />
              <circle className="eye-front" cx="66" cy="30" r="4.5" />
              <circle className="pupil-front" cx="50" cy="30" r="2.25" />
              <circle className="pupil-front" cx="66" cy="30" r="2.25" />
            </g>
            <polygon className="beak-front" points="58,34 60.5,36 58,38 55.5,36" />
          </g>
        </g>
      </g>

      {/* §3.1 #10 — call arcs: the only mark she ever emits; level-up only. Radii 6 and 10,
          centered ~6 units beyond the beak tip (~(90,32)). pathLength=1 normalizes stroke-dash. */}
      <g className="fx">
        <path className="call-arc" d="M 93.5 27 A 6 6 0 0 1 93.5 37" pathLength="1" />
        <path className="call-arc-2" d="M 95.5 24 A 10 10 0 0 1 95.5 40" pathLength="1" />
      </g>
    </svg>
  );
}
```

- [ ] **Step 2: Create an empty stylesheet so the import resolves.** Create `src/app/components/phoebe.css` containing only the header comment line: `/* Phoebe the bird — geometry/timing canon: mascot.md §3–§7, §11. Ink only: currentColor + var(--background). */`
- [ ] **Step 3: Add the structural smoke test.** Create `src/app/components/Phoebe.test.tsx`:

```tsx
// src/app/components/Phoebe.test.tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Phoebe } from './Phoebe';

describe('Phoebe SVG — §7.1 anatomy', () => {
  it('renders the canonical structure, decorative to AT', () => {
    const { container } = render(<Phoebe size={40} />);
    const svg = container.querySelector('svg.phoebe');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 96 96');
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
    expect(svg!.getAttribute('data-state')).toBe('idle');
    for (const sel of [
      '.root', '.tail', '.body', '.legs', '.head', '.face-profile', '.beak-top',
      '.beak-bottom', '.eye', '.pupil', '.lid', '.face-front', '.eyes-front',
      '.beak-front', '.fx', '.call-arc', '.call-arc-2',
    ]) {
      expect(svg!.querySelector(sel), sel).not.toBeNull();
    }
  });

  it('starts asleep when told to (§5.3) and thinking when a card is up', () => {
    expect(
      render(<Phoebe size={40} asleep />).container.querySelector('svg')!.getAttribute('data-state'),
    ).toBe('asleep');
    expect(
      render(<Phoebe size={40} thinking />).container.querySelector('svg')!.getAttribute('data-state'),
    ).toBe('thinking');
  });
});
```

- [ ] **Step 4: Run, expect green.** `npx vitest run src/app/components/Phoebe.test.tsx` — 2 passing.
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: hand-authored Phoebe SVG per mascot.md 3.1-3.2 geometry"`

---

### Task F.6: Idle CSS — ink, plumbing, size ladder, the observing idle (mascot.md §3.4, §4.1, §5.1, §7.2)

- [ ] **Step 1: Write the idle stylesheet.** Replace the contents of `src/app/components/phoebe.css` with:

```css
/* Phoebe the bird — geometry/timing canon: mascot.md §3–§7, §11.
   Ink only: currentColor + var(--background). No other color may ever appear in this file (§2 rule 6). */

.phoebe {
  /* easing tokens — mascot.md §4.1, the shared vocabulary */
  --ease-breath: cubic-bezier(0.37, 0, 0.63, 1);
  --ease-antic: cubic-bezier(0.32, 0, 0.67, 0);
  --ease-hit: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-settle: cubic-bezier(0.34, 1.56, 0.64, 1);
  --tail-rest: -20deg; /* relaxes to -24deg at growth stage 4 — §5.4 L20, the settled perch */
  --inhale: 1.02;
  display: block;
  overflow: visible;
}

/* ── ink (§3.4): pure inversion, zero special-casing ───────────────────────── */
.phoebe .body,
.phoebe .tail polygon,
.phoebe .pupil,
.phoebe .lid,
.phoebe .beak-top polygon,
.phoebe .beak-bottom polygon,
.phoebe .pupil-front,
.phoebe .beak-front { fill: currentColor; }
.phoebe .eye,
.phoebe .eye-front { fill: var(--background); }
.phoebe .legs line { stroke: currentColor; stroke-width: 1.5; }
.phoebe .fx path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
}

/* ── transform plumbing (§7.2): explicit origins; animate only transform/opacity ──
   view-box transform-box makes px origins read as viewBox units. */
.phoebe .root { transform-box: fill-box; transform-origin: 50% 100%; }
.phoebe .tail { transform-box: view-box; transform-origin: 26px 62px; transform: rotate(var(--tail-rest)); }
.phoebe .head { transform-box: view-box; transform-origin: 54px 44px; } /* the neck */
.phoebe .beak-top { transform-box: view-box; transform-origin: 75px 32.5px; } /* the call’s hinge */
.phoebe .pupil { transform-box: view-box; }
.phoebe .lid {
  transform-box: view-box;
  transform-origin: 63px 24.5px; /* top of the eye: blink slides down */
  transform: scaleY(0);
  transition: transform 400ms var(--ease-breath); /* carries the drift soft-eye ease (§5.2) */
}
.phoebe .eyes-front { transform-box: view-box; transform-origin: 58px 30px; }
.phoebe .face-front { opacity: 0; } /* §3.2: hidden by default; hard-cut, never morphed */

/* ── size ladder (§3.3) ────────────────────────────────────────────────────── */
.phoebe[data-size="40"] .legs,
.phoebe[data-size="32"] .legs,
.phoebe[data-size="24"] .legs { display: none; } /* legs hidden below 48px rendered */
.phoebe[data-size="40"] .root,
.phoebe[data-size="32"] .root,
.phoebe[data-size="24"] .root { translate: 0 7px; } /* body bottom y≈79 meets the rail baseline; the
  CSS `translate` property composes with the keyframes' `transform`, so it never fights a reaction */

/* ── the observing idle (§5.1): non-harmonic layers — stillness never reads mechanical ── */

/* breathing: 3500ms, scaleY 1.00 -> 1.015, origin bottom-center. Always on — even thinking. */
.phoebe .root { animation: phoebe-breath 3500ms var(--ease-breath) infinite; }
@keyframes phoebe-breath {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(1.015); }
}

/* blink: 80ms close (antic) / 120ms open (hit); the scheduler (TS) arms it every 3–8s. */
.phoebe .lid.is-blinking { animation: phoebe-blink 200ms both; }
@keyframes phoebe-blink {
  0% { transform: scaleY(0); animation-timing-function: var(--ease-antic); }
  40% { transform: scaleY(1); animation-timing-function: var(--ease-hit); }
  100% { transform: scaleY(0); }
}

/* tail-wag: the down-pump, -20 -> -34 -> -20, 450ms, hit down / breath up. Scheduler: 9–18s,
   suppressed while thinking; deterministic single wag on every draw (see [data-state="draw"]). */
.phoebe .tail.is-wagging { animation: phoebe-wag 450ms both; }
@keyframes phoebe-wag {
  0% { transform: rotate(var(--tail-rest)); animation-timing-function: var(--ease-hit); }
  45% { transform: rotate(calc(var(--tail-rest) - 14deg)); animation-timing-function: var(--ease-breath); }
  100% { transform: rotate(var(--tail-rest)); }
}
/* §5.4 L5 — the double pump’s second, softer pump: -20 -> -28 -> -20, breath both ways. */
.phoebe .tail.is-wagging-soft { animation: phoebe-wag-soft 450ms both; }
@keyframes phoebe-wag-soft {
  0% { transform: rotate(var(--tail-rest)); animation-timing-function: var(--ease-breath); }
  45% { transform: rotate(calc(var(--tail-rest) - 8deg)); animation-timing-function: var(--ease-breath); }
  100% { transform: rotate(var(--tail-rest)); }
}

/* weight-shift: ±1deg about the feet, 600ms breath. Scheduler: 30–45s, idle only. */
.phoebe .root.is-shifting {
  animation: phoebe-breath 3500ms var(--ease-breath) infinite, phoebe-shift 600ms var(--ease-breath);
}
@keyframes phoebe-shift {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(var(--shift-deg, 1deg)); }
}

/* draw glance (§5.1): head 4deg toward the incoming card + pupil 1.5 units along; returns as the
   card settles; plus the deterministic tail wag on every draw. Fires between cards. */
.phoebe[data-state="draw"] .head { animation: phoebe-glance 450ms var(--ease-breath); }
.phoebe[data-state="draw"] .pupil { animation: phoebe-pupil-glance 450ms var(--ease-breath); }
.phoebe[data-state="draw"] .tail { animation: phoebe-wag 450ms both; }
@keyframes phoebe-glance {
  0%, 100% { transform: rotate(0deg); }
  45% { transform: rotate(-4deg); }
}
@keyframes phoebe-pupil-glance {
  0%, 100% { transform: translate(0, 0); }
  45% { transform: translate(0.7px, -1.3px); }
}
```

- [ ] **Step 2: Confirm nothing broke.** `npx vitest run src/app/components/Phoebe.test.tsx` — still green (CSS is inert in jsdom; this guards the import path).
- [ ] **Step 3: Commit.** `git add -A` then `git commit -m "feat: mascot idle CSS - ink, plumbing, size ladder, observing idle"`

---

### Task F.7: Mount on the perch rail + first manual look (mascot.md §6.1, ux.md footer)

PerchRail (`src/app/components/PerchRail.tsx`, Phase D) is the entire persistent session chrome: 1px hairline, bird left, chain counter right (R12). This task adds only the bird; the chain counter and hairline are Phase D's.

- [ ] **Step 1: Add the bird to PerchRail.** In `src/app/components/PerchRail.tsx`, import and render Phoebe at the left end of the rail (the chain counter stays at the right end — do not touch it):

```tsx
import { Phoebe } from './Phoebe';

// inside PerchRail's JSX, as the first child of the rail container
// (the rail container must be position: relative — it already hosts absolutely
// positioned ends per Phase D; if not, add `relative` to it):
<span className="perch-rail-bird">
  <Phoebe size={popup ? 32 : 40} />
</span>
```

`popup` is PerchRail's existing popup-frame condition (Phase D/H wire the 400×600 Frame toggle); if PerchRail has no such prop yet, add `popup?: boolean` defaulting to `false` — Phase H's Frame task flips it.

**First-run note (R4 / mascot §6.2 / ux §8):** this unconditional mount is **temporary** — canon requires the staged entrance (she is absent from the rail for Opening Run slots 1–2 and fades in 400ms after slot 3's flip). Task F.15 Step 1 adds that gate when it wires the store; until then, do this task's manual look on a profile that is past the Opening Run (or ignore the first-run beat).
- [ ] **Step 2: Anchor the feet to the hairline.** Append to `src/app/components/phoebe.css`:

```css
/* ── perch rail placement (§6.1): she stands ON the 1px hairline, left end, facing right.
   Feet baseline is viewBox y=86; at rail sizes the body bottom (y≈79, +7 translate) meets it.
   The SVG box extends 10/96 of its height below that baseline, so it hangs 4px (40px bird)
   / 3.3px (32px) below the rail's top edge. Tune by eye against the hairline (§3.1). */
.perch-rail-bird {
  position: absolute;
  left: 16px; /* dead-margin inset; Phase E/ux owns the final value */
  bottom: -4px; /* relative to the hairline at the rail container's top edge */
  line-height: 0;
}
```

- [ ] **Step 3: Manual verification.** Run `npm run dev`, open the app, and check: (a) a small ink bird stands on the left end of the bottom hairline, facing right toward the card; (b) she breathes — a barely perceptible vertical swell every 3.5s; (c) toggle dark mode (Settings, or add `class="dark"` to `<html>` in devtools) — the bird inverts to off-white with the eye knockout staying background-colored, with **zero** mascot-specific theme code; (d) no drop shadow, no panel, no frame anywhere near her.
- [ ] **Step 4: Commit.** `git add -A` then `git commit -m "feat: perch Phoebe on the rail at 40px/32px"`

---

### Task F.8: Failing component test — governance + arbitration (TDD for the controller)

This is the component test the canon asks for (tech.md §15-C; phase scope): priority arbitration and governance — **no reaction while a card is face-up unanswered**, **+150ms start**, **one reaction per card**, **no interrupts**.

- [ ] **Step 1: Write the failing tests.** Append to `src/app/components/Phoebe.test.tsx`:

```tsx
import { act } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { mascot } from './Phoebe';
import type { MascotReactFlags } from './mascotReactions';

const flags = (over: Partial<MascotReactFlags> = {}): MascotReactFlags => ({
  correct: true,
  isReclaim: false,
  isRecover: false,
  settledNow: false,
  chainMilestone: null,
  leveledUp: false,
  ...over,
});

const stateOf = (container: HTMLElement) =>
  container.querySelector('svg.phoebe')!.getAttribute('data-state');

describe('governance (§4.3) + arbitration through mascot.react()', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('rule 1 — never reacts while a card is face-up unanswered (pre-reveal react is swallowed)', () => {
    const { container } = render(<Phoebe size={40} thinking />);
    act(() => {
      mascot.react(flags());
      vi.advanceTimersByTime(5000);
    });
    expect(stateOf(container)).toBe('thinking');
  });

  it('rule 2 — the reaction starts +150ms after reveal, not a frame sooner', () => {
    const { container } = render(<Phoebe size={40} />);
    act(() => {
      mascot.react(flags({ leveledUp: true }));
      vi.advanceTimersByTime(149);
    });
    expect(stateOf(container)).toBe('idle');
    act(() => vi.advanceTimersByTime(1));
    expect(stateOf(container)).toBe('levelup');
  });

  it('rule 3 — one reaction per card; the latch re-arms on the next draw', () => {
    const { container } = render(<Phoebe size={40} />);
    act(() => {
      mascot.react(flags());
      vi.advanceTimersByTime(150);
    });
    expect(stateOf(container)).toBe('correct');
    act(() => vi.advanceTimersByTime(570)); // the hop completes
    expect(stateOf(container)).toBe('idle');
    act(() => {
      mascot.react(flags({ leveledUp: true })); // same card: swallowed
      vi.advanceTimersByTime(2000);
    });
    expect(stateOf(container)).toBe('idle');
    act(() => {
      mascot.set('draw'); // next card re-arms
      vi.advanceTimersByTime(450);
      mascot.react(flags());
      vi.advanceTimersByTime(150);
    });
    expect(stateOf(container)).toBe('correct');
  });

  it('rule 4 — a reaction in flight cannot be interrupted by set()', () => {
    const { container } = render(<Phoebe size={40} />);
    act(() => {
      mascot.react(flags({ chainMilestone: 20 }));
      vi.advanceTimersByTime(150);
    });
    expect(stateOf(container)).toBe('sally');
    act(() => mascot.set('chain5'));
    expect(stateOf(container)).toBe('sally');
    act(() => vi.advanceTimersByTime(900));
    expect(stateOf(container)).toBe('idle');
  });

  it('priority — a stacked flip plays only the highest reaction', () => {
    const { container } = render(<Phoebe size={40} />);
    act(() => {
      mascot.react(flags({ isReclaim: true, settledNow: true, chainMilestone: 100, isRecover: true }));
      vi.advanceTimersByTime(150);
    });
    expect(stateOf(container)).toBe('reclaim');
  });

  it('the wake exception — first draw while asleep plays wake (1300ms), then settles', () => {
    const { container } = render(<Phoebe size={40} asleep />);
    expect(stateOf(container)).toBe('asleep');
    act(() => mascot.set('draw'));
    expect(stateOf(container)).toBe('wake');
    act(() => vi.advanceTimersByTime(1300));
    expect(stateOf(container)).toBe('idle');
  });
});
```

- [ ] **Step 2: Run, expect fail.** `npx vitest run src/app/components/Phoebe.test.tsx` — fails with `No matching export in "src/app/components/Phoebe.tsx" for import "mascot"`.
- [ ] **Step 3: Commit the red test.** `git add -A` then `git commit -m "test: mascot governance and arbitration component spec (red)"`

---

### Task F.9: The controller — `mascot.set()` / `mascot.react()` (mascot.md §4.3, §7.2)

The integration surface is one function pair on a module singleton named `mascot`, exactly as §7.2 writes it. Returns to base use a duration-table timeout rather than `animationend` (same contract; deterministic under jsdom fake timers, and immune to jsdom's missing animation events) — implementation technique, `[G]`-style.

- [ ] **Step 1: Implement the state machine.** Replace the entire body of `src/app/components/Phoebe.tsx` **above the `return (`** (keep the JSX from Task F.5 unchanged except where noted) with:

```tsx
// src/app/components/Phoebe.tsx  (controller portion — JSX from Task F.5 follows unchanged)
import { useCallback, useEffect, useRef, useState } from 'react';
import './phoebe.css';
import {
  pickReaction,
  REACTION_DELAY_MS,
  REACTION_MS,
  type MascotReactFlags,
  type MascotState,
} from './mascotReactions';

export interface PhoebeProps {
  size: 96 | 40 | 32 | 24;
  growthStage?: 0 | 1 | 2 | 3 | 4;
  thinking?: boolean;
  asleep?: boolean;
  calm?: boolean;
  reducedMotion?: boolean;
}

const RESTING = new Set<MascotState>(['idle', 'thinking', 'drift', 'asleep']);

// §7.2 — "Integration surface is one function." Module singleton; the mounted (non-calm)
// instance registers itself. The game loop calls it once per beat; §4.3's priority/collision
// logic lives inside the component.
let impl: { set: (s: MascotState) => void; react: (f: MascotReactFlags) => void } | null = null;
export const mascot = {
  set(state: MascotState): void {
    impl?.set(state);
  },
  react(flags: MascotReactFlags): void {
    impl?.react(flags);
  },
};

export function Phoebe({
  size,
  growthStage = 0,
  thinking = false,
  asleep = false,
  calm = false,
  reducedMotion = false,
}: PhoebeProps) {
  const [state, setState] = useState<MascotState>(
    asleep ? 'asleep' : thinking ? 'thinking' : 'idle',
  );
  const stateRef = useRef(state);
  stateRef.current = state;
  const thinkingRef = useRef(thinking);
  thinkingRef.current = thinking;
  const reactedThisCard = useRef(false);
  const reactionTimer = useRef<number | undefined>(undefined);
  const delayTimer = useRef<number | undefined>(undefined);

  const inFlight = () => !RESTING.has(stateRef.current);
  const baseState = (): MascotState => (thinkingRef.current ? 'thinking' : 'idle');

  // Enter a transient state and schedule the return to base after its §5.2/§5.3 duration.
  const enter = useCallback((s: MascotState) => {
    setState(s);
    const ms = REACTION_MS[s];
    if (ms !== undefined) {
      window.clearTimeout(reactionTimer.current);
      reactionTimer.current = window.setTimeout(() => setState(baseState()), ms);
    }
  }, []);

  const set = useCallback(
    (s: MascotState) => {
      if (RESTING.has(s)) {
        if (!inFlight()) setState(s); // base states never cut a reaction short (§4.3 rule 4)
        return;
      }
      if (s === 'draw' || s === 'streak') {
        reactedThisCard.current = false; // a new card re-arms the one-reaction latch (§4.3 rule 3)
        if (stateRef.current === 'asleep') {
          enter('wake'); // §5.3: she wakes on the first card draw — the 1300ms licensed exception
          return;
        }
      }
      if (s === 'look' && thinkingRef.current) return; // rule 1: still while you think — tap included
      if (inFlight()) return; // rule 4: a reaction in flight cannot be interrupted
      enter(s);
    },
    [enter],
  );

  const react = useCallback(
    (f: MascotReactFlags) => {
      if (thinkingRef.current) return; // rules 1+2: never pre-reveal; the flip is THE reveal
      if (reactedThisCard.current) return; // rule 3: one reaction per card, no queuing, no spam
      reactedThisCard.current = true;
      window.clearTimeout(delayTimer.current);
      delayTimer.current = window.setTimeout(() => {
        const reaction = pickReaction(f);
        // §5.2 tilt variant: 1-in-6 wrong answers get no tilt — she simply keeps watching.
        if (reaction === 'wrong' && Math.random() < 1 / 6) return;
        if (!inFlight()) enter(reaction); // rule 4 collapse: never a second reaction
      }, REACTION_DELAY_MS); // rule 2: verdict first, bird second — +150ms after reveal
    },
    [enter],
  );

  // The rail instance owns the singleton; calm instances (Ledger 24px) never register —
  // they are breath + blink only, never reactive (§6.2).
  useEffect(() => {
    if (calm) return;
    impl = { set, react };
    return () => {
      impl = null;
    };
  }, [calm, set, react]);

  // Manual-storyboard / dev hook (Phase H's panel also drives `mascot` directly).
  useEffect(() => {
    if (import.meta.env.DEV) {
      (window as unknown as { __phoebe?: typeof mascot }).__phoebe = mascot;
    }
  }, []);

  // Prop-driven thinking: entering/leaving the face-up beat only ever moves between base states.
  useEffect(() => {
    if (stateRef.current === 'idle' || stateRef.current === 'thinking') {
      setState(thinking ? 'thinking' : 'idle');
    }
  }, [thinking]);

  // cleanup
  useEffect(
    () => () => {
      window.clearTimeout(reactionTimer.current);
      window.clearTimeout(delayTimer.current);
    },
    [],
  );

  return (
    /* JSX exactly as authored in Task F.5, with ONE addition on the <svg> element: */
    /*   onClick={calm ? undefined : () => set('look')}                              */
    /* — §5.2 tap: you asked; she looks. No tooltip, no text — mute is mute.        */
    /* (She is aria-hidden decoration; the tap is a discovered behavioral reward,   */
    /* deliberately not in the tab order.)                                          */
  );
}
```

(Concretely: keep Task F.5's `<svg …>` block verbatim and add the `onClick` attribute shown in the comment.)
- [ ] **Step 2: Run, expect green.** `npx vitest run src/app/components/Phoebe.test.tsx` — all 8 tests pass (2 structural + 6 governance).
- [ ] **Step 3: Run the whole suite.** `npx vitest run src/app/components` — everything in this folder green.
- [ ] **Step 4: Commit.** `git add -A` then `git commit -m "feat: mascot set/react controller with 4.3 governance"`

---

### Task F.10: Idle schedulers — blink 3–8s, wag 9–18s, weight-shift 30–45s (mascot.md §5.1)

Two-plus `setTimeout` schedulers re-arming with random delays; the tail/weight-shift schedulers pause while thinking (§7.2). `Math.random` is fine here — the ESLint entropy ban covers `src/engine`/`src/content` only (tech.md §3); idle jitter is presentation, not gameplay.

- [ ] **Step 1: Add the scheduler helpers.** In `src/app/components/Phoebe.tsx`, above the component, add:

```tsx
const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Restartable one-shot CSS animation: drop the class, force a style flush, re-add. */
function playClass(el: Element | null, cls: string, ms: number): void {
  if (!el) return;
  el.classList.remove(cls);
  void (el as SVGElement).getBoundingClientRect();
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), ms + 50);
}
```

- [ ] **Step 2: Add element refs.** Inside the component, before the controller callbacks, add the refs and wire them onto the JSX elements (`ref={lidRef}` on the `.lid` rect, `ref={tailRef}` on the `.tail` group, `ref={rootRef}` on the `.root` group, `ref={headRef}` on the `.head` group):

```tsx
const lidRef = useRef<SVGRectElement>(null);
const tailRef = useRef<SVGGElement>(null);
const rootRef = useRef<SVGGElement>(null);
const headRef = useRef<SVGGElement>(null);
const growthRef = useRef(growthStage);
growthRef.current = growthStage;
```

- [ ] **Step 3: Add the schedulers.** Inside the component, after the controller effects, add:

```tsx
// ── the observing idle, scheduled (§5.1) — non-harmonic periods ──────────────────────

// Blink: random 3–8s; 15% chance of a double-blink (+200ms). Runs while idle AND while
// thinking (the one motion allowed during the face-up beat besides breath — §4.3 rule 1).
useEffect(() => {
  let t = 0;
  let t2 = 0;
  const arm = () => {
    t = window.setTimeout(fire, rand(3000, 8000));
  };
  const fire = () => {
    if (stateRef.current === 'idle' || stateRef.current === 'thinking') {
      playClass(lidRef.current, 'is-blinking', 200);
      if (Math.random() < 0.15) {
        t2 = window.setTimeout(() => playClass(lidRef.current, 'is-blinking', 200), 400);
      }
    }
    arm();
  };
  arm();
  return () => {
    window.clearTimeout(t);
    window.clearTimeout(t2);
  };
}, []);

// Tail-wag: random 9–18s, idle only — suppressed while thinking (§4.3 rule 1).
// §5.4 L5 (growth >= 1): 1-in-4 wags repeat once, softer — the double pump.
useEffect(() => {
  if (calm) return;
  let t = 0;
  let t2 = 0;
  const arm = () => {
    t = window.setTimeout(fire, rand(9000, 18000));
  };
  const fire = () => {
    if (stateRef.current === 'idle' && !thinkingRef.current) {
      playClass(tailRef.current, 'is-wagging', 450);
      if (growthRef.current >= 1 && Math.random() < 0.25) {
        t2 = window.setTimeout(() => playClass(tailRef.current, 'is-wagging-soft', 450), 480);
      }
    }
    arm();
  };
  arm();
  return () => {
    window.clearTimeout(t);
    window.clearTimeout(t2);
  };
}, [calm]);

// Weight-shift: random 30–45s, ±1deg about the feet, idle only.
// §5.4 L15 (growth >= 3): 1-in-3 shifts add a 4deg head-cock toward the card.
useEffect(() => {
  if (calm) return;
  let t = 0;
  const arm = () => {
    t = window.setTimeout(fire, rand(30000, 45000));
  };
  const fire = () => {
    if (stateRef.current === 'idle' && !thinkingRef.current && rootRef.current) {
      rootRef.current.style.setProperty('--shift-deg', `${Math.random() < 0.5 ? -1 : 1}deg`);
      playClass(rootRef.current, 'is-shifting', 600);
      if (growthRef.current >= 3 && Math.random() < 1 / 3) {
        playClass(headRef.current, 'is-cocked', 600);
      }
    }
    arm();
  };
  arm();
  return () => window.clearTimeout(t);
}, [calm]);

// §5.4 L10 (growth >= 2) — the stretch: every 60–90s, scaleY to 1.045 over 900ms with the
// head rising 2deg. Suppressed by thinking exactly like the wag; yields to any reaction.
useEffect(() => {
  if (calm) return;
  let t = 0;
  const arm = () => {
    t = window.setTimeout(fire, rand(60000, 90000));
  };
  const fire = () => {
    if (growthRef.current >= 2 && stateRef.current === 'idle' && !thinkingRef.current) {
      playClass(rootRef.current, 'is-stretching', 900);
      playClass(headRef.current, 'is-stretch-rise', 900);
    }
    arm();
  };
  arm();
  return () => window.clearTimeout(t);
}, [calm]);
```

- [ ] **Step 4: Run the suite (schedulers must not break fake-timer tests).** `npx vitest run src/app/components` — still green. (The governance tests advance timers; scheduled blinks firing mid-test only toggle a class, never `data-state`.)
- [ ] **Step 5: Manual verification.** `npm run dev` → watch the rail bird for ~60 seconds: she blinks at irregular 3–8s intervals (occasionally a quick double), pumps her tail downward every 9–18s, and once in a while rocks ±1° on her feet. While a card front is up (`data-thinking` set), confirm the tail and weight-shift go still and **only** breath + blink continue.
- [ ] **Step 6: Commit.** `git add -A` then `git commit -m "feat: mascot idle schedulers with thinking suppression"`

---### Task F.11: Reaction keyframes — every §5.2 behavior, bound by `data-state`

All compositor-only (`transform`/`opacity`), per mascot.md §7.2 and tech.md §12 (60fps under 6× CPU throttle is the budget). The hop keyframes are §7.2's reference block, verbatim.

- [ ] **Step 1: Append the reaction CSS.** Append to `src/app/components/phoebe.css`:

```css
/* ── reactions (§5.2): antic -> hit -> settle; bound via data-state (§7.2) ──────────── */

/* correct — the hop (~570ms): a bird's happiness leak. Reference keyframes per §7.2, verbatim. */
@keyframes phoebe-hop {
  0%   { transform: scale(1, 1)        translateY(0); }
  16%  { transform: scale(1.06, 0.92)  translateY(0);    animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  44%  { transform: scale(0.96, 1.06)  translateY(-6px); animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1); }
  72%  { transform: scale(1.03, 0.97)  translateY(0); }
  100% { transform: scale(1, 1)        translateY(0); }
}
.phoebe[data-state="correct"] .root { animation: phoebe-hop 570ms both; }
/* the energy exits through the tail: one flick during the settle */
.phoebe[data-state="correct"] .tail { animation: phoebe-wag 320ms var(--ease-settle) 250ms both; }

/* wrong — the tilt (~800ms): "huh," never "ugh". Curiosity about the fact, not the person. */
@keyframes phoebe-inhale {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(var(--inhale, 1.02)); }
}
.phoebe[data-state="wrong"] .root { animation: phoebe-inhale 160ms var(--ease-antic); }
@keyframes phoebe-tilt {
  0%  { transform: rotate(0deg); animation-timing-function: var(--ease-antic); }
  10% { transform: rotate(0deg); animation-timing-function: var(--ease-hit); }
  35% { transform: rotate(8deg); animation-timing-function: var(--ease-breath); }
  50% { transform: rotate(8deg); }
  100% { transform: rotate(0deg); } /* head returns over 400ms breath */
}
.phoebe[data-state="wrong"] .head { animation: phoebe-tilt 800ms both; }
/* one slow blink at the apex: 180ms down / 140ms hold / 200ms up */
@keyframes phoebe-blink-slow {
  0% { transform: scaleY(0); }
  35% { transform: scaleY(1); }
  62% { transform: scaleY(1); }
  100% { transform: scaleY(0); }
}
.phoebe[data-state="wrong"] .lid { animation: phoebe-blink-slow 520ms 280ms both; }
/* pupil drops toward the revealed correct answer — she's looking at the fact, not at you */
@keyframes phoebe-pupil-drop {
  0%, 20% { transform: translate(0, 0); }
  40%, 75% { transform: translate(-0.5px, 2px); }
  100% { transform: translate(0, 0); }
}
.phoebe[data-state="wrong"] .pupil { animation: phoebe-pupil-drop 800ms var(--ease-breath) both; }

/* chain x5 — double flick: two tail wags back-to-back, snappier easing than idle */
@keyframes phoebe-flick {
  0% { transform: rotate(var(--tail-rest)); animation-timing-function: var(--ease-hit); }
  45% { transform: rotate(calc(var(--tail-rest) - 14deg)); animation-timing-function: var(--ease-hit); }
  100% { transform: rotate(var(--tail-rest)); }
}
.phoebe[data-state="chain5"] .tail { animation: phoebe-flick 260ms 2 both; }

/* streak continue — noticed (§5.2): a double tail-wag on the draw beat. That's all.
   The day-stamp copy does the counting; she just notices you came back to the perch. */
.phoebe[data-state="streak"] .tail { animation: phoebe-flick 260ms 2 both; }
.phoebe[data-state="streak"] .head { animation: phoebe-glance 450ms var(--ease-breath); }
.phoebe[data-state="streak"] .pupil { animation: phoebe-pupil-glance 450ms var(--ease-breath); }

/* chain x10 — the fluff: feathers puffing, then settling. Birds fluff when content. */
@keyframes phoebe-fluff {
  0% { transform: scale(1); animation-timing-function: var(--ease-hit); }
  40% { transform: scale(1.08); animation-timing-function: var(--ease-breath); }
  75% { transform: scale(0.98); animation-timing-function: var(--ease-settle); }
  100% { transform: scale(1); }
}
.phoebe[data-state="chain10"] .root { animation: phoebe-fluff 320ms both; }

/* chain x20/x50/x100 — the sally (900ms): the ONLY flight in the app, rare by design.
   Arc keyframes per §5.2: 0% (0,0), 40% (12,-20), 60% (18,-18), 100% (0,0), ±6deg through. */
@keyframes phoebe-sally {
  0%   { transform: translate(0, 0) rotate(0deg); animation-timing-function: var(--ease-antic); }
  40%  { transform: translate(12px, -20px) rotate(-6deg); animation-timing-function: var(--ease-breath); }
  60%  { transform: translate(18px, -18px) rotate(6deg); animation-timing-function: var(--ease-settle); }
  100% { transform: translate(0, 0) rotate(0deg); }
}
.phoebe[data-state="sally"] .root { animation: phoebe-sally 900ms both; }

/* recovered — the perked hop (~790ms): the hop with the head riding 3deg raised; lands into
   the double flick at softer easing. "Oh — there it is," not triumph (§5.2). */
.phoebe[data-state="recovered"] .root { animation: phoebe-hop 570ms both; }
@keyframes phoebe-perk {
  0% { transform: rotate(0deg); }
  20%, 80% { transform: rotate(-3deg); }
  100% { transform: rotate(0deg); }
}
.phoebe[data-state="recovered"] .head { animation: phoebe-perk 570ms var(--ease-breath) both; }
@keyframes phoebe-flick-soft {
  0% { transform: rotate(var(--tail-rest)); animation-timing-function: var(--ease-breath); }
  45% { transform: rotate(calc(var(--tail-rest) - 14deg)); animation-timing-function: var(--ease-breath); }
  100% { transform: rotate(var(--tail-rest)); }
}
.phoebe[data-state="recovered"] .tail { animation: phoebe-flick-soft 220ms 350ms 2 both; }

/* settled — the deep pump (~940ms): one deliberate pump past the idle range (-20 -> -40),
   contented half-blink overlapping. A nod that exits through the tail. */
.phoebe[data-state="settled"] { --inhale: 1.03; }
.phoebe[data-state="settled"] .root { animation: phoebe-inhale 240ms var(--ease-antic); }
@keyframes phoebe-deep-pump {
  0% { transform: rotate(var(--tail-rest)); animation-timing-function: var(--ease-hit); }
  50% { transform: rotate(calc(var(--tail-rest) - 20deg)); animation-timing-function: var(--ease-breath); }
  100% { transform: rotate(var(--tail-rest)); }
}
.phoebe[data-state="settled"] .tail { animation: phoebe-deep-pump 420ms 120ms both; }
@keyframes phoebe-half-blink {
  0%, 100% { transform: scaleY(0); }
  50% { transform: scaleY(0.55); }
}
.phoebe[data-state="settled"] .lid { animation: phoebe-half-blink 300ms var(--ease-breath) 180ms both; }

/* level-up — the call (~1100ms): the only time the beak opens. Fee, bee. Unimpressed, done. */
@keyframes phoebe-call-beak {
  0% { transform: rotate(0deg); }
  9% { transform: rotate(-12deg); }  /* opens in 100ms */
  85% { transform: rotate(-12deg); }
  100% { transform: rotate(0deg); }
}
.phoebe[data-state="levelup"] .beak-top { animation: phoebe-call-beak 1100ms both; }
@keyframes phoebe-call-arc {
  0% { opacity: 1; stroke-dashoffset: 1; }
  30% { opacity: 1; stroke-dashoffset: 0; } /* draws in via stroke-dash */
  80% { opacity: 1; }
  100% { opacity: 0; stroke-dashoffset: 0; } /* arcs fade by 1100ms */
}
.phoebe[data-state="levelup"] .call-arc { animation: phoebe-call-arc 950ms var(--ease-hit) both; }
.phoebe[data-state="levelup"] .call-arc-2 { animation: phoebe-call-arc 950ms var(--ease-hit) 150ms both; } /* fee… bee */

/* reclaim — the look (~800ms): hard-cut to the front pose (0ms, same frame, a sprite-flip),
   hold 600ms with one slow blink, hard-cut back, one soft settling wag. §3.2: cuts, never morphs. */
@keyframes phoebe-cut-in-800 {
  0%, 74.9% { opacity: 1; }
  75%, 100% { opacity: 0; }
}
@keyframes phoebe-cut-out-800 {
  0%, 74.9% { opacity: 0; }
  75%, 100% { opacity: 1; }
}
.phoebe[data-state="reclaim"] .face-front { animation: phoebe-cut-in-800 800ms both; }
.phoebe[data-state="reclaim"] .face-profile { animation: phoebe-cut-out-800 800ms both; }
.phoebe[data-state="reclaim"] .tail { animation: phoebe-wag 200ms var(--ease-breath) 600ms both; }

/* tap — the look, on request (~700ms): same cut, 600ms hold, one blink, cut back. No wag —
   reclaim stays special because that look is unprompted (§5.2). */
@keyframes phoebe-cut-in-700 {
  0%, 85.6% { opacity: 1; }
  85.7%, 100% { opacity: 0; }
}
@keyframes phoebe-cut-out-700 {
  0%, 85.6% { opacity: 0; }
  85.7%, 100% { opacity: 1; }
}
.phoebe[data-state="look"] .face-front { animation: phoebe-cut-in-700 700ms both; }
.phoebe[data-state="look"] .face-profile { animation: phoebe-cut-out-700 700ms both; }

/* the front-face slow blink mid-hold: knockout eyes close into the silhouette and reopen */
@keyframes phoebe-front-blink {
  0%, 35% { transform: scaleY(1); }
  47%, 70% { transform: scaleY(0); } /* close 100ms, hold */
  82%, 100% { transform: scaleY(1); } /* open 100ms */
}
.phoebe[data-state="reclaim"] .eyes-front,
.phoebe[data-state="look"] .eyes-front { animation: phoebe-front-blink 600ms linear both; }

/* drift — the soft eye (§5.2): lid eases to 40% closed for the duration; breathing only.
   A card that asks nothing gets a bird that expects nothing. Persistent state, no keyframes —
   the .lid base transition (400ms breath) carries it in and out. */
.phoebe[data-state="drift"] .lid { transform: scaleY(0.4); }
```

- [ ] **Step 2: Manual spot-check.** `npm run dev`, open the browser console, and fire each one against the rail bird (the dev hook from Task F.9):
  - `__phoebe.set('correct')` → squash, a small hop off the rail, land-squash, one tail flick. Total feels like half a second.
  - `__phoebe.set('wrong')` → tiny inhale, head tips 8° with one slow blink, pupil drops, head eases back. Curious, never sad.
  - `__phoebe.set('chain5')` / `('chain10')` / `('sally')` → two snappy flicks / a quick feather-puff / the one flight: out along a small arc and back to the perch.
  - `__phoebe.set('recovered')` / `('settled')` / `('levelup')` → hop with head raised then double flick / one slow deep tail pump with a half-lid / beak opens, two arcs draw and fade.
  - `__phoebe.set('reclaim')` / `('look')` → instant cut to a front-facing bird staring at you, one slow blink, instant cut back (reclaim adds a settling wag). Confirm the swap is a **cut** — zero cross-fade frames.
- [ ] **Step 3: Confirm tests still pass.** `npx vitest run src/app/components`
- [ ] **Step 4: Commit.** `git add -A` then `git commit -m "feat: full mascot reaction keyframe set per mascot.md 5.2"`

---

### Task F.12: Sleep and wake (mascot.md §5.3, storyboard C)

- [ ] **Step 1: Append sleep/wake CSS.** Append to `src/app/components/phoebe.css`:

```css
/* ── sleep / wake (§5.3) ───────────────────────────────────────────────────── */

/* asleep: head tucked 16deg, lid closed (nearly a plain ink blob — which is the joke),
   breathing slowed to 5000ms at slightly deeper amplitude. No banner, no guilt. */
.phoebe[data-state="asleep"] .root { animation: phoebe-breath-asleep 5000ms var(--ease-breath) infinite; }
@keyframes phoebe-breath-asleep {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(1.02); }
}
.phoebe[data-state="asleep"] .head { transform: rotate(16deg); }
.phoebe[data-state="asleep"] .lid { transform: scaleY(1); }

/* wake (~1300ms, the licensed exception — A21): untuck 500ms hit -> two quick blinks
   (+180ms apart) -> the shake (±3deg, 3 cycles, 350ms) -> one tail wag -> stillness. */
.phoebe[data-state="wake"] .head { animation: phoebe-untuck 500ms var(--ease-hit) both; }
@keyframes phoebe-untuck {
  0% { transform: rotate(16deg); }
  100% { transform: rotate(0deg); }
}
.phoebe[data-state="wake"] .lid { animation: phoebe-wake-blinks 480ms 500ms both; }
@keyframes phoebe-wake-blinks {
  0% { transform: scaleY(1); }   /* still closed */
  20%, 40% { transform: scaleY(0); } /* blink one: open */
  55% { transform: scaleY(1); }  /* beat — quick close */
  75%, 100% { transform: scaleY(0); } /* blink two: open, stays open */
}
.phoebe[data-state="wake"] .root {
  animation: phoebe-breath 3500ms var(--ease-breath) infinite, phoebe-shake 350ms 800ms;
}
@keyframes phoebe-shake { /* a bird shedding sleep */
  0%, 100% { transform: rotate(0deg); }
  17% { transform: rotate(3deg); }
  33% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
  67% { transform: rotate(-3deg); }
  83% { transform: rotate(2deg); }
}
.phoebe[data-state="wake"] .tail { animation: phoebe-wag 250ms var(--ease-hit) 1050ms both; }
```

- [ ] **Step 2: Manual verification (storyboard C).** `npm run dev`, console: `__phoebe.set('asleep')` → head tucks into the body, lid closes (she becomes nearly a plain silhouette), breathing visibly slower/deeper. Then `__phoebe.set('draw')` → untuck (500ms), two quick blinks, the ±3° shake, one tail wag, then still — total ≈1.3s, **zero guilt theater**. (The wake-on-draw routing is the controller branch from Task F.9; the asleep-at-boot trigger wires in Task F.15.)
- [ ] **Step 3: Run the suite.** `npx vitest run src/app/components` — the wake test from F.8 still green.
- [ ] **Step 4: Commit.** `git add -A` then `git commit -m "feat: mascot sleep and 1300ms wake sequence"`

---

### Task F.13: Reduced motion — every reaction degrades to its blink signature (mascot.md §7.3)

The blink is the atom of the character. Transforms off; opacity cuts (reclaim/look) are vestibularly safe and stay; the arcs fade without expansion.

- [ ] **Step 1: Append the reduced-motion CSS.** Append to `src/app/components/phoebe.css`:

```css
/* ── reduced motion (§7.3): all transforms off; reactions degrade to blink signatures.
   Driven by data-motion="reduced" from useMotionPolicy() — OS pref OR the Settings toggle
   (tech.md §1: binary, no 'full' override). Never the raw media query in a component. ── */
.phoebe[data-motion="reduced"] .root,
.phoebe[data-motion="reduced"] .tail,
.phoebe[data-motion="reduced"] .head,
.phoebe[data-motion="reduced"] .pupil,
.phoebe[data-motion="reduced"] .beak-top,
.phoebe[data-motion="reduced"] .eyes-front { animation: none !important; }
.phoebe[data-motion="reduced"] .lid { transition: none; }
/* static poses survive (they are pose, not motion): tail rest angle, asleep tuck + closed lid.
   Idle growth details are all transforms, so they simply switch off (§7.3). */

/* correct: quick double-blink · recovered: double + one slow */
.phoebe[data-motion="reduced"][data-state="correct"] .lid,
.phoebe[data-motion="reduced"][data-state="streak"] .lid { animation: phoebe-blink 200ms 2 both; }
.phoebe[data-motion="reduced"][data-state="recovered"] .lid {
  animation: phoebe-blink 200ms 2, phoebe-blink-slow 520ms 450ms both;
}
/* wrong: slow blink */
.phoebe[data-motion="reduced"][data-state="wrong"] .lid { animation: phoebe-blink-slow 520ms both; }
/* settled: one long half-lid close and release */
.phoebe[data-motion="reduced"][data-state="settled"] .lid { animation: phoebe-half-blink 800ms var(--ease-breath) both; }
/* chain milestones and level-up: blink */
.phoebe[data-motion="reduced"][data-state="chain5"] .lid,
.phoebe[data-motion="reduced"][data-state="chain10"] .lid,
.phoebe[data-motion="reduced"][data-state="sally"] .lid,
.phoebe[data-motion="reduced"][data-state="levelup"] .lid { animation: phoebe-blink 200ms both; }
/* level-up arcs: fade in/out without expansion */
.phoebe[data-motion="reduced"][data-state="levelup"] .fx path {
  stroke-dashoffset: 0;
  animation: phoebe-arc-fade 1100ms both;
}
@keyframes phoebe-arc-fade {
  0%, 80% { opacity: 1; }
  100% { opacity: 0; }
}
/* reclaim and tap keep the front-face cut + slow blink: the cut is opacity-only and the
   front blink must survive, so re-assert it after the blanket animation:none above. */
.phoebe[data-motion="reduced"][data-state="reclaim"] .eyes-front,
.phoebe[data-motion="reduced"][data-state="look"] .eyes-front {
  animation: phoebe-front-blink 600ms linear both !important;
}
/* wake: the lid opens. That is the whole ceremony. */
.phoebe[data-motion="reduced"][data-state="wake"] .lid { animation: phoebe-lid-open 300ms var(--ease-breath) both; }
@keyframes phoebe-lid-open {
  0% { transform: scaleY(1); }
  100% { transform: scaleY(0); }
}
```

- [ ] **Step 2: Wire the prop on the rail.** In `src/app/components/PerchRail.tsx`, pass the policy through (the hook is Phase D's `useMotionPolicy` from `src/app/hooks/` — it returns whether reduction is in effect; adapt this one line if Phase D shaped its return differently):

```tsx
import { useMotionPolicy } from '../hooks/useMotionPolicy';
// …
const reducedMotion = useMotionPolicy();
// …
<Phoebe size={popup ? 32 : 40} reducedMotion={reducedMotion} />
```

- [ ] **Step 3: Manual verification.** `npm run dev` → DevTools → Rendering panel → "Emulate CSS media feature prefers-reduced-motion: reduce". Console-fire `__phoebe.set('correct')` (quick double-blink, **no hop**), `('wrong')` (one slow blink, no tilt), `('sally')` (single blink, no flight), `('levelup')` (blink; arcs appear and fade in place, never draw outward), `('reclaim')` (front-face cut still happens — it's opacity — plus the slow blink), `('asleep')` then `('draw')` (static closed lid; wake = lid opens, nothing else moves). She degrades to a still observer who occasionally blinks — still alive.
- [ ] **Step 4: Run the suite.** `npx vitest run src/app/components`
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: reduced-motion blink signatures per mascot.md 7.3"`

---

### Task F.14: Idle growth at L5/10/15/20 (mascot.md §5.4)

The schedulers from Task F.10 already gate the L5 double pump, L10 stretch, and L15 head-cock on `growthRef`. This task adds their CSS and the L20 one-liner. Details are idle-layer only, transform-only, cumulative, permanent, and **never announced** — no copy, no badge, ever.

- [ ] **Step 1: Append the growth CSS.** Append to `src/app/components/phoebe.css`:

```css
/* ── idle growth (§5.4): one tiny cosmetic detail per MASCOT_GROWTH_LEVELS threshold.
   A stranger should not notice; a regular should feel it. Never announced. ── */

/* L20 — the settled perch: the resting tail relaxes to -24deg; the idle wag re-bases with it
   (every wag/pump keyframe pivots on --tail-rest). Permanent, static, one line of CSS. */
.phoebe[data-growth="4"] { --tail-rest: -24deg; }

/* L10 — the stretch (scheduler-armed every 60–90s at growth >= 2): a bird loosening up
   on a perch it trusts. */
.phoebe .root.is-stretching {
  animation: phoebe-breath 3500ms var(--ease-breath) infinite, phoebe-stretch 900ms var(--ease-breath);
}
@keyframes phoebe-stretch {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(1.045); }
}
.phoebe .head.is-stretch-rise { animation: phoebe-stretch-rise 900ms var(--ease-breath); }
@keyframes phoebe-stretch-rise {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-2deg); }
}

/* L15 — the head-cock (rides 1-in-3 weight-shifts at growth >= 3): 4deg toward the card,
   held through the shift. She knows where the next one comes from. */
.phoebe .head.is-cocked { animation: phoebe-head-cock 600ms var(--ease-breath); }
@keyframes phoebe-head-cock {
  0%, 100% { transform: rotate(0deg); }
  35%, 75% { transform: rotate(-4deg); }
}

/* L5 — the double pump: pure scheduler logic (Task F.10) + the phoebe-wag-soft keyframes
   already defined in the idle block. No additional CSS needed; recorded here for the audit. */
```

- [ ] **Step 2: Manual verification.** `npm run dev`. In React DevTools, set the rail `Phoebe` element's `growthStage` prop to `4` (or temporarily hardcode `growthStage={4}` in PerchRail and revert). Confirm: the resting tail hangs slightly lower (−24°), idle wags pivot from the new base; within ~90s you catch one stretch; some weight-shifts carry a small head-cock; roughly a quarter of idle wags repeat with a softer second pump. Set back to `0` and confirm all four details vanish. (Phase H's dev panel "Set idle growth stage 0–4" makes this a one-click check later.)
- [ ] **Step 3: Run the suite.** `npx vitest run src/app/components`
- [ ] **Step 4: Commit.** `git add -A` then `git commit -m "feat: idle growth details at L5/10/15/20 per mascot.md 5.4"`

---

### Task F.15: Consuming the stream — PerchRail bridge + the Phase E reveal contract

The mascot's inputs (mascot.md §7.2/§12-B): card draw, verdict flags, level-up, new-streak-day, `daysSinceLastSession` + level at boot, drift enter/exit, tap. Tap is already on the SVG (F.9). Everything except the verdict call derives from the store (`src/app/store.ts`, Phase D) — the verdict call must come from the loop at **reveal-visible** (the flip timing handshake, mascot.md §12-E), so it is a documented one-line contract for Phase E/I.

- [ ] **Step 1: Wire the store-derived props and beats in PerchRail.** In `src/app/components/PerchRail.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_ECONOMY, levelForXp, localDayKey } from '@engine';
import { useStore } from '../store';
import { mascot, Phoebe } from './Phoebe';
import { growthStageForLevel, isLongAbsence } from './mascotReactions';

// inside the PerchRail component body:
const progress = useStore((s) => s.progress);
const currentCard = useStore((s) => s.currentCard);

// §4.3 rule 1 — thinking = a quiz card face-up, unanswered (breathers are not thinking).
const isDrift = currentCard != null && 'kind' in currentCard; // BreatherCard has `kind`
const thinking = currentCard != null && !isDrift && progress.live?.phase === 'front';

// §5.4 — growth stage derives from the level B already persists; nothing new is stored.
const growthStage = growthStageForLevel(
  levelForXp(progress.xp, DEFAULT_ECONOMY),
  DEFAULT_ECONOMY.MASCOT_GROWTH_LEVELS,
) as 0 | 1 | 2 | 3 | 4;

// §5.3 — asleep is decided once, at mount (boot): >= 7 days since the last active day.
// lastActiveDay only advances on the first qualifying ANSWER, so it is still yesterday's
// value here — exactly what the sleep rule wants.
const [asleepAtBoot] = useState(() =>
  isLongAbsence(progress.lastActiveDay, localDayKey(Date.now())),
);

// §6.2 / R4 / ux §8 — the staged first-run entrance: she is ABSENT from the rail for
// Opening Run slots 1–2 and fades in (400ms, opacity only) after slot 3's flip,
// unannounced, whatever the score. openingRunIndex counts DEALT slots (B.16 bumps it
// at draw time), so "slot 3 has flipped" = index 3 with the live card revealed.
// Once true the condition never reverts (the index only climbs to 15, then nulls).
const entranceDone =
  progress.openingRunIndex === null ||
  progress.openingRunIndex > 3 ||
  (progress.openingRunIndex === 3 && progress.live?.phase === 'revealed');
// Fade only when she actually appears mid-run — returning users get no boot fade.
const hiddenAtMount = useRef(!entranceDone);

// Draw beat: every drawCounter bump is a card draw. First draw of a new streak day plays
// "noticed" (§5.2 streak continue — fires on the draw beat, never colliding with verdicts);
// every other draw plays the glance + deterministic wag. While asleep, the controller
// routes either one to the wake (§5.3).
const lastDraw = useRef(progress.drawCounter);
useEffect(() => {
  if (progress.drawCounter === lastDraw.current) return;
  lastDraw.current = progress.drawCounter;
  const newDay =
    progress.lastActiveDay !== null && progress.lastActiveDay !== localDayKey(Date.now());
  mascot.set(newDay && progress.streak > 0 ? 'streak' : 'draw');
}, [progress.drawCounter, progress.lastActiveDay, progress.streak]);

// Drift enter/exit (§5.2 the soft eye): breathers get a bird that expects nothing.
useEffect(() => {
  if (isDrift) mascot.set('drift');
  else if (!thinking) mascot.set('idle');
}, [isDrift]); // exit also happens naturally on the next draw

// render — NOTHING in the rail's mascot slot until the staged entrance (the rail
// stays bare through slots 1–2); then the bird at the left end (40px / 32px popup):
{entranceDone && (
  <span className={`perch-rail-bird${hiddenAtMount.current ? ' mascot-enter' : ''}`}>
    <Phoebe
      size={popup ? 32 : 40}
      growthStage={growthStage}
      thinking={thinking}
      asleep={asleepAtBoot}
      reducedMotion={reducedMotion}
    />
  </span>
)}
```

And append the entrance fade to `src/app/components/phoebe.css` — **opacity only**, so it is reduced-motion safe as-is (a fade is pacing, not vestibular motion; mascot §7.3 needs no variant):

```css
/* ── §6.2 staged first-run entrance: 400ms fade onto the rail after slot 3's flip. */
.mascot-enter { animation: mascot-fade-in 400ms ease-out both; }
@keyframes mascot-fade-in { from { opacity: 0 } to { opacity: 1 } }
```

- [ ] **Step 2: Write the Phase E contract where Phase E will trip over it.** Add this doc comment above the `mascot` export in `src/app/components/Phoebe.tsx`:

```ts
/**
 * THE FLIP HANDSHAKE (mascot.md §12-E, §4.3 rule 2) — for the card loop (Phase E):
 * at the exact moment the flip's verdict becomes VISIBLE (back face shown), call ONCE:
 *
 *   import { mascot } from '@/app/components/Phoebe';
 *   import { reactFlagsFromEvents } from '@/app/components/mascotReactions';
 *   import { DEFAULT_ECONOMY } from '@engine';
 *
 *   mascot.react(reactFlagsFromEvents(outcome.events, DEFAULT_ECONOMY.CHAIN_MILESTONES));
 *
 * The component itself applies the +150ms delay, the one-per-card latch, and §4.3 priority —
 * the caller adds NO delay and NO arbitration. Any flip duration works: reactions key off
 * reveal-visible, not submit. Draw / drift / thinking / sleep beats are already store-driven
 * (PerchRail); the dev panel (Phase H) drives `mascot.set()` for its Mascot section.
 */
```

- [ ] **Step 3: Manual verification.** `npm run dev`, play a few cards (or use whatever Phase E loop exists at merge time): while a card front is up she is a still silhouette (breath + blink only); on each draw she glances at the incoming card with a single tail wag; on a breather her lid drops to 40%; if Phase E's reveal call is wired, a correct answer hops **after** the verdict stamp is already visible — she confirms, never announces, and never scoops the flip. **Staged entrance (fresh profile / reset onboarding):** the rail carries no bird through slots 1–2 and slot 3's front; she fades in over 400ms right after slot 3's flip, unannounced; on reload past that point she is simply present (no boot fade).
- [ ] **Step 4: Run everything.** `npm run check` — typecheck + lint + tests + content validation all green.
- [ ] **Step 5: Commit.** `git add -A` then `git commit -m "feat: store-driven mascot beats on the perch rail and flip handshake contract"`

---

### Task F.16: Manual verification storyboard + budget audit

The per-reaction acceptance pass, transcribed from mascot.md §5.2 and §9's storyboards. Run with `npm run dev` and the console hook (`__phoebe`). Where Phase H's dev panel exists, its Mascot section ("Fire mascot reaction") replaces the console.

- [ ] **Step 1: Idle + governance sweep.** Verify against this checklist, watching the 40px rail bird:

| Trigger | What must be true |
|---|---|
| (nothing, 60s) | Breath every 3.5s; blinks at irregular 3–8s; tail pump every 9–18s; weight shift rarely. Never mechanical-looking — periods visibly non-harmonic. |
| Card face-up (thinking) | Breath + blink ONLY. Tail and body dead still. She is furniture until you answer. |
| `__phoebe.set('correct')` | Storyboard A: squash → hop off the rail (−6 units) → land-squash → settle with one tail flick. Eyes stay on the card. ~570ms. |
| `__phoebe.set('wrong')` | Tiny inhale → 8° head tilt → one slow blink at apex, pupil drops to the answer → 400ms return. Reads "huh," never "ugh." (1-in-6 real wrong answers via `react()`: no tilt at all.) |
| `__phoebe.set('chain5')` / `('chain10')` | Two snappy flicks / one quick fluff (1 → 1.08 → 0.98 → 1). Both well under a second. |
| `__phoebe.set('sally')` | The only flight: small arc out (12,−20 → 18,−18) with ±6° roll, back on the perch in 900ms. Should feel like an event. |
| `__phoebe.set('recovered')` | The hop with the head riding 3° raised, landing into a softer double flick. "Oh — there it is." |
| `__phoebe.set('settled')` | Slow inhale, one deliberate deep tail pump past the idle range, contented half-blink. Slower and deeper than any idle wag. |
| `__phoebe.set('reclaim')` | Storyboard B: instant cut to front pose → 600ms motionless hold with one slow blink → instant cut back → one soft wag. Six hundred milliseconds of being seen. No cross-fade frames anywhere. |
| `__phoebe.set('look')` (or click her) | Same cut, no trailing wag. Clicking during a face-up card does nothing. |
| `__phoebe.set('levelup')` | Beak-top hinges open −12°, two arcs draw in staggered (*fee*, *bee*), fade by 1.1s, beak closes. Unimpressed, done. |
| `__phoebe.set('streak')` | Double tail-wag on the draw beat. That's all. |
| `__phoebe.set('asleep')` then `('draw')` | Storyboard C: tucked, closed, slow-breathing blob → untuck, two blinks, shake, wag, stillness in ~1.3s. Zero guilt. |
| `__phoebe.set('drift')` | Lid eases to 40% and stays; breathing only; no blinks, no wags. Then `('idle')` releases it. |
| Fresh profile, Opening Run slots 1–3 (reset onboarding via dev panel, or a clean browser profile) | The rail holds **no bird** through slots 1–2 and slot 3's front; after slot 3's flip she fades in over 400ms (opacity only), unannounced, whatever the score (R4 / §6.2 / F.15's gate). Reload after the entrance: present immediately, no fade. |

- [ ] **Step 2: Cross-cutting sweeps.** (a) Dark mode: repeat `correct`, `reclaim`, `levelup` — ink inverts perfectly, arcs stroke in foreground ink; (b) popup: set PerchRail's `popup` to true (or Phase H's Frame toggle) — identical behavior at 32px, eye knockout still legible; (c) reduced-motion emulation — every row above degrades to its §7.3 blink signature; (d) DevTools Performance with 6× CPU throttle while firing `sally` and `levelup` — no layout/paint entries from the mascot, transforms/opacity only (tech.md §12).
- [ ] **Step 3: Budget audit (mascot.md §11: ~150 lines SVG+CSS, ~80 lines TS, 0 assets, 0 rAF).** Check: `phoebe.css` + the SVG JSX should land in the low hundreds of lines (comments excluded — the canon's count is code, not commentary); the controller + schedulers in the order of ~100 lines of TS; grep the component folder for `requestAnimationFrame` (must be zero) and for any color literal in `phoebe.css` other than the two sanctioned tokens (must be zero). Trim anything gratuitously over; do not delete canon-mandated behavior to hit a tilde-number.
- [ ] **Step 4: Final check + commit.** `npm run check`, then `git add -A` and `git commit -m "chore: mascot storyboard verification and budget audit"`

---

### Task F.17: The real favicon — 4 shapes exported from the Phoebe geometry (mascot.md §3.3)

mascot.md §3.3, the favicon row, verbatim spec: a **separate static `favicon.svg`, 4 shapes exported from the same geometry: body blob + tail + beak + eye-hole.** Squint test: *round mass, hard diagonal slash, a dot — reads "small bird"; nothing else in a tab bar looks like it.* This replaces A.14's `p.` placeholder (`public/favicon.svg`) and supersedes D.4's `public/icon.svg` interim. Without this task, v0.5 ships violating §3.3 — the asset pass is part of the phase, not optional polish.

- [ ] **Step 1: Overwrite `public/favicon.svg`** with the 4-shape export. The body path is **Task F.5's path verbatim**; the tail wedge is lengthened slightly so the "hard diagonal slash" survives 16px; the two beak wedges collapse into one closed triangle; the eye knockout bumps from r 5.5 to r 6.5 so the dot survives the downscale (mascot.md §3.3 chose 5.5/96 for 24px survival; 16px earns one more unit — tune by squint, preserve ratios). Static ink with a dark-scheme flip (favicons can't read app tokens):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <!-- mascot.md §3.3: 4 shapes from §3.1's geometry — body blob + tail wedge +
       beak + eye-hole. Squint test: round mass, hard diagonal slash, a dot. -->
  <style>
    .ink { fill: #111110; }
    @media (prefers-color-scheme: dark) { .ink { fill: #F2F2EF; } }
  </style>
  <mask id="eye">
    <rect width="96" height="96" fill="#fff"/>
    <circle cx="63" cy="30" r="6.5" fill="#000"/>
  </mask>
  <g class="ink" mask="url(#eye)">
    <!-- body blob: F.5's path, verbatim -->
    <path d="M 55 13.5
             C 61 12.5 68.5 15.5 72.8 21.5
             C 75 24.8 76 28.3 76 32
             C 76 37.5 73.6 42.6 69.8 46.2
             C 71.4 49.6 70.6 54.4 70 58
             C 68.6 67.4 62.4 75.2 53 78
             C 51 78.6 49 79 47 79
             C 34.3 79 24 69.6 24 58
             C 24 47.4 32.6 38.6 43.6 37.2
             C 44.6 30.4 47.4 23.4 51.6 18
             C 52.6 16.2 53.7 14.6 55 13.5
             Z"/>
    <!-- tail wedge: F.5's trapezoid, tip pulled to x=2 so the slash reads at 16px -->
    <polygon points="26,59 2,58.5 2,65.5 26,65"/>
    <!-- beak: the two F.5 wedges as one closed triangle -->
    <polygon points="75,30 86,33.5 75,37"/>
  </g>
</svg>
```

- [ ] **Step 2: Re-point the references.** In `index.html`, set `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` (D.4 pointed it at `/icon.svg`). In `public/manifest.webmanifest`, set the icons array to `[{ "src": "/favicon.svg", "type": "image/svg+xml", "sizes": "any", "purpose": "any" }]`. Delete `public/icon.svg` (the placeholder has no remaining consumer).
- [ ] **Step 3: The squint test (the acceptance check, mascot.md §3.3).** `npm run dev`; check the browser tab at actual size, then DevTools → Application → Manifest icon preview, then an `<img src="/favicon.svg" width="16">` scratch page at 16/24/32px, in BOTH OS color schemes. Pass criteria: round mass + hard diagonal slash + a visible dot = "small bird" at 16px; the eye-hole never fills in; no shape reads as a square or a blob-with-noise. If the eye fills, bump its radius; if the tail vanishes, widen the wedge — tune by eye, preserve ratios (mascot.md §3.1's standing instruction).
- [ ] **Step 4: Verify nothing else regressed** — `npm run build` (the manifest copies through), `npm run check` green.
- [ ] **Step 5: Commit** — `git add public/favicon.svg public/manifest.webmanifest index.html` then `git rm public/icon.svg` (if not already staged) and `git commit -m "feat: real 4-shape bird favicon from the F.5 geometry (mascot 3.3)"`
