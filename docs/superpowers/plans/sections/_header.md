# Phoebe v0.5 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the fully playable Phoebe v0.5 — minimalist flashcard webapp with the complete card-stream loop, engine, mascot, seed content, and dev panel — per the seven canon docs in docs/design/.

**Architecture:** Static Vite+React SPA with a pure-TS engine (src/engine) and content layer (src/content) behind an ESLint import boundary; UI consumes the engine through a typed EngineEvent stream. All gameplay constants live in one Tuning object. Design canon precedence: gameplay+content > paywall > mascot > voice > ux > tech (see docs/design/adjudications-2026-06-10.md).

**Tech Stack:** Vite 7, React 19, TypeScript strict, Tailwind v4, shadcn/ui (radius 0), Fontsource Spline Sans/Mono, Radix icons, zod, Vitest.

## Phase map & execution order

> **ASSEMBLY STATUS (2026-06-11, second assembly):** All nine phase sections (A–I) exist in `docs/superpowers/plans/sections/` and are spliced below — the earlier `[SECTION MISSING]` placeholders for Phases B, E, G, H, I are resolved. This file is **generated**: edit the section files and re-run `node docs/superpowers/plans/sections/assemble.mjs`, never this file directly.

| Phase | Deliverable | Dependencies & execution notes |
|---|---|---|
| **A — Scaffold & toolchain** | Vite 7 + React 19 + TS-strict + Tailwind v4 repo at the root: ux.md tokens live in both themes, two Vitest projects, ESLint engine/content import boundary, validate-content + build gates, commands recorded in CLAUDE.md. | **First.** Every other phase builds inside this scaffold. |
| **B — Engine** | Pure-TS engine under `src/engine` — card/progress/settings types, scheduler, economy/XP (`DEFAULT_ECONOMY`, `levelForXp`), persistence (`loadProgress`/`save*` family), seeded RNG, typed `EngineEvent` stream — all via the `src/engine/index.ts` barrel. | After A. **Parallelizable with C** — but **Task B.2** (the file-creation owner of `src/engine/types.ts` + `schemas.ts`) must land before C's Tasks C.3–C.6, which append to those files. |
| **C — Content system & seed corpus** | Frozen `src/content`: zod schemas + `defineCards`/`defineBreathers` helpers, full `scripts/validate-content.ts` gate, 152 quiz cards + 24 breathers, preview pools, opener pool, `opening.json`, build-time `source`-strip. The C.46 freeze is **provisional** — Task H.13's gameplay-§15 validation run ratifies it (re-open path documented in C.46). | After A. **Parallelizable with B** once B.2 lands. See corpus fan-out note below. |
| **D — App shell & design system** | Booting shell per tech.md §8: Stage layout, view navigation + back-button shim, light/dark/system theming with no flash, `useEngine`/`useProgress`/`useSettings`/`useTheme`/`useMotionPolicy`, menu overlay, app-root error boundary (D.21b), self-hosted Spline fonts, web manifest. | After A (consumes B's barrel exports from Task D.5 on; needs C's exports only from Task D.19 on). |
| **E — Card loop** | `FlipCard` + answer forms + the copy module — the draw/flip/resolve card interactions, voice §8's string rotation/arbitration engine, chain counter, motion, keyboard loop. | Component-local tasks **E.1–E.11** are parallel-safe after A+B+C+D (E.1–E.3, the copy module, are prerequisites of Phases G and I — run them first). Container-dependent tasks **E.12–E.14** wait for **I**'s stream container and **F**'s `mascot.react`. |
| **F — Mascot** | Phoebe the bird: one hand-authored 96×96 inline SVG + state machine (`mascot.set()`/`mascot.react()`), full idle/reaction/sleep/growth/reduced-motion CSS, mounted on the perch rail at 40px (32px popup) — plus the real 4-shape `favicon.svg` exported from the same geometry (F.17). | After **D** (PerchRail, store, hooks). Reads B's `EngineEvent` stream. |
| **G — Screens** | The quiet-page screens — categories, ledger, settings — built onto Phase D's labeled mount points, plus the cold-open card. | After **B + D**, plus Task E.1 (copy module: level titles, pool data). |
| **H — Devpanel & hardening** | Dev panel (lazy-loaded behind the `phoebe.devmode` flag), popup frame, DEV menu row, the gameplay-§15 validation gate (H.13 — ratifies C.46's provisional freeze), and the final tech-§12 hardening pass. | **Last** — after all other phases. |
| **I — Integration** | The stream container: wires the engine's `EngineEvent` stream into the UI loop end-to-end — deal loop, special-card triggers (ux §11's exhaustive list, A17 defer), paywall flows. | After **B + D** (+ Tasks E.1–E.3). Gates the non-component-local parts of E. |

**Execution order:** A → (B ∥ C, with B.2 before C.3) → D → (I ∥ F ∥ G, with E.1–E.3 before I.3/G.3) → E → H.

**Corpus-authoring fan-out:** Phase C's C.4 block (Tasks C.31–C.36) is a deliberate fan-out — one corpus-drafting task per category (WORDS, MAPS, TIMELINES, CONCEPTS, WETWARE, MATTER), each independently dispatchable to a parallel worker once the schemas, validator, and exemplars (C.1–C.30) are in place. The review passes (C.37–C.39) and pool/opening assembly (C.40–C.46) run only after all six drafts return.
