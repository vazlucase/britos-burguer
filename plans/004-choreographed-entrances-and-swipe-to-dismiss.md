# 004 — Choreographed category/scroll entrances & velocity-based swipe-to-dismiss

- **Status**: DONE
- **Commit**: n/a (no git repository initialized)
- **Severity**: LOW
- **Category**: Missed opportunities / Interruptibility
- **Estimated scope**: 2 files (`css/styles.css`, `js/app.js`), ~120 lines

## Problem

1. Switching categories in `#category-strip` immediately swaps innerHTML with zero transition, causing cards to teleport abruptly.
2. Scrolling into `#na-brasa` ("O Brito's, Por Dentro") presents all 6 anatomy callouts and the exploded burger statically at once instead of using a subtle non-blocking staggered reveal.
3. On mobile viewports (`< 640px`), the customization modal acts as a bottom sheet and the cart drawer slides from the right, yet neither supports natural swipe-to-dismiss gestures with velocity detection (`Math.abs(distance) / elapsedMs > 0.11`).

## Target

1. **Category swap stagger (non-blocking, `35ms` per card, capped at 6 cards / `210ms`):**
   - Each `.menu-item-card` receives `--stagger-index` (`0..5`) and uses `@starting-style` (`opacity: 0; transform: translateY(10px) scale(0.985)`) transitioning in `220ms var(--ease-out)` with `transition-delay: calc(var(--stagger-index, 0) * 35ms)`. Pointer events remain enabled immediately so stagger never blocks clicking!

2. **Anatomy scroll choreography:**
   - `.anatomy-callout`, `.anatomy-img`, and `.sauce-card` receive `.reveal-item` (`opacity: 0; transform: translateY(14px) scale(0.97)`) and transition to `.is-revealed` (`opacity: 1; transform: translateY(0) scale(1)`) via `IntersectionObserver` (`threshold: 0.12`, unobserving once revealed) with `45ms` stagger.

3. **Velocity-based swipe-to-dismiss (mobile bottom sheet & cart drawer):**
   - Dragging down on `.modal-header` (or `.item-modal` when scrolled to top) tracks finger delta directly via `transform: translateY(...)` with `transition: none` during active drag, applying rising resistance (`delta * 0.22`) if dragged upward past 0.
   - Releasing dismisses if `deltaY > 95` OR velocity `Math.abs(deltaY) / elapsedMs > 0.11`; otherwise springs back cleanly with `transform var(--duration-drawer) var(--ease-drawer)`.
   - Same pattern horizontally (`deltaX > 0`) on `.cart-drawer` header/edge swipe right.

4. **Price / total subtle update feedback:**
   - Brief scale/color highlight transition on `#modal-total-price` and `#cart-grand-total` when values change so the customer clearly registers recalculated totals.

## Repo conventions to follow

- All motion tokens come from `css/tokens.css` (`--ease-out`, `--ease-drawer`, `--duration-drawer`).
- Reduced-motion media query in `css/styles.css` disables delays and transforms automatically (Plan 002).

## Steps

1. Add `.menu-item-card` `@starting-style` stagger rules and `.reveal-item` / `.is-revealed` styles in `css/styles.css`.
2. Add subtle visual grab-handle pill (`::before`) on mobile `.item-modal` header so touch users immediately recognize it can be swiped down.
3. Implement `initScrollReveals()` (respecting `window.matchMedia('(prefers-reduced-motion: reduce)').matches`) and `initSwipeDismiss()` in `js/app.js`.
4. Pass `--stagger-index` in `renderMenuItemCard()` in `js/app.js`.

## Boundaries

- Do NOT block click/tap interaction during stagger entrances.
- Never attach passive-blocking touch listeners across the whole document; scope touch/pointer drag handlers strictly to `.modal-header` and `.drawer-header` (plus top-of-scroll modal pull) so vertical scrolling inside the modal/drawer stays 100% native.

## Verification

- **Mechanical**: Load desktop and mobile viewports with zero console errors.
- **Feel check**:
  - Switch between `Artesanais`, `Porções`, and `Todos`: cards cascade smoothly in ~220ms and remain clickable immediately.
  - Scroll into `#na-brasa`: anatomy callouts and exploded burger glide in smoothly without layout shift.
  - On mobile (`390x844`), flick down the modal header quickly (even a short 45px flick) — verify velocity `> 0.11` dismisses cleanly; drag 30px slowly and release — verify it smoothly snaps back.
- **Done when**: Category transitions, scroll choreography, and swipe-to-dismiss feel responsive on desktop and touch, and degrade gracefully under `prefers-reduced-motion`.
