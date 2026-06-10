## Phase I: Integration

When this phase is done: the loop is wired end-to-end — the stream container deals through the engine (`touchSitting` on activity, `drawNext` consumption, `submitAnswer`, `Progress.live` for mid-card reload), tech §8's `events.ts` pub/sub fans every `EngineEvent` to its subscribers (mascot, chain counter, level-up trigger, event log), **every shell-dealt special beat on ux §11's exhaustive list exists** (a beat not on that list does not exist), the A17 collision-defer rule guards the deal logic, and paywall.md §4's binding flows run: the exhaustion paywall card, `Keep playing free` → MIX, the dev-note face, and previews counting fully toward streak/XP/combo/shuffle.

**Depends on:** Phase B (the whole engine surface incl. `DrawResult.meta`, `leaveNudgeDue`, `buildDrawPool`, `exportSave`, eventlog), Phase C (content barrel), Phase D (store, boot, hooks), **Tasks E.1–E.3** (the copy module — pools, rotation, `numberAsWord`; they are component-local and parallel-safe, run them first if E hasn't started). Phases F and E consume this phase's container (execution order: A → (B ∥ C) → D → (I ∥ F ∥ G) → E → H).
**Canon:** tech §8; ux §11 (the exhaustive special-beats list); paywall §4; gameplay §2.2/§2.4/§6.4/§7; voice §5.2, §5.9, §5.12–§5.14, §5.17; R4/R5/R9/R18/A16/A17/A24.
**Conventions:** app-layer files under `src/app/`, tests `*.test.tsx` in the app project. The store stays **zero game logic** (tech §8) — every action is a thin engine call; the special-card *triggers* live in a pure, tested module (`specialCards.ts`), and the store only sequences.

---

- [ ] **Task I.1: `src/app/events.ts` — the typed pub/sub (TDD)**

  - **Step 1: Failing test** — `src/app/events.test.tsx`: `subscribe(fn)` receives every event from `publish(events)` in order; multiple subscribers all fire; `unsubscribe` stops delivery; publishing with zero subscribers is a no-op (no throw).
  - **Step 2: Red. Step 3: Implement** (tech §8: "a 20-line typed pub/sub"):

    ```ts
    // src/app/events.ts — fans submitAnswer's outcome.events to the UI (tech §8).
    // Subscribers: the mascot (its entire behavioral input), the chain counter,
    // the level-up card trigger, the event log. Decouples mascot work from gameplay work.
    import type { EngineEvent } from '@engine';

    type Listener = (e: EngineEvent) => void;
    const listeners = new Set<Listener>();

    export function subscribeEngineEvents(fn: Listener): () => void {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }

    export function publishEngineEvents(events: readonly EngineEvent[]): void {
      for (const e of events) for (const fn of listeners) fn(e);
    }
    ```

  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task I.2: Store gameplay actions — deal / answer / advance (TDD)**

  - **Step 1: Failing test** — `src/app/store.gameplay.test.tsx` (memory adapter + `createRng(42)` runtime, content fixtures):
    - **`deal()`**: calls `touchSitting(p, now, rng, eco)` first (activity touch), builds the pool via `buildDrawPool(allCards, categories, progress, entitlements)`, runs `drawNext`, and writes `{ progress, currentCard, renderForm }`. Asserts `drawCounter` bumped and `live.phase === 'front'`.
    - **`answerCard(answer)`**: maps a display-index choice back to the **authored** index via `live.optionOrder` (B.2's [G] note 4), calls `submitAnswer`, writes `{ progress, lastOutcome }`, publishes `outcome.events` through I.1, and `touchSitting` keeps the sitting alive. Asserts XP moved and the events arrived at a test subscriber.
    - **Level-up capture (ordering is load-bearing — B.13 case 11):** when `outcome.events` contains `level-up`, `answerCard` computes the stat-line deltas **from the pre-answer progress before adopting the returned one** — `submitAnswer` overwrites `levelBaseline` with the new totals in the same call, so reading it after the write always yields zeros:

      ```ts
      const prev = get().progress;                  // pre-answer — still holds the n−1 snapshot
      const { progress, outcome } = submitAnswer(prev, card, form, answer, now, rng, eco);
      const lvl = outcome.events.find((e) => e.type === 'level-up');
      if (lvl) {
        const base = prev.levelBaseline ?? { level: 1, answers: 0, reclaims: 0 }; // first crossing: since the start
        set({ pendingLevelUp: {                     // consumed by I.3's face builder, cleared on its deal
          level: lvl.level, sinceLevel: base.level,
          answers: progress.lifetimeAnswers - base.answers,
          reclaims: progress.lifetimeReclaims - base.reclaims,
          longest: progress.longestCombo,
        } });
      }
      ```

      The store field is `pendingLevelUp: { level, sinceLevel, answers, reclaims, longest } | null`. Test: with a fixture whose `levelBaseline` is `{ level: 8, answers: 200, reclaims: 38 }` and totals that cross level 9 at 213 answers / 41 reclaims, assert `pendingLevelUp` = `{ level: 9, sinceLevel: 8, answers: 13, reclaims: 3, longest }` — **never `0 cards, 0 reclaims`** (the regression this ordering exists to prevent).
    - **`advance()`**: clears `lastOutcome`/`currentCard` (the exit), then the container schedules the next `deal` after the inhale (I.5 owns the timer — `advance` itself must NOT deal).
    - **Mid-card reload (tech §4.3/§7):** with `live = { currentCardId, optionOrder, phase: 'front' }` hydrated from storage, a `restoreLiveCard()` action re-materializes `currentCard`/`renderForm` from the content barrel **without drawing** — the same front, identical option order, is waiting on reopen. With `phase: 'revealed'`, it restores the back (re-deriving the outcome is not required: store `lastOutcome` is rebuilt minimally — verdict-less reload may simply re-show the front of the *next* deal if `lastOutcome` is unrecoverable; assert at minimum the front-phase path, the canon one: "mid-card abandon persists; the same front is waiting on reopen" — ux §11).
    - **Event-log wiring (R18.5):** a new sitting (sittingId changed in `touchSitting`) appends a `sitting-start` log event carrying `returnGapMin` and `reclaimsAvailable` (= `summarizeLedger(...).rematchesWaiting` at sitting start); `startPreview` appends `preview-start` with the remaining count. Asserts via `loadEventLog`.
  - **Step 2: Red. Step 3: Implement** — extend `src/app/store.ts` with the actions (still zero game logic: every decision happens inside engine calls; the store sequences and stores). Declare here the fields G.2 referenced: `setFocus(cat | null)` (writes `progress.focusCategory`; clearing the **first-ever** pin sets `oneTime.firstPinLine`), `startPreview(cat)`, `showPricingCard(cat | null)` (sets `pendingSpecial = { kind: 'paywall', category }` — consumed by I.4).
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: store gameplay actions - deal/answer/advance + live restore + eventlog"`

- [ ] **Task I.3: `specialCards.ts` — every ux §11 trigger, pure and tested (TDD)**

  ux §11's list is **exhaustive** — a special beat not on it does not exist. The shell-dealt set this module decides (the cold open is Task G.5's surface; drift is dealt by the **engine** (B.16's breather interleave) and rendered by **Task E.7b's `DriftCard`** — neither passes through this resolver; the paywall card is I.4's):

  | Beat | Trigger (pure predicate) | Gate |
  |---|---|---|
  | Ritual interstitial | the draw after Opening Run slot 15 resolves (post-run pickup included) | `oneTime.ritualInterstitial` (R4) |
  | Welcome-back | ≥7 local days between `lastActiveDay` and today, **before the warm-start first draw** of the sitting | **repeatable — NOT oneTime-gated** (R9/tech §8) |
  | Free-pool saturation | every free-category card has `timesSeen ≥ 1` — the **strict free-pool trigger**; preview plays can't satisfy it (locked-category cards aren't in the free pool) | `oneTime.saturationCard` (A16) |
  | Day-14 export reminder | `now − firstPlayedAt ≥ 14 days` (A24's sanctioned clock use) | `oneTime.exportReminder` (R18.3) |
  | Leave-nudge | `leaveNudgeDue(p, eco)` — quiz card 30 of a sitting | `nudgeShownThisSitting` (once per sitting; no card-60 nag) |
  | Fallback notice | the **next** `drawNext` returned `meta.usedFallback` — dealt immediately before that fallback card renders | `oneTime.fallbackNotice` (ux §11) |
  | Level-up interstitial | a `level-up` event on the last flip — dealt into the stream right after that card's advance | per-event |

  - **Step 1: Failing test** — `src/app/specialCards.test.tsx`, one describe per row above, plus:
    - **A17 collision defer (symmetric):** after a paywall card is dealt, a due saturation card **waits until at least one ordinary card has been dealt** — and vice versa. The queue function takes `lastSpecialKind`/`ordinaryDealtSince` and asserts both deferral directions and the release after one ordinary card.
    - **One special max between any two ordinary cards** (the defer rule's spirit: the stream never deals two meta-cards in a row, except the level-up interstitial which rides its own flip and the welcome-back which precedes the first draw).
    - **Welcome-back copy:** 7–29 days → a `'welcomeback.short'` pool line with `{n}` filled (`9 days. The deck kept your seat.`); 30+ → `'welcomeback.long'`; quiet system copy, never an accusation.
    - **Saturation copy (A16):** body = voice §5.12 verbatim, with the locked-shelf count rendered **from data** and as a **word under ten** — `Four locked shelves also exist. Information, not a pitch.` via `numberAsWord(lockedCount)`; assert it tracks a changed category fixture (never a hardcoded "four").
    - **Export-reminder face:** voice §5.13 — headline + `Browsers forget. Here's a copy, yours to keep.` + the **single** option-row action `Export JSON` (calls `exportSave`); tap anywhere else continues.
    - **Leave-nudge face:** voice §5.14 — `Card 30. Your agent is probably done.` / `Go look — we're not going anywhere. That's the whole point of us.` Tap anywhere dismisses; dealing it sets `nudgeShownThisSitting`.
    - **Ritual interstitial face:** voice §5.2 — `That's the opening hand.` / `Pin this tab. phoebe works best living next to your agent.` / `Answer with 1–4. Space flips. Esc for the menu.` No action button; tap anywhere (R4).
    - **Fallback-notice face:** `ONE_TIME.fallbackNotice` (voice §5.14's 54-char line — a card, not a sub-line, because it exceeds the ≤40 budget).
    - **Level-up face (gameplay §5.2 / ux §11):** a **single face** — `Level {n}.` in `t-numeral` (sentence case + terminal period), the title (`levelTitle(n)` — incl. `maintained x{k}` past 20), one `'levelup.sub'` pool line, and the stat snapshot **`Since level {n−1}: {answers} cards, {reclaims} reclaims, best chain ×{longest}.`** — always "best chain", never "longest run". The face builder takes **I.2's `pendingLevelUp` capture**, not the live `Progress.levelBaseline`: by the time this card renders, `levelBaseline` already holds the just-written level-n snapshot (B.13 case 11), so reading it live would render `Since level {n−1}: 0 cards, 0 reclaims` forever. Test: build the face from `{ level: 9, sinceLevel: 8, answers: 13, reclaims: 3, longest: 11 }` → `Since level 8: 13 cards, 3 reclaims, best chain ×11.` (non-zero deltas pinned). No flip, no back face; 0 XP, combo-neutral.
  - **Step 2: Red. Step 3: Implement** `src/app/specialCards.ts`: a `SystemCard` discriminated union (`kind`, `lines`, optional `action`), the pure `dueSpecial(progress, allCards, categories, nowMs, lastSpecialKind, ordinaryDealtSince): SystemCard | null` resolver encoding the table + A17, and the face builders using E.1's copy data. All system cards: **zero XP, combo-transparent, no memory state, system-card sub-grammar** (no chip, no verdict, advance = tap anywhere / `Space`/`Enter`/`→`, at most one option-row action — ux §11).
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: special-card triggers - ux 11 exhaustive list + A17 defer"`

- [ ] **Task I.4: Paywall flows — the binding paywall §4 mechanics (TDD)**

  - **Step 1: Failing test** — `src/app/paywall.test.tsx`:
    - **Preview deal:** under a locked-category focus, `deal()` serves `preview[previewsDrawn]` in hand order (engine path, B.16); the in-card counter (E.6's CornerSlot) shows `7 of 10` decrementing; the dealt preview is a **real card, full loop** — answering it pays XP, extends streak, ticks combo, and writes shuffle memory (assert all four — "preview cards count fully", gameplay §12/paywall §4).
    - **The paywall card fires after the 10th preview's flip:** when `previewsDrawn[cat]` hits 10, the next draw in that category is the paywall card (exact card anatomy; **the only special beat that flips** — ux §11). Front = paywall §4 canon, three lines, category name substituted: `That was the last free card in {NAME}.` / `All ten. You read every one. We respect that.` / `(flip for the part where we ask for money)`. Shown once unprompted, then user-initiated only (the post-exhaustion tile tap — G.2).
    - **Back face:** one rotating honesty line from `'paywall.honesty'` (cyclePool — includes A19's `Two shelves are free forever. This one pays the rent.`), then the **FULL DECK** pricing block verbatim (paywall §2: `Every category. Every card we ever write. Custom decks, when they exist.` / `No ads. No data harvesting. No hearts, no gems, no buying your streak back. The four dollars is the whole business model.` / `You still won't learn much. But your brain won't rot, and ours gets to keep writing.`), then the two option-row actions: `Unlock — $4/mo · $24/yr · $72 once` and `Keep playing free` with its sub-line `your two categories aren't going anywhere.`
    - **`Keep playing free` (binding):** clears focus to MIX (`focusCategory = null`) **and deals the next card from the free stream after the standard draw gap** (assert: focus cleared, a deal scheduled through the I.5 inhale path — the action must not stall the stream on the empty pool).
    - **v0.5 `Unlock`:** flips once more to the dev-note face — `v0.5 — we don't take money yet. There's a switch in dev settings that pretends you paid. Use it guilt-free.` Continuing from that face **performs `Keep playing free`** (same path; no paywall face is ever a dead end).
    - **Pricing-card-as-one-off:** `showPricingCard(cat)` (G.2's post-exhaustion tap, Settings' Full Deck row) deals the same card **without entering focus**; identical actions.
  - **Step 2: Red. Step 3: Implement** — `src/app/components/PaywallCard.tsx` (built on FlipCard's anatomy once E lands; until then a structural stand-in with the same props/actions — E.12 swaps the renderer) + the store glue. The paywall card joins I.3's `lastSpecialKind` tracking for A17.
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: paywall card + keep-playing-free flow (paywall 4 binding)"`

- [ ] **Task I.5: The stream container — deal loop + the structural inhale (TDD + manual)**

  - **Step 1: Failing test** — `src/app/components/CardStage.test.tsx` (fake timers):
    - Mounts in App's session view (replacing D.16's empty `<main>` comment). On mount with no live card: runs the special-card check (welcome-back precedes the warm-start first draw — R9), then `deal()`.
    - **The inhale is structural (R5):** `advance()` → exit completes (`AnimatePresence mode="wait"` `onExitComplete`) → the stage is genuinely empty → `economy.DRAW_GAP_MS` (600) elapses → only then the next deal. Assert with fake timers: at +599ms no card; at +600ms the next card. **Never overlapped, never skippable** — there is no code path that deals during the gap.
    - Special-card interleave: a due `SystemCard` from I.3 renders instead of a quiz draw, through the same exit→inhale→enter rhythm; the fallback notice precedes its fallback draw; the level-up card rides immediately after its flip's advance.
    - `touchSitting` fires on every user interaction (deal/answer/advance) so the 30-minute window tracks real activity.
    - Renders `Progress.live` on reload (I.2's `restoreLiveCard`) without consuming a draw.
  - **Step 2: Red. Step 3: Implement** `src/app/components/CardStage.tsx`: `AnimatePresence mode="wait"` around one card slot keyed by a deal counter (`popLayout` banned — R5); the slot's renderer switches on the dealt card — quiz → `FlipCard`, breather → **`DriftCard` (Task E.7b)**, `SystemCard` → I.3's faces, paywall → I.4's (structural stand-ins for any not yet landed; Task E.12 swaps in the real ones); E.9's variants once E lands (a fade stand-in until then); the `DRAW_GAP_MS` timer scheduled in `onExitComplete`; subscriber wiring on mount: `subscribeEngineEvents` → mascot bridge (F.15 handles its own store beats; the **reveal** call is E.13's), chain counter, level-up queue, event-log appender.
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: stream container - deal loop with the never-overlapped inhale"`

- [ ] **Task I.6: Loop QA — the wired stream end-to-end (manual)**

  - **Step 1:** Fresh profile (`Erase everything` or a clean browser profile), `?seed=42`: cold open → `Draw a card` → the Opening Run plays content.md §7's 15 slots in order (slot 9 cold type-in, slot 10 drift — rendered by E.7b's `DriftCard` with the one-time teach line `No answer needed. Tap anywhere to carry on.`, never again after; locked-shelf back facts on the locked slots) → the ritual interstitial → the post-run pickup serves a designed-miss rematch (the first Recover lands by rule). **Staged mascot entrance (R4/mascot §6.2):** the perch rail is birdless through slots 1–2 and slot 3's front; Phoebe fades onto the rail (400ms) right after slot 3's flip, unannounced (F.15's gate).
  - **Step 2:** Special beats: play to quiz card 30 → the leave-nudge appears once; stage a reclaim via the engine (or wait for Phase H's Force draw) and watch the stacked `+25` tick with the category pulse.
  - **Step 3:** Paywall: Categories → a locked tile → 10 previews (counter `10 of 10` → `1 of 10`) → the paywall card flips → `Keep playing free` lands in MIX with a normal next card after one inhale. Tile now reads `0 previews · full deck`; tapping it shows the pricing card without pinning.
  - **Step 4:** Reload mid-card: the same front (same option order) is waiting. Close the tab 31+ minutes (or use the dev clock once H lands): new sitting, combo reset, nothing else lost.
  - **Step 5:** Append qa-checklist lines (`- [ ] loop: opening run 15 slots + ritual + post-run pickup`, `- [ ] loop: paywall card + keep playing free -> MIX`, `- [ ] loop: mid-card reload restores the same front`). Commit.

- [ ] **Task I.7: Phase gate**

  - **Step 1:** `npm run check` → green. `npx vitest run --project app` → all I suites green alongside D/F/G's.
  - **Step 2:** Boundary audit: `npm run lint` — the engine/content boundary is untouched; the store still contains zero `if (correct)`-style game decisions (tech §8's reviewer rule — grep `store.ts` for outcome inspection beyond presentation).
  - **Step 3:** Commit — `git commit -m "chore: phase I green - loop wired end-to-end"`

---

### Phase I exit criteria

- The complete ux §11 list renders in the stream — cold open (G.5), ritual interstitial, welcome-back, drift (E.7b's `DriftCard`), level-up, saturation, export-reminder, leave-nudge, fallback-notice, paywall — and **nothing else** (the list is exhaustive by canon).
- A17 holds: paywall and saturation cards never land back-to-back; one ordinary card always separates them.
- The inhale is structural: no code path deals into the 600ms gap.
- Previews pay full XP/streak/combo/shuffle credit; `Keep playing free` always lands on a playable MIX stream.
- The welcome-back card is repeatable (not oneTime-gated) and always precedes the warm-start draw.
