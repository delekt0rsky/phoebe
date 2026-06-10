# Phoebe — Paywall Strategy (Workstream F)

*Status: DESIGN-FINAL for v0.5. Zero payment implementation in v0.5 — UI presence, preview logic, and dev controls only. Pricing copy below is final copy, not placeholder. Reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md) — see Changelog.*

---

## 0. Thesis

Phoebe's audience — devs and vibe-coders who impulse-buy tools — is the single most dark-pattern-allergic consumer segment on earth. They screenshot fake-urgency timers and post them. They also pay $8/mo for Raycast without blinking. For this audience, **honesty is not a constraint on conversion; it is the conversion mechanism.** The brand voice ("you maybe won't learn much") and the paywall must be the same voice. Every monetization decision below was run through the spec's question: *is this honest?*

The structural insight: **free is unlimited in depth, limited in breadth.** We never cap how much you play. We cap how many shelves you can browse. Volume caps (hearts, energy, daily limits) are timer-shaped anxiety and violate the zen axis; shelf caps are just retail.

---

## 1. The free/paid split

### Free forever

- **2 categories**, complete and undiminished: full card pool, payoff lines, type-ins, shuffle memory, everything.
- **Unlimited play.** No daily cap, no energy, no hearts. Ever.
- **All gamification**: streak, XP, levels, mascot, combo, the Ledger.
- **All mechanics**: confidence-weighted shuffle, re-encounter progression, light/dark mode.
- **10 preview cards in every locked category** (one-time pool per category, full loop — see §4).

### Premium ("Full Deck")

**Full Deck** is the canonical user-facing offer name (adjudicated, R6). voice.md's tier name `plus` survives only as an internal plan-enum value (e.g., `plan: 'plus'` in entitlement state) and never appears in any user-facing string.

- **All remaining categories** — 4 of 6 at launch: TIMELINES, CONCEPTS, WETWARE, MATTER.
- **Every category and card added later.** One tier. No add-ons, no à-la-carte packs, no second currency.
- **Custom decks, when they ship** (the future anchor — §7).

### Why 2 free, and what happens to the doc's "~75% locked" instinct

Two free categories is the floor that makes the free tier a *complete product* rather than a demo. One free category is a teaser (dishonest-adjacent: the app pretends to be smaller than it is); three dilutes the reason to pay below this price point. The free count is **absolute (2), not proportional** — as the catalog grows from 6 to 8+ categories, the locked ratio drifts from 67% to the doc's 75%+ on its own. The ratio is an output, not a target. We never *remove* a free category to hit a percentage; that's confiscation.

### Which 2 categories are free — confirmed: WORDS + MAPS

Selection criteria (binding, and the record of how the pick was made):

1. Highest first-session "oh interesting" hit rate — the free tier carries first impressions.
2. Most visually distinctive at popup size (~400×600) — these categories are the UGC screenshots.
3. Infinite-feeling depth — the free tier must never feel exhausted, or "free forever" reads as bait.
4. Broadest audience overlap — no prerequisite knowledge.

**Confirmed pick: MAPS (capitals, mental maps) + WORDS (etymology, usage)** — this doc's provisional pick, ratified by content.md §13 against the criteria above. Mental maps and capitals are the most demoable flashcard content we have (flags wait for a color-capable surface, per content.md); etymology has the highest payoff-line density per card. The *count* (2) is locked by this doc; the *identity* remains Workstream A's. Canonical category names everywhere: WORDS / MAPS / TIMELINES / CONCEPTS / WETWARE / MATTER (R20).

---

## 2. Why someone pays — the honest value proposition

The pitch is not "unlock your potential." The pitch is: *you already like this, here's the rest of it, and the price is the whole business model.*

What the subscriber actually buys, stated plainly:

1. **Breadth.** 3× the categories, growing. Variety is genuinely the product here — a brain-maintenance toy lives on novelty of subject, not depth of curriculum.
2. **Continuity of the writers.** Cards with good payoff lines are written by people (or expensively curated). $4 keeps them writing. This is said out loud in the copy.
3. **The absence of everything else.** No ads, no data sales, no gem store, no streak-freeze ransom. Paying *is* the entire relationship between user and business. For this audience, that absence is a feature with a price tag.

