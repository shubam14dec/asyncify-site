/* ══════════════════════════════════════════════════════════════════════════
   THE PHONE CUT  —  what every scene's phone build shares
   ──────────────────────────────────────────────────────────────────────────
   One timeline per scene, shared by every device; a phone differs only in
   pin layout, camera and touch (tasks/todo.md). This file holds the pieces
   that are the same for every scene so each scene's phone build is a few
   lines, not a second copy of the scene:

     · the media query a phone build lives behind,
     · which presentation the reader asked for (a trial knob),
     · a ledger that undoes every DOM write a phone build makes, so crossing
       768px hands the desktop build a pristine scene,
     · the camera's shape, so a scene can carry a second table,
     · the ?perf readout the owner reads frame times from on the phone itself.

   No ScrollTrigger import, on purpose: nothing here may change how a pin
   behaves on any device. That stays in each scene's own build. No camera
   constants either: a frame centre or a table belongs to the drawing it
   films, so it lives in that scene's file beside the desktop one.
   ══════════════════════════════════════════════════════════════════════════ */

/** The phone-with-motion context. Same 767.98 edge the stills already used,
 *  so the phone build replaces the still exactly where the still was. The
 *  desktop queries stay written out in each scene: they are the laptop's,
 *  and the laptop is not touched. */
export const PHONE_MOTION = "(max-width: 767.98px) and (prefers-reduced-motion: no-preference)";

/** mini: the laptop's scene, unchanged, small. close: the same scene framed
 *  by a phone camera table. */
export type PhoneView = "mini" | "close";

/** One camera keyframe: "put scene point (fx,fy) on the frame's camera
 *  centre at zoom z", tweened from `at` for `dur` timeline units. */
export interface CamKey {
  at: number;
  dur: number;
  z: number;
  fx: number;
  fy: number;
}

/** Everything a scene's camera needs to know about the frame it is filming
 *  for: where it rests, its keys, and the frame point it centres on. */
export interface CamView {
  start: { z: number; fx: number; fy: number };
  keys: readonly CamKey[];
  cx: number;
  cy: number;
}

let view: PhoneView | null = null;

/** The owner compared the two on his own phone and chose CLOSE (2026-11-29):
 *  a phone films every scene with its phone camera. `?view=mini` survives
 *  only as a comparison knob for the one scene that was built both ways, and
 *  goes when that scene's mini path is removed. Read once — a presentation
 *  that changed under a pinned scrub would be two scenes stitched together. */
export function phoneView(): PhoneView {
  if (view === null) {
    view = new URLSearchParams(location.search).get("view") === "mini" ? "mini" : "close";
  }
  return view;
}

/** Records every attribute and inline custom property a phone build writes,
 *  and puts each one back in reverse order. A phone build returns `restore`
 *  from its gsap.matchMedia callback; gsap calls it after reverting the
 *  context's own tweens, so the last word on the DOM is the original one. */
export interface DomLedger {
  attr(el: Element, name: string, value: string): void;
  prop(el: HTMLElement | SVGElement, name: string, value: string): void;
  /** Appends a node only a phone build has (a tap target the drawing is too
   *  small to be on its own) and takes it out again on restore. */
  node(parent: ParentNode, child: ChildNode): void;
  restore(): void;
}

export function domLedger(): DomLedger {
  const undo: (() => void)[] = [];
  return {
    node(parent, child) {
      parent.append(child);
      undo.push(() => child.remove());
    },
    attr(el, name, value) {
      const prev = el.getAttribute(name);
      el.setAttribute(name, value);
      undo.push(() => (prev === null ? el.removeAttribute(name) : el.setAttribute(name, prev)));
    },
    prop(el, name, value) {
      const prev = el.style.getPropertyValue(name);
      el.style.setProperty(name, value);
      undo.push(() => (prev ? el.style.setProperty(name, prev) : el.style.removeProperty(name)));
    },
    restore() {
      while (undo.length) undo.pop()!();
    },
  };
}

/* ── the ?perf readout ─────────────────────────────────────────────────────
   Phone CPU is the main risk to the whole approach, and DevTools on a laptop
   does not measure it. With `?perf` in the URL a small chip in the top-left
   corner reports, twice a second: frames painted in the last second, the
   worst frame in that second, and the long tasks seen so far (count and the
   longest). Without the flag this function returns before it allocates
   anything — no rAF loop, no observer, no element. Styles are inline so the
   stylesheet (and its budget) never pays for a diagnostic. */
export function startPerfReadout(): void {
  if (!new URLSearchParams(location.search).has("perf")) return;

  const chip = document.createElement("div");
  chip.setAttribute("aria-hidden", "true");
  chip.style.cssText = [
    "position:fixed",
    "top:calc(env(safe-area-inset-top, 0px) + 8px)",
    "left:calc(env(safe-area-inset-left, 0px) + 8px)",
    "z-index:2147483647",
    "pointer-events:none",
    "padding:4px 7px",
    "border-radius:6px",
    "background:rgba(0,0,0,0.72)",
    "color:#ededed",
    "font:11px/1.35 'Geist Mono', ui-monospace, monospace",
    "font-variant-numeric:tabular-nums",
    "white-space:pre",
  ].join(";");
  document.body.appendChild(chip);

  /* Frame timestamps of the last second. A frame's time is the gap since the
     one before it, so the worst gap in the window is the worst frame. */
  const stamps: number[] = [];
  let longCount = 0;
  let longMax = 0;
  let longSupported = false;

  try {
    if (PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          longCount += 1;
          longMax = Math.max(longMax, e.duration);
        }
      }).observe({ type: "longtask", buffered: true });
      longSupported = true;
    }
  } catch {
    /* No long-task timing on this browser: the line says so. */
  }

  const frame = (now: number): void => {
    stamps.push(now);
    while (stamps.length && stamps[0]! < now - 1000) stamps.shift();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  window.setInterval(() => {
    let worst = 0;
    for (let i = 1; i < stamps.length; i++) worst = Math.max(worst, stamps[i]! - stamps[i - 1]!);
    const long = longSupported ? `${longCount} · longest ${Math.round(longMax)}ms` : "n/a";
    chip.textContent = `fps ${stamps.length}\nworst frame ${Math.round(worst)}ms\nlong tasks ${long}`;
  }, 500);
}
