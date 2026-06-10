# Phoebe v0.5 — UX/UI Architecture (Workstream E)

*Status: FINAL for v0.5 — **reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md)**; where anything below could be read against that memo, the memo governs. Synthesized from three proposals; contested calls settled in §16. All values are implementation values. Quoted copy is voice-correct placeholder owned by [voice.md](voice.md), except paywall copy, which is canon per [paywall.md](paywall.md). Mechanics and content values transcribe [gameplay.md](gameplay.md) and [content.md](content.md); mascot behavior and timing transcribe [mascot.md](mascot.md).*

---

## 0. Laws

These override anything below them if a conflict is ever found.

1. **One thought per screen.** The card front carries the prompt and its answers; everything else is metadata in corners or chrome that recedes.
2. **The Stage is the invariant.** One centered column, max-width 480px. Desktop is the popup with more silence around it. No second column, no sidebar, no split pane, ever.
3. **Reward by addition, never punish by subtraction.** Right answers add marks, ticks, reactions. Wrong answers never subtract and never punish — their only addition is gameplay's honest `+2` tick. The flip physics are identical for both outcomes.
4. **Red does not exist in Phoebe.** Wrong is rendered in ink, like a fact, because it is one. Verdicts carry no chroma at all — category colors are the only hues in the app (R13).
5. **The stream shows only what changed in the last five seconds.** Everything cumulative (streak, level, totals, confidence) lives one tap away.
6. **No modals in the loop. No tab bar. No timers, countdowns, spinners, or auto-advance.** Special beats (paywall, level-up, welcome-back, drift) are cards in the stream, speaking the card grammar.
7. **Shadow exists only while a card is in motion.** Everything at rest is flat: 1px borders, radius 0, everywhere, no exceptions.
8. **Chroma is rationed.** Color appears only as 8px marks and small fills — never text, never washes, never backgrounds wider than 16px. Target: under ~2% of pixels on any screen.
9. **If the user is meant to think it, Sans; if the app is stating it, Mono.** (Full pairing rule in §5.)
10. Every mechanic survives the question: *is this honest?*

---

## 1. The Stage — layout & responsive strategy

Every screen renders inside one vertical column:

```
Stage:      max-width 480px, centered; horizontal padding 24px (base) / 32px (sm:)
Header:     48px — wordmark `phoebe.` left (t-micro mono), ≡ menu glyph right (44px hit target)
Body:       flex 1, min-height 420px — card top-biased (stream; Addendum A22 — the card anchors to the
            body's top edge and all slack falls below it, above the rail) or page content (quiet pages)
Footer:     the perch rail zone, 48px — a 1px full-width hairline (the rail) at its top edge;
            Phoebe stands on the rail at the left end (40px desktop / 32px popup, overflow: visible),
            chain counter at the right end; key hint shares the rail's right for the first 10 cards only
```

The footer is **mascot.md §6.1's perch rail**, transcribed: bird, rule, number — that is the *entire* persistent session chrome. She gets no panel, no frame, no background; the bird's body rises above the rail into the card's dead bottom margin via `overflow: visible` (hops and the sally never reflow). That margin is now guaranteed: a **40px clearance band above the rail stays card-free** — max card height = body − 40px (Addendum A22) — so the bird (32px on the popup rail, 40px desktop) rises into the band, never onto a card.

**Breakpoints — exactly three, and nothing reflows; only density and hints change:**

| Name | Min width | Changes |
|---|---|---|
| `base` | 320px | the design master; popup-class (400×600 is the verification target); Phoebe at 32px |
| `sm:` | 480px | Stage padding 24→32px, card padding 24→32px |
| `md:` | 768px | hover states active; Phoebe at 40px |

Keyboard hints are not a breakpoint feature: they render on the rail's right for the user's first 10 cards ever, at every size, then retire permanently (§8).

Type sizes never change across breakpoints — the Stage's content width only varies from ~352px to ~416px, so one type scale serves all sizes. (`t-prompt-long` in §5 is content-length-dependent, not breakpoint-dependent.) This is the portability guarantee: the future extension popup is literally the `base` breakpoint with the header swapped. Zero rework.

**Scroll rule:** the Stream never scrolls — content budgets (§14) guarantee fit. Quiet pages (Categories, Ledger, Settings) may scroll as pages.

**Verified fit at 400×600** (re-run per adjudication R2, re-run again per Addendum A22; worst case: 90-char prompt at its 4-line max + 4 options): header 48 + rail zone 48 leaves **504px of body**. The A22 clearance band caps the card at body − 40px = **464px max card height** (card top-biased, so the 40px band above the rail is what absorbs nothing-but-air). At `t-prompt` 24px/1.35 a 90-char prompt (≈25 chars/line at 304px text width) wraps to 4 lines = 130px — over budget at any padding, so prompts of 76–90 chars drop one size to `t-prompt-long` (21px/1.35, line height 28.4): 4 lines = 114px. Even then, the pre-A22 metrics (24 vertical pad, 32 gaps) total 490px > 464 — so card verticals compress in a fixed two-step ladder, applied only when the cap would otherwise be exceeded: **(1) vertical card padding 24 → 16, then (2) the two ≥32 content gaps → 24.** The math: a 2-line prompt card needs no compression (24 + 16 + 32 + 80 + 32 + 248 + 24 = 456 ≤ 464); a 3-line `t-prompt` card needs step 1 (16 + 16 chip row + 32 gap + 98 prompt + 32 gap + 248 options (4×56 + 3×8) + 16 = **458px**); the 4-line worst case needs both steps (16 + 16 + 24 + 114 + 24 + 248 + 16 = **458px**, 6px slack under the cap). Options at the ≤36-char budget may wrap to 2 lines (2 × 16px × 1.4 = 44.8px), which stays inside the 56px row. The back's worst case (≤18-char stamp + ≤40-char sub-line + 2-line answer + "you said" + rule + 140-char payoff at 4 lines ≈ 102px + fact row carrying the day stamp **plus up to two micro-mono rider/grace lines** (§3.3: 2 × 11px/1.3 ≈ 29px + gaps ≈ 36px) + copy affordance) is ≈429px at the same compressed verticals — under the cap and under the front's worst case. Recorded so nobody re-derives it.

**Receding chrome:** during the card front, the header sits at 60% opacity; it returns to 100% when the card is on its back, or on hover/focus. The perch rail (bird, chain) never recedes — the mascot is present, not furniture.

---

## 2. Screen map & navigation

Hub-and-spoke, exactly one level deep. The Stream is home; everything else is one tap away and returns to it. No persistent navigation furniture.

```
                  ┌─────────────┐
   cold open ───▶ │   STREAM    │ ◀── always lands here; refresh anywhere
   (first run)    └──────┬──────┘     lands on a playable stream in one paint
                         │  ≡  (or Esc)
                  ┌──────▼──────┐
                  │ MENU overlay│      full-screen, not a route
                  └─┬────┬────┬─┘
              ┌─────▼┐ ┌─▼────┐ ┌▼────────┐
              │categ. │ │ledger│ │settings │ ── version ×5 taps ──▶ [DEV PANEL]
              └───────┘ └──────┘ └─────────┘        (sheet; also Ctrl+.)
```

