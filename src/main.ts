/* ══════════════════════════════════════════════════════════════════════════
   asyncify.org — composition root
   Fonts, plugins, the motion preference, and the scene boot. Nothing else
   belongs in here; each scene owns its own file.
   ══════════════════════════════════════════════════════════════════════════ */

/* Self-hosted, latin subset, font-display: swap. Only the weights listed in
   BRAND.md §3 — every extra weight is ~15KB of woff2 nobody asked for. */
import "@fontsource/geist-sans/latin-400.css";
import "@fontsource/geist-sans/latin-500.css";
import "@fontsource/geist-sans/latin-600.css";
import "@fontsource/geist-mono/latin-400.css";
/* One display voice, for one word: "agentic" lands in the bridge in an italic
   serif -- the new era arriving in a new typeface. Used nowhere else. */
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/geist-mono/latin-500.css";

import "./styles.css";

import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { RoughEase } from "gsap/EasePack";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import { createAgentsScene } from "./agents";
import { createBellScene } from "./bell";
import { EDIT_PIN_VH, createEditScene } from "./edit";
import { createEngineScene } from "./engine";
import { createHangingHeadline } from "./headline";
import { createInstallLine } from "./install";
import { PHONE_MOTION, startPerfReadout } from "./phone";
import { createProofScene } from "./proof";
import { glide, lenis, pageSpeed, restingFor, skipBlockedTime, syncScrollTrigger } from "./smooth";
import { createTurnScene } from "./turn";

/* `?perf` only; returns at once without it (phone.ts). First, so the readout
   is up before the hero's entrance and catches every long task after it. */
startPerfReadout();

/* Individual imports, never `gsap/all` — that pulls every plugin into the
   bundle. Budget is in DESIGN.md §6.

   Draggable and InertiaPlugin are the last two on the list and the only two
   the page pays for a single scene: scene 5's torn-off receipts are real paper
   you can pick up and throw. They cost about 15KB gzipped between them, which
   the budget has room for, and the alternative — hand-rolled pointer physics
   for a throw with bounds and friction — would cost more than that in code
   nobody has debugged. InertiaPlugin is registered rather than imported by
   proof.ts because Draggable reaches for it by name (`inertia: true`). */
gsap.registerPlugin(
  Draggable,
  DrawSVGPlugin,
  InertiaPlugin,
  ScrollToPlugin,
  RoughEase,
  MotionPathPlugin,
  ScrollTrigger,
  SplitText,
);

/* On a laptop the page glides under Lenis (smooth.ts); every trigger reads
   the position it writes, on the same tick. A no-op everywhere else. */
syncScrollTrigger(ScrollTrigger.update);

/* True while the nav's Install glide is scrolling the page. The deferred
   scene builds are multi-second synchronous tasks, and BOTH of their
   triggers could fire mid-glide — the clocked chain's timer, and
   expediteSceneBuilds, which listens for scroll events the glide itself
   emits (user catch: the first Install click teleported instead of
   gliding, the second was smooth — because the first click's own scroll
   event expedited a synchronous build). While this is set, builds wait;
   the glide is 0.8s, the wait costs nothing a reader can see. */
let glideActive = false;

/* The nav's Install link GLIDES to the headline rather than teleporting
   (user call: "it should scroll and take me"). The href stays a real
   anchor — no-JS and reduced-motion readers get the browser's own jump —
   and the glide only runs for readers who get motion at all. autoKill so
   a reader's own wheel input takes the scroll back instantly.

   THE CUE (user call): the glide parks the reader over dark canvas below
   the install line, so when it lands, a cue rises at the viewport's foot —
   the hero's own drain-line idiom one size louder: a mono label, the same
   draining line, and a drawn head that makes it an arrow. It exists ONLY
   on this path (a reader scrolling by hand never sees it) and dismisses
   itself once the reader has MOVED and the engine has genuinely risen
   into the frame. NOT a ScrollTrigger on the section's top edge: after
   the glide that edge is already inside the viewport while the section
   still paints black (its content entry-fades much later and builds
   lazily), so a geometric trigger dismissed the cue the instant it
   appeared (user catch). The condition is two-part instead — the reader
   scrolled past the landing point, and the engine's top has climbed to
   72% of the viewport, where its entry fade is visibly underway. */
