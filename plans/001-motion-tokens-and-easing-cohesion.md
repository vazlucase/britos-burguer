# 001 — Align motion tokens, drawer curves, and duration budgets

- **Status**: DONE
- **Commit**: n/a (no git repository initialized)
- **Severity**: MEDIUM
- **Category**: Easing & duration / Cohesion & tokens
- **Estimated scope**: 2 files (`css/tokens.css`, `css/styles.css`), ~40 lines

## Problem

1. `css/tokens.css:64-67` defines only a single generic curve (`cubic-bezier(0.22, 1, 0.36, 1)`) and two durations (`180ms`, `280ms`), causing drawers, modals, button presses, and hero hover transitions to share mismatched physics:

```css
/* css/tokens.css:64-67 — current */
  /* Motion */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --transition-fast: 180ms var(--ease-out);
  --transition-base: 280ms var(--ease-out);
```

2. `css/styles.css:467` uses a sluggish `600ms` duration on `.hero-burger-img` hover, exceeding interactive hover responsiveness budgets:

```css
/* css/styles.css:466-467 — current */
  transform: scale(1.02);
  transition: transform 600ms var(--ease-out);
```

3. `css/styles.css:1656, 1786, 2044-2051` use the generic `280ms var(--ease-out)` for the mobile floating bar, modal sheet, and slide-over cart drawer instead of the iOS-style drawer curve (`cubic-bezier(0.32, 0.72, 0, 1)`).

## Target

Exact tokens in `css/tokens.css`:

```css
  /* Motion */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --duration-press: 140ms;
  --duration-ui: 180ms;
  --duration-modal: 260ms;
  --duration-drawer: 360ms;
  --transition-fast: var(--duration-ui) var(--ease-out);
  --transition-base: var(--duration-modal) var(--ease-out);
```

And targeted curve/duration usage in `css/styles.css`:
- `.hero-burger-img`: `transition: transform 300ms var(--ease-out);`
- `.floating-cart-bar`: `transition: transform var(--duration-drawer) var(--ease-drawer);`
- `.item-modal`: `transition: transform var(--duration-modal) var(--ease-drawer), opacity 200ms var(--ease-out);`
- `.cart-drawer`: `transition: transform var(--duration-drawer) var(--ease-drawer), visibility 0s linear var(--duration-drawer);` (and `0s` delay when `.is-open`).
- `.overlay-backdrop`: `transition: opacity 220ms var(--ease-out);`

## Repo conventions to follow

- All design tokens live in `:root` inside `css/tokens.css`.
- Components consume tokens via `var(--...)` inside `css/styles.css` (exemplar: `css/styles.css:91`).

## Steps

1. Update the `/* Motion */` block in `css/tokens.css` with the exact curves and duration tokens specified in Target.
2. Update `.hero-burger-img`, `.floating-cart-bar`, `.overlay-backdrop`, `.item-modal`, and `.cart-drawer` in `css/styles.css` to reference `--ease-drawer`, `--duration-modal`, `--duration-drawer`, and `300ms var(--ease-out)`.

## Boundaries

- Do NOT modify HTML markup or JS logic in this plan.
- Do NOT introduce external CSS/JS animation libraries.

## Verification

- **Mechanical**: Load `http://127.0.0.1:4173/` and confirm zero CSS parse warnings and valid computed `--ease-drawer` value in DevTools.
- **Feel check**: Open and close the Cart Drawer and Customization Modal; slow DevTools Animations playback to 10% and verify the drawer decelerates smoothly with zero harsh stop (`cubic-bezier(0.32, 0.72, 0, 1)`).
- **Done when**: All motion tokens match Target verbatim and drawer/modal/hero timings use the new tokens.
