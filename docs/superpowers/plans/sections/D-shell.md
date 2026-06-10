## Phase D: App shell & design system

When this phase is done: the app boots through tech.md §8's exact sequence (adapters → `load*` → `touchSitting` → hydrate → themed first paint), renders the Stage (480px column, 48px header with the `phoebe.` wordmark and ≡ menu glyph, body, 48px perch-rail zone), navigates between `session | categories | ledger | settings` via a store enum with the `history.pushState` back-button shim (R20), themes light/dark/system with no flash, exposes `useEngine` / `useProgress` / `useSettings` / `useTheme` / `useMotionPolicy`, opens the full-screen menu overlay with its live `day {n} · lvl {n} · {n} rematches waiting` footnote, self-hosts both Spline fonts, ships a finalized web manifest, and contains failures behind tech.md §8's app-root error boundary (Task D.21b).
Depends on: **Phase A** (Vite/Tailwind/shadcn scaffold, `@`/`@engine`/`@content` aliases, the two Vitest projects, `cn()` in `src/lib/utils.ts`, git repo), **Phase B** (engine exports used here: `Progress`/`Settings`/`Entitlements`/`Card`/`RenderForm`/`Outcome` types, `defaultProgress`, `loadProgress`/`saveProgress` + the `loadSettings`/`saveSettings`/`loadEntitlements`/`saveEntitlements` family (tech.md §4.5/§8), `touchSitting`, `createRng`, `seedFromString`, `DEFAULT_ECONOMY`, `levelForXp`, `summarizeLedger`, `STORAGE_KEYS` — all via the `src/engine/index.ts` barrel), and **Phase C** (`allCards`, `categories` from `src/content/index.ts` — needed only from Task D.19 on).
Not in this phase: the card loop (`FlipCard` — Phase E; the `CardStage` stream container — Phase I), the mascot on the rail (Phase F), the quiet-page screens (Phase G — this phase leaves labeled mount points), the dev panel / popup frame / DEV menu row (Phase H).
All tests in this phase live under `src/app/**` and run in the **app** Vitest project (jsdom, per tech.md §13).

---

### Task D.1: Verify the token file (read-only — Task A.11 owns it; C.2 added the aliases)

**Ownership rule, binding:** `src/styles/index.css` has a single owner — **Task A.11**, which already wrote the FINAL ux.md §6/§5/§4 values: the `--bg`/`--ink*`/`--line`/`--press` monochrome pairs, the `--cat-1..6` slot hues (light + dark), the **shadcn semantic layer** (`--background`…`--ring` plus every `@theme` `--color-*` mapping), the zeroed `--radius-*` ladder, the `tw-animate-css` import, the full `--text-*` type scale, the eases/durations, and the `--flip-duration`/`--flip-ease`/`--draw-gap` knobs (Phase E **consumes** those — it does not create them). Phase C's Task C.2 appended the six `--cat-<id>` aliases + their `@theme` mappings. **This phase replaces nothing** — Task D.2 appends a small delta only. Deleting or rewriting any A.11 block would orphan every shadcn primitive installed in A.13 (`bg-primary`, `border-input`, `rounded-*`, sheet/dialog animations silently stop generating) that Phases G/H build on. Verdict/confidence hues deliberately do not exist (R13/A27/Law 4) — A.11's comments already say so; do not add them.

- [ ] **Step 1: Presence audit** — confirm the file still carries each owned block (drift here means someone broke the ownership rule — restore from A.11/C.2, do not improvise):
  ```
  Select-String -Path src/styles/index.css -Pattern "tw-animate-css","--color-ring","--radius-4xl","--flip-duration","--draw-gap","--cat-6","--cat-wetware","--text-numeral" | ForEach-Object Line
  ```
  Expect one hit per pattern.
- [ ] **Step 2: Verify the tokens resolve in both themes** — run `npm run dev`, open http://localhost:5173, and in the DevTools console run `getComputedStyle(document.documentElement).getPropertyValue('--ink')`. Expect `#111110`. Then `document.documentElement.classList.add('dark')` and re-run → `#f2f2ef`. Also check the alias chain (`--cat-wetware` → `#8a4f6d` light / `#bc7e9d` dark) and the semantic layer (`--primary` resolves to the ink value). Remove the class afterward.
- [ ] **Step 3: No commit** — this task is read-only. If Step 1 found drift, fix it to match A.11 + C.2 exactly and commit that restoration with `git commit -m "fix: restore token file to A.11/C.2 canon"`.

---

### Task D.2: Tracking utilities, menu keyframes, focus ring (ADDITIVE delta to A.11's file)

A.11 already ships the full type scale, eases, durations, spacing, breakpoints, flip knobs, and base body styles — **do not restate any of them**. This task appends only what A.11 lacks and this phase's components consume: the four named `tracking-*` utilities (Header/MenuOverlay use them), the menu entrance keyframes, and the global `:focus-visible` rule.