if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  let cue: HTMLDivElement | null = null;
  let watch: (() => void) | null = null;

  const dismissCue = (): void => {
    if (!cue) return;
    const el = cue;
    cue = null;
    if (watch) {
      window.removeEventListener("scroll", watch);
      watch = null;
    }
    gsap.to(el, {
      opacity: 0,
      y: 8,
      duration: 0.35,
      ease: "power1.in",
      onComplete: () => el.remove(),
    });
  };

  const showCue = (): void => {
    if (cue) return;
    cue = document.createElement("div");
    cue.className = "install-cue";
    cue.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "install-cue-text";
    label.textContent = "scroll · the story continues below";
    cue.append(label);
    // The mouse, BELOW the words (user rode both layouts and picked the
    // stack): a 1px outline body with a green wheel tick, bobbing gently
    // downward (CSS animation) — the gesture the reader is being asked to
    // make. The hero's own tiny hint keeps its no-mouse stance; this
    // louder guided-landing cue speaks plainer on purpose.
    cue.insertAdjacentHTML(
      "beforeend",
      '<svg class="install-cue-mouse" width="18" height="28" viewBox="0 0 18 28" aria-hidden="true">' +
        '<rect x="1" y="1" width="16" height="26" rx="8" fill="none" stroke="#6e6e6e" stroke-width="1.2" />' +
        '<rect class="install-cue-wheel" x="7.8" y="6" width="2.4" height="6" rx="1.2" /></svg>',
    );
    // (The drain line + arrow head that stood below the mouse were removed
    // at the user's call — the bobbing mouse carries the gesture alone.)
    document.body.appendChild(cue);
    gsap.fromTo(cue, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
    const landingY = window.scrollY;
    const engine = document.querySelector("#scene-engine");
    watch = () => {
      if (!cue || !engine) return;
      /* Downward: the cue guides through the dark until the engine is
         visibly rising. UPWARD is different (user catch: the cue stayed
         forever): a reader scrolling up has taken over and rejected the
         cue's direction — it bows out at the first real step back. */
      const up = window.scrollY < landingY - 40;
      const moved = window.scrollY > landingY + 40;
      const risen = engine.getBoundingClientRect().top < window.innerHeight * 0.72;
      if (up || (moved && risen)) dismissCue();
    };
    window.addEventListener("scroll", watch, { passive: true });
  };

  document.querySelector<HTMLAnchorElement>('.nav-links a[href="#headline"]')?.addEventListener(
    "click",
    (e) => {
      e.preventDefault();
      glideActive = true;
      /* Under Lenis (a laptop) the glide goes through it — a GSAP scrollTo
         writing behind its back is overwritten on the next frame. Same
         landing, same 0.8s and curve; a wheel notch is the reader taking
         over, the onInterrupt below, exactly as autoKill was. */
      if (lenis) {
        glide(document.querySelector<HTMLElement>("#headline") ?? 0, {
          offset: -24,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: () => {
            glideActive = false;
            showCue();
          },
          onInterrupt: () => {
            glideActive = false;
          },
        });
        return;
      }
      gsap.to(window, {
        scrollTo: { y: "#headline", offsetY: 24, autoKill: true },
        duration: 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          glideActive = false;
          showCue();
        },
        /* autoKill's exit: the reader's own wheel took over. */
        onInterrupt: () => {
          glideActive = false;
        },
      });
    },
  );

  /* ARRIVING at the headline from another page (the contact nav's Install
     is a cross-page /#headline link): the browser's native fragment jump
     lands flush to the top and knows nothing of the cue. Give that landing
     the same treatment the home glide gives (user catch): the 24px breath
     above the headline, and the cue. The correction sets an absolute
     position, so it is idempotent whichever of us — browser or code —
     scrolled first; it runs on the next frame and again on load, when the
     fragment scroll may be re-applied. */
  if (location.hash === "#headline") {
    const settleAnchor = (): void => {
      const target = document.querySelector("#headline");
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 24;
      /* Through Lenis when it is on, so its idea of the position is the
         one the page is actually at. */
      if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
      else window.scrollTo({ top });
    };
    requestAnimationFrame(() => {
      settleAnchor();
      showCue();
    });
    window.addEventListener("load", settleAnchor, { once: true });
  }
}

