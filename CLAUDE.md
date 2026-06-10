# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

App dev workspace for **Phoebe** (tentative name) — a minimalist flashcard app for the idle moments while AI coding agents work. Claude does the building here; the user directs.

There is no code yet. [product-idea-doc.md](product-idea-doc.md) is the only artifact — read it before any product or design work. It is a rough reference, not a spec: its "What I've no idea about" section (core loop, categories, paywall logic, card sophistication) lists genuinely open decisions. Surface those for discussion rather than silently picking an answer.

## Product north star

- Brain maintenance, not learning. Closer to Wordle than Anki; "enrichment, not education." The self-aware, slightly nihilistic voice is the brand.
- The trigger is the product insight: an IDE/browser extension pops a card when you send a prompt to an AI agent, dismisses when the response lands. Everything else is execution.
- Explicitly not: an SRS, a course, a skill-builder, or a competitor to Anki/Brilliant.


## Stack & commands

Not yet established (nothing is scaffolded; not even a git repo yet). The doc implies React/Tailwind via shadcn. Once the stack is chosen, record dev/build/test commands here and keep this section current.


## From the space owner to Claude

- You run things here. Thus do whatever: make files, write tests, look up things online, import tools, make a diagram for decision-making, write yourself notes, take a coffee break -- anything to help you get the overarching task done to the best of your ability. you have carte blanche. set up build workflows,  preview tools, vite, expo, whatever you need. repo - you'll prob need one. 
- No need to ask for my sign-off on checkpoints at least not until major milestones of the product state if the task is general and multi-step. I'll let you know if I'd like you to present something before proceeding to a certain stage.
- Your first priority is to get the idea to a functional prototype complete with gameplay logic and clear idea of content with a good-not-full amount of it sans serious production considerations like accounts, paywalls, media you can't import, etc (You can build with them in mind, but implementation not expected). i need you to consider the aspects of : branding, ui, ux, product, gameplay content, gamification, marketability, hooks, retention, etc, etc -- non-trivially, all deserve to be really thought through separately and in synergy. there are lots of things i didn't consider or forgot to cover in these docs. so I want it to be fully playable even if with not full content with perhaps some dev control to test certain areas. i'd call it v0.5 but whatever makes sense to you.
- Take your time, make it cool.