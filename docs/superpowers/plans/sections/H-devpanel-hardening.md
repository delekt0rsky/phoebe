## Phase H: Devpanel & hardening

When this phase is done: the dev panel — **a v0.5 requirement** (gameplay §14) — exists as a lazy `React.lazy` chunk behind the `phoebe.devmode` flag, carrying tech §10's full section table (R19's canon list: tech's sections + gameplay's auto-player + the read-only per-card JSON view; the editable state table and draw-trace UI stay cut); the complete entry-point set works (`Ctrl+.`, Settings version ×5, the menu `DEV` row, `?dev=1` as a flag-setter only); **gameplay §15's validation plan has been executed against the shipping constants and corpus** (Task H.13 — the gate that ratifies Phase C's provisional freeze); and the tech §12 hardening pass holds every hard budget.

**Last phase** — depends on all of A–G + I.
**Canon:** tech §10, §12; gameplay §14, §15; ux §13; paywall §9 (dev controls row); mascot §7.4/§12; voice §5.16 (dev labels: functional, no jokes); R19; A8/A25.
**Conventions:** panel code in `src/app/dev/` (tech §3: `dev/DevPanel.tsx`), tests `*.test.tsx` in the app project. The panel manipulates state **only through store actions and engine functions** — the same code paths as gameplay (tech §10); it never pokes localStorage directly except export/import/corrupt. All Mono, all gray, deliberately undesigned (ux §13).

---

