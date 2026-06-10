# Phoebe — Voice & Copy System (v0.5)

*Workstream D. Status: complete, implementation-ready. Reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md) — rulings R2, R3, R4, R6, R7, R8, R10, R14, R15, R17, R18, R20 applied, plus the final pass per Addendum A (A1, A9, A11, A13, A16, A19, A23). Other workstreams consume the naming and string pools defined here; §9 is the single glossary/display table for term ↔ on-screen rendering ↔ value source.*

---

## 1. The voice, in one paragraph

Phoebe talks like a smart friend who knows exactly how small this app is and likes it anyway. Deadpan, precise, warm underneath. It never inflates what's happening ("you answered a flashcard" is never "you crushed it"), never guilts you, and never asks for anything. The nihilism is seasoning — a dry acknowledgment that streaks are arbitrary and levels mean nothing — and the warmth is the dish: the cards wait for you, your misses come back, nothing here punishes you. If Co-star wrote push notifications while in a good mood and on your side, that's the register.

### The three registers

The single biggest threat to this voice at volume is bit-creep. To prevent it, the app speaks in exactly three registers, and they never blend:

| Register | Where | Personality level |
|---|---|---|
| **System voice** | All microcopy: verdict sub-lines, milestones, settings, notices | Full personality, rationed (see §8) |
| **Card voice** | Question stems, answer options | Zero personality. Clear, neutral, no jokes in questions ever |
| **Payoff voice** | The one-line reveal after the flip | Wit through *fact selection*, not phrasing. The world is interesting; the writer stays out of the way |

The mascot is **mute**. Copy never speaks as the mascot, never quotes it, never narrates its feelings ("Pip is so proud of you" is banned). It reacts visually; words are the system's job. This keeps the registers clean and protects both the mascot and the voice.

---

## 2. Tone guide — five rules

### Rule 1 — Deadpan over peppy

The flip is the dopamine; the copy is the straight man. Excitement is conveyed by brevity and timing, never by punctuation or adjectives.

- **Do:** `RIGHT.`
- **Don't:** `Awesome!! You nailed it! 🎉`

### Rule 2 — Honest about smallness

Never inflate what phoebe is or what the user did. The brand promise is literally "your brain won't rot" — undersell and overdeliver, every line.

- **Do:** `Level 9. Means nothing. Yours anyway.`
- **Don't:** `You're making incredible progress on your learning journey!`

### Rule 3 — Failure is logistics, not judgment

A wrong answer is the deck doing its job. The system absorbs the miss ("it'll come back") instead of evaluating the user ("don't worry, you'll get it!"). No consolation, no pity — just the mechanism, stated kindly.

- **Do:** `Missed. The deck remembers.`
- **Don't:** `Oops! Don't give up — you've got this!`

### Rule 4 — Nihilism is seasoning, warmth is the dish

Every dark joke must land soft. The pattern is always *deflate the construct, affirm the person*: the streak is arbitrary → but it's yours; the level means nothing → but you felt something, and that's allowed. Never the reverse, and never darkness with no floor under it.

- **Do:** `Day 9. Streaks are a construct. This one's yours, though.`
- **Don't:** `Day 9. None of this matters and neither do you.`

### Rule 5 — Never assign homework

Zero leave-penalty is a locked mechanic; the copy must honor it. No urging, no "keep going," no "come back soon," no FOMO, no guilt about absence or broken streaks. The user owes phoebe nothing, and phoebe says so out loud when relevant.

