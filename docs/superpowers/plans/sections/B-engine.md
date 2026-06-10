## Phase B: Engine

When this phase is done: `src/engine/` is the complete portable core of tech.md §3–§7 — pure TS, zero React/DOM/clock/entropy/storage (the Phase A ESLint boundary enforces it), every module on tech.md §3's file list, every public signature exactly as tech.md §5 declares it, every constant transcribed key-for-key from gameplay.md §13, and the whole surface re-exported through `src/engine/index.ts` (the app imports nothing deeper). The two Vitest hooks Phase A armed are flipped: `passWithNoTests` is removed in Task B.1 and the **95%-lines coverage gate on `src/engine`** is enabled in Task B.19 (tech.md §13 — A.7's comments mark both spots).

**This phase is a transcription exercise, not a design exercise.** gameplay.md §13 + tech.md §4–§7 are the spec; tech.md §13's spec-by-test list is the TDD sequence. Field-level deviations are defects. The four deliberate `[G]` implementation additions this plan makes (all following tech §4.3's `live`-block precedent) are stated once, in Task B.2, and nowhere else.

**Depends on:** Phase A (scaffold, two Vitest projects, ESLint boundary, `@engine` bare-path alias from Task A.6).
**Parallelizable with Phase C** — but **Task B.2 is the file-creation owner of `src/engine/types.ts` and `src/engine/schemas.ts`**: Phase C's Tasks C.3–C.6 *append* to those two files and must run after B.2 lands (the Phase map's "C needs only B's `types.ts` exports, an early B task" means exactly B.2). Nothing else in B and C touches a shared file.
**Consumed by:** Phase C (types + schemas), Phase D (`defaultProgress`, the `load*`/`save*` family, `touchSitting`, `createRng`, `seedFromString`, `DEFAULT_ECONOMY`, `levelForXp`, `summarizeLedger`, `STORAGE_KEYS`, the `Progress`/`Settings`/`Entitlements` types), Phase F (`EngineEvent`, `DEFAULT_ECONOMY.CHAIN_MILESTONES`/`.MASCOT_GROWTH_LEVELS`, `localDayKey`, `levelForXp`), Phases E/G/H/I (everything else). Task B.19 cross-checks the barrel against every consumer snippet in those phases.

**Canon for this phase:** gameplay.md §1–§7, §9, §13 (mechanics + constants — wins every conflict), tech.md §4–§7 + §13 (schema, API surface, scheduler order-of-operations, test list), content.md §2.3 (`TYPEIN_PROMOTE_AT_CC`), adjudications R1/R5/R10/R11/R12/R14/R16/A1–A5/A7/A17/A24.

**Conventions:** run all commands from the repo root. All engine tests are `src/engine/*.test.ts`, run in the **engine** Vitest project (node env): `npx vitest run --project engine` or a single file via `npx vitest run src/engine/<file>.test.ts`. Engine files never import from `src/app` or `src/content` (boundary). Commit only on green.

---

### B.0 — RNG & the test gate

- [ ] **Task B.1: `rng.ts` — mulberry32, FNV-1a, shuffle, pickWeighted (TDD) + remove `passWithNoTests`**

  - **Step 1: Write the failing test** — create `src/engine/rng.test.ts`:

    ```ts
    import { describe, expect, it } from 'vitest';
    import { createRng, pickWeighted, randInt, seedFromString, shuffle } from './rng';

    describe('createRng (mulberry32 — tech.md §7)', () => {
      it('is deterministic: same seed, same sequence', () => {
        const a = createRng(42);
        const b = createRng(42);
        const seqA = Array.from({ length: 8 }, () => a());
        const seqB = Array.from({ length: 8 }, () => b());
        expect(seqA).toEqual(seqB);
      });
      it('emits uniform [0,1) values', () => {
        const rng = createRng(7);
        for (let i = 0; i < 1000; i++) {
          const v = rng();
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThan(1);
        }
      });
      it('different seeds diverge', () => {
        expect(createRng(1)()).not.toBe(createRng(2)());
      });
    });

    describe('seedFromString (FNV-1a — ?seed=banana works, tech.md §7)', () => {
      it('is deterministic and 32-bit unsigned', () => {
        const s = seedFromString('banana');
        expect(s).toBe(seedFromString('banana'));
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(0xffffffff);
        expect(Number.isInteger(s)).toBe(true);
      });
      it('distinguishes nearby strings', () => {
        expect(seedFromString('banana')).not.toBe(seedFromString('bananb'));
      });
    });

    describe('randInt — inclusive bounds', () => {
      it('stays within [min, max] and hits both ends over many rolls', () => {
        const rng = createRng(3);
        const seen = new Set<number>();
        for (let i = 0; i < 2000; i++) {
          const v = randInt(rng, 6, 12);
          expect(v).toBeGreaterThanOrEqual(6);
          expect(v).toBeLessThanOrEqual(12);
          seen.add(v);
        }
        expect(seen.has(6)).toBe(true);
        expect(seen.has(12)).toBe(true);
      });
    });

    describe('shuffle (Fisher–Yates, copies)', () => {
      it('returns a permutation and never mutates the input', () => {
        const input = [1, 2, 3, 4, 5];
        const frozen = Object.freeze([...input]);
        const out = shuffle(createRng(9), frozen);
        expect([...out].sort()).toEqual(input);
        expect(frozen).toEqual(input);
      });
    });

    describe('pickWeighted', () => {
      it('respects zero weights — a zero-weight item is never picked', () => {
        const rng = createRng(11);
        for (let i = 0; i < 500; i++) {
          expect(pickWeighted(rng, ['a', 'b', 'c'], (x) => (x === 'b' ? 0 : 1))).not.toBe('b');
        }
      });
      it('skews toward heavier weights', () => {
        const rng = createRng(13);
        let heavy = 0;
        for (let i = 0; i < 1000; i++) if (pickWeighted(rng, ['x', 'y'], (v) => (v === 'x' ? 9 : 1)) === 'x') heavy++;
        expect(heavy).toBeGreaterThan(800);
      });
    });
    ```

  - **Step 2: Run, expect failure** — `npx vitest run src/engine/rng.test.ts` → `Cannot find module './rng'`.
  - **Step 3: Implement** — create `src/engine/rng.ts`:

    ```ts
    // tech.md §7: mulberry32 — 32-bit, ~4 lines, passes the statistical tests that
    // matter at our scale. EVERY random act in the engine flows through a passed Rng.
    export type Rng = () => number; // uniform [0, 1)

    export function createRng(seed: number): Rng {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    /** FNV-1a 32-bit — '?seed=banana' works (tech.md §7). */
    export function seedFromString(s: string): number {
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return h >>> 0;
    }

    /** Inclusive on both ends — randInt(rng, 6, 12) rolls the B1_EARLY gap. */
    export function randInt(rng: Rng, min: number, max: number): number {
      return min + Math.floor(rng() * (max - min + 1));
    }

    /** Fisher–Yates over a copy; the input is never mutated. */
    export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
      const out = items.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = out[i] as T;
        out[i] = out[j] as T;
        out[j] = tmp;
      }
      return out;
    }

    export function pickWeighted<T>(rng: Rng, items: readonly T[], weight: (item: T) => number): T {
      const total = items.reduce((sum, it) => sum + weight(it), 0);
      let roll = rng() * total;
      for (const it of items) {
        roll -= weight(it);
        if (roll < 0) return it;
      }
      return items[items.length - 1] as T; // float-edge fallback
    }
    ```

  - **Step 4: Remove `passWithNoTests`** — in `vite.config.ts`, delete the `passWithNoTests: true,` line **and its two comment lines** from the `engine` project block (A.7 marked the spot: "remove this line in Phase B's first task"). The engine project now fails on zero tests — it has one file.
  - **Step 5: Run, expect pass** — `npx vitest run src/engine/rng.test.ts` → all green; then `npm test` → both projects green.
  - **Step 6: Commit** — `git add src/engine/rng.ts src/engine/rng.test.ts vite.config.ts` then `git commit -m "feat: engine rng - mulberry32, fnv-1a seeds, shuffle, weighted pick"`

---

### B.1 — Types, schemas, constants (the contract C, D, F build against)

