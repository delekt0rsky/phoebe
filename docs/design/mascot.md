# Phoebe — Mascot Design (Workstream C)

*Status: DESIGN-FINAL for v0.5. Reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md) (rulings R4, R7, R11, R12 touch this doc; see §10 reconciliation record, including the post-reconciliation verification sweep: Recovered/Settled reactions §5.2, idle growth §5.4). Synthesized from three proposals; this document is canon. A developer should be able to author the SVG, the CSS, and the state machine from this doc without guessing. Cross-references: [voice.md](voice.md) (mute rule, naming, copy beats), [paywall.md](paywall.md) (mascot never sells), v0.5 spec (loop, zen/dopamine axis).*

---

## 1. Identity

**The mascot is an Eastern Phoebe (*Sayornis phoebe*) — a small, drab, gray flycatcher — and her name is Phoebe. Canonically, the app is named after the bird.**

Why this is the right animal and not a pun retrofitted onto the working title:

- **Her biology is the core loop.** A phoebe is a perch-and-sally flycatcher: it sits motionless on a wire, watching, then darts out, catches one small thing, and returns to the perch. Idle → grab one fact → return to idle. The mascot doesn't *represent* the product; she *does* the product.
- **She has a built-in idle animation.** Real phoebes pump their tails constantly while perched. One rotating wedge makes stillness read as alive.
- **She is famously plain.** Gray-brown, no crest worth bragging about, a two-note song. The anti-peacock. A brand whose promise is "you maybe won't learn much" cannot have a manic owl; it can have a small gray bird that watches you and is quietly pleased when you get one right.
- **She carries the progression metaphor in her actual history.** The eastern phoebe was the first bird ever banded in North America — Audubon, 1804, silver thread on the leg — to see if it would come back to the same perch the next year. It did. Re-encounter *is* the leveling system; the bird is the existence proof. **This fact ships as a card in the deck** (handoff to Workstream A, §12) — the mascot is canonically in the content, and the card is the only place the app ever explains the joke.
- **Her call is her own name** — *fee-bee*, two flat notes. A creature that sits alone repeating its own name to nobody is the brand's self-aware warmth in one image. (Free audio branding later; in v0.5 the call exists only as a silent visual, §5.)

If the app's working name ever changes, the bird keeps hers, and "the app was named Phoebe before anyone checked what a phoebe was" becomes brand lore in exactly the right register.

**Personality, five adjectives: watchful, deadpan, patient, honest, secretly fond.**
She observes more than she emotes. She never panics, never begs, never performs. Her warmth leaks out in small involuntary gestures — a hop she didn't quite mean to do — which is more endearing than scripted enthusiasm could ever be.

**Naming note:** in-app copy never names her (locked by voice.md §1: the system never narrates the mascot). Her name lives in marketing surfaces, the repo, and this doc. Players who meet the Audubon card get to connect it themselves.

---

## 2. Character rules — the honesty contract

Every rule below is a hard ban, derived from "is this honest?":

1. **Phoebe never reacts negatively to the user.** A wrong answer gets curiosity about the fact, never disappointment in the person. The judgment vocabulary (drooping, frowning, head-shaking, wincing) does not exist in her body. The shuffle already responds to wrongness; the bird doesn't pile on.
2. **Phoebe is not a conversion surface.** She never appears on the paywall card, the pricing sheet, or Settings. (The locked-category sheet no longer exists — per adjudication R8, tapping a locked tile deals a preview card immediately.) She never points at locked content. The moment the bird sells something, the brand dies. (Binding per paywall.md §5; she *does* react normally during preview-card play — those are real cards.)
3. **Phoebe never guilts.** No crying over broken streaks, no pining animations, no "where were you" body language. Long absence = she was napping. Streak loss = nothing at all (§5).
4. **Phoebe never demands attention.** She is peripheral by design: motionless while you think, reactive only in the beat where your attention is already released.
5. **Phoebe is mute. Permanently.** No speech bubbles, no tooltips, no captions, no quips. Locked by voice.md ("copy never speaks as the mascot, never quotes it, never narrates its feelings"). Her body is her entire vocabulary — which keeps her honest, because a hop can't be focus-grouped into marketing copy. See §8.
6. **Phoebe never takes a semantic color.** Categories and confidence own color; the bird owns ink. `currentColor` and `var(--background)` only, forever.

---

## 3. Visual design

### 3.1 Construction

Drawn in **three-quarter-left profile, facing right** — toward the card content when she sits at the left end of the perch rail. (If ever placed right of content, mirror with `scaleX(-1)`.) Profile is non-negotiable: birds read in silhouette at small sizes; a front-facing bird at 24px is a potato.

The governing visual idea, kept from all the proposals' strongest overlap: **the body is the only soft form in an app of sharp corners — and the tail is a hard-cornered, square-cut wedge**, cut like the UI's own rules and cards. She is made of both vocabularies: soft heart, sharp world. The tail is also the part of her that moves most, so the UI's geometry is the part of her that's most alive.

Reference geometry (`viewBox="0 0 96 96"`, `overflow: visible`; coordinates are normative — tune by eye, preserve ratios and squint-test results):

