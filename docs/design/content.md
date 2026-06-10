# Phoebe — Content Architecture (Workstream A)

*Status: DESIGN-FINAL for v0.5. Synthesized from three workstream proposals; contradictions resolved, scope cut to v0.5. Binding on content authoring and on the card-facing parts of Workstreams B, E, F, G (handshakes in §13). Reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md) — see changelog, §14.*

---

## 0. Content thesis

**A Phoebe card is a gift, not a quiz.** The question is the wrapping, the answer is the box, the payoff line is the present. The user never answers for the verdict; they answer for what comes after it.

A 10-second verifiable card supports exactly five knowledge types, and Phoebe ships nothing outside them:

1. **Paired associates** — symbol↔name, word↔origin.
2. **Comparative judgments** — which is older / farther / bigger / first.
3. **Concept–label bindings** — the name for the idea.
4. **Magnitude estimates** — how much, roughly.
5. **Misconception corrections** — you believe X; actually Y.

It cannot support causal chains, processes, multi-step reasoning, or naked dates. **"What year did X" is structurally banned** — dates never appear as answers, only as texture inside payoff lines.

The progression system is not XP — it is *memory*. The confidence-weighted shuffle turns a finite pool into an infinite stream by cycling cards back half-forgotten; content's three jobs are: (1) make first contact worth the flip (the payoff line), (2) make second contact feel like progression ("I missed this last week; now I own it"), (3) shape the pool so the paywall lands exactly where [docs/design/paywall.md](paywall.md) already placed it — at honest exhaustion, never as interruption.

**The single quality metric for all content: the retell rate.** Would a user repeat this card's payoff to a colleague within 10 seconds of reading it? Every shipped card must pass an editor's retell test; 100% of the Opening Run and preview-pool cards must pass it at screenshot level.

The dishonest part of SRS for this product would be the *obligation*. We ship none: no due dates, no review debt, no intervals. Spacing happens for free via the shuffle; content feeds it three signals (§10) and otherwise stays out of the way.

---

## 1. The six launch categories

