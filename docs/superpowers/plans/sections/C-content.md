## Phase C: Content system & seed corpus

When this phase is done, `src/content/` is complete and frozen for v0.5: the six category records (WORDS + MAPS free; TIMELINES, CONCEPTS, WETWARE, MATTER locked) with their accent hues wired into CSS tokens; the card/breather/category/opening zod schemas in `src/engine/schemas.ts`; the `defineCards`/`defineBreathers` authoring helpers with the dev hot-reload parse gate; the full `scripts/validate-content.ts` build gate (budgets, distractor lints, ordered-flag rules, family/opener/preview/opening rules, volume floors, count table); the shipped corpus — 152 quiz cards (40 WORDS / 40 MAPS / 18 × TIMELINES / CONCEPTS / WETWARE / MATTER, including the Audubon card), 24 breathers (16 Rotators / 8 Mirrors), hand-ordered 10-card preview pools per locked category, the opener pool, and `opening.json` (15 slots); and the build-time `source`-strip so authoring-only fact-check fields never reach the client bundle.

**Depends on:** Phase A scaffold (Vite/Vitest two-project config with `src/content/**/*.test.ts` in the `engine` project, ESLint boundary rules, `package.json` scripts, `src/styles/index.css` with the `@theme` block, git repo) and Phase B's `src/engine/types.ts` exporting `QuizCard`, `BreatherCard`, `Card`, `Category`, `CategoryId` exactly per tech.md §4.1. **Specifically Task B.2** — it is the file-creation owner of both `src/engine/types.ts` and `src/engine/schemas.ts`; this phase's Tasks C.3–C.6 *append* to those two files, so when running B and C in parallel, B.2 must land before C.3 (no other B↔C file overlap exists). Phase B's scheduler consumes this phase's `misconception` / `family` / `opener` signals, `opening.json`, and preview lists — by reading `src/content/index.ts`'s exports; nothing here imports the scheduler.

**Canon for this phase:** content.md (all of it; §3 rubric, §4 distractors, §5 ladder, §6 volumes, §7 Opening Run, §8 previews, §9 pipeline, §10 schema, §11 exemplars), tech.md §9 (validator rules, TS authoring, budgets) + §4.1 (types), gameplay.md §13 (`TYPEIN_PROMOTE_AT_CC` context only), ux.md §6 (hue values), paywall.md §4 (preview mechanics context), adjudications A6/A7/A14/A15/A16/A26 + R2/R9/R15/R16/R17.

**Conventions for every task below:** run all commands from the repo root `C:\Users\dima\Documents\codes\phoebe`. All imports inside `src/content/` and `scripts/` are **relative** (`../engine/schemas`), never alias paths — `scripts/validate-content.ts` runs under `tsx`, which does not resolve Vite aliases. Content files are React-free and DOM-free (ESLint boundary, Phase A). Commit only when the named test command is green.

---

### C.0 — Wiring

- [ ] **Task C.1: Create the content directories and the `validate:content` script**
  - Create the directories `src/content/cards/` and `scripts/` (both may already exist from Phase A; creating them again is harmless):
    ```
    mkdir src\content\cards
    mkdir scripts
    ```
  - Open `package.json` and confirm these two entries exist in `"scripts"` (Phase A should have added them per tech.md §14; if missing, add them now, verbatim):
    ```json
    "validate:content": "tsx scripts/validate-content.ts",
    "prebuild": "npm run typecheck && npm run validate:content"
    ```
  - Confirm `zod` is in `dependencies` and `tsx` in `devDependencies` (`npm ls zod tsx` — both print a version). If either is missing: `npm install zod` / `npm install -D tsx`.
  - Confirm `tsconfig.json` has `"resolveJsonModule": true` in `compilerOptions` (needed for the `opening.json` static import in Task C.43). Add it if absent.
  - Commit:
    ```
    git add package.json tsconfig.json
    git commit -m "chore: content directories + validate:content script wiring"
    ```

- [ ] **Task C.2: Add the six `--cat-<id>` alias tokens (additive — Task A.11 owns the file)**
  - The category→hue **binding** is content.md §1's table (canonical): WORDS=ochre(`cat-1`), MAPS=slate(`cat-5`), TIMELINES=violet(`cat-2`), CONCEPTS=teal(`cat-3`), WETWARE=plum(`cat-6`), MATTER=moss(`cat-4`). The hue **values** already live in `src/styles/index.css` as Phase A's `--cat-1..6` slot tokens (light + dark, ux.md §6) — **do not replace, remove, or restate them**; this task only appends the per-category alias layer that A.11's embedded comment reserves for this phase. These are the only hues in the app (R13); red does not exist; no `--conf-*`, no `--correct` token, ever (A27).
  - In `src/styles/index.css`, append inside the **`:root`** block, directly beneath the `--cat-6` declaration (no `.dark` duplicates are needed — each alias points at a slot var that itself flips under `.dark`):
    ```css
    /* category → slot aliases (content.md §1 binding × ux.md §6 slot values).
       Slots flip with .dark, so these resolve correctly in both themes. */
    --cat-words: var(--cat-1);      /* ochre  */
    --cat-maps: var(--cat-5);       /* slate  */
    --cat-timelines: var(--cat-2);  /* violet */
    --cat-concepts: var(--cat-3);   /* teal   */
    --cat-wetware: var(--cat-6);    /* plum   */
    --cat-matter: var(--cat-4);     /* moss   */
    ```
  - And append inside the **`@theme inline`** block, directly beneath `--color-cat-6`, so `bg-cat-words` / `text-cat-wetware`-style utilities generate for Phase D/E/G chrome:
    ```css
    --color-cat-words: var(--cat-words);
    --color-cat-maps: var(--cat-maps);
    --color-cat-timelines: var(--cat-timelines);
    --color-cat-concepts: var(--cat-concepts);
    --color-cat-wetware: var(--cat-wetware);
    --color-cat-matter: var(--cat-matter);
    ```
  - Manual verification: `npm run dev`, open the served URL, and in the DevTools console run `getComputedStyle(document.documentElement).getPropertyValue('--cat-wetware')` → expect `#8a4f6d` (the light plum, substituted through `var(--cat-6)`; browsers may pad a leading space). Then run `document.documentElement.classList.add('dark')` and re-run the same line → expect `#bc7e9d`. Remove the class after checking. Also confirm A.11's shadcn semantic layer is untouched: `getComputedStyle(document.documentElement).getPropertyValue('--primary')` still resolves to the ink value.
  - Commit:
    ```
    git add src/styles/index.css
    git commit -m "feat: category accent aliases (content.md §1 binding x ux.md §6 slots)"
    ```

---

### C.1 — Schemas & authoring helpers (TDD)