- **Do:** `Leave whenever. Nothing bad happens here.`
- **Don't:** `Don't break your streak! Just 3 more cards to hit your daily goal!`

---

## 3. Mechanic naming

Brand where it adds warmth; stay plain where legibility wins. Plainness is itself a brand statement here — a self-aware app does not rename "streak" to "Flame Crystals." Rendering details for every term live in the §9 glossary table; values always come from gameplay.md.

| Mechanic | In-app name | Display grammar | Why |
|---|---|---|---|
| XP | **sparks** | stream: bare mono tick `+12` — the word never appears in the loop. `sparks` (lowercase, plural) speaks only in the Ledger level row's to-next fraction and on the level-up card | Neurons firing. Small, warm, monochrome-compatible. Rationed per R6: numbers in the stream, the noun only at rare moments |
| Levels | **level** | `Level 9.` headline on the level-up card · Ledger row `level 9` | Deliberately plain. The joke is in the level-up copy, not the name |
| Streak | **streak**, displayed as days | `day 12` micro mono stamp, first card back of the day · menu footnote · Ledger row | Universally legible; the voice treats it with gentle irony instead of rebranding it |
| Combo | **chain** | stream: `×7` bare mono counter at the perch rail's right end, visible at ×3+ — the word appears only in milestone lines and the Ledger (`best chain`) | Sharp, monochrome, one syllable. ("Run" is banned — collides with roguelike connotations we explicitly rejected) |
| Reclaim | **reclaim** / stamp **RECLAIMED.** | fixed verdict stamp + rotating sub-line | The dignified word for the core progression beat: a card you missed, now yours |
| Recover | **recover** / stamp **RECOVERED.** | fixed verdict stamp + rotating sub-line (§5.4) | Same-sitting flavor, lighter on purpose (gameplay §6). The fourth fixed stamp (A1 — gameplay §6.2 outranks R7's non-exhaustive list) |
| Breather cards | **drift** | micro-label `drift` (mono, small) — the card's only chrome | A card that asks nothing. Oblique Strategies lineage |
| Stats page | **Ledger** | menu row `LEDGER` · page title `Ledger` | An accounting of brain maintenance. Slightly nihilistic, instantly legible, mono-native |
| The card stream | **the deck** | `the deck remembers` | Never "your queue," "session," or "lesson" |
| Paid tier | **Full Deck** | pricing-card header `FULL DECK` · sentence copy `Full Deck` | paywall.md canon (R6). "plus" survives only as an internal plan-enum — never user-facing. Never "Premium," "Pro," or "Unlimited" |

Usage rules: mechanic names are lowercase in running copy and data labels (`sparks`, `day 12`, `drift`). `Level {n}.` opens its line in sentence case. Verdict stamps render UPPERCASE mono — chrome, per the case law in §8. Never pluralize or verb "Full Deck."

---

## 4. The wordmark

**Standalone lockup:** `phoebe.` — lowercase, Spline Sans Mono, regular (400) weight, terminal period, tracking +2%. The period is the mark: a complete sentence, one thought, done. **Used everywhere the brand speaks — including the cold open and the menu header** (R6), plus the about screen, the copy-card snippet, and any splash/empty surface.

Rules:

- Always lowercase mono in-app, including mid-sentence when the app refers to itself: "phoebe is free where it counts."
- The terminal period belongs to the standalone lockup only — never mid-sentence ("phoebe. is free" is wrong).
- In external prose (docs, store listings, press), standard capitalization: "Phoebe."
- Never bold, never all-caps, never italic, never with an exclamation mark, never adjacent to emoji.
- The paid tier is **Full Deck** (paywall.md canon). It renders `FULL DECK` as the pricing-card header (uppercase mono chrome) and `Full Deck` inside sentence-shaped copy (the Settings row). There is no `phoebe+` lockup; "plus" exists only as an internal plan-enum.

**Brand lore (free gift, use sparingly):** the eastern phoebe is a small, plain, gray-brown bird that perches quietly, watches, and sings its own name — *fee-bee*. A self-naming bird for a self-aware app, small and unflashy, observing you while you work. This is canon for the mascot workstream to take or leave; the copy system never explains the joke in-app.

---

## 5. Microcopy inventory (v0.5, complete)

All strings final unless marked with a consuming workstream. Template variables in `{braces}`. Rotation mechanics in §8. Character budgets per the §8 table (R2).

### 5.1 First run — cold open + Opening Run captions

The first session is content.md's 15-card Opening Run (canonical per R4). There is no swipe-through tour and **no category picker** — per-category toggles do not exist in v0.5. ux.md owns the caption choreography and staged mascot entrance; voice owns the strings.

**Cold open card** (first launch only, card grammar):

> `phoebe.`
> Flashcards for while the machines think.
> You probably won't learn much. Your brain won't rot, though.
>
> [ `Draw a card` ]

"Draw" is the app's primary verb everywhere — never "Start," "Play," "Begin," or "Study."

**Opening Run captions** (micro mono, ≤70 chars, each appears once per profile, ever):

| Slot | Caption |
|---|---|
| Card 1, under the options | `tap one. or press 1–4.` |
| Card 1, under the payoff | `that's the whole game.` |
| Mascot/combo entrance (slot 3–4, ux choreography) | `it counts. quietly.` |

The loop's other lessons are taught in place: the designed first miss carries the first-miss override (§5.3), the scripted type-in teaches the input, the first drift teaches drifts (§5.10). Opening Run locked-category card backs carry one mono metadata fact in the existing fact slot: `WETWARE · locked shelf · 10 previews waiting` (does not decrement pools, per content.md).

### 5.2 The ritual interstitial (post-Opening-Run, once ever)

After slot 15, one interstitial card teaches the ritual (R4). System-card sub-grammar (ux §11): no action button — advance = tap anywhere. All lines ≤70 chars:

> **That's the opening hand.**
> Pin this tab. phoebe works best living next to your agent.
> Answer with 1–4. Space flips. Esc for the menu.

### 5.3 Verdicts — fixed stamps, rotating sub-lines

The stamp slot is **fixed** (R7, completed by A1): `RIGHT.` / `NOT QUITE.` / `RECLAIMED.` / `RECOVERED.` — exactly four, UPPERCASE mono, ≤18 chars, never rotating. (Same-sitting recovers stamp `RECOVERED.` — see §5.4.) Personality lives in the **sub-line** under the stamp: ≤40 chars, rotating per §8 (70% plain / 30% witty, no immediate repeats, never two witty in a row). **Plain-tier rendering, ratified (A11):** for the ordinary verdicts the plain tier renders as the bare stamp — no sub-line; the witty tier supplies one; the 70/30 weighting applies at the draw level. The one-time first-ever-miss teaching override is licensed as the single exception permitted to exceed 40 chars (the shipped string fits the budget anyway). When more than one line qualifies for the sub-line slot on a single flip, the §8 arbitration order decides; exactly one renders.

**Correct — stamp `RIGHT.`** Witty sub-line pool:
1. `Still in there.`
2. `Your neurons showed up.`
3. `The brain remains undefeated.`
4. `Clean.`
5. `Like you never forgot it.`

First-ever correct (one-time override sub-line): `First of many, statistically.`

Type-in near-miss accepted (fuzzy match, workstream B) sub-line: `Close enough. We're not monsters.`

**Wrong — stamp `NOT QUITE.`** The correct answer is highlighted and the payoff still shows — the sub-line never moralizes. Witty sub-line pool:
1. `Wrong, which is how this works.`
2. `Missed. The deck remembers.`
3. `It'll come back around.`
4. `Not yet yours.`
5. `New to you. Noted.`
6. `You didn't know that. Now you do.`

First-ever miss (one-time override sub-line, teaches the core mechanic in context): `It'll come back until it's yours.`

**Type-in give-up (R14):** a small text button under the input — `Reveal (counts as a miss)` — the honesty is the affordance. Submitting empty performs the same action: the card flips, counts as a miss. No card may trap the user. Input placeholder: `type it` (lowercase, mono).

### 5.4 Reclaim & Recover

