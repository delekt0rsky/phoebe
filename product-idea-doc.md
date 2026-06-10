# Phoebe [tentative prject name, tbd] — Product Idea Doc
*rough reference, not a spec; a quick spontaneous idea not much thought through in product design aspects and like in general*

---

## What it is

A minimalist flashcard app designed to occupy the idle moments during AI-assisted coding workflows. Not a learning tool. Not a productivity tool. Brain maintenance — closer to a puzzle game than Khan Academy. [wordle is a good comparison in the neurons it activates]

---

## The trigger

A VS Code / Cursor / IDE extension that auto-opens the app when you send a prompt. A Chrome extension variant that detects prompt-send on Claude / ChatGPT for broader reach. Card appears on send, goes away on dismiss or when the response lands. No ETA estimation required — the trigger is enough.

This is the actual product insight. Everything else is execution.

---

## Positioning

> "Stop opening Twitter while Claude Code is thinking. You maybe won't learn much, but at least your brain won't rot."

- Brain maintenance, not skill building
- Enrichment, not education
- Mildly engaging entertainment, not a course
- Honest about what it is — the self-awareness is the brand voice

---

## Content

Categories aimed at a reasonably broad professional audience with casual curiosity: history, philosophy, psychology, economics, geography, top 2-3 languages, maybe more. Stuff people like to learn about: flags, facts, capitals, historical events. Cards can be trivia/jeopardy-style or concept+definition. Format follows the category.

First cards and category design matter a lot — "what year did X" is a bad first card. Categories need to be flashcard-native and have a high "oh interesting" hit rate early. This is a separate design problem but a real one. So some sort of progression would be good.

---

## Gamification layer

- mb a classic Streak mechanic
- Confidence-weighted shuffle (known cards appear less, not-yet-seen and shaky cards resurface more — lightweight, not full SRS)
- Number going up - xp/level
- Cute mascot. i'm thinking animalisitc or abstract anthropomorphic.
- "Based on science™" framing

---

## Monetization

Aggressive freemium. Free tier covers a few categories as a trial. ~75% of categories and custom deck features behind paywall. Subscription-first. Target audience includes vibe-coders and salaried devs who impulse-buy — not exclusively hardcore FOSS types.

---

## Distribution

Short-form UGC is the primary channel — no meaningful alternative in the current landscape. The meta-irony is the creative brief: you're making videos for the platforms people scroll during idle moments, to convince them to open this instead.

The extension creates passive distribution: developers already record workflow content. The card popping up on screen during a Claude Code run is free product placement. Someone in comments asks what it is.

Tone consistency across UGC is the actual hard problem — the voice (self-aware, slightly nihilistic, not preachy) needs to stay coherent at volume without becoming a bit.

---

## What it's not

- Not competing on "learn a skill" or "career growth"
- Not a serious SRS implementation
- Not going after the Anki/Brilliant audience
- Not promising fluency, expertise, or professional value
- Not Wikipedia with a paywall

---

## What I've no idea about or am unsure

- essential categories
- paywalling logic
- core loop: do you play one category at a time, or a mix? is it anki style self-select confidence after flipping the card? what's engaging, sticks, and not too heavy on the brain? 
- specifically on the last point: is it actually one continuous
- actual degree of sophistication of card content

---

## Design & Experience

- stark minimalism for vibes
- i'd rely on monochrome black/white. maybe themeable but that's not v1. i can accept a few carefully selected minimally used colors for semantic purposes of us having categories and response confidence degrees but yeah
- best comparison is Co-star, the astrology app. a hint of Visualize Value project by Jack Butcher. Like the tasteful siphicsticated Japanese minimalism which has this same Zen vibe. sharp corners, lots of negative space, strict layouts, minimal fluff. *this is the app they alt-tab to after being deeply loaded by the work so it should alleviate the info overwhelm by offering less, a single point of thought: chemical symbol for Potassium*
- light/dark mode is essential
- should be fairly portable in that it's a thing that better run as a webapp, mobile app, if possible browser/ide extension popups
- in terms of initial stylistic choices my intuition leans towards a sans+mono combo of the same family, probably Spline Sans/Mono and some neat minimal icons, which are probably radix. can build up from shadcn if it's all the same to you since that one i like.
- Need to optimize for dopamine. card drawing/flipping should be hella satisfying even if restrained. the material and physcial motion of them i think can ground the airy minimalism of the thing.