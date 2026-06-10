# Adjudication memo — design reconciliation rulings (2026-06-10)

Issued by the design director after the three-critic coherence review (brand-zen, retention, buildability). These rulings are **binding** and override any conflicting statement in any design doc, including DESIGN-FINAL markers and do-not-relitigate lists. Precedence after this memo: gameplay.md + content.md (mechanics/content) > paywall.md (paywall flows) > mascot.md (mascot) > voice.md (copy/case law) > ux.md (rendering) > tech.md (implementation technique only — it loses every mechanics conflict).

## R1 — tech.md is regenerated against the canon
tech.md's schema/engine/scheduler/XP/streak/session sections are rewritten as a literal transcription of gameplay.md §13 (state schema + constants: five-box consecutiveCorrect model, draws-only scheduling, B1 gap roll, lottery weights, Recover/Reclaim split, settle bonus, B4 half-pay, grace policy, 30-min localStorage-persisted sitting) and content.md §10 (canonical card schema: mc4 base + `typein` field promotion, `ordered`, `misconception`, `family`, difficulty 1–4, opening.json, preview pools). EWMA confidence, wall-clock recencyFactor, the 4-band model, the linear level curve, sessionStorage sittings, separate TypeInCard format, `Settings.enabledCategories`, `--conf-*` hue tokens, and the BreatherCard `attribution` field are all **deleted**. Entitlements default to **free**; the dev toggle is the only "subscriber" in v0.5. Everything else in tech.md (stack, Tailwind v4, repo layout, injection boundaries, validator pipeline, test strategy, perf budgets, fonts/icons) survives unchanged.

## R2 — Character budgets (one table, owned by ux rendering math)
prompt ≤90 chars · option ≤36 (2-line tolerance) · payoff ≤140 hard / ≤110 target · type-in answer ≤12 · verdict stamp ≤18 · verdict sub-line ≤40 · other sub-lines ≤60 · onboarding captions ≤70. ux.md re-runs and records the 400×600 fit proof with these numbers; content.md §9 lints, tech validator, and voice.md §8 adopt them verbatim. voice.md's payoff ≤90 is deleted; content.md §3's rubric is the binding payoff rubric and voice.md §6 becomes a pointer to it (keeping only register guidance).

## R3 — Stats page ("Ledger")
gameplay.md §8 governs the Ledger. **No accuracy %, no days-with-phoebe, no calendars, no time-spent** — strike from voice §5.13 and the ux stats wireframe. Page name is **Ledger** everywhere. Hierarchy: Reclaimed is the headline stat, above level/streak. Footer: gameplay's refusal list; "Based on science™" appears exactly once, on the shuffle row. Per-category completion numerals ARE shown ("settled 31 / 50", "met 47 / 50") on category tiles and Ledger rows — honest collector fuel, adopted from the retention review.

## R4 — First-run
content.md's 15-card Opening Run is the canonical first session. ux.md's caption choreography and staged mascot entrance layer onto its first 3–4 slots. voice.md's category-picker beat, "all categories off" empty state, and Settings "Categories" row are **deleted** (per-category toggles do not exist in v0.5). Opening Run locked-category card backs carry one mono metadata fact in the existing fact slot: "WETWARE · locked shelf · 10 previews waiting" (does not decrement pools, per content.md). After slot 15, one post-run interstitial card teaches the ritual: pin this tab / keyboard hint / "works best living next to your agent" (voice writes it; ux gives it card grammar).

## R5 — The inhale wins
The empty beat between cards exists: exit completes, the stage is empty, then the draw. `DRAW_GAP_MS = 600` default, tunable in dev panel, **never overlapped**. ux.md's 60ms exit/draw overlap is deleted. ux keeps its spring vocabulary for the draw itself. The stream must never feel like a feed; the empty frame is the product's anti-doomscroll signature.