- [ ] **Task H.1: Gating, entry points, the lazy chunk (TDD)**

  - **Step 1: Failing test** — `src/app/dev/devGate.test.tsx`:
    - `isDevMode()`: true when `import.meta.env.DEV`; in prod builds, true iff `localStorage['phoebe.devmode'] === '1'` (use `STORAGE_KEYS.devMode` — **this task switches `src/main.tsx`'s `'phoebe.devmode'` literal to the constant**, the swap Phase A's handoff promised).
    - **DevPanel gating (tech §13's named component test):** render App without the flag → no panel DOM, and (build-level) the chunk is never fetched; with the flag → `Ctrl+.` toggles the panel open/closed.
    - The menu overlay shows the `DEV` row only when the flag is set (extends D.20's `ROWS` — the row opens the panel, it is not a view); the Settings `Developer` row (G.4) opens the panel.
    - `?dev=1`/`?dev=0` (A.16's passthrough, preserved by D.17) is a **flag-setter only** — never an entry point; no rail chrome exists, ever (R12 — assert the PerchRail has no dev affordance).
  - **Step 2: Red. Step 3: Implement** — `src/app/dev/devGate.ts` + `const DevPanel = React.lazy(() => import('./DevPanel'))` mounted in App behind the flag (regular users never download or parse it — verify in H.14's bundle audit: the dev chunk is a separate file).
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task H.2: The panel shell — Sheet, sections, store plumbing**

  - **Step 1:** `src/app/dev/DevPanel.tsx`: shadcn `Sheet`, right-anchored 360px at `md:`, bottom sheet below; mono type throughout; one collapsible section per row of tech §10's table, in its order: **Seed & clock · Force draw · Card state · Draw trace · Progress · Simulate · Economy · Entitlements · Mascot · Events · Card zoo · Frame · Save**. Section bodies land in H.3–H.12; ship them as labeled stubs now.
  - **Step 2:** A `useDevActions()` hook bundling the store/engine handles every section shares (runtime, store, content barrel). Typecheck, commit.

- [ ] **Task H.3: Seed & clock**

  - Controls (tech §10 row 1, complete): **show + copy** the session seed (from `Progress.live.seed`); **set seed + restart sitting** (re-create the runtime Rng, `touchSitting` with a forced new sitting); **`now` offset** in hours/days — a dev-only offset the runtime's `now()` adds (streak/grace/weekend cases without waiting for midnight; the offset lives in the dev store, never persisted into gameplay state); **advance `drawCounter` by N without drawing** (expire gaps on demand — a dev store action writing `progress.drawCounter + N` through the normal save path).
  - Test the two pure bits (offsetted `now()`, advance-by-N writes through `Progress`); manual-check the rest. Commit.

- [ ] **Task H.4: Force draw**

  - Controls (tech §10 row 2): next card **by id**, **by category**, **by box**, **by format**; **next-breather**; **next-reclaim-opportunity** — stage a chosen card in B1, off-gap, `lastMissSittingId` in the past (a dev action that writes the `CardMemory` via the store: `cc: 0`, `timesSeen ≥ 1`, `timesMissed ≥ 1`, `assignedGap` small, `lastSeenDraw` old, `lastMissSittingId: sittingId − 1`), so the next warm start or B1 pick serves a real Reclaim.
  - Implementation: a `forceNext` field in the dev store the deal loop consults before `drawNext` (dev-only branch in `CardStage`, compiled out of prod by the gate). Test `stageReclaimOpportunity` (pure). Commit.

- [ ] **Task H.5: Card state (read-only) + Draw trace (console toggle)**

  - **Card state (R19):** a read-only per-card JSON view — box, cc, lastSeenDraw, assignedGap, overdue ratio, timesMissed, reclaimCount — plus **live box counts** and the **global draw counter**. A card-id search box; `<pre>` dump; **no editing affordances** (the editable table is cut; staging goes through Force draw and Simulate, through real engine paths).
  - **Draw trace (R19 — no UI):** a toggle that injects a console-printing `trace` callback into `DrawContext` (B.14's hook): per draw it logs eligible boxes, renormalized weights, the roll, within-box candidates (incl. misconception priority), constraint resamples (category, family floor), and force-rule/warm-start/post-run-pickup fires. The shuffle must be auditable, or "is this honest?" is asserted instead of verified.
  - Test: with the toggle on, a deal emits ≥1 structured `console.log` (spy); the Card state view renders a staged card's JSON. Commit.

- [ ] **Task H.6: Progress controls**

  - Controls (tech §10's Progress row, complete): **grant XP** (N via the normal xp path — a dev action adding a bare xp event); **jump to level** (sets xp to `xpForLevel(L)`); **fire the level-up card on demand** (queue I.3's interstitial — test the 20 authored titles AND the procedural ones: jumping to L25/L50 shows `maintained x1`/`x6`); **set streak** — including the one-click **"played Friday"** weekend case (sets `lastActiveDay` to the most recent Friday so a Monday answer proves the R10 bridge); **set combo / fire chain milestones (×5/×10/×20/×50/×100) / trigger the 600ms break fade**; **reset progress** (with confirm); **reset onboarding** (re-arms `openingRunIndex: 0` + clears the first-10-cards hints' basis and the onboarding `oneTime` flags — ux §8/§13); **force sitting end/start**; **set quiz-card count** (stage the card-30 nudge); **warm-start toggle** (dev store flag the deal loop honors, for §15.6's measurement of ordinary sittings).
  - Test the pure setters (`playedFridayKey()`, jump-to-level math). Manual-check the rest via the panel. Commit.

- [ ] **Task H.7: Simulate — the auto-player (gameplay §14.10, R19 presets)**

  - **Step 1: Failing engine-side test** — the runner must be pure and fast, so it lives in `src/engine/simulate.ts` (engine project; exported through the barrel; only the lazy dev chunk imports it, so it tree-shakes out of the main bundle — verify in H.14):

    ```ts
    export interface SimProfile { accuracyByBox: Record<Box, number> }   // default ≈ {B0 .62, B1 .75, B2 .80, B3 .88, B4 .93}
    export interface SimReport {
      answers: number; days: number;
      boxDistributionOverTime: Array<Record<Box, number>>; // sampled per simulated day
      xpPerDay: number[]; levelByDay: number[];
      reclaimsPerDay: number[]; recoversSameSitting: number; missesEligibleSameSitting: number;
      fallbackFires: number; forceFires: number;
      returnSittings: number; returnSittingsWithReclaimAvailable: number;
      firstLevel2AtAnswer: number | null; newCardsExhaustedAtDay: number | null;
    }
    export function runAutoPlayer(args: {
      pool: readonly QuizCard[]; breathers: readonly BreatherCard[];
      opening: DrawContext['opening']; economy: Economy; seed: number;
      profile: SimProfile; days: number; cardsPerDay: number; sittingsPerDay: number;
    }): SimReport;
    ```

    It drives the **real** `touchSitting`/`drawNext`/`submitAnswer` paths (synthetic clock stepping local days; answers rolled against `accuracyByBox[boxFor(m)]`). Test: deterministic on a seed; a 3-day smoke run produces internally consistent counts (answers = Σ per-day, levels monotonic).
  - **Step 2: Panel section:** run N answers / a days×cards/day grid against an editable accuracy-by-box profile; dump the report (box distribution over time, XP/day, reclaim rate, levels-by-day) as a `<pre>` table + a copy button. **The four R19 presets** (fixtures became presets): **fresh user** · **day-7 user** · **mature deck (B0 exhausted)** · **all-settled pinned category** — each a parameter bundle, not installable state.
  - **Step 3: Green + commit.**

- [ ] **Task H.8: Economy — live constants editor**

  - Live editors for **every `Economy` field** incl. `DRAW_GAP_MS`, plus a dev-only **motion-speed multiplier** beside the timing fields (scales motion durations for slow-mo/fast QA — a dev override, not a `Settings` value; ux §13). Overrides persist to **`phoebe.dev.tuning`** (`STORAGE_KEYS.devTuning`) and **deep-merge over `DEFAULT_ECONOMY` at boot** (extend D.5's `createEngineRuntime`: read + merge when the dev flag is set); **reset to defaults** clears the key.
  - Test the pure deep-merge (`mergeEconomy(DEFAULT_ECONOMY, overrides)` — nested objects like `XP`/`GAPS_DRAWS` merge per-key). Commit.

- [ ] **Task H.9: Entitlements (paywall §9's dev controls)**

  - Plan toggle **free ⇄ plus** — *the only "subscriber" in v0.5* (R1; flipping to plus unlocks the four shelves live, MIX widens, locked tiles unlock); **reset preview pools** (clears `previewsDrawn`); **set pool size** (dev-only override of the per-category preview count, for exhaustion testing without 10 plays).
  - Test: toggle writes through `saveEntitlements`; pool reset restores `10 previews` tiles. Commit.

- [ ] **Task H.10: Mascot section (mascot §7.4 — stays per R19)**

  - Controls, functional labels, no jokes (voice §5.16): **`Fire mascot reaction`** — a select of every `MascotState` (`idle | thinking | correct | wrong | recovered | reclaim | settled | chain5 | chain10 | sally | levelup | streak | draw | drift | asleep | wake | look`) + trigger button driving `mascot.set()` directly; **`Set idle growth stage`** (0–4); **`Toggle sleep pose`**; **`Preview reduced motion`** (forces the reduced-motion class on the bird only). The Settings `Developer` row only opens the panel — it hosts no mascot controls itself (mascot §7.4).
  - Manual storyboard check rides F.16; this task just wires the four controls. Commit.

- [ ] **Task H.11: Events + Save**

  - **Events:** read the local event log (R18.5) newest-first (`loadEventLog` reversed), `<pre>`-rendered; **clear** button.
  - **Save:** **export to clipboard as JSON** (`exportSave` — **includes the event log**); **import from paste** (`importSave`, then reload state through the normal `load*` path); **"corrupt my save"** (writes garbage to `phoebe.progress`, then reload → proves tech §4.5's recovery: backup key written, app boots on defaults); **state nuke** (full reset: remove the four keys + `defaultProgress` hydrate, with confirm).
  - Test: corrupt-my-save round-trip against the memory adapter (corrupt → load → defaults + `.corrupt-` backup present). Commit.

- [ ] **Task H.12: Card zoo + Frame**

  - **Card zoo (tech §10, A1):** renders one of each render form in each phase for visual QA — mc4 front · type-in front · revealed-**RIGHT.** · revealed-**NOT QUITE.** · revealed-**RECOVERED.** · revealed-**RECLAIMED.** (all four fixed stamps) · drift · **every shell-dealt special card incl. welcome-back** (ritual interstitial, saturation, export-reminder, leave-nudge, fallback-notice, level-up, paywall front/back/dev-note, cold open) — with an in-panel **light ⇄ dark theme toggle** (serves the Frame too).
  - **Frame:** the **popup frame** toggle — wraps the entire app in a 400×600 frame (the extension-size acceptance test, testable from day one; D.18's manual responsive check, automated).
  - Test: the zoo renders all four stamps (query the four stamp strings); every `SystemCard` kind from I.3's union (iterate the union — a new special card without a zoo entry fails the test); and the drift entry mounts **E.7b's real `DriftCard`** (not a stand-in — drift is a `BreatherCard`, outside the `SystemCard` union, so the iteration can't catch it: assert the `drift` micro-label explicitly), in both variants — first-ever (teach line visible) and ordinary (silent). Commit.

- [ ] **Task H.13: VALIDATION GATE — gameplay §15 against the shipping constants (ratifies the content freeze)**

  gameplay §15 requires the auto-player run **before content freeze**; Phase C's freeze (C.46) was declared **provisional** pending this task. Run H.7's runner with the canonical profile `{B0: .62, B1: .75, B2: .80, B3: .88, B4: .93}` on the shipped 152-card corpus and `DEFAULT_ECONOMY`, seed-pinned. Encode the run as a committed script so it is repeatable:

  - **Step 1:** Create `scripts/validate-economy.ts` (run via `tsx`, like the content validator — it imports `runAutoPlayer` + the content barrel) executing and asserting **all seven §15 targets**:
    1. **L2 within ~10 answered cards** (`firstLevel2AtAnswer ≤ 12` — the "~" earns ±2).
    2. Engaged profile (35 cards/day, 3 sittings): **L10 ≈ day 15–20, L20 ≈ day 75–95**; **new cards last ≥ 9 days** at ~150 cards (R17 pro rata).
    3. Casual profile (12 cards/day): **new cards ≥ 25 days** (A25); **L5 ≤ day 14**.
    4. Maturity (continue past B0 exhaustion): **1–3 reclaims/day** engaged; **XP/day ≥ 150**.
    5. **Fallback fires 0 times over 1,900 draws** on the full deck (A25); on a **30-card all-settled pin**, the fallback degrades gracefully — stable round-robin, no starvation (max gap between any card's appearances bounded).
    6. **Same-sitting Recover ≥ 40%** for 12-card sittings with a miss at card ≤ 4 (warm-start toggle off where needed; §2.4's deterministic Opening-Run beat excluded — simulate ordinary sittings only).
    7. **≥ 30% of return sittings open with a Reclaim available** (engaged profile — A8's ratified provisional threshold; measured at sitting start via `returnSittingsWithReclaimAvailable / returnSittings`).
    Script exits 0 with a printed report table, non-zero naming each failed target.
  - **Step 2:** Run it: `npx tsx scripts/validate-economy.ts`. **If any target fails, the constants are declared wrong** (gameplay §15): tune via H.8's live editor to find passing values → write the winning values back into `DEFAULT_ECONOMY` (`src/engine/economy.ts` — B.3's audit test updates with them, with a comment citing this run) → re-run B's engine suite (the golden sitting snapshot will shift — regenerate deliberately, reviewing the diff) → re-run this script. **If tuning demands corpus changes** (not constants — e.g. a category's authored order starves novelty), re-open Phase C at C.38's cull under its same gates, re-run C.40–C.46, then re-run this task. That is C.46's documented re-open path.
  - **Step 3:** All seven green → the content freeze is **ratified**. Add `"validate:economy": "tsx scripts/validate-economy.ts"` to package.json (not wired into `check` — it's minutes-long; it gates releases, not commits). Commit the script + report — `git commit -m "feat: gameplay 15 validation gate - seven targets green, freeze ratified"`

- [ ] **Task H.14: The hardening pass (tech §12) + final gate**

  - **Step 1: Bundle budgets** — `npm run build`; from the dist table: **total JS gzipped ≤ 200 KB hard cap** (~170 expected) with the DevPanel chunk separate and NOT counted into the initial load (verify it is its own file and `index.html`'s graph never references it without the flag); `simulate.ts` absent from the main chunk; **fonts ≤ 100 KB** total woff2.
  - **Step 2: Lighthouse** — `npm run preview`, run Lighthouse (Chrome DevTools) on the served build: **≥ 95 Performance / Accessibility / Best Practices**; **CLS = 0** (fixed card-stage dimensions; font swap repaints without moving layout — tech §11); LCP < 1.0s broadband.
  - **Step 3: 60fps under 6× CPU throttle** — DevTools Performance with 6× throttle while playing five cards incl. a reclaim and a chain milestone: no layout/paint entries from the flip/draw/mascot — **transform/opacity only** (the compositor rule; code-review any offender, ESLint can't catch it).
  - **Step 4: Icon budget** — `grep -rhoE "from '@radix-ui/react-icons'" -B1 src | grep -oE '[A-Z][A-Za-z]+Icon' | sort -u | wc -l` → **≤ 15 distinct icons** (tech §11).
  - **Step 5: Manual hardening sweep** (qa-checklist): corrupt-my-save recovery in a real browser; popup Frame at 400×600 across all screens + the zoo; reduced-motion full sweep; keyboard-only full loop incl. dev panel `Ctrl+.`; both themes via the zoo toggle.
  - **Step 6: The final gate** — `npm run check` green; `npx vitest run --project engine --coverage` ≥ 95% lines; `npx tsx scripts/validate-economy.ts` green. Update CLAUDE.md's commands section with `validate:economy`. Commit — `git commit -m "chore: v0.5 hardening pass - budgets, lighthouse, 6x throttle, icon audit"`

---

### Phase H exit criteria

- The panel carries all 13 of tech §10's sections, gated, lazy, undesigned; every control routes through store actions/engine functions (export/import/corrupt are the only direct storage touches).
- `Ctrl+.`, version ×5, and the DEV menu row all open it; `?dev` only sets the flag; the rail carries no dev chrome.
- All seven gameplay §15 targets pass against the shipped corpus + constants (H.13's report committed); the C.46 freeze is ratified or the re-open path was exercised.
- Every tech §12 budget holds: ≤200 KB JS gz (dev chunk excluded from initial load), ≤100 KB fonts, Lighthouse ≥95, CLS 0, 60fps at 6× throttle, ≤15 icons.