- [ ] **Step 1: Append to the END of `src/styles/index.css`** (after A.11's `@layer base` block — touch nothing above):

```css
/* ── Phase D delta — additive only; A.11 owns everything above ── */
@theme {
  /* tracking utilities — ux.md §5 (the per-token letter-spacings already ride
     A.11's text-* tokens; these named utilities serve mixed/manual cases) */
  --tracking-chrome: 0.08em;   /* +0.08em UPPER mono chrome: verdicts, labels, menu rows */
  --tracking-data: 0.02em;     /* +0.02em mono data */
  --tracking-answer: -0.01em;
  --tracking-numeral: -0.02em;

  /* menu/quiet-overlay entrance — ux.md §4: crossfade + 8px rise, 160ms.
     The bezier is ux §4's --ease-out inlined: A.11's eases live in `@theme inline`,
     which emits no runtime vars, so var(--ease-out) would not resolve here. */
  --animate-menu-in: menu-in 160ms cubic-bezier(0.22, 1, 0.36, 1);
  --animate-menu-fade: menu-fade 160ms cubic-bezier(0.22, 1, 0.36, 1);
  @keyframes menu-in { from { opacity: 0; transform: translateY(8px); } }
  @keyframes menu-fade { from { opacity: 0; } }
}

/* monochrome makes great focus styles — tech.md §12 accessibility floor */
:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}
```

- [ ] **Step 2: Verify utilities generate** — with `npm run dev` running, in the DevTools console run `document.body.innerHTML = '<p class="text-verdict tracking-chrome uppercase font-mono">right.</p>'` and confirm 13px uppercase mono with visible letterspacing (computed `font-size: 13px`, `letter-spacing: 1.04px` — the size comes from A.11's `--text-verdict`, the tracking from this delta). Refresh afterward to restore the app.
- [ ] **Step 3: Commit** — `git add src/styles/index.css` then `git commit -m "feat: tracking utilities, menu keyframes, focus ring (phase D additive delta)"`

---

### Task D.3: Self-hosted fonts via Fontsource

- [ ] **Step 1: Ensure the packages exist** — run `npm install @fontsource-variable/spline-sans @fontsource-variable/spline-sans-mono` (a no-op if Phase A already installed them per tech.md §2).
- [ ] **Step 2: Import the fonts in `src/main.tsx`** — add these as the *first two lines* of the file (before the CSS import; Task D.17 rewrites this file and keeps them):

```ts
import '@fontsource-variable/spline-sans';
import '@fontsource-variable/spline-sans-mono';
```

- [ ] **Step 3: Verify** — run `npm run dev`, open the Network tab filtered to "font", reload: expect two `.woff2` files (spline-sans, spline-sans-mono), served same-origin from `/node_modules/...` (no `fonts.googleapis.com` request anywhere — tech.md §11). In Elements, inspect `<body>` → Computed → `font-family` resolves to `Spline Sans Variable`.
- [ ] **Step 4: Commit** — `git add src/main.tsx package.json package-lock.json` then `git commit -m "feat: self-host Spline Sans + Spline Sans Mono via Fontsource (tech 11)"`

---

### Task D.4: App icon, web manifest, `index.html` finalization (R18.4)

Installability only — **no service worker in v0.5** (tech.md §2/§12).

- [ ] **Step 1: Create `public/icon.svg`** (monochrome-appropriate, sharp corners — no `rx`; an interim placeholder like A.14's favicon — **Task F.17 replaces both with the real 4-shape bird mark** per mascot.md §3.3 and re-points `index.html` + the manifest):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0C0C0B"/>
  <text x="256" y="336" text-anchor="middle" font-family="ui-monospace, 'Cascadia Mono', 'Courier New', monospace" font-size="224" fill="#F2F2EF">p.</text>
</svg>
```

- [ ] **Step 2: Create `public/manifest.webmanifest`** (name per tech.md §2: `phoebe.`; description is voice.md §5.1's first line):

```json
{
  "name": "phoebe.",
  "short_name": "phoebe.",
  "description": "Flashcards for while the machines think.",
  "id": "/",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#FFFFFF",
  "theme_color": "#FFFFFF",
  "icons": [
    { "src": "/icon.svg", "type": "image/svg+xml", "sizes": "any", "purpose": "any monochrome" }
  ]
}
```

- [ ] **Step 3: Replace `index.html`** with the final shell document. The inline script is the pre-boot theme resolver: it applies `.dark` *before first paint* so a dark-theme user never sees a white flash (tech.md §8: "no flash of default state"); it reads the same `phoebe.settings` envelope (`{ v, updatedAt, data }` — tech.md §4.5) the engine writes, and mirrors `resolveTheme`'s logic (Task D.8) exactly:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>phoebe.</title>
    <meta name="description" content="Flashcards for while the machines think." />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF" />
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0C0C0B" />
    <script>
      (function () {
        try {
          var raw = localStorage.getItem('phoebe.settings');
          var theme = raw ? JSON.parse(raw).data.theme : 'system';
          var dark =
            theme === 'dark' ||
            (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
          if (dark) document.documentElement.classList.add('dark');
        } catch (e) {
          /* unparseable settings: stay light; boot's load pipeline recovers (tech 4.5) */
        }
      })();
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Verify** — `npm run dev`, open DevTools → Application → Manifest: name `phoebe.`, display `standalone`, icon visible, "installability" reports no errors (the dev-server origin warning is fine). Then in DevTools → Rendering → "Emulate CSS prefers-color-scheme: dark", hard-reload: the page paints dark from the very first frame (no white flash).
- [ ] **Step 5: Commit** — `git add public/icon.svg public/manifest.webmanifest index.html` then `git commit -m "feat: app icon, web manifest, pre-boot theme script (R18.4)"`

---

### Task D.5: Engine runtime — storage adapter, seeded RNG, `useEngine` context (TDD)

The app shell is the only place that touches `Date.now()`, seeds, and `localStorage` (tech.md §3's three injection rules). This runtime object is what gets injected everywhere.

- [ ] **Step 1: Write the failing test** — create `src/app/hooks/useEngine.test.tsx`:

```tsx
import { describe, expect, it } from 'vitest';
import { seedFromString } from '@engine';
import { createLocalStorageAdapter, parseSeedParam } from './useEngine';

describe('createLocalStorageAdapter', () => {
  it('round-trips through window.localStorage', async () => {
    const a = createLocalStorageAdapter();
    await a.set('phoebe.test', 'hello');
    expect(window.localStorage.getItem('phoebe.test')).toBe('hello');
    expect(await a.get('phoebe.test')).toBe('hello');
    await a.remove('phoebe.test');
    expect(await a.get('phoebe.test')).toBeNull();
  });
});

describe('parseSeedParam (tech.md 7: ?seed=42 / ?seed=banana)', () => {
  it('returns null when no seed param is present', () => {
    expect(parseSeedParam('')).toBeNull();
    expect(parseSeedParam('?dev=1')).toBeNull();
  });
  it('parses numeric seeds', () => {
    expect(parseSeedParam('?seed=42')).toBe(42);
  });
  it('hashes string seeds via seedFromString', () => {
    expect(parseSeedParam('?seed=banana')).toBe(seedFromString('banana'));
  });
});
```

- [ ] **Step 2: Run it, expect failure** — `npx vitest run src/app/hooks/useEngine.test.tsx` → expect `Error: Failed to resolve import "./useEngine" from "src/app/hooks/useEngine.test.tsx". Does the file exist?`
- [ ] **Step 3: Implement** — create `src/app/hooks/useEngine.ts`:

```ts
import { createContext, useContext } from 'react';
import type { Economy, Rng, StorageAdapter } from '@engine';
import { DEFAULT_ECONOMY, createRng, seedFromString } from '@engine';

/** The injected-adapter bundle (tech.md §3): the shell owns clock, entropy, storage. */
export interface EngineRuntime {
  storage: StorageAdapter;
  rng: Rng;
  seed: number;
  now: () => number;
  economy: Economy;
}

/** localStorage wrapped in resolved promises today; chrome.storage.local drops in
 *  for the extension port (tech.md §4.5 — StorageAdapter is async by design). */
export function createLocalStorageAdapter(): StorageAdapter {
  return {
    get: (key) => Promise.resolve(window.localStorage.getItem(key)),
    set: (key, value) => {
      window.localStorage.setItem(key, value);
      return Promise.resolve();
    },
    remove: (key) => {
      window.localStorage.removeItem(key);
      return Promise.resolve();
    },
  };
}

/** ?seed=42 / ?seed=banana (tech.md §7). Null when absent — caller falls back to Date.now(). */
export function parseSeedParam(search: string): number | null {
  const raw = new URLSearchParams(search).get('seed');
  if (raw == null || raw === '') return null;
  return /^\d+$/.test(raw) ? Number(raw) >>> 0 : seedFromString(raw);
}

export function createEngineRuntime(): EngineRuntime {
  const seed = parseSeedParam(window.location.search) ?? Date.now() >>> 0; // tech.md §7
  return {
    storage: createLocalStorageAdapter(),
    rng: createRng(seed),
    seed,
    now: () => Date.now(), // the shell is the only clock (tech.md §3)
    economy: DEFAULT_ECONOMY, // Phase H deep-merges phoebe.dev.tuning overrides here (tech.md §10)
  };
}

const EngineContext = createContext<EngineRuntime | null>(null);
export const EngineProvider = EngineContext.Provider;

export function useEngine(): EngineRuntime {
  const runtime = useContext(EngineContext);
  if (runtime == null) throw new Error('useEngine must be used inside <EngineProvider>');
  return runtime;
}
```

- [ ] **Step 4: Run again, expect pass** — `npx vitest run src/app/hooks/useEngine.test.tsx` → 4 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/hooks/useEngine.ts src/app/hooks/useEngine.test.tsx` then `git commit -m "feat: engine runtime - localStorage adapter, seeded rng, useEngine context"`

---

### Task D.6: The app store — state shape + sub-view navigation (TDD, cycle 1)

One zustand store, `src/app/store.ts` (tech.md §8). It holds `{ progress, settings, entitlements, currentCard, renderForm, lastOutcome, view, devMode }` and **zero game logic** — Phase E adds the gameplay actions; this phase adds only navigation, menu, settings, and hydration.

- [ ] **Step 1: Write the failing test** — create `src/app/store.test.tsx`:

```tsx
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { useStore } from './store';

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('view store (tech.md 8: views are a store enum, not URLs)', () => {
  it('boots into session with the menu closed', () => {
    expect(useStore.getState().view).toBe('session');
    expect(useStore.getState().menuOpen).toBe(false);
  });

  it('entering a sub-view from session pushes exactly one history entry (R20)', () => {
    const push = vi.spyOn(window.history, 'pushState');
    useStore.getState().navigate('ledger');
    expect(useStore.getState().view).toBe('ledger');
    expect(push).toHaveBeenCalledTimes(1);
  });

  it('switching between sub-views replaces, never stacks — back always exits to the stream', () => {
    const push = vi.spyOn(window.history, 'pushState');
    const replace = vi.spyOn(window.history, 'replaceState');
    useStore.getState().navigate('categories');
    useStore.getState().navigate('settings');
    expect(useStore.getState().view).toBe('settings');
    expect(push).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('menu open/close/toggle', () => {
    useStore.getState().openMenu();
    expect(useStore.getState().menuOpen).toBe(true);
    useStore.getState().toggleMenu();
    expect(useStore.getState().menuOpen).toBe(false);
  });
});
```

- [ ] **Step 2: Run it, expect failure** — `npx vitest run src/app/store.test.tsx` → expect `Error: Failed to resolve import "./store" from "src/app/store.test.tsx". Does the file exist?`
- [ ] **Step 3: Implement** — create `src/app/store.ts`:

```ts
import { create } from 'zustand';
import type { Card, Entitlements, Outcome, Progress, RenderForm, Settings } from '@engine';
import { defaultProgress } from '@engine';

export type View = 'session' | 'categories' | 'ledger' | 'settings';

interface AppState {
  // — tech.md §8's store shape. ZERO game logic lives here: every gameplay mutation
  //   is a thin action calling an engine function (Phase E adds those). —
  progress: Progress;
  settings: Settings;
  entitlements: Entitlements;
  currentCard: Card | null;   // Phase E
  renderForm: RenderForm | null; // Phase E
  lastOutcome: Outcome | null; // Phase E
  view: View;
  devMode: boolean; // Phase H wires the gates (tech.md §10); false until then
  // — shell-only UI state —
  menuOpen: boolean; // the menu overlay is NOT a view and NOT a history entry (ux.md §2)
  shimEntry: boolean; // internal [G]: a pushState entry is live (tech.md §3's shim)
  // — actions —
  hydrate(progress: Progress, settings: Settings, entitlements: Entitlements): void;
  navigate(view: View): void;
  openMenu(): void;
  closeMenu(): void;
  toggleMenu(): void;
  setTheme(theme: Settings['theme']): void;
  setMotion(motion: Settings['motion']): void;
}

export const useStore = create<AppState>()((set, get) => ({
  progress: defaultProgress(), // replaced by hydrate() at boot (tech.md §8)
  settings: { theme: 'system', motion: 'system', sound: 'off' }, // defaults: tech.md §4.4
  entitlements: { plan: 'free' }, // v0.5 default 'free' (R1)
  currentCard: null,
  renderForm: null,
  lastOutcome: null,
  view: 'session', // the app opens directly into session — the product is the card
  devMode: false,
  menuOpen: false,
  shimEntry: false,

  hydrate: (progress, settings, entitlements) => set({ progress, settings, entitlements }),

  navigate: (view) => {
    const s = get();
    if (view === s.view) return;
    if (view === 'session') {
      set({ view: 'session' }); // Task D.7 extends this arm with the back-shim consumption
      return;
    }
    // Entering a sub-view (categories | ledger | settings — the shim covers all three, R20):
    if (s.view === 'session') {
      window.history.pushState({ phoebe: view }, '');
      set({ view, shimEntry: true });
    } else {
      // sub-view → sub-view: replace, so the stack never goes deeper than one entry
      window.history.replaceState({ phoebe: view }, '');
      set({ view });
    }
  },

  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),

  setTheme: (theme) => set((s) => ({ settings: { ...s.settings, theme } })),
  setMotion: (motion) => set((s) => ({ settings: { ...s.settings, motion } })),
}));
```

- [ ] **Step 4: Run again, expect pass** — `npx vitest run src/app/store.test.tsx` → 4 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/store.ts src/app/store.test.tsx` then `git commit -m "feat: app store - tech 8 state shape + sub-view navigation with pushState"`

---

### Task D.7: The back-button shim — `popstate` exits to the stream (TDD, cycle 2)

R20, verbatim claim: "the browser back button exits a sub-view and nothing more. No deep links, no URL state, no further promises."

- [ ] **Step 1: Append the failing tests** to `src/app/store.test.tsx`:

```tsx
describe('history.pushState shim (R20 / tech.md 3)', () => {
  it('popstate (browser back) exits a sub-view to the stream', () => {
    useStore.getState().navigate('categories');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(useStore.getState().view).toBe('session');
    expect(useStore.getState().shimEntry).toBe(false);
  });

  it('programmatic return to session consumes the pushed entry via history.back', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    useStore.getState().navigate('ledger');
    useStore.getState().navigate('session');
    expect(useStore.getState().view).toBe('session');
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('never calls history.back when no entry was pushed', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    useStore.getState().navigate('session'); // no-op: already there
    expect(back).not.toHaveBeenCalled();
  });

  it('popstate also closes the menu overlay', () => {
    useStore.getState().navigate('settings');
    useStore.getState().openMenu();
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(useStore.getState().menuOpen).toBe(false);
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/store.test.tsx` → expect `AssertionError: expected 'categories' to be 'session'` (the popstate test; the back-consumption test also fails with `expected "back" to be called 1 times, but got 0 times`).
- [ ] **Step 3: Implement** — in `src/app/store.ts`, replace the `view === 'session'` arm of `navigate` with:

```ts
    if (view === 'session') {
      const hadEntry = s.shimEntry;
      set({ view: 'session', shimEntry: false });
      // Consume the pushed entry so forward/back stays coherent. history.back()
      // re-fires popstate → the listener below sets view='session' again: idempotent.
      if (hadEntry) window.history.back();
      return;
    }
```

and add the module-level listener at the bottom of the file (after `create`):

```ts
// The popstate half of the shim (tech.md §3): browser back maps onto the store enum.
// This is the ENTIRE navigation claim — back exits a sub-view to the stream, nothing more (R20).
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    useStore.setState({ view: 'session', shimEntry: false, menuOpen: false });
  });
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/store.test.tsx` → 8 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/store.ts src/app/store.test.tsx` then `git commit -m "feat: back-button shim - popstate exits sub-views to the stream (R20)"`

---

### Task D.8: Theme resolution — pure functions (TDD)

Class strategy on `<html>`, settings-driven `light | dark | system`, default `system` (tech.md §2).

- [ ] **Step 1: Write the failing test** — create `src/app/hooks/useTheme.test.tsx`:

```tsx
import { beforeEach, describe, expect, it } from 'vitest';
import { applyThemeClass, resolveTheme } from './useTheme';

beforeEach(() => {
  document.documentElement.classList.remove('dark');
});

describe('resolveTheme (tech.md 2: light | dark | system, class strategy)', () => {
  it('manual settings win outright', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });
  it('system follows the OS preference', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('applyThemeClass', () => {
  it('toggles .dark on the html element', () => {
    applyThemeClass('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    applyThemeClass('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/hooks/useTheme.test.tsx` → expect `Error: Failed to resolve import "./useTheme" from "src/app/hooks/useTheme.test.tsx". Does the file exist?`
- [ ] **Step 3: Implement** — create `src/app/hooks/useTheme.ts` (pure functions only; the hook arrives in Task D.9):

```ts
import type { Settings } from '@engine';

export type ResolvedTheme = 'light' | 'dark';

/** tech.md §2: settings-driven light|dark|system; 'system' resolved via matchMedia. */
export function resolveTheme(setting: Settings['theme'], systemDark: boolean): ResolvedTheme {
  if (setting === 'system') return systemDark ? 'dark' : 'light';
  return setting;
}

/** Class strategy on <html> — matches @custom-variant dark in src/styles/index.css. */
export function applyThemeClass(
  resolved: ResolvedTheme,
  root: HTMLElement = document.documentElement,
): void {
  root.classList.toggle('dark', resolved === 'dark');
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/hooks/useTheme.test.tsx` → 3 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/hooks/useTheme.ts src/app/hooks/useTheme.test.tsx` then `git commit -m "feat: theme resolution (light/dark/system, class strategy)"`

---

### Task D.9: `useTheme` hook + theme-toggle component test

The live half: keep `<html class="dark">` in sync with `settings.theme`, and follow the OS live while in `system` mode.

- [ ] **Step 1: Append the failing hook tests** to `src/app/hooks/useTheme.test.tsx` (add the imports and helper at the top of the file, the `describe` below the existing ones):

```tsx
import { vi } from 'vitest';
import { act } from 'react';
import { render } from '@testing-library/react';
import { useStore } from '../store';
import { useTheme } from './useTheme';

type MqListener = (e: { matches: boolean }) => void;

/** jsdom has no matchMedia; this stub is the OS preference dial for tests. */
function stubMatchMedia(initialDark: boolean) {
  const listeners = new Set<MqListener>();
  const mql = {
    matches: initialDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_t: string, fn: MqListener) => listeners.add(fn),
    removeEventListener: (_t: string, fn: MqListener) => listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql));
  return {
    setSystemDark(matches: boolean) {
      mql.matches = matches;
      listeners.forEach((fn) => fn({ matches }));
    },
  };
}

function ThemeProbe() {
  useTheme();
  return null;
}

describe('useTheme hook (manual toggle + system listener)', () => {
  beforeEach(() => {
    useStore.setState(useStore.getInitialState(), true);
    document.documentElement.classList.remove('dark');
  });

  it('the manual toggle flips the html class', () => {
    stubMatchMedia(false);
    render(<ThemeProbe />);
    act(() => useStore.getState().setTheme('dark'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    act(() => useStore.getState().setTheme('light'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('system mode tracks the OS preference live', () => {
    const os = stubMatchMedia(false);
    render(<ThemeProbe />); // default settings.theme === 'system'
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    act(() => os.setSystemDark(true));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/hooks/useTheme.test.tsx` → expect `SyntaxError: The requested module './useTheme' does not provide an export named 'useTheme'`
- [ ] **Step 3: Implement the hook** — append to `src/app/hooks/useTheme.ts`:

```ts
import { useEffect } from 'react';
import { useStore } from '../store';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Mount once in App. Applies the resolved theme class and, while theme === 'system',
 * follows the OS via a matchMedia change listener (tech.md §2).
 */
export function useTheme(): void {
  const theme = useStore((s) => s.settings.theme);
  useEffect(() => {
    const mql = window.matchMedia(DARK_QUERY);
    const apply = () => applyThemeClass(resolveTheme(theme, mql.matches));
    apply();
    if (theme !== 'system') return;
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, [theme]);
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/hooks/useTheme.test.tsx` → 5 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/hooks/useTheme.ts src/app/hooks/useTheme.test.tsx` then `git commit -m "feat: useTheme hook - html.dark sync + live system listener; test: manual toggle"`

---

### Task D.10: `useMotionPolicy` — binary reduced-motion plumbing (TDD)

Binding semantics (tech.md §1, post-Addendum): reduction applies when the OS `prefers-reduced-motion` is set **OR** the manual toggle is on (`Settings.motion = 'reduced'`). There is **no 'full' override** of the OS preference. One hook decides; **no component checks the media query directly**.

- [ ] **Step 1: Write the failing test** — create `src/app/hooks/useMotionPolicy.test.tsx`:

```tsx
import { describe, expect, it } from 'vitest';
import { effectiveMotion } from './useMotionPolicy';

describe('effectiveMotion - binary; the OS pref is joined, never overridden (tech.md 1)', () => {
  it('reduces when the OS asks', () => {
    expect(effectiveMotion('system', true)).toBe('reduced');
  });
  it('reduces when the manual toggle asks', () => {
    expect(effectiveMotion('reduced', false)).toBe('reduced');
  });
  it('reduces when both ask — there is no full override', () => {
    expect(effectiveMotion('reduced', true)).toBe('reduced');
  });
  it('full only when neither asks', () => {
    expect(effectiveMotion('system', false)).toBe('full');
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/hooks/useMotionPolicy.test.tsx` → expect `Error: Failed to resolve import "./useMotionPolicy" from "src/app/hooks/useMotionPolicy.test.tsx". Does the file exist?`
- [ ] **Step 3: Implement** — create `src/app/hooks/useMotionPolicy.ts`:

```ts
import { useEffect, useState } from 'react';
import type { Settings } from '@engine';
import { useStore } from '../store';

export type MotionPolicy = 'full' | 'reduced';

/** Binary (tech.md §1): OS prefers-reduced-motion OR Settings.motion === 'reduced'. */
export function effectiveMotion(setting: Settings['motion'], osReduced: boolean): MotionPolicy {
  return setting === 'reduced' || osReduced ? 'reduced' : 'full';
}

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * THE one motion decider. No component may call matchMedia for motion directly
 * (tech.md §1) — Phases E/F/G consume this hook. When 'reduced': flip → 160ms
 * crossfade, draw/exit → fades, springs → tweens; pacing beats (commit-hold,
 * DRAW_GAP_MS inhale, cascade order) are KEPT (ux.md §4).
 */
export function useMotionPolicy(): MotionPolicy {
  const setting = useStore((s) => s.settings.motion);
  const [osReduced, setOsReduced] = useState<boolean>(
    () => typeof window.matchMedia === 'function' && window.matchMedia(REDUCE_QUERY).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return; // jsdom without a stub
    const mql = window.matchMedia(REDUCE_QUERY);
    const onChange = (e: { matches: boolean }) => setOsReduced(e.matches);
    setOsReduced(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return effectiveMotion(setting, osReduced);
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/hooks/useMotionPolicy.test.tsx` → 4 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/hooks/useMotionPolicy.ts src/app/hooks/useMotionPolicy.test.tsx` then `git commit -m "feat: useMotionPolicy - binary reduced-motion policy (OS OR manual)"`

---

### Task D.11: `useProgress` and `useSettings` hooks

One-line selectors over the store — the canonical read paths for components in every later phase. No dedicated tests: tech.md §13 keeps the app layer deliberately thin, and these are exercised by the menu and theme tests.

- [ ] **Step 1: Create `src/app/hooks/useProgress.ts`:**

```ts
import type { Progress } from '@engine';
import { useStore } from '../store';

/** Read-only view of the persisted Progress object (tech.md §4.3). */
export function useProgress(): Progress {
  return useStore((s) => s.progress);
}
```

- [ ] **Step 2: Create `src/app/hooks/useSettings.ts`:**

```ts
import type { Settings } from '@engine';
import { useShallow } from 'zustand/react/shallow';
import { useStore } from '../store';

export interface UseSettings {
  settings: Settings;
  setTheme: (theme: Settings['theme']) => void;
  setMotion: (motion: Settings['motion']) => void;
}

/** Settings + the two shell mutations. Phase G's SettingsScreen consumes this. */
export function useSettings(): UseSettings {
  return useStore(
    useShallow((s) => ({ settings: s.settings, setTheme: s.setTheme, setMotion: s.setMotion })),
  );
}
```

- [ ] **Step 3: Typecheck** — run `npm run typecheck` → no errors.
- [ ] **Step 4: Commit** — `git add src/app/hooks/useProgress.ts src/app/hooks/useSettings.ts` then `git commit -m "feat: useProgress/useSettings store hooks"`

---

### Task D.12: Persistence wiring — debounced saves + unload flush (TDD)

tech.md §4.5's write strategy, verbatim: "the store subscribes to its own changes and schedules a save **debounced at 250 ms**, plus an immediate flush on `visibilitychange → hidden` and `pagehide`."

- [ ] **Step 1: Write the failing test** — create `src/app/persistence.test.tsx`:

```tsx
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageAdapter } from '@engine';
import { DEFAULT_ECONOMY, STORAGE_KEYS, createRng } from '@engine';
import type { EngineRuntime } from './hooks/useEngine';
import { useStore, wirePersistence } from './store';

function memoryAdapter(): StorageAdapter & { writes: string[] } {
  const data = new Map<string, string>();
  const writes: string[] = [];
  return {
    writes,
    get: (k) => Promise.resolve(data.get(k) ?? null),
    set: (k, v) => {
      data.set(k, v);
      writes.push(k);
      return Promise.resolve();
    },
    remove: (k) => {
      data.delete(k);
      return Promise.resolve();
    },
  };
}

function runtimeWith(storage: StorageAdapter): EngineRuntime {
  return { storage, rng: createRng(42), seed: 42, now: () => 1_000, economy: DEFAULT_ECONOMY };
}

let unwire: (() => void) | null = null;

beforeEach(() => {
  vi.useFakeTimers();
  useStore.setState(useStore.getInitialState(), true);
});
afterEach(() => {
  unwire?.();
  unwire = null;
  vi.useRealTimers();
});

describe('wirePersistence (tech.md 4.5: debounced 250ms + unload flush)', () => {
  it('debounces saves at 250 ms', async () => {
    const storage = memoryAdapter();
    unwire = wirePersistence(runtimeWith(storage));
    useStore.getState().setTheme('dark');
    expect(storage.writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(249);
    expect(storage.writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(storage.writes).toContain(STORAGE_KEYS.settings);
    expect(storage.writes).toContain(STORAGE_KEYS.progress);
  });

  it('flushes immediately on pagehide — slam the tab shut, lose at most 250ms', async () => {
    const storage = memoryAdapter();
    unwire = wirePersistence(runtimeWith(storage));
    useStore.getState().setTheme('dark');
    window.dispatchEvent(new Event('pagehide'));
    await Promise.resolve();
    expect(storage.writes).toContain(STORAGE_KEYS.settings);
  });

  it('flushes when the document goes hidden', async () => {
    const storage = memoryAdapter();
    unwire = wirePersistence(runtimeWith(storage));
    useStore.getState().setMotion('reduced');
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await Promise.resolve();
    expect(storage.writes).toContain(STORAGE_KEYS.settings);
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/persistence.test.tsx` → expect `SyntaxError: The requested module './store' does not provide an export named 'wirePersistence'`
- [ ] **Step 3: Implement** — in `src/app/store.ts`, extend the `@engine` import to `import { defaultProgress, saveEntitlements, saveProgress, saveSettings } from '@engine';`, add `import type { EngineRuntime } from './hooks/useEngine';`, and append:

```ts
/**
 * tech.md §4.5 write strategy: subscribe → debounce 250ms → save all three persisted
 * objects; flush immediately on visibilitychange→hidden and pagehide. Returns an
 * unwire function (used by tests; main.tsx never unwires).
 */
export function wirePersistence(runtime: EngineRuntime): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = (): void => {
    if (timer != null) {
      clearTimeout(timer);
      timer = null;
    }
    const { progress, settings, entitlements } = useStore.getState();
    const now = runtime.now();
    void saveProgress(runtime.storage, progress, now);
    void saveSettings(runtime.storage, settings, now);
    void saveEntitlements(runtime.storage, entitlements, now);
  };

  const unsubscribe = useStore.subscribe((state, prev) => {
    if (
      state.progress === prev.progress &&
      state.settings === prev.settings &&
      state.entitlements === prev.entitlements
    ) {
      return; // view/menu churn never touches storage
    }
    if (timer != null) clearTimeout(timer);
    timer = setTimeout(flush, 250);
  });

  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden') flush();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', flush);

  return () => {
    unsubscribe();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', flush);
    if (timer != null) clearTimeout(timer);
  };
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/persistence.test.tsx` → 3 tests pass. Also re-run `npx vitest run src/app/store.test.tsx` → still 8 passing.
- [ ] **Step 5: Commit** — `git add src/app/store.ts src/app/persistence.test.tsx` then `git commit -m "feat: debounced persistence wiring (250ms + hidden/pagehide flush)"`

---

### Task D.13: `Wordmark` component

- [ ] **Step 1: Create `src/app/components/Wordmark.tsx`:**

```tsx
import { cn } from '@/lib/utils';

/**
 * voice.md §4 (R20): the wordmark is `phoebe.` — lowercase Spline Sans Mono,
 * terminal period, everywhere it appears (header, menu, cold open, Settings ABOUT).
 * Default size is the header's t-micro (ux.md §1); callers override via className
 * (the cold open renders it at 32px — Phase G).
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-mono lowercase text-micro tracking-data text-ink', className)}>
      phoebe.
    </span>
  );
}
```

- [ ] **Step 2: Typecheck** — `npm run typecheck` → no errors. (Visual verification happens in Task D.18 once the shell renders.)
- [ ] **Step 3: Commit** — `git add src/app/components/Wordmark.tsx` then `git commit -m "feat: wordmark component (phoebe., lowercase mono, terminal period)"`

---

### Task D.14: `Header` component — 48px, wordmark + menu glyph, receding chrome

ux.md §1: header is 48px, wordmark left (t-micro mono), ≡ glyph right with a 44px hit target. ux.md §1 "Receding chrome": during the card front the header sits at 60% opacity; back/hover/focus return it to 100%. The recede condition reads `progress.live.phase` (tech.md §4.3) — `live` is null until Phase E deals cards, so the header simply stays at 100% until then. No new wiring needed later.

- [ ] **Step 1: Create `src/app/components/Header.tsx`:**

```tsx
import { HamburgerMenuIcon } from '@radix-ui/react-icons';
import { cn } from '@/lib/utils';
import { useStore } from '../store';
import { Wordmark } from './Wordmark';

export function Header() {
  const openMenu = useStore((s) => s.openMenu);
  // ux.md §1: 60% opacity while a card front is up; 100% on the back, on quiet
  // pages, while the menu is open, and on hover/focus.
  const receded = useStore(
    (s) => s.view === 'session' && !s.menuOpen && s.progress.live?.phase === 'front',
  );
  return (
    <header
      className={cn(
        'flex h-12 shrink-0 items-center justify-between transition-opacity duration-200',
        receded ? 'opacity-60 hover:opacity-100 focus-within:opacity-100' : 'opacity-100',
      )}
    >
      <Wordmark />
      <button
        type="button"
        aria-label="menu"
        onClick={openMenu}
        className="-mr-3 flex h-11 w-11 items-center justify-center text-ink"
      >
        <HamburgerMenuIcon aria-hidden="true" />
      </button>
    </header>
  );
}
```

- [ ] **Step 2: Typecheck** — `npm run typecheck` → no errors.
- [ ] **Step 3: Commit** — `git add src/app/components/Header.tsx` then `git commit -m "feat: header - 48px, wordmark + menu glyph, receding chrome hook"`

---

### Task D.15: `PerchRail` placeholder — the footer rail zone

mascot.md §6.1 via ux.md §1: the footer is a 48px zone with a 1px `--line` hairline at its top edge (the rail). **Bird, rule, number — that is the entire persistent session chrome.** This phase ships the rule and the two mount points; Phase F mounts Phoebe on the left, Phase E mounts the chain counter (and the first-10-cards key hint) on the right. `overflow: visible` is load-bearing: the bird's body rises above the rail into the card's 40px clearance band (A22) without reflowing anything.

- [ ] **Step 1: Create `src/app/components/PerchRail.tsx`:**

```tsx
/**
 * The perch rail (R12): 1px full-width hairline at the top edge of a 48px zone.
 * Left end: Phoebe's mount (Phase F — 32px on the popup rail, 40px at md:).
 * Right end: chain counter mount (Phase E) + the first-10-cards key hint.
 * NO other chrome may ever live here — no wrench, no dev affordance (tech.md §10).
 * The rail never recedes (ux.md §1).
 */
export function PerchRail() {
  return (
    <footer className="relative h-12 shrink-0 overflow-visible border-t border-line">
      <div
        data-slot="mascot"
        className="absolute -top-px bottom-auto left-0 overflow-visible"
        /* Phase F mounts the Phoebe SVG here, standing ON the rail line */
      />
      <div
        data-slot="chain"
        className="absolute right-0 top-0 flex h-full items-center gap-3 font-mono text-data tracking-data text-ink-2"
        /* Phase E mounts the chain counter (×n at ≥3) and the transient key hints here */
      />
    </footer>
  );
}
```

- [ ] **Step 2: Typecheck** — `npm run typecheck` → no errors.
- [ ] **Step 3: Commit** — `git add src/app/components/PerchRail.tsx` then `git commit -m "feat: perch rail zone placeholder - hairline + mascot/chain mount slots"`

---

### Task D.16: `App.tsx` — the Stage layout, view switch, Esc menu toggle

ux.md §1 transcribed: Stage = max-width 480px centered column, horizontal padding 24px (base) / 32px (`sm:`); Header 48px; Body flex-1 min-height 420px; Footer = the perch rail zone. Desktop is the popup with more silence around it — no second column, ever (Law 2). The Stream never scrolls; quiet pages may scroll as pages.

- [ ] **Step 1: Replace `src/app/App.tsx`** (Phase A's scaffold demo) with:

```tsx
import { useEffect } from 'react';
import { useStore } from './store';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { PerchRail } from './components/PerchRail';
import { MenuOverlay } from './components/MenuOverlay';

export default function App() {
  useTheme(); // the one mount point for theme sync (Task D.9)
  const view = useStore((s) => s.view);
  const menuOpen = useStore((s) => s.menuOpen);

  // ux.md §2: Esc toggles the menu overlay (Esc = step away from the thought).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') useStore.getState().toggleMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-dvh bg-bg font-sans text-ink">
      {/* The Stage — ux.md §1. One centered column; desktop = the popup with more silence. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 sm:px-8">
        <Header />
        <main className="min-h-[420px] flex-1">
          {view === 'session' ? null : (
            /* Phase G replaces these arms with CategoriesScreen / LedgerScreen /
               SettingsScreen from src/app/screens/ (tech.md §3 layout). */
            <p className="pt-12 font-mono text-verdict uppercase tracking-chrome text-ink-2">
              {view}
            </p>
          )}
          {/* view === 'session': Phase I mounts CardStage (the stream container)
              here; Phase E's FlipCard renders inside it. An empty stage is correct
              until then — the empty frame is the product's signature (R5). */}
        </main>
        <PerchRail />
      </div>
      {/* Full-screen overlay, not a route, not a history entry (ux.md §2).
          Unmount on close is instant by design; only the entrance animates. */}
      {menuOpen && <MenuOverlay />}
    </div>
  );
}
```

- [ ] **Step 2: Typecheck** — `npm run typecheck`. Expect ONE error: `Cannot find module './components/MenuOverlay'` — that file arrives in Task D.19/D.20. To keep this commit green, temporarily create `src/app/components/MenuOverlay.tsx` containing only the pure footnote function from Task D.19's Step 3 *plus* a minimal export `export function MenuOverlay() { return null; }`? **No — do not pre-create it.** Instead, order of operations: complete Tasks D.19–D.20 *before* running this typecheck if you prefer strict linearity, or comment nothing out — simply finish Step 1, then proceed to Task D.17 Step 1, and run the Task D.19/D.20 sequence before the first `npm run dev` of Task D.18. The commit for App.tsx happens in Task D.20 Step 6 alongside the overlay. (Recorded so nobody "fixes" it with a stub.)
- [ ] **Step 3: A.19's `App.test.tsx` stays green, untouched** — the new App mounts `useTheme`, whose effect calls `window.matchMedia` at mount; jsdom has none, but A.19's shared `test-setup.ts` ships the baseline matchMedia stub for exactly this moment. The smoke test's two assertions still hold (the Header renders the same `phoebe.` wordmark and `aria-label="menu"` button). Do not delete or rewrite the test.

---

### Task D.17: `main.tsx` — the boot sequence

tech.md §8, verbatim order: create adapters → `await` the `load*` calls → `touchSitting(now)` → hydrate store → resolve theme class → render. One awaited paint, no flash, no loading spinner. **Two things must survive this rewrite verbatim:** D.3's font imports (the first two lines) and **A.16's `?dev` flag passthrough** — Phase H's panel gating reads `phoebe.devmode`, and tech.md §10's production arming mechanism is exactly this block; dropping it would silently disarm dev mode.

- [ ] **Step 1: Replace `src/main.tsx`** with:

```tsx
import '@fontsource-variable/spline-sans';
import '@fontsource-variable/spline-sans-mono';
import './styles/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadEntitlements, loadProgress, loadSettings, touchSitting } from '@engine';
import App from './app/App';
import { useStore, wirePersistence } from './app/store';
import { EngineProvider, createEngineRuntime } from './app/hooks/useEngine';
import { applyThemeClass, resolveTheme } from './app/hooks/useTheme';

async function boot(): Promise<void> {
  // 0. ?dev flag passthrough (tech.md §10) — carried over from Task A.16 VERBATIM.
  //    The URL flag is a FLAG-SETTER only, never an entry point; Phase H's lazy
  //    panel reads 'phoebe.devmode' (switched to STORAGE_KEYS.devMode in Task H.1).
  const dev = new URLSearchParams(window.location.search).get('dev');
  if (dev === '1') localStorage.setItem('phoebe.devmode', '1');
  if (dev === '0') localStorage.removeItem('phoebe.devmode');

  // 1. Adapters (the shell owns clock/entropy/storage — tech.md §3)
  const runtime = createEngineRuntime();
  const now = runtime.now();

  // 2. Load persisted state. load* never throws (tech.md §4.5) — the app always boots.
  const [progress, settings, entitlements] = await Promise.all([
    loadProgress(runtime.storage, now),
    loadSettings(runtime.storage, now),
    loadEntitlements(runtime.storage, now),
  ]);

  // 3. Sitting touch: ≤30 min gap resumes sitting + combo; longer rolls a new sitting
  //    and resets nothing else (tech.md §5 sitting.ts).
  const touched = touchSitting(progress, now, runtime.rng, runtime.economy);

  // 4. Hydrate the store, then 5. resolve the theme class before render —
  //    index.html's pre-boot script guessed; this is the authoritative correction.
  useStore.getState().hydrate(touched, settings, entitlements);
  applyThemeClass(
    resolveTheme(settings.theme, window.matchMedia('(prefers-color-scheme: dark)').matches),
  );
  wirePersistence(runtime);

  // 6. Render.
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <EngineProvider value={runtime}>
        <App />
      </EngineProvider>
    </StrictMode>,
  );
}

void boot();
```

- [ ] **Step 2: Hold the commit** — this compiles only once `MenuOverlay.tsx` exists. Proceed directly to Task D.19; the boot file commits with the overlay in Task D.20 Step 6.

---

### Task D.18: *(deliberately ordered after D.20 — execute it there; kept as its own task for the checklist)* Manual shell verification — both themes, popup size, fonts

Run this task only after Task D.20 is committed.

- [ ] **Step 1: Light theme sweep** — `npm run dev`, open http://localhost:5173. Verify against ux.md §1: one centered column no wider than 480px; top row exactly 48px tall with `phoebe.` in small mono at the left and the ≡ glyph at the right; an empty body (correct — no cards until Phase E); at the bottom, a full-column-width 1px hairline with an empty 48px strip below it (the rail zone). Flat everywhere: no shadows, no rounded corners anywhere.
- [ ] **Step 2: Dark theme sweep** — DevTools → Rendering → Emulate `prefers-color-scheme: dark`. With default settings (`system`), the page must flip live to near-black `#0C0C0B` with off-white `#F2F2EF` ink — no reload needed (that's the `useTheme` matchMedia listener working). Hard-reload while emulating dark: no white flash at any frame (the pre-boot script).
- [ ] **Step 3: Popup-class size** — DevTools device toolbar → custom 400×600. No horizontal scrollbar; header/rail still 48px each; Stage padding 24px (at <480px width). Widen to ≥480px: padding steps to 32px. Nothing reflows besides density (ux.md §1: only density and hints change). The dev-panel popup *frame* toggle that automates this check is Phase H.
- [ ] **Step 4: Persistence smoke test** — in the app, nothing user-facing mutates settings yet, so drive the store from the console of a dev build via keyboard: press `Escape` — the menu opens (Task D.20's overlay). Press `Escape` again to close. Then DevTools → Application → Local Storage: after any settings change in later phases, keys `phoebe.progress` / `phoebe.settings` / `phoebe.entitlements` appear within ~250ms of a change (the boot itself does not write until something changes — correct per Task D.12's change-only subscription).
- [ ] **Step 5: Append manual QA entries** to `docs/design/qa-checklist.md` (create the file if Phase B/C have not — tech.md §13 says it grows with the build), adding lines: `- [ ] shell: light/dark sweep at 400x600 (no white flash on dark reload)`, `- [ ] shell: fonts are Spline Sans / Spline Sans Mono, served same-origin`, `- [ ] shell: browser back exits a quiet page to the stream and does nothing more`.
- [ ] **Step 6: Commit** — `git add docs/design/qa-checklist.md` then `git commit -m "docs: qa checklist - shell sweep entries"`

---

### Task D.19: `menuFootnote` — the live footnote selector (TDD)

voice.md §6, binding: footnote format `day 12 · lvl 7 · 3 rematches waiting`, t-data, no CTAs ever, and **"Omit any segment that is zero."** `lvl` is the canonical mono abbreviation in chrome (A23). The rematch count is gameplay §6.3's open loop, stated without urgency — the menu is the streak's entry surface (R10). voice.md provides only the plural form; the template is used as-is for all n ≥ 1.

- [ ] **Step 1: Write the failing test** — create `src/app/components/MenuOverlay.test.tsx`:

```tsx
import { describe, expect, it } from 'vitest';
import { menuFootnote } from './MenuOverlay';

describe('menuFootnote (voice.md 6: omit any segment that is zero)', () => {
  it('renders all three segments in canon order', () => {
    expect(menuFootnote({ day: 12, lvl: 7, rematches: 3 })).toBe(
      'day 12 · lvl 7 · 3 rematches waiting',
    );
  });
  it('omits zero segments — fresh user shows only the level', () => {
    expect(menuFootnote({ day: 0, lvl: 1, rematches: 0 })).toBe('lvl 1');
  });
  it('renders empty when everything is zero', () => {
    expect(menuFootnote({ day: 0, lvl: 0, rematches: 0 })).toBe('');
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/components/MenuOverlay.test.tsx` → expect `Error: Failed to resolve import "./MenuOverlay" from "src/app/components/MenuOverlay.test.tsx". Does the file exist?`
- [ ] **Step 3: Implement the pure function** — create `src/app/components/MenuOverlay.tsx` containing (the component itself follows in Task D.20):

```tsx
/**
 * voice.md §6 / R10: `day 12 · lvl 7 · 3 rematches waiting` — three facts, t-data,
 * no CTAs ever. "Omit any segment that is zero." `lvl` per A23.
 */
export function menuFootnote(parts: { day: number; lvl: number; rematches: number }): string {
  const segments: string[] = [];
  if (parts.day > 0) segments.push(`day ${parts.day}`);
  if (parts.lvl > 0) segments.push(`lvl ${parts.lvl}`);
  if (parts.rematches > 0) segments.push(`${parts.rematches} rematches waiting`);
  return segments.join(' · ');
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/components/MenuOverlay.test.tsx` → 3 tests pass.
- [ ] **Step 5: Commit** — `git add src/app/components/MenuOverlay.tsx src/app/components/MenuOverlay.test.tsx` then `git commit -m "feat: menu footnote selector (day - lvl - rematches, zero-omitting)"`

---

### Task D.20: `MenuOverlay` component + component tests

ux.md §9 transcribed: full-screen overlay (a dropdown puts two thoughts on screen; the overlay replaces the thought), wordmark + `×` header, rows in Mono 13 caps with 56px hit areas — current page ink, others ink-2 — footnote at the bottom, fade in 160ms, Esc / × / tap-outside-text return to the same undismissed card. Rows are exactly **CATEGORIES · LEDGER · SETTINGS** (voice.md §6); there is no STREAM row — closing the menu *is* returning to the stream. Phase H appends the `DEV` row behind the dev flag.

- [ ] **Step 1: Append the failing component tests** to `src/app/components/MenuOverlay.test.tsx`:

```tsx
import { beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useStore } from '../store';
import { EngineProvider, createEngineRuntime } from '../hooks/useEngine';
import { MenuOverlay } from './MenuOverlay';

function stubMatchMedia() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      matches: false,
      media: '',
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  );
}

function renderMenu() {
  return render(
    <EngineProvider value={createEngineRuntime()}>
      <MenuOverlay />
    </EngineProvider>,
  );
}

describe('MenuOverlay (ux.md 9)', () => {
  beforeEach(() => {
    stubMatchMedia();
    useStore.setState(useStore.getInitialState(), true);
    useStore.setState({ menuOpen: true });
  });

  it('renders the three quiet-page rows, uppercase mono', () => {
    renderMenu();
    expect(screen.getByRole('button', { name: 'CATEGORIES' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'LEDGER' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'SETTINGS' })).toBeTruthy();
  });

  it('a row tap navigates and closes the overlay', async () => {
    renderMenu();
    await userEvent.click(screen.getByRole('button', { name: 'LEDGER' }));
    expect(useStore.getState().view).toBe('ledger');
    expect(useStore.getState().menuOpen).toBe(false);
  });

  it('tap outside the text closes without navigating', async () => {
    renderMenu();
    await userEvent.click(screen.getByRole('dialog'));
    expect(useStore.getState().menuOpen).toBe(false);
    expect(useStore.getState().view).toBe('session');
  });

  it('fresh state footnote shows only the level segment', () => {
    renderMenu();
    expect(screen.getByText('lvl 1')).toBeTruthy();
    expect(screen.queryByText(/rematches waiting/)).toBeNull();
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/components/MenuOverlay.test.tsx` → expect `SyntaxError: The requested module './MenuOverlay' does not provide an export named 'MenuOverlay'`
- [ ] **Step 3: Implement the component** — append to `src/app/components/MenuOverlay.tsx`:

```tsx
import { useEffect, useRef } from 'react';
import { levelForXp, summarizeLedger } from '@engine';
import { allCards, categories } from '@content';
import { cn } from '@/lib/utils';
import { useStore, type View } from '../store';
import { useEngine } from '../hooks/useEngine';
import { useProgress } from '../hooks/useProgress';
import { useMotionPolicy } from '../hooks/useMotionPolicy';
import { Wordmark } from './Wordmark';

// voice.md §6: rows in UPPERCASE mono (chrome case law). Order per ux.md §9.
// Phase H appends { view: dev-panel } as the DEV row behind the dev flag (tech.md §10).
const ROWS: ReadonlyArray<{ view: View; label: string }> = [
  { view: 'categories', label: 'CATEGORIES' },
  { view: 'ledger', label: 'LEDGER' },
  { view: 'settings', label: 'SETTINGS' },
];

export function MenuOverlay() {
  const view = useStore((s) => s.view);
  const navigate = useStore((s) => s.navigate);
  const closeMenu = useStore((s) => s.closeMenu);
  const progress = useProgress();
  const { economy } = useEngine();
  const motion = useMotionPolicy();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => closeRef.current?.focus(), []);

  const footnote = menuFootnote({
    day: progress.streak,
    lvl: levelForXp(progress.xp, economy),
    rematches: summarizeLedger(progress, allCards, categories).rematchesWaiting,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="menu"
      onClick={closeMenu} /* tap-outside-text returns (ux.md §9); row clicks navigate first */
      className={cn(
        'fixed inset-0 z-50 bg-bg text-ink',
        motion === 'full' ? 'animate-menu-in' : 'animate-menu-fade',
      )}
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 sm:px-8">
        <div className="flex h-12 shrink-0 items-center justify-between">
          <Wordmark />
          <button
            ref={closeRef}
            type="button"
            aria-label="close menu"
            onClick={closeMenu}
            className="-mr-3 flex h-11 w-11 items-center justify-center text-ink"
          >
            ×
          </button>
        </div>
        <nav className="flex flex-col pt-12" aria-label="phoebe">
          {ROWS.map((row) => (
            <button
              key={row.view}
              type="button"
              aria-current={view === row.view ? 'page' : undefined}
              onClick={() => {
                navigate(row.view);
                closeMenu();
              }}
              className={cn(
                'flex h-14 items-center font-mono text-verdict uppercase tracking-chrome',
                view === row.view ? 'text-ink' : 'text-ink-2',
              )}
            >
              {row.label}
            </button>
          ))}
        </nav>
        {footnote !== '' && (
          <div className="mt-auto flex h-12 shrink-0 items-center font-mono text-data tracking-data text-ink-2">
            {footnote}
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run, expect pass** — `npx vitest run src/app/components/MenuOverlay.test.tsx` → 7 tests pass (3 footnote + 4 component).
- [ ] **Step 5: Full app-project run** — `npx vitest run src/app` → every Phase D test green: store 8, theme 5, motion 4, engine 4, persistence 3, menu 7, **App smoke 1** (A.19's test, still passing against the new shell — the Header renders the same wordmark + menu button, and A.19's test-setup matchMedia stub covers `useTheme`'s mount effect).
- [ ] **Step 6: Commit the overlay + the held shell files** — `git add src/app/components/MenuOverlay.tsx src/app/components/MenuOverlay.test.tsx src/app/App.tsx src/main.tsx` then `git commit -m "feat: stage shell + menu overlay - quiet-page rows, live footnote, boot sequence"`
- [ ] **Step 7: Now execute Task D.18** (the manual shell sweep) before continuing.

---

### Task D.21: Manual verification — menu, back button, reduced motion

- [ ] **Step 1: Menu open/close** — `npm run dev`. Click ≡: the overlay fades in over 160ms with an 8px rise, covering the screen — wordmark top-left, × top-right, three uppercase mono rows, and (fresh profile) `lvl 1` at the bottom. Press `Escape`: it closes, the empty stage is exactly as you left it. Press `Escape` again: it reopens (Esc toggles — ux.md §2).
- [ ] **Step 2: Navigation + the back button** — click `CATEGORIES`: overlay closes, body shows the `categories` placeholder label (Phase G replaces it). Press the **browser back button**: you are back on the stream. Press browser **forward**: nothing app-breaking happens (the shim makes no forward promises — R20). Open the menu from the categories view (≡ → reopen after navigating again): the `CATEGORIES` row renders full ink, the others ink-2.
- [ ] **Step 3: Sub-view switching depth** — from categories, open the menu and tap `SETTINGS`, then `LEDGER` via the menu again. One browser-back press must exit all the way to the stream (entries replace, never stack).
- [ ] **Step 4: Reduced motion** — DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`. Open the menu: it fades with **no** vertical rise (`animate-menu-fade`). This is the OS half; the manual Settings toggle joins it in Phase G via `setMotion('reduced')`.
- [ ] **Step 5: Footnote with live state** — in the DevTools console this requires state, which has no UI yet; verify the selector behavior is covered by the unit tests from Task D.19 instead (already green). The full-stat footnote (`day 12 · lvl 7 · 3 rematches waiting`) gets manually verified in Phase H via the dev panel's Progress controls — note this in `docs/design/qa-checklist.md` as `- [ ] menu: footnote shows day/lvl/rematches from dev-panel-staged state`.
- [ ] **Step 6: Commit the checklist line** — `git add docs/design/qa-checklist.md` then `git commit -m "docs: qa checklist - menu footnote staged-state check"`

---

### Task D.21b: App-root error boundary — tech.md §8's failure containment (TDD)

tech.md §8, copy verbatim (workstream D may rewrite; these are the canon placeholders-in-voice): headline **"Something broke."**, body **"Not your brain — the app. Your progress is safe."**, button **"Pick the cards back up"**. Recovery **re-reads persisted state — one click, because `load*` never throws** (tech §4.5). Without this the shell has no failure containment at all. (voice §5.14's shorter generic-error pair — `Something broke. The app, not you.` + `Try again` — is for recoverable in-place errors, not the root boundary; it ships in the copy module, Task E.1's surfaces, and any non-fatal surface that needs it.)

- [ ] **Step 1: Write the failing test** — create `src/app/components/ErrorBoundary.test.tsx`:

```tsx
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';

function Bomb({ armed }: { armed: boolean }) {
  if (armed) throw new Error('kaboom');
  return <p>cards</p>;
}

describe('ErrorBoundary (tech.md 8)', () => {
  it('contains a render error with the brand-voice copy', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React logs the throw
    render(
      <ErrorBoundary onRecover={() => {}}>
        <Bomb armed />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Something broke.')).toBeInTheDocument();
    expect(screen.getByText('Not your brain — the app. Your progress is safe.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pick the cards back up' })).toBeInTheDocument();
  });

  it('recovery re-reads state and re-renders the children', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRecover = vi.fn();
    function Harness() {
      const [armed, setArmed] = useState(true);
      return (
        <ErrorBoundary
          onRecover={() => {
            onRecover(); // main.tsx wires this to the load* re-read + re-hydrate
            setArmed(false);
          }}
        >
          <Bomb armed={armed} />
        </ErrorBoundary>
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Pick the cards back up' }));
    expect(onRecover).toHaveBeenCalledTimes(1);
    expect(screen.getByText('cards')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run, expect failure** — `npx vitest run src/app/components/ErrorBoundary.test.tsx` → `Cannot find module './ErrorBoundary'`.
- [ ] **Step 3: Implement** — create `src/app/components/ErrorBoundary.tsx`:

```tsx
import { Component, type ReactNode } from 'react';

interface Props {
  /** Re-reads persisted state and re-hydrates the store (main.tsx wires it).
   *  One click is enough because load* never throws (tech.md §4.5). */
  onRecover: () => Promise<void> | void;
  children: ReactNode;
}
interface State { broken: boolean }

/** tech.md §8's error boundary — brand-voice failure containment at the app root. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { broken: false };

  static getDerivedStateFromError(): State {
    return { broken: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('phoebe error boundary:', error);
  }

  private recover = async (): Promise<void> => {
    await this.props.onRecover();
    this.setState({ broken: false });
  };

  render(): ReactNode {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-6 sm:px-8">
        <h1 className="font-sans text-answer font-medium">Something broke.</h1>
        <p className="mt-4 font-sans text-body text-ink-2">
          Not your brain — the app. Your progress is safe.
        </p>
        <button
          type="button"
          onClick={() => void this.recover()}
          className="mt-8 flex h-14 w-full items-center justify-center bg-ink font-sans text-option text-bg"
        >
          Pick the cards back up
        </button>
      </div>
    );
  }
}
```

- [ ] **Step 4: Mount it in `main.tsx`** — wrap `<App />` (inside `EngineProvider`, so recovery shares the runtime):

```tsx
import { ErrorBoundary } from './app/components/ErrorBoundary';
// … inside boot()'s render call:
    <StrictMode>
      <EngineProvider value={runtime}>
        <ErrorBoundary
          onRecover={async () => {
            const t = runtime.now();
            const [p, s, e] = await Promise.all([
              loadProgress(runtime.storage, t),
              loadSettings(runtime.storage, t),
              loadEntitlements(runtime.storage, t),
            ]);
            useStore.getState().hydrate(p, s, e);
          }}
        >
          <App />
        </ErrorBoundary>
      </EngineProvider>
    </StrictMode>
```

- [ ] **Step 5: Run, expect pass** — `npx vitest run src/app/components/ErrorBoundary.test.tsx` → 2 tests pass; `npm run typecheck` clean.
- [ ] **Step 6: Commit** — `git add src/app/components/ErrorBoundary.tsx src/app/components/ErrorBoundary.test.tsx src/main.tsx` then `git commit -m "feat: app-root error boundary - tech 8 copy + load-state recovery"`

---

### Task D.22: Phase gate — full check

- [ ] **Step 1: Run the definition of "works"** — `npm run check` (typecheck + lint + test + validate:content, per tech.md §14). All green. If ESLint flags anything in `src/app/**`, fix it now — the boundary rules (tech.md §3) must stay clean: nothing in this phase imports `src/engine` internals (only the `@engine` barrel) and nothing in `src/engine`/`src/content` was touched.
- [ ] **Step 2: Commit any lint fixes** — `git add -A` then `git commit -m "chore: phase D green - shell, design system, navigation, theming"` (skip if the tree is clean).