- [ ] **Task B.2: `types.ts` + `schemas.ts` + `STORAGE_KEYS` — tech.md §4 transcribed (file-creation owner)**

  This task creates the two files Phase C appends to (C.3–C.6). It transcribes tech.md §4.1–§4.6 with **exactly four `[G]` implementation additions**, recorded here once:

  1. `Progress.deal` — a `[G]` block (like tech §4.3's `live`) holding the scheduler's short-term memory that gameplay §2 requires but the §13 schema cannot derive: first-draw-of-sitting detection (warm start, breather "never first"), force-rule spacing (`FORCE_B1_MIN_SPACING`), the soft category/type-in constraints ("max 2 consecutive", "never two type-ins in a row"), breather "never consecutive"/"never after a miss"/no-immediate-repeat.
  2. `Progress.levelBaseline` — `[G]`: counters snapshotted at the last level-up so the level-up card's stat line (*"Since level 7: 213 cards, 41 reclaims, best chain ×11."* — gameplay §5.2) is computable. Best chain stays lifetime `longestCombo`, matching the exemplar. **Timing contract:** `submitAnswer` overwrites this snapshot at the crossing (B.13 case 11), so the level-n card's deltas are captured from the **pre-answer** progress by the shell (Task I.2) — never read live at render time.
  3. `openingRunIndex` semantics extended by one value — `15` = "all 15 slots dealt, the §2.4 post-run pickup is still owed"; `null` only after the pickup draw resolves (gameplay §2.2 step 3 / §2.4 demands a deterministic one-shot, which needs one bit of state).
  4. `Answer.optionIndex` is the **authored** index (the shell maps the shuffled display order back through `Progress.live.optionOrder` before calling `submitAnswer`) — recorded so grading stays pure.

  - **Step 1: Create `src/engine/types.ts`** — tech.md §4.1–§4.6 + §5's shared types, verbatim plus the `[G]` notes above:

    ```ts
    // src/engine/types.ts — tech.md §4, transcribed. The card shape is content.md §10;
    // the state shape is gameplay.md §13. Field-level deviations are defects; the four
    // [G] additions are enumerated in the Phase B plan (Task B.2) and marked inline.

    export type CategoryId = 'words' | 'maps' | 'timelines' | 'concepts' | 'wetware' | 'matter';

    export interface Category {
      id: CategoryId;
      name: string;             // mono-caps chip text: "WETWARE"
      tier: 'free' | 'premium'; // paywall contract (F)
      accent: string;           // CSS var token, e.g. "--cat-wetware" — the ONLY hue source
      preview?: string[];       // exactly 10 hand-ordered card ids — locked categories only
      order: number;
    }

    export interface QuizCard {
      id: string;               // "<category>-NNN" — stable forever; renaming is a migration
      category: CategoryId;
      difficulty: 1 | 2 | 3 | 4;
      prompt: string;           // ≤90 (R2, zod-enforced in Phase C's schemas)
      options: [string, string, string, string];
      answerIndex: 0 | 1 | 2 | 3;
      ordered: boolean;         // true → render ascending, no shuffle
      payoff: string;           // ≤140 hard / ≤110 target
      payoff2?: string;         // shown from the 2nd encounter where authored (R17)
      misconception: boolean;   // scheduler signal (R16)
      family: string | null;    // sibling-separation key; global strings
      opener?: boolean;         // curated warm-start pool (R9)
      typein: null | {
        prompt: string | null;
        answer: string;         // ≤12, single canonical token
        accept?: string[];
      };
      tags?: string[];
      // `source` is authoring-only — stripped from the client bundle (Phase C).
    }

    export interface BreatherCard {
      id: string;               // "still-NNN"
      kind: 'rotator' | 'mirror';
      text: string;             // ≤120 [G default — canon per A7]. NO attribution field (R15).
    }

    export type Card = QuizCard | BreatherCard;
    export type RenderForm = 'mc4' | 'typein';

    // ── per-card memory (gameplay §13; EWMA deleted per R1) ──
    export interface CardMemory {
      consecutiveCorrect: number;
      timesSeen: number;                 // increments at ANSWER time (B0 = "never answered")
      timesCorrect: number;
      timesMissed: number;
      lastSeenDraw: number;              // set at DRAW time (gap math + SAME_CARD_FLOOR)
      assignedGap: number | null;        // B1 gap roll, stored at miss time (auditable)
      lastMissSittingId: number | null;  // Recover (this sitting) vs Reclaim (earlier)
      everSettled: boolean;
      reclaimCount: number;
      recoverCount: number;
    }

    export type Box = 'B0' | 'B1' | 'B2' | 'B3' | 'B4';

    // ── Progress (gameplay §13 global state + tech §4.3 extensions) ──
    export interface Progress {
      drawCounter: number;
      sittingId: number;
      lastActivityAt: number;            // epoch ms — the 30-min sitting window (A24)
      sittingQuizCardCount: number;      // answered quiz cards this sitting (card-30 nudge, B1 window)
      combo: number;
      breatherCountdown: number;         // quiz draws until next drift (re-rolled 10–14)
      nudgeShownThisSitting: boolean;
      xp: number;                        // level is DERIVED, never stored
      streak: number;
      bestStreak: number;
      lastActiveDay: string | null;      // local 'YYYY-MM-DD'
      graceUsedOn: string | null;
      lifetimeReclaims: number;          // THE headline stat
      lifetimeAnswers: number;
      longestCombo: number;
      cards: Record<string, CardMemory>; // sparse — only seen cards
      openingRunIndex: number | null;    // 0–14 during the run; 15 = post-run pickup owed [G]; null after
      focusCategory: CategoryId | null;  // the Focus pin (A5); null = MIX
      previewsDrawn: Partial<Record<CategoryId, number>>;
      oneTime: Partial<Record<
        'firstCorrectTeach' | 'firstMissTeach' | 'firstDriftTeach' | 'firstPinLine' |
        'fallbackNotice' | 'graceDisclosure' | 'chainCaption' |
        'ritualInterstitial' | 'saturationCard' | 'exportReminder', true>>;
      firstPlayedAt: number | null;      // set by the first submitAnswer (A24 sanctioned clock use)
      live: {                            // in-flight card — mid-card reload renders identically [G]
        seed: number; currentCardId: string | null;
        optionOrder: number[] | null; phase: 'front' | 'revealed';
      } | null;
      // [G] scheduler short-term memory — Task B.2 note 1. Reset per sitting by touchSitting.
      deal: {
        sittingDrawCount: number;        // 0 = warm-start slot (first draw of the sitting)
        lastForcedAtDraw: number | null; // force-rule ≤1-per-FORCE_B1_MIN_SPACING
        lastCategories: CategoryId[];    // last 2 dealt quiz categories (soft constraint)
        lastForm: RenderForm | null;     // never two type-in renders in a row (soft)
        lastWasBreather: boolean;        // never consecutive breathers
        lastBreatherId: string | null;   // no immediate breather repeat
        lastAnswerWasMiss: boolean;      // breather never immediately after a wrong answer
      };
      // [G] level-up card stat baseline — Task B.2 note 2.
      levelBaseline: { level: number; answers: number; reclaims: number } | null;
    }

    export interface Settings {
      theme: 'light' | 'dark' | 'system';
      motion: 'system' | 'reduced';      // BINARY — no 'full' override (tech §4.4)
      sound: 'on' | 'off';               // default 'off'
    }

    export interface Entitlements {
      plan: 'free' | 'plus';             // v0.5 default 'free' (R1); 'plus' is internal-only (R6)
    }

    // ── persistence (tech §4.5) ──
    export interface Envelope<T> { v: number; updatedAt: number; data: T }

    export interface StorageAdapter {
      get(key: string): Promise<string | null>;
      set(key: string, value: string): Promise<void>;
      remove(key: string): Promise<void>;
    }

    export interface Migration { from: number; migrate(data: unknown): unknown }

    // ── event log (tech §4.6, R18.5) ──
    export type LogEvent =
      | { t: number; type: 'sitting-start'; sittingId: number; returnGapMin: number | null;
          reclaimsAvailable: number }
      | { t: number; type: 'sitting-end'; sittingId: number; cards: number }
      | { t: number; type: 'preview-start'; category: CategoryId; remaining: number };

    // ── the loop's beat (tech §5) ──
    export type Answer =
      | { kind: 'choice'; optionIndex: number } // AUTHORED index — shell maps via live.optionOrder [G]
      | { kind: 'typein'; text: string }        // empty/whitespace = the give-up path (R14)
      | { kind: 'breather' };

    export type EngineEvent =
      | { type: 'answered'; cardId: string; correct: boolean; form: RenderForm; fuzzyMatched: boolean }
      | { type: 'xp'; amount: number; total: number }      // amount = the FULL stacked sum (R20)
      | { type: 'level-up'; level: number }
      | { type: 'chain'; value: number }
      | { type: 'chain-broken'; was: number }              // drives the CHAIN_FADE_MS fade ONLY (R11)
      | { type: 'streak-extended'; days: number }
      | { type: 'recovered'; cardId: string }              // RECOVERED., the 4th fixed stamp (A1)
      | { type: 'reclaimed'; cardId: string }
      | { type: 'settled'; cardId: string };

    export interface Outcome {
      correct: boolean | null;             // null for breathers
      correctAnswer: string | null;
      payoff: string | null;               // payoff2 substituted from the 2nd encounter (R17)
      xpGained: number;
      events: EngineEvent[];               // ordered; the mascot's entire input signal
    }

    export interface XpBreakdown {
      base: number; reclaim: number; recover: number; settle: number; chain: number; total: number;
    }
    ```

    (**Sanctioned later additions to this file** — not transcription deviations: Task B.3 appends `export type { Economy } from './economy';` once `economy.ts` exists, so every leaf module can import all shared types from `./types`; Task B.18 moves tech §5's `LedgerSummary` interface in; Phase C's Tasks C.3–C.6 append the card/category types they own. Nothing else may touch this file.)

  - **Step 2: Create `src/engine/schemas.ts`** — the persisted-state half (Phase C appends the card/category/opening schemas):

    ```ts
    // src/engine/schemas.ts — zod runtime gates. This half: persisted state (load-time).
    // Phase C (Tasks C.3–C.6) APPENDS the card/breather/category/opening schemas here.
    import { z } from 'zod';

    const cardMemorySchema = z.object({
      consecutiveCorrect: z.number().int().min(0),
      timesSeen: z.number().int().min(0),
      timesCorrect: z.number().int().min(0),
      timesMissed: z.number().int().min(0),
      lastSeenDraw: z.number().int().min(0),
      assignedGap: z.number().int().min(1).nullable(),
      lastMissSittingId: z.number().int().min(0).nullable(),
      everSettled: z.boolean(),
      reclaimCount: z.number().int().min(0),
      recoverCount: z.number().int().min(0),
    });

    const categoryIdEnum = z.enum(['words', 'maps', 'timelines', 'concepts', 'wetware', 'matter']);
    const renderFormEnum = z.enum(['mc4', 'typein']);

    export const progressSchema = z.object({
      drawCounter: z.number().int().min(0),
      sittingId: z.number().int().min(0),
      lastActivityAt: z.number().min(0),
      sittingQuizCardCount: z.number().int().min(0),
      combo: z.number().int().min(0),
      breatherCountdown: z.number().int(),
      nudgeShownThisSitting: z.boolean(),
      xp: z.number().int().min(0),
      streak: z.number().int().min(0),
      bestStreak: z.number().int().min(0),
      lastActiveDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      graceUsedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
      lifetimeReclaims: z.number().int().min(0),
      lifetimeAnswers: z.number().int().min(0),
      longestCombo: z.number().int().min(0),
      cards: z.record(z.string(), cardMemorySchema),
      openingRunIndex: z.number().int().min(0).max(15).nullable(),
      focusCategory: categoryIdEnum.nullable(),
      previewsDrawn: z.partialRecord(categoryIdEnum, z.number().int().min(0)),
      oneTime: z.partialRecord(
        z.enum(['firstCorrectTeach', 'firstMissTeach', 'firstDriftTeach', 'firstPinLine',
                'fallbackNotice', 'graceDisclosure', 'chainCaption',
                'ritualInterstitial', 'saturationCard', 'exportReminder']),
        z.literal(true),
      ),
      firstPlayedAt: z.number().nullable(),
      live: z.object({
        seed: z.number(),
        currentCardId: z.string().nullable(),
        optionOrder: z.array(z.number().int()).nullable(),
        phase: z.enum(['front', 'revealed']),
      }).nullable(),
      deal: z.object({
        sittingDrawCount: z.number().int().min(0),
        lastForcedAtDraw: z.number().int().min(0).nullable(),
        lastCategories: z.array(categoryIdEnum),
        lastForm: renderFormEnum.nullable(),
        lastWasBreather: z.boolean(),
        lastBreatherId: z.string().nullable(),
        lastAnswerWasMiss: z.boolean(),
      }),
      levelBaseline: z.object({
        level: z.number().int().min(1),
        answers: z.number().int().min(0),
        reclaims: z.number().int().min(0),
      }).nullable(),
    });

    export const settingsSchema = z.object({
      theme: z.enum(['light', 'dark', 'system']),
      motion: z.enum(['system', 'reduced']),
      sound: z.enum(['on', 'off']),
    });

    export const entitlementsSchema = z.object({
      plan: z.enum(['free', 'plus']),
    });

    export const logEventSchema = z.discriminatedUnion('type', [
      z.object({ t: z.number(), type: z.literal('sitting-start'), sittingId: z.number().int(),
        returnGapMin: z.number().nullable(), reclaimsAvailable: z.number().int() }),
      z.object({ t: z.number(), type: z.literal('sitting-end'), sittingId: z.number().int(),
        cards: z.number().int() }),
      z.object({ t: z.number(), type: z.literal('preview-start'), category: categoryIdEnum,
        remaining: z.number().int() }),
    ]);

    export function envelopeSchema<T extends z.ZodTypeAny>(data: T) {
      return z.object({ v: z.number().int().min(1), updatedAt: z.number(), data });
    }
    ```

    (If zod 4's `z.partialRecord` is unavailable in the installed minor, use `z.record(keyEnum, valueSchema).partial()`-equivalent: `z.record(z.string(), …)` with a refine — adjust to what typechecks; the runtime contract is "partial record".)

  - **Step 3: Create the `persistence.ts` stub, then smoke-test the schema against its defaults.** The smoke test below imports from `./persistence`, which Task B.9 owns — without a stub, `npm run typecheck` fails with TS2307 (`Cannot find module './persistence'` — tsconfig includes all of `src`) and every commit from here to B.9 violates the phase's "commit only on green" convention. So the stub is **mandatory, not optional**: create `src/engine/persistence.ts` now containing exactly `STORAGE_KEYS` and the three `default*` factories — **B.9 Step 3's code, byte-identical** (B.9 replaces this file with the full envelope/`load*`/`save*` implementation and keeps these exports unchanged):

    ```ts
    // src/engine/persistence.ts — STUB (Task B.2). Only STORAGE_KEYS + the three
    // default* factories, so the schema smoke test and typecheck are green from day
    // one. Task B.9 fills in the envelope / load* / save* family around them; these
    // four exports must survive B.9 byte-identical.
    import type { Entitlements, Progress, Settings } from './types';

    export const STORAGE_KEYS = {
      progress: 'phoebe.progress',
      settings: 'phoebe.settings',
      entitlements: 'phoebe.entitlements',
      events: 'phoebe.events',          // local-first event log (R18.5)
      devMode: 'phoebe.devmode',
      devTuning: 'phoebe.dev.tuning',
    } as const;

    export function defaultProgress(): Progress {
      return {
        drawCounter: 0, sittingId: 0, lastActivityAt: 0, sittingQuizCardCount: 0,
        combo: 0, breatherCountdown: 12 /* re-rolled by the first touchSitting */,
        nudgeShownThisSitting: false,
        xp: 0, streak: 0, bestStreak: 0, lastActiveDay: null, graceUsedOn: null,
        lifetimeReclaims: 0, lifetimeAnswers: 0, longestCombo: 0,
        cards: {}, openingRunIndex: 0, focusCategory: null, previewsDrawn: {}, oneTime: {},
        firstPlayedAt: null, live: null,
        deal: { sittingDrawCount: 0, lastForcedAtDraw: null, lastCategories: [],
                lastForm: null, lastWasBreather: false, lastBreatherId: null,
                lastAnswerWasMiss: false },
        levelBaseline: null,
      };
    }
    export function defaultSettings(): Settings {
      return { theme: 'system', motion: 'system', sound: 'off' };
    }
    export function defaultEntitlements(): Entitlements {
      return { plan: 'free' }; // R1 — the dev toggle is the only v0.5 subscriber
    }
    ```

    Then create `src/engine/schemas.test.ts`:

    ```ts
    import { describe, expect, it } from 'vitest';
    import { entitlementsSchema, progressSchema, settingsSchema } from './schemas';
    import { defaultEntitlements, defaultProgress, defaultSettings } from './persistence';

    describe('persisted-state schemas accept their defaults', () => {
      it('progress', () => expect(progressSchema.safeParse(defaultProgress()).success).toBe(true));
      it('settings', () => expect(settingsSchema.safeParse(defaultSettings()).success).toBe(true));
      it('entitlements', () =>
        expect(entitlementsSchema.safeParse(defaultEntitlements()).success).toBe(true));
    });
    ```

  - **Step 4: Green** — `npx vitest run src/engine/schemas.test.ts` → all three pass; `npm run typecheck` → clean.
  - **Step 5: Commit** — `git add src/engine/types.ts src/engine/schemas.ts src/engine/schemas.test.ts src/engine/persistence.ts` then `git commit -m "feat: engine types + persisted-state schemas (tech 4 transcription)"`
  - **Unblocks:** Phase C (C.3+) may start now if parallelizing.

- [ ] **Task B.3: `economy.ts` — `DEFAULT_ECONOMY`, gameplay §13 verbatim**

  - **Step 1: Write the failing test** — create `src/engine/economy.test.ts` (a transcription audit, value-for-value):

    ```ts
    import { describe, expect, it } from 'vitest';
    import { DEFAULT_ECONOMY } from './economy';

    describe('DEFAULT_ECONOMY — gameplay.md §13 key-for-key', () => {
      it('box weights', () =>
        expect(DEFAULT_ECONOMY.BOX_WEIGHTS).toEqual({ B0: 35, B1: 25, B2: 20, B3: 12, B4: 8 }));
      it('gaps', () =>
        expect(DEFAULT_ECONOMY.GAPS_DRAWS).toEqual({
          B1_EARLY: [6, 12], B1_LATE: [15, 25], B2: 25, B3: 70, B4: 200,
        }));
      it('scheduler knobs', () => {
        expect(DEFAULT_ECONOMY.LATE_MISS_AFTER_CARD).toBe(8);
        expect(DEFAULT_ECONOMY.MISCONCEPTION_B1_PRIORITY).toBe(true);
        expect(DEFAULT_ECONOMY.WITHIN_BOX_TOP_K).toBe(3);
        expect(DEFAULT_ECONOMY.SAME_CARD_FLOOR).toBe(5);
        expect(DEFAULT_ECONOMY.FAMILY_FLOOR).toBe(5);
        expect(DEFAULT_ECONOMY.MAX_SAME_CATEGORY).toBe(2);
        expect(DEFAULT_ECONOMY.FORCE_B1_MULTIPLIER).toBe(2);
        expect(DEFAULT_ECONOMY.FORCE_B1_MIN_SPACING).toBe(5);
      });
      it('xp table', () =>
        expect(DEFAULT_ECONOMY.XP).toEqual({
          correctMC: 10, correctTypeIn: 15, settledMC: 5, settledTypeIn: 8,
          wrong: 2, reclaim: 15, recover: 5, settleBonus: 10,
          comboLow: 2, comboHigh: 5, comboShowAt: 3, comboHighAt: 10,
        }));
      it('curve, pacing, streak, chain, mascot, inhale', () => {
        expect(DEFAULT_ECONOMY.LEVEL_CURVE).toEqual({ coeff: 80, exponent: 2, tailDelta: 3000, tailStart: 20 });
        expect(DEFAULT_ECONOMY.PROCEDURAL_TITLE_EVERY).toBe(5);
        expect(DEFAULT_ECONOMY.SITTING_GAP_MIN).toBe(30);
        expect(DEFAULT_ECONOMY.BREATHER_GAP).toEqual({ min: 10, max: 14 });
        expect(DEFAULT_ECONOMY.BREATHER_DEFER_AT_COMBO).toBe(4);
        expect(DEFAULT_ECONOMY.LEAVE_NUDGE_AT_CARD).toBe(30);
        expect(DEFAULT_ECONOMY.STREAK_GRACE_WINDOW).toBe(7);
        expect(DEFAULT_ECONOMY.STREAK_WEEKEND_EXEMPT).toBe(true);
        expect(DEFAULT_ECONOMY.CHAIN_MILESTONES).toEqual([5, 10, 20, 50, 100]);
        expect(DEFAULT_ECONOMY.CHAIN_FADE_MS).toBe(600);
        expect(DEFAULT_ECONOMY.MASCOT_GROWTH_LEVELS).toEqual([5, 10, 15, 20]);
        expect(DEFAULT_ECONOMY.DRAW_GAP_MS).toBe(600);
        expect(DEFAULT_ECONOMY.TYPEIN_PROMOTE_AT_CC).toBe(2);
      });
    });
    ```

  - **Step 2: Run, expect failure**, then **Step 3: Implement** — create `src/engine/economy.ts` with the `Economy` interface (field per constant above, `readonly` arrays for `CHAIN_MILESTONES`/`MASCOT_GROWTH_LEVELS`, tuple `[number, number]` for the two B1 windows) and `export const DEFAULT_ECONOMY: Economy = { … }` carrying **gameplay.md §13's block verbatim** plus `TYPEIN_PROMOTE_AT_CC: 2` (the content.md §2.3 extension, tech §6). Keep gameplay §13's comments. No other file may hold a gameplay constant — if a later task wants a magic number, it goes here or it's a defect.
  - **Step 3a: Re-export `Economy` through `types.ts`** — append one line to `src/engine/types.ts`:

    ```ts
    export type { Economy } from './economy'; // sanctioned B.3 addition — see Task B.2 Step 1's note
    ```

    Every leaf-module snippet in this phase (B.4 `boxes.ts`, B.5 `answers.ts`, B.6 `xp.ts`, B.12 `sitting.ts`) and the B.19 barrel does `import type { Economy } from './types'` — without this line none of them compile. The interface's *home* stays `economy.ts` (tech §3/§5); a **type-only** re-export keeps the import graph acyclic (`types.ts` holds only types; `economy.ts` imports nothing from other engine modules).
  - **Step 4: Run, expect pass** — and `npm run typecheck` stays clean (the re-export resolves now that `economy.ts` exists). **Step 5: Commit** — `git add src/engine/economy.ts src/engine/economy.test.ts src/engine/types.ts` then `git commit -m "feat: DEFAULT_ECONOMY - gameplay 13 verbatim + TYPEIN_PROMOTE_AT_CC"`

---

### B.2 — The pure leaf modules (tech §13's spec-by-test list, one module per task)

- [ ] **Task B.4: `boxes.ts` — the five-box derivation + render-form promotion (TDD)**

  - **Step 1: Failing test** — create `src/engine/boxes.test.ts` covering tech §13's `boxes` list:
    - `boxFor(undefined)` → `'B0'`; `timesSeen: 0` → `'B0'` (drawn-but-unanswered stays B0).
    - cc transition table: cc 0 (seen) → B1; cc 1 → B2; cc 2 → B3; cc ≥ 3 → B4.
    - First-try correct lands B2 (cc 0→1 with timesSeen 1) — assert via a memory fixture.
    - Wrong from B4 → B1 (cc reset to 0 — asserted on the fixture, the actual reset lives in `submitAnswer`).
    - `renderFormFor`: flips to `'typein'` at `cc ≥ TYPEIN_PROMOTE_AT_CC` (2) **only when `card.typein != null`**; stays `'mc4'` below; scripted override (`'typein'`) wins regardless of cc — Opening Run slot 9.
  - **Step 2: Run red. Step 3: Implement** — create `src/engine/boxes.ts`:

    ```ts
    import type { Box, CardMemory, Economy, QuizCard, RenderForm } from './types';

    /** gameplay §1: box = f(seen, cc). B0 = never ANSWERED (timesSeen counts answers). */
    export function boxFor(m: CardMemory | undefined): Box {
      if (m === undefined || m.timesSeen === 0) return 'B0';
      const cc = m.consecutiveCorrect;
      if (cc === 0) return 'B1';
      if (cc === 1) return 'B2';
      if (cc === 2) return 'B3';
      return 'B4';
    }

    /** content.md §2.3: typein iff eligible AND cc ≥ TYPEIN_PROMOTE_AT_CC; scripted wins
     *  (opening.json slot 9 — the one cold type-in). Signature carries `eco` so the
     *  threshold stays dev-tunable [G note, Task B.2]. */
    export function renderFormFor(
      card: QuizCard, m: CardMemory | undefined, eco: Economy, scripted?: RenderForm,
    ): RenderForm {
      if (scripted) return scripted;
      return card.typein != null && (m?.consecutiveCorrect ?? 0) >= eco.TYPEIN_PROMOTE_AT_CC
        ? 'typein' : 'mc4';
    }
    ```

    (The `import type { Economy } from './types'` line works because Task B.3 Step 3a appended the type-only re-export `export type { Economy } from './economy';` to `types.ts` — the import graph stays acyclic: `types.ts` holds only types; `economy.ts` imports nothing from other engine modules.)
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.5: `answers.ts` — normalization, Damerau–Levenshtein, `matchTypeIn` (TDD)**

  - **Step 1: Failing test** — `src/engine/answers.test.ts`, tech §13's `answers` list verbatim:

    ```ts
    import { describe, expect, it } from 'vitest';
    import { DEFAULT_ECONOMY } from './economy';
    import { damerauLevenshtein, matchTypeIn, normalizeAnswer } from './answers';

    describe('normalizeAnswer (tech.md §5 pipeline)', () => {
      it.each([
        ['  Bogotá. ', 'bogota'],
        ['CANBERRA', 'canberra'],
        ['"forty days"', 'forty days'],
        ["'clew'", 'clew'],
        ['K', 'k'],
        ['  two   words  ', 'two words'],
      ])('%j → %j', (input, expected) => expect(normalizeAnswer(input)).toBe(expected));
    });

    describe('damerauLevenshtein', () => {
      it('transposition counts as ONE edit', () => expect(damerauLevenshtein('clue', 'cleu')).toBe(1));
      it('substitution/insert/delete', () => {
        expect(damerauLevenshtein('bogota', 'bogata')).toBe(1);
        expect(damerauLevenshtein('canberra', 'canberr')).toBe(1);
        expect(damerauLevenshtein('kidney', 'kidneys')).toBe(1);
      });
      it('distance 2 stays 2', () => expect(damerauLevenshtein('paris', 'prsia')).toBeGreaterThan(1));
    });

    const t = { prompt: null, answer: 'canberra', accept: ['canbera city'] };

    describe('matchTypeIn (grade table — exact | fuzzy | none)', () => {
      it('exact via normalization', () =>
        expect(matchTypeIn(' Canberra. ', t, DEFAULT_ECONOMY)).toBe('exact'));
      it('exact via accept alias', () =>
        expect(matchTypeIn('canbera city', t, DEFAULT_ECONOMY)).toBe('exact'));
      it('fuzzy: DL ≤ 1 on answers ≥ 5 chars', () =>
        expect(matchTypeIn('canbera', t, DEFAULT_ECONOMY)).toBe('fuzzy'));
      it('short answers stay exact — "K" must be "K" (content §2.3)', () => {
        const k = { prompt: null, answer: 'K' };
        expect(matchTypeIn('K', k, DEFAULT_ECONOMY)).toBe('exact');
        expect(matchTypeIn('Ka', k, DEFAULT_ECONOMY)).toBe('none');
      });
      it('empty submit = none — the give-up path (R14)', () => {
        expect(matchTypeIn('', t, DEFAULT_ECONOMY)).toBe('none');
        expect(matchTypeIn('   ', t, DEFAULT_ECONOMY)).toBe('none');
      });
      it('garbage = none', () => expect(matchTypeIn('sydney', t, DEFAULT_ECONOMY)).toBe('none'));
    });
    ```

  - **Step 2: Red. Step 3: Implement** — `src/engine/answers.ts`:

    ```ts
    import type { Economy, QuizCard } from './types';

    /** tech §5: NFKC → lowercase → strip diacritics (NFD, drop \p{M}) → collapse
     *  whitespace → trim → strip surrounding quotes / trailing '.' */
    export function normalizeAnswer(s: string): string {
      return s
        .normalize('NFKC')
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^["'`‘’“”]+|["'`‘’“”]+$/g, '')
        .replace(/\.+$/, '')
        .trim();
    }

    /** Optimal string alignment distance — transposition counts as one edit. */
    export function damerauLevenshtein(a: string, b: string): number {
      const m = a.length;
      const n = b.length;
      const d: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
      for (let i = 0; i <= m; i++) (d[i] as number[])[0] = i;
      for (let j = 0; j <= n; j++) (d[0] as number[])[j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          let best = Math.min(
            (d[i - 1] as number[])[j]! + 1,
            (d[i] as number[])[j - 1]! + 1,
            (d[i - 1] as number[])[j - 1]! + cost,
          );
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            best = Math.min(best, (d[i - 2] as number[])[j - 2]! + 1);
          }
          (d[i] as number[])[j] = best;
        }
      }
      return (d[m] as number[])[n]!;
    }

    export type TypeInMatch = 'exact' | 'fuzzy' | 'none';

    /** NOT a bare boolean — 'fuzzy' drives the answered event's fuzzyMatched flag
     *  (voice §5.3's near-miss sub-line, arbitration rank 5). [B-tunable] hook: _eco. */
    export function matchTypeIn(
      input: string, t: NonNullable<QuizCard['typein']>, _eco: Economy,
    ): TypeInMatch {
      const norm = normalizeAnswer(input);
      if (norm === '') return 'none'; // empty submit — flips, counts as a miss (R14)
      const targets = [t.answer, ...(t.accept ?? [])].map(normalizeAnswer);
      if (targets.includes(norm)) return 'exact';
      if (targets.some((tt) => tt.length >= 5 && damerauLevenshtein(norm, tt) <= 1)) return 'fuzzy';
      return 'none';
    }
    ```

  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.6: `xp.ts` — the award table, level curve, level progress (TDD)**

  - **Step 1: Failing test** — `src/engine/xp.test.ts`, tech §13's `xp` list:
    - Full award table via `xpForAnswer` (each row of gameplay §4): MC correct 10 / type-in 15 / B4 correct 5 (MC) and 8 (type-in) / wrong 2 / reclaim +15 stacked / recover +5 stacked / settle +10 once / chain +2 at comboAfter ≥ 3 / +5 at ≥ 10 / **hard cap +5** (comboAfter 30 still pays +5).
    - **Max single card = 35**: `{ form: 'typein', boxBefore: 'B1', correct: true, isReclaim: true, isRecover: false, settledNow: false, comboAfter: 12 }` → total 35.
    - Wrong answers earn no bonuses: reclaim/recover/settle/chain all 0 when `correct: false`.
    - `levelForXp` against gameplay §5.1's table: 0→1, 79→1, 80→2, 320→3, 720→4, 1280→5, 6480→10, 28880→20, 31880→21 — assert L2–L21 boundary values from the table. Tail boundary (level 26 starts at 28880 + 6×3000 = 46880): `levelForXp(46879)` → **25**, `levelForXp(46880)` → **26**.
    - Monotonicity: for xp in steps of 500 up to 100,000, level never decreases.
    - `levelProgress` — voice §5.18's worked example: at level 9 the span is 1,360 (5,120→6,480); `levelProgress(5848, eco)` → `{ level: 9, into: 728, needed: 1360 }`.
  - **Step 2: Red. Step 3: Implement** — `src/engine/xp.ts`:

    ```ts
    import type { Box, Economy, RenderForm, XpBreakdown } from './types';

    export function xpForAnswer(args: {
      form: RenderForm; boxBefore: Box; correct: boolean;
      isReclaim: boolean; isRecover: boolean; settledNow: boolean; comboAfter: number;
    }, eco: Economy): XpBreakdown {
      const x = eco.XP;
      const { form, boxBefore, correct } = args;
      let base: number;
      if (!correct) base = x.wrong;
      else if (boxBefore === 'B4') base = form === 'typein' ? x.settledTypeIn : x.settledMC;
      else base = form === 'typein' ? x.correctTypeIn : x.correctMC;
      const reclaim = correct && args.isReclaim ? x.reclaim : 0;
      const recover = correct && args.isRecover ? x.recover : 0;
      const settle = correct && args.settledNow ? x.settleBonus : 0;
      let chain = 0;
      if (correct) {
        if (args.comboAfter >= x.comboHighAt) chain = x.comboHigh;
        else if (args.comboAfter >= x.comboShowAt) chain = x.comboLow;
      }
      chain = Math.min(chain, x.comboHigh); // hard cap +5, flat forever (gameplay §3)
      return { base, reclaim, recover, settle, chain,
               total: base + reclaim + recover + settle + chain };
    }

    /** Cumulative XP required to REACH level L (gameplay §5.1). */
    export function xpForLevel(level: number, eco: Economy): number {
      const { coeff, exponent, tailStart, tailDelta } = eco.LEVEL_CURVE;
      if (level <= tailStart) return coeff * Math.pow(level - 1, exponent);
      return coeff * Math.pow(tailStart - 1, exponent) + (level - tailStart) * tailDelta;
    }

    export function levelForXp(xp: number, eco: Economy): number {
      const { tailStart, tailDelta } = eco.LEVEL_CURVE;
      const tailFloor = xpForLevel(tailStart, eco);
      if (xp >= tailFloor) return tailStart + Math.floor((xp - tailFloor) / tailDelta);
      let level = 1;
      while (xpForLevel(level + 1, eco) <= xp) level++;
      return level;
    }

    /** Ledger fraction format `{into}/{needed} sparks` (voice §9, binding). */
    export function levelProgress(xp: number, eco: Economy):
      { level: number; into: number; needed: number } {
      const level = levelForXp(xp, eco);
      const cur = xpForLevel(level, eco);
      return { level, into: xp - cur, needed: xpForLevel(level + 1, eco) - cur };
    }
    ```

    (Level **titles** are voice-owned strings, not engine data — the authored 1–20 list and the `maintained x{k}` procedural template (A9) live in the copy module, Task E.1. The engine ships numbers only.)
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.7: `streak.ts` — A3's weekend-aware algorithm, verbatim (TDD)**

  - **Step 1: Failing test** — `src/engine/streak.test.ts`, tech §13's `streak` list. Build day keys with a helper (`const at = (iso: string) => new Date(iso + 'T10:00:00').getTime()` — local-time construction; the engine takes `now: number`):
    - `localDayKey` round-trips: `localDayKey(at('2026-06-10'))` → `'2026-06-10'`.
    - **Same-day idempotence:** second qualifying answer on the same day returns `extended: false` and identical progress.
    - **Weekday +1:** Tue after Mon → streak+1.
    - **Friday → Monday bridges with no grace consumed (R10):** lastActiveDay Fri 2026-06-05, answer Mon 2026-06-08 → streak+1, `graceUsedOn` still null. Also Fri → Sat and Fri → Sun answers extend (weekend answers count).
    - **Single weekday miss consumes grace:** Mon 2026-06-08 → Wed 2026-06-10 (missed Tue) with grace available → streak+1, `graceUsedOn === '2026-06-09'`.
    - **Second miss inside the window resets:** with `graceUsedOn` 4 days ago, another 1-weekday gap → streak = 1.
    - **Grace recharges after 8 days:** `graceUsedOn` 8+ days before today → a 1-weekday gap bridges again.
    - **Two consecutive missed weekdays reset:** Mon → Thu (missed Tue+Wed) → streak = 1 even with grace.
    - **23:59 vs 00:01 across local midnight** are different days (streak extends).
    - **DST transition day:** e.g. `at('2026-03-08')` → `at('2026-03-09')` (US spring-forward) still counts exactly one day step — the noon-anchored day-walk must not double-count or skip.
    - `bestStreak` keeps the max forever; reset to 1 never lowers it.
  - **Step 2: Red. Step 3: Implement** — `src/engine/streak.ts`:

    ```ts
    import type { Progress } from './types';

    /** Local-timezone 'YYYY-MM-DD' (A24 sanctioned clock use — the caller passes now). */
    export function localDayKey(now: number): string {
      const d = new Date(now);
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${d.getFullYear()}-${m}-${day}`;
    }

    /** Noon-anchored local date — stepping by setDate at 12:00 is DST-safe. */
    function dateFromKey(key: string): Date {
      const [y, m, d] = key.split('-').map(Number);
      return new Date(y as number, (m as number) - 1, d as number, 12);
    }

    function dayKeysBetween(fromKey: string, toKey: string): string[] {
      const out: string[] = [];
      const cur = dateFromKey(fromKey);
      const end = dateFromKey(toKey);
      cur.setDate(cur.getDate() + 1);
      while (cur.getTime() < end.getTime()) {
        out.push(localDayKey(cur.getTime()));
        cur.setDate(cur.getDate() + 1);
      }
      return out;
    }

    const isWeekend = (key: string): boolean => {
      const dow = dateFromKey(key).getDay();
      return dow === 0 || dow === 6;
    };

    /** Mon–Fri days STRICTLY between (A3, verbatim formulation). */
    export function weekdaysBetween(fromKey: string, toKey: string): string[] {
      return dayKeysBetween(fromKey, toKey).filter((k) => !isWeekend(k));
    }

    function daysBetween(aKey: string, bKey: string): number {
      return Math.round((dateFromKey(bKey).getTime() - dateFromKey(aKey).getTime()) / 86_400_000);
    }

    /** gameplay §9: graceUsedOn is null or ≤ D − 8 (1 per rolling 7, weekdays only). */
    function graceAvailable(graceUsedOn: string | null, todayKey: string): boolean {
      return graceUsedOn === null || daysBetween(graceUsedOn, todayKey) >= 8;
    }

    /** First qualifying answer of day D (gameplay §9's algorithm, A3 ratified verbatim).
     *  Sat/Sun absences never break the streak (STREAK_WEEKEND_EXEMPT — R10). */
    export function updateStreak(p: Progress, now: number): { progress: Progress; extended: boolean } {
      const today = localDayKey(now);
      if (p.lastActiveDay === today) return { progress: p, extended: false };
      let streak: number;
      let graceUsedOn = p.graceUsedOn;
      if (p.lastActiveDay === null) {
        streak = 1;
      } else {
        const missed = weekdaysBetween(p.lastActiveDay, today);
        if (missed.length === 0) streak = p.streak + 1;
        else if (missed.length === 1 && graceAvailable(p.graceUsedOn, today)) {
          streak = p.streak + 1;
          graceUsedOn = missed[0] as string; // the bridged weekday
        } else {
          streak = 1;
        }
      }
      return {
        progress: { ...p, streak, bestStreak: Math.max(p.bestStreak, streak),
                    lastActiveDay: today, graceUsedOn },
        extended: true,
      };
    }
    ```

  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: weekend-aware streak (A3 verbatim) with rolling weekday grace"`

- [ ] **Task B.8: `combo.ts` (TDD)**

  - One short cycle. Test: correct → +1; wrong → 0; `null` (breather/level-up/nudge) → unchanged. Implement `src/engine/combo.ts`:

    ```ts
    /** gameplay §3: correct → +1 · wrong → 0 · null (non-quiz beat) → unchanged —
     *  silence has no score. Rendering (show at ×3, CHAIN_FADE_MS, milestones) is UI's. */
    export function updateCombo(combo: number, correct: boolean | null): number {
      if (correct === null) return combo;
      return correct ? combo + 1 : 0;
    }
    ```

  - Green, commit.

---

### B.3 — Persistence, event log, entitlements

- [ ] **Task B.9: `persistence.ts` + `migrations.ts` — envelope, `load*`/`save*`, corrupt-blob recovery (TDD)**

  - **Step 1: Failing test** — `src/engine/persistence.test.ts` with an in-memory `StorageAdapter` fixture (`memoryAdapter()` mirroring Task D.12's), covering tech §13's `persistence/migrations` list:
    - **Load fresh:** empty storage → `loadProgress` returns `defaultProgress()` exactly; same for settings/entitlements.
    - **Round-trip:** `saveProgress` then `loadProgress` → deep-equal; the stored blob is an `Envelope` (`{ v: 1, updatedAt: now, data }`).
    - **Corrupt blob → backup + defaults + no throw:** seed `phoebe.progress` with `'{not json'` → `loadProgress` resolves to defaults AND a `phoebe.progress.corrupt-<now>` key now holds the raw blob.
    - **Schema-invalid blob** (valid JSON, wrong shape) → same recovery path.
    - **Versioned fixture:** create `src/engine/fixtures/progress.v1.json` (a frozen `defaultProgress()` envelope — this directory gains one frozen JSON per schema version, forever) and assert it loads cleanly. Use `import fixture from './fixtures/progress.v1.json'` (resolveJsonModule is on).
    - **Migration chain runs in order:** with a stubbed registry `[{ from: 1, migrate: d => ({ …, marker: 1 }) }, { from: 2, … }]` passed to the exported `runMigrations`, a v1 payload comes out at the latest version with both steps applied in order.
  - **Step 2: Red. Step 3: Implement** — `src/engine/persistence.ts` (this file already exists as **Task B.2 Step 3's stub**; this step grows it into the full module below — `STORAGE_KEYS` and the three `default*` factories are already in place and must come through **byte-identical**):

    ```ts
    import type { z } from 'zod';
    import type { Entitlements, Envelope, Migration, Progress, Settings, StorageAdapter } from './types';
    import { entitlementsSchema, progressSchema, settingsSchema } from './schemas';
    import { PROGRESS_MIGRATIONS, runMigrations } from './migrations';

    export const STORAGE_KEYS = {
      progress: 'phoebe.progress',
      settings: 'phoebe.settings',
      entitlements: 'phoebe.entitlements',
      events: 'phoebe.events',          // local-first event log (R18.5)
      devMode: 'phoebe.devmode',
      devTuning: 'phoebe.dev.tuning',
    } as const;

    export const PERSIST_VERSION = 1;

    export function defaultProgress(): Progress {
      return {
        drawCounter: 0, sittingId: 0, lastActivityAt: 0, sittingQuizCardCount: 0,
        combo: 0, breatherCountdown: 12 /* re-rolled by the first touchSitting */,
        nudgeShownThisSitting: false,
        xp: 0, streak: 0, bestStreak: 0, lastActiveDay: null, graceUsedOn: null,
        lifetimeReclaims: 0, lifetimeAnswers: 0, longestCombo: 0,
        cards: {}, openingRunIndex: 0, focusCategory: null, previewsDrawn: {}, oneTime: {},
        firstPlayedAt: null, live: null,
        deal: { sittingDrawCount: 0, lastForcedAtDraw: null, lastCategories: [],
                lastForm: null, lastWasBreather: false, lastBreatherId: null,
                lastAnswerWasMiss: false },
        levelBaseline: null,
      };
    }
    export function defaultSettings(): Settings {
      return { theme: 'system', motion: 'system', sound: 'off' };
    }
    export function defaultEntitlements(): Entitlements {
      return { plan: 'free' }; // R1 — the dev toggle is the only v0.5 subscriber
    }

    /** tech §4.5: read → parse → migrate → zod-parse. ANY failure: copy the raw blob
     *  to `${key}.corrupt-${now}` and return defaults. loadX NEVER throws — the app
     *  always boots. */
    async function loadEnvelope<T>(
      s: StorageAdapter, key: string, schema: z.ZodType<T>, migrations: Migration[],
      fallback: () => T, now: number,
    ): Promise<T> {
      const raw = await s.get(key);
      if (raw === null) return fallback();
      try {
        const env = JSON.parse(raw) as Envelope<unknown>;
        const migrated = runMigrations(env.data, env.v, migrations);
        return schema.parse(migrated);
      } catch {
        await s.set(`${key}.corrupt-${now}`, raw); // forensics
        return fallback();
      }
    }

    async function saveEnvelope<T>(s: StorageAdapter, key: string, data: T, now: number): Promise<void> {
      const env: Envelope<T> = { v: PERSIST_VERSION, updatedAt: now, data };
      await s.set(key, JSON.stringify(env));
    }

    export const loadProgress = (s: StorageAdapter, now: number): Promise<Progress> =>
      loadEnvelope(s, STORAGE_KEYS.progress, progressSchema as z.ZodType<Progress>,
                   PROGRESS_MIGRATIONS, defaultProgress, now);
    export const saveProgress = (s: StorageAdapter, p: Progress, now: number): Promise<void> =>
      saveEnvelope(s, STORAGE_KEYS.progress, p, now);

    export const loadSettings = (s: StorageAdapter, now: number): Promise<Settings> =>
      loadEnvelope(s, STORAGE_KEYS.settings, settingsSchema as z.ZodType<Settings>, [],
                   defaultSettings, now);
    export const saveSettings = (s: StorageAdapter, v: Settings, now: number): Promise<void> =>
      saveEnvelope(s, STORAGE_KEYS.settings, v, now);

    export const loadEntitlements = (s: StorageAdapter, now: number): Promise<Entitlements> =>
      loadEnvelope(s, STORAGE_KEYS.entitlements, entitlementsSchema as z.ZodType<Entitlements>, [],
                   defaultEntitlements, now);
    export const saveEntitlements = (s: StorageAdapter, v: Entitlements, now: number): Promise<void> =>
      saveEnvelope(s, STORAGE_KEYS.entitlements, v, now);
    ```

    And `src/engine/migrations.ts`:

    ```ts
    import type { Migration } from './types';

    /** Ordered registry — each step moves v → v+1 (tech §4.5's worked example). */
    export const PROGRESS_MIGRATIONS: Migration[] = [];

    export function runMigrations(data: unknown, fromVersion: number, migrations: Migration[]): unknown {
      return migrations
        .filter((m) => m.from >= fromVersion)
        .sort((a, b) => a.from - b.from)
        .reduce((d, m) => m.migrate(d), data);
    }
    ```

  - **Step 4: Green** — run `npx vitest run --project engine`; Task B.2 Step 3's schema smoke test must stay green through the rewrite (the `default*` factories didn't change).
  - **Step 5: Commit** — `git commit -m "feat: persistence envelope, load/save family, migrations, corrupt-blob recovery"`

- [ ] **Task B.10: `eventlog.ts` — append-only ring buffer (TDD) + save-transfer helpers**

  - **Step 1: Failing test** — `src/engine/eventlog.test.ts`: append grows; cap at `EVENT_LOG_CAP` (2000 — A7) drops the **oldest**; `loadEventLog` on empty/corrupt storage → `[]` (never throws); round-trip through a memory adapter; a `sitting-start` entry carries `returnGapMin` + `reclaimsAvailable`. Plus `exportSave`/`importSave`: export bundles all four persisted envelopes **including the event log** into one JSON string; import writes them back; a garbage import returns `{ ok: false }` and writes nothing.
  - **Step 2: Red. Step 3: Implement** — `src/engine/eventlog.ts`:

    ```ts
    import { z } from 'zod';
    import type { LogEvent, StorageAdapter } from './types';
    import { logEventSchema } from './schemas';
    import { STORAGE_KEYS } from './persistence';

    export const EVENT_LOG_CAP = 2000; // ≈2,000-entry ring [G — canon per A7]

    /** Pure: returns a new array, capped — oldest entries fall off the front. */
    export function appendLogEvent(log: readonly LogEvent[], e: LogEvent, cap = EVENT_LOG_CAP): LogEvent[] {
      const out = [...log, e];
      return out.length > cap ? out.slice(out.length - cap) : out;
    }

    export async function loadEventLog(s: StorageAdapter): Promise<LogEvent[]> {
      const raw = await s.get(STORAGE_KEYS.events);
      if (raw === null) return [];
      try {
        return z.array(logEventSchema).parse(JSON.parse(raw)) as LogEvent[];
      } catch {
        return []; // never throws; the log is diagnostics, not state
      }
    }

    export async function saveEventLog(s: StorageAdapter, log: readonly LogEvent[]): Promise<void> {
      await s.set(STORAGE_KEYS.events, JSON.stringify(log));
    }

    /** tech §10 Save section: one JSON blob of every persisted key, event log included
     *  (R18.5 — "included in the JSON export"). Used by Settings Export (G), the
     *  day-14 export-reminder card (I), and the dev panel (H). */
    export async function exportSave(s: StorageAdapter): Promise<string> {
      const keys = [STORAGE_KEYS.progress, STORAGE_KEYS.settings, STORAGE_KEYS.entitlements,
                    STORAGE_KEYS.events] as const;
      const out: Record<string, unknown> = {};
      for (const key of keys) {
        const raw = await s.get(key);
        if (raw !== null) {
          try { out[key] = JSON.parse(raw); } catch { out[key] = raw; }
        }
      }
      return JSON.stringify({ phoebeExport: 1, ...out }, null, 2);
    }

    export async function importSave(s: StorageAdapter, blob: string): Promise<{ ok: boolean }> {
      try {
        const parsed = JSON.parse(blob) as Record<string, unknown>;
        if ((parsed as { phoebeExport?: unknown }).phoebeExport !== 1) return { ok: false };
        for (const key of [STORAGE_KEYS.progress, STORAGE_KEYS.settings,
                           STORAGE_KEYS.entitlements, STORAGE_KEYS.events]) {
          if (key in parsed) await s.set(key, JSON.stringify(parsed[key]));
        }
        return { ok: true };
      } catch {
        return { ok: false };
      }
    }
    ```

  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.11: `entitlements.ts` (TDD)**

  - Test: free category unlocked on free plan; premium locked on free; everything unlocked on plus. Implement:

    ```ts
    import type { Category, Entitlements } from './types';

    /** The paywall seam (F). Locked categories still serve tile-initiated preview
     *  play (paywall §4) — that flow reads Category.preview, not this gate. */
    export function isCategoryUnlocked(cat: Category, e: Entitlements): boolean {
      return cat.tier === 'free' || e.plan === 'plus';
    }
    ```

  - Green, commit.

---

### B.4 — Sitting & the answer pipeline

- [ ] **Task B.12: `sitting.ts` — `touchSitting` + `leaveNudgeDue` (TDD)**

  - **Step 1: Failing test** — `src/engine/sitting.test.ts`, tech §13's `sitting` list:
    - Resume within 30 min: `touchSitting(p, lastActivityAt + 29 * 60_000, …)` keeps `sittingId`, `combo`, `sittingQuizCardCount`, `nudgeShownThisSitting`, `breatherCountdown`; only `lastActivityAt` moves.
    - 31-min gap: new `sittingId`; `combo`/`sittingQuizCardCount`/`deal.sittingDrawCount` reset; `nudgeShownThisSitting` false; `breatherCountdown` re-rolled within [10, 14]; **and nothing else** — assert `xp`, `streak`, `cards`, `oneTime`, `focusCategory` untouched (nothing decays while you're gone).
    - Fresh boot (`lastActivityAt: 0`) starts sitting 1.
    - `leaveNudgeDue`: false below 30 answered quiz cards; true at ≥ `LEAVE_NUDGE_AT_CARD` (30) when `nudgeShownThisSitting` is false; false after the flag is set (once per sitting; there is no card-60 nag).
  - **Step 2: Red. Step 3: Implement** — `src/engine/sitting.ts` (first half — `submitAnswer` arrives in B.13):

    ```ts
    import type { Economy, Progress } from './types';
    import { randInt, type Rng } from './rng';

    /** tech §5: ≤ SITTING_GAP_MIN minutes → same sitting (combo intact). Longer →
     *  new sittingId; combo, sittingQuizCardCount, nudgeShownThisSitting reset;
     *  breatherCountdown re-rolled; NOTHING ELSE is touched. */
    export function touchSitting(p: Progress, now: number, rng: Rng, eco: Economy): Progress {
      if (p.lastActivityAt !== 0 && now - p.lastActivityAt <= eco.SITTING_GAP_MIN * 60_000) {
        return { ...p, lastActivityAt: now };
      }
      return {
        ...p,
        sittingId: p.sittingId + 1,
        lastActivityAt: now,
        combo: 0,
        sittingQuizCardCount: 0,
        nudgeShownThisSitting: false,
        breatherCountdown: randInt(rng, eco.BREATHER_GAP.min, eco.BREATHER_GAP.max),
        deal: { ...p.deal, sittingDrawCount: 0, lastWasBreather: false, lastAnswerWasMiss: false },
      };
    }

    /** gameplay §7.5 — the leave-nudge is SHELL-dealt (Phase I); this is its pure trigger. */
    export function leaveNudgeDue(p: Progress, eco: Economy): boolean {
      return p.sittingQuizCardCount >= eco.LEAVE_NUDGE_AT_CARD && !p.nudgeShownThisSitting;
    }
    ```

  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.13: `submitAnswer` — the one entry point (TDD)**

  tech §5's composition, in order: grading → cc/box transition → Recover/Reclaim detection (`lastMissSittingId` vs `sittingId`) → settle bonus (`everSettled` flips once) → combo → xp → streak → B1 gap roll on a miss (`B1_EARLY` 6–12, or `B1_LATE` 15–25 when the miss lands **after** quiz card `LATE_MISS_AFTER_CARD` (8) of the sitting — card 9 on, R16/A4) → stats counters → events. Pure: same inputs, same outputs.

  - **Step 1: Failing test** — `src/engine/submitAnswer.test.ts` with a small card fixture (a `makeQuiz(over)` helper) and `defaultProgress()` variants. Cases (each asserts both the returned `progress` and the ordered `events`):
    1. **First-try correct (mc4):** cc 0→1 (lands B2), `timesSeen`/`timesCorrect` +1, xp +10, combo 1, events `[answered(correct, fuzzyMatched:false), chain(1), xp(10)]`, `streak-extended` appended on a fresh day, `firstPlayedAt` set from null to `now`.
    2. **Wrong (mc4):** cc → 0, `timesMissed` +1, xp +2, combo broken (`chain-broken` with `was` when combo > 0), `assignedGap` rolled in [6, 12] when `sittingQuizCardCount` ≤ 8 at answer time, `lastMissSittingId = sittingId`, `deal.lastAnswerWasMiss = true`, `correctAnswer` carries the authored correct option text.
    3. **Late miss:** with `sittingQuizCardCount` ≥ 9 pre-answer → `assignedGap` in [15, 25] (R16).
    4. **Recover:** B1 card missed THIS sitting answered right → events include `recovered`, xp = 10 + 5 = 15 stacked, `recoverCount` +1.
    5. **Reclaim:** B1 card with `lastMissSittingId` < current sitting → `reclaimed`, xp = 10 + 15 = 25, `lifetimeReclaims` +1.
    6. **Settle:** cc 2→3 with `everSettled: false` → `settled` event, +10 settle bonus, `everSettled` flips, and a **second** correct at B4 does NOT re-fire it.
    7. **B4 half-pay:** correct on a B4 card → base 5 (mc4) / 8 (typein).
    8. **Max card 35:** type-in reclaim at combo ≥ 10.
    9. **Type-in fuzzy:** `matchTypeIn` 'fuzzy' grades correct AND sets `fuzzyMatched: true` on the answered event (economy-identical to exact); 'exact' sets false.
    10. **Type-in empty submit:** counts as a miss (R14) — same path as case 2.
    11. **Level-up:** xp crossing a threshold emits `level-up` with the new level and snapshots `levelBaseline` `{ level, answers, reclaims }` — the **new post-answer totals, which serve the *next* crossing**. The ordering is load-bearing: this overwrite destroys the level-(n−1) snapshot inside the returned progress, so the level-up card's "Since level {n−1}" deltas can only come from the **pre-answer** progress — Task I.2 captures them there before adopting the returned state (Task I.3 renders them). Assert both halves: the returned progress carries the new baseline, **and** the input progress object still holds the old one (purity is the capture window).
    12. **Breather:** `answer: { kind: 'breather' }` → outcome `{ correct: null, xpGained: 0, events: [] }`, combo unchanged, no streak touch, no counters.
    13. **payoff2 substitution:** card with `payoff2`, `timesSeen` ≥ 1 before this answer → `outcome.payoff === payoff2`; first encounter → `payoff`.
    14. **Event order is canonical:** `answered` → `reclaimed`/`recovered` → `settled` → `chain`/`chain-broken` → `xp` → `level-up` → `streak-extended` (Phase F's `reactFlagsFromEvents` fixtures assume member presence, the golden test pins exact order).
  - **Step 2: Red. Step 3: Implement** — append to `src/engine/sitting.ts`:

    ```ts
    import type { Answer, Card, EngineEvent, Outcome, QuizCard, RenderForm } from './types';
    import { boxFor } from './boxes';
    import { matchTypeIn } from './answers';
    import { updateCombo } from './combo';
    import { levelForXp, xpForAnswer } from './xp';
    import { updateStreak } from './streak';

    const freshMemory = () => ({
      consecutiveCorrect: 0, timesSeen: 0, timesCorrect: 0, timesMissed: 0,
      lastSeenDraw: 0, assignedGap: null, lastMissSittingId: null,
      everSettled: false, reclaimCount: 0, recoverCount: 0,
    });

    export function submitAnswer(
      p: Progress, card: Card, form: RenderForm, answer: Answer,
      now: number, rng: Rng, eco: Economy,
    ): { progress: Progress; outcome: Outcome } {
      // Breathers are fully transparent to the economy (R15).
      if (answer.kind === 'breather' || !('options' in card)) {
        return { progress: p,
                 outcome: { correct: null, correctAnswer: null, payoff: null, xpGained: 0, events: [] } };
      }
      const quiz = card as QuizCard;
      const m = p.cards[quiz.id] ?? freshMemory();
      const boxBefore = boxFor(m);

      // 1. Grading. optionIndex is the AUTHORED index (the shell maps via live.optionOrder).
      let correct: boolean;
      let fuzzyMatched = false;
      if (answer.kind === 'choice') {
        correct = answer.optionIndex === quiz.answerIndex;
      } else {
        const grade = quiz.typein ? matchTypeIn(answer.text, quiz.typein, eco) : 'none';
        correct = grade !== 'none';
        fuzzyMatched = grade === 'fuzzy';
      }

      // 2–4. Transitions + Recover/Reclaim + settle.
      const isB1 = boxBefore === 'B1';
      const isRecover = correct && isB1 && m.lastMissSittingId === p.sittingId;
      const isReclaim = correct && isB1 && m.lastMissSittingId !== null && m.lastMissSittingId !== p.sittingId;
      const cc = correct ? m.consecutiveCorrect + 1 : 0;
      const settledNow = correct && !m.everSettled && cc >= 3;

      // 5–6. Combo, then XP on the post-answer combo (gameplay §3).
      const comboAfter = updateCombo(p.combo, correct);
      const xp = xpForAnswer({ form, boxBefore, correct, isReclaim, isRecover, settledNow, comboAfter }, eco);

      // 8. B1 gap roll at miss time, window by the quiz-card index being answered (R16/A4).
      const quizCardIndex = p.sittingQuizCardCount + 1;
      const assignedGap = correct ? null
        : quizCardIndex <= eco.LATE_MISS_AFTER_CARD
          ? randInt(rng, eco.GAPS_DRAWS.B1_EARLY[0], eco.GAPS_DRAWS.B1_EARLY[1])
          : randInt(rng, eco.GAPS_DRAWS.B1_LATE[0], eco.GAPS_DRAWS.B1_LATE[1]);

      const memory = {
        ...m,
        consecutiveCorrect: cc,
        timesSeen: m.timesSeen + 1,
        timesCorrect: m.timesCorrect + (correct ? 1 : 0),
        timesMissed: m.timesMissed + (correct ? 0 : 1),
        assignedGap: correct ? null : assignedGap,
        lastMissSittingId: correct ? m.lastMissSittingId : p.sittingId,
        everSettled: m.everSettled || settledNow,
        reclaimCount: m.reclaimCount + (isReclaim ? 1 : 0),
        recoverCount: m.recoverCount + (isRecover ? 1 : 0),
      };

      const xpTotal = p.xp + xp.total;
      const levelBefore = levelForXp(p.xp, eco);
      const levelAfter = levelForXp(xpTotal, eco);

      let next: Progress = {
        ...p,
        xp: xpTotal,
        combo: comboAfter,
        longestCombo: Math.max(p.longestCombo, comboAfter),
        lifetimeAnswers: p.lifetimeAnswers + 1,
        lifetimeReclaims: p.lifetimeReclaims + (isReclaim ? 1 : 0),
        sittingQuizCardCount: quizCardIndex,
        firstPlayedAt: p.firstPlayedAt ?? now, // A24 sanctioned clock use (R18.3)
        cards: { ...p.cards, [quiz.id]: memory },
        live: p.live ? { ...p.live, phase: 'revealed' } : p.live,
        deal: { ...p.deal, lastAnswerWasMiss: !correct },
      };

      // 7. Streak — a day counts at ≥1 quiz answer, right or wrong (gameplay §9).
      const streaked = updateStreak(next, now);
      next = streaked.progress;
      if (levelAfter > levelBefore) {
        // NOTE (test case 11): this overwrites the level-(n−1) snapshot with the new
        // totals — the baseline for the NEXT crossing. The level-up card's
        // "Since level {n−1}" deltas must be computed from the PRE-answer progress
        // (still intact in the caller's hands — Task I.2's capture) BEFORE adopting
        // this returned state; reading levelBaseline after would always yield zeros.
        next = { ...next, levelBaseline: { level: levelAfter, answers: next.lifetimeAnswers,
                                           reclaims: next.lifetimeReclaims } };
      }

      // 10. Events — canonical order (pinned by the golden test).
      const events: EngineEvent[] = [
        { type: 'answered', cardId: quiz.id, correct, form, fuzzyMatched },
      ];
      if (isReclaim) events.push({ type: 'reclaimed', cardId: quiz.id });
      if (isRecover) events.push({ type: 'recovered', cardId: quiz.id });
      if (settledNow) events.push({ type: 'settled', cardId: quiz.id });
      if (correct) events.push({ type: 'chain', value: comboAfter });
      else if (p.combo > 0) events.push({ type: 'chain-broken', was: p.combo });
      events.push({ type: 'xp', amount: xp.total, total: xpTotal }); // FULL stacked sum (R20)
      if (levelAfter > levelBefore) events.push({ type: 'level-up', level: levelAfter });
      if (streaked.extended) events.push({ type: 'streak-extended', days: next.streak });

      return {
        progress: next,
        outcome: {
          correct,
          correctAnswer: quiz.options[quiz.answerIndex],
          payoff: m.timesSeen >= 1 && quiz.payoff2 ? quiz.payoff2 : quiz.payoff, // R17
          xpGained: xp.total,
          events,
        },
      };
    }
    ```

  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: submitAnswer - the full answer pipeline with the EngineEvent stream"`

---

### B.5 — The scheduler

- [ ] **Task B.14: `scheduler.ts` part 1 — pool building, eligibility, lottery (TDD)**

  - **Step 1: Failing test** — `src/engine/scheduler.test.ts` (this file grows over B.14–B.16). Fixture helpers: `makeQuiz(over)`, a six-category `categories` fixture, `progressWith(cards)`. Cases:
    - `gapFor`: B1 → the stored `assignedGap`; B2/B3/B4 → 25/70/200; B0 → 0.
    - `buildDrawPool` (the §2.2-step-1 filter, exported for Phase I): free plan + MIX → free-category cards only (locked categories NEVER contribute to the mixed stream); plus plan + MIX → all; `focusCategory` = free category → that category only; `focusCategory` = locked category on free plan → **the remaining preview list in hand order** (`Category.preview` sliced from `previewsDrawn[cat]`) — preview play, R8; locked focus with pool exhausted → empty array (Phase I deals the paywall card instead).
    - `eligibleBoxes`: a box is eligible iff it holds ≥ 1 off-gap card; B0 eligible whenever unseen cards exist.
    - **Lottery renormalization:** with only B0/B1 eligible, weights renormalize over 35/25 — assert via a 10k-sample frequency check on a fixed seed (tolerance ±3%).
  - **Step 2: Red. Step 3: Implement** — create `src/engine/scheduler.ts` with:

    ```ts
    export interface DrawContext {
      pool: readonly QuizCard[];           // after Focus-pin + entitlement filtering (buildDrawPool)
      breathers: readonly BreatherCard[];
      opening: readonly { id: string; scriptedForm?: 'typein' }[] | null; // opening.json
      progress: Readonly<Progress>;
      economy: Economy;
      trace?: (entry: Record<string, unknown>) => void; // [G] dev-panel draw trace (R19) — no-op in prod
    }
    export interface DrawResult {
      card: Card; form: RenderForm; progress: Progress;
      meta: { usedFallback: boolean; forced: boolean; warmStart: boolean; postRunPickup: boolean }; // [G]
    }
    export function buildDrawPool(
      allCards: readonly QuizCard[], categories: readonly Category[],
      progress: Readonly<Progress>, entitlements: Entitlements,
    ): QuizCard[];
    export function gapFor(box: Box, m: CardMemory, eco: Economy): number;
    export function eligibleBoxes(ctx: DrawContext): Box[];
    export function drawNext(rng: Rng, ctx: DrawContext): DrawResult;
    ```

    Implementation notes (binding):
    - `gapFor`: `B1` returns `m.assignedGap ?? eco.GAPS_DRAWS.B1_EARLY[1]`; `B0` returns 0.
    - A card is *off-gap* (eligible) iff `boxFor(m) === 'B0'` or `progress.drawCounter - m.lastSeenDraw >= gapFor(box, m, eco)`.
    - Lottery: `pickWeighted(rng, eligible, b => eco.BOX_WEIGHTS[b])` — renormalization is free because `pickWeighted` only sees eligible boxes.
    - The `trace` callback fires once per decision point with `{ step, … }` payloads (eligible boxes, renormalized weights, roll, candidates incl. misconception priority, constraint resamples, force/warm-start/pickup fires) — Phase H's draw-trace toggle is a console-printing subscriber; production passes no callback.
  - **Step 4: Green for the part-1 cases. Step 5: Commit.**

- [ ] **Task B.15: `scheduler.ts` part 2 — within-box pick, constraints, force rule (TDD)**

  - **Step 1: Append failing tests:**
    - **Within-box top-K:** B1–B4 pick uniformly among the `WITHIN_BOX_TOP_K` (3) most-overdue (overdue = drawsSinceSeen ÷ gap); seed-pinned assertion that a 4th-most-overdue card is never picked.
    - **Misconception priority (R16):** among B1's top-K, `misconception: true` cards sort first — with one misconception card in the top 3, it is always the pick set's head; assert it wins ties.
    - **B0 authored order:** pick a category uniformly among categories holding unseen cards, then take that category's **next authored card** (pool order = authored order); never shuffled.
    - **SAME_CARD_FLOOR (hard):** a card with `lastSeenDraw` within 5 draws is excluded outright, even if most overdue.
    - **FAMILY_FLOOR (hard, R16):** a candidate whose `family` matches any card seen within 5 draws is excluded; keys work across categories.
    - **Soft category constraint:** after 2 consecutive same-category deals (`deal.lastCategories`), the scheduler resamples ONCE, then allows (never fight the math twice). Suspended under a Focus pin.
    - **Soft type-in constraint:** when `deal.lastForm === 'typein'`, a draw that would render type-in resamples once (the card may still deal as mc4 — the *render* is the constraint).
    - **Force rule:** a B1 card waited > `FORCE_B1_MULTIPLIER ×` its `assignedGap` → drawn now (the OLDEST such card); fires at most once per `FORCE_B1_MIN_SPACING` (5) draws (`deal.lastForcedAtDraw`); respects both hard floors.
  - **Step 2: Red. Step 3: Implement** inside `drawNext` (order of operations per tech §6 — the full order lands in B.16; this task implements steps 3, 6–8 helpers). **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.16: `scheduler.ts` part 3 — full `drawNext` order of operations (TDD)**

  tech §6's order, verbatim — **1. Opening Run (+ §2.4 post-run pickup) → [preview play under a locked-category focus — paywall §4's hand-ordered deal, placed here [G]] → 2. filter (done by `buildDrawPool`) → 3. force rule → 4. warm start → 5. breather interleave → 6. lottery → 7. within-box pick → 8. constraints → 9. fallback.**

  - **Step 1: Append failing tests:**
    - **Opening Run integrity:** with `openingRunIndex: 0` and a 15-slot `opening` fixture, fifteen consecutive draws return exactly the authored ids in order — slot 10 (index 9) the scripted type-in (`form: 'typein'` regardless of cc), slot 10's breather id resolving to a `BreatherCard`; B1 gaps from designed misses tick but never interrupt; after slot 15 `openingRunIndex` becomes 15 (pickup owed).
    - **Post-run pickup (§2.4):** at `openingRunIndex: 15` with a gap-eligible B1 card from the run's designed misses → that card is drawn (warm-start-style, overriding the lottery, `meta.postRunPickup: true`), and `openingRunIndex` becomes null. No such card → no-op pass-through to normal order, index still nulls.
    - **Warm start:** first draw of a sitting (`deal.sittingDrawCount === 0`): (a) a gap-eligible B1 card from a *previous* sitting wins; (b) else an `opener: true` card, preferring mc4 render; `meta.warmStart: true`. Not first draw → normal order.
    - **Breather interleave:** `breatherCountdown` decrements per quiz draw; at ≤ 0 the next draw is a breather and the countdown re-rolls `randInt(10, 14)`; **never** the first card of a sitting; **never** consecutive (`deal.lastWasBreather`); **never** when `deal.lastAnswerWasMiss`; **deferred while combo ≥ `BREATHER_DEFER_AT_COMBO` (4)** — slots in after the run breaks, displaced one further by the never-after-a-miss rule; no immediate repeat of `deal.lastBreatherId`; cadence blind to performance (no other condition reads correctness).
    - **Preview play:** `focusCategory` = locked category → deals `preview[previewsDrawn[cat]]` in hand order, increments `previewsDrawn`, bypasses the lottery entirely.
    - **Fallback (§2.3):** an all-settled pinned pool with every card on-gap → highest overdue ratio wins, `meta.usedFallback: true`; repeated draws produce a stable spaced round-robin with no starvation (assert over 60 draws on a 30-card all-settled pin).
    - **Draw bookkeeping:** every draw bumps `drawCounter`, sets the dealt card's `lastSeenDraw` (creating a memory stub if absent — `timesSeen` stays 0 until answered), updates `live` (`currentCardId`, freshly shuffled `optionOrder` — `ordered: true` cards get ascending `[0,1,2,3]` — `phase: 'front'`), and updates the `deal` block (`sittingDrawCount`, `lastCategories` window of 2, `lastForm`, `lastWasBreather`, `lastBreatherId`).
  - **Step 2: Red. Step 3: Implement the full `drawNext`.** Keep it ~100–150 lines of pure code (tech §6: "the scheduler is ~100 lines of pure code and the most heavily tested module in the repo"). Constraint precedence: hard floors filter candidate sets before any pick (including forced/warm picks); soft constraints resample once, then allow.
  - **Step 4: Green — the whole scheduler file. Step 5: Commit** — `git commit -m "feat: drawNext - full tech 6 order of operations"`

- [ ] **Task B.17: 10k-draw distribution test + the golden 30-answer sitting (regression nets)**

  - **Step 1: Distribution test** — append to `src/engine/scheduler.test.ts` (or a new `scheduler.distribution.test.ts`): build a mature synthetic deck (e.g. 120 cards spread across B0–B4 with realistic memories), run **10,000 draws on `createRng(42)`** answering nothing (advance `lastSeenDraw` only via the draw bookkeeping), tally the box of each dealt card, and assert frequencies within ±4 percentage points of the renormalized `BOX_WEIGHTS` expectation for the eligible-box mix. Print the observed table with `console.table` (tech §15 risk 3 — the behavior must be *visible*).
  - **Step 2: Golden sitting test** — create `src/engine/golden-sitting.test.ts`: a scripted 30-answer sitting on **seed 42** over a fixed 40-card fixture deck (deterministic: `touchSitting` → loop `drawNext` → `submitAnswer` with a scripted right/wrong pattern, e.g. wrong on draws 3, 5, 17, breather taps as they come). Serialize the full ordered `Outcome.events` stream + final `{ xp, combo, streak, boxCounts }` and assert with `expect(stream).toMatchSnapshot()`. **Commit the snapshot file.** This is the regression net for "did tuning change gameplay" (tech §13).
  - **Step 3: Green. Step 4: Commit** — `git commit -m "test: 10k-draw distribution + golden 30-answer sitting (seed 42)"`

---

### B.6 — Ledger & the barrel

- [ ] **Task B.18: `ledger.ts` — `summarizeLedger` + the R3 shape assertion (TDD)**

  - **Step 1: Failing test** — `src/engine/ledger.test.ts`:
    - Summary math on a fixture: `reclaimed` = `lifetimeReclaims`; `level`/`xpInto`/`xpNeeded` via `levelProgress`; `streak`/`bestStreak` pass through; `deckShape` counts every corpus card into its box per category (unseen cards count as B0 — the denominator is the corpus, not the memory map); `perCategory` met (timesSeen ≥ 1) / settled (box B4) / total; `cardsMet`, `answers`, `settledTotal`, `longestRun` (internal name — renders as "best chain"); `rematchesWaiting` = gap-eligible B1 cards whose `lastMissSittingId` ≠ current `sittingId`.
    - **The R3 shape assertion (enforced by shape):**

      ```ts
      it('contains NO accuracy/time/calendar fields (R3 — refused by construction)', () => {
        const summary = summarizeLedger(progress, allCardsFixture, categoriesFixture);
        expect(Object.keys(summary).sort()).toEqual([
          'answers', 'bestStreak', 'cardsMet', 'deckShape', 'level', 'longestRun',
          'perCategory', 'reclaimed', 'rematchesWaiting', 'settledTotal', 'streak',
          'xpInto', 'xpNeeded',
        ]);
        const banned = /accurac|percent|time|speed|calendar|daysWith/i;
        expect(Object.keys(summary).some((k) => banned.test(k))).toBe(false);
      });
      ```

  - **Step 2: Red. Step 3: Implement** `src/engine/ledger.ts` per tech §5's `LedgerSummary` interface (declared there verbatim — move the interface into `types.ts`). Pure function; the extension's mini-ledger reuses it untouched.
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task B.19: `index.ts` barrel + the coverage gate + the consumer cross-check**

  - **Step 1: Create `src/engine/index.ts`** — the public API barrel; the app imports ONLY from here (tech §3/§5):

    ```ts
    // src/engine/index.ts — the public surface. tech §5. The app imports nothing deeper.
    export type {
      Answer, Box, BreatherCard, Card, CardMemory, Category, CategoryId, Economy,
      EngineEvent, Entitlements, Envelope, LedgerSummary, LogEvent, Migration, Outcome,
      Progress, QuizCard, RenderForm, Settings, StorageAdapter, XpBreakdown,
    } from './types';
    export { createRng, pickWeighted, randInt, seedFromString, shuffle, type Rng } from './rng';
    export { DEFAULT_ECONOMY } from './economy';
    export { boxFor, renderFormFor } from './boxes';
    export { damerauLevenshtein, matchTypeIn, normalizeAnswer, type TypeInMatch } from './answers';
    export { levelForXp, levelProgress, xpForAnswer, xpForLevel } from './xp';
    export { localDayKey, updateStreak, weekdaysBetween } from './streak';
    export { updateCombo } from './combo';
    export { leaveNudgeDue, submitAnswer, touchSitting } from './sitting';
    export {
      buildDrawPool, drawNext, eligibleBoxes, gapFor,
      type DrawContext, type DrawResult,
    } from './scheduler';
    export { summarizeLedger } from './ledger';
    export {
      EVENT_LOG_CAP, appendLogEvent, exportSave, importSave, loadEventLog, saveEventLog,
    } from './eventlog';
    export { isCategoryUnlocked } from './entitlements';
    export {
      PERSIST_VERSION, STORAGE_KEYS,
      defaultEntitlements, defaultProgress, defaultSettings,
      loadEntitlements, loadProgress, loadSettings,
      saveEntitlements, saveProgress, saveSettings,
    } from './persistence';
    export { PROGRESS_MIGRATIONS, runMigrations } from './migrations';
    export * from './schemas'; // progressSchema… + Phase C's card/category/opening schemas
    ```

  - **Step 2: Cross-check the surface against every consumer snippet already in this plan** (this is the defense against the "engine API scattered across C/D/F" hazard). Grep the plan's other phases and tick each off:
    - D.5/D.12/D.17: `seedFromString`, `createRng`, `DEFAULT_ECONOMY`, `STORAGE_KEYS`, `loadProgress`/`loadSettings`/`loadEntitlements`, `saveProgress`/`saveSettings`/`saveEntitlements`, `touchSitting(p, now, rng, eco)`, `defaultProgress`, types `Economy`/`Rng`/`StorageAdapter`/`Progress`/`Settings`/`Entitlements`/`Card`/`RenderForm`/`Outcome`. ✓
    - D.20: `levelForXp(xp, eco)`, `summarizeLedger(p, allCards, categories).rematchesWaiting`. ✓
    - F.2/F.15: `EngineEvent` (exact union member shapes), `DEFAULT_ECONOMY.CHAIN_MILESTONES`, `DEFAULT_ECONOMY.MASCOT_GROWTH_LEVELS`, `levelForXp`, `localDayKey`. ✓
    - C.3–C.6: `QuizCard`/`BreatherCard`/`Card`/`Category`/`CategoryId` types; appends to `schemas.ts`/`types.ts`. ✓
    - E/G/H/I (authored in this plan): `submitAnswer`, `drawNext`, `buildDrawPool`, `leaveNudgeDue`, `boxFor`, `levelProgress`, `exportSave`/`importSave`, `appendLogEvent`/`loadEventLog`/`saveEventLog`, `isCategoryUnlocked`, `updateStreak`. ✓
    If any signature differs from a consumer snippet, **the consumer snippet wins** (it was written against tech §5) — fix the engine, not the plan.
  - **Step 3: Enable the coverage gate** — in `vite.config.ts`, replace A.7's coverage comment with the real threshold:

    ```ts
    coverage: {
      provider: 'v8',
      include: ['src/engine/**'],
      exclude: ['src/engine/index.ts', 'src/engine/**/*.test.ts', 'src/engine/fixtures/**'],
      thresholds: { lines: 95 }, // tech.md §13 — cheap for pure code; catches dead scheduler branches
    },
    ```

  - **Step 4: Run the gates** — `npx vitest run --project engine --coverage` → all tests green, lines ≥ 95% on `src/engine`. Then `npm run check` → green (lint must show zero boundary violations — the engine never imported React/DOM/clock/entropy/storage).
  - **Step 5: Commit** — `git add -A` then `git commit -m "feat: engine barrel + 95% coverage gate - phase B complete"`

---

### Phase B exit criteria (all must hold)

- Every module on tech §3's engine file list exists: `index.ts`, `types.ts`, `schemas.ts`, `economy.ts`, `rng.ts`, `boxes.ts`, `scheduler.ts`, `sitting.ts`, `xp.ts`, `streak.ts`, `combo.ts`, `answers.ts`, `ledger.ts`, `eventlog.ts`, `entitlements.ts`, `persistence.ts`, `migrations.ts` — plus co-located tests.
- `DEFAULT_ECONOMY` matches gameplay §13 value-for-value (B.3's audit test is the proof).
- `npx vitest run --project engine --coverage` → green at ≥ 95% lines; the golden sitting snapshot and the 10k-draw distribution test are committed.
- `npm run check` green; `npm run lint` shows zero engine-boundary violations.
- The four `[G]` additions (deal block, levelBaseline, openingRunIndex=15, authored-index Answer) appear nowhere except where Task B.2 declared them.

### Handoffs out of Phase B

- **Phase C:** `types.ts`/`schemas.ts` exist (B.2) — C.3–C.6 append; the scheduler consumes C's `misconception`/`family`/`opener` signals, `opening.json`, and preview lists through `DrawContext`, never by importing content.
- **Phase D:** the full barrel surface its tasks already import.
- **Phase F:** the `EngineEvent` union, exactly as F.2's fixtures spell it.
- **Phase I:** `drawNext`/`buildDrawPool`/`submitAnswer`/`leaveNudgeDue` + `DrawResult.meta` (fallback/warm-start/forced flags for the one-time fallback notice and the draw trace). The A17 special-card collision defer is **shell deal-logic** (gameplay §2.2 / tech §8) and is implemented in Task I.3 (with the paywall card joining its tracking in I.4) — the engine deals only real cards.
- **Phase H:** `DrawContext.trace` is the draw-trace hook (R19 — structured console logs behind a toggle); the live-constants editor deep-merges over `DEFAULT_ECONOMY` at boot; `exportSave`/`importSave` power the Save section.