- [ ] **Task C.3: Failing test — quiz-card and breather zod schemas with the R2 budgets**
  - Create `src/engine/schemas.cards.test.ts`:
    ```ts
    import { describe, expect, it } from 'vitest';
    import { authoredQuizCardSchema, breatherCardSchema, CONTENT_BUDGETS } from './schemas';

    // content.md §11 exemplar, verbatim — the canonical valid record.
    const valid = {
      id: 'words-001',
      category: 'words',
      difficulty: 1,
      prompt: "The word 'quarantine' literally means…",
      options: ['forty days', 'clean room', 'four walls', 'quiet place'],
      answerIndex: 0,
      ordered: false,
      payoff:
        'Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries.',
      misconception: false,
      family: null,
      opener: true,
      typein: null,
      tags: ['etymology'],
      source: "OED 'quarantine'; Venetian quarantena; 1377 Ragusa ordinance",
    };

    describe('authoredQuizCardSchema (content.md §10 + R2 budgets)', () => {
      it('accepts the canonical exemplar', () => {
        expect(authoredQuizCardSchema.safeParse(valid).success).toBe(true);
      });
      it('exposes the R2 budget table', () => {
        expect(CONTENT_BUDGETS).toEqual({
          promptMax: 90, optionMax: 36, payoffHardMax: 140, payoffTargetMax: 110,
          typeinAnswerMax: 12, breatherTextMax: 120,
        });
      });
      it('rejects a 91-char prompt, accepts 90', () => {
        expect(authoredQuizCardSchema.safeParse({ ...valid, prompt: 'x'.repeat(91) }).success).toBe(false);
        expect(authoredQuizCardSchema.safeParse({ ...valid, prompt: 'x'.repeat(90) }).success).toBe(true);
      });
      it('rejects a 37-char option', () => {
        expect(
          authoredQuizCardSchema.safeParse({ ...valid, options: ['x'.repeat(37), 'b', 'c', 'd'] }).success,
        ).toBe(false);
      });
      it('rejects 3 or 5 options', () => {
        expect(authoredQuizCardSchema.safeParse({ ...valid, options: ['a', 'b', 'c'] }).success).toBe(false);
        expect(authoredQuizCardSchema.safeParse({ ...valid, options: ['a', 'b', 'c', 'd', 'e'] }).success).toBe(false);
      });
      it('rejects a 141-char payoff (hard cap), accepts 140', () => {
        expect(authoredQuizCardSchema.safeParse({ ...valid, payoff: 'x'.repeat(141) }).success).toBe(false);
        expect(authoredQuizCardSchema.safeParse({ ...valid, payoff: 'x'.repeat(140) }).success).toBe(true);
      });
      it('rejects a 13-char type-in answer and a 91-char type-in prompt', () => {
        expect(
          authoredQuizCardSchema.safeParse({ ...valid, typein: { prompt: null, answer: 'x'.repeat(13) } }).success,
        ).toBe(false);
        expect(
          authoredQuizCardSchema.safeParse({ ...valid, typein: { prompt: 'x'.repeat(91), answer: 'K' } }).success,
        ).toBe(false);
      });
      it('rejects a missing source — no source, no card (content.md §9)', () => {
        const { source: _, ...noSource } = valid;
        expect(authoredQuizCardSchema.safeParse(noSource).success).toBe(false);
      });
      it('rejects unknown keys (strict schema)', () => {
        expect(authoredQuizCardSchema.safeParse({ ...valid, attribution: 'nope' }).success).toBe(false);
      });
      it('rejects an out-of-range difficulty or answerIndex', () => {
        expect(authoredQuizCardSchema.safeParse({ ...valid, difficulty: 5 }).success).toBe(false);
        expect(authoredQuizCardSchema.safeParse({ ...valid, answerIndex: 4 }).success).toBe(false);
      });
    });

    describe('breatherCardSchema (R15)', () => {
      const breather = { id: 'still-001', kind: 'mirror', text: 'This card has no question. Enjoy the silence.' };
      it('accepts a house-written breather', () => {
        expect(breatherCardSchema.safeParse(breather).success).toBe(true);
      });
      it('rejects an attribution field — quoted/attributed drifts are banned (R15)', () => {
        expect(breatherCardSchema.safeParse({ ...breather, attribution: 'Brian Eno' }).success).toBe(false);
      });
      it('rejects text over 120 chars (A7) and a bad id', () => {
        expect(breatherCardSchema.safeParse({ ...breather, text: 'x'.repeat(121) }).success).toBe(false);
        expect(breatherCardSchema.safeParse({ ...breather, id: 'drift-001' }).success).toBe(false);
      });
    });
    ```
  - Run: `npx vitest run src/engine/schemas.cards.test.ts` — expect FAIL: `SyntaxError: The requested module './schemas' does not provide an export named 'authoredQuizCardSchema'` (or `Cannot find module './schemas'` if Phase B hasn't created the file yet).

- [ ] **Task C.4: Implement the card schemas in `src/engine/schemas.ts`**
  - Add the following to `src/engine/schemas.ts` (**append only** — Phase B's Task B.2 created this file and owns its persisted-state half; if it doesn't exist yet you are running C before B.2, which the phase preamble forbids — land B.2 first, never create the file here):
    ```ts
    import { z } from 'zod';

    // ── Content budgets — R2's one table (content.md §9 / tech.md §9, verbatim).
    //    110 is a target enforced as a validator WARNING, not a zod cap (A10).
    export const CONTENT_BUDGETS = {
      promptMax: 90,
      optionMax: 36,
      payoffHardMax: 140,
      payoffTargetMax: 110,
      typeinAnswerMax: 12,
      breatherTextMax: 120, // [G — canon per A7]
    } as const;

    export const CATEGORY_IDS = ['words', 'maps', 'timelines', 'concepts', 'wetware', 'matter'] as const;
    const categoryIdSchema = z.enum(CATEGORY_IDS);

    const optionSchema = z.string().min(1).max(CONTENT_BUDGETS.optionMax);

    const typeinSchema = z.strictObject({
      prompt: z.string().min(1).max(CONTENT_BUDGETS.promptMax).nullable(), // null → reuse mc4 prompt
      answer: z.string().min(1).max(CONTENT_BUDGETS.typeinAnswerMax),
      accept: z.array(z.string().min(1)).optional(),
    });

    // Runtime card shape — mirrors types.ts QuizCard field-for-field (content.md §10).
    export const quizCardSchema = z.strictObject({
      id: z.string().regex(/^[a-z]+-\d{3}$/),
      category: categoryIdSchema,
      difficulty: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
      prompt: z.string().min(1).max(CONTENT_BUDGETS.promptMax),
      options: z.tuple([optionSchema, optionSchema, optionSchema, optionSchema]),
      answerIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
      ordered: z.boolean(),
      payoff: z.string().min(1).max(CONTENT_BUDGETS.payoffHardMax),
      payoff2: z.string().min(1).max(CONTENT_BUDGETS.payoffHardMax).nullish(), // authoring allows null; defineCards normalizes
      misconception: z.boolean(),
      family: z.string().min(1).nullable(),
      opener: z.boolean().optional(),
      typein: typeinSchema.nullable(),
      tags: z.array(z.string().min(1)).optional(),
    });

    // Authoring shape — runtime + the authoring-only `source` (content.md §10:
    // required at authoring time, STRIPPED from the client bundle — Task C.45).
    export const authoredQuizCardSchema = quizCardSchema.extend({
      source: z.string().min(1),
    });

    // strictObject structurally enforces R15: an `attribution` key is a parse error.
    export const breatherCardSchema = z.strictObject({
      id: z.string().regex(/^still-\d{3}$/),
      kind: z.enum(['rotator', 'mirror']),
      text: z.string().min(1).max(CONTENT_BUDGETS.breatherTextMax),
    });
    ```
  - Run: `npx vitest run src/engine/schemas.cards.test.ts` — expect PASS (all tests green).
  - Commit:
    ```
    git add src/engine/schemas.ts src/engine/schemas.cards.test.ts
    git commit -m "feat: quiz-card + breather zod schemas with R2 budgets"
    ```

- [ ] **Task C.5: Failing test — category and opening-slot schemas**
  - Append to `src/engine/schemas.cards.test.ts`:
    ```ts
    import { categorySchema, openingSchema } from './schemas';

    describe('categorySchema (content.md §10)', () => {
      const wetware = { id: 'wetware', name: 'WETWARE', tier: 'premium', accent: '--cat-wetware', order: 5 };
      it('accepts a locked category with a 10-id preview pool', () => {
        const preview = Array.from({ length: 10 }, (_, i) => `wetware-${String(i + 1).padStart(3, '0')}`);
        expect(categorySchema.safeParse({ ...wetware, preview }).success).toBe(true);
      });
      it('rejects a 9-id preview pool (exactly 10, content.md §8)', () => {
        const preview = Array.from({ length: 9 }, (_, i) => `wetware-${String(i + 1).padStart(3, '0')}`);
        expect(categorySchema.safeParse({ ...wetware, preview }).success).toBe(false);
      });
      it('rejects a non-mono-caps name and a malformed accent var', () => {
        expect(categorySchema.safeParse({ ...wetware, name: 'Wetware' }).success).toBe(false);
        expect(categorySchema.safeParse({ ...wetware, accent: 'plum' }).success).toBe(false);
      });
    });

    describe('openingSchema (content.md §10 — 15 slots; scriptedForm on slot 9 only is a validator rule)', () => {
      const slot = (i: number) => ({ id: `words-${String(i + 1).padStart(3, '0')}` });
      it('accepts exactly 15 slots, one carrying scriptedForm "typein"', () => {
        const slots = Array.from({ length: 15 }, (_, i) =>
          i === 8 ? { id: 'matter-001', scriptedForm: 'typein' } : slot(i),
        );
        expect(openingSchema.safeParse(slots).success).toBe(true);
      });
      it('rejects 14 or 16 slots', () => {
        expect(openingSchema.safeParse(Array.from({ length: 14 }, (_, i) => slot(i))).success).toBe(false);
        expect(openingSchema.safeParse(Array.from({ length: 16 }, (_, i) => slot(i))).success).toBe(false);
      });
      it('rejects a scriptedForm other than "typein"', () => {
        const slots = Array.from({ length: 15 }, (_, i) =>
          i === 8 ? { id: 'matter-001', scriptedForm: 'mc4' } : slot(i),
        );
        expect(openingSchema.safeParse(slots).success).toBe(false);
      });
    });
    ```
  - Run: `npx vitest run src/engine/schemas.cards.test.ts` — expect FAIL: missing exports `categorySchema` / `openingSchema`.

- [ ] **Task C.6: Implement category + opening schemas and the `OpeningSlot` type**
  - Append to `src/engine/schemas.ts`:
    ```ts
    export const categorySchema = z.strictObject({
      id: categoryIdSchema,
      name: z.string().regex(/^[A-Z]+$/), // mono-caps chip text, e.g. "WETWARE"
      tier: z.enum(['free', 'premium']),
      accent: z.string().regex(/^--cat-[a-z]+$/),
      preview: z.array(z.string()).length(10).optional(), // exactly 10, locked categories only (validator)
      order: z.number().int().min(1).max(6),
    });

    // opening.json — the one literal-JSON artifact (A6): 15 ids in order;
    // slot 10 a breather id; slot 9 carries {"scriptedForm":"typein"} (content.md §10).
    export const openingSlotSchema = z.strictObject({
      id: z.string(),
      scriptedForm: z.literal('typein').optional(),
    });
    export const openingSchema = z.array(openingSlotSchema).length(15);
    ```
  - Append to `src/engine/types.ts` (additive next to Phase B's types):
    ```ts
    // Opening Run data shape (content.md §10): 15 slots in order; slot 10 is a
    // breather id; slot 9 carries scriptedForm 'typein' (the scripted potassium cold type-in).
    export interface OpeningSlot {
      id: string;
      scriptedForm?: 'typein';
    }
    ```
  - Run: `npx vitest run src/engine/schemas.cards.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/engine/schemas.ts src/engine/types.ts src/engine/schemas.cards.test.ts
    git commit -m "feat: category + opening-slot schemas and OpeningSlot type"
    ```

- [ ] **Task C.7: Failing test — `defineCards` / `defineBreathers` authoring helpers**
  - Create `src/content/define.test.ts`:
    ```ts
    import { describe, expect, it } from 'vitest';
    import { defineBreathers, defineCards } from './define';

    const card = {
      id: 'words-001',
      difficulty: 1 as const,
      prompt: 'A prompt.',
      options: ['a', 'b', 'c', 'dd'] as [string, string, string, string],
      answerIndex: 0 as const,
      ordered: false,
      payoff: 'A payoff with one number in it: 42.',
      misconception: false,
      family: null,
      typein: null,
      source: 'fixture',
    };

    describe('defineCards (tech.md §9 — authoring helper + dev hot-reload gate)', () => {
      it('stamps the category onto every record (authors never write it)', () => {
        expect(defineCards('words', [card])[0]).toMatchObject({ category: 'words', id: 'words-001' });
      });
      it('throws on a wrong id prefix', () => {
        expect(() => defineCards('maps', [card])).toThrow(/prefix/);
      });
      it('throws on duplicate ids within a file', () => {
        expect(() => defineCards('words', [card, { ...card }])).toThrow(/duplicate/);
      });
      it('throws on a malformed card at module init in dev (hot-reload gate)', () => {
        expect(() => defineCards('words', [{ ...card, prompt: 'x'.repeat(91) }])).toThrow();
      });
      it('normalizes payoff2: null to an absent field (runtime shape has payoff2?: string)', () => {
        expect('payoff2' in defineCards('words', [{ ...card, payoff2: null }])[0]).toBe(false);
      });
      it('keeps source on the record at runtime (the BUILD strips it, not the helper)', () => {
        expect((defineCards('words', [card])[0] as { source?: string }).source).toBe('fixture');
      });
    });

    describe('defineBreathers (R15 — house-written only)', () => {
      it('accepts a clean breather and rejects an attribution key', () => {
        expect(() => defineBreathers([{ id: 'still-001', kind: 'mirror', text: 'One line.' }])).not.toThrow();
        expect(() =>
          defineBreathers([{ id: 'still-001', kind: 'mirror', text: 'One line.', attribution: 'Eno' } as never]),
        ).toThrow();
      });
    });
    ```
  - Run: `npx vitest run src/content/define.test.ts` — expect FAIL: `Cannot find module './define'` (or equivalent unresolved-import error).

- [ ] **Task C.8: Implement `src/content/define.ts`**
  - Create `src/content/define.ts`:
    ```ts
    // src/content/define.ts — authoring helpers. React-free, data only (tech.md §3).
    // Relative imports only: this module is also loaded by tsx (no Vite aliases there).
    import { authoredQuizCardSchema, breatherCardSchema } from '../engine/schemas';
    import type { BreatherCard, CategoryId, QuizCard } from '../engine/types';

    /** Authoring shape: the runtime QuizCard + the authoring-only `source`
     *  (content.md §10: "no source, no card"; the build strips it — vite plugin, Task C.45). */
    export type AuthoredQuizCard = QuizCard & { source: string };

    /** What authors write: `category` is stamped by defineCards; payoff2 may be null (content.md §10). */
    export type CardInput = Omit<AuthoredQuizCard, 'category' | 'payoff2'> & { payoff2?: string | null };

    // True under Vite dev and Vitest; undefined under tsx (the CLI re-parses everything itself).
    const DEV = Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);

    export function defineCards(category: CategoryId, cards: readonly CardInput[]): AuthoredQuizCard[] {
      const seen = new Set<string>();
      return cards.map((input) => {
        if (!input.id.startsWith(`${category}-`)) {
          throw new Error(`defineCards(${category}): id "${input.id}" has the wrong category prefix`);
        }
        if (seen.has(input.id)) {
          throw new Error(`defineCards(${category}): duplicate id "${input.id}"`);
        }
        seen.add(input.id);
        const record: Record<string, unknown> = { ...input, category };
        if (record.payoff2 == null) delete record.payoff2; // null → absent (runtime shape: payoff2?: string)
        if (DEV) {
          // Hot-reload gate (tech.md §9): a malformed card fails the next reload / test run,
          // not a later build.
          authoredQuizCardSchema.parse(record);
        }
        return record as unknown as AuthoredQuizCard;
      });
    }

    export function defineBreathers(breathers: readonly BreatherCard[]): BreatherCard[] {
      // Always parse: the list is tiny, and R15's no-attribution rule is structural.
      return breathers.map((b) => breatherCardSchema.parse(b) as BreatherCard);
    }
    ```
  - Run: `npx vitest run src/content/define.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/define.ts src/content/define.test.ts
    git commit -m "feat: defineCards/defineBreathers authoring helpers with dev parse gate"
    ```

- [ ] **Task C.9: Failing test — the six launch category records**
  - Create `src/content/categories.test.ts`:
    ```ts
    import { describe, expect, it } from 'vitest';
    import { categorySchema } from '../engine/schemas';
    import { categories } from './categories';

    describe('the six launch categories (content.md §1, final — R20)', () => {
      it('parses all six against categorySchema', () => {
        expect(categories).toHaveLength(6);
        for (const c of categories) expect(categorySchema.safeParse(c).success).toBe(true);
      });
      it('free pair is WORDS + MAPS; the other four are premium', () => {
        expect(categories.filter((c) => c.tier === 'free').map((c) => c.id).sort()).toEqual(['maps', 'words']);
        expect(categories.filter((c) => c.tier === 'premium')).toHaveLength(4);
      });
      it('accent var is --cat-<id> for every category (content.md §1 binding)', () => {
        for (const c of categories) expect(c.accent).toBe(`--cat-${c.id}`);
      });
      it('display order follows content.md §1 table order', () => {
        expect([...categories].sort((a, b) => a.order - b.order).map((c) => c.id)).toEqual([
          'words', 'maps', 'timelines', 'concepts', 'wetware', 'matter',
        ]);
      });
    });
    ```
  - Run: `npx vitest run src/content/categories.test.ts` — expect FAIL: `Cannot find module './categories'`.

- [ ] **Task C.10: Implement `src/content/categories.ts`**
  - Create `src/content/categories.ts`:
    ```ts
    // src/content/categories.ts — the six launch categories (content.md §1, canonical).
    // Category→hue binding is content.md §1's table; the hue VALUES live in
    // src/styles/index.css (Task C.2). `preview` lists are assembled at corpus
    // freeze (Task C.41) — until then the validator's full mode flags them missing.
    import type { Category } from '../engine/types';

    export const categories: Category[] = [
      { id: 'words',     name: 'WORDS',     tier: 'free',    accent: '--cat-words',     order: 1 },
      { id: 'maps',      name: 'MAPS',      tier: 'free',    accent: '--cat-maps',      order: 2 },
      { id: 'timelines', name: 'TIMELINES', tier: 'premium', accent: '--cat-timelines', order: 3 },
      { id: 'concepts',  name: 'CONCEPTS',  tier: 'premium', accent: '--cat-concepts',  order: 4 },
      { id: 'wetware',   name: 'WETWARE',   tier: 'premium', accent: '--cat-wetware',   order: 5 },
      { id: 'matter',    name: 'MATTER',    tier: 'premium', accent: '--cat-matter',    order: 6 },
    ];
    ```
  - Run: `npx vitest run src/content/categories.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/categories.ts src/content/categories.test.ts
    git commit -m "feat: six launch category records (free pair WORDS+MAPS)"
    ```

---

### C.2 — The validator core (TDD, one rule group per cycle)

The validator is a **pure function** in `src/content/validate.ts` (so tech.md §13's "validate-content rules each have a failing-fixture test" is cheap), wrapped by the `scripts/validate-content.ts` CLI in Task C.27. It has two modes: **full** (the build gate — everything) and **`--drafting`** (used mid-authoring: skips volume floors, preview-pool presence, opening.json, opener-pool floor, and the mix/ramp advisories; downgrades family-singleton to a warning — everything else stays on).

- [ ] **Task C.11: Failing test — validator skeleton: schema re-parse + id rules**
  - Create `src/content/validate.test.ts`:
    ```ts
    import { describe, expect, it } from 'vitest';
    import type { AuthoredQuizCard } from './define';
    import { categories } from './categories';
    import { validateContent, type ContentInput } from './validate';

    export function makeCard(over: Partial<AuthoredQuizCard> & { id: string }): AuthoredQuizCard {
      return {
        category: over.id.split('-')[0] as AuthoredQuizCard['category'],
        difficulty: 2,
        prompt: 'A prompt.',
        options: ['aaa', 'bbb', 'ccc', 'dddd'],
        answerIndex: 0,
        ordered: false,
        payoff: 'A payoff with a number in it: 42 — specific enough for a fixture.',
        misconception: false,
        family: null,
        typein: null,
        source: 'fixture',
        ...over,
      } as AuthoredQuizCard;
    }

    export function run(over: Partial<ContentInput>) {
      return validateContent({ cards: [], breathers: [], categories, opening: null, drafting: true, ...over });
    }

    export const rules = (issues: readonly { rule: string }[]) => issues.map((i) => i.rule);

    describe('ids (tech.md §9)', () => {
      it('flags duplicate ids across cards and breathers', () => {
        const r = run({
          cards: [makeCard({ id: 'words-001' }), makeCard({ id: 'words-001' })],
        });
        expect(rules(r.errors)).toContain('ids/unique');
      });
      it('flags an id whose prefix does not match its category', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', category: 'maps' })] });
        expect(rules(r.errors)).toContain('ids/prefix');
      });
      it('schema-parses every record even outside dev (the tsx path)', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', prompt: 'x'.repeat(91) })] });
        expect(rules(r.errors)).toContain('schema/card');
      });
      it('passes a clean single-card corpus in drafting mode', () => {
        expect(run({ cards: [makeCard({ id: 'words-001' })] }).errors).toEqual([]);
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL: `Cannot find module './validate'`.

- [ ] **Task C.12: Implement the validator skeleton**
  - Create `src/content/validate.ts`:
    ```ts
    // src/content/validate.ts — pure validation core for tech.md §9's content gate.
    // Tested via failing fixtures (validate.test.ts); wrapped by scripts/validate-content.ts.
    import {
      authoredQuizCardSchema, breatherCardSchema, categorySchema,
    } from '../engine/schemas';
    import type { BreatherCard, Category, CategoryId, OpeningSlot } from '../engine/types';
    import type { AuthoredQuizCard } from './define';

    export interface ValidationIssue {
      level: 'error' | 'warning';
      rule: string;   // stable rule id, e.g. 'ids/unique'
      where: string;  // card/breather/category id, 'corpus', or 'opening.json'
      message: string;
    }

    export interface ContentInput {
      cards: readonly AuthoredQuizCard[];
      breathers: readonly BreatherCard[];
      categories: readonly Category[];
      opening: OpeningSlot[] | null; // null while drafting (file not yet assembled)
      drafting: boolean;             // --drafting: see the mode note above Task C.11
    }

    export interface ValidationResult {
      errors: ValidationIssue[];
      warnings: ValidationIssue[];
      report: string; // the per-category count table (Task C.26)
    }

    // v0.5 floors (R17) — data the validator reads; raising them for v1.0 is a one-line change.
    // Record<CategoryId, …> (not Record<string, …>) so indexing stays defined under
    // noUncheckedIndexedAccess.
    export const FLOORS: Record<CategoryId, number> = {
      words: 40, maps: 40, timelines: 18, concepts: 18, wetware: 18, matter: 18,
    };
    export const BREATHER_FLOORS = { rotator: 16, mirror: 8 } as const;

    const issue = (level: 'error' | 'warning', rule: string, where: string, message: string): ValidationIssue =>
      ({ level, rule, where, message });
    const err = (rule: string, where: string, message: string) => issue('error', rule, where, message);
    // (the `warn` helper arrives with the first warning-emitting rule in Task C.14 —
    //  defining it now would trip noUnusedLocals)

    /** Lint-local normalization (the engine's normalizeAnswer in answers.ts — Phase B —
     *  stays the gameplay-canonical one; this is for authoring lints only). */
    export const normalizeForLint = (s: string): string =>
      s.normalize('NFKC').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();

    function ruleSchemas(input: ContentInput, issues: ValidationIssue[]): void {
      for (const c of input.cards) {
        const r = authoredQuizCardSchema.safeParse(c);
        if (!r.success) {
          const detail = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
          issues.push(err('schema/card', c.id ?? '(no id)', detail));
        }
      }
      for (const b of input.breathers) {
        const r = breatherCardSchema.safeParse(b);
        if (!r.success) issues.push(err('schema/breather', b.id ?? '(no id)', r.error.issues.map((i) => i.message).join('; ')));
      }
      for (const cat of input.categories) {
        const r = categorySchema.safeParse(cat);
        if (!r.success) issues.push(err('schema/category', cat.id ?? '(no id)', r.error.issues.map((i) => i.message).join('; ')));
      }
    }

    function ruleIds(input: ContentInput, issues: ValidationIssue[]): void {
      const seen = new Set<string>();
      for (const c of input.cards) {
        if (!new RegExp(`^${c.category}-\\d{3}$`).test(c.id)) {
          issues.push(err('ids/prefix', c.id, `id must be "${c.category}-NNN", zero-padded`));
        }
        if (seen.has(c.id)) issues.push(err('ids/unique', c.id, 'duplicate id'));
        seen.add(c.id);
      }
      for (const b of input.breathers) {
        if (seen.has(b.id)) issues.push(err('ids/unique', b.id, 'duplicate id'));
        seen.add(b.id);
      }
    }

    export function validateContent(input: ContentInput): ValidationResult {
      const issues: ValidationIssue[] = [];
      ruleSchemas(input, issues);
      ruleIds(input, issues);
      const report = ''; // grows in Task C.26
      return {
        errors: issues.filter((i) => i.level === 'error'),
        warnings: issues.filter((i) => i.level === 'warning'),
        report,
      };
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator skeleton - schema re-parse + id rules"
    ```

- [ ] **Task C.13: Failing test — payoff-target warning + the exclamation-mark ban**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('budgets & voice (R2 / content.md §9)', () => {
      it('warns when a payoff exceeds the 110 target (140 stays the hard zod cap)', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', payoff: 'x'.repeat(120) })] });
        expect(rules(r.warnings)).toContain('budget/payoff-target');
        expect(rules(r.errors)).not.toContain('budget/payoff-target');
      });
      it('warns when payoff2 exceeds the 110 target', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', payoff2: 'x'.repeat(120) })] });
        expect(rules(r.warnings)).toContain('budget/payoff-target');
      });
      it('errors on an exclamation mark anywhere in card content (content.md §9)', () => {
        expect(rules(run({ cards: [makeCard({ id: 'words-001', payoff: 'Wow! 42.' })] }).errors)).toContain('voice/exclamation');
        expect(rules(run({ cards: [makeCard({ id: 'words-001', options: ['a!', 'b', 'c', 'dd'] })] }).errors)).toContain('voice/exclamation');
        expect(
          rules(run({ breathers: [{ id: 'still-001', kind: 'mirror', text: 'Quiet!' }] }).errors),
        ).toContain('voice/exclamation');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (the three new tests; `budget/payoff-target` / `voice/exclamation` never emitted).

- [ ] **Task C.14: Implement the budget/voice rules**
  - Add to `src/content/validate.ts` (and register `ruleBudgets(input, issues);` inside `validateContent` after `ruleIds`):
    ```ts
    import { CONTENT_BUDGETS } from '../engine/schemas'; // merge into the existing import line

    const warn = (rule: string, where: string, message: string) => issue('warning', rule, where, message);

    function ruleBudgets(input: ContentInput, issues: ValidationIssue[]): void {
      for (const c of input.cards) {
        if (typeof c.payoff === 'string' && c.payoff.length > CONTENT_BUDGETS.payoffTargetMax) {
          issues.push(warn('budget/payoff-target', c.id,
            `payoff is ${c.payoff.length} chars — over the 110 target (140 hard, A10)`));
        }
        if (typeof c.payoff2 === 'string' && c.payoff2.length > CONTENT_BUDGETS.payoffTargetMax) {
          issues.push(warn('budget/payoff-target', c.id,
            `payoff2 is ${c.payoff2.length} chars — over the 110 target (140 hard, A10)`));
        }
        const texts = [c.prompt, ...c.options, c.payoff, c.payoff2 ?? '', c.typein?.prompt ?? ''];
        if (texts.some((t) => typeof t === 'string' && t.includes('!'))) {
          issues.push(err('voice/exclamation', c.id,
            'zero exclamation marks anywhere in card content (content.md §9)'));
        }
      }
      for (const b of input.breathers) {
        if (b.text.includes('!')) {
          issues.push(err('voice/exclamation', b.id, 'zero exclamation marks anywhere in card content (content.md §9)'));
        }
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - payoff target warning + exclamation ban"
    ```

- [ ] **Task C.15: Failing test — option distinctness, stem heuristics, type-in alias rules**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('options & type-in aliases (tech.md §9 / content.md §4)', () => {
      it('errors on duplicate options (case/whitespace/diacritics-insensitive)', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', options: ['Paris', ' paris ', 'Lyon', 'Nice'] })] });
        expect(rules(r.errors)).toContain('options/distinct');
      });
      it('warns on a possible negated stem (advisory heuristic)', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', prompt: 'Which of these is not a fish?' })] });
        expect(rules(r.warnings)).toContain('options/negated-stem');
      });
      it('does not false-positive on "knot" or "nothing"', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', prompt: 'A knot meaning nothing here.' })] });
        expect(rules(r.warnings)).not.toContain('options/negated-stem');
      });
      it('errors on all/none-of-the-above (exact match — no false positives)', () => {
        const r = run({ cards: [makeCard({ id: 'words-001', options: ['a', 'b', 'c', 'None of the above'] })] });
        expect(rules(r.errors)).toContain('options/all-none');
      });
      it('errors when accept aliases collide after normalization', () => {
        const r = run({
          cards: [makeCard({ id: 'maps-001', typein: { prompt: null, answer: 'Bogota', accept: ['bogotá', 'BOGOTA'] } })],
        });
        expect(rules(r.errors)).toContain('typein/accept-distinct');
      });
      it('errors when an accept alias equals a distractor option', () => {
        const r = run({
          cards: [makeCard({
            id: 'maps-001', options: ['right', 'wrongA', 'wrongB', 'wrongC'], answerIndex: 0,
            typein: { prompt: null, answer: 'right', accept: ['wrongA'] },
          })],
        });
        expect(rules(r.errors)).toContain('typein/accept-vs-options');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.16: Implement the option/type-in rules**
  - Add to `src/content/validate.ts` (register `ruleOptions(input, issues);` in `validateContent`):
    ```ts
    function ruleOptions(input: ContentInput, issues: ValidationIssue[]): void {
      for (const c of input.cards) {
        if (!Array.isArray(c.options) || c.options.length !== 4) continue; // schema/card already flagged it
        const norm = c.options.map(normalizeForLint);
        if (new Set(norm).size !== 4) {
          issues.push(err('options/distinct', c.id, 'options must be distinct (case/whitespace-insensitive)'));
        }
        if (/\b(not|never|except)\b/i.test(c.prompt)) {
          issues.push(warn('options/negated-stem', c.id,
            'possible negated stem — negation is banned (content.md §2.1); rephrase, or confirm false positive'));
        }
        if (c.options.some((o) => /^(all|none) of the above$/i.test(o.trim()))) {
          issues.push(err('options/all-none', c.id, '"all/none of the above" is banned (content.md §2.1)'));
        }
        if (c.typein) {
          const accepts = (c.typein.accept ?? []).map(normalizeForLint);
          if (new Set(accepts).size !== accepts.length) {
            issues.push(err('typein/accept-distinct', c.id,
              'typein.accept entries must normalize to distinct values (tech.md §9)'));
          }
          const distractors = c.options.filter((_, i) => i !== c.answerIndex).map(normalizeForLint);
          if (accepts.some((a) => distractors.includes(a))) {
            issues.push(err('typein/accept-vs-options', c.id, 'an accept alias equals a distractor option (tech.md §9)'));
          }
        }
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - option distinctness, stem heuristics, accept-alias rules"
    ```

- [ ] **Task C.17: Failing test — length parity + numeric-spread/ordered-flag lints**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('distractor craft lints (content.md §4)', () => {
      it('errors when the correct answer is strictly longest on >25% of a category (≥12 cards)', () => {
        const longest = [1, 2, 3, 4].map((n) =>
          makeCard({ id: `words-${String(n).padStart(3, '0')}`, options: ['the much longer correct answer', 'b', 'c', 'd'], answerIndex: 0 }),
        );
        const balanced = [5, 6, 7, 8, 9, 10, 11, 12].map((n) =>
          makeCard({ id: `words-${String(n).padStart(3, '0')}`, options: ['short', 'a much longer wrong option', 'c', 'd'], answerIndex: 0 }),
        );
        // 4 offenders of 12 > ceil(12 × 0.25) = 3 → error
        expect(rules(run({ cards: [...longest, ...balanced] }).errors)).toContain('options/length-parity');
      });
      it('skips length parity below 12 cards — 25% of four exemplars is noise, not signal', () => {
        const cards = [1, 2, 3, 4].map((n) =>
          makeCard({ id: `words-00${n}`, options: ['the much longer correct answer', 'b', 'c', 'd'], answerIndex: 0 }),
        );
        expect(rules(run({ cards }).errors)).not.toContain('options/length-parity');
      });
      it('errors when a numeric scale forgets ordered: true', () => {
        const r = run({
          cards: [makeCard({ id: 'maps-001', options: ['2,000', '27,000', '267,000', '1,000,000'], ordered: false })],
        });
        expect(rules(r.errors)).toContain('numeric/ordered-flag');
      });
      it('errors when ordered numeric options are not authored ascending', () => {
        const r = run({
          cards: [makeCard({ id: 'maps-001', options: ['27,000', '2,000', '267,000', '1,000,000'], ordered: true })],
        });
        expect(rules(r.errors)).toContain('numeric/ascending');
      });
      it('warns when magnitude options are <2x apart (95k/100k is a trick, not a test)', () => {
        const r = run({
          cards: [makeCard({ id: 'maps-001', options: ['95,000', '100,000', '210,000', '500,000'], ordered: true })],
        });
        expect(rules(r.warnings)).toContain('numeric/spacing');
      });
      it('does not warn on year-like scales (years are positions, not magnitudes)', () => {
        const r = run({
          cards: [makeCard({ id: 'timelines-001', options: ['1804', '1869', '1903', '1969'], ordered: true })],
        });
        expect(rules(r.warnings)).not.toContain('numeric/spacing');
      });
      it('does not warn on misconception scales — the answer/misconception adjacency IS the card', () => {
        // The France-time-zones shape (Task C.32): answer 12, Russia's 11 as the
        // misconception distractor — content.md §4.1 names this exemplar; the famous
        // wrong answer must sit adjacent to the truth, so the spacing lint stands down.
        const r = run({
          cards: [makeCard({ id: 'maps-004', options: ['4', '7', '11', '12'], answerIndex: 3, ordered: true, misconception: true })],
        });
        expect(rules(r.warnings)).not.toContain('numeric/spacing');
      });
      it('accepts the wetware-001 exemplar scale (2%/10%/20%/45%)', () => {
        const r = run({
          cards: [makeCard({ id: 'wetware-001', options: ['2%', '10%', '20%', '45%'], answerIndex: 2, ordered: true })],
        });
        expect(rules(r.errors).filter((x) => x.startsWith('numeric/'))).toEqual([]);
        expect(rules(r.warnings)).not.toContain('numeric/spacing');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.18: Implement length-parity and numeric rules**
  - Add to `src/content/validate.ts` (register `ruleLengthParity(input, issues); ruleNumerics(input, issues);`):
    ```ts
    /** Parses an option as a number if it is one: strips ~/≈/about/roughly, commas,
     *  $, and a trailing unit (%, x, km, mi, kg, m, years, days…). Lint heuristic only. */
    export function parseNumericOption(s: string): number | null {
      const cleaned = s.trim().toLowerCase().replace(/^(~|≈|about\s+|roughly\s+)/, '');
      const m = cleaned.match(/^\$?([\d,]+(?:\.\d+)?)\s*(%|×|x|km|mi|kg|m|years?|days?|min(?:utes)?|seconds?)?$/);
      return m?.[1] ? Number(m[1].replace(/,/g, '')) : null;
    }

    /** Below this size, a 25% cap is statistically meaningless (ceil(4 × 0.25) = 1 would
     *  flag canon exemplars like words-002/words-003 during drafting). The rule arms
     *  once a category reaches real volume; the smallest ship floor is 18 (R17). */
    const LENGTH_PARITY_MIN_CARDS = 12;

    function ruleLengthParity(input: ContentInput, issues: ValidationIssue[]): void {
      for (const cat of input.categories) {
        const cards = input.cards.filter((c) => c.category === cat.id && Array.isArray(c.options) && c.options.length === 4);
        if (cards.length < LENGTH_PARITY_MIN_CARDS) continue;
        const longestCorrect = cards.filter((c) => {
          const correct = c.options[c.answerIndex].trim().length;
          return c.options.every((o, i) => i === c.answerIndex || o.trim().length < correct);
        });
        const cap = Math.ceil(cards.length * 0.25);
        if (longestCorrect.length > cap) {
          issues.push(err('options/length-parity', cat.id,
            `correct answer is strictly longest on ${longestCorrect.length}/${cards.length} cards — max 25% per category (content.md §4); offenders: ${longestCorrect.map((c) => c.id).join(', ')}`));
        }
      }
    }

    function ruleNumerics(input: ContentInput, issues: ValidationIssue[]): void {
      for (const c of input.cards) {
        if (!Array.isArray(c.options) || c.options.length !== 4) continue;
        const nums = c.options.map(parseNumericOption);
        if (nums.some((n) => n === null)) continue; // not a numeric scale
        const v = nums as number[];
        if (!c.ordered) {
          issues.push(err('numeric/ordered-flag', c.id,
            'numeric scales must set ordered: true — they render sorted ascending, unshuffled (content.md §2.1)'));
        }
        if (!v.every((n, i) => i === 0 || n > (v[i - 1] as number))) {
          issues.push(err('numeric/ascending', c.id, 'ordered numeric options must be authored ascending'));
        }
        const yearLike = v.every((n) => Number.isInteger(n) && n >= 1000 && n <= 2100);
        // misconception scales are exempt from spacing: the famous wrong answer sits
        // adjacent to the truth BY DESIGN (content.md §4.1 — Russia's 11 beside France's
        // 12; "one misconception maximum" already caps the trickery). Magnitude cards
        // without a misconception keep the full log-spacing lint.
        if (!yearLike && !c.misconception) {
          for (let i = 1; i < v.length; i++) {
            const prev = v[i - 1] as number;
            const cur = v[i] as number;
            if (prev > 0 && cur / prev < 2) {
              issues.push(warn('numeric/spacing', c.id,
                `options "${c.options[i - 1]}" → "${c.options[i]}" are <2x apart — magnitude options are log-spaced, never clustered (content.md §4)`));
            }
          }
        }
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - length parity + numeric spread/ordered lints"
    ```

- [ ] **Task C.19: Failing test — family validity + opener-pool floors**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('family + opener pool (R16 / A15)', () => {
      it('flags a singleton family — error in full mode, warning while drafting', () => {
        const cards = [makeCard({ id: 'words-001', family: 'theseus' })];
        expect(rules(run({ cards }).warnings)).toContain('family/singleton');
        expect(rules(run({ cards, drafting: false }).errors)).toContain('family/singleton');
      });
      it('accepts a family used by 2+ cards, across categories', () => {
        const cards = [
          makeCard({ id: 'words-001', family: 'theseus' }),
          makeCard({ id: 'concepts-001', family: 'theseus' }),
        ];
        expect(rules(run({ cards }).warnings)).not.toContain('family/singleton');
      });
      it('errors when fewer than 4 free-category openers exist (A15, full mode only)', () => {
        const r = run({ drafting: false, cards: [makeCard({ id: 'words-001', opener: true })] });
        expect(rules(r.errors)).toContain('opener/free-minimum');
      });
      it('warns when the opener pool drifts from ~6 corpus-wide (content.md §10)', () => {
        const cards = Array.from({ length: 10 }, (_, i) =>
          makeCard({ id: `words-${String(i + 1).padStart(3, '0')}`, opener: true }),
        );
        expect(rules(run({ drafting: false, cards }).warnings)).toContain('opener/pool-size');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.20: Implement family + opener rules**
  - Add to `src/content/validate.ts` (register `ruleFamilies(input, issues); ruleOpeners(input, issues);`):
    ```ts
    function ruleFamilies(input: ContentInput, issues: ValidationIssue[]): void {
      const fams = new Map<string, number>();
      for (const c of input.cards) if (c.family) fams.set(c.family, (fams.get(c.family) ?? 0) + 1);
      for (const [fam, n] of fams) {
        if (n < 2) {
          issues.push(issue(input.drafting ? 'warning' : 'error', 'family/singleton', fam,
            `family "${fam}" is used by only 1 card — a singleton family is a typo (tech.md §9); keys are global and work across categories`));
        }
      }
    }

    function ruleOpeners(input: ContentInput, issues: ValidationIssue[]): void {
      if (input.drafting) return; // opener flags are assembled at corpus freeze (Task C.40)
      const openers = input.cards.filter((c) => c.opener === true);
      const freeIds = new Set(input.categories.filter((c) => c.tier === 'free').map((c) => c.id));
      const freeOpeners = openers.filter((c) => freeIds.has(c.category));
      if (freeOpeners.length < 4) {
        issues.push(err('opener/free-minimum', 'corpus',
          `${freeOpeners.length} free-category openers — hard minimum is 4 at corpus assembly (A15)`));
      }
      if (openers.length < 5 || openers.length > 8) {
        issues.push(warn('opener/pool-size', 'corpus',
          `${openers.length} openers flagged — the curated warm-start pool is ~6 corpus-wide (content.md §10, R9)`));
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - family validity + opener pool floors (A15)"
    ```

- [ ] **Task C.21: Failing test — preview-pool rules**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('preview pools (content.md §8 / paywall handshake)', () => {
      const wetwareCards = Array.from({ length: 12 }, (_, i) =>
        makeCard({
          id: `wetware-${String(i + 1).padStart(3, '0')}`,
          difficulty: i === 0 ? 1 : 2,
          misconception: i === 2,
        }),
      );
      const pool = wetwareCards.slice(0, 10).map((c) => c.id);
      const withPreview = (ids: string[], on = 'wetware') =>
        categories.map((c) => (c.id === on ? { ...c, preview: ids } : c));

      it('accepts a valid hand-ordered pool (D1 first, miss in first five, no D4, ≤1 type-in)', () => {
        const r = run({ drafting: false, cards: wetwareCards, categories: withPreview(pool) });
        expect(r.errors.filter((e) => e.rule.startsWith('preview/') && e.where.startsWith('wetware'))).toEqual([]);
      });
      it('errors when a free category carries a preview pool', () => {
        const r = run({ drafting: false, categories: withPreview(pool, 'words') });
        expect(rules(r.errors)).toContain('preview/free-category');
      });
      it('errors when a locked category is missing its pool in full mode', () => {
        const r = run({ drafting: false });
        expect(rules(r.errors)).toContain('preview/missing');
      });
      it('errors when preview slot 1 is not a D1 win', () => {
        const shifted = wetwareCards.slice(1, 11).map((c) => c.id); // starts on a D2
        const r = run({ drafting: false, cards: wetwareCards, categories: withPreview(shifted) });
        expect(rules(r.errors)).toContain('preview/first-card-win');
      });
      it('errors without a misconception miss in the first five', () => {
        const noMiss = wetwareCards.map((c) => ({ ...c, misconception: false }));
        const r = run({ drafting: false, cards: noMiss, categories: withPreview(pool) });
        expect(rules(r.errors)).toContain('preview/designed-miss');
      });
      it('errors on D4 or 2+ type-in-eligible cards in a pool', () => {
        const d4 = wetwareCards.map((c, i) => (i === 5 ? { ...c, difficulty: 4 as const } : c));
        expect(rules(run({ drafting: false, cards: d4, categories: withPreview(pool) }).errors)).toContain('preview/no-d4');
        const twoTypein = wetwareCards.map((c, i) =>
          i === 5 || i === 6 ? { ...c, typein: { prompt: null, answer: 'K' } } : c,
        );
        expect(
          rules(run({ drafting: false, cards: twoTypein, categories: withPreview(pool) }).errors),
        ).toContain('preview/max-one-typein');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.22: Implement preview-pool rules**
  - Add to `src/content/validate.ts` (register `rulePreviews(input, issues);`):
    ```ts
    function rulePreviews(input: ContentInput, issues: ValidationIssue[]): void {
      const byId = new Map(input.cards.map((c) => [c.id, c]));
      for (const cat of input.categories) {
        if (cat.tier === 'free') {
          if (cat.preview) {
            issues.push(err('preview/free-category', cat.id, 'preview pools exist on locked categories only (content.md §8)'));
          }
          continue;
        }
        if (!cat.preview) {
          if (!input.drafting) {
            issues.push(err('preview/missing', cat.id,
              'locked category needs a hand-ordered 10-card preview pool (content.md §8, R17)'));
          }
          continue;
        }
        if (new Set(cat.preview).size !== cat.preview.length) {
          issues.push(err('preview/duplicates', cat.id, 'preview ids must be unique'));
        }
        const found: AuthoredQuizCard[] = [];
        cat.preview.forEach((id, i) => {
          const card = byId.get(id);
          if (!card) { issues.push(err('preview/unknown-id', `${cat.id}[${i}]`, `no card "${id}"`)); return; }
          if (card.category !== cat.id) {
            issues.push(err('preview/wrong-category', `${cat.id}[${i}]`, `"${id}" belongs to ${card.category}`));
            return;
          }
          found.push(card);
        });
        const first = found[0];
        if (found.length !== 10 || !first) continue; // upstream errors already explain the gap
        if (first.difficulty !== 1) {
          issues.push(err('preview/first-card-win', cat.id, 'preview slot 1 must be a D1 win (content.md §8)'));
        }
        if (!found.slice(0, 5).some((c) => c.misconception)) {
          issues.push(err('preview/designed-miss', cat.id,
            'one designed misconception miss inside the first five (content.md §8)'));
        }
        if (found.some((c) => c.difficulty === 4)) {
          issues.push(err('preview/no-d4', cat.id, 'no D4 in preview pools (content.md §8)'));
        }
        if (found.filter((c) => c.typein !== null).length > 1) {
          issues.push(err('preview/max-one-typein', cat.id, 'at most one type-in-eligible card per pool (content.md §8)'));
        }
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - preview pool rules"
    ```

- [ ] **Task C.23: Failing test — Opening Run slot rules**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('opening.json slot rules (content.md §7, binding qualities)', () => {
      // 14 quiz + 1 breather; slot numbering is 1-based as in content.md §7's table.
      const corpus = [
        ...Array.from({ length: 9 }, (_, i) =>
          makeCard({
            id: `words-${String(i + 1).padStart(3, '0')}`,
            difficulty: i === 0 ? 1 : 2,
            misconception: i === 2 || i === 4, // words-003, words-005 → slots 3 and 5
          }),
        ),
        makeCard({ id: 'maps-001' }),
        makeCard({ id: 'timelines-001' }),
        makeCard({ id: 'concepts-001' }),
        makeCard({ id: 'wetware-001' }),
        makeCard({ id: 'matter-001', typein: { prompt: null, answer: 'K', accept: ['K'] } }),
      ];
      const stillMirror = [{ id: 'still-001', kind: 'mirror' as const, text: 'One line.' }];
      const goodSlots = [
        { id: 'words-001' }, { id: 'words-002' }, { id: 'words-003' }, { id: 'words-004' },
        { id: 'words-005' }, { id: 'timelines-001' }, { id: 'words-006' }, { id: 'maps-001' },
        { id: 'matter-001', scriptedForm: 'typein' as const }, { id: 'still-001' },
        { id: 'concepts-001' }, { id: 'wetware-001' }, { id: 'words-007' }, { id: 'words-008' },
        { id: 'words-009' },
      ];
      const openingErrors = (slots: typeof goodSlots) =>
        rules(run({ drafting: false, cards: corpus, breathers: stillMirror, opening: slots }).errors)
          .filter((x) => x.startsWith('opening/'));

      it('accepts the well-formed run', () => {
        expect(openingErrors(goodSlots)).toEqual([]);
      });
      it('errors when slot 9 lacks scriptedForm or type-in eligibility', () => {
        const slots = goodSlots.map((s, i) => (i === 8 ? { id: 'matter-001' } : s));
        expect(openingErrors(slots)).toContain('opening/slot9-scripted');
      });
      it('errors when slot 10 is not a breather, or not a Mirror', () => {
        const slots = goodSlots.map((s, i) => (i === 9 ? { id: 'words-009' } : i === 14 ? { id: 'still-001' } : s));
        expect(openingErrors(slots)).toContain('opening/slot10-breather');
      });
      it('errors when slot 3 or 5 is not a designed misconception miss', () => {
        const slots = goodSlots.map((s, i) => (i === 2 ? { id: 'words-004' } : i === 3 ? { id: 'words-003' } : s));
        expect(openingErrors(slots)).toContain('opening/designed-miss');
      });
      it('errors when slot 1 is not a near-certain D1 win', () => {
        const slots = [...goodSlots];
        [slots[0], slots[3]] = [slots[3], slots[0]]; // a D2 leads
        expect(openingErrors(slots)).toContain('opening/slot1-win');
      });
      it('errors when a locked category is absent (all six appear, exactly one per locked)', () => {
        const slots = goodSlots.map((s) => (s.id === 'concepts-001' ? { id: 'words-009' } : s));
        const slots2 = slots.map((s, i) => (i === 14 ? { id: 'words-008' } : s)); // avoid duplicate id noise
        expect(openingErrors(slots2 as typeof goodSlots)).toContain('opening/one-per-locked');
      });
      it('errors when opening.json is missing in full mode', () => {
        const r = run({ drafting: false, cards: corpus, breathers: stillMirror, opening: null });
        expect(rules(r.errors)).toContain('opening/missing');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.24: Implement the Opening Run rules**
  - Add to `src/content/validate.ts` (register `ruleOpening(input, issues);`):
    ```ts
    function ruleOpening(input: ContentInput, issues: ValidationIssue[]): void {
      if (input.drafting) return; // assembled at corpus freeze (Task C.42)
      if (!input.opening) {
        issues.push(err('opening/missing', 'opening.json', 'opening.json must exist with exactly 15 slots (content.md §7)'));
        return;
      }
      const slots = input.opening; // length 15 already enforced by openingSchema at load
      const byId = new Map(input.cards.map((c) => [c.id, c]));
      const breatherById = new Map(input.breathers.map((b) => [b.id, b]));
      const quiz: AuthoredQuizCard[] = [];

      slots.forEach((slot, i) => {
        const n = i + 1; // 1-based, matching content.md §7's table
        if (n === 10) {
          const b = breatherById.get(slot.id);
          if (!b) issues.push(err('opening/slot10-breather', `slot ${n}`, 'slot 10 must be a breather id (content.md §7)'));
          else if (b.kind !== 'mirror') issues.push(err('opening/slot10-mirror', slot.id, 'slot 10 is a Mirror (content.md §7)'));
          return;
        }
        if (breatherById.has(slot.id)) {
          issues.push(err('opening/quiz-only', `slot ${n}`, 'only slot 10 carries a breather'));
          return;
        }
        const c = byId.get(slot.id);
        if (!c) { issues.push(err('opening/unknown-id', `slot ${n}`, `no card "${slot.id}"`)); return; }
        quiz.push(c);
        if (n === 9) {
          if (slot.scriptedForm !== 'typein' || c.typein === null) {
            issues.push(err('opening/slot9-scripted', slot.id,
              'slot 9 is the scripted cold type-in — {"scriptedForm":"typein"} on a typein-eligible card (content.md §7)'));
          }
        } else if (slot.scriptedForm) {
          issues.push(err('opening/scripted-elsewhere', `slot ${n}`, 'scriptedForm exists on slot 9 only (content.md §7)'));
        }
        if (n === 1 && (c.difficulty !== 1 || c.misconception)) {
          issues.push(err('opening/slot1-win', slot.id,
            'slot 1 is a near-certain D1 win with a top-decile payoff, not a misconception card (content.md §7)'));
        }
        if ((n === 3 || n === 5) && !c.misconception) {
          issues.push(err('opening/designed-miss', slot.id,
            `slot ${n} is a designed miss — must be misconception: true (content.md §7)`));
        }
        if (c.difficulty === 4) {
          issues.push(err('opening/no-d4', slot.id, 'no D4 in the Opening Run — zero school-smell (content.md §7)'));
        }
      });

      if (new Set(slots.map((s) => s.id)).size !== slots.length) {
        issues.push(err('opening/duplicates', 'opening.json', 'no id repeats within the run'));
      }
      if (new Set(quiz.map((c) => c.category)).size !== 6) {
        issues.push(err('opening/all-categories', 'opening.json',
          'all six categories must appear — the opening is the table of contents (content.md §7)'));
      }
      for (const cat of input.categories.filter((c) => c.tier === 'premium')) {
        const count = quiz.filter((c) => c.category === cat.id).length;
        if (count !== 1) {
          issues.push(err('opening/one-per-locked', cat.id,
            `exactly one ${cat.name} card in the run, found ${count} (content.md §7)`));
        }
      }
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS.
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - Opening Run slot rules"
    ```

- [ ] **Task C.25: Failing test — volume floors, count table, mix/ramp advisories**
  - Append to `src/content/validate.test.ts`:
    ```ts
    describe('volume floors + report (R17 / content.md §5–6)', () => {
      it('errors under a category floor in full mode, never while drafting', () => {
        const cards = [makeCard({ id: 'words-001' })];
        expect(rules(run({ drafting: false, cards }).errors)).toContain('volume/floor');
        expect(rules(run({ cards }).errors)).not.toContain('volume/floor');
      });
      it('errors when breather floors (16 rotators / 8 mirrors) are unmet in full mode', () => {
        expect(rules(run({ drafting: false }).errors)).toContain('volume/breathers');
      });
      it('prints the per-category count table', () => {
        const r = run({ cards: [makeCard({ id: 'words-001' })] });
        expect(r.report).toContain('words');
        expect(r.report).toContain('breathers');
      });
      it('warns on a D3 authored too early (the ramp rides authored order, content.md §5)', () => {
        const cards = Array.from({ length: 40 }, (_, i) =>
          makeCard({ id: `words-${String(i + 1).padStart(3, '0')}`, difficulty: i === 0 ? 3 : 2 }),
        );
        expect(rules(run({ drafting: false, cards }).warnings)).toContain('ramp/d3-early');
      });
      it('warns on a D-mix that deviates from the content.md §6 plan', () => {
        const cards = Array.from({ length: 40 }, (_, i) =>
          makeCard({ id: `words-${String(i + 1).padStart(3, '0')}`, difficulty: 2 }),
        );
        expect(rules(run({ drafting: false, cards }).warnings)).toContain('volume/d-mix');
      });
      it('warns when a category has zero misconception cards (anatomy smell)', () => {
        const cards = Array.from({ length: 40 }, (_, i) =>
          makeCard({ id: `words-${String(i + 1).padStart(3, '0')}` }),
        );
        expect(rules(run({ drafting: false, cards }).warnings)).toContain('anatomy/no-misconceptions');
      });
    });
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect FAIL (new tests).

- [ ] **Task C.26: Implement floors, report table, and advisories**
  - Add to `src/content/validate.ts`, replacing the `const report = '';` line in `validateContent` with `const report = ruleVolume(input, issues);`:
    ```ts
    // content.md §6's exact v0.5 plan — advisory (warnings), floors are the hard gate.
    const D_MIX: Record<CategoryId, [number, number, number, number]> = {
      words: [8, 16, 12, 4], maps: [8, 16, 12, 4],
      timelines: [4, 7, 5, 2], concepts: [4, 7, 5, 2], wetware: [4, 7, 5, 2], matter: [4, 7, 5, 2],
    };
    const TYPEIN_QUOTA: Record<CategoryId, [number, number]> = {
      words: [5, 7], maps: [8, 12], timelines: [0, 1], concepts: [0, 1], wetware: [0, 1], matter: [4, 6],
    };

    function ruleVolume(input: ContentInput, issues: ValidationIssue[]): string {
      const rows: string[] = ['category     cards  floor  D1/D2/D3/D4  typein  miscon  openers'];
      let total = 0;
      for (const cat of [...input.categories].sort((a, b) => a.order - b.order)) {
        const cards = input.cards.filter((c) => c.category === cat.id);
        total += cards.length;
        const d = [1, 2, 3, 4].map((n) => cards.filter((c) => c.difficulty === n).length);
        const typein = cards.filter((c) => c.typein !== null).length;
        const miscon = cards.filter((c) => c.misconception).length;
        const openers = cards.filter((c) => c.opener === true).length;
        rows.push(
          cat.id.padEnd(12) + String(cards.length).padStart(5) + String(FLOORS[cat.id]).padStart(7) +
          `  ${d.join('/')}`.padEnd(13) + String(typein).padStart(7) + String(miscon).padStart(8) +
          String(openers).padStart(9),
        );
        if (input.drafting) continue;
        if (cards.length < FLOORS[cat.id]) {
          issues.push(err('volume/floor', cat.id, `${cards.length} cards — the v0.5 floor is ${FLOORS[cat.id]} (R17)`));
        }
        if (cards.length === 0) continue; // floor error said it all; skip the advisories
        if (d.join('/') !== D_MIX[cat.id].join('/')) {
          issues.push(warn('volume/d-mix', cat.id,
            `D-mix ${d.join('/')} — content.md §6 plans ${D_MIX[cat.id].join('/')}`));
        }
        const [lo, hi] = TYPEIN_QUOTA[cat.id];
        if (typein < lo || typein > hi) {
          issues.push(warn('volume/typein-quota', cat.id, `${typein} type-in eligible — content.md §6 plans ${lo}–${hi}`));
        }
        if (miscon === 0) {
          issues.push(warn('anatomy/no-misconceptions', cat.id,
            'no misconception cards in this category — the misconception distractor is role 1 of the three-role anatomy (content.md §4)'));
        }
        // The authored-order ramp (content.md §5, binding; "roughly" concretized pro rata
        // against the 40-card v1.0 baseline — 15/40 and 30/40 of the category, capped at 15/40 slots).
        const d3Floor = Math.min(15, Math.ceil(cards.length * 0.375));
        const d4Floor = Math.min(40, Math.ceil(cards.length * 0.75));
        cards.forEach((c, i) => {
          if (c.difficulty === 3 && i < d3Floor) {
            issues.push(warn('ramp/d3-early', c.id,
              `D3 at authored slot ${i + 1} — order ${cat.id} so D3 sits past slot ${d3Floor} (content.md §5)`));
          }
          if (c.difficulty === 4 && i < d4Floor) {
            issues.push(warn('ramp/d4-early', c.id,
              `D4 at authored slot ${i + 1} — order ${cat.id} so D4 sits past slot ${d4Floor} (content.md §5)`));
          }
        });
      }
      const rot = input.breathers.filter((b) => b.kind === 'rotator').length;
      const mir = input.breathers.filter((b) => b.kind === 'mirror').length;
      if (!input.drafting && (rot < BREATHER_FLOORS.rotator || mir < BREATHER_FLOORS.mirror)) {
        issues.push(err('volume/breathers', 'breathers',
          `${rot} rotators / ${mir} mirrors — the v0.5 plan is 16/8 (content.md §6)`));
      }
      rows.push(`breathers   ${String(rot + mir).padStart(5)}  (rotators ${rot}/16 · mirrors ${mir}/8)`);
      rows.push(`quiz total  ${String(total).padStart(5)}  (v0.5 plan: 152)`);
      return rows.join('\n');
    }
    ```
  - Run: `npx vitest run src/content/validate.test.ts` — expect PASS (whole file green).
  - Commit:
    ```
    git add src/content/validate.ts src/content/validate.test.ts
    git commit -m "feat: content validator - volume floors, count table, mix/ramp advisories"
    ```

- [ ] **Task C.27: The CLI wrapper + content file stubs**
  - Create the six empty card files and the breather stub so the CLI can import them. Each card file looks exactly like this (swap the category id per file) — `src/content/cards/words.ts`, `maps.ts`, `timelines.ts`, `concepts.ts`, `wetware.ts`, `matter.ts`:
    ```ts
    // src/content/cards/words.ts — shape per content.md §10, canonical (A6: TS authoring, no cards.json).
    import { defineCards } from '../define';

    export default defineCards('words', [
      // corpus lands in Tasks C.28–C.38
    ]);
    ```
    And `src/content/breathers.ts`:
    ```ts
    // src/content/breathers.ts — "drift" on screen, breather internally (R15: house-written only).
    import { defineBreathers } from './define';

    export const breathers = defineBreathers([
      // authored in Task C.30
    ]);
    ```
  - Create `scripts/validate-content.ts`:
    ```ts
    // scripts/validate-content.ts — the build-time content gate (tech.md §9).
    //   npm run validate:content                full mode (the prebuild/check gate)
    //   npm run validate:content -- --drafting  mid-authoring mode (see validate.ts)
    import { existsSync, readFileSync } from 'node:fs';
    import { resolve } from 'node:path';
    import { openingSchema } from '../src/engine/schemas';
    import type { OpeningSlot } from '../src/engine/types';
    import { breathers } from '../src/content/breathers';
    import { categories } from '../src/content/categories';
    import { validateContent } from '../src/content/validate';
    import words from '../src/content/cards/words';
    import maps from '../src/content/cards/maps';
    import timelines from '../src/content/cards/timelines';
    import concepts from '../src/content/cards/concepts';
    import wetware from '../src/content/cards/wetware';
    import matter from '../src/content/cards/matter';

    const drafting = process.argv.includes('--drafting');
    const openingPath = resolve(import.meta.dirname, '../src/content/opening.json');

    let opening: OpeningSlot[] | null = null;
    if (existsSync(openingPath)) {
      try {
        opening = openingSchema.parse(JSON.parse(readFileSync(openingPath, 'utf8')));
      } catch (e) {
        console.error(`ERROR opening/malformed  opening.json  ${e instanceof Error ? e.message : String(e)}`);
        process.exit(1);
      }
    }

    const result = validateContent({
      cards: [...words, ...maps, ...timelines, ...concepts, ...wetware, ...matter],
      breathers, categories, opening, drafting,
    });

    console.log(result.report + '\n');
    for (const w of result.warnings) console.warn(`WARN  ${w.rule}  ${w.where}  ${w.message}`);
    for (const e of result.errors) console.error(`ERROR ${e.rule}  ${e.where}  ${e.message}`);
    console.log(`\n${result.errors.length} errors, ${result.warnings.length} warnings${drafting ? ' (drafting mode)' : ''}`);
    process.exit(result.errors.length > 0 ? 1 : 0);
    ```
  - Run: `npm run validate:content -- --drafting` — expect exit 0: the count table with all zeros, `0 errors, 0 warnings (drafting mode)`.
  - Run: `npm run validate:content` — expect exit 1 with exactly these error classes: `volume/floor` ×6, `volume/breathers`, `preview/missing` ×4, `opening/missing`, `opener/free-minimum`. This is the gate the corpus tasks will turn green.
  - Commit:
    ```
    git add scripts/validate-content.ts src/content/cards src/content/breathers.ts
    git commit -m "feat: validate-content CLI with drafting mode + content file stubs"
    ```

---

### C.3 — Seed records: exemplars, pattern cards, Audubon, breathers

- [ ] **Task C.28: Transcribe the 13 canon exemplars + add the 3 pattern cards**
  - Transcribe content.md §11's twelve exemplars **verbatim** (strings byte-for-byte; drop the `"category"` key — `defineCards` stamps it) into their category files, in id order, plus the thirteenth (the mirror-color card, described in §11's closing note) and the three pattern cards below. Authoring conventions established here and used for the whole corpus:
    - **Field order** exactly as content.md §10: `id, difficulty, prompt, options, answerIndex, ordered, payoff, payoff2?, misconception, family, opener?, typein, tags, source`.
    - **A `// roles:` comment** above `payoff` on every card documenting the three-role distractor anatomy (content.md §4): which option is the misconception (if any), the near-miss, and the category-mate(s). This is the human-review hook for the anatomy; the `misconception` boolean is the machine flag.
    - Strings containing apostrophes use double quotes; no template literals anywhere in card records (the `source`-strip transform, Task C.45, matches `'`/`"` only).
    - `source` is always a **single-line** string literal.
  - File contents after this task — `src/content/cards/words.ts` (complete):
    ```ts
    // src/content/cards/words.ts — shape per content.md §10, canonical (A6).
    // Authored order IS the deal order for unseen cards (gameplay B0 pick) — the
    // D3/D4 ramp is enforced by re-ordering this array at the cull (Task C.38).
    import { defineCards } from '../define';

    export default defineCards('words', [
      {
        id: 'words-001',
        difficulty: 1,
        prompt: "The word 'quarantine' literally means…",
        options: ['forty days', 'clean room', 'four walls', 'quiet place'],
        answerIndex: 0,
        ordered: false,
        // roles: near-miss=four walls (containment-adjacent) · mates=clean room, quiet place
        payoff: 'Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries.',
        payoff2: "Ragusa got there first in 1377 with thirty days — a trentino. Venice's forty had better branding.",
        misconception: false,
        family: null,
        opener: true,
        typein: null,
        tags: ['etymology'],
        source: "OED 'quarantine'; Venetian quarantena; 1377 Ragusa ordinance",
      },
      {
        id: 'words-002',
        difficulty: 4,
        prompt: "The most likely true origin of 'OK' is…",
        options: ["A misspelling joke: 'oll korrect'", "Choctaw 'okeh'", "'Old Kinderhook'", 'Telegraph shorthand'],
        answerIndex: 0,
        ordered: false,
        // roles: distractors are real competing theories (the honest D4 pattern, content.md §5)
        payoff: "A Boston newspaper joke from 1839 that refused to die; Van Buren's 'Old Kinderhook' campaign gave it legs.",
        misconception: false,
        family: null,
        typein: null,
        tags: ['etymology'],
        source: 'Allen Walker Read, American Speech (1963–64)',
      },
      {
        id: 'words-003',
        difficulty: 3,
        prompt: "A 'clue' originally meant…",
        options: ['a ball of thread', 'a small key', 'a whisper', 'a footprint'],
        answerIndex: 0,
        ordered: false,
        // roles: near-miss=a small key (unlocks-the-mystery adjacent) · mates=whisper, footprint
        payoff: 'A clew of yarn — the thread Ariadne gave Theseus to unspool through the Labyrinth. You still follow it.',
        misconception: false,
        family: 'theseus',
        opener: true,
        typein: {
          prompt: "Ariadne's thread through the Labyrinth — type the modern word for a piece of evidence",
          answer: 'clue',
          accept: ['clue', 'clew'],
        },
        tags: ['etymology'],
        source: "OED 'clew/clue'",
      },
      {
        id: 'words-004',
        difficulty: 1,
        prompt: "The word 'alphabet' comes from…",
        options: ['the first two Greek letters', "a Latin word for 'order'", "the Phoenician for 'to read'", "an Egyptian scribe's name"],
        answerIndex: 0,
        ordered: false,
        // roles: near-miss=Phoenician 'to read' (right lineage, wrong mechanism) · mates=Latin 'order', scribe's name
        payoff: "Alpha and beta were Phoenician first: aleph, an ox; bet, a house. Every alphabet opens 'ox, house.'",
        misconception: false,
        family: null,
        typein: null,
        tags: ['etymology'],
        source: "OED 'alphabet'; Phoenician aleph (ox), bet (house) → Greek alpha, beta",
      },
    ]);
    ```
    `src/content/cards/maps.ts` (complete): the `maps-001` (Canberra) and `maps-002` (Reno) exemplars transcribed verbatim from content.md §11, then this pattern card:
    ```ts
      {
        id: 'maps-003',
        difficulty: 2,
        prompt: 'Roughly how many islands does Sweden have?',
        options: ['2,000', '27,000', '267,000', '1,000,000'],
        answerIndex: 2,
        ordered: true, // numeric scale: renders ascending, unshuffled (content.md §2.1); log-spaced ≥2x (§4)
        // roles: numeric magnitude card — distractor roles are the wrong orders of magnitude
        payoff: "About 267,000 by Sweden's own count — under 1,000 are inhabited. Stockholm alone is built across 14 of them.",
        misconception: false,
        family: null,
        typein: null,
        tags: ['magnitude'],
        source: 'Statistics Sweden (SCB) 2013 island survey: 267,570 islands, 984 inhabited; Stockholm spans 14 islands',
      },
    ```
    `src/content/cards/timelines.ts`: `timelines-001` (Oxford) and `timelines-002` (Cleopatra) verbatim. `src/content/cards/concepts.ts`: `concepts-001` (Goodhart) and `concepts-002` (Dunning–Kruger) verbatim. `src/content/cards/wetware.ts`: `wetware-001` (brain energy, `ordered: true`) and `wetware-002` (saccades) verbatim, then this pattern card:
    ```ts
      {
        id: 'wetware-003',
        difficulty: 3,
        prompt: "Sugar's measured effect on children's behavior is…",
        options: ['none at all', 'a mild sedative effect', 'mild hyperactivity', 'strong hyperactivity'],
        answerIndex: 0,
        ordered: false,
        // roles: misconception=strong hyperactivity (the sugar-rush belief) · near-miss=mild hyperactivity · mate=sedative
        payoff: 'Blind trials: nothing. Parents told their kid had sugar rate them hyper anyway — the rush is in the observer.',
        misconception: true,
        family: null,
        typein: null,
        tags: ['myths'],
        source: 'Wolraich, Wilson & White 1995 (JAMA) meta-analysis; Hoover & Milich 1994 expectancy study',
      },
    ```
    `src/content/cards/matter.ts`: `matter-001` (potassium, with its `typein` and `family: 'potassium'`) verbatim, then the thirteenth exemplar:
    ```ts
      {
        id: 'matter-002',
        difficulty: 3,
        prompt: 'What color is a mirror, technically?',
        options: ['Faintly green', 'Silver', 'Pure white', 'No color at all'],
        answerIndex: 0,
        ordered: false,
        // roles: misconception=Silver (the famous wrong answer) · near-miss=No color at all · mate=Pure white
        payoff: 'Glass reflects green light best. Face two mirrors together and the infinite tunnel slowly fades to green.',
        misconception: true,
        family: null,
        typein: null,
        tags: ['optics'],
        source: 'Soda-lime glass reflectance peaks near 510 nm; mirror-tunnel green shift (optics literature)',
      },
    ```
  - Run: `npm run validate:content -- --drafting` — expect exit 0 with **exactly** these warnings and no errors: `budget/payoff-target` ×3 (timelines-001 at 119, concepts-002 at 127, wetware-002 at 114 — all stand per A10) and `family/singleton` ×2 (`theseus`, `potassium` — their siblings arrive in Tasks C.34/C.36). (No `options/length-parity` noise: words-002/words-003 do carry strictly-longest correct answers, but the rule arms only at ≥12 cards per category — Task C.18's `LENGTH_PARITY_MIN_CARDS`; it bites for real at the C.38 cull.)
  - Run: `npx vitest run src/content` — expect PASS (the dev parse gate accepted every record).
  - Commit:
    ```
    git add src/content/cards
    git commit -m "feat: 13 canon exemplar cards + 3 pattern cards (16 seed records)"
    ```

- [ ] **Task C.29: The Audubon card (mascot handshake, A26)**
  - This is the product's only in-app lore drop (content.md §13 C / mascot.md §1/§12): the eastern phoebe was the first bird ever banded in North America — Audubon, 1804, silver thread on the leg, to see if she'd come back to the same perch the next year; she did. Re-encounter as progression, the existence proof. **Assigned to TIMELINES, counted within its 18** (A26). Per the mute rule (voice.md §1) the card never says "that's her" — players connect it themselves.
  - Append to `src/content/cards/timelines.ts`:
    ```ts
      {
        id: 'timelines-003',
        difficulty: 2,
        prompt: 'The first bird ever banded in North America, in 1804, was a…',
        options: ['phoebe', 'passenger pigeon', 'barn swallow', 'mockingbird'],
        answerIndex: 0,
        ordered: false,
        // roles: near-miss=barn swallow (also famously returns to nest sites) · mates=passenger pigeon, mockingbird
        payoff: "Audubon tied silver thread to her leg to see if she'd come back to the same perch the next spring. She did.",
        misconception: false,
        family: null,
        typein: null,
        tags: ['firsts'],
        source: 'J.J. Audubon, Ornithological Biography (1831–39): eastern phoebe nestlings, silver thread, Mill Grove PA, 1804',
      },
    ```
  - It goes through the same lints and the same cull exposure as every card (A26) — but it is an accepted handshake: if a cull pass finds the payoff weak, **rewrite the payoff, don't kill the card**.
  - Run: `npm run validate:content -- --drafting` — expect exit 0, same warning set as Task C.28.
  - Commit:
    ```
    git add src/content/cards/timelines.ts
    git commit -m "feat: the Audubon 1804 banding card (timelines-003, A26 handshake)"
    ```

- [ ] **Task C.30: Author the 24 breathers (16 Rotators / 8 Mirrors)**
  - Replace the stub array in `src/content/breathers.ts`. The five canon lines from content.md §2.4 ship verbatim; author the other 19 house-written lines to the same register. Id convention: mirrors `still-001`–`still-008`, rotators `still-009`–`still-024`.
    ```ts
    // src/content/breathers.ts — "drift" on screen; house-written ONLY (R15):
    // never quoted, never attributed, no epigraphs, no famous names. One line,
    // ≤120 chars (A7), no exclamation marks. KILL RULES (content.md §2.4): never
    // affirmations, never productivity advice, never "remember to hydrate" — if it
    // could appear on a LinkedIn motivational post, it's cut. A breather respects
    // you or it doesn't ship.
    import { defineBreathers } from './define';

    export const breathers = defineBreathers([
      // ── Mirrors (8): quiet self-aware observations in the house voice ──
      { id: 'still-001', kind: 'mirror', text: 'This card has no question. Enjoy the silence.' },          // content.md §2.4 — Opening Run slot 10
      { id: 'still-002', kind: 'mirror', text: 'Your agent is still thinking. So are you, technically.' }, // content.md §2.4
      { id: 'still-003', kind: 'mirror', text: "The bug is in the part you're proudest of." },             // content.md §2.4
      // still-004 … still-008: author 5 more Mirrors to this register.
      // ── Rotators (16): Oblique-Strategies-style brain prompts ──
      { id: 'still-009', kind: 'rotator', text: 'Name the last thing you changed your mind about. No points for this.' }, // content.md §2.4
      { id: 'still-010', kind: 'rotator', text: "Name the assumption you haven't said out loud." },        // content.md §2.4
      // still-011 … still-024: author 14 more Rotators to this register.
    ]);
    ```
  - Authoring procedure for the 19 new lines: draft ~30, read each aloud in the tone of a tired developer between prompts, kill anything that needs enthusiasm-acting, anything with borrowed wisdom, anything that flatters. Mirrors observe the situation (the app, the wait, the user's own head) without asking anything; Rotators ask one unanswerable-in-a-good-way question and never award anything. The standing test: is this honest?
  - Run: `npm run validate:content -- --drafting` — expect exit 0 (breather floors are full-mode; the schema gate runs now).
  - Run: `npm run validate:content` and confirm the report line reads `breathers      24  (rotators 16/16 · mirrors 8/8)` and `volume/breathers` is gone from the errors.
  - Commit:
    ```
    git add src/content/breathers.ts
    git commit -m "feat: 24 drift breathers (16 rotators / 8 mirrors, R15 house-written)"
    ```

---

### C.4 — Corpus authoring (fan-out: one task per category)

**The shared procedure for Tasks C.31–C.36.** Each category task is independent and may be fanned out to a separate author/agent. Every one of them follows this contract:

1. **Quality bar:** content.md §3's payoff rubric — all 7 requirements mandatory (≤140 hard / ≤110 target one sentence; additive; specific; mechanism-or-consequence; verifiably true against `source` — disputes go IN the line; voice-clean with no "Fun fact"/"Interestingly"/exclamation marks, overt wryness on ≤1-in-5 payoffs; passes the retell test). The standing test: read answer + payoff aloud as a tired developer — if the involuntary response isn't "huh," kill it. The exemplars transcribed in Task C.28 are the bar; anything weaker doesn't ship.
2. **Five knowledge types only** (content.md §0): paired associates, comparative judgments (always as mc4 — "Which of these four existed first?"), concept–label bindings, magnitude estimates, misconception corrections. "What year did X" is structurally banned — dates only as texture in payoffs. No negated stems, no all/none-of-the-above, no "Name the…", no question-show phrasing.
3. **Three-role distractor anatomy** (content.md §4) on every card, documented in the `// roles:` comment: the misconception (when one exists — set `misconception: true`, max one), the near-miss, the category-mate. All four options parallel in kind, era, magnitude-spacing, grammar. Every distractor falsifiably wrong — if it needs an asterisk, replace it. **No joke options, ever.** No overlapping options. Numeric spreads log-spaced ≥2× with `ordered: true`.
4. **D1–D4 ladder** (content.md §5): classify by expected first-encounter accuracy (D1 85–95 / D2 55–70 / D3 40–55 / D4 30–45), not by shape. **Floor: 30%** — chance-level cards are homework wearing a costume; cut them. D4 distractors may be real competing theories, never trivia-night flexes.
5. **Ban list** (content.md §9, auto-reject as true claims; debunking one is a legitimate card): 10%-of-your-brain · goldfish-3-second-memory · Great-Wall-from-space · Eskimo-snow-words · lemming suicide · Einstein-failed-math · you-swallow-8-spiders · left/right-brained personalities · tongue taste-zone map · Napoleon-was-short · folk etymologies of any kind.
6. **One fact per card**; no fact reused across cards; no payoff that is another card's prompt. If the payoff outshines the prompt, invert the card.
7. **Mechanics:** write in batches of 10–20 within one tag neighborhood; every card gets a real `source` (single-line string: OED for etymology, national statistical agencies / USGS for geography, primary historical record for timelines, original papers for concepts/wetware, IUPAC/NIST for matter — a payoff you cannot anchor to a source does not ship); the 10-second read-aloud test on prompt+options; type-in fields only where the answer is ≤12 chars, a single canonical token, unambiguous spelling (Kyiv-class spelling disputes stay mc4) — `accept` lists for legitimate variants.
8. **Gate after every batch:** `npm run validate:content -- --drafting` must exit 0 (the running warning set is allowed to grow only with `budget/payoff-target` entries you can defend per A10 and `family/singleton` entries whose sibling is named in a `// TODO sibling:` comment) and `npx vitest run src/content` must pass.
9. **Commit per batch:**
    ```
    git add src/content/cards/<file>.ts
    git commit -m "feat: draft <CATEGORY> corpus batch <n>"
    ```
10. Draft counts include the seeds already in the file. **Kills happen in Task C.38, not here** — draft over target and keep drafts in the file until the cull. Place obvious D1/D2 material earlier in the array and D3/D4 later even while drafting; final ordering is Task C.38's.

- [ ] **Task C.31: Draft the WORDS corpus (to ~65 in file; ships 40: 8/16/12/4, ~6 type-in)**
  - Scope (content.md §1): etymology, words that flipped meaning, marks and their origins (ampersand, @), delicious precision. **No foreign-language vocab decks.** Dominant types: paired associates, misconceptions. Voice: ink-and-paper warmth; the OED is the default `source`. Folk etymology is the category's landmine — if the OED says "origin uncertain," either the dispute goes in the payoff (the words-002 OK-card pattern) or the card dies.
  - Must-author (Opening Run provisional picks, content.md §7 — slot constraints binding):
    - **salary/salt** (D2): Roman soldiers and the salt allowance — the "paid in salt" story is itself disputed; put the dispute in the payoff. Models disputed-fact honesty for the whole corpus (Opening Run slot 4).
    - **ampersand** (D2): "&" is an *et* ligature; the name is "and per se and" slurred — schoolchildren reciting the alphabet ended "…X, Y, Z, and per se and."
    - **decimate** (D2): Roman military punishment — kill one in ten of your own; the dark payoff is the point.
  - Already in file: words-001 (quarantine, D1, opener), words-002 (OK, D4), words-003 (clue, D3, opener, type-in), words-004 (alphabet, D1). Draft ~61 more across tags like `etymology`, `marks`, `flipped-meaning`. Target ~6 type-in eligibles at ship (clue is one).
  - Follow the shared procedure; batch commits as specified there.

- [ ] **Task C.32: Draft the MAPS corpus (to ~65 in file; ships 40: 8/16/12/4, ~10 type-in)**
  - Scope: geography as judgment, not recall — spatial comparisons ("farthest west" as mc4), borders, time zones, misconception capitals, places that shouldn't exist, magnitude estimates. Dominant types: comparatives, misconceptions, magnitudes. Works fully in monochrome — **no flag-color dependency** (deferred per content.md §1). `source`: USGS coordinates, national statistical agencies, CIA World Factbook-class references with the concrete numbers in the source string (the maps-002 pattern).
  - Must-author (Opening Run provisional picks):
    - **Vatican smallest country** (D1): payoff anchor — Central Park holds the whole country seven times over (~0.44 km² vs 3.41 km²).
    - **France time zones** (D3, `misconception: true`, numeric `ordered: true`): answer 12; Russia (11) is the misconception distractor. Payoff verbatim from content.md §3's calibration table: `Twelve, courtesy of leftover empire — French Polynesia alone spans three. Russia manages eleven.` (The 11-beside-12 adjacency is the card's whole point — `misconception: true` exempts it from the `numeric/spacing` lint, Task C.18, so the freeze gates stay warning-clean.)
    - **Africa vs. Greenland** (D2): ~14× — the Mercator payoff.
  - Already in file: maps-001 (Canberra, D1 misconception, the designed-miss pattern), maps-002 (Reno, D2, opener), maps-003 (Sweden islands, D2 numeric). This is the type-in heartland (~10 at ship): capitals and place names with unambiguous spelling, `accept` aliases for diacritics — never contested transliterations.
  - Follow the shared procedure.

- [ ] **Task C.33: Draft the TIMELINES corpus (to ~30 in file; ships 18: 4/7/5/2, 0–1 type-in)**
  - Scope: history via temporal collision and the margins — which-came-first (4-way mc4), who-overlapped-whom, shortest/longest/strangest/firsts. **Never date-recall**; dates live in payoffs only. Dominant types: comparatives, magnitudes. `source`: primary historical record with the actual dates listed (the timelines-001 pattern: "Oxford teaching attested c.1096; Ottoman c.1299; Aztec Triple Alliance 1428; Gutenberg c.1440").
  - Already in file: timelines-001 (Oxford, D2), timelines-002 (Cleopatra, D3, opener), timelines-003 (Audubon, D2 — protected handshake, A26). Draft ~27 more. The Cleopatra card is the genre's proven viral shape — temporal-collision cards ("X was closer in time to Y than to Z") are the spine of the category.
  - Follow the shared procedure.

- [ ] **Task C.34: Draft the CONCEPTS corpus (to ~30 in file; ships 18: 4/7/5/2, 0–1 type-in)**
  - Scope: *named* ideas from philosophy/psych/econ — Goodhart's Law, Chesterton's Fence, survivorship bias, the left-digit effect. Payoffs frequently correct the pop-culture misreading of the concept (the Dunning–Kruger pattern: the payoff is the story behind the study, not the definition restated). Dominant types: concept–label bindings, misconceptions. Only crisply-bindable concepts — mushy open-ended philosophy fails verifiability and was killed at design (content.md §1). `source`: the original paper/coinage.
  - **Must-author: a Ship of Theseus card with `family: 'theseus'`** — content.md §10 names this exact pair: it resolves the `family/singleton` warning left by words-003 (clue/clew). Families are global strings and work across categories.
  - Already in file: concepts-001 (Goodhart, D2 — Opening Run slot 11 pick), concepts-002 (Dunning–Kruger, D2). Draft ~28 more. This is dev-audience catnip — deliberately the conversion surface; keep the payoffs landing in the reader's working world ("…explains every gamed KPI dashboard you've ever seen").
  - Follow the shared procedure.

- [ ] **Task C.35: Draft the WETWARE corpus (to ~30 in file; ships 18: 4/7/5/2, 0–1 type-in)**
  - Scope: the machine you're running on — brain and body in crisp numbers and corrected myths. Maximum brand resonance; deliberately the conversion crown jewel. Dominant types: magnitudes (`ordered: true` numeric scales, the wetware-001 pattern), misconceptions (the wetware-003 pattern — debunk ban-list myths *explicitly as myths*). `source`: peer-reviewed papers (author-year-journal in the string). Self-relevant mechanism beats anatomy trivia every time (the saccade card: "you're blind for roughly 40 minutes a day").
  - Already in file: wetware-001 (brain energy 20%, D3 misconception, `ordered` — Opening Run slot 5 pick), wetware-002 (saccades, D2, opener), wetware-003 (sugar/kids, D3 misconception). Draft ~27 more.
  - Follow the shared procedure.

- [ ] **Task C.36: Draft the MATTER corpus (to ~30 in file; ships 18: 4/7/5/2, ~5 type-in)**
  - Scope: atoms to galaxies — elements and their symbols (the type-in heartland: symbols are short, canonical, unambiguous; "K" must be "K"), physics intuitions, space scale. Dominant types: paired associates, magnitudes. `source`: IUPAC, NIST, standard physics references. The photon-random-walk and Eiffel-grows-in-summer facts from content.md §3's calibration table are pre-approved payoff material — build cards backward from them.
  - **Must-author: a second `family: 'potassium'` card** — content.md §10 names "two potassium cards" as the family exemplar (e.g., potassium-40 and the banana's faint radioactivity — a magnitude card). Resolves the `family/singleton` warning left by matter-001.
  - Already in file: matter-001 (potassium, D1, opener, type-in — Opening Run slot 9, the scripted cold type-in), matter-002 (mirror color, D3 misconception). Draft ~28 more; ~5 type-in eligibles at ship (element symbols carry most of them).
  - Follow the shared procedure.

---

### C.5 — Review passes & assembly

- [ ] **Task C.37: Fact-check pass (review pass a, content.md §9)**
  - For **every** card in all six files: verify every claim in the answer *and* the payoff against the card's `source` — actually open the source, don't vibe it. A wrong payoff is a brand wound. Procedure per card: (1) confirm the correct option is defensibly, solely correct; (2) confirm every distractor is falsifiably wrong; (3) confirm every number/name/mechanism in the payoff (and `payoff2`); (4) if the best version of the fact is disputed, the dispute goes IN the line; (5) anything unverifiable: fix the claim or delete the card record on the spot — kills are silent, nobody defends a card. Append `· checked` to the `source` string of each verified card so the pass is auditable in the diff.
  - Gate: `npm run validate:content -- --drafting` exit 0; `npx vitest run src/content` green.
  - Commit:
    ```
    git add src/content/cards
    git commit -m "chore: fact-check pass over the draft corpus (every claim vs source)"
    ```

- [ ] **Task C.38: Editorial cull to the v0.5 floors + ramp ordering (review pass b)**
  - **The cull IS the quality system** (content.md §9: ~40% kill rate is the floor, not a failure). Two sub-passes, in order:
    1. **Payoff editorial:** content.md §3's rubric applied line-by-line to every payoff, separately from facts. Then the flip test, last: read answer + payoff aloud in the tone of a tired developer between prompts — no involuntary "huh," no ship. Delete losers until each file holds exactly its ship count **and** the exact D-mix: WORDS 40 (8/16/12/4) · MAPS 40 (8/16/12/4) · TIMELINES 18 (4/7/5/2) · CONCEPTS 18 (4/7/5/2) · WETWARE 18 (4/7/5/2) · MATTER 18 (4/7/5/2). Killed cards are deleted, not commented out; their ids are **not** reused (ids are stable names, not positions — renaming a shipped id is a migration, tech.md §4.1).
    2. **Ramp ordering:** reorder each file's array so the authored order carries content.md §5's curve — D1/D2 carry the early slots, D3 past the validator's per-category threshold, D4 in the final quarter. Record order in the file IS the B0 deal order; id ordinals do not move.
  - Also verify per category: Opening Run must-author cards survived (they are promoted picks — if one died, author a better replacement for its slot role now); type-in counts in quota (WORDS ~6 / MAPS ~10 / MATTER ~5 / others 0–1); the `family` pairs are intact.
  - Gate: `npm run validate:content` — `volume/floor`, `volume/breathers`, `volume/d-mix`, `volume/typein-quota`, `anatomy/no-misconceptions`, `ramp/*`, and `family/singleton` must ALL be absent from the output. Remaining expected errors at this point: `preview/missing` ×4, `opening/missing`, `opener/free-minimum` (assembled next). `npx vitest run src/content` green.
  - Commit:
    ```
    git add src/content/cards
    git commit -m "feat: editorial cull to v0.5 floors (152 cards) + authored-order ramp"
    ```

- [ ] **Task C.39: The payoff2 pass (R17)**
  - Mine the cutting-room floor (use `git log -p -- src/content/cards` to revisit killed drafts) for second-tier payoffs. Author `payoff2` **only where genuinely strong material exists — never padded to coverage**; a weak payoff2 is worse than none (voice's re-encounter sub-line covers the gap). Same limits as payoff (≤140 hard / ≤110 target, validator-enforced); it shows from the 2nd encounter onward. words-001's Ragusa line is the pattern.
  - Gate: `npm run validate:content` — no new errors, any new `budget/payoff-target` warnings defensible per A10. `npx vitest run src/content` green.
  - Commit:
    ```
    git add src/content/cards
    git commit -m "feat: payoff2 pass from the cutting-room floor (R17)"
    ```

- [ ] **Task C.40: Assemble the opener pool (R9 / A15)**
  - The exemplars already carry six `opener: true` flags (quarantine, clue, Reno, Cleopatra, saccades, potassium) — but only **three** are free-category, and A15's hard floor is **4 free-category openers**. Add `opener: true` to at least one more free-category card meeting content.md §10's selection criteria: a likely first-encounter win *or* a payoff that lands even on a miss; payoff fully self-contained; mc4 base (recognition over recall for the warm start). maps-003 (Sweden islands — the payoff lands either way) is the recommended pick; any free card meeting the criteria is acceptable. Keep the total pool within ~5–8 (the validator warns outside it).
  - Gate: `npm run validate:content` — `opener/free-minimum` gone, no `opener/pool-size` warning. Remaining expected errors: `preview/missing` ×4, `opening/missing`.
  - Commit:
    ```
    git add src/content/cards
    git commit -m "feat: warm-start opener pool (>=4 free-category openers, A15)"
    ```

- [ ] **Task C.41: Assemble the preview pools (10 per locked category, hand-ordered)**
  - For each of TIMELINES / CONCEPTS / WETWARE / MATTER, add a `preview` array to its record in `src/content/categories.ts`: **exactly 10 ids from that category, hand-ordered** under Opening Run rules (content.md §8): slot 1 a D1 win; one designed misconception miss inside the first five; every payoff screenshot-tier (re-read them — this is the storefront window and the conversion surface); no D4; at most one type-in-eligible card. The pool is a curated subset of the category's 18 (R17). Order is the deal order — paywall.md §4's tap-initiated preview plays these ids top to bottom. Example shape (ids illustrative — pick from the shipped 18 by the rules above):
    ```ts
      { id: 'wetware', name: 'WETWARE', tier: 'premium', accent: '--cat-wetware', order: 5,
        preview: ['wetware-004', 'wetware-001', 'wetware-002', 'wetware-009', 'wetware-003',
                  'wetware-011', 'wetware-006', 'wetware-014', 'wetware-008', 'wetware-016'] },
    ```
  - Gate: `npm run validate:content` — all `preview/*` errors gone. Remaining expected error: `opening/missing`. `npx vitest run src/content` green.
  - Commit:
    ```
    git add src/content/categories.ts
    git commit -m "feat: hand-ordered 10-card preview pools for the four locked categories"
    ```

- [ ] **Task C.42: Assemble `opening.json` (15 slots)**
  - Create `src/content/opening.json` — the one literal-JSON artifact (A6). Promote the corpus's best into content.md §7's slot roles; the named cards below are the provisional picks (binding constraints, swappable cards — if a better card emerged during authoring, use it, the validator holds the constraints). Replace the placeholder ids for slots 2, 4, 7, 12, 13, 14 with the actual ids your WORDS/MAPS authoring produced for the named cards:
    ```json
    [
      { "id": "words-001" },
      { "id": "maps-XXX-vatican" },
      { "id": "maps-001" },
      { "id": "words-XXX-salary" },
      { "id": "wetware-001" },
      { "id": "timelines-001" },
      { "id": "words-XXX-ampersand" },
      { "id": "maps-002" },
      { "id": "matter-001", "scriptedForm": "typein" },
      { "id": "still-001" },
      { "id": "concepts-001" },
      { "id": "maps-XXX-france-tz" },
      { "id": "words-XXX-decimate" },
      { "id": "maps-XXX-africa-greenland" },
      { "id": "words-003" }
    ]
    ```
    Slot roles being encoded (validator-enforced where machine-checkable): 1 = near-certain D1 win, top-decile payoff · 3 = the designed first miss (gimme-shaped misconception, Canberra) · 5 = second engineered miss (locked teaser, brain energy) · 9 = the scripted cold potassium type-in, the only cold type-in in the product · 10 = first breather, a Mirror ("This card has no question. Enjoy the silence.") · all six categories appear, exactly one card per locked category · no D4 anywhere. Session accuracy is engineered to 70–80% — sanity-check the expected-accuracy sum of your 14 quiz picks against their D-bands before freezing.
  - Gate: `npm run validate:content` — **exit 0, zero errors** (warnings: only the A10-defensible `budget/payoff-target` set). This is the phase's validation gate going green.
  - Commit:
    ```
    git add src/content/opening.json
    git commit -m "feat: Opening Run opening.json (15 slots, content.md §7 constraints)"
    ```

- [ ] **Task C.43: The content barrel + the live-corpus test**
  - Create `src/content/index.ts` (the exact export set tech.md §9 names):
    ```ts
    // src/content/index.ts — the content barrel: allCards, cardsByCategory,
    // categories, breathers, opening (tech.md §9). Static imports, no lazy loading.
    import type { CategoryId, OpeningSlot, QuizCard } from '../engine/types';
    import { categories } from './categories';
    import { breathers } from './breathers';
    import openingData from './opening.json';
    import words from './cards/words';
    import maps from './cards/maps';
    import timelines from './cards/timelines';
    import concepts from './cards/concepts';
    import wetware from './cards/wetware';
    import matter from './cards/matter';

    export { categories, breathers };
    export const opening = openingData as OpeningSlot[];
    export const cardsByCategory: Record<CategoryId, QuizCard[]> = {
      words, maps, timelines, concepts, wetware, matter,
    };
    export const allCards: QuizCard[] = [...categories]
      .sort((a, b) => a.order - b.order)
      .flatMap((c) => cardsByCategory[c.id]);
    ```
  - Create `src/content/content.test.ts` — the live corpus must pass the validator in the test suite, not just the build (tech.md §13):
    ```ts
    import { describe, expect, it } from 'vitest';
    import { openingSchema } from '../engine/schemas';
    import type { AuthoredQuizCard } from './define';
    import { breathers } from './breathers';
    import { categories } from './categories';
    import { validateContent } from './validate';
    import { allCards, cardsByCategory, opening } from './index';

    describe('the live v0.5 corpus', () => {
      it('has zero validator errors in full mode', () => {
        const result = validateContent({
          cards: allCards as readonly AuthoredQuizCard[], // source survives at test time; stripped only at build
          breathers,
          categories,
          opening: openingSchema.parse(opening),
          drafting: false,
        });
        expect(result.errors).toEqual([]);
      });
      it('ships the R17 volumes: 152 quiz cards, 24 breathers, 15 opening slots', () => {
        expect(allCards).toHaveLength(152);
        expect(breathers).toHaveLength(24);
        expect(opening).toHaveLength(15);
        expect(cardsByCategory.words).toHaveLength(40);
        expect(cardsByCategory.maps).toHaveLength(40);
        for (const id of ['timelines', 'concepts', 'wetware', 'matter'] as const) {
          expect(cardsByCategory[id]).toHaveLength(18);
        }
      });
      it('every category record resolves its preview ids against the corpus', () => {
        const ids = new Set(allCards.map((c) => c.id));
        for (const cat of categories.filter((c) => c.tier === 'premium')) {
          expect(cat.preview).toHaveLength(10);
          for (const id of cat.preview ?? []) expect(ids.has(id)).toBe(true);
        }
      });
    });
    ```
  - Run: `npx vitest run src/content` — expect PASS (all content tests green).
  - Commit:
    ```
    git add src/content/index.ts src/content/content.test.ts
    git commit -m "feat: content barrel + live-corpus validation test"
    ```

---

### C.6 — Stripping `source` from the client bundle

- [ ] **Task C.44: Failing test — the `source`-strip transform**
  - Create `src/content/stripSource.test.ts`:
    ```ts
    import { describe, expect, it } from 'vitest';
    import { stripSource } from './stripSource';

    describe('stripSource (content.md §13 G: source never reaches the client bundle)', () => {
      it('removes single- and double-quoted source lines, keeps everything else', () => {
        const code = [
          '  {',
          "    id: 'words-001',",
          `    source: "OED 'quarantine'; Venetian quarantena",`,
          "    payoff: 'mentions source: inside a string and survives',",
          '  },',
        ].join('\n');
        const out = stripSource(code);
        expect(out).not.toContain('OED');
        expect(out).toContain("id: 'words-001'");
        expect(out).toContain('survives');
      });
      it('handles escaped quotes inside the source string', () => {
        expect(stripSource("    source: 'it\\'s anchored',\n")).toBe('');
      });
      it('leaves non-source properties alone', () => {
        const code = "    resource: 'keep me',\n";
        expect(stripSource(code)).toBe(code);
      });
    });
    ```
  - Run: `npx vitest run src/content/stripSource.test.ts` — expect FAIL: `Cannot find module './stripSource'`.

- [ ] **Task C.45: Implement the strip transform, wire the Vite plugin, verify the bundle**
  - Create `src/content/stripSource.ts`:
    ```ts
    // src/content/stripSource.ts — build-support transform: deletes the authoring-only
    // `source:` property lines from card-module code (content.md §13 G / tech.md §9:
    // the build STRIPS source from the client bundle). Pure string → string so it is
    // unit-testable; the Vite plugin in vite.config.ts applies it to src/content/cards/*
    // during production builds only. Relies on the authoring convention (Task C.28):
    // source is always a single-line '…' or "…" literal — never a template literal.
    const SOURCE_LINE = /^\s*source:\s*(["'])(?:\\.|(?!\1).)*\1\s*,?\s*\r?\n/gm;

    export function stripSource(code: string): string {
      return code.replace(SOURCE_LINE, '');
    }
    ```
  - Run: `npx vitest run src/content/stripSource.test.ts` — expect PASS.
  - In `vite.config.ts` (Phase A's file), add the plugin (additive edit — keep Phase A's plugins as they are):
    ```ts
    import type { Plugin } from 'vite';
    import { stripSource } from './src/content/stripSource';

    function stripCardSources(): Plugin {
      return {
        name: 'phoebe:strip-card-sources',
        apply: 'build',
        enforce: 'pre',
        transform(code, id) {
          if (/src[\\/]content[\\/]cards[\\/][a-z]+\.ts$/.test(id)) {
            return { code: stripSource(code), map: null };
          }
          return null;
        },
      };
    }
    // …and add stripCardSources() to the plugins array.
    ```
  - Create `scripts/check-stripped.ts` (the bundle proof — sentinels are strings that exist ONLY in `source` fields):
    ```ts
    // scripts/check-stripped.ts — asserts no source-field text survives in dist/.
    import { readdirSync, readFileSync } from 'node:fs';
    import { resolve } from 'node:path';

    const dir = resolve(import.meta.dirname, '../dist/assets');
    const sentinels = ['OED', 'IUPAC', 'Raichle', 'Wolraich', 'Statistics Sweden', 'Ornithological'];
    let leaked = false;
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
      const code = readFileSync(resolve(dir, f), 'utf8');
      for (const s of sentinels) {
        if (code.includes(s)) { console.error(`LEAK: "${s}" found in ${f}`); leaked = true; }
      }
    }
    console.log(leaked ? 'FAIL: source fields leaked into the bundle' : 'OK - no source fields in the bundle');
    process.exit(leaked ? 1 : 0);
    ```
  - Verify: `npm run build` (prebuild runs the validator — must stay green), then `npx tsx scripts/check-stripped.ts` — expect `OK - no source fields in the bundle`, exit 0.
  - Commit:
    ```
    git add src/content/stripSource.ts src/content/stripSource.test.ts vite.config.ts scripts/check-stripped.ts
    git commit -m "feat: strip authoring-only source fields from the production bundle"
    ```

- [ ] **Task C.46: Phase gate — PROVISIONAL content freeze (ratified by Task H.13)**
  - Run the full definition-of-works (tech.md §14): `npm run check` (typecheck + lint + test + validate:content). Everything green; the validator's full mode exits 0 with only the documented A10 `budget/payoff-target` warnings.
  - Run `npm run build` once more and confirm the bundle-size line for the content chunk is sane (~15–25 KB gzipped for content per tech.md §9 — if it's wildly over, something besides card strings got into `src/content`).
  - **This freeze is provisional, not final.** gameplay.md §15 requires the auto-player validation run against the shipping constants *before content freeze*; the auto-player ships in Phase H, so the order is: freeze provisionally here → **Task H.13** runs gameplay §15's seven acceptance targets against this corpus → green ratifies the freeze. **Re-open path (documented once, here):** if H.13's tuning demands *corpus* changes (not just `DEFAULT_ECONOMY` values — e.g. a category's authored order starves novelty, or volumes miss a runway target), re-open Task C.38's cull under its same gates, re-run C.40–C.45 and this gate, then re-run H.13. Until H.13 is green, no card text or ordering may change for any *other* reason — the freeze binds editorial whims immediately; only §15 evidence can re-open it.
  - Commit:
    ```
    git add -A
    git commit -m "chore: provisional content freeze v0.5 - 152 cards + 24 breathers, validator green (ratification: H.13)"
    ```
  - Phase C deliverables now consumable by other phases: `src/content/index.ts` exports `allCards`, `cardsByCategory`, `categories`, `breathers`, `opening` (Phase B scheduler + Phase G screens); `Category.preview` lists (Phase B preview deals + paywall surfaces); `--cat-*` tokens (Phase D/E/G chrome); `CONTENT_BUDGETS` and the card schemas in `src/engine/schemas.ts` (Phase H dev-panel card zoo and any future authoring tools).
