# 002 — Eliminate `transition: all`, gate touch hovers, and add `prefers-reduced-motion`

- **Status**: DONE
- **Commit**: n/a (no git repository initialized)
- **Severity**: HIGH
- **Category**: Performance / Accessibility
- **Estimated scope**: 1 file (`css/styles.css`), ~85 lines

## Problem

1. Seven interactive selectors in `css/styles.css` use `transition: all var(--transition-fast)`, which animates off-GPU/layout properties unintentionally:
   - `css/styles.css:621` (`.category-card`)
   - `css/styles.css:965` (`.btn-item-quick`)
   - `css/styles.css:1906` (`.option-pill`)
   - `css/styles.css:1962` (`.addon-check-box`)
   - `css/styles.css:2259` (`.upsell-chip`)
   - `css/styles.css:2302` (`.segmented-btn`)
   - `css/styles.css:2371` (`.payment-pill`)

2. Every `:hover` transform lift (`translateY(-2px)`, `scale(1.05)`) is ungated, causing sticky false-hover visual jumps when mobile touch users tap buttons or menu cards (`css/styles.css:115-160, 296, 470, 625, 795, 940, 1476, 1593`).

3. There is zero `@media (prefers-reduced-motion: reduce)` rule in `css/styles.css`. Users who request reduced motion still receive translate/scale animations on drawers, modals, cards, and hero interactions.

## Target

1. Replace all 7 `transition: all` declarations with explicit GPU/color-only transitions:

```css
/* example target for .category-card */
transition:
  transform var(--duration-press) var(--ease-out),
  background-color 150ms ease,
  border-color 150ms ease,
  color 150ms ease,
  box-shadow 150ms ease;
```

2. Gate ALL transform-based `:hover` rules inside `@media (hover: hover) and (pointer: fine)` so touch taps never trigger sticky hover transforms.

3. Add a dedicated `@media (prefers-reduced-motion: reduce)` section at the bottom of `css/styles.css` that preserves comprehension via gentle opacity/color fades (`150ms ease`) while eliminating positional movement and scale jumps:

```css
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .hero-burger-img,
  .menu-item-card,
  .category-card,
  .btn,
  .floating-cart-bar,
  .item-modal,
  .cart-drawer,
  .toast,
  .reveal-item {
    transition-property: opacity, background-color, border-color, color !important;
    transition-duration: 150ms !important;
    transition-delay: 0ms !important;
    animation: none !important;
  }

  .cart-drawer:not(.is-open) {
    opacity: 0;
  }

  .cart-drawer.is-open {
    opacity: 1;
    transform: translateX(0);
  }

  .item-modal:not(.is-open) {
    opacity: 0;
  }

  .item-modal.is-open {
    opacity: 1;
  }
}
```

## Repo conventions to follow

- Explicit property transition pattern already used on `.btn` (`css/styles.css:91`) and `.menu-item-card` (`css/styles.css:792`).

## Steps

1. Replace all 7 occurrences of `transition: all var(--transition-fast)` in `css/styles.css` with explicit property lists.
2. Move all `:hover` rules that apply `transform` into `@media (hover: hover) and (pointer: fine)` blocks.
3. Add the `@media (prefers-reduced-motion: reduce)` block at the end of `css/styles.css`.

## Boundaries

- Do NOT nuke color/opacity transitions under reduced-motion; keep gentle 150ms feedback.
- Do NOT remove `:focus-visible` outlines.

## Verification

- **Mechanical**: `Select-String -Path "css\styles.css" -Pattern "transition:\s*all"` returns 0 matches; `Select-String -Path "css\styles.css" -Pattern "prefers-reduced-motion"` returns >= 1 match.
- **Feel check**:
  - In DevTools Rendering panel, enable `prefers-reduced-motion: reduce`: open/close modal, open/close cart drawer, switch categories, and verify opacity feedback remains while positional sliding/scaling is eliminated.
  - Emulate a touch device (`390x844`): tap menu cards and category pills and verify zero sticky hover lift.
- **Done when**: Zero `transition: all` remain, all transform hovers are pointer-gated, and reduced-motion works cleanly.
