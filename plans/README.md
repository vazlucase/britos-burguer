# Animation Improvement Plans — Brito's Burguer

Audited against Emil Kowalski's animation playbook (`improve-animations` / `AUDIT.md`).

| # | Plan | Severity | Category | Status | Dependencies |
| --- | --- | --- | --- | --- | --- |
| 001 | [Motion tokens & easing cohesion](001-motion-tokens-and-easing-cohesion.md) | MEDIUM | Easing & duration / Cohesion | DONE | None |
| 002 | [Eliminate `transition: all`, gate hover & add reduced-motion](002-eliminate-transition-all-and-gate-hover-reduced-motion.md) | HIGH | Performance / Accessibility | DONE | 001 |
| 003 | [Interruptible toasts, cart feedback & tactile press](003-interruptible-toasts-cart-feedback-and-tactile-press.md) | HIGH | Interruptibility / Physicality | DONE | 001 |
| 004 | [Choreographed entrances & velocity swipe-to-dismiss](004-choreographed-entrances-and-swipe-to-dismiss.md) | LOW | Missed opportunities / Physicality | DONE | 001, 002, 003 |

## Recommended Execution Order

1. **001** — Establishes the exact cubic-bezier and duration tokens in `css/tokens.css` that all subsequent plans reference.
2. **002** — Fixes all 7 `transition: all` performance issues, gates touch-unsafe hover motion under `@media (hover: hover) and (pointer: fine)`, and adds thoughtful `@media (prefers-reduced-motion: reduce)` fallbacks.
3. **003** — Replaces keyframe-based toast and cart bump animations with interruptible CSS transitions (`@starting-style`) and adds uniform `scale(0.97)` press feedback across all interactive controls.
4. **004** — Adds non-blocking `35ms` category swap stagger, scroll reveal for the exploded burger anatomy section, and velocity-based swipe-to-dismiss (`distance / elapsedMs > 0.11`) on the mobile modal and cart drawer.