**There is no router.** Screens are a store enum; a `history.pushState` shim pushes one history entry on entering a quiet page (categories, ledger, settings — those three sub-views and nothing else), so the browser back button exits a quiet page to the Stream and nothing more. The menu overlay is not a history entry (Esc / × / tap-outside close it). That shim is the full extent of back-button support (adjudication R20; tech.md's routing note matches verbatim).

- **Stream** — the card loop. 95% of app life. Card state is preserved across navigation: leaving and returning never loses the current card (mid-card abandon persists across page close too — the same front is waiting on reopen; zero leave-penalty, honored literally).
- **Menu** — the `≡` glyph (Radix `HamburgerMenuIcon`) opens a full-screen overlay, not a dropdown — a dropdown puts two thoughts on screen; the overlay replaces the thought. `Esc` toggles it (Esc = step away from the thought). The menu is the streak's "entry surface" (R10) — the rematch line lives in its footnote. Wireframe in §9.
- **Categories** — tile grid; tapping a tile plays it immediately (including locked previews, per paywall doc). `←` top-left returns to Stream; browser back also works via the pushState shim.
- **Ledger**, **Settings** — single quiet pages.
- **Dev panel** — shadcn `Sheet`, right-anchored 360px on `md:`, bottom sheet below. Opened by `Ctrl+.`, or by tapping the version string in Settings five times (which also reveals a persistent `developer` row). Contents in §13.

Screens are shallow; no nested navigation, no breadcrumbs.

**Play model (v0.5):** default is **MIX** — the shuffle deals from all unlocked categories. Tapping a category tile enters **focus mode** (that category only; for locked categories this is preview play). Focus persists until the user picks MIX or another tile. There are **no per-category mute toggles in v0.5** (cut — see §16.10); the card's chip always says what's being played.

---

## 3. Card anatomy — one grammar, no exceptions

The card is a bordered surface: `width: 100%` of Stage content, `min-height: 420px`, `max-height: body − 40px` (the A22 clearance cap — §1's fit proof records the compression ladder that honors it), `background: var(--bg)` (same as page — the border does the work), `border: 1px solid var(--ink)`, `border-radius: 0`. Content top-biases within the body (A22). Flat at rest; shadow only mid-flip (§4).

The **cold open, ritual interstitial, drift cards, level-up interstitial, welcome-back card, saturation card, export-reminder card, leave-nudge card, and paywall card** all use this exact anatomy with the lower zone swapped (buttons, or nothing, instead of options) — drift and level-up cards on a single face (§11); the paywall card is the only special beat that flips. One grammar is what makes the paywall feel like furniture instead of a pop-up. Non-quiz beats share a **system-card sub-grammar**: no category chip, no verdict, no XP, chain-transparent, advance = tap anywhere (plus `Space` / `Enter` / `→`); some carry one option-row-styled action (full list, exhaustive, in §11).

### 3.1 Front — multiple choice

```
┌────────────────────────────────────┐  ← 1px ink border, radius 0
│ ▪ MAPS                       ↺ 2   │  ← corners hold the card's two facts
│                                    │
│                                    │
│      The capital of                │  ← prompt: Sans 400, centered, max 4 lines
│      Australia is…                 │     24px/1.35 ≤75 chars (≤3 lines) ·
│                                    │     32px/1.25 ≤60 chars · 21px/1.35
│                                    │     for 76–90 chars (≤4 lines)
│  ┌──────────────────────────────┐  │
│  │ 1  Sydney                    │  │  ← options: 56px rows, 8px gaps,
│  ├──gap─────────────────────────┤  │     1px --line border, full width.
│  │ 2  Canberra                  │  │     Mono 13px digit (keyboard hint),
│  ├──gap─────────────────────────┤  │     Sans 16px label, left-aligned.
│  │ 3  Melbourne                 │  │     Order shuffled per draw
│  ├──gap─────────────────────────┤  │     (`ordered: true` renders ascending).
│  │ 4  Perth                     │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
(˙ᵕ˙)────────────────────── ×4 · 1–4 ↵   ← perch rail: bird left · chain counter right
                                           (key hint shares the right, first 10 cards only)
```

- **Category marker (top-left, inside the card):** 8×8px solid square in the category color + category name in Mono 12px uppercase, +0.08em tracking, **ink-2** — never colored text; color lives only in the square.
- **Top-right metadata slot — at most one mono fact, ink-3:**
  - `↺ 2` — re-encounter marker, shown only on cards seen ≥2 times. This is "re-encounter is the leveling system" surfaced at minimum volume.
  - `7 of 10` — preview counter, shown during locked-category preview play (takes the slot; previews are first encounters, so `↺` never collides). A fact, not a threat — per paywall doc §4.
  - Empty otherwise. Nothing else ever occupies this slot.
- **Options:** always a vertical stack, never a 2×2 grid (a loaded brain reads down, not across). States: rest (1px `--line` border) → hover (`--press` fill, `md:` only) → focus-visible (2px ink ring, 2px offset) → press (scale 0.99) → committed (inverted: ink fill, bg text) while the other three fade to 40%.
- **Nothing else is on the front.** The chain lives on the perch rail with the mascot (§7). XP, streak, level: not here.

### 3.2 Front — type-in variant

Same chip/prompt. The lower zone is a single input: Spline Sans Mono 20px, centered text, no box — a 2px ink bottom border only, autofocused, blinking block caret, placeholder `type it` in ink-3. Hint `↵` bottom-right in micro mono. Beneath the input sits a small text button, t-micro ink-2, 44px hit target: **`Reveal (counts as a miss)`** (voice §5.3) — it flips the card to the full reveal and counts as a miss. `Enter` submits; **submitting empty performs the same Reveal action** — flips, counts as a miss (adjudication R14; the border-tick-only behavior is deleted — no card may trap the user). Matching is forgiving (case/diacritic-insensitive, near-miss tolerance — rules per content.md §2.3); submitted text never gets "rejected" styling — it just flips.

### 3.3 Back

```
┌────────────────────────────────────┐
│ ▪ MAPS                       ↺ 2   │  ← corners persist through the flip
│                                    │
│   ▪ RECLAIMED.               +25   │  ← stamp row: fixed mono stamp + XP tick
│   Wrong then. Right now.           │  ← sub-line, ≤40 chars, t-data ink-2 — A11: reclaims
│                                    │     always sub-lined; ordinary plain draws = bare stamp
│           Canberra                 │  ← answer: Sans 500, 28px, centered
│                                    │
│      you said Sydney               │  ← wrong only: Mono 13, ink-2.
│                                    │     Stated, not struck through.
│   ────────────                     │  ← 24px hairline rule, --line
│   Purpose-built because Sydney     │
│   and Melbourne couldn't stop      │  ← payoff line: Sans 400 17px/1.5,
│   fighting over it — the           │     FULL ink, left-aligned, ≤4 lines.
│   compromise was 'neither.'        │     The actual product.
│                                    │
│ day 12                      copy   │  ← micro mono, ink-3 (left conditional;
└────────────────────────────────────┘     right: the copy-card affordance)
(˙ᵕ˙)!───────────────────────── ×5       ← perch rail: bird reacts; the counter ticks
```

- **The verdict anatomy is a fixed stamp + a conditional rotating sub-line** (adjudication R7, rendering per Addendum A11):
  - **Stamp** — Mono 13px uppercase, ≤18 chars, always ink, **four values only** (Addendum A1 — gameplay §6.2 outranks R7's three). The stamp squares are **ink** — verdicts carry no chroma (R13: category colors are the only hues in the app); the stamp *text* is the cue, and the reclaim's post-reveal category-color pulse (§4) is the only color that ever moves:
    - `▪ RIGHT.` — 8px solid ink square.
    - `▪ RECLAIMED.` — 8px solid ink square; shown when a card missed in an *earlier sitting* is answered right (gameplay §6 — same-sitting recoveries stamp `RECOVERED.`, A1). The post-roguelike loop made legible at the dopamine moment. Gets the mascot's best reaction and the category-color pulse (§4).
    - `▪ RECOVERED.` — 8px solid ink square; the fourth fixed stamp (A1). Shown when a card missed *earlier in this sitting* is answered right — lighter than a reclaim by design (gameplay prices it lighter), with the full stacked tick `+15` (10 base + 5 recover). Sub-line from voice's recover pool (voice §5.4).
    - `NOT QUITE.` — **no square.** Wrong is the absence of celebration, not the presence of punishment.
  - **Sub-line — conditional, not constant (Addendum A11):** one line under the stamp *when present*, ≤40 chars, t-data ink-2. The 70% plain / 30% witty weighting (voice §8) applies **at the draw level**: a **plain draw renders the bare stamp with no sub-line** — the stamp row stands alone on ~70% of ordinary flips; a **witty draw renders one line from voice.md's witty pools** (§5.3) — never the same string twice in a row, never two witty draws in a row. The reclaim and recover pools (voice §5.4) are all-personality and **always** sub-lined. At most one sub-line renders per flip — voice §8's arbitration order decides when candidates collide. The one-time first-ever-miss teaching override stays (voice §5.3) and is the single licensed >40-char exception (A11). **Chain milestone lines** (voice §5.6: `Five straight.` … `{n} in a row. Carry on.`) render here — on the back of the card whose answer crossed the 5/10/20/50/100 threshold, taking the sub-line slot for that card and outranking the witty/plain rotation (per the same arbitration order); t-data, ≤40 chars, one beat, never blocking, never on the rail (the rail stays bird + rule + number, R12).
- **`+25` XP tick:** Mono 13, ink-2, right of the stamp row, arrives with the cascade. Always the **full stacked amount** per gameplay §4's award table: `+25` = 10 base + 15 reclaim on an MC reclaim (type-in reclaim at full chain pays up to 35); `+15` = an MC recover (10 base + 5 recover, stamped `RECOVERED.` — A1) and also a plain type-in correct; `+10` plain MC correct; `+2` on a miss. Bare numbers — the word "sparks" appears only in the Ledger and the level-up card (R6). Honest, visible, unceremonious.
- **Wrong-answer back:** the correct answer renders at full size; beneath it, `you said Sydney` in Mono 13 ink-2 — no strikethrough, no glyphs, no red. A librarian correcting you, not a buzzer. The back never re-lists all four options — one thought per screen.
- **Payoff line:** full ink, deliberately the second beat of the reveal cascade (§4) rather than visually demoted — it is the payload; we do not gray the product.
- **Bottom-left fact slot, micro mono ink-3 (conditional):** `day 12` on the **first answered card of each day only** — acknowledgment, not ceremony; the only place streak touches the stream. **Beneath the day stamp, up to two additional micro-mono lines** (t-micro, ink-2, ≤60 chars each — voice §5.8's own slot; per voice §8 it never competes for the verdict sub-line): *either* the **day-stamp rider** — one line from voice §5.8's pool, at most once per day (`Showed up again. That's most of it.`) — *or*, once ever, the **two-line grace disclosure** (`Yesterday didn't happen. We assume you had a life.` / `Once a week — that's the arrangement.`), which fires after a bridged weekday, takes both lines, and suppresses the rider that day (`oneTime.graceDisclosure`). These lines render only on a card carrying the day stamp; day 1 for a fresh user carries no rider (voice §5.8). During the Opening Run, locked-category card backs carry one mono fact here instead: `WETWARE · locked shelf · 10 previews waiting` (does not decrement pools — content.md §7; if both apply, the locked-shelf fact wins for that card).
- **Copy-card affordance, bottom-right:** micro mono `copy` (ink-3, 44px hit target; adjudication R18). Tap copies a clean text snippet — prompt + answer + payoff + `phoebe.` — no scores, no streaks, no links. The retell impulse gets a button. The label swaps to `copied.` for ~800ms, then back.
- **Continue:** the entire card is the target (tap/click anywhere), plus `Space` / `Enter` / `→`. The `space →` hint shows on the rail's right for the user's first 10 cards ever, then never again — learned affordances become noise. No auto-advance, ever.

---

## 4. Motion design

One direction of intent: **the card has mass; the interface around it does not.** Chrome fades; the card translates, flips, and settles on springs.

```
--ease-out:  cubic-bezier(0.22, 1, 0.36, 1)        /* entrances */
--ease-in:   cubic-bezier(0.4, 0, 1, 1)            /* exits */
--dur-1: 120ms   --dur-2: 180ms   --dur-3: 240ms   --dur-4: 360ms

spring/draw:   { stiffness: 420, damping: 34, mass: 1 }   ~280ms, no overshoot
spring/flip:   { stiffness: 160, damping: 20, mass: 1 }   ~520ms, ~3° overshoot
spring/settle: { stiffness: 300, damping: 26, mass: 1 }
```

**Vertical stream physics (consistent world-model):** the deck is below the table edge, the discard pile is above. Cards enter from below, flip by tipping their top edge away, and exit upward. Nothing ever moves horizontally — horizontal implies navigation, which doesn't exist in the loop.

**The draw.** First draw of a sitting is ceremonial: `translateY(48px) scale(0.94) opacity(0)` → rest on `spring/flip` (~520ms) — one grand beat per sitting. Every subsequent draw: `translateY(16px) scale(0.97) opacity(0)` → rest on `spring/draw` (~280ms).

**Answer select — three phases, ~440ms from click to flip start:**
1. *Press* (0–70ms): chosen row scales to 0.99. Pure tactile acknowledgment.
2. *Commit* (70–240ms): row inverts (ink fill, bg text) over 140ms `--ease-out`; other rows fade to 40%.
3. *Hold* (240–440ms): **200ms of nothing moving.** This beat is load-bearing — it lets the choice register as *yours* before the card answers back.

**The flip — `rotateX`, top edge tips away.** A flashcard turned over on a table, not a saloon door — and it shares the stream's vertical axis. `perspective: 1200px` on the Stage body; card has `transform-style: preserve-3d`, both faces `backface-visibility: hidden`, back face pre-rotated. Animate `rotateX: 0 → 180°` on `spring/flip`: settles in ~520ms with a ~3° overshoot wobble — that wobble is the entire "physical and satisfying" brief in one number. At the 90° midpoint, scale peaks at 1.03 and the card gains its **only** shadow (`0 12px 32px rgb(0 0 0 / 0.12)`; dark mode `/ 0.5`), decaying to none by rest — it lifts off the table to turn, then lands. Content is real on both faces; no mid-flip swap hacks. **Flip physics are identical for every outcome — there is no reclaim "thunk"** (adjudication R13).

**Reveal cascade** (timed from flip start): stamp row + sub-line (when one renders — A11, §3.3) fade in at 380ms (as the back face comes past ~100°); answer is already on the face; payoff fades up 12px at 500ms over `--dur-3`; XP tick / fact row at 620ms; the mascot's reaction starts 150ms after the verdict is visible (≈530ms from flip start) and completes within its budget — **mascot.md §11 is the single source for all mascot timing** (reactions +150ms after reveal, ≤1200ms; idle blink 3–8s). Draw-to-settled ≈ 1.1s — and the user chose when it started, so it never feels slow.

**The asymmetry rule (Law 3, applied):** the flip is *identical* for right and wrong — wrong answers must not get different physics, or the flip becomes a threat. Right **adds**: the verdict square pulses scale 1 → 1.05 → 1 over 180ms on `spring/settle`; the chain ticks (odometer: old digit slides up and out, new slides in from below, 140ms `--ease-out`); the mascot reacts (mascot.md owns the motion). Reclaimed adds the mascot's biggest in-loop beat ("the look") and **one slow pulse of the category chip square, in category color, fired post-reveal inside the cascade — the only moment in the app where color moves** (R13). Wrong adds its honest `+2` tick and nothing else: ink verdict, the mascot's neutral-curious beat, and the chain quietly dissolves (`CHAIN_FADE_MS = 600` opacity fade — it leaves; it does not crash to zero). No shake, no flash, no red, nothing turns, nothing says "lost."

**Continue → next — the empty beat (adjudication R5).** Current card exits up: `translateY(-24px)`, opacity → 0, 200ms `--ease-in` — **and completes.** Then the stage is empty: a bare Stage for `DRAW_GAP_MS = 600` (gameplay §7's inhale — default 600ms, tunable in the dev panel, **never overlapped, never skippable, never a loading state**). Then the next draw begins on `spring/draw`. Total card-to-card ≈ 1,080ms. The empty frame is the product's anti-doomscroll signature: the stream must never feel like a feed. (The previous 60ms exit/draw overlap is deleted.)

**Quiet pages / overlays:** crossfade + 8px rise, 160ms `--ease-out`. Quiet pages don't deserve theatrics.

**Reduced motion** (`prefers-reduced-motion` OR the manual Settings toggle — independent controls): flip → 150ms opacity crossfade; draw/exit → 120ms fades in place, zero translation/rotation/scale; chain swaps instantly; mascot degrades per mascot.md §7.3; mid-flip shadow never appears. The 200ms commit-hold, the 600ms empty beat, and the reveal cascade sequencing are **kept** — they are pacing, not vestibular motion. Feature parity, never feature loss.

**Sound:** none in v0.5. Settings shows a stubbed `SOUND — off` row to communicate intent; no audio files ship.

---

## 5. Type system — Spline Sans + Spline Sans Mono

**The pairing rule (binding): if the user is meant to *think* it, Sans; if the app is *stating* it, Mono.** Prompts, answers, options, payoffs = thoughts = Sans. Verdicts, counters, labels, hints, prices, menu rows, the dev panel, anything numeric-as-fact = the system's voice = Mono. Numbers inside prose (a payoff mentioning "1839") stay Sans; numbers as data (`×4`, `+25`, `7 of 10`, `day 34`) are always Mono. Never mix faces within a line except the chip pattern (color square + mono label). Weights: Sans 400/500, Mono 400/500. Nothing heavier exists. No italics anywhere.

Root 16px; sizes below are the rem source of truth. One scale for all breakpoints (§1).

| Token | Face | Size / LH | Tracking · case | Use |
|---|---|---|---|---|
| `t-prompt-short` | Sans 400 | 32px / 1.25 | 0 · sentence | prompts ≤60 chars |
| `t-prompt` | Sans 400 | 24px / 1.35 | 0 · sentence | prompts 61–75 chars (≤3 lines) |
| `t-prompt-long` | Sans 400 | 21px / 1.35 | 0 · sentence | prompts 76–90 chars (≤4 lines) — the R2 fit-proof size |
| `t-answer` | Sans 500 | 28px / 1.25 | −0.01em · sentence | revealed answer; Ledger display |
| `t-payoff` | Sans 400 | 17px / 1.5 | 0 · sentence | payoff line, full ink |
| `t-option` | Sans 400 | 16px / 1.4 | 0 · sentence | MC option labels |
| `t-body` | Sans 400 | 15px / 1.5 | 0 · sentence | settings, prose, category names |
| `t-verdict` | Mono 500 | 13px / 1.2 | +0.08em · UPPER | RIGHT. / NOT QUITE. / RECLAIMED. / RECOVERED.; menu rows |
| `t-data` | Mono 400 | 13px / 1.4 | +0.02em · as-is | chain counter `×4`, `+25`, `↺ 2`, `7 of 10`, `day 34`, "you said…", verdict sub-lines |
| `t-label` | Mono 500 | 12px / 1.3 | +0.08em · UPPER | category chip labels, section heads |
| `t-micro` | Mono 400 | 11px / 1.3 | +0.02em · lower | hints, captions, footnotes, wordmark, `drift` label, `copy` |
| `t-input` | Mono 400 | 20px / 1.3 | +0.02em · as typed | type-in field |
| `t-numeral` | Mono 400 | 40px / 1.1 | −0.02em | Ledger big numerals; level-up card |

**Spacing:** 4px base grid; scale `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64`. Card padding 24 (`base`) / 32 (`sm:`) — horizontal; vertical padding targets 24 but compresses to 16 under the A22 height cap (§1's ladder, step 1). Chip-row to prompt: ≥32 (→24 under the cap, step 2). Prompt to options: ≥32 (→24 under the cap, step 2). Option rows 56px tall, 8px gaps. Answer-to-rule and rule-to-payoff: 16. Quiet-page section gap: 48. Touch targets ≥44px everywhere (options are 56).

---

## 6. Color tokens

Monochrome with warmth stripped almost to zero — pure-neutral feels clinical, so near-white/near-black with one point of warmth. shadcn CSS-variable convention; `--radius: 0rem` globally (sharpness is a token, not a habit). Page background = card background in both themes; the 1px ink border defines the card.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#0C0C0B` | page AND card surface |
| `--ink` | `#111110` | `#F2F2EF` | primary text, card border, inverted fills, focus ring (≈19:1 / 17:1) |
| `--ink-2` | `#6F6F6A` | `#9A9A95` | secondary text (5.0:1 / 7.0:1) |
| `--ink-3` | `#A6A6A1` | `#5C5C58` | hints, metadata, rules — never load-bearing text |
| `--line` | `#E6E6E2` | `#262624` | option borders, dividers, hairlines, the perch rail |
| `--press` | ink @ 4% | ink @ 8% | hover/press fills |

**There is no `--wrong` token — and no `--correct` token either.** Red does not exist in Phoebe (Law 4), and verdicts carry no chroma at all: the RIGHT./RECLAIMED./RECOVERED. stamp squares render in ink (§3.3). Category colors are the only hues in the app (R13). No-red is the single strongest non-punishing decision available, and it costs nothing.

**Six category slots** — desaturated, equal-ish luminance, so they sit *inside* the monochrome rather than on top of it. They appear **only** as 8px squares (card chip, category tiles, Ledger rows) — never as text, fills, or backgrounds. Non-text marks need only 3:1; always paired with a text label, so color is never the sole channel (color-blind safe by construction). Category names are canon (content.md §1): **WORDS, MAPS, TIMELINES, CONCEPTS, WETWARE, MATTER**; hue assignment → Workstream A.

| Slot | Light | Dark | | Slot | Light | Dark |
|---|---|---|---|---|---|---|
| `cat-1` ochre | `#A87B2D` | `#C9A45A` | | `cat-4` moss | `#5E7E3E` | `#8FAE6B` |
| `cat-2` violet | `#6E66A8` | `#9B93D6` | | `cat-5` slate | `#4A6E96` | `#7DA3C9` |
| `cat-3` teal | `#2F7E7A` | `#5FB3AE` | | `cat-6` plum | `#8A4F6D` | `#BC7E9D` |

**Confidence is not a hue.** It renders as a monochrome ink ramp in **five steps** (adjudication R13), mapped to gameplay's boxes:

| Box | State | Rendering |
|---|---|---|
| B0 | unseen | **hollow** — 1px ink outline, no fill |
| B1 | missed | ink @ **15% + diagonal hatch** — the hatch is the non-color cue, so "missed" never reads as merely faint |
| B2 | shaky | ink @ **35%** |
| B3 | solid | ink @ **60%** |
| B4 | settled | ink @ **100%** |

Always doubled with bar length where bands render — never opacity alone. Confidence is a shade of knowing; keeping it monochrome preserves the category colors' meaning and the chroma budget. The one moment color moves is the reclaim pulse, post-reveal, in category color (§4).

**Theme:** light / dark / system; system default; manual override persisted. Never paywalled (binding, per paywall doc).

---

## 7. Where gamification lives

Law 5 governs: the stream shows only what changed in the last five seconds; everything cumulative is one tap away.

| Mechanic | In the stream | One tap away |
|---|---|---|
| **Chain** (combo) | right end of the perch rail — bare `×4` counter, Mono 13 (voice §3/§5.6/§9 — the word "chain" never appears in stream chrome), appears at **×3** (`comboShowAt = 3`, fixed in economy config), odometer-ticks on hits, dissolves (`CHAIN_FADE_MS = 600` fade) on a miss with **zero copy, ever**. Milestone lines (5/10/20/50/100, voice §5.6) render as the verdict sub-line on the threshold-crossing card's back (§3.3) — never on the rail; the rail stays bird + rule + number (R12). The mascot is the scorekeeper; it counts quietly. | best chain in the Ledger |
| **XP** | bare Mono tick on the card back (`+10` / `+25` …), full stacked amount per gameplay §4, in the cascade. The word "sparks" never appears in the stream (R6). | level row's into/needed fraction (`728/1,040 sparks`) + 2px progress hairline in the Ledger |
| **Level** | a **level-up interstitial card** dealt into the stream: a **single face** — headline `Level 8.` in `t-numeral` (sentence case + terminal period, voice §3/§5.7), the level title (gameplay §5.2), one voice line, and the stat-snapshot line on the same face — `Since level 7: 213 cards, 41 reclaims, longest run ×11.` No flip, no back face; advance = tap anywhere per the system-card sub-grammar (§11). No confetti. The level IS the thought for that beat. | Ledger, menu footnote |
| **Streak** | `day 12` in micro mono on the day's **first** card back only, with voice §5.8's rider line — or, once ever, the two-line grace disclosure — beneath it (§3.3) | menu footnote (`day 12 · lvl 7 · 3 rematches waiting`), Ledger |
| **Re-encounter** | `↺ n` front marker + `RECLAIMED.` stamp + the category-color pulse | `reclaimed` headline metric in the Ledger |
| **Mascot** | left end of the perch rail, 40px (32px popup), **outside the card** — it observes the card with you; it is not content. All behavior, idle, blink, and reaction timing per **mascot.md §11 — the single source**; never blocks input, never emits speech bubbles, numbers, or UI in the loop. | — |

A broken streak is never announced — no funeral, chain-break-style silence. Streak reset produces **zero copy, ever**: nothing is said on return, no reset line exists; the next once-daily day stamp simply reads `day 1` (voice §5.8, R10). There are no leagues, leaderboards, tiers, or currencies, and the v0.5 design leaves no slots where they could be added without violating Law 5.

---

## 8. First-run onboarding

**Target: under 10 seconds to first flip.** No category picker (deleted by adjudication R4 — per-category toggles do not exist in v0.5), no forms, no tour, no tooltips, no coach marks. The loop teaches the loop. Onboarding is **caption choreography layered onto content.md §7's Opening Run** — the fixed 15-card hand-ordered first session is the content; this doc adds captions and the staged mascot entrance to its first 3–4 slots. Captions are single mono lines (≤70 chars) that appear once and never again.

1. **Cold open** (first launch only): a card-grammar surface — wordmark **`phoebe.`** (lowercase Spline Sans Mono, terminal period, 32px — R20/voice §4), the voice lines in ink-2 (*"Flashcards for while the machines think. You probably won't learn much. Your brain won't rot, though."* — final copy: voice §5.1), and a single inverted button: **`Draw a card`** — sentence case per voice's case law; "Draw" is the app's primary verb everywhere, never "Start" or "Play". 56px, ink fill.
2. **Slot 1** (WORDS — quarantine, the near-certain win): one caption below the options, micro mono ink-3: `tap one. or press 1–4.` After the flip, one caption under the payoff: `that's the whole game.` Mascot is not on screen yet.
3. **Slot 2** (MAPS — Vatican): **zero captions.** Silence is the lesson: the user proves to themselves they already know the interface.
4. **Slot 3** (MAPS — Canberra, content's designed first miss): for most users the first-ever-miss teaching override fires here as the verdict sub-line (voice §5.3). After this flip, the mascot fades onto the perch rail (400ms) for the first time, unannounced. The chain counter appears at the rail's right (`×3`) with its one-time caption `it counts. quietly.` **the first time the chain reaches ×3 — whichever card that is** (Addendum A20: the "3-for-3 at card 3" branch is deleted; slot 3's designed miss makes it unreachable).
5. **Slot 4** (WORDS — salary/salt) onward: silence. The Opening Run continues through slot 15 on content.md's choreography (scripted type-in at slot 9, first drift at slot 10).
6. **Locked-category slots** (5, 6, 9, 11): the card back's fact slot carries one mono metadata fact — `WETWARE · locked shelf · 10 previews waiting` — and these cards do **not** decrement preview pools (content.md §7).
7. **After slot 15:** one **ritual interstitial** card (grammar in §11) teaches the ritual — pin this tab, the keyboard works, "works best living next to your agent." Copy → voice.

Then the normal stream (the shuffle takes over at card 16). Onboarding is one persisted flag; the dev panel resets it. The `space →` and `1–4 ↵` hints live on the rail's right for the user's first 10 cards ever, then retire permanently.

---

## 9. The quiet pages

### Menu overlay (full-screen; `≡` or `Esc`)

```
┌──────────────────────────┐   The header wordmark is `phoebe.` — lowercase
│ phoebe.               ×  │   Spline Sans Mono, terminal period (R20).
│                          │   Rows: Mono 13 caps in 56px hit areas;
│   CATEGORIES             │   current page ink, others ink-2.
│   LEDGER                 │
│   SETTINGS               │   Fade in 160ms. Esc / × / tap-outside-text
│   ──────────             │   returns — to the same undismissed card.
│   DEV                    │   ← only when dev flag set
│                          │
│   day 12 · lvl 7         │   three facts, t-data, ink-2. No CTAs, ever.
│   · 3 rematches waiting  │   (The menu is the entry surface — R10; the
└──────────────────────────┘    rematch line lives here, gameplay §6.3.)
```

### Categories — tile grid + MIX

```
┌──────────────────────────┐
│ ← CATEGORIES             │
│ ┌───────────┬───────────┐│   2-col grid, 8px gap, tiles min-height
│ │ ▪ WORDS   │ ▪ MAPS    ││   120px, 1px --line border. Chip + name
│ │ met 47/50 │ met 31/50 ││   (Sans 15) + mono completion numeral
│ │ ▢▨▥▓█     │ ▢▨▥▓░     ││   (R3). Confidence: thin five-step
│ ├───────────┼───────────┤│   ink-ramp band at tile base (§6).
│ │ ▪ TIMELINES ▪ CONCEPTS ││
│ │ 🔒 7 previews│ 🔒 10 pre- ││   Locked: same visual weight — Radix
│ │            │    views  ││   LockClosed + mono counter, tile format
│ ├───────────┼───────────┤│   `7 previews` — the `n of 10` format
│ │ ▪ WETWARE │ ▪ MATTER  ││   belongs only to the in-card preview
│ │           │           ││   counter (§3.1). That is the ENTIRE
│ │           │           ││   treatment (paywall doc §4). Post-
│ │           │           ││   exhaustion: `0 previews · full deck`.
│ └───────────┴───────────┘│
│ ┌───────────────────────┐│   Tapping ANY tile plays it immediately —
│ │ MIX — all of the above ││   locked tiles deal a preview card, or the
│ └───────────────────────┘│   pricing card if the pool is spent.
└──────────────────────────┘   MIX = default play mode, full-width row.
```

**First-pin caption (one-time — voice §5.14, `oneTime.firstPinLine`):** the first time the user *ever* enters focus mode (§2), one caption renders beneath the just-pinned tile — t-micro, ink-2, ≤70 chars (the captions budget, §14): `Just {CATEGORY}, then. The other facts will wait. They're patient.` It fades in at the tap (riding the 160ms page transition) and re-renders beneath the pinned tile on any return to this page while that first-ever pin is still active; once that pin ends, it retires forever. No other tile commentary exists.

### Ledger — Co-star editorial: big mono numerals, thin rules, no charts-as-decoration

The stats page is named **Ledger** everywhere (R3); gameplay §8 governs its contents. Hierarchy: **Reclaimed is the headline stat**, above level and streak. 24px Phoebe in calm static idle near the title (mascot.md §6.2).

```
┌──────────────────────────┐
│ ← LEDGER           (˙ᵕ˙)  │   24px bird, breath + blink only
│                          │
│  312                     │   t-numeral. The headline stat — re-encounter
│  RECLAIMED               │   IS the progression. "facts that got away,
│                          │   then didn't."
│  level 7 · Pattern Recognizer   ← Ledger spells `level` (voice §5.18/§9);
│                          │      `lvl` is menu-footnote chrome only (A23)
│  ▓▓▓▓▓▓▓░░░  728/1,040 sparks      ← 2px hairline + mono fraction; the word
│                          │           "sparks" lives only here + level-up card
│  day 12 · best 23        │   streak current / best
│                          │
│  DECK SHAPE              │
│  ▪ WORDS    settled 31/50  ▢▨▥▓█ │  five-step ink ramp per category (§6)
│  ▪ MAPS     met 47/50      ▢▨▥▓░ │  + completion numerals on every row (R3)
│  ▪ TIMELINES  (7 previews left)  │
│  …                       │
│  1,284 answers · 412 met │
│  64 settled · best chain 11
│                          │
│  3 cards are waiting for a rematch   ← tap starts the stream
│  ────────────────────    │
│  shuffle: confidence-weighted · based on science™
│  things we don't track: time spent here, your
│  accuracy percentage, how fast you answer, or how
│  you compare to anyone.  │   ← gameplay §8's refusal footer, in voice
│  saturday is none of our business.   ← weekend streak rule, disclosed (R10)
└──────────────────────────┘
```

**Refused, permanently (R3 / gameplay §8): no accuracy %, no days-with-phoebe, no calendars or heatmaps, no time-spent, no due-counts.** "Based on science™" appears exactly once in the app — on the shuffle row above. The Ledger carries **no paywall surface in v0.5**: the "… · 2 of 6 categories" fact line is deferred per paywall.md §6.4/§9 — it ships only post-v0.5, with Workstream B/E sign-off, and only if the Ledger design absorbs it as information rather than promotion.

### Settings — one flat screen, mono section labels, no nesting

`APPEARANCE` light / dark / system · `MOTION` full / reduced · `SOUND` off (stub) · `FULL DECK` — `you have 2 of 6 categories · $4/mo` → opens the pricing card (paywall doc surface #3) · `DATA` — export JSON, plus the danger row at the bottom: **`Erase everything`** (voice §5.16's label, sentence case). Its double-confirm is **inline, not a modal**: the first tap expands the row in place to voice's confirm copy — `Erase everything?` / `Sparks, streak, history — gone. The cards will meet you as a stranger.` — with two option-row-styled actions, `Erase` and `Never mind`; tapping anywhere else collapses it · `ABOUT` — `phoebe.` wordmark (mono), version (×5 taps enables dev), one voice line · `DEVELOPER` (dev-flag only). shadcn `Switch`, squared. No Categories row — per-category toggles do not exist in v0.5 (R4).

---

## 10. Paywall surfaces (compliance with paywall.md — DESIGN-FINAL)

The stream is **not** paywall-free — the paywall doc's exhaustion card is part of the loop's grammar, and that doc governs. The complete surface list:

1. **Locked tile** (Categories): `LockClosed` + mono counter. Nothing else — no badge, no pulse, no PRO flame, no shame-graying.
2. **Preview play:** tapping a locked tile deals a real card immediately — full loop, full XP/streak/chain/shuffle credit. The front's top-right slot shows `7 of 10` in mono ink-3, decrementing. Pool: 10 per category, one-time, lifetime; nothing refills, nothing expires, nothing counts down.
3. **The paywall card:** after the 10th preview's flip, the next draw in that category is the paywall card — exact card anatomy, it flips, copy is canon from paywall doc §4. Back holds the Full Deck pricing block + `[ Unlock — $4/mo · $24/yr · $72 once ]` and `[ Keep playing free ]` as option-row-styled buttons. In v0.5 Unlock flips once more to the honest dev-note face. Shown once unprompted, then user-initiated only.
4. **Settings line** (§9): `Full Deck — you have 2 of 6 categories · $4/mo` → opens the pricing card.

That list is exhaustive — three surfaces, matching paywall.md §4's canonical list (locked-tile tap, exhaustion paywall card, Settings line; items 1–2 above are the two states of the locked-tile tap). Anything else is a bug with severity "brand damage." The **Ledger fact line is not a v0.5 surface** — deferred per paywall.md §6.4/§9 (see §9).

---

## 11. Special beats & edge states — one grammar, listed exhaustively

Non-quiz beats use the **system-card sub-grammar** (§3): full card anatomy, no category chip, no verdict, no XP, chain-transparent; advance = tap anywhere (plus `Space` / `Enter` / `→`); at most one option-row-styled action. This list is exhaustive (R18) — a special beat not on it does not exist.

- **Cold open** — §8.
- **Ritual interstitial** (one-time, dealt after Opening Run slot 15 — R4): system card; up to three short lines teaching the ritual — pin this tab / the keyboard hint / "works best living next to your agent." Copy → voice. Tap anywhere continues.
- **Welcome-back card** (first open after ≥7 days away): a **non-quiz system card dealt before the first draw**, carrying voice §5.9's return strings (`{n} days. The deck kept your seat.` / 30+: `It's been a while. Everything you forgot is still here.`). The absence count renders as quiet system copy, never an accusation. Then **gameplay §6.4's warm start governs the first real draw** — a gap-eligible B1 rematch or a curated opener. Mascot: asleep, then the wake, per mascot.md §5.3. *(Deleted per R9: the "first 3 deals are high-confidence re-encounters" rule — hidden difficulty manipulation violates the honesty ledger.)*
- **Drift cards** (breathers — voice names them `drift`): **a single face** — one line of text on an otherwise empty card, a micro mono `drift` label as the only chrome, tap anywhere to continue. **No flip, no back face, no button** (R15). No verdict, no XP, chain-transparent. The first-ever drift carries one teaching line (voice §5.10); after that, silence. Cadence: one per 10–14 quiz cards (uniform jitter), blind to performance, never the first card of a sitting, never consecutive, never immediately after a miss, deferred while chain ≥ 4 (gameplay §7). Quoted/attributed drift cards are banned — house-written only.
- **Level-up interstitial** (dealt into the stream after the flip that crossed the threshold — never a modal): a **single face** — headline `Level {n}.` in `t-numeral` (voice §3/§5.7), the level title, one voice line, and the stat-snapshot line, all on the same face (gameplay §5.2). No flip, no back face; advance = tap anywhere per the sub-grammar above. Detail in §7.
- **Saturation card** (one-time, when every free card has been met once — R18): system card; states the fact, explains the re-encounter game, notes the locked shelves exist — information, not promotion (the body renders the actual locked-shelf count from data, never a hardcoded "four" — A16). Copy is voice §5.12's card: `You've met every card here once. Now the real game starts.` Tap anywhere continues.
- **Export-reminder card** (one-time, day 14 — R18): system card; "your progress lives in this browser — here's a copy." One option-row-styled action — `export JSON` (the same export Settings carries); tap anywhere else continues.
- **Leave-nudge card** (quiz card 30 of a sitting, once per sitting — gameplay §7/R20): system card; *"Card 30. Your agent is probably done. Go look — we're not going anywhere. That's the whole point of us."* Tap anywhere dismisses. There is no second nag.
- **Fallback-notice card** (one-time, ever — `oneTime.fallbackNotice`): dealt when the shuffle first degrades to gameplay §2.3's round-robin fallback (small pinned pools, fully settled decks), immediately before the first fallback draw. System card; copy is voice §5.14's line: `You've settled most of this. Cards will repeat. That's the deal.` Tap anywhere continues. (The 54-char line exceeds the ≤40 verdict sub-line budget — R2 — hence a card, not a sub-line.)
- **Paywall card** — §10. Exact quiz-card anatomy; it flips.
- **"All caught up":** structurally cannot happen — the stream is neverending; in single-category focus the shuffle re-deals per gameplay §2.3's fallback (announced once, ever, by the fallback-notice card above), interleaving drift cards. **No "done!" screen exists, on principle.**
- **Loading / cold start:** a blank bordered card with a blinking mono block caret, ≤400ms before content (local-first). No spinners anywhere in the product.
- **Mid-card abandon:** state persists; reopening resumes the same card front. Leaving costs nothing — the locked promise, honored literally.
- **Type-in reveal / empty submit:** the `Reveal (counts as a miss)` text button under the input; an empty submit performs the same action — flips to the full reveal, counts as a miss (R14). No border-tick-only dead end; no card may trap the user.
- **Preview pool exhausted:** the paywall card, §10.

---

## 12. Accessibility & input

- **Keyboard-complete loop** (also the actual mid-coding usage posture — one hand, no mouse): `1–4` answers options; `↑/↓` + `Enter` walks options (switch users); `Enter` submits type-in (autofocused); `Space` / `Enter` / `→` advances system cards and any back; `Esc` closes any overlay, or opens the menu if none is open; `Ctrl+.` toggles the dev panel; `Tab` order on the front: options 1→4, then chrome; on flip, focus moves to the card (the continue target).
- **Focus:** `:focus-visible` = 2px solid ink, 2px offset, sharp corners. Never `outline: none` without replacement.
- **Contrast:** all load-bearing text ≥4.5:1 (values in §6); `ink-3` is decorative-only; category color never carries text; verdicts are ink text paired with an (optional) ink square — never color-coded (R13); confidence pairs the ink ramp with bar length and the missed-step hatch (§6). No information is color-only.
- **Screen readers:** one polite `aria-live` region announces verdict + correct answer + payoff after the flip ("Reclaimed. Canberra. Purpose-built because…"). Options are real `<button>`s in a radiogroup pattern. The flip is `aria-hidden` choreography over real DOM state. Mascot and chain are `aria-hidden` decoration; their data is exposed on the Ledger.
- **Motion:** §4's reduced-motion mapping; OS preference honored automatically plus an independent manual toggle.
- **Targets:** ≥44px everywhere; option rows 56px; the continue target is the entire card.
- **No timers, countdowns, or auto-advance** — the zen decisions make the app inherently friendly to slow interaction. Not an accident; the same value.

---

## 13. Dev panel

shadcn `Sheet` (right, 360px at `md:`; bottom sheet below). `Ctrl+.` or Settings → version ×5. All Mono, all gray, deliberately ugly-plain so it is never mistaken for product.

**Contents are the canon list of adjudication R19:** tech.md §10's section list, plus gameplay.md §14's auto-player / simulation runner, plus a **read-only per-card state JSON view**. Cut, per the same ruling: the editable per-card state table, the draw-trace UI (draw decisions become structured console logs behind a toggle), and fixtures-as-features (they become simulate presets). Kept here from the surface's prior list and confirmed by the canon: the **premium toggle** ("pretends you paid" — required by paywall.md), reset preview pools, motion-speed multiplier, theme toggle, reset onboarding, `DRAW_GAP_MS` and the other §4 timings via the live constants editor, and **mascot state triggers** (mascot.md §7.4 — they stay).

---

## 14. Content budgets (binding handoff → Workstream A)

**This is the one character-budget table (adjudication R2)** — content.md §9's lints, the tech validator, and voice.md §8's line budgets adopt it verbatim. Measured at the worst case: 304px text width (base Stage, card padding 24). Layout never scrolls or clips inside a card; these budgets plus the §1 fit proof are what guarantee it.

| Element | Budget | Renders as |
|---|---|---|
| Prompt | **≤90 chars** | ≤3 lines @ 24px for ≤75 chars (≤60 earns 32px); 76–90 chars drop to 21px (`t-prompt-long`), ≤4 lines — math in §1 |
| Option label | **≤36 chars** | 1 line @ 16px (2-line tolerance inside the 56px row, ≤2 only) |
| Answer (back) | ≤40 chars | ≤2 lines @ 28px |
| Payoff line | **≤140 hard / ≤110 target** | ≤3 lines @ 17px (4 tolerated at base) |
| Type-in answer | **≤12 chars** | mono 20px input |
| Verdict stamp | **≤18 chars** | t-verdict — RIGHT. / NOT QUITE. / RECLAIMED. / RECOVERED. (A1) |
| Verdict sub-line | **≤40 chars** | t-data, 1 line (2 tolerated) |
| Other sub-lines | **≤60 chars** | t-data / t-micro (incl. the day-stamp rider + grace-disclosure lines, §3.3) |
| Onboarding captions | **≤70 chars** | t-micro |
| Category name | ≤14 chars | chip labels, tiles, Ledger rows |
| Voice lines (interstitials) | ≤90 chars/face | prompt-grammar sizes |

Category names and hues per §6 (WORDS, MAPS, TIMELINES, CONCEPTS, WETWARE, MATTER). The first session is content.md §7's Opening Run, verbatim; onboarding only layers captions on it (§8). Locked categories' best 10 cards are the storefront window (paywall doc).

---

## 15. Build notes (handoff → Workstream G)

- **Motion (framer-motion):** `AnimatePresence mode="wait"` for the stream (tech §1 / R5 — `popLayout` is banned; exit and entry must never overlap); one `<Card>` component with `front` / `back` children and a `rotateX` motion value; springs exactly as §4 tokens; the empty beat is a real `DRAW_GAP_MS = 600` delay between exit-complete and draw-start (config-driven, gameplay §13 — never overlapped); `useReducedMotion()` + the manual setting feed one `motionMode` value.
- **shadcn/ui usage:** `Sheet` (dev panel), `Switch` (settings), `Button` (interstitial actions; `outline` look matches option rows). `Dialog` is **unused in the loop — no modals, by decree.** Option rows and the card faces are custom components.
- **Tailwind/shadcn mapping:** §6 variables in `:root` / `.dark`; `fontFamily.sans: ['Spline Sans', …]`, `fontFamily.mono: ['Spline Sans Mono', …]`; `borderRadius` zeroed globally.
- **Schema hooks:** card/category carry `tier: 'free' | 'premium'` (content.md §10 is the canonical schema); entitlement behind one `useEntitlement()` boundary; preview counters and shuffle memory in local persistence (paywall doc handoff). Chain-reset/sitting rules are gameplay §13's constants.
- **Cut order if v0.5 squeezes:** mascot reaction variety → receding chrome → first-draw ceremony → drift cadence. **Never touch a flip timing, the commit-hold, the empty beat, or the asymmetry rule** — they are the product's feel.

---

## 16. Decision log — the contested calls, settled

1. **480px Stage over 560px cards** (V3 over V1/V2). The brief makes the ~400px card column the invariant; a near-constant column width means one type scale, identical line breaks everywhere, and a zero-rework popup port. Desktop multi-anything was never on the table.
2. **`rotateX` flip with V1's spring and cascade** (V3's metaphor, V1's physics). Top-edge-tips-away matches a flashcard on a table and shares the stream's vertical axis (deck below, discard above). 520ms with ~3° overshoot — slower than typical because the flip is the paycheck.
3. **Red does not exist** (V1, strengthened — and extended post-reconciliation). The `--wrong` token from V2/V3 is deleted; `NOT QUITE.` is ink. The original call kept a green `--correct` square beside `RIGHT.`; that token is now deleted too (R13 — category colors are the only hues), so verdicts are entirely ink and the chroma rule is absolute.
4. **`RECLAIMED.` third verdict + `↺ n` front marker** (V2). Together they make "re-encounter is the leveling system" legible end-to-end at near-zero volume. Reclaimed is the headline metric on the Ledger. *(Post-reconciliation: Addendum A1 adds `RECOVERED.` as the fourth fixed stamp for same-sitting recovers — §3.3.)*
5. **The chain lives with the mascot on the perch rail** (V2's instinct, mascot.md's geometry). The card carries exactly one thought; the mascot is the scorekeeper — gamification gets a heart instead of a HUD.
6. **V3's persistent XP hairline in the stream: rejected.** Elegant, but a progress bar on screen at all times violates "the stream shows only what changed in the last five seconds." XP exists as the back-tick, the level-up card, and the Ledger. The 2px hairline survives on the Ledger.
7. **V2's onboarding mechanism wins** (<10s to first flip, no picker, decaying captions, staged mascot entrance) — now layered onto content.md's Opening Run per R4 rather than picking its own cards. V1's category-picker card is rejected — it contradicts the locked paywall structure (4 of 6 categories aren't toggleable).
8. **V2's "the paywall never appears in the stream": overruled.** The DESIGN-FINAL paywall doc specifies an in-stream exhaustion card in card grammar; this design absorbs it (§10). V2's restraint instinct survives as the exhaustive-surface-list rule.
9. **No strikethroughs on wrong picks** (V3 over V1/V2). "you said X" is stated, not struck — crossing out the user's answer is a small punishment glyph and the asymmetry rule forbids it.
10. **No per-category mute in v0.5** (cut from V1/V2). Play model is MIX-or-focus via the Categories tiles; muting adds a settings surface, an empty state, and a contradiction with locked tiles, for marginal v0.5 value. Revisit post-v0.5.
11. **Payoff line in full ink** (V2/V3 over V1's secondary ink). It is the product; the cascade sequences attention without graying the payload.
12. **Streak appears nowhere in stream chrome** (V1/V3 over V2's header streak); its only loop presence is the once-daily `day n` on a card back. Cumulative numbers idling on screen are a quiet guilt mechanic.
13. **Page bg = card bg with a 1px ink border** (V1/V2 over V3's two-surface scheme). The border does the work; flatter, starker, fewer tokens.
14. **Wordmark stays in the stream header** (V1/V3 over V2's brandless stream) — UGC screenshots are the distribution plan; the wordmark sits at ink-3 and recedes during the thought.
15. **One card grammar for every special beat** (V3, elevated to Law 6) — onboarding, drift, level-ups, welcome-backs, and the paywall all speak the card grammar or don't exist.

## 17. Changelog — reconciled per adjudications-2026-06-10.md

Where entries 1–16 above conflict with the memo, the memo governs. Changes applied in this revision:

- **R2** — budgets re-based (prompt ≤90, option ≤36, payoff ≤140/110, type-in ≤12, stamp ≤18, sub-line ≤40, other sub-lines ≤60, captions ≤70); `t-prompt-long` 21px added; 400×600 fit proof re-run with the 90-char/4-line prompt, math recorded in §1.
- **R3** — stats page is the **Ledger** everywhere; "71% right" and days-with-phoebe deleted; Reclaimed-first hierarchy; per-category completion numerals on tiles and Ledger rows; gameplay §8's refusal footer; "Based on science™" once, on the shuffle row.
- **R4** — onboarding re-based as caption choreography on content.md's Opening Run slots 1–4; no picker; locked-shelf back fact; post-run ritual interstitial.
- **R5** — the 60ms exit/draw overlap deleted; exit completes, ~600ms bare stage (`DRAW_GAP_MS`, never overlapped), then the draw; spring vocabulary kept.
- **R7** — verdict anatomy = fixed mono stamp (RIGHT. / NOT QUITE. / RECLAIMED.) + rotating ≤40-char sub-line from voice's pools; first-miss override kept.
- **R9** — "first 3 deals are high-confidence re-encounters" deleted; welcome-back is a non-quiz card with voice §5.8 strings before gameplay's warm-start draw.
- **R10** — day-stamp stays on the day's first card back only; menu footnote carries `day · lvl · rematches`; menu defined as the entry surface; weekend rule disclosed on the Ledger.
- **R11/R12** — footer replaced by mascot.md's perch rail (1px hairline, bird left 40px/32px, chain right; key hint shares the rail's right for the first 10 cards only); chain shows at ×3, fades over `CHAIN_FADE_MS = 600`, breaks with zero copy; this doc's blink/reaction timing numbers deleted — mascot.md §11 is the single source.
- **R13** — confidence ramp extended to five steps (hollow / 15%+hatched / 35 / 60 / 100); reclaim color pulse fires post-reveal in the cascade, category color, the only moving color; no flip "thunk."
- **R14** — type-in gains the `Reveal (counts as a miss)` button; empty submit = same action; border-tick-only behavior deleted.
- **R15** — drift cards are a single face, tap-anywhere, `drift` micro-label only; no flip/back/button; first-ever teaching line then silence; quoted breathers banned.
- **R18/R20** — copy-card affordance added to the back; §11 made the exhaustive special-beats list with grammar for the saturation, export-reminder, ritual-interstitial, and leave-nudge cards; level-up/welcome-back/paywall confirmed in the one grammar.
- **R19** — dev panel contents defer to tech.md §10's canon list + auto-player + read-only state view; draw-trace UI and editable state table cut.
- **R20** — wordmark `phoebe.` (mono, terminal period) everywhere including cold open and menu; XP ticks render full stacked amounts per gameplay §4 (wireframes updated); placeholder category names replaced with WORDS/MAPS/TIMELINES/CONCEPTS/WETWARE/MATTER; routing stated as store enum + `pushState` shim, and back-button claims scoped to the shim.
- **Verification sweep (2026-06-10, post-reconciliation)** — chain counter corrected to the bare `×{n}` in all stream chrome (§3.1, §3.3, §5, §7, §8) per voice §3/§5.6/§9 — the word "chain" never appears in stream chrome (the stale voice §5.5 citation fixed); chain milestone lines (voice §5.6) given their rendering surface: the verdict sub-line of the threshold-crossing card's back (§3.3/§7), outranking the witty/plain rotation, never on the rail; §15 `AnimatePresence` corrected from `popLayout` to `mode="wait"` (tech §1 / R5 — exit and entry never overlap); the Ledger fact line removed from §9's wireframe and §10's surface list — paywall surfaces restored to paywall.md §4's exhaustive three, fact line deferred post-v0.5 per paywall §6.4/§9.
- **Second verification sweep (2026-06-10)** — §7 streak row: the "one dry line on the next return" survivor deleted per R10/voice §5.8 — streak reset produces zero copy, ever; the next once-daily day stamp simply reads `day 1` (the stale voice §5.7 citation removed). Level-up interstitial corrected to gameplay §5.2's single face (§3, §7, §11): headline `Level {n}.` in `t-numeral` (sentence case + period per voice §3/§5.7 — `LVL 8` deleted), title, one voice line, and the stat-snapshot line on the same face; flip/back deleted; advance = tap anywhere per the system-card sub-grammar — the paywall card is now the only flipping special beat.
- **Third verification sweep (2026-06-10)** — **`--correct` deleted** per R13 precedence (gameplay §1 / tech §2: category colors are the ONLY hues; ux yields): the RIGHT./RECLAIMED. stamp squares render in ink (§3.3) — the stamp text is the non-color cue and the reclaim's post-reveal category-color pulse stays the only moving color; Law 4's `--correct` clause struck, the §6 token row removed, §12's `--correct` AA note removed, §16.3 annotated. **Three voice strings given rendering surfaces:** the day-stamp rider pool and the one-time two-line grace disclosure render as up to two micro-mono lines beneath `day 12` in the back's bottom-left slot (§3.3, §7), folded into §1's fit proof (back worst case ≈445px — still under the front's); the one-time first-pin line renders as a t-micro caption beneath the just-pinned tile on the Categories page (§9, `oneTime.firstPinLine`); the one-time fallback notice becomes a system card added to §11's exhaustive list (`oneTime.fallbackNotice` — its 54-char line exceeds the ≤40 sub-line budget, so it gets a card, not a sub-line).
- **Final pass per Addendum A (2026-06-10)** — **A1:** `RECOVERED.` added as the fourth fixed stamp (§3.3, §5, §14): 8px ink square, same-sitting recovers, full stacked tick `+15` (10 base + 5 recover), sub-line from voice's recover pool; the RECLAIMED. bullet corrected (same-sitting recoveries stamp `RECOVERED.`, no longer `RIGHT.`). **A11:** the verdict sub-line made conditional (§3.3): the 70/30 plain/witty weighting applies at the draw level — a plain draw renders the bare stamp with **no sub-line** (~70% of ordinary flips); a witty draw renders one ≤40-char line from voice's pools (§5.3); the reclaim/recover pools (voice §5.4) are all-personality and always sub-lined; the first-ever-miss teaching override stays as the single licensed >40-char exception. **A20:** the "3-for-3 at card 3" first-run branch deleted (§8.4) — the chain caption `it counts. quietly.` fires the first time the chain reaches ×3, whichever card. **A22:** card content top-biases within the body; max card height = body − 40px so a 40px clearance band above the perch rail stays card-free (bird never overlaps a card); fit proof re-run (§1): a two-step compression ladder (vertical padding 24→16, then the two ≥32 gaps →24) puts the 3-line and 4-line worst cases at 458px against the 464px cap at 400×600; back worst case ≈429px; §3/§5 carry the cap and the ladder. **A23:** menu footnote keeps `lvl` (canonical mono abbreviation); the Ledger row corrected to spell `level` per voice §5.18/§9. **A16 (incidental):** the saturation card's "four locked shelves" wording replaced with the data-driven locked-shelf count. **Leftover minors:** cold-open button is `Draw a card` (voice §5.1 case law — sentence case, "Draw" the universal verb) and the cold-open voice lines updated to voice §5.1's final copy; Categories locked tiles show `7 previews` — the `n of 10` format belongs only to the in-card preview counter (§3.1, paywall §4); §11's stale voice cites fixed (welcome-back → voice §5.9, drift teaching line → voice §5.10, saturation card → voice §5.12) and §3.3's pools cite corrected to voice §5.3–5.4 with an explicit pointer to voice §8's sub-line arbitration order; Settings danger row is `Erase everything` with voice §5.16's confirm copy rendered in the inline double-confirm pattern (not a modal); the browser-back claim re-scoped to the pushState shim reality (one entry per quiet page, three sub-views only, menu overlay never in history — matches tech.md verbatim).
