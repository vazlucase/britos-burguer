# 003 — Replace keyframe toasts and cart bump with interruptible transitions + uniform tactile press

- **Status**: DONE
- **Commit**: n/a (no git repository initialized)
- **Severity**: HIGH
- **Category**: Interruptibility / Physicality & origin
- **Estimated scope**: 2 files (`css/styles.css`, `js/app.js`), ~75 lines

## Problem

1. `css/styles.css:302-308` and `js/app.js:201-205` animate the cart badge bump via `@keyframes cartBump` with a forced reflow (`void els.headerCartBtn.offsetWidth`). Spamming `+1 Rápido` restarts the keyframe from zero and drops fluidity:

```css
/* css/styles.css:302-308 — current */
.header-cart-btn.is-bumping {
  animation: cartBump 320ms var(--ease-out);
}
@keyframes cartBump {
  0% { transform: scale(1); }
  40% { transform: scale(1.09); }
  100% { transform: scale(1); }
}
```

2. `css/styles.css:2474-2479` uses `@keyframes toastIn` for entrance and `js/app.js:192-195` uses inline `toast.style.transition = "opacity 220ms ease, transform 220ms ease"` (built-in weak `ease`) for exit.

3. Pressable UI controls outside `.btn` (`.category-card`, `.btn-item-primary`, `.btn-item-quick`, `.sauce-add-btn`, `.option-pill`, `.addon-check-row`, `.payment-pill`, `.segmented-btn`, `.qty-btn`, `.inline-stepper button`, `.floating-cart-trigger`, `.upsell-chip`, `.header-cart-btn`) lack tactile `:active { transform: scale(0.97); }` press feedback.

## Target

1. Replace `.header-cart-btn.is-bumping` keyframe with a pure CSS transition state toggled with a clean timeout (retargets smoothly mid-transition if spammed):

```css
.header-cart-btn {
  transition: transform var(--duration-press) var(--ease-out), background-color 150ms ease;
}
.header-cart-btn.is-bumping {
  transform: scale(1.06);
}
```

2. Replace `@keyframes toastIn` and inline JS style mutation with `@starting-style` + `.toast.is-leaving` transitions:

```css
.toast {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: transform 200ms var(--ease-out), opacity 180ms var(--ease-out);
}
@starting-style {
  .toast {
    opacity: 0;
    transform: translateY(-8px) scale(0.95);
  }
}
.toast.is-leaving {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
}
```

3. Add consistent subtle press physicality (`transform: scale(0.97)` with `140ms var(--ease-out)`) across all pressable controls, and `scale(0.94)` on tiny circular stepper buttons (`26px–34px`).

## Repo conventions to follow

- Existing `.btn:active { transform: scale(0.97); }` in `css/styles.css:95-97`.
- Toast lifecycle managed in `showToast()` in `js/app.js:186-198`.

## Steps

1. Remove `@keyframes cartBump` and `@keyframes toastIn` from `css/styles.css`.
2. Implement transition-based `.header-cart-btn.is-bumping`, `@starting-style` `.toast` entrance, and `.toast.is-leaving` exit in `css/styles.css`.
3. Update `bumpCartIndicator()` and `showToast()` in `js/app.js` to toggle classes cleanly using `clearTimeout` so rapid taps retarget instead of restarting.
4. Add `:active { transform: scale(0.97); }` across interactive pills, cards, chips, steppers, and cart triggers in `css/styles.css`.

## Boundaries

- Never use `scale(0)` anywhere.
- Keep toast stack capped cleanly (max 3 visible at once) so rapid clicking never floods the viewport.

## Verification

- **Mechanical**: `Select-String -Path "css\styles.css" -Pattern "@keyframes"` returns 0 matches for `cartBump` and `toastIn`.
- **Feel check**: Rapidly tap `+1 Rápido` 5 times in a row — verify the cart badge scales smoothly without jittering back to 1 mid-pulse, and toasts glide in/out without jumping. Press and hold any pill/button to confirm crisp `0.97` tactile give.
- **Done when**: Zero keyframe hacks remain on dynamic UI feedback and all interactive controls respond crisply to press.