/* GSAP defaults, so nothing in this codebase can accidentally ship a linear
   0.5s tween. The house curve is expo-out. */
gsap.defaults({ ease: "power2.out", duration: 0.4 });

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = motionQuery.matches;

/* Two hero collaborators, wired here rather than to each other: the headline
   owns its word boxes and their physics, the bell owns the story beats, and
   neither imports the other. The bell's entrance borrows the words; the bell's
   ring tells the composition root where the pressure wave started, and the
   headline decides what that means for type. */
const headline = createHangingHeadline({ reducedMotion });

const scene = createBellScene({
  reducedMotion,
  headlineWords: headline.words,
  onEntranceComplete: () => {
    headline.activate();
    /* SCENE 2 BUILDS RIGHT HERE — after the bell lands, before the typing
       begins. This is the one moment a main-thread block is invisible: the
       entrance has finished (nothing mid-flight to freeze), the typing has
       not started (nothing to stall), and the reader sees a beat of
       stillness under a landed bell. In exchange, the first scene below
       the fold exists seconds before any human can scroll to it — the
       permanent fix for "I scrolled and scene 2 was black" (user report,
       three rounds of scheduling tuning). */
    if (lenis) {
      /* On a laptop ALL FIVE build here, in one block with one refresh
         (below: buildScenes): the beat is longer than the engine's alone,
         but under Lenis any build after this moment can only land on a
         page the reader is moving or about to move. If the reader is
         already scrolling, the glide is not interrupted: the scenes build
         at the first rest, or one at a time just before they are needed. */
      entranceDone = true;
      if (pageAtRest()) buildScenes(true);
    } else {
      const firstScene = sceneBuilders.shift();
      if (firstScene) firstScene();
    }
    // The line types itself only once the bell has landed: two things
    // arriving at once is neither of them arriving.
    install.start();
    /* Everywhere else the REMAINING scenes (3-6) wait out the hero's whole
       opening: typing ~0.75s, the Install-now doodle to ~2.4s, the SDKs
       flick to ~3.1s, the unprompted demo ring closing at ~4.5s. They are
       only reachable through scene 2's 4-screen pin, so the clocked chain —
       plus the scroll flush below — always beats the viewport there. */
    if (!lenis) window.setTimeout(buildNextSceneWhenIdle, 4600);
  },
  onRing: (x, y) => headline.resonate(x, y),
});

/* The third hero collaborator, and the only one that talks back to the bell:
   the clipboard is the first channel asyncify delivers to, so a copy is a
   delivery and rings it. Built after the scene because it holds the ring;
   the scene's entrance callback holds `start()` and does not fire until
   t = 1.30s, long after this line has run. */
const heroInstallRoot = document.querySelector<HTMLElement>("#hero .install");
if (!heroInstallRoot) throw new Error("[main] hero install block missing");
const heroField = document.querySelector<HTMLElement>("#hero");
const install = createInstallLine({
  root: heroInstallRoot,
  reducedMotion,
  ring: () => scene.ring(),
  doodleField: heroField ?? undefined,
});

/* The finale's reprise of the line (scene 5). No bell within reach, so the
   ring is a no-op; the "Install now" doodle reprises too (user call). It types
   when the finale block first comes on stage (the same moment proof.ts plays
   its staggered rise), watched with an IntersectionObserver rather than a
   ScrollTrigger because nothing here needs scroll-linked TIME — only "it is
   on stage now", once. */
const finaleInstallRoot = document.querySelector<HTMLElement>(".prf-finale .install");
const finaleField = document.querySelector<HTMLElement>(".prf-finale");
const installFinale = finaleInstallRoot
  ? createInstallLine({
      root: finaleInstallRoot,
      reducedMotion,
      ring: () => {},
      doodleField: finaleField ?? undefined,
    })
  : null;
let finaleIo: IntersectionObserver | null = null;
if (installFinale && finaleInstallRoot) {
  if (reducedMotion) {
    installFinale.start();
  } else {
    finaleIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          installFinale.start();
          finaleIo?.disconnect();
          finaleIo = null;
        }
      },
      { threshold: 0.6 },
    );
    finaleIo.observe(finaleInstallRoot);
  }
}