## R6 — Naming & case law
voice.md's names govern user-facing labels; gameplay.md's numbers govern values. XP renders as bare mono numbers in the stream ("+12"); the word "sparks" appears only in the Ledger and level-up card. The paid tier's offer name is **Full Deck** (paywall.md canon); "plus" survives only as an internal plan-enum. Wordmark is **"phoebe."** — lowercase Spline Sans Mono with terminal period, everywhere including cold open and menu header. Case-law amendment: UPPERCASE mono is licensed for chrome (verdict stamps, category chips, menu rows, labels); sentence case for everything sentence-shaped.

## R7 — Verdict system
Fixed mono stamps win the stamp slot: RIGHT. / NOT QUITE. / RECLAIMED. (≤18 chars). voice.md's rotating pools (70/30 plain/witty, no-repeat rules intact) move to the sub-line under the stamp, trimmed to ≤40 chars. First-ever-miss teaching override stays.

## R8 — Locked-tile tap
paywall.md governs: tapping a locked category deals a preview card immediately — no sheet, no interstitial. voice §5.12's sheet is deleted; its pitch lines relocate to the exhaustion paywall card faces. Locked tiles show lock glyph + preview counter only.

## R9 — Welcome-back
ux.md's "first 3 deals are high-confidence re-encounters" is **deleted** (hidden difficulty manipulation — violates the honesty ledger). gameplay's warm start is the mechanism (first draw = gap-eligible B1 rematch or curated opener; add `opener` flag to content schema §10). The welcome-back card, if dealt, is a non-quiz card before the first draw using voice §5.8 strings; the absence count renders as quiet system copy, never an accusation.