Canonical value-prop copy (final, brand voice — appears on the pricing card, §4):

> **FULL DECK**
> Every category. Every card we ever write. Custom decks, when they exist.
>
> No ads. No data harvesting. No hearts, no gems, no buying your streak back. The four dollars is the whole business model.
>
> You still won't learn much. But your brain won't rot, and ours gets to keep writing.

---

## 3. Pricing architecture

| Plan | Price | Effective | Role |
|---|---|---|---|
| Monthly | **$4/mo** | $4/mo | The trial. Low-stakes way in for the commitment-averse. |
| Annual | **$24/yr** | $2/mo | The product. Default selection. 50% under monthly on purpose. |
| Lifetime | **$72 once** | 3× annual | The tip jar for subscription-haters. Devs disproportionately take this. |

**No psych pricing.** $4, not $3.99. Round numbers are the monochrome of pricing — the .99 is a serif we don't wear, and this audience reads $3.99 as a tell. The lifetime price is transparently derived and the copy says so: *"$72 = three years of annual. If we're both still here after that, the rest is on us."*

### Market reasoning

| Comp | Price | Why we're not them |
|---|---|---|
| Duolingo Super | ~$13/mo, ~$84/yr | Sells an outcome (fluency-ish). We explicitly disclaim outcomes, so we cannot price like education without lying. |
| Brilliant | $24.99/mo, ~$150/yr | Sells skill-building. The product doc rules this lane out by name. |
| NYT Games | ~$6/mo, ~$50/yr | **The true comp** — Wordle's home, same neurons. We slot under it: same itch, narrower catalog, younger brand. |
| Co-star | free + à-la-carte readings + premium | Proof a stark-minimalist brand can charge for vibes. But à-la-carte fragments a catalog product; rejected. |
| Dev impulse zone | Raycast $8/mo, Obsidian Sync ~$4/mo, CleanShot ~$29 once, Things ~$50 once | The audience's reflexive "fine, take my money" band: **$3–5/mo subscription, $50–80 one-time.** We sit dead center of both. |

**Strategy: maximize conversion breadth, not ARPU.** Marginal content cost is ~0 and distribution is UGC — every subscriber is a potential advocate clip, so a wide cheap base beats a narrow expensive one. The aggressive annual discount is deliberate: monthly churn on an idle-moment toy is brutal, so annual is the real product and monthly is priced as a soft trial of it.

Later (not v0.5): regional purchasing-power pricing (honest move, same logic), and grandfathering on any future price increase — existing subscribers keep their price, forever, stated publicly.

---

## 4. How the paywall appears in v0.5 UI

### Locked-category presentation (category picker)

- All categories visible from first run, **same visual weight** — locked categories are not greyed into shame or shimmer-highlighted into temptation. Same monochrome tile, same category color chip.
- Lock state is one Radix `LockClosed` icon + a mono-type counter: `10 previews`. That's the entire treatment. No badge, no pulse, no "PRO" flame. *(Adjudicated R8: this doc governs. voice.md's tap-sheet for locked tiles is deleted; its pitch lines relocate to the exhaustion paywall card faces, below. Lock glyph + preview counter is the complete tile treatment, and a tap always deals.)*
- The picker itself is the transparency mechanism: the shape of the deal is visible in the first five seconds, no onboarding tour required.

### Preview mechanics

- **Tapping a locked category plays a card immediately.** No interstitial, no pricing screen first. The card is the pitch; the product sells itself or it doesn't deserve the sale.
- **Pool: 10 preview cards per locked category, one-time, lifetime.** Not per-day, not per-week — refilling pools are a nag cadence wearing a generosity costume, training users to return to the paywall. A one-way pool walked at the user's own pace is zen-compatible: nothing refills, nothing expires, nothing counts down.
- Previews are **real cards, full loop**: answer, flip, payoff line, mascot reaction.
- **Preview cards count fully** toward streak, XP, combo, and shuffle memory. Earned progress is never provisional. If the user subscribes later, that category's confidence history is already waiting.
- Counter decrements visibly in the corner during preview play, plain mono type: `7 of 10`. A fact, not a threat.
- **Opening Run exception (R4):** the first-session Opening Run deals exactly one card from each locked category (content.md §7). Those cards do **not** decrement preview pools — the counter promises 10 previews and the user gets 10. Their card backs carry one mono metadata fact in the standard fact slot, e.g. `WETWARE · locked shelf · 10 previews waiting` — the deal's shape stated as inventory, not as a pitch.