/* Scene 2 is independent of the hero — it neither reads from it nor writes to
   it. It also owns its own media gating (gsap.matchMedia), because the choice
   between a pinned scrub and a still figure depends on viewport width as well
   as on the motion preference, and width can change after boot. */
let engine: ReturnType<typeof createEngineScene> | null = null;

/* Scene 3 owns the bridge line above it as well as its own pin — the two are
   one narrative move, and the bridge exists only to hand over to the scene.
   Built after scene 2 so its ScrollTriggers are registered in document order;
   scene 2's fonts-ready ScrollTrigger.refresh() is global and re-measures
   these too, which is why this file does not ask for a second one. */
let turn: ReturnType<typeof createTurnScene> | null = null;

/* Scene 4 owns the second bridge as well as its own pin, exactly as scene 3
   owns the first — the two are one narrative move and the bridge exists only
   to hand over. Built after scene 3 so its ScrollTriggers are registered in
   document order; the fonts-ready ScrollTrigger.refresh() scene 2 asks for is
   global and re-measures these too. */
let agents: ReturnType<typeof createAgentsScene> | null = null;

/* Scene 5 owns one pin and no bridge — scene 4 hands over to it directly.
   Built after scene 4 so its ScrollTriggers are registered in document order;
   scene 2's fonts-ready ScrollTrigger.refresh() is global and re-measures this
   one too. */
let edit: ReturnType<typeof createEditScene> | null = null;

/* Scene 6 is the only unpinned scene on the page, and the only one that owns
   pointer physics as well as a scrub. Built last so its ScrollTriggers are
   registered in document order behind the four pins above it; scene 2's
   fonts-ready ScrollTrigger.refresh() is global and re-measures this one too,
   which matters more here than anywhere else — the table's own height is what
   the scrub's window is derived from. */
let proof: ReturnType<typeof createProofScene> | null = null;

/* ── deferred scene build ──────────────────────────────────────────────────
   WHY THE PAGE USED TO TAKE SECONDS TO SHOW (profiled, dev and prod alike):
   building the five lower scenes synchronously at module evaluation cost
   ~4-9s of main-thread layout work — every ScrollTrigger created after the
   document leaves "loading" refreshes on creation, each refresh of a pinned
   scrub reverts and re-renders its timeline, and every aligned motionPath
   tween init forces a full layout of a five-SVG page (getGlobalMatrix).
   None of that is above the fold: the hero (bell, headline, install line)
   is independent of all four. So the module finishes with the hero only —
   first paint arrives with the stylesheet — and the heavy scenes build one
   per animation frame right after, in document order, well inside the
   seconds the reader spends with the bell. The build chain starts on the
   first frame AFTER first paint; a reader cannot physically scroll past the
   hero before scene 2 exists. */
/* ── the scroll reservation ────────────────────────────────────────────────
   Each pinned scene's ScrollTrigger adds a pin spacer (its PIN_HEIGHTS x
   100vh) only when the scene BUILDS — so with deferred builds the page
   loaded ~9 screens short and grew as scenes arrived, and the scrollbar
   thumb visibly shrank a beat after load (user report). A placeholder at
   the end of <main> reserves that height from the first frame and pays it
   back share by share as each scene's real spacer lands: the thumb is the
   same size at 0ms as at rest. Motion only — that is the same media gate
   the pins themselves live behind — and on a phone only for the scenes that
   pin there (PHONE_PINS below). */
/* engine, turn, agents, EDIT, proof — each scene's PIN_HEIGHTS x 100, in
   document order. The edit's share is IMPORTED rather than written out: that
   scene is being built a slice at a time, so the scroll it reserves moves with
   SLICE_END, and a literal here would drift out of date silently — the exact
   failure this array exists to prevent (a thumb that shrinks a beat after
   load). It is the only entry that can move; the other four are settled. */
const PIN_SHARES_VH = [400, 230, 300, EDIT_PIN_VH, 150];
const reservePins = window.matchMedia(
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
).matches;
/* Which scenes PIN on a phone, same order. A phone reserves only those
   shares: the rest still build as stills there, which add no spacer, and a
   reserved share nobody pays back is a page that ends in empty canvas.
   Each scene's phone pass flips its own entry, nothing else. */
