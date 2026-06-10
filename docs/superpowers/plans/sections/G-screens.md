## Phase G: Screens

When this phase is done: the three quiet pages exist on Phase D's labeled mount points — **Categories** (ux §9's tile grid + MIX row, the Focus/preview/pricing tap model per paywall §4, the one-time first-pin caption), **Ledger** (gameplay §8's exact order with voice §5.18's strings, the ink-ramp deck shape, the refusal footer, the 24px calm bird), **Settings** (voice §5.16's row set with the inline non-modal erase double-confirm and the version-×5 dev reveal) — plus the **cold-open card** (voice §5.1) with the optional 96px bird on its 200px rule (mascot §6.2).

**Depends on:** Phase B (`summarizeLedger`, `boxFor`, `levelProgress`, `isCategoryUnlocked`, `exportSave`), Phase C (`categories`, `allCards`), Phase D (store, `navigate`, hooks, screens mount in App's view switch), **Task E.1** (copy module: `levelTitle`, pool data — E.1–E.3 are parallel-safe and may run before the rest of E), Phase F (the `Phoebe` component at 24px/96px — mascot §6.2; if G runs before F, mount placeholders and finish in G.7), **Task I.2's `deal()` action** (G.5's only Phase-I touchpoint — the execution order runs I ∥ G, so if I.2 hasn't landed, G.5 declares the store stub itself; see its Step 1).
**Canon:** ux §2, §9; gameplay §8; voice §5.1, §5.14–§5.18, §9; paywall §4/§6; mascot §6.2; R3/R8/R10/A13/A23.
**Conventions:** screens in `src/app/screens/` (tech §3: `CategoriesScreen`, `LedgerScreen`, `SettingsScreen`), tests `*.test.tsx` in the app project. Quiet pages may scroll as pages (the Stream never does). Quiet-page entrance: crossfade + 8px rise, 160ms (ux §4) — reuse D.2's `animate-menu-in`.

---

- [ ] **Task G.1: `InkRamp` — the five-step confidence band (TDD)**

  - **Step 1: Failing test** — `src/app/components/InkRamp.test.tsx`: given box counts `{ B0, B1, B2, B3, B4 }`, renders five segments whose widths are proportional to counts (assert `flex-grow` style), with the R13 rendering classes: B0 hollow (1px ink outline, no fill), B1 ink @ **15% + diagonal hatch** (assert a `ramp-hatch` class — the non-color cue, so missed never reads as merely faint), B2 35%, B3 60%, B4 100%. No hue anywhere — assert no `--cat-*` reference. Always paired with bar length, never opacity alone.
  - **Step 2: Red. Step 3: Implement** `src/app/components/InkRamp.tsx` + a small CSS block (the hatch is a `repeating-linear-gradient` in `currentColor`). Used by Categories tiles (tile-base band) and Ledger rows.
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task G.2: `CategoriesScreen` — tile grid, MIX row, the tap model (TDD)**

  - **Step 1: Failing test** — `src/app/screens/CategoriesScreen.test.tsx`:
    - **Grid:** `← CATEGORIES` header row (the `←` navigates back to the stream); 2-column grid, 8px gap, tiles min-height 120px, 1px `--line` border; six tiles in `Category.order`, then the **full-width MIX row** (`MIX — all of the above` — voice §9's glossary string).
    - **Unlocked tile:** 8px category-color chip square + name (Sans 15) + the R3 completion numerals in mono (`met 47/50` — from `summarizeLedger().perCategory`) + the five-step ink-ramp band at the tile base (G.1, fed by `deckShape[cat]`).
    - **Locked tile (R8/paywall §4):** same visual weight — chip + name + Radix `LockClosed` + mono counter **`{n} previews`** (`10 − previewsDrawn[cat]`), post-exhaustion **`0 previews · full deck`**. That is the ENTIRE treatment: assert no price, no badge, no CTA text on the tile. (The `n of 10` format belongs only to the in-card preview counter — ux §9.)
    - **Tap model (binding, paywall §4):** unlocked tile tap → `setFocus(cat)` + `navigate('session')` (Focus entry — play starts immediately); locked tile with previews left → `startPreview(cat)` (focus to the locked category → I's deal loop serves the hand-ordered pool) + navigate to session; locked tile with **pool spent** → `showPricingCard(cat)` **without entering focus** (there is nothing left to focus on — the tap deals the pricing card as a one-off; assert `focusCategory` unchanged); MIX row → `setFocus(null)` (clears any pin) + navigate.
    - **First-pin caption (one-time — voice §5.14 / ux §9):** the first time the user EVER enters focus (`!oneTime.firstPinLine`), the caption renders beneath the just-pinned tile — t-micro ink-2, `fill(ONE_TIME.firstPin, { CATEGORY: name })` → e.g. `Just MAPS, then. The other facts will wait. They're patient.` It **re-renders beneath the pinned tile on any return to this page while that first-ever pin is still active**; once that pin ends, it retires forever (the store sets `oneTime.firstPinLine` when the first pin is cleared). Assert all three states: first pin (shows), return-while-pinned (shows), after unpin (gone forever). No other tile commentary exists.
  - **Step 2: Red. Step 3: Implement** `src/app/screens/CategoriesScreen.tsx` + the three store actions (`setFocus`, `startPreview`, `showPricingCard` — thin actions; `startPreview`/`showPricingCard` hand off to Phase I's deal logic via store state I.4 defines; if I hasn't landed, they set the same store fields I.4 will consume — the fields are declared in I.2).
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: categories screen - tiles, MIX, focus/preview/pricing tap model"`

- [ ] **Task G.3: `LedgerScreen` — gameplay §8's order, voice §5.18's strings (TDD)**

  - **Step 1: Failing test** — assert the page renders **in gameplay §8's exact order**, all data from `summarizeLedger(progress, allCards, categories)` and **only** from it (R3 — the summary's shape assertion in B.18 already guarantees no accuracy/time fields can leak):
    1. `← LEDGER` header with the **24px Phoebe in calm static idle** near the title (breath + blink only — `<Phoebe size={24} calm />`, mascot §6.2; never asleep here, never reactive).
    2. **Reclaimed** — the headline: huge `t-numeral` count + label `reclaimed` + the line `Facts that got away, then didn't.`
    3. **Level row:** `level 9 · Fact-Adjacent` (the Ledger **spells `level`** — `lvl` is menu-chrome only, A23; title via `levelTitle(level)` from E.1) + the app's **only XP hairline** (2px progress tick, fill = into/needed) + the binding fraction format **`{into}/{needed} sparks`** (voice §9 — `xpInto`/`xpNeeded` from the summary; assert e.g. `728/1,360 sparks` with comma formatting). The word "sparks" appears only here and on the level-up card (R6).
    4. **Streak row:** `day 12 · best 23`.
    5. **Deck shape:** the whole-deck ink-ramp bar, then one row per category — chip square + name + completion numerals `settled 31/40 · met 40/40` (R3's honest collector fuel; denominators are the real volumes) + the per-category ramp. A **still-locked shelf's row renders `{n} previews left` instead** of numerals (voice §5.18's wireframe).
    6. **Counts row(s):** `cards met` · `answers` · `settled` · `best chain` (always "best chain", never "longest run" — the summary's internal `longestRun` field renders under the voice label).
    7. **Rematch row:** `{n} cards are waiting for a rematch` — **tap starts the stream** (`navigate('session')`; assert the click). Hidden at 0.
    8. **Shuffle row:** `shuffle  confidence-weighted. Based on science™.` — the ™ gag's only appearance in the entire app (R3; grep the repo in the gate task to prove uniqueness).
    9. **Footnotes by the streak data** (voice §5.18): `Weekends don't count against you. This is a work app; Saturday is none of our business.` and `One free missed weekday per week. Not purchasable. Not a product.`
    10. **The refusal footer, verbatim:** `Things we don't track: time spent here, your accuracy percentage, how fast you answer, how you compare to anyone. It's your brain, not a quarterly review.` plus the closing micro-line **`All numbers real. Meaning optional.`** (A13).
    - **Empty state** (fresh profile): `Zero cards answered. A perfect record, technically.` (voice §5.14) in place of the stat stack; the bird stays.
    - **No paywall surface:** assert no `2 of 6 categories` fact line exists (deferred post-v0.5 — paywall §6.4/ux §9).
  - **Step 2: Red. Step 3: Implement** `src/app/screens/LedgerScreen.tsx` — Co-star editorial: big mono numerals (`t-numeral`), thin rules, lowercase mono row labels, no charts-as-decoration. May scroll.
  - **Step 4: Green. Step 5: Commit.**

- [ ] **Task G.4: `SettingsScreen` — voice §5.16's rows + the inline erase double-confirm (TDD)**

  - **Step 1: Failing test:**
    - Rows in order (sentence-case labels, deadpan sub-labels in muted type): **`Appearance`** `Light · Dark · System` (three options wired to `setTheme`; assert the html class flips) · **`Sound`** `Off. Small noises when cards move, eventually.` (stub — no control, no audio files ship) · **`Reduce motion`** `Flips become fades.` (shadcn `Switch`, squared — wired to `setMotion('reduced' | 'system')`) · **`Full Deck`** `You have 2 of 6 categories · $4/mo` (the "2" computed from live entitlements/category data, not hardcoded) — tap opens the **pricing card** (paywall surface 3: `showPricingCard(null)` → the same card I.4 deals; assert the action) · **`Export JSON`** `Your progress, yours to keep.` — calls `exportSave(storage)` and hands the blob to a download/clipboard helper (spy-assert) · **`About`** — `phoebe.` wordmark (mono) + `phoebe v0.5. Made for the minutes between prompts.` + the version string · **`Erase everything`** danger row at the bottom. No `Categories` row exists (R4 — assert absence).
    - **Erase double-confirm — inline, NOT a modal (ux §9):** first tap expands the row in place to `Erase everything?` / `Progress, streak, history — gone. The cards will meet you as a stranger.` with two option-row-styled actions `Erase` and `Never mind`; tapping anywhere else collapses it; `Erase` wipes the four storage keys + resets the store to defaults (the word "sparks" stays out of this dialog — R6). Assert all three paths.
    - **Version ×5 dev reveal:** five taps on the version string set the dev flag (`localStorage['phoebe.devmode'] = '1'`), reveal the persistent **`Developer`** row (sub-line `You shouldn't be here unless you built this.`), and arm the dev panel (Phase H reads the same flag; the row's tap opens the panel once H lands — until then it's a labeled no-op).
  - **Step 2: Red. Step 3: Implement** `src/app/screens/SettingsScreen.tsx`. Replace D.16's placeholder arms: the App view switch now renders `CategoriesScreen` / `LedgerScreen` / `SettingsScreen` from `src/app/screens/`.
  - **Step 4: Green. Step 5: Commit** — `git commit -m "feat: settings screen - rows, inline erase confirm, version x5 dev reveal"`

- [ ] **Task G.5: The cold-open card (voice §5.1) + the 96px start surface (TDD)**

  - **Step 1: Failing test** — `src/app/screens/ColdOpen.test.tsx`:
    - Renders **only** for a fresh profile (`lifetimeAnswers === 0 && drawCounter === 0 && openingRunIndex === 0`), as a card-grammar surface in the session view, before any draw.
    - Content (voice §5.1, verbatim): the wordmark `phoebe.` at 32px (lowercase Spline Sans Mono, terminal period — the Wordmark component with a size override), the two voice lines in ink-2 — `Flashcards for while the machines think.` / `You probably won't learn much. Your brain won't rot, though.` — and a single inverted button **`Draw a card`** (56px, ink fill, sentence case — "Draw" is the app's primary verb everywhere, never "Start" or "Play").
    - The button starts the stream (calls the store's `deal()` — I.2's action; assert the call). **If I.2 hasn't landed** (I ∥ G in the execution order — the same hedge G.2 carries for its store fields): declare a no-op `deal(): void` action stub on the store with I.2's exact name and signature for the spy to target, commented `// stub — Task I.2 owns the real implementation`; I.2 replaces the body, never the name or signature, so this test survives unchanged.
    - **The 96px bird (mascot §6.2):** `<Phoebe size={96} />` perched on a centered **200px rule** above the wordmark — the one screen where she *is* the thought (at E's discretion per mascot §6.2; this plan exercises the discretion: ship it). If Phase F hasn't landed yet, render the rule + a mount placeholder and finish in G.7.
    - The same 96px-bird-on-a-200px-rule composition is exported as `StartSurface` for any future start/empty state (mascot §6.2's "start/empty state" row) — v0.5 uses it only here.
  - **Step 2: Red. Step 3: Implement** `src/app/screens/ColdOpen.tsx`. **Step 4: Green. Step 5: Commit.**

- [ ] **Task G.6: Back-button + navigation sweep (manual)**

  - **Step 1:** `npm run dev`. From the stream: ≡ → CATEGORIES → browser back exits to the stream (D.7's shim). Repeat for LEDGER and SETTINGS. Tile tap lands in the session view playing the pinned category (or its preview). MIX clears the pin. The menu's current-page row renders full ink on each page.
  - **Step 2:** 400×600 sweep: the 2-col grid, Ledger numerals, and Settings rows hold without horizontal scroll; quiet pages scroll vertically as pages.
  - **Step 3:** Dark-mode sweep of all three pages + cold open (chips keep their dark-slot hues; the ramp stays monochrome).
  - **Step 4:** Append qa-checklist lines (`- [ ] screens: categories/ledger/settings sweep light+dark at 400x600`, `- [ ] screens: back button exits each quiet page to the stream`). Commit.

- [ ] **Task G.7: Phase gate**

  - **Step 1:** If Phase F landed after G.2–G.5: replace the bird placeholders with `<Phoebe size={24} calm />` (Ledger) and `<Phoebe size={96} />` (cold open); re-run the screen tests.
  - **Step 2:** Prove the ™ gag is unique: `grep -rn "Based on science" src/` → exactly one hit (LedgerScreen). Prove "sparks" confinement: `grep -rn "sparks" src/app` → Ledger level row + level-up card copy only (R6).
  - **Step 3:** `npm run check` → green. Commit — `git commit -m "chore: phase G green - quiet pages + cold open"`

---

### Phase G exit criteria

- All three quiet pages render from live engine data on D's mount points; the Ledger consumes `summarizeLedger` and nothing else (R3 by construction).
- Locked tiles carry lock + preview-count only; the post-exhaustion tap shows the pricing card without entering focus (paywall §4).
- The first-pin caption obeys its full lifecycle (first pin → re-render while pinned → retired forever).
- `Based on science™` appears exactly once in the app; `All numbers real. Meaning optional.` closes the Ledger footer (A13).
- The erase flow is inline (no `Dialog` in the loop or anywhere here — ux §15's "no modals, by decree" applies); version ×5 arms the dev flag Phase H consumes.
