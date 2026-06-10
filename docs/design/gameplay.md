# Phoebe — Gameplay Economy (Workstream B)

*Status: DESIGN-FINAL for v0.5. This is the canonical synthesis of the three Workstream B proposals; it supersedes all of them. Every constant lives in one tunable config (§13) — numbers below are shipping defaults, validated per the plan in §15.*

*Reconciled per **adjudications-2026-06-10.md** (binding director memo). This doc remains canon for mechanics; the amendments are recorded inline and summarized in §16.*

---

## 0. Governing principle

Every loop iteration is one breath: a beat of empty screen, a card arrives, the question sits with no clock on it, the flip exhales the answer. The economy exists to make that breath worth repeating — never to summon anyone back. Phoebe's structural luxury is that the **trigger is external** (the AI agent's idle time), so we need zero FOMO machinery. Our three retention engines are honest ones:

1. **A reliably good moment of return** (the warm start, §6.4).
2. **The open loop of unreclaimed cards** — Zeigarnik effect with no deadline, no decay (§6.3).
3. **Zero guilt residue** — people come back to places that didn't punish them for leaving.

Variable reward exists only in *stimulus* (which card comes next, when a loop closes), never in *magnitude*. **XP is fully deterministic — no lucky drops, ever.** That is the ethical line the whole economy is built on, and every mechanic below must survive the question: *is this honest?*

---

## 1. Confidence model — five boxes, one counter

A card's box is a **pure function of one stored counter**, `consecutiveCorrect` (cc), so the system is trivially auditable. No hidden ease factors, no scheduling debt, no memory-science claims beyond "things you miss come back sooner." This is deliberately *not* an SRS.

| Box | Name | Definition | Ink (monochrome ramp — R13) |
|---|---|---|---|
| B0 | Unseen | never answered | hollow |
| B1 | Missed | seen, `cc = 0` | 15% ink + hatched (the non-color cue) |
| B2 | Shaky | `cc = 1` | 35% ink |
| B3 | Solid | `cc = 2` | 60% ink |
| B4 | Settled | `cc ≥ 3` | 100% ink |

Confidence is **never a hue** (adjudicated, R13). The five steps above are one monochrome ink ramp; the hatch on Missed is the non-color cue. Category colors remain the only hues in the app; red does not exist.

**Transitions.** Correct: `cc++`. Wrong: `cc = 0` — full drop to B1 from anywhere, **including B4**. A miss is a miss; softening it would be dishonest, and B4→B1 is what keeps reclaims flowing forever — the post-roguelike loop never closes. Consequences of the derivation:

- First-try correct lands in B2 (Shaky), skipping Missed — you knew it; no theater.
- A reclaimed card lands in B2, same as a first-try correct. Its history lives in `timesMissed` / `reclaimCount`, not in a special box.
- Re-missing a B1 card keeps it in B1, re-rolls its gap (§2.1), and triggers zero shame copy.

The word is **Settled**, not Mastered. "Mastery" overclaims; we are brain maintenance, and the brand does not lie in its nouns.

---

## 2. Resurfacing — gaps and the draw algorithm

All scheduling is measured in **draws** (cards shown, global `drawCounter`), never wall-clock time. Phoebe has no opinion about your calendar, only about your stream. Nothing decays while you're gone. Exactly **three sanctioned wall-clock uses** exist in the whole app (A24): the **streak day** (§9), the **sitting window** (§7.6), and **`firstPlayedAt`** (powering the one-time day-14 export reminder, R18.3). Nothing else touches the clock.

### 2.1 Eligibility gaps (draws since last seen)

| Box | Gap | Rationale |
|---|---|---|
| B0 | none | new cards are always eligible |
| B1 | **rolled uniformly *at miss time*, stored per card (`assignedGap`): 6–12 for misses at quiz cards 1–8 of a sitting; 15–25 for misses after card 8 (R16)** | an early miss at card 4 returns at cards 10–16: same sitting if the sitting runs long, next sitting otherwise — the Recover teaching beat. A late miss rolls the long window so a designed fraction of misses lands cross-sitting and the next return can open with a Reclaim available. Both outcomes are good — the second is the open loop that brings you back. Variable timing here, fixed everywhere else; the roll is stored so the dev inspector can show it. |
| B2 | **25** | |
| B3 | **70** | |
| B4 | **200** | settled cards *do* return — re-encounter is the leveling system. Rare enough to feel like meeting an old acquaintance; present enough that settled never means gone. |

### 2.2 Draw algorithm (runs once per draw)

1. **Filter** the pool by pin (§2.5) and entitlement: on the free plan, **MIX draws free categories only** — locked categories never contribute cards to the mixed stream (previews are user-initiated via the category tile, never pushed — paywall.md §4, content.md §8). A locked category's remaining preview cards become the draw pool only under a **tile-initiated locked-category focus** (preview play, R8 — §2.5, §12).
2. **Force rule (safety net):** if any B1 card has waited > 2× its `assignedGap`, draw the oldest such card now. Misses must not silently rot. Fires at most once per 5 draws so a returning user with a B1 backlog never gets an all-misses comeback sitting — the lottery's B1 weight clears backlogs at a humane pace.
3. **Warm start (first draw of a sitting only):** see §6.4. Overrides the lottery. **Post-run pickup (first post-run draw only):** the draw immediately after the Opening Run prefers a gap-eligible B1 card from the run's designed misses, warm-start-style — the guaranteed first-Recover teaching beat (§2.4). Also overrides the lottery; a no-op if no such card exists.
4. **Lottery:** a box is *eligible* if it contains ≥ 1 off-gap card. Sample a box by weight, renormalized over eligible boxes only:

   | Box | Weight |
   |---|---|
   | B0 Unseen | **35** |
   | B1 Missed | **25** |
   | B2 Shaky | **20** |
   | B3 Solid | **12** |
   | B4 Settled | **8** |

   Renormalization does the era-shaping for free: day one is naturally new-heavy (only B0/B1 exist); a mature deck is naturally review-heavy. The weights *are* the new/review ratio — no separate knob, no special endgame table.
5. **Within-box pick:** B1–B4 pick uniformly among the **3 most-overdue** eligible cards (overdue = draws since seen ÷ gap) — except that within B1, missed **misconception cards sort first** among the top-K candidates (`MISCONCEPTION_B1_PRIORITY`, R16): correcting a belief is worth more than teaching a fact, and the re-encounter is where the correction sticks (content.md §10's signal, consumed here). B0 cards come in **authored order**: pick a category uniformly among categories holding unseen cards (respecting the category constraint below), then take that category's next authored card. Onboarding and early sequences are curated by Workstream A, never shuffled. **Difficulty gating: declined.** content §5's recommended D3/D4 gates ("D3 after 15 answered in-category, D4 after 40") are **not adopted** — no difficulty logic exists in the draw algorithm or the §13 config, and no `DIFFICULTY_GATES` constant ships. The ramp rides **authored order** instead: A orders each category so D3 material sits past roughly the first 15 authored slots and D4 past roughly the first 40 — the same curve with zero mechanism, nothing hidden for the honesty ledger to carry (the shuffle manipulates difficulty never, per R9's precedent), and one fewer branch for the dev trace to explain. (Ruling recorded here for content §5/§13 to mirror.)
6. **Constraints** (precedence: hard floor > forced picks > soft constraints; soft constraints resample once, then allow — never fight the math twice):
   - **Hard:** same card never within 5 draws (`SAME_CARD_FLOOR` — safety net; gaps already guarantee more); cards sharing a `family` key never within 5 draws of each other (`FAMILY_FLOOR = 5`, R16 — sibling separation per content.md §10; keys are global strings, so families work across categories).
   - **Special-card collision defer (A17):** after a paywall card is dealt, a saturation card waits until at least one ordinary card has been dealt — and vice versa. Two one-time system cards of these kinds never land back-to-back.
   - **Soft:** max 2 consecutive cards from one category (suspended under a pin); never two type-in cards in a row.