const PHONE_PINS = [true, true, true, true, true];
const reservePhonePins = !reservePins && window.matchMedia(PHONE_MOTION).matches;
/* The share each builder pays back: exactly what was reserved for it, so a
   phone never pays back a share it did not reserve. At 768px and up this IS
   PIN_SHARES_VH, the same array, untouched. */
const reservedShares = reservePhonePins
  ? PIN_SHARES_VH.map((vh, i) => (PHONE_PINS[i] ? vh : 0))
  : PIN_SHARES_VH;
let pinReserve: HTMLElement | null = null;
let reservedVh = reservedShares.reduce((a, b) => a + b, 0);
if (reservePins || reservePhonePins) {
  pinReserve = document.createElement("div");
  pinReserve.setAttribute("aria-hidden", "true");
  pinReserve.style.height = `${reservedVh}vh`;
  document.querySelector("main")?.appendChild(pinReserve);
}
function payBackReserve(shareVh: number): void {
  if (!pinReserve) return;
  reservedVh = Math.max(0, reservedVh - shareVh);
  if (reservedVh === 0) {
    pinReserve.remove();
    pinReserve = null;
  } else {
    pinReserve.style.height = `${reservedVh}vh`;
  }
}

const sceneBuilders: Array<() => void> = [
  () => {
    engine = createEngineScene();
    payBackReserve(reservedShares[0]!);
  },
  () => {
    turn = createTurnScene();
    payBackReserve(reservedShares[1]!);
  },
  () => {
    agents = createAgentsScene();
    payBackReserve(reservedShares[2]!);
  },
  () => {
    edit = createEditScene();
    payBackReserve(reservedShares[3]!);
  },
  () => {
    proof = createProofScene();
    payBackReserve(reservedShares[4]!);
  },
];

/* Build the next scene when the browser is IDLE, not merely on the next
   frame: a scene build is a long task (0.5-2.5s of ScrollTrigger and
   motionPath layout work), and chained through rAF the four of them froze
   the main thread straight through the entrance — the bell traced in
   stutters and the page read as still loading (user report, twice). The
   chain now starts from onEntranceComplete, so the entrance owns the main
   thread outright, and each build waits for an idle gap (capped so the
   page is never more than ~1.5s from having its next scene). */
function buildNextSceneWhenIdle(): void {
  const next = sceneBuilders.shift();
  if (!next) return;
  /* NOT requestIdleCallback (tried): an animating page has idle time inside
     every 60fps frame, so rIC fired mid-entrance and the multi-second build
     froze the choreography — the exact lag it was meant to prevent (user
     report). The chain is now clocked instead: each build waits 400ms after
     the previous one finished, which is ~24 painted frames for the bell's
     sway, the typing and the ring to breathe between blocks. */
  window.setTimeout(() => {
    /* Mid-glide the build yields: back into the queue, try again after. */
    if (glideActive) {
      sceneBuilders.unshift(next);
      buildNextSceneWhenIdle();
      return;
    }
    next();
    buildNextSceneWhenIdle();
  }, 400);
}

/* The one hole in "after the entrance": a reader who scrolls during the
   quiet window meets unbuilt scenes. The first draft flushed ALL FOUR in one
   synchronous block — a multi-second freeze landing exactly as scene 2
   entered the viewport, seen as a long black screen (user report). Now the
   flush is scroll-aware: the NEXT scene builds synchronously (that is the
   one the wheel is heading into), and the rest drain with an 80ms breath
   between blocks so the scroll keeps painting between them. The clocked
   chain's own timers stay armed — the queue is shared and shift() makes
   every builder run exactly once, so a timer firing into a drained queue is
   a no-op. */
