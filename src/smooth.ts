/* ══════════════════════════════════════════════════════════════════════════
   asyncify.org — smooth scroll (every page)
   One Lenis instance for the window, on a laptop only. A mouse wheel moves
   the page in 100px notches; Lenis turns each notch into a short glide, so
   the page, its pins and the stretches between them all travel as one
   continuous motion (user call: "the customer really enjoys the
   smoothness").

   THE DECISION IS MADE ONCE, AT LOAD, and it is about the HAND, not the
   width: a wheel or a trackpad (`hover: hover` and `pointer: fine`) with
   motion allowed. A phone, a tablet, or a reader who asked for reduced
   motion gets exactly the page they had before this file existed — no
   instance, no listeners, no class on <html>, and every scene's scrub at
   the 0.55 it was tuned at. Re-deciding on a media change would swap the
   scroll engine under a reader mid-page; nobody changes hands mid-read.

   Nothing here differs between local and production: the same instance on
   the same pages, no keys, no env, nothing to deploy differently.
   ══════════════════════════════════════════════════════════════════════════ */

import { gsap } from "gsap";
import Lenis from "lenis";

export const smoothScroll = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
).matches;

/** Null wherever the decision above said no — every caller branches on it,
 *  and the no branch is the code that ran before Lenis, untouched. */
export const lenis: Lenis | null = smoothScroll
  ? new Lenis({
      /* The glide's weight: each frame covers this share of what is left
         (frame-rate independent — Lenis damps by elapsed time). Lenis's own
         default, and the one the L2 numbers kept: a notch settles in about
         a third of a second, long enough to read as a glide, short enough
         that the page never seems to drift on after the hand has stopped. */
      lerp: 0.1,
      wheelMultiplier: 1,
      /* A touchscreen laptop's finger keeps the browser's own scroll: Lenis
         imitating touch momentum is the part that misbehaves (its README's
         own caveat), and a finger already scrolls smoothly. */
      syncTouch: false,
    })
  : null;

/* ── one clock ──────────────────────────────────────────────────────────────
   Lenis advances on GSAP's ticker, not on its own rAF loop, so the scroll and
   every tween on the page step on the same frame. Prioritised: the scroll is
   written BEFORE the frame's tweens render, so a scrub reads this frame's
   position, not the last one's.

   LAG SMOOTHING STAYS AT GSAP'S DEFAULT (500ms → 33ms), on purpose. Lenis's
   README turns it off; that advice is for pages without multi-second
   synchronous work. This page builds its scenes lazily, and a build is a
   0.5-2.5s block. With smoothing off, the first frame after a block hands
   Lenis the whole gap as elapsed time: a wheel glide and a tear glide both
   finish in that one frame — the page TELEPORTS. With the default, a gap
   over 500ms counts as one 33ms frame, so a glide in flight pauses through
   the block and carries on from where it was. Gaps under 500ms pass as
   real time, so ordinary heavy frames never slow a glide down (no crawl).
   It is also exactly what today's GSAP scrollTo glides already do across a
   build, because they run on this same ticker. */
let lastMs = 0;
let hiddenMs = 0;
let skipGap = false;
let lastY = window.scrollY;
let movedAt = 0;
let speed = 0;
const tick = (time: number): void => {
  if (!lenis) return;
  const ms = time * 1000;
  /* A gap someone declared blocked (skipBlockedTime) is kept from Lenis:
     it resumes from where the block found it, one frame on. */
  if (skipGap && lastMs) hiddenMs += Math.max(0, ms - lastMs - 1000 / 60);
  skipGap = false;
  const dt = lastMs ? ms - lastMs : 0;
  lastMs = ms;
  lenis.raf(ms - hiddenMs);
  const y = window.scrollY;
  const step = Math.abs(y - lastY);
  lastY = y;
  /* Over 1px a frame, or Lenis still more than 2px from its target. Not
     any change at all: the tail of a glide lands in device-pixel ticks
     (0.8px at a 125% display) for a quarter-second after it has visibly
     stopped, and counting those would make a one-second pause between
     notches read as no rest at all (measured). */
  if (step > 1 || Math.abs(lenis.targetScroll - lenis.animatedScroll) > 2) movedAt = performance.now();
  if (dt > 0) speed += ((step / dt) * 1000 - speed) * 0.3;
};
if (lenis) gsap.ticker.add(tick, false, true);

/* ── is the page moving? ─────────────────────────────────────────────────
   For work that must not land on a moving page (main.ts's scene builds).
   Under Lenis the scroll is on the main thread, so a long task in the
   middle of a glide freezes the glide; the same task while the page is
   still is invisible. "Moving" counts any hand (wheel, keys, scrollbar)
   and Lenis's own tail down to the last 2px, which no eye can follow. */

/** Milliseconds since the page last moved (Infinity before it ever has). */
export function restingFor(): number {
  return movedAt ? performance.now() - movedAt : Number.POSITIVE_INFINITY;
}

/** The page's recent speed, px/s, lightly smoothed. */
export function pageSpeed(): number {
  return speed;
}

/** Call right after a deliberate long task: Lenis resumes from where the
 *  block found it rather than jumping ahead by the whole block, so a block
 *  that could not wait reads as a pause, never as a lurch. */
export function skipBlockedTime(): void {
  skipGap = true;
}

