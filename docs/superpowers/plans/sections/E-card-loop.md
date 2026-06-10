## Phase E: Card loop

When this phase is done: the product's core surface exists — `FlipCard` and its answer forms render ux.md §3's card anatomy pixel-for-pixel (chip, top-right slot, 56px option stack, type-in input, the four-stamp back face with the conditional sub-line, payoff, day stamp + riders, copy affordance), `DriftCard` renders R15's bare drift anatomy (single face, `drift` micro-label, tap anywhere — Task E.7b), the loop moves on ux.md §4's exact motion (draw springs, 200ms commit-hold, ~520ms `rotateX` flip identical for every outcome, reveal cascade, the post-reveal reclaim pulse — the only moving color, the never-overlapped 600ms inhale), speaks voice.md's strings through a **data-driven copy module** with voice §8's rotation + arbitration rules, and plays keyboard-complete per ux §12. The mascot handshake (Task F.15's contract) fires at reveal-visible.

**Task split (the Phase map's promise, made explicit):**

| Group | Tasks | Depends on |
|---|---|---|
| **Component-local — parallel-safe before Phase I** | E.1–E.11 (E.7b included) | A + B + C + D only. E.1–E.3 (the copy module) are additionally **prerequisites of Phase I** (Tasks I.4–I.5 consume them) and of Phase G (level titles, Ledger lines) — run them first. |
| **Container-dependent** | E.12–E.14 | Phase I's stream container (I.2/I.5) and Phase F's `mascot.react` (F.15). |

**Depends on:** Phase A (tokens incl. `--flip-duration`/`--flip-ease`/`--draw-gap` from A.11 — **this phase consumes them, it does not create them**), Phase B (engine barrel), Phase C (`allCards`, `categories`), Phase D (store, hooks, `cn()`, PerchRail slots).
**Canon:** ux.md §3–§5, §8, §11–§12, §14; voice.md §5, §8–§9; gameplay §3, §6.2, §7; mascot §12-E; adjudications R5/R7/R11/R13/R14/R17/R18.1/R20/A1/A11/A20/A22.
**Conventions:** components in `src/app/components/`, tests `*.test.tsx` in the **app** Vitest project. The A.19 test-setup matchMedia stub covers hook mounts. Strings NEVER appear as literals inside components — every user-facing string comes from the copy module (E.1) or props (voice §8: workstream G stores pools as data, not literals).

---

### E.1 — The copy module (string infrastructure — voice §8's data contract)

- [ ] **Task E.1: `src/app/copy/strings.ts` — voice §5's complete inventory as data**

  - **Step 1: Create the pool file.** Pools are string arrays keyed `{event}.{tier}[]` with `{braces}` template vars (voice §8, verbatim requirement). Transcribe voice §5 **byte-for-byte** — every string below is final canon; do not paraphrase:

    ```ts
    // src/app/copy/strings.ts — voice.md §5, transcribed as data (voice §8: pools are
    // string arrays keyed {event}.{tier}[]; workstream G stores them as data, not
    // literals, so content can grow without code changes). Budgets per R2.
    export const POOLS = {
      // §5.3 — verdict witty tiers (plain tier = the BARE STAMP, no string — A11)
      'right.witty': [
        'Still in there.',
        'Your neurons showed up.',
        'The brain remains undefeated.',
        'Clean.',
        'Like you never forgot it.',
      ],
      'notQuite.witty': [
        'Wrong, which is how this works.',
        'Missed. The deck remembers.',
        "It'll come back around.",
        'Not yet yours.',
        'New to you. Noted.',
        "You didn't know that. Now you do.",
      ],
      // §5.4 — rare-event pools (all-personality, cycle without immediate repeat)
      'reclaimed.sub': [
        'Wrong then. Right now.',
        'You missed this once. Not today.',
        'Second encounter, better outcome.',
        'It came back. You were ready.',
        'This is the whole system, working.',
      ],
      'recovered.sub': [
        'Missed it five cards ago. Not anymore.',
        'Short-term memory: confirmed.',
        'Caught it on the rebound.',
        'That one barely left.',
      ],
      // §5.5 — re-encounter context (when payoff2 is absent, R17)
      'reencounter.context': [
        'Second meeting. Sticking already.',
        "Third meeting — it's yours now.",
        'You two have met before.',
        'Fourth time. Old friends by now.',
      ],
      // §5.7 — level-up sub-lines
      'levelup.sub': [
        "The number went up. You're allowed to feel something.",
        'Means nothing. Yours anyway.',
        'Promoted. The pay stays the same.',
        'Quiet, internal fireworks.',
        'Less rot than yesterday. Officially.',
      ],
      // §5.8 — day-stamp riders (at most once per day)
      'daystamp.rider': [
        "Showed up again. That's most of it.",
        'Habit or affection. Either counts.',
        "Streaks are a construct. This one's yours, though.",
      ],
      // §5.9 — welcome-back (repeatable, NOT oneTime)
      'welcomeback.short': [   // 7–29 days
        '{n} days. The deck kept your seat.',
        'You came back unprompted. The best kind.',
      ],
      'welcomeback.long': [    // 30+ days
        "It's been a while. Everything you forgot is still here.",
        "Welcome back. Nothing happened. That's the point.",
      ],
      // paywall §4 — the rotating honesty pool on the paywall card's back (A19 line 2)
      'paywall.honesty': [
        'phoebe is free where it counts. This part keeps the lights on.',
        'Two shelves are free forever. This one pays the rent.',
        "We could call it premium. It's just more cards, for money.",
      ],
    } as const satisfies Record<string, readonly string[]>;
    export type PoolKey = keyof typeof POOLS;

    // One-time overrides (fire once per profile via Progress.oneTime, then retire — voice §8)
    export const ONE_TIME = {
      firstCorrect: 'First of many, statistically.',                       // §5.3
      firstMiss: "It'll come back until it's yours.",                      // §5.3 (the single licensed >40-char exception class — A11; this string fits anyway)
      firstDrift: 'No answer needed. Tap anywhere to carry on.',           // §5.10
      chainCaption: 'it counts. quietly.',                                 // §5.1 / ux §8 / A20
      firstPin: "Just {CATEGORY}, then. The other facts will wait. They're patient.", // §5.14
      fallbackNotice: "You've settled most of this. Cards will repeat. That's the deal.", // §5.14
      graceLine1: "Yesterday didn't happen. We assume you had a life.",    // §5.8
      graceLine2: "Once a week — that's the arrangement.",                 // §5.8
    } as const;

    // Fixed strings (not pools — they never rotate)
    export const FIXED = {
      settled: "Yours now. It'll come back anyway.",                       // §5.4 (rank 3)
      nearMiss: "Close enough. We're not monsters.",                       // §5.3 fuzzy (rank 5)
      typeinPlaceholder: 'type it',                                        // §5.3
      typeinReveal: 'Reveal (counts as a miss)',                           // §5.3 / R14
      copyLabel: 'copy',                                                   // §5.11
      copiedLabel: 'copied.',                                              // ux §3.3 (~800ms swap)
      caption1a: 'tap one. or press 1–4.',                                 // §5.1 slot-1 captions
      caption1b: "that's the whole game.",
    } as const;

    // §5.6 — chain milestones (threshold-keyed; fallback template for 100+)
    export const CHAIN_MILESTONE_LINES: Record<number, string> = {
      5: 'Five straight.',
      10: 'Ten in a row. Quietly impressive.',
      20: 'Twenty. Suspiciously good.',
      50: "Fifty. We didn't plan copy for this.",
    };
    export const CHAIN_MILESTONE_FALLBACK = '{n} in a row. Carry on.';

    export function chainMilestoneLine(n: number): string {
      return CHAIN_MILESTONE_LINES[n] ?? CHAIN_MILESTONE_FALLBACK.replace('{n}', String(n));
    }

    // gameplay §5.2 / voice §5.7 — level titles. 1–20 authored; past 20 procedural
    // every PROCEDURAL_TITLE_EVERY (5) levels: lowercase mono `maintained x{k}`,
    // k = (L − 20) / 5 (A9 ratified); between mints, the last minted title holds.
    export const LEVEL_TITLES: readonly string[] = [
      'Present', 'Technically Awake', 'Better Than Scrolling', 'Neurons Detected',
      'Object Permanence', 'Reliable Narrator', 'Pattern Recognizer', 'Mildly Curious',
      'Fact-Adjacent', 'Unrotted', 'Citation Needed', 'Dinner Party Threat',
      'Suspiciously Informed', 'Connoisseur of Footnotes', 'Locally Knowledgeable',
      'Polymath, Allegedly', 'Post-Roguelike', 'Walking Tangent', 'Almost Wise', 'Maintained',
    ];
    export function levelTitle(level: number, every = 5): string {
      if (level <= 20) return LEVEL_TITLES[Math.max(0, level - 1)] as string;
      const k = Math.floor((level - 20) / every);
      return k >= 1 ? `maintained x${k}` : (LEVEL_TITLES[19] as string);
    }

    /** voice §8 formatting law 4: numbers under ten render as lowercase words inside
     *  prose when rhythm wants it — the saturation card's locked-shelf count (A16). */
    export function numberAsWord(n: number): string {
      const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
      return n >= 0 && n < 10 ? (words[n] as string) : String(n);
    }
    ```

    (System-card faces — ritual interstitial, saturation, export reminder, leave-nudge, cold open, erase-confirm — are multi-line *card copy*, not sub-line pools; their strings live with their surfaces: Phase G for screens, Tasks I.3/I.4 for shell-dealt cards, each transcribing voice §5 verbatim.)
  - **Step 2: Quick test** — `src/app/copy/strings.test.tsx`: every pool string ≤ its R2 budget (verdict sub-lines ≤ 40; riders/grace ≤ 60; captions ≤ 70); `levelTitle(9)` = 'Fact-Adjacent', `levelTitle(20)` = 'Maintained', `levelTitle(25)` = 'maintained x1', `levelTitle(27)` = 'maintained x1', `levelTitle(50)` = 'maintained x6'; `chainMilestoneLine(100)` = '100 in a row. Carry on.'; `numberAsWord(4)` = 'four'.
  - **Step 3: Green, commit** — `git commit -m "feat: copy module - voice 5 string inventory as data"`

- [ ] **Task E.2: `src/app/copy/rotation.ts` — the voice §8 rotation engine (TDD)**

  - **Step 1: Failing test** — `src/app/copy/rotation.test.tsx`:
    - **70/30 at the draw level (A11):** over 1,000 draws on `createRng(42)`, `drawVerdictSubLine` returns `null` (plain = bare stamp) ~70% ± 5 and a witty string ~30% ± 5.
    - **Never the same string twice in a row:** consecutive witty picks from the same pool never repeat (assert over 500 draws).
    - **Never two witty draws in a row:** a witty result is always followed by `null`.
    - **Rare-event pools cycle without immediate repeat:** `cyclePool` on `'reclaimed.sub'` never returns the previous pick; over 5×pool-size picks every string appears.
    - Template substitution: `fill('{n} days. The deck kept your seat.', { n: 9 })` → `'9 days. The deck kept your seat.'`.
  - **Step 2: Red. Step 3: Implement:**

    ```ts
    // src/app/copy/rotation.ts — voice §8's personality budget, mechanized.
    import type { Rng } from '@engine';
    import { POOLS, type PoolKey } from './strings';

    export interface RotationState {
      lastByPool: Partial<Record<PoolKey, string>>;
      lastDrawWasWitty: boolean;
    }
    export const freshRotationState = (): RotationState => ({ lastByPool: {}, lastDrawWasWitty: false });

    const WITTY_RATE = 0.3; // 70% plain / 30% witty, applied at the draw level (A11)

    /** Ordinary verdicts: plain tier = bare stamp (returns null); witty tier = one
     *  pool line. Never the same string twice in a row; never two witty in a row. */
    export function drawVerdictSubLine(
      rng: Rng, state: RotationState, pool: PoolKey,
    ): { text: string | null; state: RotationState } {
      if (state.lastDrawWasWitty || rng() >= WITTY_RATE) {
        return { text: null, state: { ...state, lastDrawWasWitty: false } };
      }
      return cyclePool(rng, { ...state, lastDrawWasWitty: true }, pool);
    }

    /** Rare-event pools: all-personality, uniform random, no immediate repeat. */
    export function cyclePool(
      rng: Rng, state: RotationState, pool: PoolKey,
    ): { text: string; state: RotationState } {
      const all = POOLS[pool];
      const candidates = all.length > 1 ? all.filter((s) => s !== state.lastByPool[pool]) : all;
      const text = candidates[Math.floor(rng() * candidates.length)] as string;
      return { text, state: { ...state, lastByPool: { ...state.lastByPool, [pool]: text } } };
    }

    export function fill(template: string, vars: Record<string, string | number>): string {
      return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
    }
    ```

    Rotation state is session-scoped (lives in the store, never persisted — voice §8 demands persistence only for one-time overrides, which ride `Progress.oneTime`).
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task E.3: `src/app/copy/arbitration.ts` — voice §8's 7-rank sub-line resolver (TDD)**

  - **Step 1: Failing test** — the arbitration order, one rank per case, plus collisions ("a settle on a re-encounter that also hits a chain milestone" → the settle wins; lower ranks are **skipped, never queued**):
    1. One-time overrides (first-ever correct / first-ever miss) beat everything.
    2. Reclaim/recover pools (always sub-lined — A11).
    3. The settled one-liner.
    4. Chain milestone lines.
    5. The near-miss line (`fuzzyMatched`).
    6. Re-encounter context (timesSeen ≥ 2 **and** no payoff2 shown).
    7. Ordinary witty/plain rotation (70/30; plain → `null` → bare stamp).
    Plus: exactly one line per flip; the day stamp + rider never enter this resolver (their own slot, §5.8).
  - **Step 2: Red. Step 3: Implement:**

    ```ts
    // src/app/copy/arbitration.ts — voice §8: "the highest-ranked wins and the rest
    // are skipped — never queued, never stacked." The single render rule (ux §3.3 cites it).
    import type { Rng } from '@engine';
    import { FIXED, ONE_TIME, chainMilestoneLine } from './strings';
    import { cyclePool, drawVerdictSubLine, type RotationState } from './rotation';

    export interface SubLineInput {
      correct: boolean;
      isReclaim: boolean;
      isRecover: boolean;
      settledNow: boolean;
      chainMilestone: number | null;   // exact CHAIN_MILESTONES value or null
      fuzzyMatched: boolean;
      reEncounterContext: boolean;     // timesSeen ≥ 2 && payoff2 absent (R17)
      firstEverCorrect: boolean;       // !oneTime.firstCorrectTeach && correct
      firstEverMiss: boolean;          // !oneTime.firstMissTeach && !correct
    }

    export function resolveSubLine(
      input: SubLineInput, rng: Rng, state: RotationState,
    ): { text: string | null; state: RotationState } {
      if (input.firstEverCorrect) return { text: ONE_TIME.firstCorrect, state };       // 1
      if (input.firstEverMiss) return { text: ONE_TIME.firstMiss, state };             // 1
      if (input.isReclaim) return cyclePool(rng, state, 'reclaimed.sub');              // 2
      if (input.isRecover) return cyclePool(rng, state, 'recovered.sub');              // 2
      if (input.settledNow) return { text: FIXED.settled, state };                     // 3
      if (input.chainMilestone !== null)
        return { text: chainMilestoneLine(input.chainMilestone), state };              // 4
      if (input.fuzzyMatched) return { text: FIXED.nearMiss, state };                  // 5
      if (input.reEncounterContext) return cyclePool(rng, state, 'reencounter.context'); // 6
      return drawVerdictSubLine(rng, state, input.correct ? 'right.witty' : 'notQuite.witty'); // 7
    }
    ```

  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: sub-line arbitration - voice 8 rank order"`

---

### E.2 — Answer forms (component-local)

- [ ] **Task E.4: `ChoiceList` — the 56px option stack (TDD)**

  - **Step 1: Failing component test** — `src/app/components/ChoiceList.test.tsx` (tech §13's named component test):
    - Renders 4 options as real `<button>`s in a radiogroup pattern, **in the display order passed by the parent** (the parent derives it from `live.optionOrder`; `ordered: true` cards pass `[0,1,2,3]` — ascending, unshuffled).
    - Each row shows its Mono keyboard digit (1–4) and Sans label.
    - **Keys `1`–`4` select** the corresponding row (fires `onSelect(authoredIndex)` — the component maps display position → authored index via its `order` prop).
    - **`↑`/`↓` + `Enter`** walks and commits (switch users — ux §12).
    - After selection the list is **locked** (further clicks/keys ignored) and the chosen row gets the committed style while the others fade.
  - **Step 2: Red. Step 3: Implement** `src/app/components/ChoiceList.tsx`. Props: `{ options: [string, string, string, string]; order: number[]; disabled: boolean; onSelect(authoredIndex: number): void }`. Rendering per ux §3.1: vertical stack (never a grid), 56px rows, 8px gaps, 1px `--line` border, Mono 13 digit + Sans 16 label, left-aligned; states rest → hover (`--press`, `md:` only) → focus-visible (2px ink ring) → press (`scale-[0.99]`) → committed (ink fill, bg text) while the other three fade to 40% opacity. Keyboard listener scoped to the component while enabled.
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task E.5: `TypeIn` — single mono input + the honest give-up (TDD)**

  - **Step 1: Failing test** (tech §13: "Reveal button and empty submit both flip-as-miss"):
    - Renders one input: mono 20px, centered, no box (2px ink bottom border only), autofocused, placeholder `type it` (FIXED.typeinPlaceholder), `↵` hint bottom-right in micro mono.
    - `Enter` with text → `onSubmit({ kind: 'typein', text })`.
    - **`Enter` with empty/whitespace input → the same call with the empty text** — the engine grades it a miss (R14); the input never shows "rejected" styling.
    - The **`Reveal (counts as a miss)`** text button (FIXED.typeinReveal, t-micro ink-2, 44px hit target) below the input → `onSubmit({ kind: 'typein', text: '' })`.
    - After submit the input locks.
  - **Step 2: Red. Step 3: Implement** `src/app/components/TypeIn.tsx`. No card may trap the user — there is no validation, no disabled-submit state, ever.
  - **Step 4: Green. Step 5: Commit.**

---

### E.3 — The card faces

- [ ] **Task E.6: Card chrome + the back-face anatomy (TDD)**

  Builds the pure pieces FlipCard composes. Create `src/app/components/cardParts.tsx` (+ test):

  - **Step 1: Failing tests:**
    - **`CategoryChip`:** 8×8 solid square in `var(--cat-<id>)` + Mono 12 uppercase name in **ink-2** — never colored text (color lives only in the square).
    - **`CornerSlot`** (top-right, at most ONE mono fact, ink-3): `↺ {n}` when `timesSeen ≥ 2`; `“{k} of 10”` during locked-category preview play (previews are first encounters — the two never collide); empty otherwise; **nothing else ever occupies this slot** (ux §3.1).
    - **`StampRow`:** the four fixed stamps and only those — `▪ RIGHT.` / `▪ RECLAIMED.` / `▪ RECOVERED.` (8px **ink** squares — verdicts carry no chroma, R13/A27) / `NOT QUITE.` (**no square** — wrong is the absence of celebration). Mono 13 UPPER, ≤18 chars. XP tick right of the row: `+{total}` — always the **full stacked amount** (R20), bare mono (the word "sparks" never appears in the stream — R6).
    - **Sub-line row:** renders the resolver's output (≤40 t-data ink-2) or nothing on a plain draw.
    - **`youSaid`:** wrong-only `you said {their answer}` Mono 13 ink-2 — stated, never struck through; the back never re-lists all four options.
    - **Payoff block:** Sans 17/1.5, **full ink**, left-aligned, ≤4 lines, after a 24px `--line` hairline; shows the outcome's payoff (payoff2 already substituted by the engine, R17).
    - **Fact slot (bottom-left, micro mono ink-3):** `day {n}` only on the first answered card of the day (driven by the `streak-extended` event); beneath it up to two micro-mono lines — the day-stamp rider (cyclePool `'daystamp.rider'`, at most once per day; none on day 1 for a fresh user) **or**, once ever, the two-line grace disclosure (ONE_TIME.graceLine1/2, `oneTime.graceDisclosure`, suppresses the rider that day); during the Opening Run a locked-category back shows the mono metadata fact instead: `{NAME} · locked shelf · 10 previews waiting` (wins over the day stamp for that card — ux §3.3).
    - **Copy affordance (bottom-right, R18.1):** micro mono `copy`, 44px hit target; click calls `navigator.clipboard.writeText` with voice §5.11's snippet **verbatim** (`{prompt}\n{answer}\n\n{payoff}\n\nphoebe.` — the payoff slot carries the single payoff displayed on this flip); label swaps to `copied.` for ~800ms, then back. Test with a clipboard spy; assert the exact snippet for the quarantine example (tech §8's worked example).
  - **Step 2: Red. Step 3: Implement. Step 4: Green. Step 5: Commit.**

- [ ] **Task E.7: `FlipCard` — phase machine, flip physics, reveal cascade (TDD + CSS)**

  - **Step 1: Failing test** — `src/app/components/FlipCard.test.tsx` (tech §13's FlipCard phase machine):
    - Front renders chip + corner slot + prompt (size by length: ≤60 chars `text-prompt-short`, 61–75 `text-prompt`, 76–90 `text-prompt-long` — ux §5) + the answer form (`ChoiceList` or `TypeIn` per `renderForm`).
    - **Selecting an option locks input** (phase `front → committed`), and `onAnswer` fires after the 200ms commit-hold (use fake timers).
    - After the parent passes the `outcome`, the card flips; the back shows stamp + payoff (phase `revealed`).
    - **`Enter`/`Space`/`→`/click-anywhere advances** from the back (`onAdvance`) — the entire card is the target; no auto-advance exists.
    - An `aria-live="polite"` region announces verdict + correct answer + payoff after the flip (ux §12) — assert its text content.
    - **Reduced motion:** with the motion policy `'reduced'`, the flip class swaps to the 160ms crossfade variant but the commit-hold and cascade **timing beats survive** (pacing, not vestibular motion — ux §4).
  - **Step 2: Red. Step 3: Implement** `FlipCard.tsx` + `flipcard.css`:
    - Card surface per ux §3: `w-full`, `min-height: 420px`, `max-height: calc(var(--card-body-height) - 40px)` (the A22 clearance cap — Task E.10 wires the custom property), bg = page bg, `border: 1px solid var(--ink)`, radius 0, content **top-biased**. Flat at rest; shadow only mid-flip.
    - **The flip is pure CSS on the compositor** (tech §1): Stage body provides `perspective: 1200px`; the inner wrapper `transform-style: preserve-3d`, both faces `backface-visibility: hidden`, back pre-rotated `rotateX(180deg)`; flip = one class toggle animating `transform: rotateX(180deg)` with `transition: transform var(--flip-duration) var(--flip-ease)` (A.11's tokens — consumed, not created). `will-change: transform` applied at answer-select, removed on `transitionend`. At the 90° midpoint scale peaks 1.03 and the **only** shadow appears (`0 12px 32px rgb(0 0 0 / 0.12)`; dark `/ 0.5`), decaying to none at rest. **Identical for every outcome — no reclaim thunk, ever (R13).**
    - **Answer-select choreography (ux §4):** press 0–70ms scale 0.99 → commit 70–240ms row inversion (ChoiceList owns it) → **hold 240–440ms: 200ms of nothing moving** (load-bearing; kept under reduced motion) → flip starts.
    - **Reveal cascade (timed from flip start):** stamp row + sub-line fade in at 380ms; payoff fades up 12px at 500ms over `--dur-3`; XP tick + fact row at 620ms; at reveal-visible (~530ms) the parent fires the mascot handshake (Task E.13). Implement with CSS animation-delays driven by a `revealed` class — no JS timers per element.
    - **The reclaim pulse (R13):** when the outcome's events include `reclaimed`, the category chip square gets one slow scale/opacity pulse **post-reveal inside the cascade, in category color — the only moment in the app where color moves.** Class `chip-pulse`, keyframes in `flipcard.css`, fires once.
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: FlipCard - phase machine, compositor flip, reveal cascade, reclaim pulse"`

- [ ] **Task E.7b: `DriftCard` — the single-face drift surface (R15 / ux §11 / content §2.4) (TDD)**

  tech §3's component list names `DriftCard`; this task is its only creation point (Task E.12 mounts it in I.5's renderer; I.3 explicitly does *not* own drift). The anatomy is adjudicated and binding (R15): **one line on an otherwise empty card, the mono `drift` micro-label as the only chrome, tap anywhere to continue — no flip, no button, no back face**, no verdict, no XP, no chip, no confidence tracking. Chain transparency is the engine's (B.13 grades `{ kind: 'breather' }` with zero events and an untouched combo); this component just renders nothing that could imply a score.

  - **Step 1: Failing test** — `src/app/components/DriftCard.test.tsx`:
    - **Single face, bare anatomy:** renders the breather's `text` (one line, ≤120 chars — `BreatherCard.text`, A7) and the micro mono `drift` label, and **nothing else** — assert no `CategoryChip`, no option `<button>`s, no stamp string, no `+{n}` XP tick, no `×{n}` counter text, no second face / `rotateX` machinery, no action button (`container.querySelectorAll('button')` is empty — the card itself is the target, not a `<button>`; it is a focusable `role="button"` surface).
    - **Tap anywhere advances:** a click anywhere on the card fires `onAdvance` exactly once.
    - **Keys advance:** `Space` / `Enter` / `→` each fire `onAdvance` (the system-card key set, ux §12); focus moves to the card on mount (it is the continue target).
    - **The one-time teaching line (voice §5.10):** with `showTeachLine: true` (the container passes `!progress.oneTime.firstDriftTeach`), the line `No answer needed. Tap anywhere to carry on.` (`ONE_TIME.firstDrift` — already in E.1's copy module, never a literal) renders beneath the text in micro mono ink-3; with `showTeachLine: false`, it is absent — after the first drift, silence forever.
    - **The flag write:** advancing with `showTeachLine: true` calls `onFirstDriftTaught` once (the container wires it to the store's oneTime-flag action, which sets `oneTime.firstDriftTeach` through the normal save path — the same pattern as E.8's `chainCaption` flag); advancing with it false never calls it.
  - **Step 2: Red. Step 3: Implement** `src/app/components/DriftCard.tsx`. Props: `{ card: BreatherCard; showTeachLine: boolean; onAdvance(): void; onFirstDriftTaught?(): void }`. Rendering: the same card surface geometry as FlipCard (`w-full`, `min-height: 420px`, the A22 `max-height` cap, 1px `--ink` border, radius 0) but **one face only** — no `preserve-3d`, no back; the `drift` micro-label sits in the chip row's slot (t-micro mono ink-3, lowercase — one grammar, no chrome beyond it); the line renders in the prompt ramp (`text-prompt`), top-biased; the teaching line in t-micro ink-3 beneath. The whole card is `role="button"` `tabIndex={0}`, focused on mount, with click + `Space`/`Enter`/`→` keydown calling `onAdvance` (and `onFirstDriftTaught` first, when armed); the keydown handler calls `e.preventDefault()` + `e.stopPropagation()` so E.11's window-level advance never double-fires. It enters/exits the stream through I.5's standard draw/exit choreography (E.9's variants) — drift is a card, not a modal.
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: DriftCard - R15 bare drift anatomy with the one-time teach line"`

---

### E.4 — Chain, motion, onboarding chrome (component-local)

- [ ] **Task E.8: `ChainCounter` — the rail's right end (TDD)**

  - **Step 1: Failing test:**
    - Invisible below ×3 (`comboShowAt = 3` — read from `economy.XP.comboShowAt`, never hardcoded); at ≥3 renders the bare mono `×{n}` (the word "chain" never appears in stream chrome — R6/voice §9).
    - Ticks per correct (odometer: old digit slides up/out, new in from below, 140ms `--ease-out` — assert the class swap, not pixels).
    - On `chain-broken`: **fades over `CHAIN_FADE_MS` (600ms) with zero copy, ever** — assert no text node appears and the element gets the fade class with `transition-duration: 600ms` from the economy value.
    - **A20 chain caption:** the first time the chain reaches ×3 ever (`!oneTime.chainCaption`), the one-time caption `it counts. quietly.` renders at the rail's right (micro mono), then the flag is set via the store action; never again.
  - **Step 2: Red. Step 3: Implement** `src/app/components/ChainCounter.tsx`, mounted into PerchRail's `data-slot="chain"` (D.15's mount). Reduced motion: counter swaps instantly; the break fade becomes an instant hide (ux §4).
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task E.9: Stream motion — draw/exit choreography around the inhale (R5)**

  - **Step 1: Create `src/app/components/streamMotion.ts`** — the spring + timing vocabulary, transcribed from ux §4 (these are `motion` JS values; the flip stays CSS):

    ```ts
    // ux.md §4 — the card has mass; the chrome does not. Springs verbatim.
    export const SPRING_DRAW = { type: 'spring', stiffness: 420, damping: 34, mass: 1 } as const;   // ~280ms
    export const SPRING_FLIP = { type: 'spring', stiffness: 160, damping: 20, mass: 1 } as const;   // ~520ms, ~3° overshoot
    export const SPRING_SETTLE = { type: 'spring', stiffness: 300, damping: 26, mass: 1 } as const;
    export const DRAW_FROM = { y: 16, scale: 0.97, opacity: 0 };          // every draw
    export const DRAW_FROM_CEREMONIAL = { y: 48, scale: 0.94, opacity: 0 }; // first draw of a sitting
    export const EXIT_TO = { y: -24, opacity: 0 };                         // 200ms --ease-in, completes FIRST
    ```

  - **Step 2: Document the structural rule where Phase I will mount it** (a comment block in the file, binding): the stream renders inside `AnimatePresence mode="wait"` — **exit completes, the stage sits genuinely empty for `economy.DRAW_GAP_MS` (600, dev-tunable), then the draw begins. Never overlapped, never skippable, never a loading state** (R5; `popLayout` and crossfades are banned). The empty beat is scheduled by the container (Task I.5) — `setTimeout(deal, DRAW_GAP_MS)` after `onExitComplete`, so it is structurally impossible to optimize away. Vertical world-model: enter from below, flip tips the top edge away, exit upward; nothing ever moves horizontally.
  - **Step 3: Reduced-motion mapping** (export `reducedVariants`): flip → 150ms opacity crossfade (E.7), draw/exit → 120ms fades in place, springs → tweens; **the 200ms commit-hold, the 600ms empty beat, and the cascade order are kept** — pacing, not motion.
  - **Step 4: Typecheck + commit.**

- [ ] **Task E.10: A22 geometry + onboarding captions + first-10 key hints (TDD where logical)**

  - **Step 1: The A22 height cap + compression ladder** — append to `flipcard.css`:
    - The Stage body (D.16's `<main>`) sets `--card-body-height` via a container query unit (`100cqh` on the body container) so `max-height: calc(var(--card-body-height) - 40px)` reserves the 40px clearance band above the rail (the bird never overlaps a card — A22/mascot §6.1).
    - The two-step compression ladder, applied only when the cap would be exceeded (a `data-compress` attribute the card sets when its natural height overflows): **(1)** vertical card padding 24 → 16, then **(2)** the two ≥32px content gaps → 24. ux §1's recorded fit math: 3-line prompts need step 1 (458px), the 4-line worst case needs both (458px ≤ 464px cap at 400×600); the back's worst case ≈429px. Implement with a `ResizeObserver` in FlipCard that steps the attribute 0→1→2 until content fits — never scrolls, never clips (ux §1's scroll rule).
  - **Step 2: Onboarding captions (ux §8)** — `src/app/components/OnboardingCaption.tsx`: single micro mono ink-3 lines ≤70 chars, each rendered once per profile, ever. Slot 1 under the options: `tap one. or press 1–4.`; slot 1 under the payoff: `that's the whole game.`; slot 2: **zero captions** (silence is the lesson); the chain caption is E.8's (A20 — fires at first ×3, whichever card). Gate by `openingRunIndex` + the relevant `oneTime` flags. (The other half of ux §8's first-run choreography — "Mascot is not on screen yet" through slots 1–2, then the 400ms fade after slot 3's flip — is **Task F.15's staged-entrance gate** on the perch rail, not this task's.) Test: captions appear on the right slots and never re-render once flagged.
  - **Step 3: First-10-cards key hints** — the `1–4 ↵` (front) / `space →` (back) hints render at the rail's right, sharing it with the chain counter, **for the user's first 10 cards ever** (`lifetimeAnswers < 10`), then retire permanently (ux §1/§3.3 — learned affordances become noise). Test the boundary (9 → shows, 10 → gone).
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task E.11: Keyboard loop — ux §12 complete (TDD)**

  - **Step 1: Failing test** — `src/app/hooks/useCardKeys.test.tsx`: with a card front up, `1`–`4` answer (ChoiceList already handles when focused — this hook makes them global within the session view); `↑/↓ + Enter` walk options; `Enter` submits the autofocused type-in (native); `Space`/`Enter`/`→` advance system cards and any back; keys are inert while the menu overlay or a quiet page is open; `Tab` order on the front is options 1→4 then chrome; on flip, focus moves to the card (the continue target).
  - **Step 2: Red. Step 3: Implement** `src/app/hooks/useCardKeys.ts` — one window-level listener owned by the session view; consults the store (`view === 'session' && !menuOpen`) and the card phase. `Esc` stays D.16's (menu toggle).
  - **Step 4: Green. Step 5: Commit.**

---

### E.5 — Container-dependent tasks (after Phase I + Phase F)

- [ ] **Task E.12: Mount the loop — FlipCard inside I's stream container**

  - **Step 1:** Replace Task I.5's placeholder card renderer with the real faces: quiz → `FlipCard` (E.7), paywall → `PaywallCard` on FlipCard's anatomy (I.4), breather → `DriftCard` (**Task E.7b** — wire `showTeachLine` from `!progress.oneTime.firstDriftTeach` and `onFirstDriftTaught` to the store's flag action), system cards → I.3's faces. The container passes: `card`, `renderForm`, display `order` from `Progress.live.optionOrder` (mid-card reload renders the identical card — tech §7), `outcome`, and the store actions (`answerCard`, `advance`).
  - **Step 2:** Wire E.10's body-height custom property into D.16's `<main>` (one `className` addition: `[container-type:size]` + the variable).
  - **Step 3:** Manual loop check — `npm run dev`: draw → answer → commit-hold → flip → cascade → advance → exit completes → **empty stage, one full beat** → next draw. Use the dev seed (`?seed=42`) for reproducibility.
  - **Step 4:** Commit.

- [ ] **Task E.13: The mascot handshake — `mascot.react` at reveal-visible (F.15's contract, verbatim)**

  - **Step 1:** In FlipCard's reveal path (the moment the back face becomes visible — the `transitionend` of the flip, or the crossfade end under reduced motion), make exactly the one call Task F.15 documents:

    ```ts
    mascot.react(reactFlagsFromEvents(outcome.events, DEFAULT_ECONOMY.CHAIN_MILESTONES));
    ```

    The caller adds **no delay and no arbitration** — the component applies +150ms and §4.3 priority itself.
  - **Step 2:** Component test: spy on `mascot.react`; assert it fires once per flip, after the reveal class lands, with the flags derived from the outcome's events.
  - **Step 3:** Manual check per F.15 Step 3 (she confirms, never announces). Commit.

- [ ] **Task E.14: Phase gate — component tests + the motion feel pass**

  - **Step 1:** `npx vitest run --project app` → all green (tech §13's FlipCard/TypeIn/ChoiceList tests among them). `npm run check` → green.
  - **Step 2:** Manual feel pass under **6× CPU throttle** (the product's normal operating condition — tech §12): flip stays 60fps (compositor-only); the inhale is never overlapped; the cascade order reads stamp → payoff → tick; the reclaim pulse is the only color that moves; reduced-motion sweep keeps every pacing beat. Append findings to `docs/design/qa-checklist.md` (`- [ ] loop: 6x-throttle flip + inhale + cascade`, `- [ ] loop: reclaim pulse is the only moving color`, `- [ ] loop: reduced-motion keeps commit-hold/inhale/cascade beats`).
  - **Step 3:** Commit — `git commit -m "chore: phase E green - card loop complete"`

---

### Phase E exit criteria

- The four stamps render exactly as ux §3.3 (ink squares; NOT QUITE. squareless); a plain draw shows the bare stamp (~70% of ordinary flips); one sub-line max per flip, by voice §8's order.
- Every user-facing string in the loop comes from `src/app/copy/` — grep `src/app/components` for hardcoded sentence-case strings to prove it.
- Flip physics identical for all outcomes; the reclaim pulse is post-reveal, category-colored, and the only moving color; the 600ms inhale is structural (container-scheduled, never overlapped).
- Keyboard-complete per ux §12 with the aria-live verdict announcement.
- `DriftCard` holds R15's bare anatomy: single face, the `drift` micro-label as the only chrome, tap/`Space`/`Enter`/`→` advance, no flip/button/back face/verdict/XP; the teaching line fires once per profile ever (`oneTime.firstDriftTeach`).
- The A22 cap holds: at 400×600 no card scrolls or clips through the compression ladder; the 40px clearance band stays card-free.