function expediteSceneBuilds(): void {
  /* The glide's own scroll events land here too (user catch) — a
     programmatic scroll is not a reader heading into unbuilt scenes.
     Keep the listeners armed and stand down until the glide ends. */
  if (glideActive) return;
  window.removeEventListener("wheel", expediteSceneBuilds);
  window.removeEventListener("touchmove", expediteSceneBuilds);
  window.removeEventListener("scroll", expediteSceneBuilds);
  const first = sceneBuilders.shift();
  if (first) first();
  const drain = (): void => {
    const b = sceneBuilders.shift();
    if (!b) return;
    b();
    window.setTimeout(drain, 80);
  };
  window.setTimeout(drain, 80);
}
if (!lenis) {
  window.addEventListener("wheel", expediteSceneBuilds, { passive: true, once: true });
  window.addEventListener("touchmove", expediteSceneBuilds, { passive: true, once: true });
  window.addEventListener("scroll", expediteSceneBuilds, { passive: true, once: true });
}

/* ── laptop: builds land while the page is at rest ─────────────────────────
   Under Lenis the page scrolls on the main thread, so the flush above —
   a synchronous build on the first wheel, the rest 80ms apart — froze the
   reader's first glides once per scene: the stutter on the first scroll
   after a fresh load (user report). The compositor used to carry a native
   scroll through those blocks; nothing carries a Lenis glide. So on a
   laptop a build waits for the page to be STILL, where a block is
   invisible, and only one fact overrides that: a scene must exist before
   any of it can come into view (the "scene 2 was black" rule above).

   The ordinary reader never meets a build at all: every scene builds in
   ONE block at the end of the hero's entrance (onEntranceComplete), the
   page still and the typing not yet begun. One block, because most of a
   build's cost is not the scene but the full ScrollTrigger.refresh() that
   creating a pin queues (gsap: `pin && _queueRefreshAll()`; 60-220ms
   measured, growing with every scene on the page, against 10-75ms for a
   scene's own setup). Five builds back to back need that refresh once.

   A reader already scrolling when the entrance ends gets the rules below
   instead, in order of preference:
   - REST: the page has not moved for REST_MS. Every scene still unbuilt
     builds then, in one block.
   - GESTURE START: a wheel notch arrives on a still page and the next
     scene lies within START_LEAD of the frame. It builds before the glide
     begins: the notch answers a beat later, the glide itself never stalls.
   - NECESSITY: the page is heading (Lenis's target, plus what its speed
     covers in GUARD_S) to within GUARD_VH of an unbuilt scene. That one
     scene builds now, moving or not. Lenis's glide cannot advance during
     the block, so the build always beats the scene into view;
     skipBlockedTime() makes the block a pause rather than a lurch. One
     viewport earlier than that, a LULL in the hand (no notch for LULL_MS)
     is taken instead: the glide is coasting by then, so the pause is
     smaller.

   The block is ~0.55-0.75s on the laptop this was tuned on (measured),
   about nine times the engine's own setup (70-77ms there). So the
   engine's setup is the yardstick: a machine where it takes over
   SLOW_ENGINE_MS (~1.5x that laptop; the block would pass a second)
   builds ONE scene per block instead — the entrance keeps the engine-only
   beat it always had, and the rest build at rests, each short enough to
   leave the reader's next notch answered. */
const REST_MS = 150;
const START_LEAD_VH = 1.5;
const GUARD_VH = 0.5;
const GUARD_S = 0.35;
const LULL_MS = 250;
const SLOW_ENGINE_MS = 110;
/* The first element of each scene, in builder order: a bridge belongs to
   the scene after it (turn, agents and edit own theirs). */
const SCENE_EDGES = ["#scene-engine", "#bridge", "#bridge-agents", "#bridge-edit", "#scene-proof"];
let entranceDone = false;
let oneAtATime = false;
let lastInputAt = Number.NEGATIVE_INFINITY;
let edgeTop: number | null = null;

function pageAtRest(): boolean {
  return restingFor() >= REST_MS && performance.now() - lastInputAt >= REST_MS;
}

/** Document y of the first unbuilt scene's top; cached between builds. */
function nextEdge(): number {
  if (edgeTop === null) {
    const id = SCENE_EDGES[SCENE_EDGES.length - sceneBuilders.length];
    const el = id ? document.querySelector(id) : null;
    edgeTop = el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY;
  }
  return edgeTop;
}

/** Build the next scene — or, with `all`, every scene still unbuilt — in
 *  one synchronous block, in document order (each pays its reserve back as
 *  it lands, so the page height holds — to the sub-pixel rounding of a vh
 *  share, exactly as one-at-a-time builds), then measure once. */