| # | Element | Geometry | Fill / stroke |
|---|---------|----------|----------------|
| 1 | Body | Single closed path: union of head circle c(60, 32) r 16 and body ellipse c(47, 58) rx 23 ry 21, faired into one comma-shaped silhouette with **no neck pinch**. Subtle crest bump: the path rises ~3 units above the head circle near (55, 15) — the phoebe's field mark, and the only feature detail the silhouette gets. Head ≈ 45% of total height (cuteness ratio). | `currentColor` |
| 2 | Tail | Square-cut trapezoid: root edge (26, 59)–(26, 65) (6 wide), tip edge 21 units left, 5 wide, **sharp 90° corners, no rounding**. Pivot at root center (26, 62). Resting rotation −20° (negative = counterclockwise = tip drops below horizontal; relaxes to −24° at L20 — §5.4). | `currentColor` |
| 3 | Eye socket | Knockout circle c(63, 30) r 5.5 — large relative to the head; cuteness lives here. | `var(--background)` |
| 4 | Pupil | Circle r 2.75, resting at (64.5, 29) — offset forward and up: her resting gaze is *at the card above*, reading along with you. | `currentColor` |
| 5 | Lid | Rect 12×12 clipped to the eye circle, parked above it; blink slides it down (`scaleY` 0→1, `transform-origin: top`). Because the lid is body-colored, a closed eye vanishes into the silhouette — asleep, she is indistinguishable from a plain ink blob, which is the joke. | `currentColor` |
| 6 | Beak, top wedge | (75, 30) → (84, 33) → (75, 35). Rotates −12° at its base for exactly one event (the call, §5). | `currentColor` |
| 7 | Beak, bottom wedge | (75, 34) → (83, 34.5) → (75, 37). Closed, the two wedges read as one short flat triangle ~9 long — phoebe beaks are stubby. Never opens except the call. | `currentColor` |
| 8–9 | Legs | Two 1.5-unit strokes: (40, 77)→(38, 86) and (53, 77)→(55, 86). Feet baseline at y = 86, which is what aligns to the perch rail. | `currentColor` |
| 10 | Call arcs | Two arcs, 2px stroke, `vector-effect: non-scaling-stroke`, radii 6 and 10, centered ~6 units beyond the beak tip (~(90, 32)). Opacity 0 at rest; level-up only (§5). The only mark she ever emits. | `stroke: currentColor` |

**The perch is not part of the SVG.** She stands on an existing 1px UI hairline (§6). No platform, no ground, no shadow — no drop shadows anywhere, ever.

### 3.2 The front-facing pose ("the look")

A second group inside the same SVG, hidden by default, used for exactly two events (reclaim and tap, §5): same body path; profile eye/beak hidden; two knockout eyes r 4.5 at (50, 30) and (66, 30) with centered pupils r 2.25; beak reduced to a 5×4 `currentColor` diamond at (58, 36).

**Poses are hard-swapped, never morphed.** Profile→front is a same-frame opacity cut, like a two-frame sprite. Morphing is gooey; cuts are graphic. This is a yuru-chara reduced to set theory, not a Pixar rig. (Transform *animation* — hops, tilts, wags — is fine; it's path interpolation that's banned.)

### 3.3 Size ladder