One-word names, set in Spline Sans Mono, ALL CAPS — they must fit a category chip at 400×600 popup width. Each owns one semantic accent color. **The category→hue binding in this table is canonical** (Workstream A's pick); the hue *values* are Workstream E's six slots (ux.md §6: ochre / violet / teal / moss / slate / plum, light+dark pairs). ux §6's slot table and tech's `--cat-*` tokens fill from this mapping — it is recorded once, here. Tier values align with the paywall doc's `tier: 'free' | 'premium'`.

| Category | Tier | Hue (ux §6 slot) | Scope | Dominant knowledge types |
|---|---|---|---|---|
| **WORDS** | free | **ochre** (`cat-1`) | Etymology, words that flipped meaning, marks and their origins (ampersand, @), delicious precision. No foreign-language vocab decks. | paired associates, misconceptions |
| **MAPS** | free | **slate** (`cat-5`) | Geography as judgment, not recall: spatial comparisons, borders, time zones, misconception capitals, places that shouldn't exist. | comparatives, misconceptions, magnitudes |
| **TIMELINES** | premium | **violet** (`cat-2`) | History via temporal collision and the margins: which-came-first, who-overlapped-whom, shortest/longest/strangest. Never date-recall. | comparatives, magnitudes |
| **CONCEPTS** | premium | **teal** (`cat-3`) | Named ideas from philosophy / psych / econ: Goodhart's Law, Chesterton's Fence, survivorship bias, the left-digit effect. Payoffs frequently correct the pop-culture misreading. | concept–label bindings, misconceptions |
| **WETWARE** | premium | **plum** (`cat-6`) | The machine you're running on — brain and body, in crisp numbers and corrected myths. Maximum brand resonance; deliberately the conversion crown jewel. | magnitudes, misconceptions |
| **MATTER** | premium | **moss** (`cat-4`) | Atoms to galaxies: elements and their symbols, physics intuitions, space scale. Home of the doc's canonical card (chemical symbol for potassium) and the type-in heartland. | paired associates, magnitudes |

*Hue rationale (one line):* ochre = ink-and-paper warmth for etymology; slate = cartographic water-blue; plum = the fleshy organic one; moss = earth and material; violet and teal take the two abstract shelves. The free pair (ochre, slate) sits at the warm and cool poles, so the v0.5 surface doesn't read as a neighboring-hue accident.

**Why WORDS + MAPS are free** (confirms the paywall doc's provisional pick against its four binding criteria):

1. *Highest first-session hit rate* — etymology is the highest retell-rate genre in existence; spatial misconceptions are the purest 10-second cards.
2. *Most visually distinctive at popup size* — both work fully in monochrome. (Deliberate: flags need color and are deferred; no flag-color dependency in v0.5.)
3. *Infinite-feeling depth* — both veins are effectively bottomless for authoring.
4. *Broadest audience* — zero prerequisite knowledge, zero school baggage.

Equally deliberate: the paywall locks the *most-wanted* shelves, not the leftovers. CONCEPTS and WETWARE are the dev-audience catnip; that desire is the conversion surface.

**Categories evaluated and killed:**

- **LEDGER / economics** — flashcard-hostile as theory, and the smallest vein of genuinely fascinating verifiable cards. Its best material survives inside CONCEPTS (left-digit effect, Goodhart) and TIMELINES (hyperinflation banknotes).
- **SYMBOLS as a standalone** — a whole category of "what's the symbol for X" goes monotonous by card 20. Its material distributes: chemical symbols and notation → MATTER; typographic marks and their origins → WORDS. The type-in heartland survives; the monoculture doesn't.
- **Languages / vocab decks** — "learn French words" smells like homework and breaks enrichment-not-education. Deferred to post-v1.0 as a possible paid expansion; not a launch concern.
- **Philosophy as open-ended** — mushy answers fail verifiability. Only *named*, crisply-bindable concepts survive, inside CONCEPTS.

Every surviving category passes the test: it cannot be reduced to "what year did X," and each has a deep vein of A-tier payoffs at the easy end.

---

## 2. Card formats

Exactly two scoring formats, one non-scoring interstitial, and one one-time system card (§2.5). Nothing else.

### 2.1 mc4 — the default (every quiz card's base form)

- **Prompt**: one sentence, **≤90 characters** (R2; ux.md's rendering math owns the budget table), one clause where possible. Must read in one saccade at 400×600.
- **Options**: exactly 4, each **≤36 characters** (2-line tolerance at popup width), parallel in grammar, type, and specificity.
- **Answer**: exactly one defensibly correct. Banned: "all/none of the above," negated stems ("Which is NOT…" — negation is cognitive load; the loaded brain alt-tabbing here gets one thought per screen), question-show phrasing ("Can you guess…?").
- **Option order**: shuffled at every render, **except** ordered scales (years, percentages, magnitudes), which render sorted ascending — scanning a scrambled number list is pointless friction. Cards opt in via the `ordered` flag.
  - *Rejected alternative:* freezing option order per user so re-encounters feel familiar. Killed — users would remember "it was the third one," which corrupts the confidence signal the shuffle depends on.
- **Payoff**: mandatory, ≤140 chars (§3). No payoff, no card.

### 2.2 Binary Either/Or — killed

Comparative judgments are a core knowledge type, but a 2-option card has a 50% guess rate: it corrupts the confidence-weighted shuffle's signal, cheapens correctness, and forces Workstream B to price XP per format. All comparative material is expressed as mc4 instead — "Which of these four existed first?", "Which of these cities is farthest west?" — which preserves the judgment and adds thinking. (See exemplars `maps-002`, `timelines-001`.)

### 2.3 Type-in — earned, not presented cold

Recognition (mc4) is the correct default for a tired brain; recall (type-in) is harder and more potent. So type-in is an **earned promotion**, not a starting format — which turns the testing effect into a progression mechanic with zero SRS machinery. *Re-encounter IS the leveling system, made literal.*

- **Eligibility**: ~20–24 cards carry a non-null `typein` field at v0.5 volume (§6), rising toward ~32 with the v1.0 backfill — only where the answer is **≤12 characters**, a single canonical token, unambiguous spelling, no synonyms in serious contention. Never where spelling is contested (Kyiv-class cases stay mc4). Concentration at v0.5: MAPS (~10), WORDS (~6), MATTER (~5), others 0–1.
- **Promotion rule** (the entire state machine): a card renders in its type-in form iff `typein != null` and the card's per-user consecutive-correct streak is **≥ 2**. A miss in any form resets the streak → the card demotes back to mc4. Getting the type-in form right marks the card toward semi-retirement (B's lever, §13).
- **Forgiveness**: case-insensitive, whitespace-trimmed, diacritics folded ("Bogotá" = "bogota"), explicit `accept` alias list per card, Levenshtein-1 tolerated for answers ≥5 chars — **never** for symbols ("K" must be "K"). Phoebe tests memory, not typing.
- **Misses**: empty or wrong input flips to the full reveal + payoff, counts as a miss, demotes the card. No partial credit, no "almost!", no shaming copy. Wrong answers are content, not punishment.
- **Rendering**: owned by ux.md §3.2 — a single full-width Spline Sans Mono input (2px bottom border, block caret, `type it` placeholder) that deliberately reveals nothing about the answer, including its length. Content imposes no rendering beyond the ≤12-char answer budget.
- **One scripted exception**: Opening Run slot 9 renders the potassium card cold in type-in form — a one-keystroke gimme that tutorializes the input affordance (§7).
- **XP**: a promoted type-in answered correctly may earn a modest bonus — it is visibly harder and visibly earned, which is honest. Workstream B prices it.

### 2.4 Breathers ("drift") — the Oblique Strategies homage

A small deck of non-quiz interstitials. **Anatomy (adjudicated R15, binding):** one line of monochrome text on an otherwise empty card; the small mono **"drift"** micro-label is the only chrome — no category chip, no options, no verdict, no XP, no confidence tracking, **no flip, no button, no back face**. Tap anywhere to continue. The first-ever drift carries voice's one teaching line; after that, silence. **Combo neither breaks nor increments — the card is fully transparent to the economy.** That is the honest implementation: they're rest, and the card doesn't pretend otherwise.

- **Cadence** (adjudicated): every 10–14 quiz cards, **blind to performance**, deferred while chain ≥4, never two in a row, never in the first 9 cards of the app lifetime (the first appears at Opening Run slot 10 to teach the mechanic).
- **Two registers**, 24 cards at launch:
  - **Rotators (16)** — Oblique-Strategies-style brain prompts: *"Name the last thing you changed your mind about. No points for this."* / *"Name the assumption you haven't said out loud."*
  - **Mirrors (8)** — quiet self-aware observations in the house voice: *"This card has no question. Enjoy the silence."* / *"Your agent is still thinking. So are you, technically."* / *"The bug is in the part you're proudest of."*
- **Kill rules**: never affirmations, never productivity advice, never "remember to hydrate." If it could appear on a LinkedIn motivational post, it's cut. **Never quoted, never attributed** (R15): every drift is house-written — no epigraphs, no famous names, no `attribution` field anywhere in the schema. Borrowed authority breaks the voice. A breather respects you or it doesn't ship.
- Naming adjudicated: the on-card micro-label is **"drift"** (voice.md's name); "breather" survives as the internal term only.

### 2.5 System cards — the free-pool saturation card (one-time)

Content owns exactly one system card (adjudicated R18.2). Other one-time beats (level-up, welcome-back, export reminder, ritual interstitial, paywall card) are owned by their respective docs and share ux's one card grammar.

- **Trigger (strict free-pool — A16)**: fires once, in-stream, at the first draw after **every free-pool card has been met at least once**. Strictly the free pool: **preview encounters never count toward the trigger** — only free-category cards do. The flag persists — it never re-fires.
- **What it does**: states the fact, explains the re-encounter game, and notes that the locked shelves exist — **information, not promotion**. The body renders the **actual locked-shelf count from data, never a hardcoded "four"** (A16). No CTA, no price, no urgency; the exhaustion paywall card (paywall.md's) is a separate, later surface.
- **Anatomy**: non-scoring, combo-transparent, no verdict, no XP, no confidence tracking — drift mechanics with its own one-time copy. Tap anywhere to continue.
- **Copy**: voice owns it; voice §5.10's line is its spine — *"You've met every card here once. Now the real game starts."*

---

## 3. The payoff-line standard

The payoff is the one-line "huh, interesting" under the verdict after the flip. It is the actual product, and this section is the product's quality bar. Adjudicated (R2): this rubric is the **binding payoff standard product-wide** — voice.md §6 defers to it, keeping register guidance only; voice's old ≤90 budget is dead.

**Standard: one notch beyond the answer.** Hard requirements (all mandatory; any failure kills the card):

1. **≤140 characters hard, one sentence.** Three lines max at popup width; target ≤110. Em-dashes welcome.
2. **Additive.** Contains information present in neither prompt nor options. Restating the answer in fancier clothes is an automatic kill.
3. **Specific.** Has a number, a name, or a mechanism. "Scientists believe…" is a kill.
4. **Mechanism or consequence over scale.** "Because X" and "which meant Y" beat "that's 14 school buses!" every time.
5. **Verifiably true**, checked against the card's `source` field. If the best version of the fact is disputed, the dispute goes IN the line — that honesty is on-voice (see the salary card, §7). Folk etymology and debunked pop-science are banned outright (§11 ban list); myths appear only explicitly labeled as myths.
6. **Voice-clean.** No exclamation marks, no "Fun fact," no "Interestingly," no "Believe it or not." Dry, concrete, slightly amused. Overt wry flourish on **at most 1 in 5** payoffs — a ceiling, not a quota; the fact carries the delight, and dry beats funny.
7. **Passes the retell test.** Sayable aloud to a colleague over a monitor in under 10 seconds, lands a reaction. This is the meta-metric; if a payoff passes 1–6 but you wouldn't repeat it, kill the card.

**Good / bad pairs (calibration set — both versions real):**

| ✗ Fails | ✓ Ships | Why |
|---|---|---|
| "Canberra has been the capital since 1913!" | "Purpose-built because Sydney and Melbourne couldn't stop fighting over it — the compromise was 'neither.'" | Date trivia vs. mechanism with a punchline. |
| "Right — it comes from the Italian word for forty!" | "Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries." | Restates the answer vs. extends it. |
| "Potassium is essential for nerve function and is found in bananas." | "K is for kalium, from Arabic al-qalyah — plant ashes. 'Potash' is the same idea in English." | Adjacent trivia with zero connection vs. the actual story. |
| "A reminder that colonial history still shapes our modern world." | "Twelve, courtesy of leftover empire — French Polynesia alone spans three. Russia manages eleven." | Moralizing vs. concrete and dry. |
| "Wow, your heart works hard! Take care of it with exercise." | "About 35 million a year, no maintenance window, no rollback plan." | Preachy (brand-fatal) vs. the voice doing its job. |
| "Light is incredibly fast — about 300,000 km per second!" | "The slow part is escaping: a photon random-walks thousands of years out of the Sun's core. Then 8 minutes to you." | Answers a schoolier question vs. a second, stranger fact. |
| "The Eiffel Tower is 330m — as tall as 80 giraffes!" | "The Eiffel Tower grows about 15cm in summer; iron expands, and nobody asked it to." | Scale kitsch vs. consequence with voice. |

---

## 4. Distractor craft

Distractors are the difficulty system. Every mc4 uses the **three-role anatomy**:

1. **The misconception** — the famous wrong answer a confident-wrong person believes (Sydney for Canberra; "10%" for brain energy; Russia for time zones), *when one exists*. The best card's most-picked option is this one: being interestingly wrong sets up the payoff, and the re-encounter is where the correction sticks. Cards using one set `misconception: true`. **One misconception maximum** — two is a trick.
2. **The near-miss** — adjacent-true: the right answer to a neighboring question, right category wrong instance (Melbourne; "P," which is actually phosphorus).
3. **The category-mate** — plausible filler of the same type and granularity, clearly wrong to anyone half-informed. Never absurd.

**Hard rules (lintable where marked):**

- All four options match in kind, era, magnitude-spacing, and grammatical form. A category mismatch is a free elimination, and free eliminations are boredom.
- Every distractor is *falsifiably wrong* — no "arguably also correct." If a distractor needs an asterisk, replace it. If two options could be argued correct, the card is dead; kill it, don't lawyer it.
- **No joke options, ever.** A joke is a free elimination — it makes the card dishonestly easy and tells the user we're not serious. The voice lives in payoffs and breathers, never in options. (Adjudicated against the "one wry distractor per 5 cards" proposal: hard ban wins; the cost is real and the benefit is already covered elsewhere.)
- **Length parity** *(lint)*: per category batch, the correct answer may be the longest option on at most 25% of cards. Test-takers smell the long answer; we refuse to train that skill.
- **Numeric spreads** *(lint)*: log-spaced within a plausible band (10,000 / 40,000 / 100,000 / 1,000,000), at least 2× apart for magnitude cards, never clustered (95k/100k/105k is a trick, not a test). Numeric options render sorted ascending (`ordered: true`).
- No overlapping options ("40 days" and "about six weeks" cannot coexist).
- No trick readings of the stem — if difficulty comes from parsing rather than knowing, kill the card.
- Don't reuse a distractor as the correct answer of a visually similar card in the same category at the same difficulty — memory interference makes re-encounters frustrating instead of satisfying.

---

## 5. Difficulty ladder (D1–D4)

Every card carries `difficulty: 1–4`. The ladder is about *where the doubt lives*, not obscurity. Bands are expected-correct rates for first encounters (mc4):

| Tier | Name | Expected correct | What it is |
|---|---|---|---|
| **D1** | Gimmes with payoffs | 85–95% | The user almost certainly knows the answer; the card exists to deliver the payoff. Note: gimme-*shaped* misconception cards (Canberra) behave like D3 in practice and are the best cards in the game — classify by expected accuracy, not by shape. |
| **D2** | Half-knowns | 55–70% | Heard of it, not sure. The deck's spine. |
| **D3** | Confident-wrong zone | 40–55% | Popular misconceptions and counter-intuitives; the misconception distractor outpolls the truth. Strictest payoff enforcement — these cards are carried entirely by the flip. |
| **D4** | Deep cuts, inferable | 30–45% | Genuinely unknown material that is still guessable from reasoning, not priors — distractors may be real competing theories (see the OK card). **Floor: 30%.** A card where users perform at chance (25%) is homework wearing a costume — cut it. Never "you had to already know this" trivia-night flexes. |

**Mix per category: 20% D1 / 40% D2 / 30% D3 / 10% D4.**

**No draw-time gating (adjudicated — gameplay §2.2/§16 declined this doc's old D3-at-15 / D4-at-40 gate recommendation):** `difficulty` is **authoring metadata, not a shuffle signal**. No difficulty logic exists in the draw algorithm, and no `DIFFICULTY_GATES` constant ships — the gate would duplicate curation as hidden mechanism, and the shuffle never manipulates difficulty (honesty ledger). The ramp rides **authored order** instead: gameplay's B0 pick deals each category's unseen cards in authored sequence, so the curve is curation, disclosed here, not code. **Binding authoring rule (content's obligation, machine-checkable per category):** order each category so D3 material sits past roughly the first 15 authored slots and D4 past roughly the first 40 — the same curve the gates would have produced, at zero mechanism. As re-encounters semi-retire easy cards, the effective stream drifts upward in difficulty across cycles — this drift IS the post-roguelike leveling, at zero extra mechanics. Difficulty is never shown on the card face; the stats view may show depth reached per category.

**The depth figures count answers, not distinct cards (A14, explicit):** the "first ~15 / first ~40" thresholds above are measured in **answered draws including re-encounters**, never in distinct cards met. Since B0 deals each category's unseen cards in authored sequence with rematches interleaved between them, the card at authored slot N first surfaces at or after the Nth answer — so the authored-order ramp satisfies the gate's intent with margin; re-encounters only push D3/D4's first appearance later, never earlier.

Payoff sophistication ladders too: D1 payoffs stand fully alone; D4 payoffs may assume adjacent general knowledge (they may reference Van Buren without a bio).

---

## 6. Volume plan & burn math (staged — adjudicated R17)

**v0.5 corpus: ~150 quiz cards (152) + 24 breathers, drafted at ~250 for the cull.** Same quality bar, lints, and schema as the full corpus — staging cuts volume, never standards. **Backfill to 240 is a launch-blocking commitment for v1.0**, not a nice-to-have: content cadence IS the retention engine at maturity. Allocation is deliberately asymmetric — the free pool is the v0.5 product surface and carries first impressions; locked categories only expose 10 preview cards each to free users, and v0.5 "subscribers" are a dev toggle.

| Category | v0.5 cards | D1/D2/D3/D4 | Type-in eligible | v1.0 target |
|---|---|---|---|---|
| WORDS (free) | 40 | 8/16/12/4 | ~6 | 50 |
| MAPS (free) | 40 | 8/16/12/4 | ~10 | 50 |
| TIMELINES | 18 | 4/7/5/2 | 0–1 | 35 |
| CONCEPTS | 18 | 4/7/5/2 | 0–1 | 35 |
| WETWARE | 18 | 4/7/5/2 | 0–1 | 35 |
| MATTER | 18 | 4/7/5/2 | ~5 | 35 |
| **Quiz total** | **152** | | **~22** | **240** |
| Breathers | 24 | 16 rotators / 8 mirrors | — | 24 |

The v1.0 backfill restores the original shape (240 quiz cards, ~32 type-in, same 20/40/30/10 D-mix) and drafts at the same 40% kill-rate floor.

**Burn model (v0.5 numbers):** a sitting = one agent run = 8–15 cards; typical user ≈ 20–35 cards/day. A free user sees every free card (80 + up to 40 previews) once in ~4–6 days. That is fine — first exposure isn't consumption; re-encounter is the actual game, and "good-not-full" is the spec. The free-pool saturation card (§2.5) marks first-pass completion honestly. A typical free user's stream becomes majority-retired around day 17–25 — earlier than the 240-corpus model; gameplay §15's novelty targets relax pro rata (≥9 engaged days), and this earlier arrival is exactly why the 240 backfill is launch-blocking for v1.0. The majority-retired moment remains the honest saturation point the paywall doc's exhaustion card was designed for. Post-v1.0 cadence to stay ahead of power users: +20–30 cards/category/month.

---

## 7. First-session curation: the Opening Run

The first **15 draws are a fixed, hand-ordered sequence**, identical for every new user; the shuffle takes over at card 16. It is the trailer: every payoff in it is individually approved at "would you screenshot this?" level. The 15 are chosen last, at content freeze, by promoting the corpus's best — the slot constraints below are binding, the named cards are provisional picks.

**Binding qualities:**

1. **Card 1 is a near-certain win (≥85% expected) with a top-decile payoff.** The first flip must deliver verdict + gift within seconds of opening the app. *(Adjudicated against opening on a designed miss: too risky as the literal first impression; the miss comes two cards later.)*
2. **The first miss is designed, at slot 3** — a gimme-shaped misconception card where being wrong feels like being let in on something. A second engineered miss lands at slot 5. The user must learn by card 5 that missing costs nothing and pays a fact. This is the single most important framing the product makes: *wrong is where the good stuff is.*
3. **Session accuracy lands 70–80%**, engineered, not hoped. Below 70% reads as a failed quiz; above 85% is patronizing.
4. **All six categories appear** — the opening is the product's table of contents, and the shape of the free/locked deal is visible from the start (per the paywall doc's transparency principle). Exactly one card from each locked category; the rest from WORDS/MAPS.
5. **Locked-category cards in the Opening Run do NOT decrement preview pools.** Err generous: the counter promises 10 previews and the user gets 10. (Handshake to F/B.) Their card backs carry one mono metadata fact in the existing fact slot — *"WETWARE · locked shelf · 10 previews waiting"* (each card names its own category) — the shape of the deal stated as data, not pitch (adjudicated R4).
6. **Exactly one type-in, at slot 9: the potassium card, scripted cold** — the doc's own canonical card, a one-keystroke gimme that teaches the input affordance. No other cold type-ins exist anywhere in the product.
7. **First breather at slot 10**, a Mirror, so the user meets the voice: *"This card has no question. Enjoy the silence."*
8. **Zero school-smell**: no dates-as-answers, no "who wrote," no pure definitions, no D4, nothing requiring specialist priors.

**Provisional order:**

| # | Card | Role |
|---|---|---|
| 1 | WORDS — quarantine (D1) | The near-certain win; payoff sells the flip |
| 2 | MAPS — Vatican smallest country (D1) | Banked momentum; payoff: Central Park holds the whole country seven times over |
| 3 | MAPS — Canberra (D1-shaped misconception) | **The designed first miss** (~40% correct) |
| 4 | WORDS — salary/salt (D2) | Models disputed-fact honesty early |
| 5 | WETWARE — brain energy 20% (D3) | **Second engineered miss**; locked teaser; most pick 10% or 2% |
| 6 | TIMELINES — Oxford existed first (D2) | Locked teaser; 4-way comparative |
| 7 | WORDS — ampersand (D2) | Mid-run win |
| 8 | MAPS — Reno farthest west (D2) | Comparative-as-mc4; coin-flippy, miss pays off |
| 9 | MATTER — potassium, **type-in, scripted** (D1) | Locked teaser; input tutorial, one keystroke |
| 10 | **BREATHER** — Mirror | Teaches the mechanic inside the curated window |
| 11 | CONCEPTS — Goodhart (D2) | Locked teaser; the dev-catnip shelf shows itself |
| 12 | MAPS — France time zones (D3) | Likely miss with a detonating payoff |
| 13 | WORDS — decimate (D2) | Win with a dark payoff |
| 14 | MAPS — Africa vs. Greenland ~14× (D2) | Mercator payoff |
| 15 | WORDS — clue/clew (D2) | Ends on a win with the corpus's most charming payoff |

*(Cut from a prior proposal: making card 16 conditionally link to whichever card the user missed. Conditional logic inside a fixed sequence is over-engineering; the shuffle's elevated misconception weighting (§10) already produces the "reclaim" moment naturally next sitting.)*

**After slot 15** (adjudicated R4): one post-run interstitial card teaches the ritual — pin this tab, the keyboard hint, "works best living next to your agent." Voice writes it; ux gives it card grammar. It sits outside the run's 15 and outside content's corpus counts.

---

## 8. Preview pools (paywall handshake)

Per [paywall.md](paywall.md) (design-final): each locked category exposes **10 preview cards, one-time, lifetime, tap-initiated** — the storefront window. Content's obligations:

- Each locked category's preview pool is a **hand-picked, hand-ordered 10** — at v0.5, a curated subset of the category's 18 (R17) — assembled under Opening Run rules: first card is a win, one designed misconception miss inside the first five, every payoff screenshot-tier, no D4, at most one type-in-eligible card (which, per the promotion rule, will render as mc4 anyway on first encounters).
- Preview pool IDs live on the category record (§10) so the draw order is data, not code.
- Preview cards are real cards, full loop, and count fully toward streak/XP/combo/shuffle memory (paywall doc, binding). If the user subscribes later, that confidence history is waiting.
- *(Killed from a prior proposal: 15-card samplers that flow automatically into the free stream. Contradicts the design-final paywall mechanics — previews are user-initiated via the category tile, never pushed into the stream. The Opening Run's six-category sampler is the only exception, and it doesn't touch the pools.)*
- Default stream composition follows: the free stream draws from free categories (plus premium ones when the dev entitlement toggle is on); locked categories play only via their tiles.

---

## 9. Authoring pipeline

The discipline that lets seed content be mass-written without the quality bar slipping.

**Hard limits (machine-lintable, encode the popup constraint — R2's one budget table, owned by ux.md's rendering math, adopted verbatim here and in the tech validator):**

- Prompt ≤90 chars · options ≤36 (2-line tolerance) · payoff ≤140 hard / ≤110 target, one sentence · type-in answers ≤12 chars. The `typein.prompt` field counts as a prompt (≤90); `payoff2` counts as a payoff (≤140/≤110).
- Sentence case; numbers as numerals; zero exclamation marks anywhere in card content.
- Exactly 4 options, exactly 1 correct, no negated stems, no all/none-of-the-above.
- Length-parity check and numeric-spread check per §4, run per category batch.

**Authoring medium (A6):** quiz cards, breathers, and category records are authored as **TS files whose record shape is §10's canonical schema byte-for-byte** — the lints and the tech validator run on those records; no `cards.json` exists. `opening.json` is the single literal-JSON artifact and ships as-is.

**The ban list (auto-reject as true claims; debunking one is a legitimate card — being the app that gets these *right* is the brand):** 10%-of-your-brain · goldfish-3-second-memory · Great-Wall-visible-from-space · Eskimo-snow-words · lemming suicide · Einstein-failed-math · you-swallow-8-spiders · left/right-brained personalities · tongue taste-zone map · Napoleon-was-short · folk etymologies of any kind.

**Process:**

1. **Write in batches of 10–20 within one category/tag at a time** (distractor consistency requires neighborhood awareness).
2. **Draft ~250 to ship ~150** (v0.5, per R17; the v1.0 backfill drafts at the same ratio). A 40% kill rate is the floor, not a failure; the cull IS the quality system. Kills are silent; nobody defends a card.
3. **Two separate review passes**: (a) fact-check — every claim in answer *and* payoff verified against the `source` field; no source, no card; a wrong payoff is a brand wound; (b) payoff editorial — rubric §3 applied line by line, separately, because payoff quality is the product.
4. **The flip test, last:** read answer + payoff aloud in the tone of a tired developer between prompts. If the involuntary response isn't "huh," kill it. If it needs enthusiasm-acting to land, kill it.
5. **One fact per card.** No fact reused across cards; no payoff that is another card's prompt. If the payoff outshines the prompt, invert the card so the better fact becomes the flip.
6. **The 10-second read-aloud test:** prompt + options, spoken, under 10 seconds.
7. Opening Run and preview pools are assembled **after** the corpus exists, by promotion from the shipped corpus (~150 at v0.5). The `opener` flags (§10) are set at the same step, against a **hard minimum of 4 free-category openers (A15)**.
8. **The payoff2 pass, after the cull** (R17): mine the cutting-room floor for second-tier payoffs (`payoff2`, §10) — authored only where genuinely strong material exists, never padded to coverage. A weak payoff2 is worse than none; the re-encounter sub-line covers the gap.

---

## 10. Card schema (canonical — handshake to Workstream G)

```jsonc
// Quiz card record — the canonical shape. Authoring medium (A6): TS files whose
// record shape matches this schema byte-for-byte; no cards.json exists.
{
  "id": "words-014",            // category prefix + zero-padded ordinal
  "category": "words",          // words | maps | timelines | concepts | wetware | matter
  "difficulty": 2,              // 1..4 (§5) — authoring metadata, NOT a shuffle signal;
                                //   the ramp rides per-category authored order (§5's rule)
  "prompt": "…",                // ≤90 chars (R2)
  "options": ["…","…","…","…"], // exactly 4, each ≤36 chars (R2)
  "answerIndex": 0,
  "ordered": false,             // true → render options in given (ascending) order, no shuffle
  "payoff": "…",                // ≤140 chars hard / ≤110 target, mandatory
  "payoff2": null,              // null | "…" — optional second-tier payoff, same limits;
                                //   shown from the 2nd encounter onward (R17); authored only
                                //   where the cutting-room floor provides real material
  "misconception": false,       // true → a famous wrong belief is among the distractors
  "family": null,               // string | null — sibling-separation key (§ below)
  "opener": false,              // true → eligible for gameplay's warm-start curated-opener
                                //   pool (gameplay §6.4); ~6 cards corpus-wide (R9)
  "typein": null,               // null | { "prompt": null|"…", "answer": "K", "accept": ["k"] }
                                //   prompt:null → reuse mc4 prompt; non-null → inverted recall prompt (≤90)
  "tags": ["timezones"],
  "source": "…"                 // authoring-only; STRIPPED from the client bundle
}
// `opener` and `payoff2` default to false/null and may be omitted in authoring.

// Breather record — authored in TS likewise (A6); house-written only; no attribution field exists, by ruling (R15)
{ "id": "still-007", "kind": "rotator",  "text": "…" }   // kind: rotator | mirror

// Category record — authored in TS likewise (A6)
{
  "id": "wetware", "name": "WETWARE",
  "tier": "premium",            // free | premium (paywall doc contract)
  "accent": "--cat-wetware",    // CSS var (tech.md @theme); category→hue binding is §1's
                                //   table (wetware = plum); hue values are ux §6's slots
  "preview": ["wetware-003", "…"]   // exactly 10 ids, hand-ordered (locked categories only)
}

// opening.json — 15 ids in order; slot 10 is a breather id; slot 9 carries {"scriptedForm":"typein"}.
// Ships literally as JSON — the one exception to TS authoring (A6).
```

**The three shuffle signals content feeds Workstream B (its full obligation to the algorithm, no more):**

- `misconception` — a missed misconception card re-enters the pool at elevated weight: correcting a belief is worth more than teaching a fact, and the re-encounter is where the correction sticks. (Gameplay's `MISCONCEPTION_B1_PRIORITY` constant, per R16: missed misconception cards sort first among the within-box top-K.)
- `family` — sibling cards (two potassium cards; a clue/clew card and a Ship of Theseus card share `"family": "theseus"`) never surface within 5 draws of each other. Keys are global strings, so families work across categories. (Gameplay's `FAMILY_FLOOR = 5` hard constraint, per R16.)
- `opener` — flags the **curated warm-start pool, ~6 cards corpus-wide** (R9): gameplay §6.4 deals the first card of a new sitting as a gap-eligible B1 rematch if one exists, else a card from this pool. Selection criteria: a likely first-encounter win *or* a payoff that lands even on a miss; payoff fully self-contained (no adjacent-card context); mc4 (warm starts prefer recognition over recall); weighted toward free categories so the pool is reachable pre-subscription — **hard minimum: 4 free-category openers at corpus assembly (A15)**, a lintable floor, not a preference. This replaces any hidden-difficulty welcome-back manipulation — the pool is curation, disclosed here, not a per-user accuracy trick.

**`difficulty` is authoring metadata, not a shuffle signal** (gameplay §2.2/§16, adjudicated): no draw-time gates exist and no `DIFFICULTY_GATES` constant ships. The ramp rides authored order — §5's binding rule places D3 material past roughly the first 15 authored slots and D4 past roughly the first 40, per category; gameplay's B0 pick simply plays that sequence.

Plus the `typein` promotion rule (§2.3): render type-in iff `typein != null` and consecutive-correct streak ≥ 2; any miss demotes.

**`payoff2` is a render rule, not a shuffle signal** (R17): from a card's 2nd encounter onward, the flip shows `payoff2` where authored. Where absent, the reveal's sub-line carries re-encounter context instead — *"third meeting — it's yours now"* — voice writes 3–4 variants.

---

## 11. Exemplar cards — the quality bar (12)

Every card below passes the 10-second read-aloud test, the three-role distractor anatomy, all seven payoff requirements, and the honesty question. Anything weaker doesn't ship. Patterns demonstrated are noted.

```jsonc
[
  { // D1 gimme-shaped misconception — the designed-miss pattern; Opening Run slot 3
    "id": "maps-001", "category": "maps", "difficulty": 1,
    "prompt": "The capital of Australia is…",
    "options": ["Sydney", "Canberra", "Melbourne", "Perth"], "answerIndex": 1,
    "ordered": false, "payoff": "Purpose-built because Sydney and Melbourne couldn't stop fighting over it — the compromise was 'neither.'",
    "misconception": true, "family": null, "typein": null, "tags": ["capitals"],
    "source": "Seat of Government Act 1908; National Capital Authority (AU)"
  },
  { // comparative-as-mc4 (the Either/Or replacement pattern); warm-start opener — the miss pays off
    "id": "maps-002", "category": "maps", "difficulty": 2,
    "prompt": "Which of these cities is farthest west?",
    "options": ["Reno, Nevada", "Los Angeles", "San Diego", "Las Vegas"], "answerIndex": 0,
    "ordered": false, "payoff": "The coast bends hard east below San Francisco. Reno sits about 80 miles west of Los Angeles.",
    "misconception": true, "family": null, "opener": true, "typein": null, "tags": ["mental-map"],
    "source": "USGS coordinates: Reno 119.8°W, LA 118.2°W, San Diego 117.2°W, Las Vegas 115.1°W"
  },
  { // D1 carried by payoff; Opening Run slot 1; warm-start opener; payoff2 demo (R9, R17)
    "id": "words-001", "category": "words", "difficulty": 1,
    "prompt": "The word 'quarantine' literally means…",
    "options": ["forty days", "clean room", "four walls", "quiet place"], "answerIndex": 0,
    "ordered": false, "payoff": "Plague ships sat off Venice for quaranta giorni — forty days. The policy outlived the plague by centuries.",
    "payoff2": "Ragusa got there first in 1377 with thirty days — a trentino. Venice's forty had better branding.",
    "misconception": false, "family": null, "opener": true, "typein": null, "tags": ["etymology"],
    "source": "OED 'quarantine'; Venetian quarantena; 1377 Ragusa ordinance"
  },
  { // D4 from real competing theories — the only honest way to be hard
    "id": "words-002", "category": "words", "difficulty": 4,
    "prompt": "The most likely true origin of 'OK' is…",
    "options": ["A misspelling joke: 'oll korrect'", "Choctaw 'okeh'", "'Old Kinderhook'", "Telegraph shorthand"], "answerIndex": 0,
    "ordered": false, "payoff": "A Boston newspaper joke from 1839 that refused to die; Van Buren's 'Old Kinderhook' campaign gave it legs.",
    "misconception": false, "family": null, "typein": null, "tags": ["etymology"],
    "source": "Allen Walker Read, American Speech (1963–64)"
  },
  { // family + inverted type-in recall form; warm-start opener — the payoff lands either way
    "id": "words-003", "category": "words", "difficulty": 3,
    "prompt": "A 'clue' originally meant…",
    "options": ["a ball of thread", "a small key", "a whisper", "a footprint"], "answerIndex": 0,
    "ordered": false, "payoff": "A clew of yarn — the thread Ariadne gave Theseus to unspool through the Labyrinth. You still follow it.",
    "misconception": false, "family": "theseus", "opener": true,
    "typein": { "prompt": "Ariadne's thread through the Labyrinth — type the modern word for a piece of evidence", "answer": "clue", "accept": ["clue", "clew"] },
    "tags": ["etymology"], "source": "OED 'clew/clue'"
  },
  { // temporal collision, 4-way comparative; dates only in the payoff
    "id": "timelines-001", "category": "timelines", "difficulty": 2,
    "prompt": "Which of these existed first?",
    "options": ["Teaching at Oxford", "The Aztec Empire", "The Ottoman Empire", "The printing press"], "answerIndex": 0,
    "ordered": false, "payoff": "Oxford had been teaching for two centuries before the Ottomans, three before the Aztecs. 'Ancient' is mostly a feeling.",
    "misconception": false, "family": null, "typein": null, "tags": ["which-first"],
    "source": "Oxford teaching attested c.1096; Ottoman c.1299; Aztec Triple Alliance 1428; Gutenberg c.1440"
  },
  { // the genre's proven viral card, in mc4 form; warm-start opener — lands either way
    "id": "timelines-002", "category": "timelines", "difficulty": 3,
    "prompt": "Cleopatra lived closer in time to the Moon landing than to what?",
    "options": ["The Great Pyramid's construction", "The founding of Rome", "The first Olympic Games", "The Trojan War"], "answerIndex": 0,
    "ordered": false, "payoff": "The pyramid was already 2,500 years old when she saw it — antiquity had its own antiquity.",
    "misconception": false, "family": null, "opener": true, "typein": null, "tags": ["timescale"],
    "source": "Giza c.2560 BC; Cleopatra d.30 BC; Apollo 11 AD 1969"
  },
  { // concept–label binding; payoff lands it in the user's world
    "id": "concepts-001", "category": "concepts", "difficulty": 2,
    "prompt": "Goodhart's Law: when a measure becomes a target…",
    "options": ["it ceases to be a good measure", "it doubles in cost", "it becomes policy", "it reverts to the mean"], "answerIndex": 0,
    "ordered": false, "payoff": "Coined for 1970s British monetary policy. Now it explains every gamed KPI dashboard you've ever seen.",
    "misconception": false, "family": null, "typein": null, "tags": ["named-laws"],
    "source": "Goodhart 1975; Strathern 1997 phrasing"
  },
  { // payoff = the story behind the study, not the definition restated
    "id": "concepts-002", "category": "concepts", "difficulty": 2,
    "prompt": "The Dunning–Kruger effect: people with the least skill tend to…",
    "options": ["overrate their ability", "underrate their ability", "avoid feedback", "copy experts"], "answerIndex": 0,
    "ordered": false, "payoff": "The 1999 study was partly inspired by a bank robber who wore lemon juice on his face, certain it made him invisible to cameras.",
    "misconception": false, "family": null, "typein": null, "tags": ["biases"],
    "source": "Kruger & Dunning 1999; McArthur Wheeler case, Pittsburgh 1995"
  },
  { // magnitude + myth distractor; ordered numeric scale; Opening Run designed miss
    "id": "wetware-001", "category": "wetware", "difficulty": 3,
    "prompt": "Roughly how much of your resting energy does your brain burn?",
    "options": ["2%", "10%", "20%", "45%"], "answerIndex": 2,
    "ordered": true, "payoff": "Two percent of your mass, a fifth of the bill — and hard thinking barely moves it. The idle hum is the cost.",
    "misconception": true, "family": null, "typein": null, "tags": ["brain"],
    "source": "Raichle & Gusnard 2002, PNAS"
  },
  { // self-relevant mechanism; the payoff is the product; warm-start opener
    "id": "wetware-002", "category": "wetware", "difficulty": 2,
    "prompt": "About 3 times a second your eyes jump to a new target. During the jump, your brain…",
    "options": ["suppresses vision entirely", "sharpens edge contrast", "doubles the frame rate", "switches to one eye"], "answerIndex": 0,
    "ordered": false, "payoff": "Totaled up, you're blind for roughly 40 minutes a day; your brain just splices the footage and doesn't mention it.",
    "misconception": false, "family": null, "opener": true, "typein": null, "tags": ["perception"],
    "source": "Saccadic masking; Burr & Morrone, vision-science literature"
  },
  { // the doc's canonical card: mc4 base + type-in promotion; family key; warm-start opener
    "id": "matter-001", "category": "matter", "difficulty": 1,
    "prompt": "Chemical symbol for potassium?",
    "options": ["K", "P", "Po", "Pt"], "answerIndex": 0,
    "ordered": false, "payoff": "K is for kalium, from Arabic al-qalyah — plant ashes. 'Potash' is the same idea in English.",
    "misconception": false, "family": "potassium", "opener": true,
    "typein": { "prompt": null, "answer": "K", "accept": ["K"] },
    "tags": ["elements"], "source": "IUPAC; OED 'kalium', 'alkali', 'potash'"
  }
]
```

*(A thirteenth, for the D3 register in MATTER: "What color is a mirror, technically?" → "Faintly green" — payoff: "Glass reflects green light best. Face two mirrors together and the infinite tunnel slowly fades to green." It shows a D3 whose options are four colors and whose misconception distractor is "Silver.")*

Why these twelve set the bar: every payoff passes the retell test; the salary card (Opening Run slot 4) and OK card model disputed-fact honesty — the honesty IS the voice; Canberra shows the designed-miss pattern; Reno and Oxford show comparatives surviving the Either/Or kill; potassium and clue show the two type-in promotion shapes (same-prompt and inverted); the brain card shows myth-distractor + ordered numeric scale. Six carry the `opener` flag — quarantine, clue, Reno, Cleopatra, saccades, potassium — the warm-start pool's selection logic (likely win, or a payoff that lands even on a miss) made concrete; quarantine also demonstrates `payoff2`. All twelve pass the R2 budgets verbatim (prompt ≤90, option ≤36, payoff ≤140 hard). The potassium card is the whole architecture in miniature: a type-in whose payoff makes even a trivially easy answer worth flipping. In Phoebe, you never answer for the verdict — you answer for what comes after it.

---

## 12. What was deliberately cut (do not re-litigate)

| Cut | Why |
|---|---|
| Binary Either/Or format | 50% guess rate corrupts the confidence signal and forces per-format XP pricing; comparatives survive as mc4. |
| Frozen per-user option order | Users remember positions, not content — poisons the shuffle's signal. |
| 15-card locked-category samplers in the free stream | Contradicts the design-final paywall doc (10 one-time previews, tap-initiated, never pushed). |
| LEDGER / economics category | Weakest vein; best material absorbed into CONCEPTS and TIMELINES. |
| SYMBOLS as a standalone category | Monoculture; material distributed into MATTER and WORDS. |
| Foreign-language vocab decks | Homework-smell; breaks enrichment-not-education. Post-v1.0 question at most. |
| Joke distractors (even rationed) | A joke option is a free elimination — dishonestly easy. |
| Cold type-ins (beyond the one scripted potassium tutorial) | Recall is earned via promotion; never presented to a cold, tired brain. |
| Conditional card-16 "reclaim" linking | Over-engineering inside a fixed sequence; misconception re-weighting already produces the moment. |
| Chance-level (25%) difficulty cards | Homework wearing a costume. Floor is 30% expected-correct. |
| Quoted or attributed breathers | Borrowed authority breaks the voice; every drift is house-written (R15). No epigraphs, no famous names, no `attribution` field. |
| "Name the…" phrasing, naked-date answers, negated stems, all/none options | School-smell and cognitive load; banned corpus-wide. |

---

## 13. Handshakes to other workstreams

- **B (Gameplay economy):** consumes `misconception` (gameplay's `MISCONCEPTION_B1_PRIORITY`, R16 — missed misconception cards sort first among the within-box top-K), `family` (gameplay's `FAMILY_FLOOR = 5` hard separation, R16), `opener` (the warm-start curated pool, gameplay §6.4 — R9; hard minimum of 4 free-category openers at corpus assembly, A15), the type-in promotion rule (streak ≥2 promotes; miss demotes; modest XP bonus on promoted-correct — B prices it). **B does not consume `difficulty`** — gameplay §2.2/§16 declined the old D3-at-15 / D4-at-40 gate recommendation; no difficulty logic exists in the draw and no `DIFFICULTY_GATES` constant ships. The ramp is content's job: per §5's binding authoring rule, each category is ordered so D3 sits past roughly the first 15 authored slots and D4 past roughly the first 40; B's B0 pick plays that authored order as-is. Semi-retirement recommendation: 3 consecutive correct → long-tail weight. Drifts: zero XP, combo-transparent, cadence every 10–14 quiz cards, blind to performance, deferred while chain ≥4, never consecutive, none in the first 9 lifetime draws (R15). Saturation card (§2.5): fires at the first draw after every free-pool card has been met once — strict free-pool trigger, preview encounters never count (A16); one-time, persisted. Opening Run is a fixed pre-shuffle sequence. Opening Run locked-category cards do not decrement preview pools.
- **C (Mascot):** content accepts mascot.md §1/§12's one handoff: the **Audubon card** ships in the deck — the eastern phoebe was the first bird ever banded in North America (Audubon, 1804, silver thread on the leg, to see if she'd come back to the same perch the next year; she did — re-encounter as progression, the existence proof). **Assigned to TIMELINES and counted within its volume floor** (one of its 18 at v0.5, not an extra — A26); payoff written to §3's rubric, same lints, same cull exposure — it must earn its slot as a card, not a plaque. It is the product's only in-app lore drop; per the mute rule (voice §1) the app never names the mascot, so the card never says "that's her" — players connect it themselves.
- **D (Voice & copy):** voice budget — payoffs carry overt wryness at most 1-in-5; options never joke; drifts carry the heaviest voice load. The micro-label is "drift" (adjudicated, voice.md's name); D writes the first-drift teaching line, the saturation card's copy (its §5.10 line is the spine), and the 3–4 re-encounter sub-line variants used where `payoff2` is absent (R17). The §3 banned-phrase list ("Fun fact," exclamation marks, "Interestingly") is binding on all card-adjacent copy; §3 is the binding payoff rubric product-wide (R2).
- **E (UX/UI):** the char budgets (prompt ≤90 / option ≤36, 2-line tolerance / payoff ≤140 hard, ≤110 target / type-in ≤12) are R2's one table, owned by ux's 400×600 rendering math and adopted here verbatim — do not relax them. `ordered: true` cards render options ascending, unshuffled. Type-in rendering is E's: ux §3.2's single mono input spec governs (no answer-length cues; content supplies only the ≤12-char answer budget). Category chips must fit one mono-caps word at 400×600. The category→hue binding (§1: WORDS=ochre, MAPS=slate, TIMELINES=violet, CONCEPTS=teal, WETWARE=plum, MATTER=moss) is canonical — ux §6's slot table supplies the light/dark values and points here for assignment. Opening Run locked-card backs carry the R4 mono metadata fact in the existing fact slot.
- **F (Paywall):** free pair confirmed as WORDS + MAPS per §1 (paywall doc's provisional pick stands). Preview pools are content-curated, hand-ordered 10-card subsets per locked category (§8, R17). Opening Run locked-card backs state the deal as data ("WETWARE · locked shelf · 10 previews waiting", R4); the §2.5 saturation card informs about the locked shelves but never sells. Flags deferred until a color-capable surface exists.
- **G (Tech):** schema in §10 is canonical, including `opener` (R9) and `payoff2` (R17); the validator enforces the R2 limits. Authoring medium is TS files matching that schema byte-for-byte — no `cards.json` (A6). `source` is authoring-only and must be stripped from the client bundle. Category records carry `tier: 'free' | 'premium'`, an `accent` CSS-var name, and the `preview` id list; the `--cat-*` token values in tech's `@theme` fill from §1's category→hue mapping crossed with ux §6's light/dark slot values. Opening Run ships as data (`opening.json`), not code. Breather records have no `attribution` field (R15).

---

## 14. Changelog

- **2026-06-10 — reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md).**
  - **R2:** lint limits tightened to prompt ≤90 / option ≤36 (2-line tolerance) / payoff ≤140 hard, ≤110 target / type-in ≤12 (§2.1, §9, §13); §3 confirmed as the binding payoff rubric product-wide. All 12 exemplars re-linted; one fix: words-003's inverted type-in prompt trimmed from 96 to 85 chars.
  - **R4:** Opening Run locked-category card backs carry the mono metadata fact ("WETWARE · locked shelf · 10 previews waiting") in the existing fact slot; post-run ritual interstitial noted (§7).
  - **R9:** `opener` boolean added to the canonical schema (§10) for gameplay §6.4's warm-start curated pool; six exemplars flagged (quarantine, clue, Reno, Cleopatra, saccades, potassium) with selection criteria recorded.
  - **R15:** drift anatomy confirmed and made explicit — one line, "drift" micro-label as the only chrome, tap-anywhere, no flip/button/back face; cadence 10–14, blind to performance, deferred while chain ≥4; quoted/attributed breathers explicitly banned (§2.4, §12).
  - **R16:** the misconception and family signals annotated with gameplay's `MISCONCEPTION_B1_PRIORITY` and `FAMILY_FLOOR = 5` constants (§10, §13).
  - **R17:** volume staged — v0.5 ships ~150 quiz cards (40 WORDS / 40 MAPS / 18×4 locked), drafted at ~250; preview pools are hand-ordered subsets; 240 backfill recorded as launch-blocking for v1.0; `payoff2` field added to the schema (shown from 2nd encounter, authored where material exists), with re-encounter sub-line fallback (§6, §9, §10).
  - **R18.2:** free-pool saturation card defined as content's one system card type — trigger, one-time, information-not-promotion, voice owns copy (§2.5).
  - **Post-verification fix (difficulty gating):** gameplay §2.2/§16 **declined** §5's old D3-at-15 / D4-at-40 gate recommendation — no difficulty logic in the draw algorithm, no `DIFFICULTY_GATES` constant; the ramp rides authored order. §5, §10, and §13's B handshake now mirror the ruling: `difficulty` is authoring metadata, the shuffle signals are three (misconception, family, opener — §0 count updated), and §5 records the binding authoring rule — order each category so D3 material sits past roughly the first 15 authored slots and D4 past roughly the first 40.
  - **Post-verification fix (type-in rendering):** §2.3's old "answer-length slots in Spline Sans Mono" contradicted ux §3.2's single-input spec *and* leaked the answer's length (a difficulty-affecting cue). ux owns rendering: §2.3 and the §13 E-handshake now point to ux §3.2's input (single full-width mono input, 2px bottom border, block caret, `type it` placeholder — reveals nothing); content's only rendering-adjacent obligation is the ≤12-char answer budget.
  - **Post-verification fix (category→hue):** the circular delegation between §1 ("tokens are Workstream E's"), ux §6 ("hue assignment → Workstream A"), and tech's unfilled `--cat-*` stub is resolved by recording the binding once, in §1's table — WORDS=ochre, MAPS=slate, TIMELINES=violet, CONCEPTS=teal, WETWARE=plum, MATTER=moss (A's pick, E's values). §10's `accent` example and the §13 E/G handshakes now reference it; ux §6 and tech §2 should point here.
- **2026-06-10 — final pass per Addendum A** ([adjudications-2026-06-10.md](adjudications-2026-06-10.md)).
  - **A6:** all `cards.json` naming dropped — quiz cards, breathers, and category records are authored as TS files whose record shape is §10's canonical schema byte-for-byte; `opening.json` is the single literal-JSON artifact (§9 authoring-medium note, §10 schema comments, §13 G).
  - **A14:** §5 now states explicitly that the D3/D4 depth figures ("first ~15 / first ~40") count **answers including re-encounters**, not distinct cards — and notes the authored-order ramp satisfies that reading with margin.
  - **A15:** opener pool carries a **hard minimum of 4 free-category openers at corpus assembly** — recorded as a lintable floor (§9 step 7, §10 `opener` signal, §13 B).
  - **A16:** saturation trigger made strict — only free-pool cards count, **preview encounters never count**; the card body renders the actual locked-shelf count from data, never a hardcoded "four" (§2.5, §13 B).
  - **A26:** the **Audubon 1804 banding card** recorded as the handshake from mascot — new §13 C bullet; assigned to **TIMELINES**, counted **within its volume floor** (one of its 18 at v0.5), payoff held to §3's rubric and the standard cull.
  - **Confirmed in place, no changes needed:** §9's R2 lint limits (prompt ≤90 / option ≤36, 2-line tolerance / payoff ≤140 hard, ≤110 target / type-in ≤12); type-in rendering fully deferred to ux §3.2 with no answer-length cues anywhere (§2.3, §13 E); A10's reading (110 is a target, 140 the hard limit). All 12 exemplars re-linted by script and pass — three payoffs sit in the 110–140 band (timelines-001 at 119, concepts-002 at 127, wetware-002 at 114) and stand per A10.

---

*The standing test for every card, every payoff, every breather: is this honest? The standing bar: would a tired developer, mid-prompt, involuntarily say "huh"?*