### The paywall card (the only paywall there is)

After the 10th preview card's flip, the next draw in that category is a **paywall card — built with the exact card anatomy, and it flips.** The paywall obeys the loop's grammar instead of interrupting it.

**Front** (the exemplar category in all paywall-card copy specimens is **CONCEPTS** — ratified, A18):
> That was the last free card in CONCEPTS.
> All ten. You read every one. We respect that.
> *(flip for the part where we ask for money)*

**Back:** one rotating pitch line, then the Full Deck pricing block from §2/§3, then two actions.

The pitch line rotates from a three-string pool (lines 1 and 3 relocated verbatim from voice.md's deleted locked-tile sheet, per R8; line 2 replaced per A19 — the old `Most of the deck is free. This shelf pays the rent.` was factually shaky and is dead; rotation rules per voice §8):

> 1. `phoebe is free where it counts. This part keeps the lights on.`
> 2. `Two shelves are free forever. This one pays the rent.` *(A19 canon — voice may polish the wording, never the fact)*
> 3. `We could call it premium. It's just more cards, for money.`

Then the actions:
> **[ Unlock — $4/mo · $24/yr · $72 once ]**
> **[ Keep playing free ]** — your two categories aren't going anywhere.

**What `[ Keep playing free ]` does (binding — this doc owns the paywall flow):** it **clears focus to MIX and deals the next card from the free stream** (after the standard draw gap, R5). It must, because at this moment focus is still pinned to the locked category (ux §2: focus persists until the user picks MIX or another tile), and a locked category contributes only its remaining preview cards to a focus — which is now zero. Leaving focus pinned would stall the stream on an empty pool; the action's sub-line ("your two categories aren't going anywhere") is the honest statement of where it lands you. ux §10/§11 mirror this rule in the rendering spec.

After exhaustion, the category tile reads `0 previews · full deck` and tapping it shows the pricing card again — **user-initiated only**, and **without entering focus**: there is nothing left in that category to focus on, so the tap deals the pricing card as a one-off and never pins the play mode to the empty pool. Its actions behave identically to the exhaustion card's (`[ Unlock … ]` / `[ Keep playing free ]` → MIX, next free-stream card). It is never pushed.

In v0.5 the Unlock button flips the card once more to a dev-honest back face:
> v0.5 — we don't take money yet. There's a switch in dev settings that pretends you paid. Use it guilt-free.

Continuing from that dev-note face performs `[ Keep playing free ]` (focus → MIX, next free-stream card). No paywall face is ever a dead end — no card may trap the user.

### Adjacent but distinct: the free-pool saturation card (R18.2 — not a paywall surface)

There is one other card in the app that mentions the locked shelves, and it is not ours: the **free-pool saturation card** (adjudication R18.2). It fires **exactly once per profile**, in the free stream, at the moment every free card has been met once — the **strict free-pool trigger is ratified (A16): preview-card plays do not count toward it.** It states the fact, explains the re-encounter game, and notes that the locked shelves exist — **the body renders the actual locked-shelf count from data, never a hardcoded "four" (A16)**, so the line stays true as the catalog grows. Its copy is voice §5.10's line: `You've met every card here once. Now the real game starts.`

How it coexists with this doc's per-category exhaustion paywall card, without stacking:

- **Different trigger, different stream.** Saturation = free-pool first-pass completion, dealt in the free stream. Exhaustion = a locked category's 10th preview flip, dealt only inside that category's tap-initiated preview play.
- **Different job.** The saturation card is **information, not promotion**: no prices, no Unlock action, no lock glyph, no tap-through to the pricing card. The exhaustion card is the offer. Because the saturation card carries no offer, it is excluded from the paywall-surface list below and from paywall-impression metrics (§8).
- **Never adjacent (collision defer rule, ratified A17).** If one sitting would queue both (a preview pool exhausted and the free first-pass completed in the same sitting), the later-queued card waits until at least one ordinary card has been dealt after the first — symmetric: a saturation card defers after a paywall card **and vice versa**. The rule is owned and implemented by **gameplay's deal logic** (recorded there per A17); this doc states the requirement. The stream never deals two meta-cards in a row; two money-adjacent cards in a row would read as a campaign.

### Nag cadence: zero

The paywall **never** appears: at session start or end, during free-category play, on streak milestones, on level-ups, on app return, as a toast, as a push, or as a modal. The complete list of paywall surfaces in the entire app:

1. Tapping a locked category (plays preview, or — post-exhaustion — shows the pricing card without entering focus).
2. The paywall card after a pool's 10th flip — shown exactly once unprompted, then only on tap.
3. One static line in Settings: `Full Deck — you have 2 of 6 categories · $4/mo` → tap opens the pricing card.

That is the exhaustive list. Anything else is a bug with a severity of "brand damage." (The free-pool saturation card mentions the locked shelves as a fact but carries no offer; per R18.2 it is information, not a paywall surface, and does not join this list.)

---

## 5. Deliberately NOT paywalled — the Never List

**Never paywalled, with reasons:**

- **Streak, XP, levels, combo, the Ledger** — they're the user's own history. Charging for someone's memory of their effort is hostage-taking. Categories are inventory; progress is the relationship. We retail inventory, we never ransom the relationship.
- **The mascot and all its reactions** — the mascot is the heart of the brand. Hearts are not for sale; nothing kills "small creature that likes watching you think" faster than it asking for $4.
- **Play volume** — no caps, ever (§0). A free user can play 6 hours of MAPS daily forever. Good. They're the UGC.
- **Dark mode / light mode** — paywalling a theme is the petty-tyrant move of freemium; the spec calls it essential, essential things are free.
- **Type-in cards, shuffle quality, payoff lines** — degrading mechanics for free users makes the free tier a worse *product* instead of a smaller one. Free is smaller, never worse.
- **The extension trigger (future)** — the extension is the product insight *and* the distribution engine (cards popping up in coding streams are free product placement). Locking it strangles distribution to juice conversion: the worst trade available. The extension is free and plays your free categories; premium just travels with you.

**Anti-dark-pattern commitments (binding on all future work):**

- No fake urgency, ever: no countdown offers, no "50% off ends tonight," no discount theater. The price is the price.
- Cancel is one tap in Settings, no exit survey wall, no retention-offer gauntlet.
- Cancellation confiscates nothing: streak, XP, levels, and shuffle memory persist; premium categories re-lock but their history is frozen, not deleted, and thaws on re-subscribe.
- No win-back nags. One receipt email per charge. (Email machinery is post-v0.5 regardless.)
- Price increases never apply to existing subscribers.

---

## 6. Conversion surfaces, ranked by honesty-adjusted yield

Honesty-adjusted yield = expected conversions × (did the user walk here themselves?). Surfaces that push are discounted to zero regardless of raw yield.

1. **Preview-exhaustion paywall card** — highest intent in the app: the user just voluntarily played 10 cards of this exact category and the ask arrives inside the loop's own grammar. Fully honest (the pool size was on the label). Expected to drive the majority of conversions.
2. **Locked-category tap, post-exhaustion** — pure pull. The user came back to a category they already finished previewing. Second-highest intent, zero push. Shows the pricing card without entering focus (§4).
3. **Settings line item** — passive, factual, always findable. Low traffic, but converts the deliberate buyer who hates being sold to — a large fraction of this audience. Also our honesty health metric source (§8).
4. **Ledger fact line (later, with Workstream B/E sign-off)** — one line in the Ledger: `412 cards played · 2 of 6 categories.` A true sentence in the user's own data, not an ad. Borderline by our standards; ships only if the Ledger design absorbs it as information rather than promotion.
5. **Annual-upgrade math for monthly subscribers (later, needs billing history)** — one line in Settings: `You've paid $20 in monthly so far. Annual is $24.` Brutal arithmetic in the customer's favor. Highest-trust upsell in the doc.
6. **Rejected outright:** streak/level-milestone offers (guilt-adjacent, interrupts the zen), session-end interstitials, push notifications, mascot-delivered sales pitches (see Never List — the mascot does not work in sales).

The free-pool saturation card (§4, R18.2) is deliberately **not** on this list: it carries no offer and must stay that way. The moment it grows a price or a button, it becomes a pushed paywall and breaks the zero-nag guarantee.

UGC/extension distribution is the macro conversion driver but is not an in-app surface; it feeds surfaces 1–2.

---

## 7. Custom decks — the future premium anchor (one paragraph)

Custom decks let a subscriber build their own category inside Phoebe's card grammar — paste or import raw material (your codebase's domain glossary, med-school terms, D&D campaign lore, your partner's family names) and get Phoebe-shaped cards: 4-option multiple choice with crafted distractors and a payoff line, plausibly AI-assisted at generation time, then folded into the same confidence-weighted shuffle as everything else. It is the anchor because it converts the only unanswerable free-tier objection — "your catalog doesn't cover the thing I care about" — into the strongest reason to pay; it has near-zero marginal content cost; it justifies *ongoing* subscription better than a static catalog ever can; and it deepens retention honestly, because the moat is the user's own accumulating material, which we therefore commit to making exportable (their decks, their data, plain-text export, stated up front — lock-in by value, not by hostage). Premium-only, never partially free: preview pools are for sampling our shelves, not metering a creation tool. Design and build are entirely post-v0.5; the pricing card's "custom decks, when they exist" line is its only v0.5 footprint.

---

## 8. Metrics to watch (post-launch, none in v0.5)

**Funnel health**
- Preview-pool depletion rate per category — which locked categories actually pull (feeds Workstream A's roadmap and the free-pick validation).
- Conversion rate at the exhaustion card vs. at post-exhaustion taps vs. at Settings — product-led mix is the goal; if Settings ever leads, the previews aren't landing.
- Paywall impressions per converting user — target **2–4**. If it's high, we are nagging somewhere; find it and delete it.
- Time-to-conversion from first session — expect slow (D14–D45). An honest funnel burns slow; do not "fix" slowness with pressure.

**Tier health**
- Free-tier D7/D30 retention, tracked independently of conversion — the free tier must be a healthy product standalone or the funnel starves.
- Preview-card correctness rate vs. owned-category rate — previews should feel fun, not like an exam for a class you didn't take (feeds distractor difficulty tuning).

**Revenue shape**
- Plan mix: if lifetime exceeds ~40% of new revenue, lifetime is underpriced — raise it for new buyers only (grandfathering holds).
- Monthly→annual upgrade rate once surface #5 ships.
- Churn reason taxonomy (one optional free-text field, never a wall): "done with it" is acceptable churn for a toy; "not worth it" is a pricing/content alarm.

**Honesty health**
- % of conversions with zero pushed paywall impressions in the converting session (came via Settings or deliberate tap) — should stay meaningfully above zero; it's the canary that the brand promise is working.
- Refund rate — an honest paywall should produce near-zero "I didn't know what I was buying" refunds.

---

## 9. What ships in v0.5 vs. later

| | v0.5 (ships) | Later |
|---|---|---|
| Locked-tile treatment (lock icon + preview counter) | ✔ visual + logic | |
| Preview pools (10/category, one-time, local state) | ✔ full logic, local persistence | server-synced with accounts |
| Paywall card (full anatomy, final copy, real prices) | ✔ UI complete | |
| Unlock button | ✔ dead-ends into the honest dev-note flip | real checkout |
| Settings line item | ✔ static, opens pricing card | live entitlement state |
| Dev controls: premium on/off toggle, reset preview pools, set pool size | ✔ | removed/gated |
| Payments | — | Paddle or Stripe; prefer **Paddle** (merchant of record handles global sales tax — right call for a solo operation) |
| Accounts, receipts, restore purchase | — | with payments |
| Grandfathering machinery, regional pricing | — | with payments |
| Annual-math upsell line, Ledger fact line | — | post-billing-history / post-Ledger-design |
| Custom decks | — | premium anchor, own design cycle |

### Handoffs to other workstreams

- **A (Content):** free-category identity per §1 criteria (confirmed: WORDS + MAPS, content.md §13); locked categories (TIMELINES, CONCEPTS, WETWARE, MATTER) need their best 10 cards quality-checked — preview pools are the storefront window. Opening Run's one-per-locked-category cards do not touch the pools (§4, R4).
- **B (Economy):** preview cards count fully toward streak/XP/combo/shuffle; pool counter is gameplay state.
- **D (Voice):** paywall copy in this doc is canon; extend the tone, don't soften the honesty. Per R8, voice's locked-tile sheet is deleted and its pitch lines live here, on the exhaustion card's back face (§4); pitch line 2 is A19's replacement (voice may polish the wording, never the fact); voice's §8 rotation rules still govern their cycling. Paywall-card copy specimens use CONCEPTS as the exemplar category (A18).
- **E (UX/UI):** paywall card uses standard card anatomy and must work at ~400×600; lock treatment = `LockClosed` + mono counter, nothing else.
- **G (Tech):** card/category schema needs `tier: 'free' | 'premium'`; entitlement behind a single `useEntitlement()` boundary so checkout bolts on without rework; preview counters in local persistence alongside shuffle state. Internal plan enum may use `plus` (R6) — every user-facing string says **Full Deck**.

---

## Changelog

- **2026-06-10 — final pass per Addendum A.** Dead-end flow fix (previous entry) confirmed in place — `[ Keep playing free ]` → focus cleared to MIX + next free-stream card; post-exhaustion locked-tile tap → pricing card without entering focus; no re-apply needed. A18: CONCEPTS pinned as the ratified exemplar category for all paywall-card copy specimens (§4 front already used it). A19: pitch line 2 replaced with `Two shelves are free forever. This one pays the rent.` — the old "Most of the deck is free" line is dead; voice may polish the wording, never the fact (§4, §9 handoff updated). A16: saturation-card cross-ref updated — strict free-pool trigger (previews don't count) and the locked-shelf count rendered from data, never a hardcoded "four" (§4). A17: never-adjacent rule recorded as the ratified symmetric collision defer rule (saturation waits after paywall and vice versa, until one ordinary card deals), owned by gameplay's deal logic (§4). No pricing, surface-list, or mechanics changes.
- **2026-06-10 (post-reconciliation verification fix) — post-exhaustion dead end resolved (§4).** Verification found that nothing defined `[ Keep playing free ]` or the next draw while focus (ux §2) was still pinned to a just-exhausted locked category (whose focus pool — remaining previews — is zero), stalling the stream. Now binding, this doc owning paywall flows: `[ Keep playing free ]` clears focus to MIX and deals the next free-stream card (standard draw gap, R5); a post-exhaustion locked-tile tap shows the pricing card **without entering focus**, with identical actions; the v0.5 dev-note face exits via the same `[ Keep playing free ]` behavior. §4's surface list and §6 surface 2 updated to match; ux §10/§11 mirror the rule.
- **2026-06-10 — reconciled per [adjudications-2026-06-10.md](adjudications-2026-06-10.md).** R4: recorded the Opening Run exception — locked-category card backs carry the `locked shelf · 10 previews waiting` mono metadata fact and do not decrement preview pools. R6: **Full Deck** confirmed canonical offer name; `plus` survives only as an internal plan-enum value. R8: locked-tile tap = immediate card confirmed as winning rule; voice §5.12's deleted sheet pitch lines relocated verbatim to the exhaustion paywall card's back face as a rotating pool. R18.2: cross-referenced the free-pool saturation card — one-time, fires at free-pool first-pass completion, information-not-promotion, distinct from the per-category exhaustion card, with an explicit never-adjacent rule. R20: category names swept to canonical WORDS / MAPS / TIMELINES / CONCEPTS / WETWARE / MATTER; free pair recorded as confirmed WORDS + MAPS (content.md §13). R3 (incidental sweep): "stats view" renamed **Ledger** throughout. No mechanics, pricing, or surface-list changes — this doc's paywall rulings stood.