### 2.3 Fallback — the stream never stalls

If no box has an eligible card (small pinned pools, fully settled decks): draw the card with the highest overdue ratio (`drawsSinceSeen / gap`). This degrades gracefully into a spaced round-robin. The UI may note, once: *"You've settled most of this. Cards will repeat. That's the deal."*

### 2.4 Edge cases

- **Brand-new user — the Opening Run:** a fresh user's first 15 draws bypass the lottery entirely and play Workstream A's fixed hand-ordered Opening Run. B1 gaps from the run's designed misses (A places them at slots 3 and 5) tick normally during the run but may not interrupt it. **Post-run pickup (explicit rule):** the first post-run draw prefers a gap-eligible B1 card from the run's designed misses, warm-start-style — overriding the lottery, once (§2.2 step 3). This is the mechanism that puts the user's first Recover — the teaching beat — on schedule; left to the lottery it would land less than half the time, and the force rule's >2× threshold fires far too late to help. Like the warm start, it is a disclosed rule, visible in the draw trace (R9 — no hidden manipulation). If the user answered both designed misses correctly, the rule is a no-op and the lottery runs normally. (§15.6's same-sitting-recover target measures ordinary sittings through the lottery; this beat is deterministic and excluded.)
- **B0 exhausted (seed content done):** weights renormalize over B1–B4; late-game Phoebe is pure cycling, which is honest — the product is literally brain *maintenance*. The natural ~7% miss rate on settled cards feeds B1 and keeps a reclaim trickle alive forever (target: 1–3 reclaims/day at full maturity, §15).
- **All-settled pinned category:** fallback round-robin, half-pay XP (§4) — playable, calm, not an XP fountain.

### 2.5 Pinning ("Focus")

**Focus** pins the draw to one category. It is entered by tapping a category tile on the Categories page and cleared via that page's **MIX** row (ux §2/§9); the default is MIX — the mixed all-unlocked stream (interleaving is better for both memory and pacing). **No Focus control exists in stream chrome** (R12 — bird, rule, and chain counter are the entire persistent stream chrome); the card's category chip is the only in-stream indicator that a focus is active. The algorithm is identical on the filtered pool — nothing is rigged against pinning; no XP changes, no penalties. Refusing to let someone drill MAPS before a trip would be paternalism dressed as curation. The honest cost is stated once ever, in voice, on first pin (rewritten per R20 — no flag deck exists in v0.5; the line must name a real category): *"Just maps, then. The rest of the deck will wait. It's patient."* (canon-direction; D owns final copy). Locked categories on the Categories page keep their lock-glyph treatment; tapping one deals a preview card immediately per the paywall design (R8; a natural, non-naggy conversion surface — flagged to F).

---

## 3. Combo ("chain") — a description, not a resource

*(User-facing name: **chain** — voice.md's label governs; "combo" survives below only as the internal mechanic name.)*

- **What counts:** consecutive correct quiz answers (multiple choice or type-in) within a sitting.
- **What breaks it:** a wrong answer. Nothing else. Breather, level-up, and nudge cards neither extend nor break it — silence has no score. An unanswered card is never scored: leave mid-card and it waits as next-up. Returning within the sitting window (§7.6) resumes the combo — punishing someone for going to read their agent's response would be absurd in this product.
- **Visual:** invisible below ×3 (`comboShowAt = 3`, fixed — R12). At ×3 a small Spline Sans Mono counter — the bare mono `×3` (the word "chain" appears only in milestone lines and the Ledger's `best chain`, never in stream chrome — voice §5.6/§9, R6) — fades in at the **right end of the perch rail** — the 1px footer hairline that is the entire persistent session chrome: bird left, rule, number right (R12; mascot.md owns the rail spec) — and ticks on each correct; timing per ux (the odometer spec is ux's). No flames, no shaking, no color escalation. The counter shows the true count, uncapped. Milestones live at **×5 / ×10 / ×20 / ×50 / ×100** (`CHAIN_MILESTONES`, R11): the mascot perks at ×5 and ×10 (tier T2, §10); ×20, ×50, and ×100 earn **the sally** — the mascot's only flight (mascot.md). Seeing ×100 should feel like an event. **On break: the counter simply exhales — fades out over `CHAIN_FADE_MS = 600` ms, the single break-fade constant (R11).** No red, no "lost!", no sound, and **zero copy, ever** — the best chain lives in the Ledger. It was never a thing you owned; it was a description of *now*.
- **What it feeds:** +2 XP per correct while combo ≥ 3; +5 while ≥ 10. **Hard cap +5, flat forever** (a ×30 run pays the same per card as ×10). Computed on the post-answer combo value, so the card that makes it ×3 earns the first +2 — the counter appears and starts paying in the same beat. The cap means we never manufacture pressure to protect a combo; the most a miss can "cost" is 5 XP/card of seasoning. The combo's real job is rhythm, not income.

---

## 4. XP — award table

One currency, one source: answering. XP is monotonic — it never decreases, for anything.

| Event | XP | Notes |
|---|---|---|
| Correct, multiple choice (B0–B3) | **10** | base unit of showing up |
| Correct, type-in (B0–B3) | **15** | recall is harder than recognition; paid honestly |
| Correct on a Settled card (B4) | **5** (MC) / **8** (type-in) | maintenance pays half — discovery is the work; kills any grind shape around easy known cards |
| Wrong answer | **2** | you met a fact and now carry it. Not zero (curiosity isn't punished), not enough to grind wrongness. Flip copy: *"+2 — you didn't know that. Now you do."* |
| **Reclaim** — correct on B1, missed in an *earlier* sitting | **+15** | the biggest award in the game, by design — progression *is* re-encounter. Stacks on base; every climb out of B1 counts, not just the first. |
| **Recover** — correct on B1, missed *this* sitting | **+5** | short-term memory demonstrated, paid less. *"Missed it five cards ago. Not anymore."* |
| **Settled** — card reaches B4 for the first time (`everSettled` flips) | **+10** | one-time long-loop payoff. Quiet line: *"Yours now. It'll come back anyway."* |
| Combo bonus | **+2** (≥×3) / **+5** (≥×10), cap +5 | seasoning, not the meal |
| Breather, level-up, nudge cards | **0** | not work, not paid — paying people to breathe would be the lie |
| Streak, level-ups, opening the app | **0 XP, ever** | keeping the streak out of the XP economy means losing one never costs anything material — guilt-proofing by design |

**Maximum single card:** type-in reclaim at full combo = 15 + 15 + 5 = **35 XP**.

**Exploit audit** (deliberately missing to farm reclaims is unprofitable):
- *Same-sitting:* miss (2) + recover (10+5) = 17 XP over 2 draws vs ~20–24 for two combo-carrying corrects. Strictly negative.
- *Cross-sitting:* 2 + 25 = 27 vs ~20–24 — marginally above par, but the miss broke a combo and required waiting out a sitting. Net negative-to-neutral. The Recover/Reclaim split exists precisely to close this hole *and* because it's more honest: re-answering five cards later demonstrates less than re-answering three days later.
- *B4 farming:* pays half, and gaps mean the system — not the user — decides when settled cards appear.

Typical 12-card sitting at ~75% accuracy with one recover and modest combo ≈ **100–140 XP**. Engaged day (~3 sittings, ~35 cards) ≈ **330–420 XP**. Casual day (~12 cards) ≈ **110–140 XP**.

---

## 5. Levels — curve and meaning

### 5.1 Curve

**Cumulative XP to reach level L = 80 × (L−1)², for L ≤ 20. Past 20: flat +3,000 per level, forever.** One formula, two constants, no table to maintain.

| L | Cum XP | L | Cum XP | L | Cum XP | L | Cum XP |
|---|---|---|---|---|---|---|---|
| 2 | 80 | 7 | 2,880 | 12 | 9,680 | 17 | 20,480 |
| 3 | 320 | 8 | 3,920 | 13 | 11,520 | 18 | 23,120 |
| 4 | 720 | 9 | 5,120 | 14 | 13,520 | 19 | 25,920 |
| 5 | 1,280 | 10 | 6,480 | 15 | 15,680 | 20 | 28,880 |
| 6 | 2,000 | 11 | 8,000 | 16 | 18,000 | 21+ | +3,000 / level |

**Pacing targets** (acceptance criteria for §15): **L2 within ~10 answered cards** — the system says hello inside the first sitting. Engaged (~370 XP/day): L5 ≈ day 4, L10 ≈ day 17, L15 ≈ day 6 weeks, L20 ≈ day 75–90. Casual (~120 XP/day): L5 ≈ day 11, L10 ≈ day 55, L13 ≈ day 90. The flat tail past 20 ≈ 8–9 engaged days per level, forever — infinite progression, honestly slow. A level 73 someday is an honest, slightly absurd badge of accumulated idle time, which is exactly the brand.

### 5.2 What levels mean — the honest reward

Levels gate **nothing**. No unlocks, no features, no content — content locks belong exclusively to the paywall (Workstream F); keeping progression and commerce in separate rooms is what keeps both honest. The day a level pretends to be a key is the day the whole system starts lying. The app says this out loud — the level detail view reads: *"Levels measure time spent not rotting. They unlock nothing. That's the point."*

What leveling up actually delivers:

1. **A title in the brand voice** — the actual prize. Working set (Workstream D owns final copy): 1 *Present* · 2 *Technically Awake* · 3 *Better Than Scrolling* · 4 *Neurons Detected* · 5 *Object Permanence* · 6 *Reliable Narrator* · 7 *Pattern Recognizer* · 8 *Mildly Curious* · 9 *Fact-Adjacent* · 10 *Unrotted* · 11 *Citation Needed* · 12 *Dinner Party Threat* · 13 *Suspiciously Informed* · 14 *Connoisseur of Footnotes* · 15 *Locally Knowledgeable* · 16 *Polymath, Allegedly* · 17 *Post-Roguelike* · 18 *Walking Tangent* · 19 *Almost Wise* · 20 *Maintained*.

   **Past 20, titles go procedural** (R18.6) so infinite progression doesn't visibly thin: a new title is minted every 5 levels (25, 30, 35, …; `PROCEDURAL_TITLE_EVERY = 5`), and the levels between keep the last minted title. Procedural titles obey the **mono-voice rule**: a deterministic template rendered as system chrome — lowercase Spline Sans Mono, no new jokes, the number does the talking. Ratified template (A9 — voice §5.7 carries the ratified final string): `maintained x{k}`, where `{k}` counts the five-level blocks past 20 — k = (L − 20) / 5 — so `maintained x1` at 25, `maintained x2` at 30, `maintained x6` at 50. (Lowercase mono `x{k}`, not `×` — the template is system chrome, typed like system chrome.) The honesty of the rule is typographic: past 20 the system stops pretending to have fresh wit and says so — the title becomes a measurement, which is exactly what a level 73 deserves.
2. **The level-up IS a card** — dealt into the stream after the flip that crossed the threshold, never a modal. Full-bleed monochrome: the number huge in Spline Sans Mono, the title, one voice line, and one small stat-snapshot line reflecting your real activity back: *"Since level 7: 213 cards, 41 reclaims, best chain ×11."* (always "best chain", never "longest run" — voice §3 bans "run") Tap for next card. 0 XP, combo-neutral. Voice-line register (D extends): *"Level 12. Somewhere, a dopamine receptor nods respectfully."*
3. **Mascot acknowledgment** — a special reaction (tier T4) on every level-up; at **L5 / L10 / L15 / L20** the mascot's idle repertoire gains one tiny cosmetic detail (Workstream C's call what). Cosmetic-only, never sold, never withheld content — the world quietly noticing your time.
4. **The record** in the Ledger, captioned in voice: *"It's a number. It goes up. Feels nice, doesn't it?"* Naming the mechanic's nature is what makes it honest.

---

## 6. The Reclaim — core progression beat

### 6.1 Detection (trivially mechanical)

A correct answer on a B1 card. Two named flavors, split by `lastMissSittingId`:

- **Reclaimed** — the miss happened in a *previous* sitting. The real beat. +15 XP. `reclaimCount++` (per-card and lifetime).
- **Recovered** — the miss happened *this* sitting (common for early-sitting misses, whose 6–12 gaps often land in-sitting; misses after card 8 roll 15–25 and usually carry across — §2.1, R16). +5 XP, lighter flavor. Tracked internally; not a headline stat.

Every wrong→right transition counts, including re-reclaims after a settled card falls — memory is cyclical; that *is* the post-roguelike, and we count every cycle.

### 6.2 Celebration (quiet but unmistakable)

**Reclaimed:** the flip physics are **identical to every other reveal — no "thunk"** (adjudicated, R13: outcomes must never be readable from the motion); a `RECLAIMED.` stamp in Spline Sans Mono caps on the result face (the stamp slot carries exactly **four** fixed mono stamps — `RIGHT.` / `NOT QUITE.` / `RECLAIMED.` / `RECOVERED.`, ≤18 chars — A1; voice's rotating lines live in the ≤40-char sub-line beneath — R7); **post-reveal, as part of the reveal cascade, the category color gives one slow pulse — the only moment in the app where color moves** (R13; confidence itself is never a hue, §1); the mascot performs its largest in-loop reaction (tier T3); `+25` floats once — the full stacked amount, rendered as a bare mono number (R20) — and is gone. No confetti, no sound spike, no extra modal — the stamp rides the existing reveal. The feeling is a nod, not applause.

**Recovered:** the stamp reads `RECOVERED.` — **the fourth fixed stamp, now canon** (A1: this doc's original call stands; R7's three-stamp list was not exhaustive) — with a recover sub-line in the ≤40-char slot (*"Missed it five cards ago. Not anymore."* register — voice supplies the pool), mascot tier T2, no color pulse. The XP tick renders the full stacked amount (`+15` = 10 base + 5 recover on multiple choice); the `recovered` engine event and its +5 XP are untouched. Still a good beat — and it teaches, in the user's first ten minutes, that **being wrong in Phoebe is the setup for the best moment in Phoebe.** The bigger version arrives tomorrow.

### 6.3 The open loop, ethically run

When unreclaimed B1 cards exist from previous sittings, the entry surface — **defined as the menu** (R10) — shows one quiet line in the menu footnote: `day 12 · lvl 7 · 3 rematches waiting`. (The fuller voice line — *"3 cards are waiting for a rematch."* — lives on the Ledger's rematch row, §8.) No decay, no deadline, no red urgency dot, no notification. Unfinished business is the comeback driver; fear is not.

### 6.4 Warm start — the moment of return

The first card of every new sitting is special-cased: **(a)** a gap-eligible B1 card from a *previous* sitting if one exists, else **(b)** a card from the curated opener pool (Workstream A flags these via the `opener` field, content.md §10); prefer multiple choice over type-in for the opening beat. Returning users either close a loop immediately (satisfying) or get clean novelty (delightful). This warm start is **the** welcome-back mechanism (R9 — no hidden difficulty manipulation, ever); if a welcome-back card is dealt after an absence (voice §5.9), it precedes this first draw as a non-quiz card — 0 XP, combo-neutral, the absence count rendered as quiet system copy, never an accusation. This is the Wordle lesson applied: make the first ten seconds of every return reliably good and you never need to nag anyone.

**Lifetime Reclaims is the headline stat of the entire app** — listed above XP and level (§8), because it's the one number that measures the actual promise: re-encounter as progression.

---

## 7. Session pacing — zen beats

1. **The inhale.** A beat of empty screen between every card — exit completes, the stage sits empty, then the draw. `DRAW_GAP_MS = 600` default, tunable in the dev panel; **confirmed in adjudication (R5/R20): the inhale won** — ux's exit/draw overlap is deleted and the gap is **never overlapped**. The draw spring itself stays E's. Never instant, never skippable, never a loading state. This is where the negative space lives — the stream must never feel like a feed; the empty frame is the product's anti-doomscroll signature.
2. **No auto-advance anywhere.** Every transition is user-tapped. The flip result waits indefinitely; if the agent's response lands mid-card, the card is there when you return. Nothing in the economy decays while you're gone.
3. **No end ceremony, no session goals.** Sessions don't "end" — the agent's response is the real interrupt, so mid-card abandonment is costless. No "5 more to finish," no progress-toward-anything inside a sitting except the organic combo. The stream has no edges, so we never draw fake ones.
4. **Breather cards** (user-facing micro-label: **`drift`** — voice.md; R15) — stateless, zero-XP, combo-neutral, Oblique-Strategies-descended rotator cards. Anatomy per content.md (R15): one line on an empty card, the `drift` micro-label as the only chrome, tap anywhere to continue — no flip, no button, no back face. House-written only; quoted or attributed breathers are banned. The first-ever drift carries voice's one teaching line; after that, silence. Cadence: one per **10–14 quiz cards**, uniform jitter, blind to performance. Rules: never the first card of a sitting (warm start owns that slot); never consecutive; **never immediately after a wrong answer** (a breather after a miss reads as consolation, and Phoebe doesn't condescend); **deferred while combo ≥ 4** (a hot run shouldn't be interrupted — the deferred breather slots in after the run breaks, displaced one further card by the never-after-a-miss rule). Register examples: *"Look at something six meters away. The card will wait."* / *"Fact: nothing, currently, is on fire."*
5. **The leave-nudge.** At quiz card **30** of a single sitting — once per sitting, dismissible, a special card in the stream: *"Card 30. Your agent is probably done. Go look — we're not going anywhere. That's the whole point of us."* An app that tells you to leave is the strongest honesty signal we can ship, and it costs nothing because our trigger is external. There is no card-60 nag. One nudge, then trust.
6. **Sitting definition:** a sitting is a run of activity with gaps ≤ **30 minutes**, persisted in local storage with `lastActivityAt` — so closing the tab and returning within 30 minutes resumes the same sitting (and combo). Zero leave-penalty, honored literally. A longer gap starts a new sitting: combo and same-sitting tracking reset; nothing else is touched.

**Cut (adjudicated):** the "rough patch" rule (3 wrong in 4 forces a breather) — performance-triggered intervention is hidden paternalism; perceptive users would notice breathers appearing when they fail, which fails the honesty test even with dry copy. Cadence is blind to performance, full stop.

---

## 8. The Ledger

*(The stats page's name is **Ledger**, everywhere — R3/R6. This section governs it.)*

### Shows (in order, all mono, all facts)

1. **Reclaimed** — lifetime count, headline, huge numeral, above level and streak. *"Facts that got away, then didn't."*
2. **Level + title + sparks to next** — plain numbers, one hairline progress tick (the only XP bar in the app; none on the card screen). The word "sparks" appears only here and on the level-up card; in the stream XP is always a bare mono number (R6).
3. **Streak** — current / best. Best is kept forever.
4. **Deck shape** — a confidence spectrum: one stacked bar in the five-step monochrome ink ramp (hollow unseen / 15% hatched missed / 35% shaky / 60% solid / 100% settled — §1, R13) for the whole deck, then one per category. **Each category row — and each category tile — carries completion numerals: "settled 31 / 50", "met 47 / 50"** (R3 — honest collector fuel; the numbers are facts, not goals). The post-roguelike map — your memory's shape at a glance. No percentages, no grades.
5. **Cards met** (unique seen) · **answers** (lifetime) · **settled** (B4 count) · **best chain** (lifetime longest combo, internal `longestCombo` — the label is always "best chain", never "longest run").
6. **"N cards are waiting for a rematch"** — tap starts the stream. (The menu footnote carries the compact form — §6.3.)
7. **The shuffle row** — `Shuffle: confidence-weighted. Based on science™.` The one place the science gag lives, exactly once in the app (R3).

### Refuses — and says so, in voice, as a footer

> *"Things we don't track: time spent here, your accuracy percentage, how fast you answer, how you compare to anyone. It's your brain, not a quarterly review."*

Plus one footnote disclosing the streak's weekend policy (R10): *"Saturdays and Sundays don't break the streak. This is a work app; Saturday is none of our business."*

Permanently refused, with reasons:

- **Time in app.** The entire premise is reclaiming dead time; a minutes counter would either guilt the user or train them to farm it. The page's deepest refusal.
- **Global accuracy %.** Optimizing accuracy means avoiding hard cards and safe-category herding — exactly the wrong incentive. Per-card confidence is the algorithm's business, not a report card. *(Adjudicated: one variant proposed showing it with dry framing; refused — framing doesn't change the incentive.)*
- **Speed metrics.** No timers anywhere is locked.
- **Calendars / heatmaps.** Even a presence-only dot calendar invites self-audit of the gaps; the streak already covers "showing up" with one number. *(Adjudicated: cut a proposed "showed-up calendar.")*
- **Due counts, backlog, debt.** The stream owes you nothing and vice versa — no SRS anxiety surfaces, no future-tense numbers, no "on pace for."
- **Rankings, percentiles, friends, averages.** No social comparison surface exists (locked envelope).

The Ledger states what is; it never states what you owe. The refusal list is itself a retention feature: trust is why checking in stays pleasant in month six.

---

## 9. Streak

- **A day counts** if you answer **≥ 1 quiz card** (right or wrong — showing up is the metric; breathers don't count), local calendar day. One card, not ten: trigger moments are 60 seconds long; demanding more invents homework.
- **Weekend-aware, disclosed (R10):** Saturday and Sunday absences **never break the streak** — weekends are simply not missable days. (Answering on a weekend still counts and extends; the exemption only covers absence.) Disclosed in the Ledger footnote, on-voice: *"This is a work app; Saturday is none of our business."* No hidden mechanics — the policy is stated where the streak is shown.
- **Grace — automatic, free, unceremonious:** one missed **weekday** bridges silently if no grace was used in the prior 7 calendar days (rolling). Two consecutive missed weekdays, or a second miss inside the window, reset to 0 (a bridged day adds nothing; the streak pauses, then continues). Disclosed honestly after the fact: *"Yesterday didn't happen. We assume you had a life. Once a week — that's the arrangement."* Never purchasable, never stackable, never a notification. Streak freezes you can buy are the single most dishonest mechanic in this genre; Phoebe's grace is a policy, not a product. **No streak-adjacent monetization, ever — hard line, binding on Workstream F.**
- **Loss tone:** the number resets; nothing else happens. No funeral screen, no greyed-out fire, no mascot mourning, no win-back push — and **no reset copy exists** (voice §5.8, R10): the next once-daily stamp simply reads `day 1`. Mascot is visibly unbothered. The chain-break is silent; so is this.
- **Placement (amended per R10):** the **menu footnote** — `day 12 · lvl 7 · 3 rematches waiting` (the menu is the entry surface, by definition) — and the **Ledger**; plus a once-daily **`day n` stamp on the back of the first card of the day**, which appears once and leaves with its card. **The streak is never persistent in stream chrome** — the breath stays clean. No "streak at risk!" surfacing, no countdown-to-midnight pressure, anywhere, ever.
- Because the streak pays no XP and gates nothing, losing one costs exactly its sentimental value — the only honest cost a streak can have.

### Streak update algorithm (first qualifying answer of day D)

**Ratified formulation, verbatim (A3):** grace = weekday misses only; missed weekdays counted Mon–Fri strictly between `lastActiveDay` and today; Sat/Sun absences never break the streak.

```
// Sat/Sun are never "missed" days (STREAK_WEEKEND_EXEMPT — R10)
missed = weekdaysBetween(lastActiveDay, D)   // weekdays strictly between, exclusive
if missed == 0                          → streak += 1
elif missed == 1 and graceAvailable(D)  → streak += 1; graceUsedOn = the missed weekday
else                                    → streak = 1
bestStreak = max(bestStreak, streak); lastActiveDay = D
graceAvailable(D): graceUsedOn is null or ≤ D − 8
```

---

## 10. Mascot reaction tiers (handoff to Workstream C)

| Tier | Trigger | Register |
|---|---|---|
| T1 small | any correct; any wrong (neutral-curious, never sad) | a glance, a blink |
| T2 medium | chain ×5 / ×10; Recovered | perked attention |
| T3 large | **Reclaimed**; card Settled; **the sally** at chain ×20 / ×50 / ×100 (R11 — mascot.md: the only flight in the app, rare by design) | its biggest in-loop move — still small |
| T4 special | level-up; cosmetic growth at L5/10/15/20 | distinct flavor, not "bigger than T3" |

Priority when events stack on one flip (mascot.md §4.3): level-up > reclaim > chain milestone > correct/wrong — one reaction per card.

---

## 11. Working with the seed deck (~150 quiz cards at v0.5; 240 at v1.0)

Workstream A's adjudicated v0.5 volume (R17) is **~150 quiz cards: 40 WORDS + 40 MAPS (free), 18 × 4 locked (TIMELINES / CONCEPTS / WETWARE / MATTER, ~72)** — same quality bar, lints, and schema, drafted at ~250 for the cull. Preview pools are hand-ordered 10s per locked category; the Opening Run is unchanged. **Backfill to 240 is a launch-blocking commitment for v1.0, not a nice-to-have — content cadence IS the retention engine at maturity.** The economy is tuned so the v0.5 deck doesn't exhaust prematurely:

- **Novelty runway:** at equilibrium B0 draws ~35% of cards, higher early via renormalization. Engaged use (~35 cards/day) meets ~12–16 new cards/day → **≥ 9 days of engaged novelty at ~150 cards** (pro rata from ≥14 days at 240 — R17); casual (~12/day) → **~25+ days**. Every card added extends the runway linearly; 240 at v1.0 restores the full targets.
- **After exhaustion** the stream becomes pure re-encounter — and that *is* the endgame, not a failure state: weights renormalize over B1–B4, the ~7% natural miss rate on settled cards keeps 1–3 reclaims/day alive, and maintenance income (~half-pay B4 corrects plus reclaim chains) keeps the level number moving. The game keeps breathing. (The free-pool saturation card — R18.2 — states this fact to the user once, when every free card has been met.)
- **B4 gap 200** ≈ a settled card returns no sooner than ~6 engaged days; at full maturity the actual cycle is governed by pool size (~5–7-day full-deck rotation for engaged users at the v0.5 seed — ratified A25; ~8–10 days at the 240-card v1.0 deck) — old acquaintances, not echoes.
- Free-tier users live in 2 categories (80 cards at v0.5; 100 at v1.0) plus preview pools; free-category depth is a content requirement (paywall doc §1), not an economy patch.

---

## 12. Paywall integration (binding, from Workstream F)

- **Preview cards count fully** toward streak, XP, combo, and shuffle memory. Earned progress is never provisional: a locked category's box states freeze at pool exhaustion and thaw intact on unlock.
- The preview pool counter is gameplay state, persisted alongside shuffle state.
- Levels, streak, combo, mascot, and stats are **never** paywalled (the Never List). The economy contains exactly one currency (XP) and zero purchasable items.
- The Categories page is the passive paywall surface (locked tiles visible with the standard lock-glyph + preview-counter treatment — R8); the economy adds no paywall surfaces of its own.

---

## 13. Tunable constants — shipping defaults

All constants live in one config object (`economy.ts`), runtime-editable via the dev panel, persisted locally, with reset-to-defaults.

```ts
BOX_WEIGHTS          = { B0: 35, B1: 25, B2: 20, B3: 12, B4: 8 }
GAPS_DRAWS           = { B1_EARLY: [6, 12],       // misses at quiz cards 1–8 of a sitting
                         B1_LATE:  [15, 25],      // misses after card 8 — lands cross-sitting (R16; name ratified A4)
                         B2: 25, B3: 70, B4: 200 }// B1 rolled at miss time, stored
LATE_MISS_AFTER_CARD = 8                          // misses after this quiz-card index roll the late window (A4)
MISCONCEPTION_B1_PRIORITY = true                  // missed misconception cards sort first in B1's top-K (R16)
WITHIN_BOX_TOP_K     = 3                          // pick among K most-overdue
SAME_CARD_FLOOR      = 5                          // hard anti-repeat, in draws
FAMILY_FLOOR         = 5                          // hard sibling separation: same `family` never within 5 draws (R16)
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
SITTING_GAP_MIN      = 30
BREATHER_GAP         = { min: 10, max: 14 }       // quiz cards, uniform jitter
BREATHER_DEFER_AT_COMBO = 4
LEAVE_NUDGE_AT_CARD  = 30                         // quiz cards, once per sitting
STREAK_GRACE_WINDOW  = 7                          // rolling days, 1 grace (weekdays only)
STREAK_WEEKEND_EXEMPT = true                      // Sat/Sun absences never break the streak (R10)
CHAIN_MILESTONES     = [5, 10, 20, 50, 100]       // mascot perk at 5/10; the sally at 20/50/100 (R11)
CHAIN_FADE_MS        = 600                        // the single break-fade constant (R11)
MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]
DRAW_GAP_MS          = 600                        // the inhale — adjudicated (R5), never overlapped
```

### State schema (handoff to Workstream G)

```ts
// per card
{ cardId, consecutiveCorrect,            // box is derived: f(seen, cc)
  timesSeen, timesCorrect, timesMissed,
  lastSeenDraw, assignedGap,             // gap roll for B1 cards
  lastMissSittingId, everSettled, reclaimCount, recoverCount }

// global (the "Progress" record)
{ drawCounter, sittingId, lastActivityAt, sittingQuizCardCount,
  combo, xp,                             // level derived from xp
  streak, bestStreak, lastActiveDay, graceUsedOn,
  lifetimeReclaims, lifetimeAnswers, longestCombo,
  breatherCountdown, nudgeShownThisSitting,
  focusCategory,                         // pinned category id, null = MIX (§2.5; ratified A5)
  firstPlayedAt }                        // wall-clock; powers the day-14 export reminder — a sanctioned clock use (A24)
```

XP and level are derived-display only — level = inverse of the curve formula over `xp`. Box is never stored, always computed.

---

## 14. Dev panel (v0.5 requirement)

1. **State inspector (read-only — R19):** per-card state as a JSON view — box, cc, lastSeenDraw, assignedGap, overdue ratio, timesMissed, reclaimCount — plus live box counts and the global draw counter. The editable per-card table is cut; state manipulation goes through the force tools (3) and simulate presets (12).
2. **Draw trace (structured console logs behind a toggle — R19; no UI):** each draw logs its *reason* — eligible boxes, weights after renormalization, roll, within-box candidates (including misconception priority), constraint resamples (category, family floor), force-rule/warm-start fires. The shuffle must be auditable, or "is this honest?" is asserted instead of verified.
3. **Force next draw:** by card ID, by box, next-breather, next-reclaim-opportunity (stage a chosen card in B1, off-gap, `lastMissSittingId` in the past).
4. **Seeded RNG:** set/lock seed for reproducible loop tests.
5. **XP / levels:** grant XP, jump to level, fire the level-up card on demand (test the 20 authored titles plus procedural titles past 20).
6. **Combo:** set value; fire chain milestone reactions (×5/×10/×20/×50/×100); trigger the 600 ms break fade.
7. **Time travel:** advance calendar days (streak, grace); advance `drawCounter` by N without drawing (expire gaps on demand).
8. **Sitting controls:** force sitting end/start; set quiz-card count (test card-30 nudge); toggle warm-start rule.
9. **Breather:** force next; override cadence.
10. **Auto-player / simulation runner:** run N synthetic answers against a configurable accuracy-by-box profile; dump box distribution over time, XP/day, reclaim rate, levels-by-day. This is the sanity harness that validates §15.
11. **Live constants editor:** everything in §13, runtime, persisted, reset-to-defaults.
12. **Simulate presets (formerly fixtures — R19):** fresh user / day-7 user / mature deck (B0 exhausted) / all-settled pinned category, expressed as auto-player presets rather than installable state fixtures. **State nuke** (full reset) and **snapshot export/import** (JSON, for bug reports) stay.

---

## 15. Validation plan — acceptance targets

Run the auto-player (accuracy-by-box profile ≈ {B0 .62, B1 .75, B2 .80, B3 .88, B4 .93}) against the shipping constants on the **v0.5 seed deck (~150 quiz cards per Workstream A — R17)** before content freeze; re-run against the 240-card deck before v1.0. Novelty targets are pro rata at the v0.5 volume (R17; the pro-rata extrapolations — casual ≥ 25 days, 1,900-draw fallback validation, ~5–7-day rotation — are ratified, A25). The constants are wrong if any of these fail; tune via the live editor and re-run:

1. **L2 within ~10 answered cards** (first-sitting hello).
2. Engaged profile (35 cards/day): **L10 ≈ day 15–20, L20 ≈ day 75–95**; new cards last **≥ 9 days at ~150 cards** (≥ 14 days at 240, re-verified at v1.0).
3. Casual profile (12 cards/day): new cards last **≥ 25 days at ~150 cards** (≥ 40 days at 240); L5 ≤ day 14.
4. At full maturity (B0 exhausted): **1–3 reclaims/day** engaged; XP/day ≥ 150 (the game keeps breathing).
5. Fallback rule fires **0 times** on the full ~150-card deck over 1,900 draws (pro rata; 3,000 draws on the 240-card v1.0 deck); fires gracefully (stable round-robin, no starvation) on a 30-card all-settled pin.
6. A 12-card sitting with a miss at card ≤ 4 (the early window, gap 6–12) produces a same-sitting Recover ≥ 40% of the time — the lottery's organic recover rate in ordinary sittings. (The Opening Run's first-Recover teaching beat is deterministic via §2.4's post-run pickup and is excluded from this measurement.)
7. **NEW (R16): % of return sittings that open with a Reclaim available** — measured at sitting start. Provisional target **≥ 30%** on the engaged profile (ratified A8; final threshold set from the first auto-player run); the late-miss window (15–25) is the tuning knob. Sits alongside same-sitting recovery — together they prove both halves of the open loop.

---

## 16. Adjudication record — resolved contradictions and cuts

| Question | Decision | Why |
|---|---|---|
| Box model | Single-counter derivation (V2) with V2/V3 names; "Settled" over "Mastered" | trivially auditable; no special "reclaimed" box — history lives in counters |
| Reclaim vs Recover | Split adopted (V3), both celebrated, Reclaim bigger | closes the farming exploit *and* is more honest about what each demonstrates; makes the warm start the best moment of return |
| Missed-card timing | Variable 6–12 rolled at miss time (V2's mechanism, shorter window) | same-sitting recovery teaches the loop in sitting one; cross-sitting reclaims drive returns; roll stored = auditable |
| Accuracy % in the Ledger | Refused (V1/V2 over V3) | dry framing doesn't fix the incentive to avoid hard cards |
| Activity calendar | Refused (V2 over V1) | even presence-only dots invite gap-auditing; streak covers it |
| Rough-patch forced breather | Cut (V2's principle over V3's rule) | performance-triggered intervention is hidden paternalism |
| B4 half-pay | Kept (V3) | one honest line — maintenance is lighter work — and closes the pinned-settled XP fountain |
| Grace policy | 1 per rolling 7 (V1/V3 over V2's every-other-day-proof) | keeps the streak meaning near-daily presence with one humane allowance |
| Level curve | Formula (V3) over hand tables | implementable, tunable with two constants; same pacing shape |
| Level titles | Adopted (V2), merged set | the single best "honest reward" idea on the table |
| Leave-nudge at card 30 | Kept (V1) | the strongest honesty signal in the product; once, then trust |
| Unfinished-business card list in the Ledger | Cut; count-line only (V2 over V1) | a list of failures by name is shame-adjacent; the rematch line is calmer |
| Wrong-answer XP | 2 (V1/V3 over V2's 3) | immaterial difference; smaller is calmer |
| Sitting | 30 min (V1/V2 over V3's 20), persisted across tab close | honors zero leave-penalty literally; agent waits often exceed 20 min |
| B4 wall-clock condition (24 h) | Cut (against V2) | the clock is sanctioned for exactly three uses — streak day, sitting window, firstPlayedAt (A24) — and B4 scheduling is not one of them; fallback rule covers small pools |
| Difficulty gating (content §5's D3-at-15 / D4-at-40 recommendation) | **Declined** — authored order within each category carries the ramp; no `DIFFICULTY_GATES` in §13 (§2.2) | the B0 pick already plays A's authored order, so the gate would duplicate curation as hidden mechanism; content §5/§13 to mirror the ruling |

### Changelog — reconciled per adjudications-2026-06-10.md

Amendments applied from the binding director memo (this doc remains canon for mechanics):

| Ruling | Amendment in this doc |
|---|---|
| R3 / R6 | Stats page renamed **Ledger** everywhere (§8); per-category completion numerals ("settled 31 / 50", "met 47 / 50") added to category rows and tiles; shuffle row carries "Based on science™" exactly once; "sparks" word confined to Ledger + level-up card; stream chain counter renders as the bare mono `×{n}` — the word "chain" appears only in milestone lines and the Ledger (§3) |
| R5 / R20 | `DRAW_GAP_MS = 600` confirmed — the inhale won the adjudication; never overlapped with the exit (§7.1, §13) |
| R7 | Fixed mono stamps with terminal periods, **three values only** (`RIGHT.` / `NOT QUITE.` / `RECLAIMED.`); same-sitting Recovers stamp `RIGHT.` with a recover sub-line — no fourth stamp; rotating voice copy moves to the ≤40-char sub-line (§6.2) — **superseded by A1**: `RECOVERED.` is the fourth fixed stamp; see the final-pass entries below |
| R9 | Warm start affirmed as the welcome-back mechanism; welcome-back card noted as a non-quiz card before the first draw (§6.4) |
| R10 | Weekend-aware streak (Sat/Sun never break it, Ledger-footnote disclosure); grace = 1 per rolling 7, weekdays only; placement ban amended to "never **persistent** in stream chrome" (once-daily day-stamp on first card back is legal); rematch line in the menu footnote; entry surface = the menu; **streak reset is silent — the dry next-open reset line is deleted** (voice §5.8 owns the ruling) (§6.3, §8, §9) |
| R11 / R12 | Chain milestones extended to [5, 10, 20, 50, 100]; `CHAIN_FADE_MS = 600` single constant; counter placed on the perch rail's right end; sally at 20/50/100; **no Focus control in stream chrome** — focus is entered/cleared on the Categories page (tile / MIX row), the card's category chip is the only in-stream indicator (§2.5, §3, §10, §13) |
| R13 | Confidence = 5-step monochrome ink ramp with hatched Missed, never a hue (§1, §8); reclaim pulse fires post-reveal in category color; flip physics identical — the "thunk" is deleted; the "confidence dot ticks up the ink ramp" clause struck from the reclaim celebration — no per-card confidence indicator exists in the stream (confidence stays one tap away, ux Law 5; the ramp renders in the Ledger/dev panel only) (§6.2) |
| R15 | Breathers carry the `drift` micro-label and content.md's bare anatomy; house-written only (§7.4) |
| R16 | `MISCONCEPTION_B1_PRIORITY` and `FAMILY_FLOOR = 5` added to the draw algorithm and config; misses after card 8 of a sitting roll B1 gap 15–25; new acceptance target: % of return sittings opening with a Reclaim available (§2, §13, §15) |
| R17 | Seed deck restated at ~150 quiz cards for v0.5 (40/40 free, 18×4 locked); novelty targets pro rata (≥9 days engaged); 240-card backfill is launch-blocking for v1.0 (§11, §15) |
| R18.6 | Procedural level titles past 20, every 5 levels, under the mono-voice rule (§5.2, §13) |
| R19 | Dev panel: state inspector read-only (JSON view), draw trace becomes structured console logs behind a toggle, fixtures become simulate presets (§14) |
| R20 | "Just flags, then" first-pin line rewritten — no flag deck exists in v0.5 (§2.5); Reclaim XP tick renders the full stacked amount (§6.2) |

**Final pass per Addendum A** (adjudications-2026-06-10.md, Addendum A — same-day rulings on the owner-editors' reconciliation concerns):

| Item | Amendment in this doc |
|---|---|
| A1 | `RECOVERED.` confirmed as the **fourth fixed stamp** — the stamp set is `RIGHT.` / `NOT QUITE.` / `RECLAIMED.` / `RECOVERED.`; same-sitting Recovers stamp `RECOVERED.` with the full stacked +15 tick; voice supplies the sub-line pool (§6.2; supersedes this doc's earlier R7 amendment) |
| A2 | `CHAIN_FADE_MS = 600` confirmed everywhere (§3, §13, §14.6) — no 800 ms remnant existed |
| A3 | Ratified weekend-streak formulation stated verbatim above the §9 algorithm: grace = weekday misses only; missed weekdays counted Mon–Fri strictly between `lastActiveDay` and today |
| A4 | Constant names adopted in §13: `GAPS_DRAWS.B1_LATE = [15, 25]`, `LATE_MISS_AFTER_CARD = 8`, `CHAIN_MILESTONES = [5, 10, 20, 50, 100]` (the old `B1_LATE_FROM_CARD = 9` is dead; `B1_early` recased to `B1_EARLY` for symmetry) |
| A5 | `focusCategory` added to the global "Progress" record in §13's state schema (null = MIX, §2.5) |
| A8 | Reclaim-availability acceptance target stated as ratified provisional **≥ 30%** of return sittings, engaged profile (§15.7) |
| A9 | Procedural-title template applied in its ratified form: lowercase mono `maintained x{k}`, `{k}` = five-level blocks past 20 (k = (L−20)/5 — `maintained x1` at L25, `x2` at L30, `x6` at L50); voice §5.7 carries the ratified final string (§5.2). *Backfilled in the post-verification pass — §5.2 previously carried an off-by-one `maintained ×k` draft (k = (L−15)/5) and this table omitted the ruling* |
| A12 | Streak break confirmed fully silent — no dry reset line exists anywhere in this doc (§9 already states "no reset copy exists") |
| A17 | Collision defer rule recorded in the deal logic (§2.2): after a paywall card, a saturation card waits until one ordinary card has been dealt, and vice versa |
| A24 | The three sanctioned wall-clock uses enumerated (§2): streak day, sitting window, `firstPlayedAt`; `firstPlayedAt` added to the global schema; §16's B4-wall-clock rationale updated |
| A25 | Pro-rata numbers confirmed as ratified: casual novelty ≥ 25 days, fallback validation at 1,900 draws, ~5–7-day full-deck rotation note (§11, §15) |
| minors | §6.4's welcome-back cite corrected to voice §5.9; §3's chain-tick "100 ms settle" struck — tick timing is ux's odometer spec ("timing per ux"); §5.2's level-up snapshot and §8's Ledger row mirror **"best chain ×11"** (never "longest run"); §3's sitting-window cross-reference corrected to §7.6 |

**2026-06-10 — post-verification fixes** (final-pass verification memo, same day):

- **A9 applied to §5.2** (table row backfilled above): the procedural-title template is `maintained x{k}` with k = (L−20)/5 — `maintained x1` at L25 — replacing the off-by-one `maintained ×k` at "level 15 + 5k" draft and the `×` glyph; voice §5.7 is the final-string source.
- **§2.2 step 1 reworded:** on the free plan, MIX draws free categories only. The old parenthetical ("locked categories contribute only their remaining preview cards") read as feeding preview cards into the mixed stream — contradicting paywall.md §4 (previews are user-initiated via the category tile, never pushed), content.md §8, and tech §4.4. Preview cards form the draw pool only under a tile-initiated locked-category focus (preview play, R8), matching tech §6 step 2's qualifier.
- **Post-run pickup made explicit** (§2.2 step 3, §2.4): the first post-run draw prefers a gap-eligible B1 from the Opening Run's designed misses, warm-start-style — supplying the mechanism behind the "first Recover on schedule" claim (mirrored in tech §6 step 1) instead of leaving it to a lottery roll that obliges less than half the time; §15.6's ≥40% target annotated as measuring ordinary sittings only.

---

## 17. The refusals, gathered (the contract)

No timers. No countdowns. No auto-advance. No streak-at-risk warnings. No purchasable streak repair. No time-spent stat. No accuracy grade. No speed metrics. No calendars of absence. No due-counts or debt. No leaderboards, percentiles, or friends. No level-gated content. No XP for anything but answering. No lucky drops. No performance-triggered consolation. No second nag after the leave-nudge. No persistent streak chrome in the stream (the once-daily day-stamp on the first card back is the whole allowance — R10). No funeral when a number resets.

### Honesty ledger (one line per mechanic)

- **Boxes:** record only what happened — your last answers — and are fully inspectable in the dev trace.
- **Shuffle:** no hidden difficulty manipulation; variable timing on misses only, disclosed and stored.
- **Combo:** describes the present, capped at +5, fades without drama; mortgages nothing.
- **XP:** deterministic, monotonic, single currency; pays for meeting facts — including being wrong — never for time or compulsion.
- **Recover < Reclaim:** short-term memory demonstrates less, and we price it that way.
- **Levels:** a number, a title, a mascot nod — openly labeled as exactly that; gate nothing.
- **Streak:** counts showing up, weekend-exempt and disclosed, free automatic grace, no monetization, no mourning.
- **Breathers:** unpaid, unforced, performance-blind — pure pacing.
- **Leave-nudge:** the app tells you to go check your agent, because that's true.
- **Ledger:** shows your memory's shape, refuses every anxiety metric, and says why.

The economy earns its dopamine the only way calm software can — by recording something true (you showed up, you got it wrong, you got it back) and otherwise staying quiet.

---

## 18. Handoffs

- **A (Content):** the Opening Run and per-category authored order are the B0 sequence; `opener` flag on warm-start-suitable cards (content.md §10); breather/drift card supply (register per §7.4); ~150-card v0.5 seed (40/40 free, 18×4 locked) with the 240-card backfill launch-blocking for v1.0 (R17); `misconception` and `family` fields feed the shuffle (R16); type-in only where answers are crisp. A's type-in promotion rule (mc4 → type-in at correct-streak ≥ 2) reads this economy's `consecutiveCorrect` — i.e., promotion at B3+; the format switch changes base pay (10 → 15) and respects the never-two-type-ins constraint.
- **C (Mascot):** reaction tiers T1–T4 (§10); chain milestones 5/10/20/50/100 with the sally at 20/50/100 (R11); the perch rail is the footer (R12); cosmetic growth at L5/10/15/20; "visibly unbothered" streak-loss idle.
- **D (Voice):** final copy for level titles (the procedural mono-voice template past 20 is ratified final: `maintained x{k}` — A9, voice §5.7), the verdict sub-lines under the fixed stamps (R7/A1 — including the recover sub-line pool under `RECOVERED.`), "Focus," the `MIX` row label (needs a voice §9 glossary entry — flagged from this doc's §2.5), first-pin line (R20 — must name a real category), grace and weekend disclosures, rematch line, leave-nudge, Ledger footer, level-up voice lines. Drafts in this doc are canon-direction, not final.
- **E (UX/UI):** chain counter on the perch rail and stamp placement within card anatomy (must hold at ~400×600); menu footnote (`day 12 · lvl 7 · 3 rematches waiting`); Ledger layout per §8 order; the draw spring around the adjudicated 600 ms inhale (never overlapped — R5); the post-reveal category-color pulse, with flip physics identical for all outcomes (R13).
- **F (Paywall):** preview cards count fully (binding both ways); no streak monetization ever; Categories-page lock treatment (R8).
- **G (Tech):** state schema §13; `economy.ts` config shape; local persistence including sitting state across tab close; seeded RNG hook; auto-player harness.