/** Pages that use ScrollTrigger hand it their update: a trigger then reads
 *  the position Lenis wrote on the same tick, not a frame late. */
export function syncScrollTrigger(update: () => void): void {
  lenis?.on("scroll", update);
}

/* ── the scenes' scrub ────────────────────────────────────────────────────
   0.55s was the site's own smoothing, tuned for a notched wheel moving the
   page in raw 100px steps: the scene caught up over half a second so a
   notch read as motion, not a jump. Under Lenis the page itself already
   glides, and a 0.55 catch-up on TOP of the glide is a second lag — the
   pinned scene trails the page it sits on, and in the unpinned stretch
   after a pin (scrub: true there) the feel changes at the seam. So while
   Lenis is on, the scenes follow the glide closely; while it is off, every
   scene keeps 0.55 exactly. One value, read by all five scenes. */
export const SCENE_SCRUB: number | true = smoothScroll ? 0.15 : 0.55;

/* ── the pins' anticipation ───────────────────────────────────────────────
   anticipatePin pins a scene EARLY, by the scroll's speed x 45ms, to cover
   the frame a native scroll runs ahead of the main thread. Under Lenis the
   wheel scroll IS on the main thread and the pin lands on the frame the
   scroll does, so anticipating only fixes the scene to the top before its
   section gets there: it snapped up over the bridge above it (55px at a
   steady pace, 333px on a fast spin; measured), and back down over the
   bridge below on the way up. Off while Lenis is on; 1 everywhere else. */
export const SCENE_ANTICIPATE_PIN = smoothScroll ? 0 : 1;

/* ── programmatic glides ──────────────────────────────────────────────────
   The nav's Install link and the two tears glide the page. Under Lenis they
   must go THROUGH Lenis: a GSAP scrollTo writing scrollTop behind Lenis's
   back is overwritten by Lenis on the next frame. Same target, duration and
   GSAP ease as before (parseEase turns the name into the curve). A reader's
   own wheel takes the scroll back — Lenis does that by itself, the next
   notch simply becomes the new target — and this module notices, so the
   caller's interrupt bookkeeping still runs. */
export interface Glide {
  /** Cancel: a pending delay never starts, a glide in flight stops where it
   *  is. Calls neither onComplete nor onInterrupt. */
  kill(): void;
}

interface GlideState {
  done: boolean;
  onInterrupt: (() => void) | undefined;
}

let current: GlideState | null = null;

/** The reader took over: the glide in flight ends, its owner is told. */
function interruptGlide(): void {
  const g = current;
  if (!g || g.done) return;
  g.done = true;
  current = null;
  g.onInterrupt?.();
}

/** Stop whatever Lenis is animating, in place. stop() resets the animation
 *  at the current position; start() hands the wheel straight back. */
function halt(): void {
  if (!lenis || !lenis.isSmooth) return;
  lenis.stop();
  lenis.start();
}

export function glide(
  target: number | HTMLElement,
  opts: {
    offset?: number;
    duration: number;
    ease: string;
    delay?: number;
    onComplete?: () => void;
    onInterrupt?: () => void;
  },
): Glide {
  const state: GlideState = { done: false, onInterrupt: opts.onInterrupt };
  const run = (): void => {
    if (state.done || !lenis) return;
    interruptGlide();
    current = state;
    lenis.scrollTo(target, {
      offset: opts.offset ?? 0,
      duration: opts.duration,
      easing: gsap.parseEase(opts.ease),
      onComplete: () => {
        if (state.done) return;
        state.done = true;
        if (current === state) current = null;
        opts.onComplete?.();
      },
    });
  };
  /* The delay on GSAP's clock, as the tween's own delay was: lag-smoothed
     the same way, so a build mid-delay holds it rather than eating it. */
  const timer = opts.delay ? gsap.delayedCall(opts.delay, run) : null;
  if (!timer) run();
  return {
    kill() {
      timer?.kill();
      if (state.done) return;
      state.done = true;
      if (current === state) {
        current = null;
        halt();
      }
    },
  };
}

if (lenis) {
  /* Any wheel notch Lenis will act on is the reader taking over. Ctrl+wheel
     is the browser's zoom and a sideways notch is not this page's axis;
     Lenis ignores both, so a glide carries on through them. */
  lenis.on("virtual-scroll", ({ deltaY, event }) => {
    if (event.ctrlKey || deltaY === 0) return;
    interruptGlide();
  });

  /* THE OTHER HANDS. Keys and the scrollbar scroll the page natively, and
     Lenis only follows native scroll while it is idle — mid-glide it would
     write its own position over theirs for the rest of the glide, a tug of
     war the reader can feel. So the moment one of them starts, whatever
     Lenis is animating stops where it is and the native scroll carries on
     from there; Lenis picks the page up again from its scroll events. */
  const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);
  window.addEventListener(
    "keydown",
    (e) => {
      if (!SCROLL_KEYS.has(e.key) || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      interruptGlide();
      halt();
    },
    { passive: true },
  );
  /* A press on the window's own scrollbar lands on <html>, past the
     content's width. */
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.clientX < document.documentElement.clientWidth) return;
      interruptGlide();
      halt();
    },
    { passive: true },
  );
}

/* Vite HMR: one instance, never two stacked on the same window. */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
  });
}