| Size | Where | Detail |
|------|-------|--------|
| **96px** | Featured surfaces only: start/empty state, first-run cold open (at E's discretion), long-absence wake. (The level-up renders as an in-stream card per adjudication R20, not an interstitial — the call plays at rail size.) | Full detail: legs, crest, pupil offset visible |
| **40px** | In-session, desktop perch rail | Legs hidden; body sits directly on the rail (apply `translateY(7)` in viewBox units so the body bottom, y ≈ 79, meets the baseline) |
| **32px** | In-session, extension-popup rail (~400×600) | Same as 40px |
| **24px** | Ledger | Static idle only (breath + blink); at 24px the eye knockout renders ~1.4px and the silhouette + square tail still read unmistakably as "small perched bird" — eye r 5.5/96 was chosen so the knockout survives 4× downscale |
| **16px** | Favicon | Separate static `favicon.svg`, 4 shapes exported from the same geometry: body blob + tail + beak + eye-hole. Squint test: round mass, hard diagonal slash, a dot — reads "small bird"; nothing else in a tab bar looks like it |

### 3.4 Color, light/dark

Pure inversion, zero special-casing: every fill is `currentColor` (the app's foreground/ink token) or `var(--background)`. Light mode: near-black bird on paper — true to species, roughly. Dark mode: off-white bird — same bird, different sky. No grays, no opacity tints, no gradients, no highlights at any size, and per §2 never a semantic color. Theming costs zero mascot-specific code and can never drift.

---

## 4. Motion system

### 4.1 Easing tokens (shared vocabulary, used throughout)

| Token | Curve | Use |
|---|---|---|
| `breath` | `cubic-bezier(0.37, 0, 0.63, 1)` | breathing, slow returns |
| `antic` | `cubic-bezier(0.32, 0, 0.67, 0)` | anticipation (ease-in) |
| `hit` | `cubic-bezier(0.22, 1, 0.36, 1)` | the expressive pose (ease-out-quint) |
| `settle` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | overshooting returns (back-out) |

### 4.2 Reaction grammar

Every discrete reaction is three beats: **anticipation** (80–120ms, small counter-movement, `antic`) → **hit** (150–250ms, the pose, `hit`) → **settle** (300–500ms return, usually `settle`). Nothing exceeds 1200ms except wake (~1300ms) — the wake exception is canon per Addendum A21: hard cap 1200ms; wake 1300ms. Nothing loops except idle.

### 4.3 Global governance (this is what protects the zen)

1. **Phoebe never animates while a card is face-up and unanswered, except breathing and blinking.** While you think, she is still. This single rule does more for one-thought-per-screen than any layout decision. Implemented as a `[data-thinking]` attribute that suppresses the tail-wag scheduler and all accent motion.
2. **Verdict first, bird second.** Reactions begin **150ms after** the flip's right/wrong reveal is visible, and complete within **1200ms** — inside the beat where the payoff line is being read. She confirms; she never announces. No pre-flip anticipation that could telegraph the verdict in peripheral vision — the flip is THE reveal, and the bird must not scoop it.
3. **One reaction per card.** Priority when events stack on one flip: **level-up > reclaim > settled > chain milestone > recovered > correct/wrong** (mirroring gameplay §10's tier ladder, T4 > T3 > T2 > T1; rarer beats win ties — within T3 the unprompted look outranks the deep pump, and a milestone outranks the perked hop within T2). Play only the highest; the others' copy still renders (copy is Workstream D's channel, the bird is a separate channel). No queuing, no spam. (The level-up renders as a card dealt into the stream per adjudication R20, not an interstitial — so the call plays on the crossing verdict beat per this priority rule.)
4. **A reaction in flight cannot be interrupted.** Events arriving mid-reaction collapse into the priority rule above; there is no second reaction.
5. **`prefers-reduced-motion`:** all transforms off; every reaction degrades to its blink signature (§7.3). The blink is the atom of the character.

---

## 5. Behavior set

### 5.1 The observing idle (the actual product)

Independent layers with non-harmonic periods, so stillness never reads as mechanical:

| Layer | Motion | Schedule | Runs while thinking? |
|---|---|---|---|
| Breathing | root `scaleY` 1.00 → 1.015, `transform-origin: bottom center`, `breath` | 3500ms loop, always on | yes |
| Blink | lid `scaleY` 0→1 in 80ms `antic`, →0 in 120ms `hit` | random 3–8s; 15% chance of a double-blink (+200ms) | yes |
| Tail-wag | tail rotate −20° → −34° → −20° (the down-pump), 450ms, `hit` down / `breath` up | random 9–18s; deterministic single wag on every card draw | **no** |
| Weight-shift | root rotate ±1° about the feet, 600ms `breath` | random 30–45s | **no** |
| Draw glance | head rotates 4° toward the incoming card + pupil shifts 1.5 units along; returns as the card settles | on every card draw, 450ms total | n/a (fires between cards) |

Resting gaze is up-forward, at the card — she reads along with you. There is **no pointer-tracking gaze** (cut, §10): when you are thinking she is a still silhouette, full stop.

### 5.2 Reactions

| Event | Name | Motion | Total |
|---|---|---|---|
| **Correct** | **the hop** | Antic: squash `scale(1.06, 0.92)`, origin bottom-center, 90ms. Hit: `translateY(−6)` (viewBox units) with stretch `scale(0.96, 1.06)`, 160ms; tail trails passively. Settle: land-squash `scale(1.03, 0.97)` then `settle` to 1 over 320ms, with one tail flick — the energy exiting through the tail. Small, physical, involuntary-looking: a bird's happiness leak. | ~570ms |
| **Wrong** | **the tilt** | Antic: tiny inhale `scaleY 1.02`, 80ms. Hit: head group rotates 8° about the neck (origin (54, 44)), 200ms; one slow blink at the apex (180ms down / 140ms hold / 200ms up); pupil drops toward the revealed correct answer — she's looking at the fact, not at you. Settle: head returns over 400ms `breath`. 1-in-6 variant: no tilt — she simply keeps watching the card 600ms longer. Reads as *"huh,"* never *"ugh."* | ~700ms |
| **Chain 5** | **double flick** | Two tail wags back-to-back, 2 × 260ms, snappier easing than idle. | ~520ms |
| **Chain 10** | **the fluff** | Body `scale` 1 → 1.08 → 0.98 → 1 over 320ms — feathers puffing, then settling. Birds fluff when content. | ~320ms |
| **Chain 20 / 50 / 100** | **the sally** | The only flight in the app, rare by design. Root translates along a small arc — keyframes 0% (0, 0), 40% (12, −20), 60% (18, −18), 100% (0, 0) — with ±6° rotation through the arc, 900ms. She leaves the perch, takes the lap a flycatcher takes when it catches something, and returns. Seeing it twice in one sitting should feel like an event. | 900ms |
| **Recovered** (B1 card missed earlier *this same sitting*, answered correctly — stamps `RECOVERED.`, the fourth fixed stamp (A1; gameplay §6.2), with the recover sub-line pool (voice.md §5.4) and the full stacked `+15` tick; tier T2) | **the perked hop** | The hop, perked: same antic squash `scale(1.06, 0.92)`, 90ms. Hit: `translateY(−6)` with stretch `scale(0.96, 1.06)`, 160ms — but the head rides 3° raised (origin neck) the whole way, attention up: she clocked that this one got away ten minutes ago. Settle: land-squash, then the double flick (2 × 220ms, the chain-5 move at softer easing) in place of the hop's single flick. Reads as *"oh — there it is,"* not triumph; the look stays in reserve — this beat is the trailer for tomorrow's Reclaim. | ~790ms |
| **Reclaim** (card missed in a *previous* sitting answered correctly — gameplay §6.1) | **the look** | Hard-cut swap to the front-facing pose (0ms), hold 600ms with one slow blink mid-hold, hard-cut back, then a single soft tail-wag to settle. She turns and looks *at you* — then goes back to watching the world as if nothing happened. No badge, no chime; the `RECLAIMED.` stamp (fixed mono stamp per adjudication R7; sub-line pool per voice.md §5.4) is the only text. Players discover the trigger themselves, which is the right way to teach that re-encounter is the leveling system. | ~800ms |
| **Settled** (card reaches B4 for the first time, ever — `everSettled` flips, the one-time settle bonus, gameplay §4; tier T3) | **the deep pump** | A T3-class beat that spends neither rare currency (no direct gaze — reclaim and tap own the look; no flight — the chain owns the sally). Antic: slow inhale, `scaleY` 1.03, 120ms `antic`. Hit: one deliberate tail pump past the idle range — −20° → −40° → −20°, 420ms, `hit` down / `breath` up — while the lid eases to half-closed and back (a contented half-blink, ~300ms, overlapping). Settle: 400ms `breath` to rest. Deeper and slower than any idle wag: a nod that exits through the tail. She files the card away and goes back to watching. | ~940ms |
| **Level-up** | **the call** | The only time the beak opens. Beak-top wedge rotates −12° at its base (100ms); the two call arcs draw in via stroke-dash, staggered 150ms (*fee*, *bee*); arcs fade by 1100ms; beak closes. She announces a level the way a phoebe announces anything: two flat notes, unimpressed, done. The self-naming bird marks a meaningless number by saying her own name — the brand in one gesture. Plays at rail size on the crossing verdict beat (the level-up renders as an in-stream card per adjudication R20, not an interstitial). | ~1100ms |
| **Streak continue** (first card drawn on a new streak day) | **noticed** | Double tail-wag on the draw. That's all. The `day {n}` stamp (voice.md §5.8 — lowercase micro mono, first card back of the day) does the counting; the bird just notices you came back to the perch. Fires on the draw beat, so it never collides with verdict reactions. | ~520ms |
| **Streak lost** | **nothing** | No animation, no pose, no state. Phoebe is on the perch, same as ever. The absence of a guilt reaction *is* the design. | 0ms |
| **Drift card** (breather, voice.md §5.10) | **the soft eye** | Lid eases to 40% closed for the duration of the card; breathing only. A card that asks nothing gets a bird that expects nothing. | passive |
| **Tap/click on Phoebe** | **the look, on request** | Same front-face cut as reclaim, 600ms, one blink, cut back. No tooltip, no text (mute is mute). You asked; she looks. Reclaim stays special because that look is *unprompted*. | ~700ms |
| **Long absence** (≥7 days, on app open) | **asleep / the wake** | See §5.3. | wake ~1300ms |

Tier mapping (gameplay §10): **T1** = the hop, the tilt · **T2** = double flick, the fluff, the perked hop · **T3** = the sally, the look, the deep pump · **T4** = the call. When events stack on one flip, §4.3's priority order resolves them.

### 5.3 Sleep and wake

On first open after ≥7 days away, Phoebe is **asleep on the rail**: head rotated 16° down into the body (tucked), lid closed (she is nearly a plain silhouette), breathing slowed to a 5000ms period at slightly deeper amplitude (`scaleY` 1.02). No banner, no decayed-streak theater; the system's return line (voice.md §5.9) renders on the first draw through the normal copy channel, never attributed to her.

On the first card draw she wakes: head untucks over 500ms `hit` → two quick blinks (+180ms apart) → the shake (root rotates ±3°, 3 cycles, 350ms — a bird shedding sleep) → one tail wag → draw glance → `[data-thinking]` stillness. Total ~1300ms. Zero guilt: she was napping, not pining. Phoebes wait; that is the entire point of this product.

### 5.4 Idle growth — cosmetic details at L5 / L10 / L15 / L20

Gameplay §5 grants the idle repertoire **one tiny cosmetic detail** at each of `MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]` (economy config) and hands the *what* to this workstream. Binding rules first: details are **idle-layer only** (never reactions, never new verdict behavior), cosmetic-only, never sold or withheld (gameplay §12's Never List), **transform/opacity on the existing anatomy only** (§7.2 — no new shapes, no new colors, ink stays ink), suppressed by `[data-thinking]` exactly like the layers they extend, and each must pass the same squint test as the base idle: a stranger should not notice; a regular should feel it.

| Level | Detail | Spec |
|---|---|---|
| **L5** | **The double pump** | The idle tail-wag gains a 1-in-4 chance of repeating once — second pump softer (−20° → −28° → −20°, same 450ms timing, `breath` both ways). Real phoebes multi-pump; she is relaxing into the perch. Schedule and thinking-suppression unchanged. |
| **L10** | **The stretch** | New idle layer: every 60–90s (random), root `scaleY` 1.00 → 1.045 → 1.00 over 900ms `breath` with the head rising 2° and settling back — a bird loosening up on a perch it trusts. Suppressed by `[data-thinking]` like the wag; yields instantly to any reaction or draw glance. |
| **L15** | **The head-cock** | 1-in-3 weight-shifts add a 4° head-cock toward the card area (origin neck), held through the shift, returning on `breath`. She knows where the next one comes from. Inherits the weight-shift schedule (30–45s) and its thinking-suppression. |
| **L20** | **The settled perch** | The resting pose itself relaxes: resting tail angle eases from −20° to −24° (the idle wag re-bases to −24° → −38° → −24°). Permanent, static, one line of CSS. By level 20 she has fully moved in — the perch is hers. |

Implementation: growth stage = count of `MASCOT_GROWTH_LEVELS` thresholds ≤ current level, handed to the component as a prop at boot and bumped by the `levelUp` hook; rendered as `data-growth="0–4"` on the SVG root, each detail gated by CSS or a scheduler check. Details are cumulative and permanent. The level-up that crosses a growth threshold plays the call like any other (§5.2, one reaction per card); the new detail simply exists from the next idle onward. No announcement, ever — no copy, no badge, no changelog. Players who notice, notice; that is the mechanic (gameplay §5: "the world quietly noticing your time").

---

## 6. Where she lives

### 6.1 The perch rail (in-session)

During play, the bottom of the play screen carries a single **1px full-card-width hairline — the perch rail** — sitting ~48px above the viewport bottom on desktop, or as the top edge of the footer zone in the popup. **The perch rail IS the app's footer chrome** (adjudication R12; it replaces ux.md's 56px footer spec). **Phoebe stands on the left end at 40px, facing right toward the card; the chain counter (the bare mono counter `×{n}`, Spline Sans Mono, visible at ×3 and above — `comboShowAt = 3`, fixed in economy config per R11/R12) sits at the right end of the same rule.** The word "chain" never appears in stream chrome (voice.md §3, §5.6/§9 — voice's names govern user-facing labels per R6). On a chain break the counter fades out over `CHAIN_FADE_MS = 600` with zero copy, ever (R11). Bird, rule, number: that is the *entire* persistent chrome during a session, with one disclosed exception — the keyboard hint may share the rail's right side during the user's first 10 cards only, then retires permanently (R12). She gets no panel, no frame, no background — she perches on a line the layout already wanted.

Why this never crowds one-thought-per-screen, answered three ways: **space** (she occupies dead margin at 40px), **time** (governance rule 1 — she is motionless while you think; a still silhouette in the periphery is furniture), and **visual weight** (she is made of the same ink as the type). The layout reserves a fixed-height footer strip; `overflow: visible` on the SVG handles the hop and the sally without reflow. Geometry ruling (Addendum A22): card content top-biases within the body, and the max card height preserves a **40px clearance band above the perch rail** — the bird never overlaps a card; ux.md owns and records the adjusted fit math.

### 6.2 Other surfaces

- **First-run (Opening Run):** Phoebe's staged entrance binds to content.md's 15-card Opening Run slots, layered per ux.md's choreography (adjudication R4): she is absent for slots 1–2 and fades onto the rail (400ms) after slot 3's flip — unannounced, whatever the user's score. If the user is 3-for-3, the chain counter appears beside her in the same beat (`comboShowAt = 3`).
- **Popup (~400×600):** identical rail, Phoebe at 32px, denser insets. Nothing rearranges — designed-in portability.
- **Start/empty state:** 96px, centered, perched on a centered 200px rule — the one screen where she *is* the thought.
- **Ledger:** 24px, calm static idle (breath + blink only), placed by Workstream E near the title. Never asleep here, never reactive — observed numbers deserve a calm observer.
- **Level-up:** an in-stream card using the one card grammar (adjudication R20) — no interstitial exists. Phoebe stays on the rail; the call plays at rail size on the crossing verdict beat (§4.3).
- **Nowhere else.** Specifically never on: the paywall card, the pricing sheet, Settings, Opening Run slots before her staged entrance (locked-category sheets do not exist per R8). She may appear at 96px on the cold-open (wordmark) card at E's discretion — at most one onboarding beat.

---

## 7. Rendering & integration

### 7.1 Approach

One hand-authored inline SVG (~14 elements), CSS keyframe animations on transforms, a tiny JS state machine. No images, no Lottie, no sprite sheets, no animation library, no external media, **no rAF loop** (gaze tracking was cut, so there is no per-frame JS at all).

```html
<svg viewBox="0 0 96 96" overflow="visible" class="phoebe" data-state="idle" aria-hidden="true">
  <g class="root">                  <!-- breath scaleY · hop · sally · shake · weight-shift -->
    <g class="tail"/>               <!-- rotate; transform-origin: 26px 62px -->
    <path class="body"/>            <!-- fill: currentColor -->
    <g class="legs"/>               <!-- hidden < 48px rendered -->
    <g class="head">                <!-- tilt; transform-origin: 54px 44px (neck) -->
      <g class="beak-top"/>         <!-- the call: rotate −12° at base -->
      <g class="beak-bottom"/>
      <circle class="eye"/>         <!-- fill: var(--background) -->
      <circle class="pupil"/>       <!-- small translate for glances -->
      <rect class="lid"/>           <!-- clip-path: eye circle; scaleY 0→1, origin top -->
    </g>
    <g class="face-front" opacity="0"/>  <!-- the look: two eyes + diamond beak; hard-cut -->
  </g>
  <g class="fx">                    <!-- the two call arcs; level-up only -->
    <path class="call-arc"/><path class="call-arc-2"/>
  </g>
</svg>
```

### 7.2 Rules and patterns

- Every animated group sets `transform-box: fill-box` and an explicit `transform-origin` (tail at its root, head at the neck, root at bottom-center). Animate **only `transform` and `opacity`** — compositor-only, no layout, no paint; cheap enough for the popup.
- Each reaction is a named `@keyframes` set bound via the data attribute: `[data-state="correct"] .root { animation: hop 570ms both; }` etc. An `animationend` listener on the longest-running element returns `data-state` to `idle` (or `thinking` if a card is face-up).
- Idle randomization: two `setTimeout` schedulers (blink, tail-wag) re-arming with random delays; the tail/weight-shift scheduler pauses while `[data-thinking]` is set.
- Reference keyframe (the hop), for shared vocabulary:

```css
@keyframes hop {
  0%   { transform: scale(1, 1)        translateY(0); }
  16%  { transform: scale(1.06, 0.92)  translateY(0);    animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  44%  { transform: scale(0.96, 1.06)  translateY(-6px); animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1); }
  72%  { transform: scale(1.03, 0.97)  translateY(0); }
  100% { transform: scale(1, 1)        translateY(0); }
}
```

- **Integration surface is one function.** The component exposes:

```ts
mascot.set(state)
// state: 'idle' | 'thinking' | 'correct' | 'wrong' | 'recovered' | 'reclaim'
//      | 'settled' | 'chain5' | 'chain10' | 'sally' | 'levelup' | 'streak'
//      | 'draw' | 'drift' | 'asleep' | 'wake' | 'look'
```

The game loop calls it once per beat; the priority/collision logic of §4.3 lives inside the component, fed by one structured call on the flip: `mascot.react({ correct, isReclaim, isRecover, settledNow, chainMilestone, leveledUp })` (flag names match tech.md's flip resolution). Hooks needed from Workstream B: card draw, verdict (with reclaim/recover/settled + milestone flags), level-up, new-streak-day, `daysSinceLastSession` and current level (for the idle growth stage, §5.4) at boot. Hook from E: drift-card enter/exit, tap on mascot.

- ~150 lines of SVG+CSS, ~80 lines of JS, one component, reusable unchanged in the future extension popup (SVG scales, tokens travel, zero assets to bundle).

### 7.3 Reduced motion

`prefers-reduced-motion`: all transforms off; behaviors degrade to blink signatures at the same schedules — correct: quick double-blink; wrong: slow blink; recovered: quick double-blink plus one slow blink; settled: one long half-lid close and release; reclaim and tap: the front-face cut + slow blink (opacity cuts are vestibularly safe); chain milestones and level-up: blink (arcs fade in/out without expansion); sleep: static closed-lid pose; wake: lid opens. Idle growth details (§5.4) are all transforms, so they simply switch off. Phoebe degrades to a still observer who occasionally blinks — still alive, fully accessible.

### 7.4 Dev controls (v0.5 requirement)

Mascot dev controls live in the **dev panel's Mascot section** (tech.md §10; mascot state triggers stay per adjudication R19). The Settings `dev` row (voice.md §5.16) only opens the panel — it hosts no mascot controls itself. The Mascot section carries: `Fire mascot reaction` (select of every state above + trigger), `Set idle growth stage` (0–4, §5.4), `Toggle sleep pose`, `Preview reduced motion`. Functional labels, no jokes (voice.md §5.16: dev tools earn trust by being boring).

---

## 8. Voice: she does not speak

**Phoebe is mute. Permanently. No exceptions.** No speech bubbles, no tooltips, no caption lines, no first-person or third-person mascot copy. This is already locked in voice.md §1 ("the mascot is mute; copy never speaks as the mascot, never quotes it, never narrates its feelings") and it is the right call three times over: the app already has a voice and a second speaker per beat breaks one-thought-per-screen; a talking mascot is the Clippy failure mode and the fastest route from "deadpan" to "a bit"; and muteness is the nihilism executed warmly — she has seen your answers and has elected to simply blink.

Two proposals included mascot-attributed text (caption lines on the rail; a name tooltip on tap). Both are cut — good writing, wrong channel. All copy near her (verdicts, streak lines, return lines) belongs to the system voice and renders in the UI's text plane, never emitted from her body. The real bird's only vocabulary is its own name; ours says even less. The beak opens once, for the call, and no sound or text comes out.

---

## 9. Storyboards

### A. Correct answer — the hop (starts +150ms after reveal; total ~570ms)

| t (ms) | Card | Phoebe |
|---|---|---|
| 0 | Flip has landed; verdict stamp visible | Profile idle, tail at −20° |
| 150 | Payoff line fading in | **Antic:** squash to `scale(1.06, 0.92)`, 90ms |
| 240 | — | **Hit:** leaves the rail — `translateY(−6)`, stretch `scale(0.96, 1.06)`; tail trails passively; pupil stays locked on the card throughout — *she's pleased about the fact, not about herself* |
| 400 | Payoff readable | Lands: squash `scale(1.03, 0.97)` |
| 430–720 | — | **Settle** to 1 with one small overshoot; single tail flick — the energy exits through the tail |
| 720+ | Next-card affordance | Stillness. Her eyes are back on the card before yours are. |

### B. Reclaim — the look (total ~800ms; outranks everything but level-up)

| t (ms) | Phoebe |
|---|---|
| 0 | Reveal shows correct on a card you'd missed in a previous sitting; `RECLAIMED.` stamp renders (R7). Hop, deep-pump (settled), and milestone reactions are suppressed — reclaim outranks them (§4.3). |
| 150 | **Hard cut:** profile group `opacity 0`, front-face group `opacity 1`, same frame. Two eyes, facing you. No easing — a sprite-flip, deliberate and graphic. |
| 150–750 | Holds, motionless, except one slow blink (≈300–500ms: close 100ms, hold, open 100ms). Six hundred milliseconds of being seen. |
| 750 | Hard cut back to profile. |
| 750–950 | One soft tail-wag, settling. Back to watching the world, as if nothing happened. |

### C. Long-absence wake — first open after 9 days

| t (ms) | Screen | Phoebe |
|---|---|---|
| open | Play surface loads; rail; card back waiting | **Asleep:** head tucked 16°, lid closed, breathing at 5000ms — nearly a plain silhouette on the rail. No banner, no guilt. |
| user draws (T=0) | Card deals in | Head untucks 16° → 0° over 500ms `hit` |
| 500 | — | Blink one (130ms), beat, blink two (+180ms) |
| 800 | — | The shake: ±3°, 3 cycles, 350ms — shedding sleep |
| 1150 | Card landing; system return line renders (voice.md §5.9) | One tail wag; draw glance to the card |
| 1300 | Reading state | `[data-thinking]` stillness. She watches you think, like she never stopped. |

---

## 10. Adjudication record — what was cut, and why

For the permanent record; none of these return without a new design cycle.

| Cut | From | Reason |
|---|---|---|
| Abstract dot mascot ("Mu") + second brand name | V2 | Splits brand equity across two names; the bird already owns the name, the lore, and the species-level product metaphor. The dot's best ideas (lid anatomy, respect-blink, scale invariance, `set()` API) were grafted instead. |
| Wordmark-period-as-mascot / blinking wordmark dot | V2 | The wordmark belongs to Workstream D and is final; the mascot is a bird, not a dot — co-opting the period muddles both marks. |
| Caption lines spoken by the mascot | V1 | Violates voice.md's locked mute rule (first-person mascot speech). The writing was good; the channel is wrong. |
| `phoebe.` tooltip on tap | V3 | Same rule — no speech bubbles. The tap keeps a *behavioral* reward instead (the look). |
| Pointer-tracking gaze / boredom glances while thinking | V2, V3 | Violates stillness-while-thinking, the design's strongest zen protection; meaningless on touch and at popup size; costs a rAF loop. |
| Pre-flip anticipation synced into the card flip | V3 | Differentiated antics would telegraph the verdict peripherally before the flip reveals it. The flip is THE reveal; the bird confirms at +150ms, never scoops. |
| Idle >20s "turns and looks at you" | V3 | Spends the rare direct-gaze gesture cheaply and moves during the thinking state. Direct gaze is reserved: reclaim (earned) and tap (requested). |
| Asleep-when-streak-broken on the Ledger | V1 | Ties sleep to streak loss instead of absence — guilt-adjacent. Streak loss gets *nothing*; sleep means only "you were away ≥7 days," and only on the play surface. |
| Hidden wings for level-up | V3 | The call is more Phoebe (self-naming bird, deadpan announcement) and needs no extra hidden anatomy beyond the split beak. One spectacle per event class. |
| Pulse rings, levitation, streak-day half-lid hover | V2 | Physics-breaking for a bird and ring effects read as particle FX; the call arcs are the single emitted mark, level-up only. |
| Wing-seam detail stroke | V1 | Sub-pixel noise at 40px; the silhouette + eye + square tail carry the identity with fewer shapes. |

### Reconciliation record — adjudications-2026-06-10.md

Reconciled per adjudications-2026-06-10.md. This doc mostly prevailed; the binding outcomes recorded here:

- **R11 (chain):** milestones confirmed at 5/10/20/50/100; the sally keys to 20/50/100 (§5.2 stands; gameplay's config is `CHAIN_MILESTONES = [5, 10, 20, 50, 100]` — constant name ratified per Addendum A4, which also confirms the tier mapping: perk reactions at ×5/×10, the sally at ×20/×50/×100). Chain counter visible at ×3 and above (`comboShowAt = 3`); break fades over `CHAIN_FADE_MS = 600` with zero copy, ever. The prior "visible at 2+" citation to voice.md is superseded.
- **R12 (footer = perch rail):** the perch rail (§6.1) is the app's footer chrome; ux.md's 56px footer spec is replaced. The keyboard hint may share the rail's right side during the first 10 cards only. **§11's timing table is the single source of truth for all mascot timing** — ux.md's ≤600ms reaction cap and 8–14s blink numbers are deleted in favor of +150ms start / ≤1200ms completion / 3–8s blink.
- **R7 (verdicts):** stamp slot takes fixed mono stamps — the set is four per Addendum A1: `RIGHT.` / `NOT QUITE.` / `RECLAIMED.` / `RECOVERED.` (R7's original three-stamp list was not exhaustive; gameplay §6.2 outranks); this doc's stamp references updated to match.
- **R4 (first-run):** the staged entrance binds to content.md's Opening Run slots per ux.md's choreography (§6.2).
- **R8 (sweep):** the locked-category sheet no longer exists (locked-tile taps deal a preview card immediately); the never-appears list in §2 and §6.2 updated to stop referencing it. Preview-card play still gets full reactions.
- **R20 (sweep):** the level-up is an in-stream card using the one card grammar, never an interstitial; the "if E adopts an interstitial" conditionals in §3.3, §4.3, §5.2, §6.2, and §12 are resolved — the call plays at rail size on the crossing verdict beat.
- **R3 (naming sweep):** "stats screen" → "Ledger" in the cut table above.
- **Verification sweep (same memo, post-reconciliation):** gameplay §10 assigns **Recovered = tier T2** and **card Settled = tier T3**; both reactions are now specified (§5.2: the perked hop, the deep pump), added to the `mascot.set()` union and `mascot.react()` flags (§7.2), given reduced-motion signatures (§7.3), and placed in §4.3's priority order (level-up > reclaim > settled > chain milestone > recovered > correct/wrong, mirroring gameplay §10). Gameplay §5's cosmetic idle growth at `MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]` — previously unspecified anywhere — is now defined in §5.4 (four idle-repertoire details, transform-only, ink-only, never announced).
- **Second verification pass (same memo):** §5.2's Recovered row was at the time demoted to stamp `RIGHT.` + the recover sub-line pool (voice.md §5.4), on the reading that R7's fixed set was exactly three (`RIGHT.` / `NOT QUITE.` / `RECLAIMED.`). **That demotion is superseded by Addendum A1** (see the final-pass entry below): `RECOVERED.` is the fourth fixed stamp, and §5.2's Recovered row stamps it again. The rest of this pass stands: the perch-rail counter in §6.1 and §12 corrected from `chain {n}` to the bare mono `×{n}` (visible at ×3+) per voice.md §3/§5.6/§9 — the word "chain" never appears in stream chrome (R6: voice's names govern user-facing labels).
- **Final pass per Addendum A:** A1 applied — `RECOVERED.` is the fourth fixed stamp (gameplay §6.2 outranks R7's non-exhaustive list), reversing the second verification pass's demotion above: §5.2's Recovered row stamps `RECOVERED.` with the recover sub-line pool (voice §5.4) and the full stacked `+15` tick, and the R7 bullet above now records the four-stamp set. Four stale voice.md cites corrected against voice's current numbering — drift row → §5.10; streak-continue day stamp → §5.8 (rendered lowercase `day {n}`, first card back of the day); return line → §5.9 (§5.3 and storyboard C); Settings dev section → §5.16. `MASCOT_COMBO_BEATS` renamed `CHAIN_MILESTONES` in both references (A4 — the old name is dead); A4's tier mapping recorded (perk reactions at ×5/×10, the sally at ×20/×50/×100). A21 ratified the wake exception as canon (hard cap 1200ms; wake 1300ms — §4.2, §11). A22's geometry ruling noted in §6.1 and §12: max card height preserves a 40px clearance band above the perch rail, so the bird never overlaps a card (ux owns the fit math). §7.4 reworded: mascot dev controls live in the dev panel's Mascot section (tech §10, R19); the Settings dev row only opens the panel.

---

## 11. Every number that matters

**This table is the single source of truth for all mascot timing. It overrides any other doc** (binding per adjudication R12 — ux.md's ≤600ms reaction cap and 8–14s blink numbers are deleted; these numbers stand).

Geometry: 96×96 viewBox, ~10 drawn elements (+4 front-face, +2 arcs); 4-shape favicon. Sizes: 96 featured / 40 desktop rail / 32 popup rail / 24 Ledger / 16 favicon; legs hidden below 48. Colors: 2 (`currentColor`, `var(--background)`), pure inversion, no others ever. Reactions: start +150ms after reveal, hard cap 1200ms; wake 1300ms (the one exception, canon per Addendum A21); one per card, priority level-up > reclaim > settled > chain milestone > recovered > verdict. Idle: breath 3500ms × 1.5%, blink 3–8s, tail-wag 9–18s (suppressed while thinking), weight-shift 30–45s. Idle growth (`MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]`, gameplay §5): L5 double pump (1-in-4 wags) · L10 stretch (60–90s) · L15 head-cock (1-in-3 weight-shifts) · L20 resting tail −24°; cumulative, cosmetic-only, never announced (§5.4). Chain milestones (confirmed per adjudication R11; `CHAIN_MILESTONES = [5, 10, 20, 50, 100]` and the tier mapping ratified per Addendum A4): 5 double-flick · 10 fluff · 20/50/100 sally — perk reactions at ×5/×10, the sally at ×20/×50/×100. Chain counter: visible at ×3+ (`comboShowAt = 3`); break fade `CHAIN_FADE_MS = 600`, zero copy. Sleep threshold: 7 days. Direct-gaze budget: reclaim + tap only. Speech budget: zero, forever. Code budget: ~150 lines SVG+CSS, ~80 lines JS, 0 assets, 0 rAF.

---

## 12. Handshakes with other workstreams

- **A (Content):** the Audubon card ships in the deck — eastern phoebe, first bird banded in North America, 1804, came back to the same perch. Write it to payoff-line rules; it is the only in-app lore drop and it must earn its slot as a card, not a plaque.
- **B (Economy):** event hooks per §7.2 (`draw`, verdict with `isReclaim` + `isRecover` + `settledNow` + `chainMilestone`, `levelUp`, `newStreakDay`, `daysSinceLastSession`, current level at boot). Idle growth keys off `MASCOT_GROWTH_LEVELS = [5, 10, 15, 20]` in the economy config (§5.4; gameplay §5). Chain milestone thresholds **confirmed at 5/10/20/50/100** (adjudication R11; the constant is `CHAIN_MILESTONES = [5, 10, 20, 50, 100]` per Addendum A4 — tier mapping confirmed: perk reactions at ×5/×10, the sally at ×20/×50/×100). Chain visibility ×3 (`comboShowAt = 3`, fixed in economy config per R12); break fade `CHAIN_FADE_MS = 600`. Preview cards in locked categories get full mascot reactions (paywall.md §4).
- **D (Voice):** mute rule honored absolutely; all copy near the mascot is system-voiced. No new strings requested by this workstream.
- **E (UX/UI):** the perch rail spec (§6.1) is the app footer chrome — 1px hairline, bird left at 40px/32px, the bare mono counter `×{n}` right, visible at ×3+ — the word "chain" never appears in stream chrome, per voice.md §5.6/§9 (replaces ux.md's 56px footer per R12); the keyboard hint may share the rail's right side during the first 10 cards only; fixed footer strip with overflow; max card height preserves a 40px clearance band above the rail so the bird never overlaps a card (Addendum A22 — ux owns and records the adjusted fit math); flip timing handshake (reactions key off reveal-visible +150ms, so any flip duration works — all mascot timing per §11, which is binding over ux.md per R12); staged first-run entrance bound to Opening Run slots per §6.2 (R4); level-up resolved as an in-stream card (R20 — the call plays at rail size, no interstitial); optional 96px placement on the cold-open card and the start surface; drift-card enter/exit hook; tap hook.
- **F (Paywall):** no-mascot-on-conversion-surfaces honored (§2.2); nothing else needed.
- **G (Tech):** mascot is one self-contained component with the `mascot.set()` / `mascot.react()` surface; persist nothing except what B already tracks (the component is stateless across sessions apart from props it's handed at boot; the idle growth stage of §5.4 derives from the level B already persists — nothing new is stored).

---

She is small, she is gray (conceptually), she stands on a line the layout already wanted, and she is motionless while you think. The first phoebe ever banded came back the next year. So will you, probably.