## R10 — Streak
Weekend-aware, disclosed: Saturday/Sunday absences never break the streak ("this is a work app; Saturday is none of our business" — Ledger footnote, on-voice). Plus one automatic grace per rolling 7 days for weekdays. Never purchasable, no funeral, chain-break silent. Placement: never persistent in stream chrome; the once-daily "day n" stamp on the first card back of the day survives (amend gameplay §9's ban to "never persistent chrome"); the rematch line ("3 cards are waiting for a rematch") lives in the menu footnote: `day 12 · lvl 7 · 3 rematches waiting`. The "entry surface" is defined as the menu.

## R11 — Combo ("chain")
Visibility threshold ×3 (invisible below). Milestones 5/10/20/50/100 (voice's copy + mascot's sally at 20/50/100 stand; gameplay's config extends). Break fade: one constant, `CHAIN_FADE_MS = 600`. Placement: the **perch rail** (R12). Chain break produces zero copy, ever.

## R12 — Footer = mascot.md's perch rail
1px full-width hairline; Phoebe stands at the left end (40px; 32px popup), chain counter at the right end. Bird, rule, number — the entire persistent session chrome. ux's 56px footer spec is replaced; the keyboard hint may share the rail's right side during the first 10 cards only. Mascot timing budget is mascot.md §11's: reactions start +150ms after reveal, complete ≤1200ms; idle blink 3–8s. ux's ≤600ms cap and 8–14s blink numbers are deleted. comboShowAt=3 fixed in economy config.

## R13 — Confidence rendering
Monochrome ink ramp, five steps: unseen = hollow / missed = 15% + hatched (non-color cue) / shaky = 35% / solid = 60% / settled = 100%. Confidence is never a hue; category colors remain the only hues; red does not exist. gameplay §8's "semantic colors" wording updated; tech's --conf-* tokens deleted. Reclaim color pulse survives but fires **post-reveal** as part of the cascade, in category color — the only moment color moves; flip physics identical for all outcomes (no "thunk").

## R14 — Type-in give-up
content.md's rule + voice's affordance: a small "Reveal (counts as a miss)" text button under the input; empty-submit performs the same action (flips, counts as miss). ux's border-tick-only behavior is deleted. No card may trap the user.

## R15 — Breathers ("drift")
content.md's bare anatomy: one line on an empty card, "drift" micro-label as the only chrome, tap anywhere to continue, **no flip, no button, no back face**. The first-ever drift carries voice's one teaching line; after that, silence. Cadence 10–14, blind to performance, deferred while chain ≥4. Quoted/attributed breathers are banned (house-written only).

## R16 — Scheduler consumes content's signals
Add to gameplay §13 config and the draw algorithm: `MISCONCEPTION_B1_PRIORITY` (missed misconception-cards sort first among the within-box top-K) and `FAMILY_FLOOR = 5` (hard sibling-separation constraint beside SAME_CARD_FLOOR). Open-loop tuning: misses occurring after card 8 of a sitting roll their B1 gap at **15–25** (instead of 6–12) so a designed fraction of misses lands cross-sitting; new acceptance target: "% of return sittings that open with a Reclaim available" alongside same-sitting recovery.

## R17 — Content volume (staged)
v0.5 ships ~150 cards: 40 WORDS / 40 MAPS / 18 × 4 locked (~72), same quality bar, lints, and schema; drafted at ~250 for the cull. Preview pools (10/locked category) are hand-ordered subsets. Opening Run unchanged. gameplay §15 novelty targets relax pro rata (≥9 days engaged). Backfill to 240 post-v0.5 is a **launch-blocking commitment for v1.0**, not a nice-to-have — content cadence IS the retention engine at maturity. Optional `payoff2` field added to schema (second-tier payoff shown from 2nd encounter, authored where the cutting-room floor provides); the reveal carries re-encounter context as the sub-line where payoff2 is absent ("third meeting — it's yours now"; voice writes 3–4 variants).

## R18 — Honest retention additions (all v0.5)
1. **Copy-card** affordance on the card back: copies a clean text snippet (prompt + answer + payoff + "phoebe."), no scores/streaks/links. The retell impulse gets a button.
2. **Free-pool saturation card**: one-time in-stream card when every free card has been met once — states the fact, explains the re-encounter game, notes the four locked shelves exist (information, not promotion). voice §5.10's line is its copy.
3. **Day-14 export reminder card**: one-time, "your progress lives in this browser — here's a copy." Surfaces the existing JSON export.
4. **Web manifest** for installability (no service worker in v0.5).
5. **Local-first event log**: sittings, return gaps, cards/sitting, reclaim-availability at sitting start, preview-pool starts — dev-panel readable, included in export. No network. Powers honest tuning later.
6. **Procedural level titles past 20** (every 5 levels, mono-voice rule) so infinite progression doesn't visibly thin.
Post-v0.5 priorities recorded: the extension trigger stub is the #1 retention feature; lightweight sync is a pre-1.0 commitment; opt-in reminders considered later.

## R19 — Dev panel (canon list)
tech §10's section list + gameplay's auto-player/simulation runner + read-only per-card state JSON view. Cut: editable per-card state table, draw-trace UI (becomes structured console logs behind a toggle), fixtures-as-features (become simulate presets). Mascot state triggers stay (mascot.md §12).

## R20 — Misc sweep
- Routing: no router (store enum) + `history.pushState` shim for back-button; strike "browser back also works" claims beyond the shim.
- gameplay's "Just flags, then" first-pin line: rewritten (no flag deck exists in v0.5).
- All category placeholders (Geography/Word Origins/Philosophy/Myth) → WORDS/MAPS/TIMELINES/CONCEPTS/WETWARE/MATTER everywhere.
- Leave-nudge card (card 30, "your agent is probably done") gets card-grammar spec in ux §11.
- Reclaim XP tick renders the full stacked amount; wireframe numbers updated to B's table.
- Level-up card, welcome-back, saturation, export-reminder, ritual interstitial, paywall card: all use the one card grammar (ux §11 lists every special beat exhaustively).
- A one-page glossary/display table is appended to voice.md as the single source for term ↔ on-screen rendering ↔ value source.

---

# Addendum A — rulings on reconciliation concerns (2026-06-10, same day)

Issued after the seven owner-editors' pass. Ratifications make editors' judgment calls canon; rulings decide items the editors flagged as open.

- **A1 — RECOVERED. is the fourth fixed stamp.** The stamp set is RIGHT. / NOT QUITE. / RECLAIMED. / RECOVERED. (R7's list was not exhaustive; gameplay §6.2 outranks). Same-sitting recovers stamp RECOVERED. with the full stacked tick (+15). voice supplies its sub-line pool.
- **A2 — CHAIN_FADE_MS = 600 everywhere**, including gameplay §3/§13.
- **A3 — Weekend streak formulation ratified verbatim**: grace applies to weekday misses only; missed weekdays counted Mon–Fri strictly between lastActiveDay and today; Sat/Sun absences never break the streak.
- **A4 — Constant names ratified**: `GAPS_DRAWS.B1_LATE = [15,25]`, `LATE_MISS_AFTER_CARD = 8`, `CHAIN_MILESTONES = [5,10,20,50,100]`. The name MASCOT_COMBO_BEATS is dead. Mascot tier mapping: perk reactions at ×5/×10, the sally at ×20/×50/×100.
- **A5 — `Progress.focusCategory` ratified** into gameplay §13's schema.
- **A6 — Authoring medium ratified**: content is authored as TS files whose record shape is the canonical schema byte-for-byte; opening.json ships literally. content §9/§10 drop any cards.json naming.
- **A7 — Tech-owned defaults ratified**: breather text ≤120 chars; event-log ring buffer ≈2000 entries.
- **A8 — Reclaim-availability acceptance target ratified** at provisional ≥30% of return sittings (engaged profile), pending the first auto-player run.
- **A9 — Procedural titles**: deterministic lowercase-mono template ratified as placeholder ("maintained x{k}" at L20+5k); voice owns and may finalize the strings.
- **A10 — Payoff budget reading confirmed**: 110 is a target, 140 the hard limit; exemplars between them stand.
- **A11 — Verdict rendering ratified**: plain tier renders as the bare stamp; witty tier renders as the sub-line (≤40); 70/30 weighting applies at the draw level; the first-ever-miss teaching override is licensed as the single >40-char exception (one-time string).
- **A12 — Streak break is fully silent everywhere**: voice's reset pool stays deleted; gameplay's optional dry line ("Streak: 0. Best: 23…") is deleted if still present.
- **A13 — Ledger closing micro-line stays**: "All numbers real. Meaning optional." beneath the refusal list.
- **A14 — D4 gate counts answers including re-encounters** (not distinct cards); content §5 says so explicitly.
- **A15 — Opener pool**: hard minimum of 4 free-category openers at corpus assembly.
- **A16 — Saturation card**: strict free-pool trigger ratified (previews don't count). The body renders the actual locked-shelf count from data — never a hardcoded "four".
- **A17 — Collision defer rule ratified**: after a paywall card, a saturation card (and vice versa) waits until at least one ordinary card has been dealt. Recorded in gameplay's deal logic.
- **A18 — Paywall card exemplar category = CONCEPTS** ratified.
- **A19 — Pitch line 2 replaced** (was factually shaky): "Two shelves are free forever. This one pays the rent." Voice may polish without changing the fact.
- **A20 — First-run chain caption**: ux's "3-for-3 at card 3" branch is deleted (unreachable past content's designed miss at slot 3); the chain-appearance caption fires the first time the chain reaches ×3, whichever card that is.
- **A21 — Mascot wake exception ratified**: hard cap 1200ms; wake 1300ms.
- **A22 — Geometry**: card content top-biases within the body; max card height preserves a 40px clearance band above the perch rail so the bird never overlaps a card. ux owns and records the adjusted fit math.
- **A23 — 'lvl' is the canonical mono abbreviation** in menu-footnote chrome; voice's glossary records both renderings ("Level {n}" sentence-opening; "lvl {n}" mono chrome).
- **A24 — Sanctioned wall-clock uses enumerated** in gameplay: streak day, sitting window, firstPlayedAt (day-14 export reminder). Nothing else touches the clock.
- **A25 — Pro-rata extrapolations ratified**: casual novelty ≥25 days; fallback validation at 1,900 draws; ~5–7 day full-deck rotation note at 150 cards.
- **A26 — The Audubon card is assigned to TIMELINES**, counts within its volume floor; content §13 records the handshake from mascot.
- **A27 — The green dies.** ux yields per R13's logic: the `--correct` token is deleted; verdict squares render in ink; category colors are the only hues in the app; the reclaim's post-reveal category-color pulse is the only moving color. The stamp text is the non-color cue.