function buildScenes(all: boolean): void {
  const engineIn = sceneBuilders.length === SCENE_EDGES.length;
  let built = 0;
  while (sceneBuilders.length) {
    const t0 = performance.now();
    sceneBuilders.shift()!();
    built++;
    if (engineIn && built === 1 && performance.now() - t0 > SLOW_ENGINE_MS) oneAtATime = true;
    if (!all || oneAtATime) break;
  }
  if (!built) return;
  /* ONE refresh for the whole block; the ones the pins queued stand down
     (each refresh renews gsap's refresh id). When the engine is in the
     block and the fonts are in, the engine's own fonts-ready refresh
     (engine.ts) runs as this task ends and measures every scene built
     here — a second one would double the block's biggest cost. */
  if (!(engineIn && document.fonts?.status === "loaded")) ScrollTrigger.refresh();
  skipBlockedTime();
  edgeTop = null;
}

let stopBuildWatch: (() => void) | null = null;
const smooth = lenis;
if (smooth) {
  const watchBuilds = (): void => {
    if (!sceneBuilders.length) {
      gsap.ticker.remove(watchBuilds);
      return;
    }
    if (glideActive) return;
    if (pageAtRest()) {
      /* Not before the entrance has ended: its block is the one above. */
      if (entranceDone) buildScenes(!oneAtATime);
      return;
    }
    /* Moving (any hand: wheel, keys, scrollbar, or a glide). A still page
       reveals nothing, so necessity is only ever judged here. */
    const vh = window.innerHeight;
    const heading = Math.max(window.scrollY, smooth.targetScroll);
    const lead = Math.max(vh * GUARD_VH, pageSpeed() * GUARD_S);
    const gap = nextEdge() - (heading + vh);
    if (gap <= lead || (gap <= lead + vh && performance.now() - lastInputAt >= LULL_MS)) {
      buildScenes(false);
    }
  };
  gsap.ticker.add(watchBuilds);

  const offNotch = smooth.on("virtual-scroll", ({ deltaY, event }) => {
    if (event.ctrlKey || deltaY === 0) return;
    const fromRest = pageAtRest();
    lastInputAt = performance.now();
    if (!fromRest || glideActive || !sceneBuilders.length) return;
    const reach = window.scrollY + window.innerHeight + Math.max(0, deltaY);
    if (reach + window.innerHeight * START_LEAD_VH >= nextEdge()) buildScenes(false);
  });
  const remeasure = (): void => {
    edgeTop = null;
  };
  ScrollTrigger.addEventListener("refresh", remeasure);
  stopBuildWatch = () => {
    gsap.ticker.remove(watchBuilds);
    offNotch();
    ScrollTrigger.removeEventListener("refresh", remeasure);
  };
}

/* Reduced motion never reaches onEntranceComplete — bell.ts returns after its
   cross-fade — so the install line takes its instant text here and the scene
   chain starts directly. AFTER the builder definitions above, deliberately:
   this branch runs synchronously at module evaluation, and calling into the
   chain from up beside the bell wiring hit the builders' const TDZ — a
   ReferenceError that killed the whole module, a dead page for every
   reduced-motion visitor (found by the still-crops review agent). */
if (reducedMotion) {
  install.start();
  buildNextSceneWhenIdle();
}

/* The entrance runs once. Waiting for the first font frame avoids the
   headline re-flowing underneath a mid-flight SplitText. */
function boot(): void {
  scene.playEntrance();
}

if (document.fonts?.status === "loaded") {
  boot();
} else if (document.fonts?.ready) {
  // Cap the wait: a slow font must never hold the hero hostage.
  let booted = false;
  const once = () => {
    if (booted) return;
    booted = true;
    boot();
  };
  void document.fonts.ready.then(once);
  window.setTimeout(once, 300);
} else {
  boot();
}

/* Vite HMR: tear the scene down so ticker callbacks and listeners do not
   accumulate across edits. */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopBuildWatch?.();
    scene.destroy();
    headline.destroy();
    install.destroy();
    installFinale?.destroy();
    finaleIo?.disconnect();
    engine?.destroy();
    turn?.destroy();
    agents?.destroy();
    edit?.destroy();
    proof?.destroy();
  });
}