**Stamp: `RECLAIMED.`** (fixed; the sub-line rotates). The XP tick renders the full stacked amount (e.g. `+25`). Sub-line pool (all-personality; rare event, earns it):
1. `Wrong then. Right now.`
2. `You missed this once. Not today.`
3. `Second encounter, better outcome.`
4. `It came back. You were ready.`
5. `This is the whole system, working.`

**Stamp: `RECOVERED.`** (same-sitting, gameplay §6 — lighter on purpose; the fourth fixed stamp per A1). The XP tick renders the full stacked amount (`+15`). Sub-line pool (all-personality, cycles without immediate repeat per §8; all ≤40 chars):
1. `Missed it five cards ago. Not anymore.`
2. `Short-term memory: confirmed.`
3. `Caught it on the rebound.`
4. `That one barely left.`

**Settled** (first time a card reaches B4 — quiet one-liner with the settle bonus tick, occupying the verdict sub-line slot per §8 arbitration): `Yours now. It'll come back anyway.`

### 5.5 Re-encounter context sub-lines (R17)

On re-encounters (card seen ≥2 times) where the card has no authored `payoff2`, the reveal's sub-line carries meeting context instead of a verdict-pool pick. Rotates without immediate repeat; ≤40 chars. In the §8 sub-line arbitration order it yields to everything except the ordinary witty/plain rotation, which it outranks.

1. `Second meeting. Sticking already.`
2. `Third meeting — it's yours now.`
3. `You two have met before.`
4. `Fourth time. Old friends by now.`

### 5.6 Chain milestones

Thresholds 5 / 10 / 20 / 50 / 100 (gameplay config; R11). One line, shown briefly, never blocking. It competes for the verdict sub-line slot and yields per the §8 arbitration order (skipped, not deferred, when outranked).

| Threshold | Line |
|---|---|
| 5 | `Five straight.` |
| 10 | `Ten in a row. Quietly impressive.` |
| 20 | `Twenty. Suspiciously good.` |
| 50 | `Fifty. We didn't plan copy for this.` |
| 100+ / fallback | `{n} in a row. Carry on.` |

**Chain break: no copy. Ever.** The counter fades silently (`CHAIN_FADE_MS`); the best chain lives in the Ledger. Commenting on a broken chain — even kindly — violates Rule 5. This is a design decision, not an omission.

Stream rendering: `×{n}` bare mono counter at the perch rail's right end, visible only at ×3 and above (comboShowAt = 3). The word "chain" never appears in stream chrome.

### 5.7 Level-up

Dealt as a card in the stream (one card grammar). Headline: `Level {n}.` plus the level title and one stat-snapshot line in mono (`Since level 7: 213 cards, 41 reclaims, best chain ×11.` — "run" is banned per §3; tech's internal `longestRun` field name is not user-facing and may stay). This card and the Ledger are the only places the word `sparks` may appear (R6).

Sub-line pool (all-personality):
1. `The number went up. You're allowed to feel something.`
2. `Means nothing. Yours anyway.`
3. `Promoted. The pay stays the same.`
4. `Quiet, internal fireworks.`
5. `Less rot than yesterday. Officially.`

Titles 1–20 per gameplay §5.2 (adopted as final for v0.5). Past 20, a procedural title every 5 levels under the mono-voice rule (R18) — so infinite progression never visibly thins. **Ratified as final for v0.5 (A9):** the deterministic lowercase-mono template `maintained x{k}`, where `{k}` counts the five-level blocks past 20 — L25 `maintained x1` · L30 `maintained x2` · L50 `maintained x6`. Maintenance was always the whole job; the title finally admits it.

### 5.8 Streak

Weekend-aware and disclosed (R10): Saturday/Sunday absences never break the streak, plus one automatic grace per rolling 7 weekdays. Stream presence is exactly one thing: the `day {n}` stamp in micro mono on the **first card back of each day** — never persistent chrome, never a blocking screen.

Day-stamp sub-line pool (rides the stamp, at most once per day):
1. `Showed up again. That's most of it.`
2. `Habit or affection. Either counts.`
3. `Streaks are a construct. This one's yours, though.`

Day 1, fresh user: `day 1` (no sub-line; it hasn't earned a joke yet).

Grace disclosure (one-time, after a bridged weekday, with the day stamp):
> `Yesterday didn't happen. We assume you had a life.`
> `Once a week — that's the arrangement.`

**Streak reset is silent** (R10: no funeral, break is silent). No reset copy exists; the stamp simply reads `day 1` again. There is no streak-loss warning, no "streak at risk" state, no freeze/repair mechanic, and no copy that anticipates loss. Locked decision.

Ledger footnotes (the disclosure lives where the number lives — see §5.18):
- `Weekends don't count against you. This is a work app; Saturday is none of our business.`
- `One free missed weekday per week. Not purchasable. Not a product.`

Menu footnote format (R10; the menu is the entry surface): `day 12 · lvl 7 · 3 rematches waiting`

### 5.9 Long-absence return (welcome-back card)

If dealt, a non-quiz card in card grammar **before the first draw** (R9), shown once after a gap, then gone. The absence count renders as quiet system copy, never an accusation.

7–29 days:
1. `{n} days. The deck kept your seat.`
2. `You came back unprompted. The best kind.`

30+ days:
1. `It's been a while. Everything you forgot is still here.`
2. `Welcome back. Nothing happened. That's the point.`

### 5.10 Drift cards (breathers)

Bare anatomy (R15): one line on an empty card, micro-label `drift` as the only chrome, **tap anywhere to continue — no flip, no button, no back face**. No options, no verdict, no sparks.

The **first-ever drift** carries one teaching line, then silence forever:

> `No answer needed. Tap anywhere to carry on.`

There are no rotating framing lines. Cadence is workstream B's (10–14, blind to performance, deferred while chain ≥4). Drift *content* belongs to workstream A — house-written only; quoted or attributed lines are banned (R15). These exemplars set the bar:
- `Name something you believed five years ago.`
- `The hardest part of most problems is saying them out loud.`
- `You're waiting on a machine right now. It's also waiting on you.`

### 5.11 Copy-card affordance (R18)

A small mono text label on the card back: `copy`. Tapping copies a clean text snippet — no scores, no streaks, no links. The retell impulse gets a button. Snippet template:

```
{prompt}
{answer}

{payoff}

phoebe.
```

### 5.12 Free-pool saturation card (R18, one-time)

Dealt into the stream once, when every free card has been met at least once — the strict free-pool trigger; previews don't count toward it (A16). States the fact, explains the re-encounter game, notes the locked shelves exist — information, not promotion. System-card sub-grammar (ux §11): no action button — advance = tap anywhere:

> **You've met every card here once. Now the real game starts.**
> From here the deck cycles back what you half-know until it's settled.
> `{n}` locked shelves also exist. Information, not a pitch.

`{n}` is the live locked-shelf count rendered from data at display time — never hardcoded (A16). It renders as a lowercase word for values under ten (formatting law 4 — rhythm wants it: "Four locked shelves also exist." when `{n}` = 4).

### 5.13 Day-14 export reminder card (R18, one-time)

Surfaces the existing JSON export. System-card sub-grammar (ux §11): one option-row-styled action only; tap anywhere else continues:

> **Your progress lives in this browser.**
> Browsers forget. Here's a copy, yours to keep.
>
> [ `Export JSON` ]

### 5.14 Empty states & stream notices

| State | Copy |
|---|---|
| Ledger, no data | `Zero cards answered. A perfect record, technically.` |
| Generic error | `Something broke. The app, not you.` + button `Try again` |
| Loading (if ever visible) | `Shuffling.` |

*(Deleted per R4: the "all categories off" state — per-category toggles do not exist in v0.5. The fresh-cards-exhausted line is now the saturation card, §5.12.)*

**Leave-nudge card** (quiz card 30 of a sitting, once per sitting, dismissible; card grammar per ux §11):
> `Card 30. Your agent is probably done.`
> `Go look — we're not going anywhere. That's the whole point of us.`

**Fallback-repeat notice** (shown once, ever, if the shuffle degrades to round-robin): `You've settled most of this. Cards will repeat. That's the deal.`

**First-pin line** (one-time, on first Focus pin; rewritten per R20 — no flag deck exists in v0.5): `Just {CATEGORY}, then. The other facts will wait. They're patient.`

### 5.15 Menu

Full-screen overlay. Header: the wordmark `phoebe.` — lowercase mono, per §4 (R6). Rows in UPPERCASE mono (chrome): `CATEGORIES` · `LEDGER` · `SETTINGS` (· `DEV` when flagged). Footnote, t-data, no CTAs ever:

> `day 12 · lvl 7 · 3 rematches waiting`

The rematch count is the open loop, stated without urgency (gameplay §6.3). Omit any segment that is zero.

### 5.16 Settings

Title: `Settings`. Sentence case labels, deadpan function, sub-labels in muted type.

| Label | Sub-label / values |
|---|---|
| `Appearance` | `Light · Dark · System` |
| `Sound` | `Off. Small noises when cards move, eventually.` (v0.5 stub) |
| `Reduce motion` | `Flips become fades.` |
| `Full Deck` | `You have 2 of 6 categories · $4/mo` → opens the pricing card |
| `Export JSON` | `Your progress, yours to keep.` |
| `About` | `phoebe v0.5. Made for the minutes between prompts.` |
| `Erase everything` | danger row, bottom |

*(Deleted per R4: the `Categories` row — there are no per-category toggles in v0.5; the Categories page handles focus play.)*

Erase confirm dialog:
> **Erase everything?**
> Progress, streak, history — gone. The cards will meet you as a stranger.
> [ `Erase` ] [ `Never mind` ]

(The word "sparks" stays out of this dialog — R6 confines it to the Ledger level row and the level-up card.)

Dev section (v0.5 only): header `dev`, sub-line `You shouldn't be here unless you built this.` Control labels (functional, no jokes — dev tools earn trust by being boring): `Reset progress`, `Reseed deck`, `Force level-up`, `Set streak day`, `Show shuffle weights`.

### 5.17 Locked categories & the exhaustion paywall card

paywall.md governs the mechanics (R8). **There is no sheet, no interstitial.** Locked tiles show the lock glyph + mono preview counter only: `10 previews` (post-exhaustion: `0 previews · full deck`). Tapping a locked tile deals a preview card immediately; the card is the pitch. During preview play the card's top-right fact slot reads `7 of 10` — a fact, not a threat.

**The paywall card** (after the 10th preview's flip; then user-initiated only). It is built in the one card grammar and it flips. Front (paywall.md §4 canon — three lines, final copy, no pitch slot):

> That was the last free card in WETWARE.
> All ten. You read every one. We respect that.
> *(flip for the part where we ask for money)*

Back — the `FULL DECK` pricing block (paywall.md canon) plus actions:

> **FULL DECK**
> Every category. Every card we ever write. Custom decks, when they exist.
>
> No ads. No data harvesting. No hearts, no gems, no buying your streak back. The four dollars is the whole business model.
>
> You still won't learn much. But your brain won't rot, and ours gets to keep writing.
>
> [ `Unlock — $4/mo · $24/yr · $72 once` ]
> [ `Keep playing free` ] — your two categories aren't going anywhere.

One honesty line rides the back face, rotating (relocated here from the deleted locked-tile sheet, per R8):
1. `phoebe is free where it counts. This part keeps the lights on.`
2. `Two shelves are free forever. This one pays the rent.` (A19 — the fact is fixed; the old "most of the deck is free" claim was false at v0.5 volumes)
3. `We could call it premium. It's just more cards, for money.`

v0.5 only — `Unlock` flips the card once more to the dev-honest face (paywall.md canon):
> v0.5 — we don't take money yet. There's a switch in dev settings that pretends you paid. Use it guilt-free.

The paywall never fakes urgency, never says "unlock your potential," and never counts down.

### 5.18 Ledger

Title: `Ledger` (the page name everywhere, R3). Row labels lowercase mono; values Spline Sans Mono. gameplay §8 governs the contents; hierarchy per R3 — **Reclaimed is the headline, above level and streak.** No accuracy %, no days-with-phoebe, no calendars, no time-spent.

```
reclaimed         118        ← headline stat, huge numeral
                  Facts that got away, then didn't.

level             9 · Fact-Adjacent
                  ▓▓▓▓▓░░░░░ 728/1,360 sparks   ← hairline tick to next
streak            day 12 · best 23

[deck shape — confidence spectrum, whole deck + per category]
▪ WORDS           settled 31 / 40 · met 40 / 40
▪ MAPS            settled 22 / 40 · met 38 / 40
▪ TIMELINES       settled 6 / 18 · met 17 / 18
…                 (a still-locked shelf's row renders `3 previews left` instead)

cards met         137
answers           1,482
settled           62
best chain        19
rematches         3 waiting               ← tap starts the stream
shuffle           confidence-weighted. Based on science™.
```

Example numbers are internally consistent on purpose and must stay that way: **cards met can never exceed answers or the corpus size** (~150 at v0.5; shelf denominators are R17's real volumes — 40 free shelves, 18 locked), settled never exceeds met, and the whole-deck rows reconcile with the per-shelf rows. The level-row fraction is **into/needed** (binding format, defined once in §9): sparks earned within the current level over sparks needed to reach the next — tech's `levelProgress` `{into, needed}` — never cumulative thresholds. Level 9 spans 5,120→6,480 cumulative (gameplay §5.1), so its span is 1,360 and `728/1,360 sparks` puts the bar at ~54%. Per-category completion numerals (`settled 31 / 40`, `met 40 / 40`) are honest collector fuel and appear on Ledger rows and category tiles (R3). "Based on science™" appears exactly once in the app — on the shuffle row, ™ always attached, visibly tongue-in-cheek.

Streak footnotes (small muted type, by the streak row):
> `Weekends don't count against you. This is a work app; Saturday is none of our business.`
> `One free missed weekday per week. Not purchasable. Not a product.`

Footer — gameplay's refusal list, verbatim (R3):

> *"Things we don't track: time spent here, your accuracy percentage, how fast you answer, how you compare to anyone. It's your brain, not a quarterly review."*
> `All numbers real. Meaning optional.`

The closing micro-line beneath the refusal list stays (A13).

---

## 6. Payoff lines — pointer + register

**The binding payoff rubric is [content.md](content.md) §3.** Budgets, additivity, specificity, sourcing, the retell test, the wryness ceiling — all owned there; this doc adds nothing to the rules and deletes nothing from them. (The former ≤90 cap here is deleted per R2; the budget is content's: ≤140 hard / ≤110 target.)

What voice still owns is the **register**:

- **Payoff voice, not system voice.** Wit comes from picking the surprising true thing, not from phrasing jokes. The writer stays out of the way; the world is the comedian.
- **Deadpan delivery.** No exclamation marks. A payoff should survive being read aloud in a completely flat voice.
- **No moralizing, no application.** Never "so next time you…" — phoebe doesn't assign homework, including intellectual homework.
- **Works on both verdicts.** The same payoff shows whether the user was right or wrong; never presume either.

---

## 7. What the voice never does

The don't-list. These are hard bans, not style preferences:

- **Never exclaims.** Zero exclamation marks in system copy. No emoji, no emoticons, no confetti language.
- **Never guilts or urges.** No "don't break your streak," "you're falling behind," "come back soon," "almost at your goal." No goal language at all.
- **Never flatters.** "Genius," "rockstar," "crushing it," "amazing work" are banned. The ceiling of praise is `Quietly impressive.`
- **Never fakes urgency or scarcity.** No countdowns, no "limited time," no "only today." (Also banned mechanically — no timers is a locked decision.)
- **Never punches at the user.** Jokes land on phoebe itself, on the constructs (streaks, levels), or on the universe. The user's wrong answer is never the punchline.
- **Never claims outcomes.** No "boost your memory," "scientifically proven," "get smarter." "Based on science™" appears exactly once — on the Ledger's shuffle row — ™ always attached, visibly tongue-in-cheek.
- **Never does corporate-cute.** No "Oopsie!", no "We're working hard behind the scenes!", no apology theater.
- **Never pet-names the user.** No "champ," "buddy," "friend." Phoebe doesn't name the user at all; "you" is enough.
- **Never says "journey."** Also banned: "unlock your potential," "level up your life," "bite-sized learning," "daily dose."
- **Never voices the mascot.** It is mute. No speech bubbles, no narrated feelings.
- **Never stacks bits.** Maximum one joke per screen; most screens carry zero. Deadpan that never breaks is the whole trick.
- **Never says goodbye.** No exit screens, no "see you tomorrow," no session summaries on leave. The stream has no end; leaving is not an event.

---

## 8. Rotation, frequency, and formatting laws

### Personality budget

Verdicts appear hundreds of times per week; rare events appear rarely. Personality is rationed accordingly:

- **Verdict sub-lines:** 70% plain / 30% witty, applied at the draw level (A11). For RIGHT. and NOT QUITE., "plain" renders as the bare stamp — no sub-line; witty draws supply one. Never the same string twice in a row; never two witty picks in a row. Uniform random within tier.
- **Rare-event pools** (reclaim, recover, level-up, day stamp, return, re-encounter context): all-personality, cycle without immediate repeat.
- **One-time overrides and one-time cards** (first correct, first miss, first drift teaching line, ritual interstitial, saturation card, export reminder, grace disclosure, first-pin, fallback notice) fire once per profile, ever, then retire.
- Pools are string arrays keyed `{event}.{tier}[]` with `{braces}` template vars — workstream G stores them as data, not literals, so content can grow without code changes.

### Sub-line slot arbitration (one line per flip)

The verdict sub-line slot renders **at most one line per flip**. Several candidates can qualify at once (e.g. a settle on a re-encounter that also hits a chain milestone); the highest-ranked wins and the rest are **skipped — never queued, never stacked**:

1. One-time overrides (first-ever correct, first-ever miss — §5.3)
2. The reclaim and recover sub-line pools (§5.4 — stamps `RECLAIMED.` and `RECOVERED.`)
3. The settled one-liner (§5.4)
4. Chain milestone lines (§5.6)
5. The type-in near-miss line (§5.3)
6. Re-encounter context sub-lines (§5.5)
7. Ordinary witty/plain verdict rotation (70/30, above)

The `day {n}` stamp and its rider (§5.8) live in their own micro-mono slot on the card back and never compete for the verdict sub-line. ux.md §3.3 renders this order; it is the single arbitration source for workstream G.

### Character budgets (R2 — one table, owned by ux.md's rendering math; adopted verbatim)

| Element | Budget |
|---|---|
| prompt | ≤90 chars |
| option | ≤36 chars (2-line tolerance) |
| payoff | ≤140 hard / ≤110 target |
| type-in answer | ≤12 chars |
| verdict stamp | ≤18 chars |
| verdict sub-line | ≤40 chars |
| other sub-lines | ≤60 chars |
| onboarding captions | ≤70 chars |

ux.md holds the 400×600 fit proof for these numbers; content.md §9 lints and the tech validator adopt them verbatim. Every string in this doc complies.

### Formatting laws (apply to every string in this doc)

1. **Case law (amended per R6).** Sentence case for everything sentence-shaped — sub-lines, settings labels, buttons, prose. **UPPERCASE mono is licensed for chrome only:** verdict stamps (`RIGHT.`), category chips (`WETWARE`), menu rows (`LEDGER`), section labels, and the `FULL DECK` pricing header. Lowercase mono for data and metadata: `day 12`, `×7`, `+12`, `drift`, `7 of 10`, captions, the wordmark.
2. **Periods are the brand's punctuation.** Full sentences end with one, including the stamps (`RIGHT.`). The period is the calm.
3. **No exclamation marks. No ellipses.** Question marks only in actual questions and confirm dialogs. Em-dash allowed, max one per line.
4. **Numbers render in Spline Sans Mono.** Digits for all stats and counts; comma thousands separator. Words allowed for numbers under ten inside prose lines when rhythm wants it (`Five straight.`).
5. **Line budgets:** the R2 table above. Popup-portability is a locked constraint.
6. **Dates:** relative under 7 days (`3 days ago`), then `May 3`.

### Handoffs

- **Workstream A (content):** content.md §3 is the binding payoff rubric (§6 here is register only); card-voice register (§1); drift content house-written only.
- **Workstream B (economy):** chain milestone thresholds and near-miss matching trigger the strings in §5.3–5.6; chain break and streak reset are silent by design; weekend-aware streak and grace per R10.
- **Workstream C (mascot):** mascot is mute (§1); eastern-phoebe lore (§4) available as concept fuel.
- **Workstream E (UX/UI):** the R2 budget table (ux owns the fit proof); stamp/sub-line anatomy; case law; perch-rail chain rendering; `Draw` as the universal primary verb; card grammar for every special beat in §5 (ux §11 lists them exhaustively).
- **Workstream F (paywall):** offer name **Full Deck**; paywall card copy is paywall.md canon; the rotating honesty lines (§5.17) ride its back face; no sheet, no interstitial.
- **Workstream G (tech):** string pools as data with rotation rules (§8); one-time override flags persisted per profile; copy-card snippet template (§5.11); `plus` only as plan-enum.

---

## 9. Glossary / display table (R6 + R20 — the single source for term ↔ on-screen rendering ↔ value source)

| Term | On-screen rendering | Value source |
|---|---|---|
| **sparks** (XP) | stream: bare mono tick `+12` on the card back (reclaims show the full stacked amount, e.g. `+25`); the word `sparks` appears only in the Ledger level row's to-next fraction and on the level-up card — there is no lifetime-total row. **Fraction format, defined here once (binding): `{into}/{needed} sparks`** — sparks earned within the current level / sparks needed to reach the next, i.e. tech's `levelProgress` → `{into, needed}` (`xpInto`/`xpNeeded` in LedgerSummary), matching gameplay §8.2's "sparks to next"; never cumulative thresholds. Bar fill = into/needed. E.g. at level 9 (span 1,360): `▓▓▓▓▓░░░░░ 728/1,360 sparks` | gameplay.md §4 / §13 XP table; §5.1 curve via tech `levelProgress` |
| **level** | two canonical renderings (A23): `Level {n}` in sentence-opening position (`Level 9.` headline on the level-up card); `lvl {n}` as the canonical mono abbreviation in chrome (menu footnote `lvl 7`). Ledger row label `level 9 · {title}` (lowercase mono row label) | gameplay.md §5 curve; titles §5.2 + procedural `maintained x{k}` every 5 levels past 20 (A9) |
| **streak** | `day 12` micro mono on the first card back of the day (never persistent chrome); menu footnote; Ledger row `streak day 12 · best 23` | gameplay.md §9, weekend-aware per R10 |
| **chain** (combo) | `×7` bare mono at the perch rail's right end, visible at ×3+; word only in milestone lines + Ledger `best chain` | gameplay.md §3; `comboShowAt: 3` |
| **reclaim** | stamp `RECLAIMED.` + rotating sub-line; Ledger headline `reclaimed` | gameplay.md §6 (`lastMissSittingId` in a previous sitting) |
| **recover** | stamp `RECOVERED.` + the recover sub-line pool (§5.4); full stacked XP tick `+15`; internal stat, never a headline | gameplay.md §6 (same-sitting); fourth stamp per A1 |
| **verdict stamps** | `RIGHT.` / `NOT QUITE.` / `RECLAIMED.` / `RECOVERED.` — exactly four, fixed UPPERCASE mono, ≤18 chars; one sub-line ≤40 per flip, per the §8 arbitration order; plain tier renders as the bare stamp (A11) | this doc §5.3–5.4, §8 (R7 + A1, A11) |
| **drift** (breather) | micro-label `drift`; one line, empty card, tap anywhere, no flip, no button, no back face | content.md §2.4 (R15) |
| **the deck** | running copy only (`the deck remembers`); never a UI label | — |
| **Ledger** | menu row `LEDGER` (chrome caps); page title `Ledger` | gameplay.md §8 (R3) |
| **Full Deck** | pricing-card header `FULL DECK`; Settings row `Full Deck`; tile suffix `full deck` | paywall.md §2–3; `plus` = internal plan-enum only (R6) |
| **wordmark** | `phoebe.` — lowercase Spline Sans Mono, terminal period — everywhere, including cold open and menu header | this doc §4 (R6) |
| **categories** | `WORDS` / `MAPS` / `TIMELINES` / `CONCEPTS` / `WETWARE` / `MATTER` — UPPERCASE mono chips, color square carries the hue | content.md §1 (R20) |
| **MIX** | Categories-page row `MIX — all of the above` — clears Focus; the default state (the mixed all-unlocked stream) | gameplay.md §2.5 (pinning) |
| **Focus** | entered by tapping a category tile on the Categories page (tile-tap pin); cleared via the `MIX` row; no stream chrome — the card's category chip is the only in-stream indicator; one-time first-pin line (§5.14) | gameplay.md §2.5 (pinning); `Progress.focusCategory` (A5) |
| **preview counter** | card top-right `7 of 10`; tile `10 previews` → `0 previews · full deck` | paywall.md §4 |
| **re-encounter marker** | `↺ 2` mono, card top-right, on cards seen ≥2 times | ux.md §3 / gameplay state `timesSeen` |
| **re-encounter sub-line** | context line ≤40 (`Third meeting — it's yours now.`) when `payoff2` is absent | this doc §5.5 (R17); `payoff2` per content schema (R17) |
| **day stamp** | `day {n}` micro mono, first card back of the day only | gameplay.md §9 (R10) |
| **menu footnote** | `day 12 · lvl 7 · 3 rematches waiting` | gameplay state; format per R10 |
| **confidence** | monochrome ink ramp, five steps: unseen hollow / missed 15% + hatched / shaky 35% / solid 60% / settled 100% — never a hue | gameplay.md §1 boxes (R13) |
| **copy-card** | `copy` micro mono label on the card back; snippet = prompt + answer + payoff + `phoebe.` | this doc §5.11 (R18) |

---

## 10. Decision log / changelog

**2026-06-10 — reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md).** Changes:

- **R2:** deleted the ≤90 payoff cap; §6 is now a pointer to content.md §3 (register guidance only); adopted the R2 character-budget table in §8.
- **R3:** Ledger — deleted `accuracy 74%` and `days with phoebe 41`; Reclaimed-first hierarchy; footer is gameplay's refusal list; "Based on science™" exactly once, on the shuffle row; per-category completion numerals added.
- **R4:** deleted the category-picker onboarding beat, the all-categories-off empty state, and the Settings `Categories` row; first run rebuilt around content.md's Opening Run; wrote the post-run ritual interstitial (§5.2); added the locked-shelf metadata fact string.
- **R6 + R20:** appended the §9 glossary/display table; XP renders as bare `+12` in the stream ("sparks" only in Ledger/level-up); tier offer name is **Full Deck** ("plus" internal-only); wordmark `phoebe.` lowercase mono everywhere including cold open and menu header; case law amended to license UPPERCASE mono chrome; category placeholders replaced with the real six.
- **R7:** verdict stamps fixed at exactly three (`RIGHT.` / `NOT QUITE.` / `RECLAIMED.`); same-sitting recovers stamp `RIGHT.` with the recover sub-line pool (no fourth stamp — matches ux §3.3, tech's card zoo, mascot §10); rotating pools moved to sub-lines, every line trimmed to ≤40 chars (first-miss override shortened to fit); rotation rules and one-time overrides intact.
- **R8:** deleted the locked-tile sheet; pitch/honesty lines relocated to the exhaustion paywall card faces (§5.17); locked tiles = lock glyph + preview counter only.
- **R10:** streak is weekend-aware and disclosed (Ledger footnote, "Saturday is none of our business" register); menu footnote format `day 12 · lvl 7 · 3 rematches waiting`; streak reset copy deleted (break is silent).
- **R14:** type-in give-up affordance confirmed: `Reveal (counts as a miss)` + empty-submit does the same.
- **R15:** drift teaching line fires once ever, then silence; deleted the rotating framing pool and the `Carry on` button (tap anywhere, no flip, no back face); quoted/attributed drifts banned.
- **R17:** wrote four re-encounter context sub-line variants (§5.5).
- **R18:** wrote the copy-card affordance + snippet template (§5.11), the free-pool saturation card using the former §5.10 line (§5.12), and the day-14 export reminder card (§5.13); noted procedural level titles past 20.
- **R20:** rewrote the first-pin line without the flag deck; added leave-nudge and fallback-notice strings in card grammar; Reclaim XP tick renders the full stacked amount.

**2026-06-10 — post-reconciliation verification fixes.**

- Dropped `RECOVERED.` as a fourth fixed stamp (R7 licenses exactly three). Recover keeps its name and its two-line sub-line pool but renders stamp `RIGHT.` — §3, §5.3–5.5, §9, and the R7 changelog entry updated to match ux §3.3, tech's card zoo, and mascot §10.
- Added the explicit **sub-line slot arbitration order** to §8 (one line per flip; overrides > reclaim/recover pools > settled > chain milestone > near-miss > re-encounter context > witty/plain rotation; day stamp rides its own slot). §5.3–5.6 now cite it; ux §3.3 should cite §8 as the arbitration source.

**2026-06-10 — second verification pass.**

- Ledger (§5.18): deleted the lifetime-total `sparks 9,040` row — not in gameplay §8's governed list and not derivable from tech's LedgerSummary. Sparks render only as the level row's to-next fraction (`▓▓▓▓▓▓▓░░░ 2,880/3,920 sparks`), matching gameplay §8.2 and ux §9; §3 and §9 wording tightened to "the Ledger level row's to-next fraction."
- System-card actions brought under ux §11's sub-grammar: deleted `[ Draw ]` from the ritual interstitial (§5.2) and the saturation card (§5.12) — advance = tap anywhere; the export reminder (§5.13) keeps `[ Export JSON ]` as its single option-row action and loses `[ Carry on ]` (tap anywhere else continues).
- Paywall card front (§5.17): deleted the category-pitch parenthetical — paywall.md §4's canonical three-line front carries no pitch slot, and content.md records no such authoring obligation. The matching workstream-A handoff line in §8 deleted.
- Level-up stat snapshot (§5.7): `longest run ×11` → `best chain ×11` — §3 bans "run" and the Ledger names the stat `best chain`. Gameplay §5.2 and ux §7/§11 should mirror; tech's internal `longestRun` field name may stay (not user-facing).

**2026-06-10 — final pass per Addendum A.**

- **A1:** `RECOVERED.` restored as the fourth fixed stamp — gameplay §6.2 outranks R7's non-exhaustive list; this reverses the "post-reconciliation verification fixes" demotion recorded above. Recover stamps `RECOVERED.` with the full stacked XP tick (`+15`); its sub-line pool extended to four lines ≤40 chars (`Caught it on the rebound.` / `That one barely left.` added), same rotation rules (all-personality, no immediate repeat). §3, §5.3, §5.4, §8 arbitration item 2, and §9 updated.
- **A9:** procedural titles past 20 ratified as final for v0.5: lowercase mono `maintained x{k}` every 5 levels (`{k}` = five-level blocks past 20) — §5.7, §9.
- **A11:** plain-tier rendering documented in the verdict section (§5.3): plain tier = bare stamp, witty tier = the ≤40 sub-line, 70/30 applied at the draw level; the first-ever-miss teaching override is licensed as the single >40-char exception (the shipped string fits regardless). §8 personality budget annotated.
- **A13:** confirmed — `All numbers real. Meaning optional.` stays beneath the refusal list (§5.18).
- **A16:** saturation card body renders the live locked-shelf count from data (`{n} locked shelves also exist.`) — never a hardcoded "four"; word-rendering rule for `{n}` < 10 noted; strict free-pool trigger recorded (previews don't count) (§5.12).
- **A19:** paywall honesty line 2 replaced — `Two shelves are free forever. This one pays the rent.` (fact fixed; the old "most of the deck is free" was false at v0.5 volumes) (§5.17).
- **A23:** glossary records both level renderings — `Level {n}` sentence-opening, `lvl {n}` canonical mono chrome (§9).
- **Minors:** erase-confirm dialog no longer says "sparks" (`Progress, streak, history — gone.`) — the word stays confined to the Ledger level row and the level-up card per R6 (§5.16); glossary rows added for **MIX** (`MIX — all of the above`, gameplay §2.5) and **Focus** (tile-tap pin, first-pin line, `Progress.focusCategory` per A5) (§9); Ledger example numbers made plausible and internally consistent — `cards met 137` ≤ corpus ≤ `answers 1,482`, `settled 62` ≤ met, shelf denominators match R17's 40/40/18×4 volumes (§5.18).
- **Confirmed intact from earlier passes:** no lifetime sparks row in the Ledger; tap-anywhere ritual interstitial and saturation card (no action buttons); export reminder's single `[ Export JSON ]` action; no paywall front-face pitch slot and no such authoring handoff; `best chain ×11` on the level-up snapshot; locked-tile sheet gone; chain visible at ×3; single first-ever drift teaching line; **Full Deck** on every user-facing surface ("plus" internal only).

**2026-06-10 — ledger fraction-format fix (post-Addendum-A verification).**

- The Ledger level-row fraction format is now defined exactly once, in the §9 glossary sparks row: **`{into}/{needed} sparks`** — sparks earned within the current level / sparks needed to reach the next (tech's `levelProgress` `{into, needed}` / LedgerSummary `xpInto`/`xpNeeded`, matching gameplay §8.2's "sparks to next"); never cumulative thresholds; bar fill = into/needed.
- §5.18's exemplar corrected: the level 9 row previously showed `2,880/3,920 sparks` — those are the L7→L8 *cumulative* thresholds (gameplay §5.1), violating this doc's own internal-consistency rule, and ambiguous between cumulative and into/needed readings. Now `▓▓▓▓▓░░░░░ 728/1,360 sparks` (level 9 spans 5,120→6,480 cumulative; span 1,360; bar ~54%). The earlier changelog entries above quote the old exemplar as a historical record; this entry supersedes it.
- Cross-doc: ux §9's Ledger wireframe (level 7 · Pattern Recognizer) should mirror the format — `728/1,040 sparks` (L7 spans 2,880→3,920; span 1,040), where its existing `▓▓▓▓▓▓▓░░░` 70% fill already matches. ux owns that edit.
