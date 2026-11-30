/* ══════════════════════════════════════════════════════════════════════════
   SCENE 3 — THE TURN
   ──────────────────────────────────────────────────────────────────────────
   One composition, pinned, scrubbed over one and four-fifths of a viewport
   height, in three beats and three camera positions:

     1  THE DELIVERY   the whole engine as one chip, one wire, and a phone with
                       mail on it. A green packet leaves the chip, rides the
                       wire at exactly the latitude of the inbox row it is
                       about to become, and the message ARRIVES: the list of
                       somebody else's mail slides down a row and ours takes
                       the top slot, with the receipt stamped beside it.
                       The camera pushes from the wide shot to the inbox as the
                       packet crosses, so the row is legible when it lands.
     2  THE REPLY      the camera pushes further, the screen crossfades from
                       the inbox to the opened thread, and a human types into
                       the reply bar one character at a time. This is the first
                       human act on the page, so it owns the frame and gets the
                       slowest beat in the scene: twenty-two characters over a
                       quarter of a screen of scroll, with nothing else moving.
     3  THE REVERSAL   the reply collapses into a single dot, steps out of the
                       phone, and STOPS — a turn is a decision and a decision
                       has a pause in it. The camera pulls back to the wide
                       shot during that pause, so the reader watches the dot
                       cross the whole distance home. The chip acknowledges in
                       NEUTRAL ink: this message is the user's, not ours, and
                       green on this site means one of OURS arrived (BRAND §2).
                       The scene ends held on that frame rather than fading:
                       the cliffhanger scene 4 picks up is a conversation that
                       is still open.

   It obeys engine.ts's four rules — one scrubbed timeline with no .set() or
   .call() in it, every tween a fromTo with immediateRender:false, CSS painting
   the finished frame and restState() inverting it, and transform/opacity/
   stroke/drawSVG only. Two of them take a new form here and are worth naming:

     · the typed reply never mutates textContent, because a string that was
       appended to cannot be un-appended by a reverse pass. Every character is
       its own element, authored once, revealed by opacity. The screen change
       from inbox to thread is the same discipline one level up — both states
       are in the markup and the timeline only ever swaps their opacity.
     · the camera is three tweened numbers written out as ONE transform
       attribute, and every keyframe is an explicit fromTo off the previous
       one, so a reverse scrub lands the frame back on the wide shot exactly.

   The camera makes the non-scaling-stroke dasharray law (DESIGN §3) sharper
   rather than softer: at 1.62× a partial drawSVG range would be off by 62%
   instead of by a rounding error. Nothing in this scene uses one — every draw
   is "0% 0%" → "0% 100%", which is the one range that means the same number in
   screen space and user space. Butt caps everywhere, same reason as always.

   Constants first, with the arithmetic, same as engine.ts.
   ══════════════════════════════════════════════════════════════════════════ */

import { gsap } from "gsap";

import { type CamKey, type CamView, PHONE_MOTION, domLedger } from "./phone";
import { SCENE_ANTICIPATE_PIN, SCENE_SCRUB } from "./smooth";

/* ══════════════════════════════════════════════════════════════════════════
   TUNING CONSTANTS  —  change these, not the code below
   ══════════════════════════════════════════════════════════════════════════ */

/* ── The scrub window ──────────────────────────────────────────────────────
   The number that matters is SCROLL PER TIMELINE UNIT, and it is unchanged at
   0.025 viewport heights — the same density this scene has always had, and
   just above the 0.020 scene 2 settled on. Below ~0.02 the typing beat becomes
   a flicker.

   PIN_HEIGHTS went 1.5 → 1.8 when the card became a phone, and the twelve
   extra units are itemised rather than rounded up to a feeling:

       +4   the phone is a 494u object with a screen and an app bar in it,
            where the card was a 100u rectangle; assembling it honestly costs
            four more units than tracing one box did
       +3   the push-in from the wide shot to the inbox (B1)
       +3   the push-in from the inbox to the opened thread (B2)
       +2   net cost of the screen crossfade and the camera pull-back, both of
            which overlap beats that already existed

   Nothing was slowed down to get there: every beat that existed before this
   rework costs the reader exactly the scroll it always did. That is the same
   discipline scene 2 keeps with C_ADD, and it is what makes a scene safe to
   lengthen — and safe to shorten again if the phone ever goes. */
const PIN_HEIGHTS = 2.3; // user call (2026-08-31): the page-wide slow-down pass — 1.8 read too fast; rode 2.5, settled 2.3 (~31u/screen, 0.0319vh/unit). No beat re-timed, the scene just gets more road (scene 2 took the same treatment, 2.5 -> 4).
const TL_END = 72;

/** Scrub catch-up, in seconds. Matched to scene 2 on purpose — the two
 *  sections are read in one continuous scroll and a change of scrub feel
 *  between them reads as the page stuttering, not as a new scene. One value
 *  for all five (smooth.ts): 0.55, or a closer follow while the page glides
 *  under Lenis. */
const SCRUB = SCENE_SCRUB;

/* Beat boundaries, in timeline units. The split is 22 / 24 / 26 and it is not
   even by accident: beat 1 is RECAP plus one new object, and a machine the
   reader has already toured only has to be recognised; beat 2 is the human,
   and per word it is the slowest thing on the page; beat 3 carries the turn,
   the longest journey in the scene and the ending frame, and the ending frame
   is eight units of nothing on purpose. */
const BEAT_1 = 0;
const BEAT_2 = 22;
const BEAT_3 = 46;

/* ── The composition ───────────────────────────────────────────────────────
   1200 × 600. Everything is hung off ONE horizontal: WIRE_Y is the spine, and
   the chip, the wire and — this is the part that does the work — the inbox row
   the message becomes are all centred on it. The packet therefore flies into
   its own row rather than at the phone in general, and the reply is the only
   thing in the scene that happens below the line. Out is level; back is a step
   down and then level again. */
const WIRE_Y = 192;

/** The engine chip — the entire machine from scene 2 at 1/7 scale. Its label
 *  sits ABOVE the box, the same place scene 2 puts "queue", which is what
 *  leaves the interior free for the machinery. */
const CHIP_X = 90;
const CHIP_W = 170;
const CHIP_CX = CHIP_X + CHIP_W / 2;

/* ── The machine inside the chip ───────────────────────────────────────────
   An unlabelled echo of the schematic the reader has just toured: inlet, api,
   the slotted queue, the meter, the fan-out, left to right in the order scene
   2 reads. There is no text in it and there will not be — recognition is the
   caption, and a 1/7-scale diagram that has to be labelled is a diagram that
   failed. Every dimension below is mirrored in index.html, and the slot
   dividers are generated from these numbers so the box cannot stop dividing
   evenly into its own cells.

   The queue is CENTRED ON THE CHIP, and that is the one piece of arithmetic
   here that carries a beat rather than a measurement: CHIP_CX is where the
   inbound reply comes to rest, so with five cells across 70u the message ends
   the scene sitting in the MIDDLE CELL of the engine's queue. Which is what a
   reply actually becomes in the platform — a job, queued. It is also where
   the outbound packet departs from, so both journeys begin and end in the same
   five cells; the queue is the only object in the schematic that can honestly
   be both. Four cells would put a divider on CHIP_CX and the message would
   spend the last eight units of the scene sitting on a wall. */
const MINI_Q_X = 140;
const MINI_Q_W = 70;
const MINI_Q_CELLS = 5;
const MINI_Q_Y = 183;
const MINI_Q_H = 18;
const MINI_CELL = MINI_Q_W / MINI_Q_CELLS;

/** The wire, end to end. Chip's right edge to the phone's left edge — it
 *  touches both, so nothing in this scene flies over a gap. */
const WIRE_X0 = CHIP_X + CHIP_W;
const WIRE_X1 = 820;

/* ── The phone ─────────────────────────────────────────────────────────────
   494u tall against the chip's 68, and that ratio is the composition's whole
   argument: infrastructure is small and quiet, the thing a person is holding
   is not. Its screen is a 236 × 470 window, which at 12u mono is 28 characters
   across — measured, not guessed, and the reason the subject line is the
   length it is. */
const PHONE_X = 820;
const SCREEN_X = 832;
const SCREEN_W = 236;

/** Inbox rows. The pitch is what the arrival animates: the four rows of
 *  somebody else's mail rest ONE PITCH HIGHER than they are authored, and
 *  drop into place as ours takes the top slot. A list receiving a new item at
 *  its head is a list that moves down, and the drop is the only part of this
 *  beat a reader could not have inferred from a static picture. */
const ROW_PITCH = 66;
/** Where a row's contents sit, left to right: avatar centre, text, time mark.
 *  Row k's centre is WIRE_Y + k · ROW_PITCH, so row 0 is on the spine. */
const ROW_AVATAR_X = 852;
const ROW_TEXT_X = 870;
const ROW_TIME_X = 1048;
/** The four placeholder rows, as sender-bar / subject-bar widths. Authored,
 *  never rolled: a width that changes when you scroll past it twice is a
 *  width that will eventually change in a screenshot (same rule as scene 2's
 *  mock latencies). Widest is 132u, which clears the time mark at 1048. */
const ROW_BARS: readonly (readonly [number, number])[] = [
  [58, 132],
  [44, 108],
  [70, 120],
  [52, 96],
];

/* ── The typed reply ───────────────────────────────────────────────────────
   Pre-split into one <text> per character, positioned by us rather than by the
   text layout engine. Two reasons, and the first is the load-bearing one:

     · a per-character reveal has to be REVERSIBLE, and the only way to reverse
       "type a string" is to never have typed it — every glyph exists from the
       first frame and the timeline only ever changes its opacity;
     · placing each glyph at an explicit x means the block cursor's position is
       arithmetic (REPLY_TEXT_X + n · CHAR_W) instead of a measurement, so it
       is exact at every scrub position and does not depend on the web font
       having loaded when the scene booted.

   CHAR_W is the mono advance at this size: 11u × (0.6em + the 0.01em tracking
   the rest of the screen runs at). Geist Mono is a 0.6em monospace. 11u, not
   the subject line's 12: at 12 the typed line ended 4u short of the send
   glyph's nose, which at the 1.62× close-up read as the text touching the
   button (user call) — one size down buys the bar 18u of air. */
const REPLY_TEXT = "it hasn't arrived yet?";
const CHAR_W = 11 * 0.61;

/** The reply bar, and where its text starts. 16u of inset, which is the same
 *  inset the row avatars sit at — the screen has one left margin, not two. */
const REPLY_X = 846;
const REPLY_W = 208;
const REPLY_Y = 440;
const REPLY_H = 44;
const REPLY_PAD = 16;
const REPLY_TEXT_X = REPLY_X + REPLY_PAD;
/** The typed reply's baseline, and the y every beat-3 traveller starts at. */
const REPLY_BASE_Y = 467;

/** The block cursor. Narrower than the cell by a hair of air so it never
 *  touches the glyph behind it, and no blink — an infinite loop inside a
 *  scrubbed timeline is a state that survives a reverse pass (DESIGN §3, and
 *  §7 on infinite micro-animations). It is present or it is not. */
const CURSOR_W = 6.7;

/** The send glyph's centre and half-width. It has to clear the last character
 *  the reader types — asserted at boot rather than hoped for in a comment. */
const SEND_CX = 1042;
const SEND_HALF = 8;
/** Minimum air between the cursor's trailing edge and the glyph's nose. 10u,
 *  not the 2 it once was: 2 let the crowding that prompted the 11u type size
 *  pass silently, and a floor that permits the defect is not a floor. */
const SEND_GAP_MIN = 10;

/* ── The route out, and the route back ─────────────────────────────────────
   A ROUTE and a LINE are two different objects, exactly as in scene 2. The
   reader sees one wire; the packets fly on guides that lie on top of it and
   run 85u further at the chip end, into the middle of the box, because a guide
   that stopped at the wall would make the last leg of the journey a jump.

   The return has an elbow in it, because the reply bar is 275u below the
   spine. The dot leaves the phone's left wall heading left, climbs, and merges
   onto the wire heading left — both tangents horizontal, so it never appears
   to turn a corner, it appears to step up onto the line. RETURN_JOIN_X is
   where it does so: 200u clear of the phone, which is the air the climb needs
   to not read as a vertical jump. */
const STEP_OUT_X = 800;
const RETURN_JOIN_X = 620;

/* ── The camera ───────────────────────────────────────────────────────────
   Same construction as scene 2's: each keyframe is "put scene point (fx,fy) in
   the middle of the frame at zoom z", tweened as three plain numbers and
   written out as one transform attribute.

   The zoom range is 0.94 → 1.62, which is wider than the 0.88–1.26 scene 2
   holds itself to, and the difference is earned rather than borrowed. Scene 2
   is a schematic with thirty mechanisms in it and a reader who can lose the
   map; this scene has two objects, and the thing it has to show — twenty-two
   characters typed into a 208u field — is 12u type that reads at 10 CSS px on
   the wide shot and 17 at the close-up. A scene whose subject is a sentence
   has to be able to get close enough to read it.

   The last keyframe is CAM_START again, asserted at boot: the scene ends on
   the frame it opened on, because beat 3's whole point is the distance, and
   you cannot show a distance from inside it. */
const CAM_START = { z: 0.94, fx: 600, fy: 300 };
const CAM: { at: number; dur: number; z: number; fx: number; fy: number }[] = [
  /* B1 — the inbox. Starts while the packet is still crossing, so the push
     and the flight are one movement rather than a move and then a move.
     940 ± 600/1.12 covers x 404…1476 and 291 ± 300/1.12 covers y 23…559: the
     WHOLE phone (y 53…547), its label at 43, and the receipt stamp out at
     x 644 on the left. This was 1.28 once, which cropped the phone's bottom
     63u — defensible as framing, but on a dark canvas a device cut by the
     frame edge reads as something black covering it, not as a choice (user
     call). The full-immersion zoom belongs to B2, where being past the
     device's edges is the point. */
  { at: 12.2, dur: 3.2, z: 1.12, fx: 940, fy: 291 },
  /* B2 — the opened thread. 870 ± 600/1.62 covers x 499…1241 and 315 ± 300/
     1.62 covers y 130…500, which is the subject line at 190, the sender at
     218, the body, and the reply bar at 440–484 with 16u of screen under it.
     The app bar falls off the top and should: the reader is in the thread.
     fx was 950 — dead-centred on the phone — which parked 240u of empty
     canvas on the frame's right while caption 2's first line (357px from
     x 120) ran 87px INTO the phone's left wall on the left. 870 hands that
     wasted right margin to the caption column: the phone's wall now lands at
     frame x ≈ 520, and the longest caption line ends at 477 with 43px of
     air. Caption left, device right — the close-up gained a composition. */
  { at: 22.0, dur: 3.2, z: 1.62, fx: 870, fy: 315 },
  /* B3 — back out, and it happens DURING the pause. The dot stands still
     outside the phone while the frame opens up behind it, so the two things
     the beat has to say — "it stopped" and "look how far it has to go" —
     arrive as one gesture instead of in sequence. */
  { at: 48.2, dur: 3.6, z: CAM_START.z, fx: CAM_START.fx, fy: CAM_START.fy },
];

/** viewBox centre — the point the camera puts things at. */
const FRAME_CX = 600;
const FRAME_CY = 300;

/* ── The phone camera ──────────────────────────────────────────────────────
   The same film through a portrait lens. The stage's viewBox becomes a
   470 × 760 frame at the desktop's unit scale (470u is the repo's measured
   ceiling for one phone width), so at zoom z the frame shows 470/z × 760/z
   world units. The top of the frame belongs to the captions (the owner put
   them above the drawing), so the camera's centre is not the frame's: it
   sits at y 430 of 760, and the subject is framed in the band from y 120
   to 740 under the caption block — fy ± 310/z of world.

   Every key is authored by geometry, the way CAM's are, against the house
   rules as revised after the owner's phone test (tasks/phone-cut-spec.md,
   R1–R10): every hold at reading zoom (z ≥ PHONE_Z_READ), never wider than
   the medium frame (PHONE_Z_MEDIUM) and only when two things must be seen
   together; no wide opening; the camera travels WITH whatever travels, on
   its clock and its ease; every resting frame shows where its subject came
   from; the moving subject inside the central 70% (x 70.5…399.5); and
   nothing under the caption band but bare ground while a caption is up.
   Movers were checked against the keys with the timeline's own eases at
   every 0.02 units: the packet never leaves frame x 103…109, the reply dot
   101…352, the door's drawing head 189…318.

   The first cut held the whole picture at 0.42 for the assembly and again
   for the whole of the turn: 12u type at about 4 CSS px, which the owner
   could not read on his phone. There is no wide shot any more. The
   distance the laptop shows from outside, the phone shows by travelling it.

   1.2 is the closest zoom at which the WHOLE phone and its label fit the
   band (514u of 620/z). Closer is the full-immersion close-up, and its
   geometry rules it out here: at 1.62 the band above the subject is the phone's own app bar, so
   caption 2 would print across its bezel, punch-hole, status marks, back
   chevron and divider. The thread is text either way; it is read at 1.2. */
const PHONE_FRAME_W = 470;
const PHONE_FRAME_H = 760;
const PHONE_CAM_CX = PHONE_FRAME_W / 2;
const PHONE_CAM_CY = 430;
/** Reading zoom (12u type at ~9 CSS px on a 390-wide phone, and up), and
 *  the medium frame, the widest the phone camera ever goes (R1, R2). */
const PHONE_Z_READ = 0.955;
const PHONE_Z_MEDIUM = 0.76;
/** The ease run() gives both journeys, the packet out and the dot home. A
 *  camera that rides a mover takes the mover's ease, or the mover drifts
 *  across the frame instead of riding in it. */
const PHONE_RIDE_EASE = "power1.inOut";
/** .trn-tease's type size, mirrored for the last frame's assert. */
const PHONE_TEASE_SIZE = 15;
/** A phone key may carry the ease of the mover it rides (agents.ts has the
 *  same field); without one it takes the house curve. CAM never sets it. */
interface TrnCamKey extends CamKey {
  ease?: string;
}
interface TrnCamView extends CamView {
  keys: readonly TrnCamKey[];
}
/** The place the story starts: the chip, where the packet is born (x 175).
 *  175 ± 235/1.2 covers x −21…371 and 290 ± 310/1.2 covers y 32…548, so the
 *  chip draws at frame x 133…337 with its label above it and the first 111u
 *  of wire to its right. Nothing else exists yet at 2.6; the stage is the
 *  chip, at reading zoom, from its first stroke. */
const CAM_PHONE_START = { z: 1.2, fx: 175, fy: 290 };
/* The rides are written as numbers because the beat constants they ride
   are declared further down this file; each one is asserted equal to its
   constant at boot, so a retimed beat cannot leave its camera behind. */
const CAM_PHONE: TrnCamKey[] = [
  /* B1 — lean with the wire, on the wire's own clock and ease (B1_WIRE,
     draw()'s power2.out). 280 ± 196 covers x 84…476: the label lands at
     frame x 7, the chip's wall at 211, and 216u of the road runs out of the
     right edge as it draws. It stops there because the packet is born at
     x 175 at 11.0 and has to be in the central band when it leaves (frame
     109); following the wire to the phone would mean coming back for the
     packet and going out again, three crossings in eleven units. The phone
     powers on off-frame and is seen when the packet reaches it. */
  { at: 3.6, dur: 2.8, z: 1.2, fx: 280, fy: 290, ease: "power2.out" },
  /* B1 — ride the packet home, on its own clock and ease (B1_FLY, 4.2,
     power1.inOut): the camera's 650u and the packet's 645u are one movement,
     so the packet sits at frame x 103…109 the whole way, with the road and
     then the phone opening up ahead of it. It ends on B1's inbox frame:
     930 ± 196 covers x 734…1126 and 290 ± 258 covers y 32…548, the whole
     phone (y 53…547), its label at 34 and the arriving row (x 843…1062). The
     wall at 820 lands at frame x 103, where the packet lands, 0.2 before the
     row drops and the phone buzzes. */
  { at: 11.0, dur: 4.2, z: 1.2, fx: 930, fy: 290, ease: PHONE_RIDE_EASE },
  /* ADDED — the receipt. "delivered · email" (x 645…800), its event line
     (566…800) and the arrival cue (624…800) sit left of the phone, and no
     1.15 frame holds them and the whole phone (645…1080 is 435u; 1.15 shows
     409). So a pan, same z and fy: 612 ± 196 covers x 416…808 — all three
     lines whole, the phone's wall 12u outside the frame rather than sliced
     by it. It starts on the buzz's last swing (BUZZ_END, asserted): a pan
     under a rotation reads as the lens wobbling, same law as CAM's B1. */
  { at: 16.9, dur: 1.4, z: 1.2, fx: 612, fy: 290 },
  /* B2 — the opened thread, on CAM's timing, back to the phone at 1.2.
     1001 ± 196 covers x 805…1197: the receipt slot (which ends at 800, and
     changes to "opened" at 22.8) is wholly OUT of the frame for the whole
     typing beat instead of half in it as a sliced word. The price is a phone
     hung left (frame x 18…330); the typed line runs frame x 68…246 and the
     reply bar's foot (484) lands at frame y 663. */
  { at: 22.0, dur: 3.2, z: 1.2, fx: 1001, fy: 290 },
  /* B3 — the send, the step out, the pause, and the road ahead: one frame
     for all four. The reply collapses at BEAT_3 into a dot at x 862, which
     1001 would leave at frame 68, and then steps out to 800, which 1001 does
     not show at all; and the press stamps "replied · email" (663…800) and its
     event line (529…800) left of the phone, which the old 930 frame sliced
     to "· email" and "n.changed". So, on the collapse and done before the
     step begins (asserted), out to 1.0 and left: 745 ± 235 covers x 510…980
     and 330 ± 310 covers y 20…640. The dot appears at frame 352 and steps out
     to 290, at frame y 567, into a still frame; both receipt lines are whole
     (frame 19…290); the climb it is about to take is ahead of it (the join
     at 620 lands at frame 110, the wire at frame y 292); the phone's wall and
     "your user's phone" are whole behind it. Where the laptop pulls back to
     show the distance during the pause, the phone holds still and lets the
     ride show it. */
  { at: 46.0, dur: 1.6, z: 1.0, fx: 745, fy: 330 },
  /* B3 — ride the dot home, on its own clock and ease (B3_COMMIT, 8.4,
     power1.inOut), up the climb and along the wire it was delivered on. The
     dot stays inside frame x 101…316, the way ahead always in front of it.
     It lands on the chip end at 1.04: 304 ±
     226 covers x 78…530 and 260 ± 298 covers y −38…558, which is the
     narrowest frame that holds every line of the landing whole — the chip
     label and both stamps from x 90 (frame 12) to "back down the same wire",
     which ends at 518 (frame 458). The dot comes to rest at frame x 101.
     Caption 3 rides this pan; the world under the band is empty sky (y ≤ 0)
     at every frame of it. */
  { at: 52.0, dur: 8.4, z: 1.04, fx: 304, fy: 260, ease: PHONE_RIDE_EASE },
  /* B3 — the door, on its own clock and ease (draw()'s power2.out from
     64.6): the wire leaves the chip's wall, bends and runs down to its
     arrowhead, and the camera goes with it, easing out to the scene's one
     medium frame. It is medium because two things must be seen together
     here and do not fit at reading zoom: the engine's cliffhanger stamps
     (x 90…337) and the door's own label, "handing to your agent →" (434…
     644), 554u across. 367 ± 287 covers x 80…654 (label at frame 8, the
     door label's end at 462) and 330 ± 378 covers y −48…708: the whole
     door from the chip's wall to the arrowhead (591, frame y 644), which
     points down into the next scene the way the laptop's does. The tilt
     down (260 → 330) is the door's own descent, and it centres the ending
     in the band rather than leaving it low under empty sky. Held to
     TL_END, 0.6 units; the frame drops under reading zoom at about 65.6. */
  { at: 64.6, dur: 6.8, z: 0.82, fx: 367, fy: 330, ease: "power2.out" },
];
/** Where the glass goes in the portrait frame. The captions are authored for
 *  the 1200-wide frame (rule at x 120…340, y 430); the phone build moves the
 *  whole layer so the rule starts at x 24, y 36 — the top band, at authored
 *  size. The widest line ("Most replies dead-end in a support inbox.") is
 *  324u at 17u Geist Sans, measured from the font's own advance widths, so
 *  it ends at x 348: 122u clear of the frame's right edge. */
const PHONE_GLASS_DX = 24 - 120;
const PHONE_GLASS_DY = 36 - 430;

/* ── Beat 1 · the delivery ─────────────────────────────────────────────── */
/* The world starts assembling at 2.6, not 0.6 (user call): the first two
   units of the pin belong to the rail column alone — the reader arrives from
   the bridge, the scene's NAME greets them, and only then does the stage
   start drawing. The camera at 12.2 and the arrival at 15.4 are untouched;
   the assembly just uses less of the slack ahead of them. */
const B1_CHIP = 2.6;
const B1_WIRE = 3.6;
const B1_PHONE = 5.0;
const B1_SCREEN = 6.6;
/** The phone comes ON in the order a phone does: glass, then chrome, then the
 *  app, then its contents. Four fades, 1.6 units apart. */
const B1_CHROME = 8.4;
const B1_APP = 9.4;
const B1_ROWS = 10.6;
/** When the packet appears in the chip, and how long the crossing takes. 4.2
 *  units ≈ 0.105 viewport heights over 645u of wire. */
const B1_FLY = 11.0;
const B1_FLY_DUR = 4.2;
const B1_LAND = B1_FLY + B1_FLY_DUR; // 15.2
/** The arrival: the list drops one pitch and our row takes the top slot. */
const B1_ARRIVE = B1_LAND + 0.2;

/* ── The buzz ──────────────────────────────────────────────────────────────
   The hero's bell is a real damped oscillator on gsap.ticker, and this is the
   same physics arriving at the other end of the wire — but it CANNOT be a
   ticker here, because a scrubbed scene may be rendered at any progress in any
   order and an integrator has memory. So the damping is authored: one kick out
   to BUZZ_PEAK, then BUZZ_SWINGS reversals each BUZZ_DECAY of the last, ending
   at exactly zero. Five reversals gives 2.8° → −1.96 → 1.37 → −0.96 → 0.67 → 0
   — two and a half oscillations, which is what a phone on a desk does.

   It starts at B1_ARRIVE, which is also the instant the camera's first move
   FINISHES (12.2 + 3.2 = 15.4). That is not a coincidence to be tidied away:
   a rotation and a zoom running together read as a wobble in the lens rather
   than a shake in the object, and the two live on different elements so
   nothing would have warned us. They are butted end to end instead.

   0.14 + 5 × 0.26 = 1.44 units ≈ 0.036 viewport heights: a flick of scroll,
   which is the right price for an event that is over before you look at it. */
const BUZZ_PEAK = 2.8;
const BUZZ_DECAY = 0.7;
const BUZZ_SWINGS = 5;
const BUZZ_IN = 0.14;
const BUZZ_STEP = 0.26;
const BUZZ_END = B1_ARRIVE + BUZZ_IN + BUZZ_SWINGS * BUZZ_STEP;

/* ── Beat 2 · the reply ────────────────────────────────────────────────── */
/** The screen change. Starts 0.6 units after the camera does, so the push-in
 *  reads as the cause and the screen change as the consequence. */
const B2_SWAP = BEAT_2 + 0.6;
/** The hint leaves and the cursor arrives, in that order and NOT overlapping:
 *  a field says "Reply" until somebody is in it, and the cursor is what says
 *  somebody is. Overlapped by 0.5 the block sat on top of the R and the two
 *  read as one smudged glyph — the hint's own fade (0.9) is therefore what
 *  sets the cursor's start, not a number chosen next to it. */
const B2_HINT_OUT = 26.0;
const B2_HINT_FADE = 0.9;
const B2_CURSOR = B2_HINT_OUT + B2_HINT_FADE;
const TYPE_T0 = 28.0;
/** Scroll per character. 0.52 units = 0.013 viewport heights, so the whole
 *  sentence costs about a quarter of a screen — the slowest thing on the page,
 *  which is the correct price for the only human act on it. Under ~0.3 the
 *  reply appears rather than being typed; over ~0.7 the reader starts to
 *  wonder whether the page has stopped. */
const CHAR_STEP = 0.52;
const CHAR_FADE = 0.14;
/** When the last character has finished fading in. Everything downstream —
 *  the send glyph, the press, the collapse — is written against this, and the
 *  boot assert below is what stops the sequence from ever running backwards. */
const TYPE_END = TYPE_T0 + (REPLY_TEXT.length - 1) * CHAR_STEP + CHAR_FADE; // 39.06
/** Send appears once there is something to send, not before. */
const B2_SEND_IN = TYPE_END + 0.7;

/* ── Beat 3 · the reversal ─────────────────────────────────────────────── */
/** THE PRESS. The last human act in the scene, and now the CAUSE of
 *  everything after it: a quick scale dip on the glyph, and 0.3 units later
 *  the reply comes apart. The collapse used to simply happen at BEAT_3 — it
 *  still does, to the frame, but it is no longer something the scene decided
 *  on its own. Somebody pressed send. */
const B3_PRESS = BEAT_3 - 0.3;
const B3_PRESS_DOWN = 0.18;
const B3_PRESS_UP = 0.26;
const B3_COLLAPSE = BEAT_3;
const B3_STEP = 47.9;
const B3_STEP_DUR = 1.3;
/** THE PAUSE. The dot stands outside the phone, committed to nothing, for 2.8
 *  units — a fourteenth of the whole scene in which the only thing that moves
 *  is the camera opening up behind it. Without it the reply ricochets off the
 *  phone; with it, the message decides to go back. TURN_PAUSE_MIN refuses to
 *  boot if an edit takes it away. */
const B3_COMMIT = 52.0;
const TURN_PAUSE_MIN = 1.5;
/** 8.4 units for ~745u of route, against the outbound's 4.2 for 645u. The way
 *  home is deliberately the slower journey: it is the one nobody else's
 *  product makes, and the reader is meant to watch all of it. */
const B3_RUN_DUR = 8.4;
const B3_LAND = B3_COMMIT + B3_RUN_DUR; // 60.4

/** Packet radius. 4.5u, the same dot as the hero's clapper ball and scene 2's
 *  packets — the third scene in a row is not the place to invent a new one. */
const DOT_R = 4.5;

/* ── The receipt's three states ────────────────────────────────────────────
   delivered → opened → replied, each in the same slot. The moments are not
   chosen for rhythm; each one is the instant the thing it names actually
   happens on screen, which is the only reason a status line is worth putting
   on a page at all:

     delivered  the row lands in the inbox
     opened     the screen changes to the thread — tapping the mail IS opening
                it, so the swap and the receipt are the same event
     replied    the send is pressed

   Each arrives one notch brighter than it rests (--text, settling to the
   stamp's --text-dim over 1.3 units), which is scene 2's stamp emphasis: a
   state change should be visible as a change, not just as new words. */
const RCP_DELIVERED = B1_ARRIVE + 1.9; // 17.3
const RCP_OPENED = 22.8;
const RCP_REPLIED = B3_PRESS + 0.35;
const RCP_SWAP_FADE = 0.8;
const RCP_SETTLE = 1.3;

/* ── The glass ─────────────────────────────────────────────────────────────
   Two narrator sentences, one on the frame at a time, each timed to the
   quiet stretch of its own beat — the place where the reader has understood
   what is happening and has scroll left to think about it.

     1  after the buzz has rung out and before the reply beat starts
     2  in the middle of the typing, when nothing else in the frame is moving
     3  riding the 8.4-unit journey home, gone before the dock stamp lands

   The typing line is the user's own wording, third attempt ("no-reply@" and
   "no portal, no ticket" both cut): it describes the picture rather than
   riffing on it, and no joke has to land for it to work.

   Each is a rule that draws out from its own middle and a block of text that
   rises into place under it, and leaves by dipping and fading. The boot
   assert below refuses a schedule where one caption is still leaving as the
   next arrives. */
const CAP_RULE_IN = 0.9;
const CAP_TEXT_IN = 1.1;
const CAP_TEXT_OUT = 0.9;
const CAP_RULE_OUT = 0.7;
/** How far the text rises in, and dips out. Small — this is a settle, not an
 *  entrance (DESIGN §3 caps entrances at subtle). */
const CAP_RISE = 5;
const CAP_DIP = 6;
/** The tracking settle, done as a group scaleX rather than as a letter-spacing
 *  tween. letter-spacing is a LAYOUT property: animating it re-flows the text
 *  run every frame, which DESIGN §3 bans outright ("transform and opacity
 *  only"). A 1.03 → 1.0 scaleX about the text's own left anchor is the same
 *  gesture — the line condenses to its final width — on the one channel the
 *  law allows. */
const CAP_TRACK = 1.03;
const CAPS: { at: number; out: number }[] = [
  /* Written off BUZZ_END rather than as a number near it: the narrator does
     not talk over the phone while it is still shaking, and that relation
     should survive somebody retuning the buzz. */
  { at: BUZZ_END + 0.6, out: 21.0 },
  { at: 30.5, out: 36.5 },
  { at: 53.2, out: 58.6 },
];


/* ── The title, and the beat tracker ──────────────────────────────────────
   Both live in the pin's RAIL COLUMN now — the same left column scene 2 hangs
   its captions in (eng-pin's grid), so the two pinned scenes put their names
   on the same page margin (user call; the first draft drew both on the glass
   at scene x 120, which lands ~300px into a centred frame and read as
   floating). The title is HTML; the tracker is its own small SVG under it,
   VERTICAL — a rail that fills downward through three stations.

   A STATION'S Y IS ITS MOMENT: y = TRACK_Y0 + TRACK_H · t/TL_END. The fill is
   one drawSVG over the whole timeline, so it physically cannot reach a station
   before or after the beat that station names — the geometry and the schedule
   are the same number, written once. The tracker svg renders at scale 1
   (fixed CSS width = viewBox width), so these numbers are real pixels.

   THE EVENT NAMES ARE REAL. Verified in the platform repo, not invented:
     message.changed        src/core/tenant-events.ts:29, emitted at a provider
                            delivery callback in
                            src/workers/processors/status.processor.ts:47
     conversation.changed   src/core/tenant-events.ts:25, emitted when an
                            inbound turn is accepted — openConversation's
                            find-or-create/reopen write,
                            src/db/conversations.repo.ts:643 ("a new inbound
                            turn … is a conversation change")
     conversation-inbound   src/shared/queues.ts:39 (QUEUE.CONVERSATION), the
                            queue an accepted reply is enqueued onto
                            (src/api/routes/agents.ts:605/676/851)

   ONE EVENT LINE AT A TIME, same rule as the horizontal draft but now it is
   vertical arithmetic: stations 2 and 3 are 5.4 timeline units apart, which
   is 21px of rail — a word row plus an event row is 15px, so two open event
   lines would interleave with the next station's word. The word is the state
   and stays lit; the event name is the moment and hands over to the next. */
const TRACK_X = 8;
const TRACK_Y0 = 6;
const TRACK_H = 288;
/** Half the tick's width either side of the rail. */
const TICK_HALF = 5;
/** The label column, right of the rail. */
const STN_TEXT_X = TRACK_X + 14;
/* Each event line names its SURFACE as well as its string (user call): the
   first two are pushed server→client over the WebSocket gateway's admin
   plane (src/ws/gateway.ts — the tenant-events hint channel), so they read
   `ws ·`; the third is not a ws event at all — it is the BullMQ queue the
   accepted reply is enqueued onto, so it reads `queue ·`. A developer should
   be able to tell from the tracker alone which of these they would hear on a
   socket and which they would find in the engine's queues. */
const STATIONS: { at: number; word: string; event: string }[] = [
  { at: B1_LAND, word: "delivered", event: "ws · message.changed" },
  { at: B3_PRESS, word: "the reply", event: "ws · conversation.changed" },
  { at: B3_LAND, word: "inbound", event: "queue · conversation-inbound" },
];
/** How long a station takes to light, and how long its event name overlaps
 *  the one it replaces. */
const STN_LIGHT = 0.7;
const STN_EVENT_IN = 0.9;
const STN_EVENT_OUT = 0.9;

/* ── The tracker on a phone: the same rail, laid flat ──────────────────────
   Owner's call: on a phone the vertical tracker cost 336px of a 780px screen,
   so it lies down under the title as one line, and the drawing gets the room.
   Same elements, same strings, same tweens; only coordinates change, and the
   phone build writes them through the ledger so the laptop gets its vertical
   rail back untouched.

   A STATION'S X IS ITS MOMENT, the same derivation as the vertical y:
   x = FLAT_X0 + (FLAT_X1 − FLAT_X0) · t/TL_END, and the fill is the same one
   drawSVG over the whole timeline along a straight line, so its head reaches
   each tick at the instant that station lights.

   The box is 320 × 44 and renders at a fixed 320px (max 100%), so the type is
   real pixels on a 390 or 430 phone and 0.975 of them on a 360 one — which is
   also what keeps the fill's partial drawSVG honest on a non-scaling stroke
   (DESIGN §3). Words sit ABOVE the line, centred on their ticks; event lines
   sit BELOW it, centred and then pushed inward until they fit the box. Every
   extent is monoWidth arithmetic at the authored sizes (11u word, 9.5u event,
   0.61em advance — checked against Geist Mono's own advance widths), and the
   boot asserts below refuse a layout where words collide or anything leaves
   the box.

   The event lines share ONE lane, and that is what makes 308u enough: the
   scrub hands each one over rather than stacking them — the outgoing line
   reaches zero at next.at + 0.2, the instant the incoming one starts — so
   only one is ever on screen, exactly the rule the vertical rail keeps. All
   three at once would need 423u in one lane, or would cross in two. */
const FLAT_W = 320;
const FLAT_H = 44;
const FLAT_X0 = 6;
const FLAT_X1 = 314;
/** The rail's latitude; ticks run ±TICK_HALF across it. */
const FLAT_Y = 22;
/** Word baseline (11u type: ascenders top out near 4, and the p and y of
 *  "the reply" hang to ~14.5, clear of the tick's top at 17) and event
 *  baseline (9.5u type: ascenders near 31, clear of the tick's foot at 27;
 *  descenders near 40, inside the 44u box). */
const FLAT_WORD_Y = 12;
const FLAT_EVENT_Y = 38;
/** No glyph closer than this to the box's side. */
const FLAT_PAD = 2;
/** Minimum air between two neighbouring words. The closest pair (the reply /
 *  inbound, 14.7 timeline units apart) clears it at 9.2u. */
const FLAT_WORD_GAP = 6;
/** The station labels' sizes, mirrored from .trn-stn-word / .trn-stn-event. */
const STN_WORD_SIZE = 11;
const STN_EVENT_SIZE = 9.5;
const MONO_ADVANCE = 0.61;

/** The scene's name, and the ONE place the two strings live: the glass shows
 *  them in SVG, the still fallback rebuilds them in HTML, and a title that
 *  said two different things in the two renderings would be a title nobody
 *  could quote. MUST match #trn-title in index.html. */
const TITLE_KICKER = "03 · the turn";
const TITLE_HEAD = "Delivered was just the beginning.";

/* The title has NO timeline entrance (user call): it rides the pin's own
   entry fade, so the scene's name is already standing when the bridge hands
   over — a nameplate, not an actor. The tracker's rail comes with it. */

/* The still fallback's windows: "x y w h" in scene units, cut so each one's
   own mono text is legible on a ~380px phone — plus each beat's narrator line,
   which the still carries as TEXT rather than in the figure. A caption is a
   thing that was said over a moving picture; cropped into a 240u window it
   would be three words lying across a diagram. Verbatim, and the same three
   sentences the glass says (index.html #trn-glass).
   The card captions live here rather
   than in the markup because this scene has no caption rail — the scrubbed
   version says all of this with receipts inside the drawing, so a hidden block
   in index.html would be markup that is never rendered as itself. */
const STILL_WHOLE = "0 20 1200 560";
/* Two rules govern every window below, and between them they decide all of it.
   LEGIBILITY: the drawing's mono labels are 15–19u tall, so a window wider than
   ~470u puts them under 9px on a 343px card. WHOLENESS: no box, label or word is
   ever half in — a wire may cross the window edge, but a rect may not. The phone
   is a 260×494 rect and its screen is another, so any window that shows the
   phone at all shows all 494u of it; that is why the two phone figures are tall
   and why the receipt band, which cannot reach the phone without slicing it, is
   its own window stacked above. */
const STILL_VIEW = [
  {
    /* The inbox is ERASED from the finished frame — the reader tapped into the
       thread — so this card is the only place a still reader ever sees the
       arrival. Same situation as scene 2's phase-A close-up, and the same fix.

       Two windows, because the beat has two halves and no honest single crop:
       the wire's receipt sits at x 564–800 and the phone's left wall is at 820,
       so one window holding both is 540u wide and illegible. Stacked, the
       reader gets the event leaving with its receipt, then where it landed. */
    phase: "delivery",
    kicker: "the delivery",
    text: "One event out, into a real inbox, on the channel it was addressed to — with a receipt.",
    glass: "Delivered is not a log line. It is a buzz in a pocket.",
    boxes: [
      "552 176 264 122", // the wire out, stamped: delivered · email
      "806 22 290 542", // the inbox it landed in, phone whole
    ],
  },
  {
    /* The phone WHOLE — walls at 820/1080, cap at 53, foot at 547. The old
       window cut both ends off the handset to save height and the crop read as
       a wall of text rather than as a screen. The empty band between the thread
       body and the compose box is the thread's own whitespace, not slack. */
    phase: "reply",
    kicker: "the reply",
    /* The card text describes the picture; the glass line (the user's own
       wording) owns the meaning — the two share a still card, so they must
       not say the same thing twice. */
    text: "The reply is typed into the thread itself, right where the message landed.",
    glass: "Your user answers the notification itself. No dashboard, no support ticket.",
    /* Deliberately the SAME window as the delivery card's phone. It is the same
       handset at a later moment, so it is framed at the same scale and the same
       latitude; the only thing that changes between the two cards is what is on
       the screen, which is the whole point of the beat. */
    boxes: ["806 22 290 542"],
  },
  {
    /* Wide enough for the return cue, which ends at 518 — the old 496 right
       edge sliced it to "back down the same w". 460u is the widest this scene
       goes and it still clears the legibility floor (0.75 scale). It is also
       the only still figure that shows the machine inside the chip at a size
       anyone can read it. */
    phase: "turn",
    kicker: "the turn",
    text: "The answer runs back down the same wire, into the engine. The conversation is open.",
    glass: "Most replies dead-end in a support inbox. Yours comes back as an event.",
    boxes: ["74 128 470 190"],
  },
] as const;

const COLOR = {
  green: "#3dd68c",
  greenDim: "#2ba36c",
  text: "#ededed",
  /* Where a receipt settles after arriving one notch brighter. */
  textDim: "#a1a1a1",
  /* The unlit ink of a tracker station's word. */
  textFaint: "#6e6e6e",
  /* The rest ink of both acknowledging boxes. Only one step of the ladder is
     listed because only one step is ever tweened back to. */
  hairlineStrong: "#3f3f3f",
} as const;

const SVG_NS = "http://www.w3.org/2000/svg";

/* ══════════════════════════════════════════════════════════════════════════
   IMPLEMENTATION
   ══════════════════════════════════════════════════════════════════════════ */

function q<T extends Element>(root: ParentNode, sel: string): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`[turn] missing element: ${sel}`);
  return el;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, String(attrs[k]));
  return el;
}

export interface TurnScene {
  destroy(): void;
}

/**
 * Scene 3, plus the bridge line that hands over to it. Owns its own media
 * gating: gsap.matchMedia() decides between the pinned scrub and the still
 * cards, and re-decides for free if the reader crosses 768px or turns reduced
 * motion on mid-visit.
 */
export function createTurnScene(): TurnScene {
  const doc = document;

  const bridgeLines = Array.from(doc.querySelectorAll<HTMLElement>(".bridge-line"));

  const section = q<HTMLElement>(doc, "#scene-turn");
  const pin = q<HTMLElement>(doc, "#trn-pin");
  const still = q<HTMLElement>(doc, "#trn-still");

  const svg = q<SVGSVGElement>(doc, "#trn-svg");
  const cam = q<SVGGElement>(svg, "#trn-cam");

  const chip = q<SVGRectElement>(svg, "#trn-chip");
  const chipLabel = q<SVGTextElement>(svg, "#trn-chip-label");
  const markIn = q<SVGCircleElement>(svg, "#trn-mark-in");
  const stampIn = q<SVGTextElement>(svg, "#trn-stamp-in");
  const wire = q<SVGPathElement>(svg, "#trn-wire");
  const tease = q<SVGTextElement>(svg, "#trn-tease");

  /** The receipt's three states, in the order they happen. */
  const receipts = ["d", "o", "r"].map((k) => q<SVGTextElement>(svg, `#trn-receipt-${k}`));
  /* The in-world event lines (user call): the platform string a beat fires,
     stamped beside that beat's receipt at the moment it happens. The tracker
     keeps the same strings faint, as the ledger. */
  const evtD = q<SVGTextElement>(svg, "#trn-evt-d");
  const evtR = q<SVGTextElement>(svg, "#trn-evt-r");
  const evtQ = q<SVGTextElement>(svg, "#trn-evt-q");
  /* The door to scene 4: the wire out of the chip, its arrowhead, and the
     hand-off label that rides it. */
  const doorWire = q<SVGPathElement>(svg, "#trn-door-wire");
  const doorHead = q<SVGPathElement>(svg, "#trn-door-head");

  /** The device as one shakeable object, and the glass as a layer the camera
   *  cannot reach. */
  const buzz = q<SVGGElement>(svg, "#trn-buzz");
  const glass = q<SVGGElement>(svg, "#trn-glass");
  /* Rail-column furniture: HTML title, and the vertical tracker's own SVG —
     both outside the stage svg, queried from the document. */
  const title = q<HTMLElement>(doc, "#trn-title");
  const tracker = q<SVGSVGElement>(doc, "#trn-tracker");
  const trackRail = q<SVGPathElement>(doc, "#trn-track-rail");
  const trackFill = q<SVGPathElement>(doc, "#trn-track-fill");
  const stationsG = q<SVGGElement>(doc, "#trn-stations");
  const caps = [1, 2, 3].map((i) => {
    const g = q<SVGGElement>(svg, `#trn-cap-${i}`);
    return { rule: q<SVGPathElement>(g, ".trn-cap-rule"), text: q<SVGGElement>(g, ".trn-cap-text") };
  });

  const phone = q<SVGRectElement>(svg, "#trn-phone");
  const screen = q<SVGRectElement>(svg, "#trn-screen");
  const chrome = q<SVGGElement>(svg, "#trn-chrome");

  /* The two screen states. Everything about the phone's contents is one of
     these two groups, which is what makes the change a crossfade. */
  const inbox = q<SVGGElement>(svg, "#trn-inbox");
  const thread = q<SVGGElement>(svg, "#trn-thread");

  const mini = q<SVGGElement>(svg, "#trn-mini");
  const miniQueue = q<SVGRectElement>(svg, "#trn-mini-queue");
  const miniSlots = q<SVGGElement>(svg, "#trn-mini-slots");

  const phoneLabel = q<SVGTextElement>(svg, "#trn-phone-label");
  const cueArrive = q<SVGTextElement>(svg, "#trn-cue-arrive");
  const cueReturn = q<SVGTextElement>(svg, "#trn-cue-return");

  const rowsG = q<SVGGElement>(svg, "#trn-rows");
  const rowNew = q<SVGGElement>(svg, "#trn-row-new");

  const field = q<SVGRectElement>(svg, "#trn-reply");
  const send = q<SVGGElement>(svg, "#trn-send");
  const replyHint = q<SVGTextElement>(svg, "#trn-reply-hint");
  const charsG = q<SVGGElement>(svg, "#trn-chars");
  const cursor = q<SVGRectElement>(svg, "#trn-cursor");

  const dotsG = q<SVGGElement>(svg, "#trn-dots");
  const gSend = q<SVGPathElement>(svg, "#trn-g-send");
  const gStep = q<SVGPathElement>(svg, "#trn-g-step");
  const gBack = q<SVGPathElement>(svg, "#trn-g-back");

  /* ════════════════════════════════════════════════════════════════════════
     BOOT ASSERTS
     Inside the init function, never at module top level: a throw evaluated at
     import time once let esbuild tree-shake a whole scene away in silence.
     Each of these is an invariant a beat below actually relies on.
     ════════════════════════════════════════════════════════════════════════ */

  if (!(BEAT_1 < BEAT_2 && BEAT_2 < BEAT_3 && BEAT_3 < TL_END)) {
    throw new Error("[turn] beats are out of order");
  }

  /* The reply has to be FINISHED before anyone can send it, and the send is
     now what causes the collapse — so this boundary moved from BEAT_3 to the
     press. It is the one place in the scene where a beat destroys what the
     previous beat built, and the order has to be typing, then send, then
     collapse, in that order and never any other. */
  if (TYPE_END > B3_PRESS) {
    throw new Error("[turn] the reply is still being typed when the send is pressed");
  }
  if (B2_SEND_IN < TYPE_END || B3_PRESS < B2_SEND_IN) {
    throw new Error("[turn] the send glyph is pressed before it exists, or exists before the words do");
  }
  /* The glyph has to clear the last character the reader types. The reply is
     placed by arithmetic and the glyph is authored in the markup, so nothing
     else in the system would ever notice them touching. */
  if (REPLY_TEXT_X + (REPLY_TEXT.length + 1) * CHAR_W > SEND_CX - SEND_HALF - SEND_GAP_MIN) {
    throw new Error("[turn] the typed reply runs into the send glyph");
  }

  /* A buzz that does not decay is a vibration, and a vibration on a hairline
     dark UI is a rendering fault. */
  if (BUZZ_DECAY >= 1 || BUZZ_DECAY <= 0) {
    throw new Error("[turn] the buzz does not damp — that is a vibration, not a buzz");
  }
  /* And it must not run while the camera is still moving: a rotation under a
     zoom reads as the lens wobbling rather than the object shaking, and the
     two live on different elements so nothing else would catch it. */
  const camB1 = CAM[0]!;
  if (B1_ARRIVE < camB1.at + camB1.dur) {
    throw new Error("[turn] the buzz starts before the camera has finished moving");
  }

  /* The narrator waits for the phone to stop. A sentence rising into the frame
     while the device is still oscillating is two motions competing for the
     same instant, and the caption loses. */
  if (CAPS[0]!.at < BUZZ_END) {
    throw new Error("[turn] caption 1 arrives while the phone is still buzzing");
  }

  /* The tracker's stations have to be ON the rail and in order. A station
     whose time is outside the timeline would sit off the end of its own rail,
     which is the one way this construction can lie about where the scrub is. */
  for (const [i, st] of STATIONS.entries()) {
    if (st.at <= 0 || st.at >= TL_END) {
      throw new Error(`[turn] station ${i + 1} (${st.word}) is off the tracker's rail`);
    }
    const prev = STATIONS[i - 1];
    if (prev && st.at <= prev.at) {
      throw new Error(`[turn] station ${i + 1} (${st.word}) lights before the one before it`);
    }
  }
  /* The tracker is vertical now: a station's label rows must fit between it
     and the next station, or the two interleave. Word row + event row span
     ~26px below a tick (see the station builder); the closest pair guards it. */
  {
    const minGap = Math.min(
      ...STATIONS.slice(1).map((st, i) => ((st.at - STATIONS[i]!.at) / TL_END) * TRACK_H),
    );
    if (minGap < 20) {
      throw new Error("[turn] two tracker stations sit too close for their label rows");
    }
  }

  /* One caption on the glass at a time — including the tail of the one that is
     leaving. A schedule where two overlap is two narrators. */
  for (const [i, c] of CAPS.entries()) {
    if (c.out <= c.at) throw new Error(`[turn] caption ${i + 1} leaves before it arrives`);
    const next = CAPS[i + 1];
    if (next && next.at < c.out + Math.max(CAP_TEXT_OUT, CAP_RULE_OUT + 0.2)) {
      throw new Error(`[turn] caption ${i + 2} arrives before caption ${i + 1} has left`);
    }
  }

  /* The turn is a decision, not a bounce. See B3_COMMIT. */
  if (B3_COMMIT - (B3_STEP + B3_STEP_DUR) < TURN_PAUSE_MIN) {
    throw new Error("[turn] the reply turns around without stopping — that is a bounce");
  }

  /* The reply plus its cursor has to fit between the field's own walls. The
     text is placed by arithmetic rather than laid out, so nothing else would
     ever notice it running past the edge. */
  if (REPLY_TEXT_X + (REPLY_TEXT.length + 1) * CHAR_W > REPLY_X + REPLY_W - REPLY_PAD) {
    throw new Error("[turn] the typed reply overflows the reply field");
  }

  /* The field and the cursor are authored in the markup; the reply's baseline
     and the cursor's step pitch are computed here, and neither can see the
     box it has to sit in. The cheapest way to guarantee they agree is to
     refuse to boot if they do not. */
  if (
    Number(field.getAttribute("y")) !== REPLY_Y ||
    Number(field.getAttribute("height")) !== REPLY_H ||
    Number(cursor.getAttribute("width")) !== CURSOR_W
  ) {
    throw new Error("[turn] #trn-reply / #trn-cursor disagree with REPLY_Y / REPLY_H / CURSOR_W");
  }
  if (REPLY_BASE_Y <= REPLY_Y || REPLY_BASE_Y >= REPLY_Y + REPLY_H) {
    throw new Error("[turn] the typed reply's baseline sits outside the reply field");
  }

  /* The markup and the constants above have to agree about where the wire is,
     because the return guide is written from the constants and the reader
     watches the packet against the LINE. Endpoints, not the whole path: it is
     a straight horizontal and these two points are all of it. */
  const wireA = wire.getPointAtLength(0);
  const wireB = wire.getPointAtLength(wire.getTotalLength());
  if (
    Math.abs(wireA.x - WIRE_X0) > 0.5 ||
    Math.abs(wireB.x - WIRE_X1) > 0.5 ||
    Math.abs(wireA.y - WIRE_Y) > 0.5 ||
    Math.abs(wireB.y - WIRE_Y) > 0.5
  ) {
    throw new Error("[turn] #trn-wire does not match WIRE_X0 / WIRE_X1 / WIRE_Y");
  }

  /* The inbound dot has to join the wire ON the wire, and come to rest INSIDE
     the chip. Either one off by a little is a packet travelling over nothing,
     which is the undrawn-road bug scene 2 spent two commits on. */
  if (RETURN_JOIN_X <= WIRE_X0 || RETURN_JOIN_X >= WIRE_X1) {
    throw new Error("[turn] the return joins the wire off the end of the wire");
  }
  if (CHIP_CX <= CHIP_X || CHIP_CX >= CHIP_X + CHIP_W) {
    throw new Error("[turn] the inbound dot comes to rest outside the engine chip");
  }

  /* And it has to come to rest in a SLOT, not just somewhere in the box. The
     last frame of the scene is a message sitting in the engine's queue; if
     CHIP_CX drifts off a cell centre — which is what happens the moment the
     queue's width or its cell count is edited — the message spends the ending
     straddling a divider, and the beat becomes an accident. */
  const dockCell = (CHIP_CX - MINI_Q_X) / MINI_CELL - 0.5;
  if (Math.abs(dockCell - Math.round(dockCell)) > 1e-6 || dockCell < 0 || dockCell >= MINI_Q_CELLS) {
    throw new Error("[turn] the inbound message does not come to rest in a queue cell");
  }
  /* The miniature has to fit inside the box it is the inside of, and the
     markup has to agree with the constants the dividers are generated from. */
  if (
    MINI_Q_X <= CHIP_X ||
    MINI_Q_X + MINI_Q_W >= CHIP_X + CHIP_W ||
    Number(miniQueue.getAttribute("x")) !== MINI_Q_X ||
    Number(miniQueue.getAttribute("width")) !== MINI_Q_W
  ) {
    throw new Error("[turn] the miniature queue disagrees with MINI_Q_X / MINI_Q_W");
  }

  /* The wire has to end ON the phone's own wall, and the screen has to be the
     window the rows are measured against. Both are authored in the markup and
     both are what the constants here compute against, so a drift of a few
     units would put the packet's landing point in mid-air and the time marks
     through the right bezel — neither of which a diff shows. */
  if (
    Number(phone.getAttribute("x")) !== PHONE_X ||
    PHONE_X !== WIRE_X1 ||
    Number(screen.getAttribute("x")) !== SCREEN_X ||
    Number(screen.getAttribute("width")) !== SCREEN_W
  ) {
    throw new Error("[turn] the phone and the wire disagree about where the phone's wall is");
  }
  if (ROW_TIME_X + 14 > SCREEN_X + SCREEN_W) {
    throw new Error("[turn] an inbox row's time mark runs past the screen");
  }

  /* The scene has to END on the frame it OPENED on. Beat 3's whole argument is
     the distance the reply travels, and a camera left anywhere near the phone
     is a camera that cannot show a distance. It is also what makes a reverse
     scrub honest: the last keyframe and the rest state are the same three
     numbers, so scrolling back up cannot leave the frame parked. */
  const camLast = CAM[CAM.length - 1]!;
  if (camLast.z !== CAM_START.z || camLast.fx !== CAM_START.fx || camLast.fy !== CAM_START.fy) {
    throw new Error("[turn] the camera does not return to the wide shot it started on");
  }

  /* The phone camera does NOT owe that ending any more. It has no wide shot
     to return to: it shows the distance by riding it, and it ends on the
     door to scene 4 (below). A reverse scrub is still honest without it,
     because every key is an explicit fromTo off the one before and the
     first starts from CAM_PHONE_START, so progress 0 is always the opening
     frame. What it owes instead are the promises its table makes. They test
     the table against the scene's own constants and authored markup, so
     they hold or fail the same on every load: the dev server runs them, the
     shipped bundle does not carry them (DESIGN.md §6). */
  if (import.meta.env.DEV) {
  const near =(a: number, b: number): boolean => Math.abs(a - b) < 1e-6;
  /** Where scene point x lands across a phone frame, and whether that is
   *  inside the frame's central 70% (R8). */
  const phoneFrameX = (k: { z: number; fx: number }, x: number): number => PHONE_CAM_CX + k.z * (x - k.fx);
  const inCentralBand = (k: { z: number; fx: number }, x: number): boolean => {
    const f = phoneFrameX(k, x);
    return f >= 0.15 * PHONE_FRAME_W && f <= 0.85 * PHONE_FRAME_W;
  };
  for (const [i, k] of CAM_PHONE.entries()) {
    const prev = CAM_PHONE[i - 1];
    if (prev && k.at < prev.at + prev.dur - 1e-6) {
      throw new Error(`[turn] phone camera key ${i + 1} starts before key ${i} has finished`);
    }
    if (k.at < BUZZ_END && k.at + k.dur > B1_ARRIVE) {
      throw new Error(`[turn] phone camera key ${i + 1} moves while the phone is buzzing`);
    }
    /* The reply steps out of the phone into a STILL frame: the step and its
       stop are the decision, and a pan under them would blur both. */
    if (k.at < B3_STEP + B3_STEP_DUR - 1e-6 && k.at + k.dur > B3_STEP + 1e-6) {
      throw new Error(`[turn] phone camera key ${i + 1} is still panning when the reply steps out`);
    }
    /* Reading zoom for every frame but the last, which may be the one medium
       frame; a key's zoom bounds the moves on either side of it, so no move
       passes below these either (R1, R2). */
    const floor = i === CAM_PHONE.length - 1 ? PHONE_Z_MEDIUM : PHONE_Z_READ;
    if (k.z < floor) {
      throw new Error(`[turn] phone camera key ${i + 1} is wider than the phone may go (z ${k.z})`);
    }
  }
  /* No wide opening: the scene opens at reading zoom on the chip, with the
     packet's birthplace already where it will be followed from (R3). */
  if (CAM_PHONE_START.z < PHONE_Z_READ || !inCentralBand(CAM_PHONE_START, CHIP_CX)) {
    throw new Error("[turn] the phone camera does not open at reading zoom on the chip");
  }
  /* The rides. Each journey has a key on its own clock and ease that starts
     on a frame holding the mover's start and ends on one holding its end —
     the simulated frame-x ranges in the table's comments depend on all
     three numbers matching (R4, R8). */
  const rides: { name: string; at: number; dur: number; from: number; to: number }[] = [
    { name: "the packet's flight", at: B1_FLY, dur: B1_FLY_DUR, from: CHIP_CX, to: WIRE_X1 },
    { name: "the reply's run home", at: B3_COMMIT, dur: B3_RUN_DUR, from: STEP_OUT_X, to: CHIP_CX },
  ];
  for (const r of rides) {
    const i = CAM_PHONE.findIndex((k) => near(k.at, r.at) && near(k.dur, r.dur) && k.ease === PHONE_RIDE_EASE);
    const ride = CAM_PHONE[i];
    const before = i > 0 ? CAM_PHONE[i - 1]! : CAM_PHONE_START;
    if (!ride || !inCentralBand(before, r.from) || !inCentralBand(ride, r.to)) {
      throw new Error(`[turn] the phone camera no longer rides ${r.name}`);
    }
  }
  /* The lean rides the wire's draw (B1_WIRE, 2.8, power2.out). */
  if (!CAM_PHONE.some((k) => near(k.at, B1_WIRE) && near(k.dur, 2.8) && k.ease === "power2.out")) {
    throw new Error("[turn] the phone camera no longer leans with the wire as it draws");
  }
  /* The last frame is the ending's: the engine's stamps from the chip's own
     wall-line (CHIP_X), the door's label to its last glyph, and the door's
     arrowhead inside the band under the captions — the two things that
     justify the one medium frame, both whole. */
  {
    const last = CAM_PHONE[CAM_PHONE.length - 1]!;
    const head = doorHead.getPointAtLength(doorHead.getTotalLength() / 2);
    const teaseEnd =
      Number(tease.getAttribute("x")) + (tease.textContent ?? "").length * PHONE_TEASE_SIZE * MONO_ADVANCE;
    const headY = PHONE_CAM_CY + last.z * (head.y - last.fy);
    if (
      phoneFrameX(last, CHIP_X) < 0 ||
      phoneFrameX(last, teaseEnd) > PHONE_FRAME_W ||
      !inCentralBand(last, head.x) ||
      headY > PHONE_FRAME_H - 20
    ) {
      throw new Error("[turn] the phone camera's last frame does not hold the stamps and the door whole");
    }
  }
  }

  /* The arrival slides the placeholder list down by exactly one row pitch, and
     the pitch is a constant the markup cannot see. If the authored rows and
     ROW_PITCH ever disagree, the list lands half a row off its own ruling —
     which is the kind of thing a diff does not show. */
  if (Number(rowNew.querySelector("circle")?.getAttribute("cy")) !== WIRE_Y) {
    throw new Error("[turn] the new inbox row is not on the wire's own latitude");
  }

  /* ════════════════════════════════════════════════════════════════════════
     GENERATED DOM
     The three flight routes, four rows of somebody else's mail, and the
     twenty-two characters of the reply. Written from the constants above so
     the markup can never drift from them.
     ════════════════════════════════════════════════════════════════════════ */

  gSend.setAttribute("d", `M ${CHIP_CX} ${WIRE_Y} L ${WIRE_X1} ${WIRE_Y}`);
  gStep.setAttribute("d", `M ${REPLY_TEXT_X} ${REPLY_BASE_Y} L ${STEP_OUT_X} ${REPLY_BASE_Y}`);
  /* The climb, then the wire, then the last 85u into the middle of the chip —
     one continuous route, because the whole point of the beat is that the
     message does not stop between the phone and the engine. The straight run
     lies exactly on #trn-wire (asserted above), so the reader sees the packet
     riding the line it was delivered on, backwards. */
  gBack.setAttribute(
    "d",
    `M ${STEP_OUT_X} ${REPLY_BASE_Y} C 720 ${REPLY_BASE_Y} 700 ${WIRE_Y} ${RETURN_JOIN_X} ${WIRE_Y} L ${CHIP_CX} ${WIRE_Y}`,
  );

  /* The tracker's three stations, on the vertical rail. A tick across the
     rail, the human word beside it, and the platform event name on the row
     below — generated from STATIONS so a station's y is derived from its
     time and can never be typed in wrong. */
  const stationY = (at: number): number => TRACK_Y0 + TRACK_H * (at / TL_END);
  stationsG.replaceChildren();
  const stations = STATIONS.map((st) => {
    const y = stationY(st.at);
    const tick = svgEl("path", {
      class: "trn-stn-tick",
      d: `M ${TRACK_X - TICK_HALF} ${y.toFixed(2)} L ${TRACK_X + TICK_HALF} ${y.toFixed(2)}`,
    });
    const word = svgEl("text", {
      class: "trn-stn-word",
      x: String(STN_TEXT_X),
      y: (y + 4).toFixed(2),
    });
    word.textContent = st.word;
    const event = svgEl("text", {
      class: "trn-stn-event",
      x: String(STN_TEXT_X),
      y: (y + 17).toFixed(2),
    });
    event.textContent = st.event;
    stationsG.append(tick, word, event);
    return { tick, word, event, at: st.at };
  });

  /* The same three stations laid flat, as numbers only — the phone build
     writes them (see FLAT_*). Computed and checked here, at boot, so a
     retimed station or a renamed event that no longer fits the phone's line
     refuses to boot on every device instead of overlapping on one. */
  const monoW = (s: string, size: number): number => s.length * size * MONO_ADVANCE;
  const flatStations = STATIONS.map((st) => {
    const x = FLAT_X0 + (FLAT_X1 - FLAT_X0) * (st.at / TL_END);
    const wordHalf = monoW(st.word, STN_WORD_SIZE) / 2;
    const eventHalf = monoW(st.event, STN_EVENT_SIZE) / 2;
    /* Centred on its tick, then pushed inward until it fits the box. */
    const eventX = Math.min(Math.max(x, FLAT_PAD + eventHalf), FLAT_W - FLAT_PAD - eventHalf);
    return { x, wordHalf, eventX, eventHalf };
  });
  for (const [i, f] of flatStations.entries()) {
    const name = STATIONS[i]!.word;
    if (f.x - f.wordHalf < FLAT_PAD || f.x + f.wordHalf > FLAT_W - FLAT_PAD) {
      throw new Error(`[turn] the flat tracker's "${name}" runs off the phone's line`);
    }
    if (2 * f.eventHalf > FLAT_W - 2 * FLAT_PAD) {
      throw new Error(`[turn] the flat tracker's event line for "${name}" is wider than the line`);
    }
    /* Pushed inward, but never off its own station: the tick stays under the
       words it names. */
    if (f.x < f.eventX - f.eventHalf || f.x > f.eventX + f.eventHalf) {
      throw new Error(`[turn] the flat tracker's event line for "${name}" has left its station`);
    }
    const prev = flatStations[i - 1];
    if (prev && f.x - f.wordHalf - (prev.x + prev.wordHalf) < FLAT_WORD_GAP) {
      throw new Error(`[turn] the flat tracker's "${name}" crowds the word before it`);
    }
  }

  /* The queue's ruling. Generated so the cell pitch lives in exactly one
     place — the same split scene 2 makes with QUEUE_SLOT, and the reason the
     dock assert above can be trusted. Interior dividers only: the box's own
     walls are the first and last. */
  for (let i = 1; i < MINI_Q_CELLS; i++) {
    const x = MINI_Q_X + i * MINI_CELL;
    miniSlots.appendChild(svgEl("path", { d: `M ${x} ${MINI_Q_Y} L ${x} ${MINI_Q_Y + MINI_Q_H}` }));
  }

  /* Four rows of mail the reader is not meant to read. Same anatomy as the one
     they are — avatar, sender, subject, time — with the words replaced by
     bars, which is what "there was already mail in here" looks like without
     inventing five more sentences of copy nobody will read. */
  for (const [i, bars] of ROW_BARS.entries()) {
    const cy = WIRE_Y + (i + 1) * ROW_PITCH;
    rowsG.append(
      svgEl("circle", { class: "trn-ui-line", cx: ROW_AVATAR_X, cy, r: 9 }),
      svgEl("rect", {
        class: "trn-ui-fill",
        x: ROW_TEXT_X,
        y: cy - 16,
        width: bars[0],
        height: 6,
        rx: 2,
      }),
      svgEl("rect", {
        class: "trn-ui-fill",
        x: ROW_TEXT_X,
        y: cy + 4,
        width: bars[1],
        height: 6,
        rx: 2,
      }),
      svgEl("rect", { class: "trn-ui-fill", x: ROW_TIME_X, y: cy - 15, width: 14, height: 5, rx: 2 }),
    );
  }

  const chars = Array.from(REPLY_TEXT, (ch, i) => {
    const t = svgEl("text", {
      class: "trn-char",
      x: (REPLY_TEXT_X + i * CHAR_W).toFixed(2),
      y: REPLY_BASE_Y,
    });
    t.textContent = ch;
    charsG.appendChild(t);
    return t;
  });

  /** The two packets. One is ours going out and is green; one is the user's
   *  coming back and is neutral ink. That is the rationing law being made into
   *  the plot of a scene rather than obeyed by it (BRAND §2). */
  const dotOut = svgEl("circle", { class: "trn-dot trn-dot-out", cx: 0, cy: 0, r: DOT_R });
  const dotIn = svgEl("circle", { class: "trn-dot trn-dot-in", cx: 0, cy: 0, r: DOT_R });
  dotsG.append(dotOut, dotIn);

  /* ── the pristine clone ────────────────────────────────────────────────
     Captured now: the composition is complete and no gsap.set has touched it,
     so this node IS the scrub's final frame. Ids stripped, packets removed.
     The reply's characters are in it but at rest opacity 0, exactly as the
     finished frame has them; the two still figures that need to show the
     words turn them back on by data-phase (see .trn-char in styles.css). */
  const pristine = svg.cloneNode(true) as SVGSVGElement;
  pristine.removeAttribute("id");
  for (const el of Array.from(pristine.querySelectorAll("[id]"))) el.removeAttribute("id");
  pristine.querySelector(".trn-l-dots")?.replaceChildren();
  /* The glass never appears in a still figure. A narrator caption cropped to a
     240u window would be three words of a sentence lying across a diagram;
     the still carries these three lines as text in the cards instead. */
  pristine.querySelector(".trn-l-glass")?.remove();

  /** Everything traced rather than faded — the four boxes that are STRUCTURE.
   *  Nothing inside the screen is traced: an app does not draw itself line by
   *  line, it comes on. */
  const strokeParts: SVGGeometryElement[] = [chip, wire, phone, screen, doorWire, doorHead];
  /** The boxes whose fill comes up behind their own outline, so each is a line
   *  before it is a surface. */
  const boxRects: SVGRectElement[] = [chip, phone, screen];
  /** Everything that only ever fades. The two screen states are single
   *  elements here on purpose: an app bar that faded in six pieces would be
   *  six events, and the phone coming on is one. `rowsG` and `rowNew` carry
   *  their own opacity INSIDE the inbox group because they arrive at different
   *  moments than the chrome around them does. */
  const fadeParts: SVGElement[] = [
    chipLabel,
    /* The miniature is ONE fade, not eleven: a machine glimpsed inside a
       window either is there or is not, and tracing it line by line at 1/7
       scale would be eleven events nobody can follow. */
    mini,
    markIn,
    stampIn,
    tease,
    ...receipts,
    cueArrive,
    cueReturn,
    phoneLabel,
    chrome,
    inbox,
    rowsG,
    rowNew,
    thread,
    replyHint,
    send,
    evtD,
    evtR,
    evtQ,
    ...caps.map((c) => c.text),
    ...stations.map((st) => st.event),
  ];

  /* ── the camera ──────────────────────────────────────────────────────────
     Three numbers — zoom, and the scene point to centre — tweened as a plain
     object and written out as one transform attribute. Not as gsap `scale`/
     `x`/`y` on the group, and that is load-bearing: gsap resolves an SVG
     element's transform origin against its own bbox unless told otherwise,
     re-derives it whenever the transform cache is rebuilt, and compensates
     when it thinks the origin moved. A camera whose pivot silently becomes
     "wherever the drawing happens to be widest" drifts a little further off
     with every keyframe. Owning the matrix costs one setAttribute per frame
     and cannot be wrong. (Identical to #eng-cam, deliberately.)

     The mapping is: scene point p renders at z·p + t, and t is chosen so that
     (fx,fy) lands on the frame centre. */
  const camState = { z: CAM_START.z, fx: CAM_START.fx, fy: CAM_START.fy };

  /* Which film the camera is shooting: the desktop's table and frame centre,
     or the phone's. Chosen by buildScrub every time it runs, so a context
     that builds after a phone one can never inherit the phone's numbers. */
  const DESKTOP_VIEW: TrnCamView = { start: CAM_START, keys: CAM, cx: FRAME_CX, cy: FRAME_CY };
  const PHONE_CLOSE_VIEW: TrnCamView = {
    start: CAM_PHONE_START,
    keys: CAM_PHONE,
    cx: PHONE_CAM_CX,
    cy: PHONE_CAM_CY,
  };
  let camView = DESKTOP_VIEW;

  function applyCam(): void {
    const { z, fx, fy } = camState;
    cam.setAttribute(
      "transform",
      `translate(${(camView.cx - z * fx).toFixed(3)} ${(camView.cy - z * fy).toFixed(3)}) scale(${z.toFixed(5)})`,
    );
  }

  /* ════════════════════════════════════════════════════════════════════════
     REST STATE — the inverse of the stylesheet
     ════════════════════════════════════════════════════════════════════════ */

  function restState(): void {
    gsap.set(pin, { opacity: 0 });
    /* The tracker's rail is permanent furniture; its FILL rests at nothing,
       which is the same zero-length drawSVG case the caption rules are in. */
    gsap.set(trackFill, { drawSVG: "0% 0%" });
    gsap.set(trackRail, { opacity: 1 });
    /* Every station unlit. The stylesheet already paints them this way, but
       the scrub tweens both inks, so rest owes an explicit inverse for both. */
    gsap.set(
      stations.map((st) => st.tick),
      { stroke: COLOR.hairlineStrong },
    );
    gsap.set(
      stations.map((st) => st.word),
      { fill: COLOR.textFaint },
    );
    /* Fully standing at rest — the pin's entry fade is its only entrance. */
    gsap.set(title, { opacity: 1, y: 0, scaleX: 1, transformOrigin: "0% 50%" });
    gsap.set(strokeParts, { drawSVG: "0% 0%" });
    gsap.set(boxRects, { fillOpacity: 0 });
    /* The one box that ever acknowledges anything, put back to the ink the
       stylesheet paints it in. The phone is not in this list any more: its
       arrival is a buzz now, and rest state only owes an inverse for things
       the scrub actually changes. */
    gsap.set(chip, { stroke: COLOR.hairlineStrong });
    gsap.set(fadeParts, { opacity: 0 });
    gsap.set(chars, { opacity: 0 });
    /* The placeholder list rests ONE PITCH HIGHER than it is authored, so the
       arrival can drop it into place. The finished frame is where the markup
       puts it; this is the inverse, same as every other rule here. */
    gsap.set(rowsG, { y: -ROW_PITCH });
    /* The collapse pivots on the head of the sentence — the reply contracts
       back to where it started being written, which is where the dot appears.
       A BBOX origin rather than svgOrigin, and that is deliberate: this group
       lives inside the camera, and a global-space origin under an ancestor
       transform is a question with two defensible answers. The glyphs never
       move, so the bbox never moves, so re-derivation is harmless. Same
       construction scene 2 uses for everything inside #eng-cam. */
    gsap.set(charsG, { scale: 1, transformOrigin: "0% 50%" });
    gsap.set(cursor, { opacity: 0, x: 0 });
    gsap.set(send, { scale: 1, transformOrigin: "50% 50%" });
    /* The device stands still and square until something arrives for it. */
    gsap.set(buzz, { rotation: 0, transformOrigin: "50% 50%" });
    /* The glass. Its own layer opacity is what the stylesheet uses to keep the
       captions out of the finished frame, so the scrub has to raise it once
       and then work in the caption groups underneath. Each rule rests
       collapsed onto its own middle — the one drawSVG range other than 0 and
       100 that means the same number in screen space and user space. */
    gsap.set(glass, { opacity: 1 });
    gsap.set(
      caps.map((c) => c.rule),
      { drawSVG: "50% 50%" },
    );
    gsap.set(
      caps.map((c) => c.text),
      { y: CAP_RISE, scaleX: CAP_TRACK, transformOrigin: "0% 50%" },
    );
    /* Packets parked where their own journey starts rather than at the scene
       origin — same insurance as scene 2. A circle authored at 0,0 sits in the
       viewBox's corner until something moves it, so the failure mode of a beat
       that forgets to place one is a dot floating over the drawing; parked,
       the same mistake puts it on its own route. */
    gsap.set(dotOut, {
      opacity: 0,
      fill: COLOR.greenDim,
      scale: 1,
      x: CHIP_CX,
      y: WIRE_Y,
      transformOrigin: "50% 50%",
    });
    gsap.set(dotIn, {
      opacity: 0,
      scale: 1,
      x: REPLY_TEXT_X,
      y: REPLY_BASE_Y,
      transformOrigin: "50% 50%",
    });
    camState.z = camView.start.z;
    camState.fx = camView.start.fx;
    camState.fy = camView.start.fy;
    applyCam();
  }

  /* ════════════════════════════════════════════════════════════════════════
     THE STILL STATE  (< 768px, and prefers-reduced-motion)
     Same information, delivered by layout instead of by time (DESIGN §3).
     ════════════════════════════════════════════════════════════════════════ */

  function buildStill(reduced: boolean): () => void {
    const frag = doc.createDocumentFragment();

    /* `phase` decides which screen the phone is showing and whether the reply
       is typed into it — two things that are true at different moments and
       cannot both be true in one frame (see .trn-screen-inbox and .trn-char in
       styles.css). Everything else in every figure is the finished frame. */
    function figure(box: string, phase: string): HTMLElement {
      const wrap = doc.createElement("div");
      wrap.className = "trn-card-figure";
      wrap.dataset["phase"] = phase;
      const clone = pristine.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("viewBox", box);
      // As tall as its own window is deep, so nothing letterboxes.
      const n = box.split(" ");
      clone.style.aspectRatio = `${n[2]} / ${n[3]}`;
      wrap.appendChild(clone);
      return wrap;
    }

    /* Kicker, then what happened, then — where the beat has one — what it
       meant, the third line being the sentence the glass says over this beat
       in the scrubbed version. An empty glass line means the beat has no
       narrator (the typing), and the card gets no third voice either. */
    /* The scene's name, once, at the head of the block — the stills had only a
       lede, which named the argument but not the scene. Same two lines the
       glass carries, in HTML because a still has no glass. */
    function stillTitle(): HTMLElement {
      const wrap = doc.createElement("div");
      wrap.className = "trn-still-title";
      const k = doc.createElement("span");
      k.className = "eng-kicker";
      k.textContent = TITLE_KICKER;
      const h = doc.createElement("p");
      h.className = "trn-still-head";
      h.textContent = TITLE_HEAD;
      wrap.append(k, h);
      return wrap;
    }

    function block(kicker: string, text: string, glassLine: string, event: string): HTMLElement {
      const el = doc.createElement("div");
      el.className = "eng-card";
      const k = doc.createElement("span");
      k.className = "eng-kicker";
      k.textContent = kicker;
      const p = doc.createElement("p");
      p.className = "eng-caption";
      p.textContent = text;
      el.append(k, p);
      if (glassLine) {
        const g = doc.createElement("p");
        g.className = "trn-still-glass";
        g.textContent = glassLine;
        el.appendChild(g);
      }
      /* The platform event this beat fires — the same string the tracker's
         station shows in the scrubbed version. The tracker itself has no place
         in a still (it is progress through a scroll that does not exist), but
         the event names are developer-facing bait and have to survive the
         fallback, so they ride the card their beat owns. */
      const e = doc.createElement("p");
      e.className = "trn-still-event";
      e.textContent = event;
      el.appendChild(e);
      return el;
    }

    if (reduced) {
      /* The finished frame whole, then the argument as a list — and the first
         two captions carry their own close-ups, because at 1200u wide the
         phone's 12u screen type is 7px and the two things a reduced-motion
         reader MUST still receive are what the notification said and what the
         human typed back (DESIGN §3). The turn needs no close-up: the chip,
         the mark and the stamp are 15u and legible in the whole frame. */
      frag.appendChild(stillTitle());
      const lede = doc.createElement("p");
      lede.className = "eng-still-lede";
      lede.textContent = "The user replies, and the reply comes back in.";
      frag.append(lede, figure(STILL_WHOLE, "all"));
      for (const [i, v] of STILL_VIEW.entries()) {
        const el = block(v.kicker, v.text, v.glass, STATIONS[i]!.event);
        if (v.phase !== "turn") for (const b of v.boxes) el.appendChild(figure(b, v.phase));
        frag.appendChild(el);
      }
    } else {
      frag.appendChild(stillTitle());
      /* One card per beat, each a close-up: the whole 1030u composition on a
         phone is three illegible mono labels. */
      for (const [i, v] of STILL_VIEW.entries()) {
        const el = block(v.kicker, v.text, v.glass, STATIONS[i]!.event);
        /* One or two windows: a beat whose mechanism does not fit one legible
           crop is drawn as two stacked, each one whole. */
        for (const b of v.boxes) el.appendChild(figure(b, v.phase));
        frag.appendChild(el);
      }
    }

    still.replaceChildren(frag);
    still.hidden = false;
    pin.hidden = true;

    return () => {
      still.replaceChildren();
      still.hidden = true;
      pin.hidden = false;
    };
  }

  /* ════════════════════════════════════════════════════════════════════════
     THE BRIDGE  —  the narrative hinge, free scroll, never pinned
     Two lines, revealed on a scrub as the section rises. The second line is
     the claim the rest of the site is built on, so it arrives after the first
     has been read rather than with it.
     ════════════════════════════════════════════════════════════════════════ */

  function buildBridge(): void {
    gsap.set(bridgeLines, { opacity: 0, y: 22 });
    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: {
        trigger: ".bridge",
        start: "top 82%",
        end: "top 34%",
        scrub: true,
      },
    });
    bridgeLines.forEach((line, i) => {
      tl.fromTo(
        line,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 1, immediateRender: false },
        i * 0.45,
      );
    });
  }

  /* ════════════════════════════════════════════════════════════════════════
     THE SCRUB
     ════════════════════════════════════════════════════════════════════════ */

  /* `cut` is absent on the laptop, and the laptop's build is exactly what it
     was: every phone-only write sits behind it and is undone by the ledger
     returned from here, which gsap.matchMedia runs on the way out. */
  function buildScrub(cut?: "close"): (() => void) | undefined {
    camView = cut ? PHONE_CLOSE_VIEW : DESKTOP_VIEW;
    const ledger = cut ? domLedger() : null;
    if (cut && ledger) {
      /* The CSS's hook for the one-column pin and the portrait stage. The
         camera's own attribute is in the ledger too: applyCam rewrites it
         every frame, and the authored identity is what the markup (and every
         still clone) says the wide shot is. */
      ledger.attr(pin, "data-phone-view", cut);
      ledger.attr(cam, "transform", cam.getAttribute("transform") ?? "");
      /* The tracker lies flat on a phone (FLAT_*). Before restState, so
         the fill's drawSVG measures the flat line, not the vertical one. */
      const flatLine = `M ${FLAT_X0} ${FLAT_Y} L ${FLAT_X1} ${FLAT_Y}`;
      ledger.attr(tracker, "viewBox", `0 0 ${FLAT_W} ${FLAT_H}`);
      ledger.attr(trackRail, "d", flatLine);
      ledger.attr(trackFill, "d", flatLine);
      for (const [i, st] of stations.entries()) {
        const f = flatStations[i]!;
        const x = f.x.toFixed(2);
        ledger.attr(st.tick, "d", `M ${x} ${FLAT_Y - TICK_HALF} L ${x} ${FLAT_Y + TICK_HALF}`);
        ledger.attr(st.word, "x", x);
        ledger.attr(st.word, "y", String(FLAT_WORD_Y));
        ledger.attr(st.word, "text-anchor", "middle");
        ledger.attr(st.event, "x", f.eventX.toFixed(2));
        ledger.attr(st.event, "y", String(FLAT_EVENT_Y));
        ledger.attr(st.event, "text-anchor", "middle");
      }
      ledger.attr(svg, "viewBox", `0 0 ${PHONE_FRAME_W} ${PHONE_FRAME_H}`);
      ledger.attr(svg, "preserveAspectRatio", "xMidYMid meet");
      /* The frame's proportions, for the stage CSS that sizes the svg to
         exactly this frame: a box wider than 470:760 would show world the
         camera table never framed (a phone sliced at the edge). */
      ledger.prop(pin, "--phone-frame-w", String(PHONE_FRAME_W));
      ledger.prop(pin, "--phone-frame-h", String(PHONE_FRAME_H));
      ledger.attr(glass, "transform", `translate(${PHONE_GLASS_DX} ${PHONE_GLASS_DY})`);
      /* Where the door's arrowhead ends up, for the bridge under this scene:
         its wire starts there (agents.ts). A boot-time rect of the arrowhead
         is the OPENING frame's, and the phone camera does not end on the
         frame it starts on. So the last key's mapping, published in frame
         units (this svg's viewBox), the head's box centre like the laptop's. */
      const endKey = CAM_PHONE[CAM_PHONE.length - 1]!;
      const hb = doorHead.getBBox();
      const hx = PHONE_CAM_CX + endKey.z * (hb.x + hb.width / 2 - endKey.fx);
      const hy = PHONE_CAM_CY + endKey.z * (hb.y + hb.height / 2 - endKey.fy);
      ledger.attr(pin, "data-door-head", `${hx.toFixed(2)} ${hy.toFixed(2)}`);
    }

    restState();

    /* The scene materialises on the way in, on its own trigger — the pinned
       timeline does not start until the section is already at the top. */
    gsap.fromTo(
      pin,
      { opacity: 0 },
      {
        opacity: 1,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top 85%", end: "top 12%", scrub: true },
      },
    );

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      /* The camera's three numbers are tweened; this is what paints them. A
         pure function of camState, so it is as rewindable as the tweens are. */
      onUpdate: applyCam,
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: `+=${PIN_HEIGHTS * 100}%`,
        pin,
        pinSpacing: true,
        anticipatePin: SCENE_ANTICIPATE_PIN,
        scrub: SCRUB,
        /* false, deliberately (profiled): every tween here is an explicit-
           constant fromTo in viewBox units, so invalidation re-parses the
           same numbers -- while costing a full re-init of every aligned
           motionPath tween per refresh, each one forcing layout of a
           five-SVG page. It was half of a multi-second boot. */
        invalidateOnRefresh: false,
      },
    });

    /* ── the helpers every beat is built from ───────────────────────────
       All fromTo with immediateRender:false, so the timeline can be rendered
       at any progress, in any order, and every element knows both ends of
       every tween it is in. Same five as engine.ts, minus the ones this scene
       has no use for. */

    function ft(t: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, at: number): void {
      tl.fromTo(t, from, { ...to, immediateRender: false }, at);
    }

    const fadeIn = (t: gsap.TweenTarget, at: number, dur = 1.2): void =>
      ft(t, { opacity: 0 }, { opacity: 1, duration: dur }, at);

    const fadeOut = (t: gsap.TweenTarget, at: number, dur = 1.2): void =>
      ft(t, { opacity: 1 }, { opacity: 0, duration: dur }, at);

    const draw = (t: gsap.TweenTarget, at: number, dur: number): void =>
      ft(t, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: dur, ease: "power2.out" }, at);

    /** A box: outline traced, fill brought up behind it at the halfway mark so
     *  the rectangle is a line before it is a surface. */
    const drawBox = (t: gsap.TweenTarget, at: number, dur: number): void => {
      draw(t, at, dur);
      ft(t, { fillOpacity: 0 }, { fillOpacity: 1, duration: dur * 0.8 }, at + dur * 0.45);
    };

    /** A packet running a route. Every packet in this file is authored at
     *  cx/cy 0 in its path's own coordinate space, so the path's absolute
     *  coordinates centre it on the stroke directly — `align` (which would
     *  compute the same thing via a forced-reflow getGlobalMatrix per init;
     *  profiled as the page's whole build cost) is deliberately absent. */
    function run(dot: Element, path: SVGPathElement, at: number, dur: number, ease = "none"): void {
      tl.to(
        dot,
        {
/* No `align` — measured out (profiled root cause of multi-second scene
             builds): align calls getGlobalMatrix per tween INIT, forcing a
             full-document reflow each time, to compute a matrix that is the
             IDENTITY here — every packet is a circle authored at cx/cy 0 in
             the same coordinate space as its path (the invariant this file
             already documents), so the path's own absolute coordinates land
             the centre on the stroke with zero matrix work. */
          motionPath: { path },
          duration: dur,
          ease,
          immediateRender: false,
        },
        at,
      );
    }

    /** The pop-settle. Two power2 tweens on a scale, never an elastic ease —
     *  the one sanctioned overshoot on this site (DESIGN §3). */
    const pop = (dot: Element, at: number, to: number): void => {
      ft(dot, { scale: 1 }, { scale: to, duration: 0.26, ease: "power2.out" }, at);
      ft(dot, { scale: to }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, at + 0.26);
    };

    /** A box acknowledging something that just landed on it: its stroke lifts
     *  to `ink` and settles back to `rest`. A moment, never a state — which is
     *  the only reason a green border is allowed to exist at all (BRAND §2).
     *  `rest` is passed rather than assumed, because the two boxes that do this
     *  sit on two different steps of the ladder. */
    const ack = (box: Element, at: number, ink: string, rest: string): void => {
      ft(box, { stroke: rest }, { stroke: ink, duration: 0.2, ease: "power2.out" }, at);
      ft(box, { stroke: ink }, { stroke: rest, duration: 1.8 }, at + 0.6);
    };

    /** A receipt state arriving. One notch brighter than it rests, settling
     *  back over 1.3 units — scene 2's stamp emphasis. A status line that
     *  simply appeared would be new words; this is a change of state. */
    const stampState = (el: Element, at: number): void => {
      fadeIn(el, at, 0.6);
      ft(el, { fill: COLOR.text }, { fill: COLOR.textDim, duration: RCP_SETTLE }, at + 0.2);
    };

    /** A caption on the glass: a rule drawn out from its own middle, then the
     *  sentence rising under it with its tracking settling. Out is a dip and a
     *  fade, and the rule collapses back the way it came. Every value explicit
     *  at both ends, so scrubbing back takes the caption apart in the order it
     *  was built. */
    const caption = (i: number, at: number, out: number): void => {
      const c = caps[i]!;
      ft(c.rule, { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: CAP_RULE_IN, ease: "power2.out" }, at);
      ft(
        c.text,
        { opacity: 0, y: CAP_RISE, scaleX: CAP_TRACK },
        { opacity: 1, y: 0, scaleX: 1, duration: CAP_TEXT_IN, ease: "power2.out", transformOrigin: "0% 50%" },
        at + 0.25,
      );
      ft(
        c.text,
        { opacity: 1, y: 0 },
        { opacity: 0, y: CAP_DIP, duration: CAP_TEXT_OUT, ease: "power2.in", transformOrigin: "0% 50%" },
        out,
      );
      ft(c.rule, { drawSVG: "0% 100%" }, { drawSVG: "50% 50%", duration: CAP_RULE_OUT, ease: "power2.in" }, out + 0.2);
    };

    /* The rail column has no timeline entrance — title and rail are part of
       the pin's furniture and arrive with its entry fade (user call), so the
       scene is named before its first drawn stroke. */

    /* How much of the pin is left. A pinned section takes the scrollbar away
       from the reader; this hands the information back — and now it hands back
       three more things with it. One drawSVG over the whole timeline, so the
       fill's head is literally the scrub position on the rail. */
    ft(trackFill, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: TL_END }, 0);

    /* Each station lights when its own beat lands: the tick climbs to full
       ink, the word with it, and the platform event that fires at that instant
       fades in underneath. The event hands over to the next station's rather
       than accumulating — see STATIONS for why that is arithmetic. */
    stations.forEach((st, i) => {
      ft(st.tick, { stroke: COLOR.hairlineStrong }, { stroke: COLOR.text, duration: STN_LIGHT }, st.at);
      ft(st.word, { fill: COLOR.textFaint }, { fill: COLOR.text, duration: STN_LIGHT }, st.at);
      fadeIn(st.event, st.at + 0.2, STN_EVENT_IN);
      const next = stations[i + 1];
      if (next) fadeOut(st.event, next.at - STN_EVENT_OUT + 0.2, STN_EVENT_OUT);
    });

    /* The sentences on the glass. Written here as one block rather than
       scattered through the beats they belong to, because they are one voice
       and a reader of this file should be able to see the whole of what the
       narrator says without reading the whole scene. */
    CAPS.forEach((c, i) => caption(i, c.at, c.out));

    /* ── the camera ──────────────────────────────────────────────────────
       Every keyframe is an explicit fromTo off the previous one, so the frame
       is a pure function of timeline position: scrub back and it lands on the
       wide shot exactly, not near it. */
    {
      let prev = camView.start;
      for (const k of camView.keys) {
        ft(
          camState,
          { z: prev.z, fx: prev.fx, fy: prev.fy },
          /* CAM sets no ease, so the laptop keeps the house curve on every
             key; a phone key that rides a mover carries that mover's. */
          { z: k.z, fx: k.fx, fy: k.fy, duration: k.dur, ease: k.ease ?? "power2.inOut" },
          k.at,
        );
        prev = k;
      }
    }

    /* ── BEAT 1 · the delivery ───────────────────────────────────────────
       The anatomy assembles left to right, in the order a message travels it:
       the machine, then the road, then the thing at the end of it. The phone
       then comes ON rather than being drawn — glass, chrome, app, contents —
       because a device powering up is not a device being sketched. */
    drawBox(chip, B1_CHIP, 2.4);
    fadeIn(chipLabel, B1_CHIP + 1.2, 1.1);
    /* The machine comes up inside its own box, a beat after the box closes —
       the reader gets the silhouette, and then sees there is something in it.
       Simultaneous, the two read as one busy rectangle. */
    fadeIn(mini, B1_CHIP + 2.0, 1.3);
    draw(wire, B1_WIRE, 2.8);
    drawBox(phone, B1_PHONE, 4.0);
    fadeIn(phoneLabel, B1_PHONE + 2.2, 1.2);
    drawBox(screen, B1_SCREEN, 2.6);
    fadeIn(chrome, B1_CHROME, 1.2);
    fadeIn(inbox, B1_APP, 1.4);
    fadeIn(rowsG, B1_ROWS, 1.2);

    fadeIn(dotOut, B1_FLY - 0.4, 0.5);
    run(dotOut, gSend, B1_FLY, B1_FLY_DUR, "power1.inOut");

    /* The delivery. Dim green to full green at the instant of arrival — a
       packet that was born green has nothing left to say when it lands — and
       it is the ONLY green in the scene, in either direction. */
    ft(dotOut, { fill: COLOR.greenDim }, { fill: COLOR.green, duration: 0.14 }, B1_LAND);
    pop(dotOut, B1_LAND, 1.45);
    fadeOut(dotOut, B1_LAND + 0.7, 0.8);

    /* The phone used to acknowledge with a green edge here, and it is gone.
       Two reasons, and the first one is the law. A 494u silhouette lit in
       --green-dim is the largest green shape on the site — larger than the one
       CTA at the bottom of the page — and BRAND §2 rations green precisely so
       that a delivery has somewhere to go. It was defensible as a transient
       moment when the phone was a 100u card; at full height, with the whole
       device in frame at this camera, it is the page shouting.

       The second reason is that it is now redundant. A phone that receives
       mail BUZZES — the device's reaction is the buzz below, the row landing,
       and the receipt. Acknowledgment by motion instead of by colour is the
       better sentence anyway, and it leaves the packet's landing pop as the
       only green in the scene, in either direction. */

    /* THE ARRIVAL. The list of somebody else's mail drops one full row and
       ours takes the slot at the top — the packet does not become a label
       beside the phone, it becomes a line in a real inbox. The drop and the
       fade are one gesture, 0.15 apart, because a row that appeared and THEN
       pushed the others down would be two events. */
    ft(rowsG, { y: -ROW_PITCH }, { y: 0, duration: 1.1, ease: "power2.out" }, B1_ARRIVE);
    fadeIn(rowNew, B1_ARRIVE + 0.15, 1.2);

    /* AND THE PHONE BUZZES. The hero's bell is a real damped oscillator; this
       is the same idea authored as keyframes because a scrub has no memory to
       integrate with. One kick, then five reversals each 0.7 of the last,
       ending at exactly zero — so a reader who scrolls back finds the device
       square again rather than a degree off true. */
    {
      let a = BUZZ_PEAK;
      let at = B1_ARRIVE;
      ft(
        buzz,
        { rotation: 0 },
        { rotation: a, duration: BUZZ_IN, ease: "power2.out", transformOrigin: "50% 50%" },
        at,
      );
      at += BUZZ_IN;
      for (let i = 1; i <= BUZZ_SWINGS; i++) {
        const next = i === BUZZ_SWINGS ? 0 : -a * BUZZ_DECAY;
        ft(
          buzz,
          { rotation: a },
          { rotation: next, duration: BUZZ_STEP, ease: "power1.inOut", transformOrigin: "50% 50%" },
          at,
        );
        a = next;
        at += BUZZ_STEP;
      }
    }

    /* Our note about their surface, and it lands after the row it is about:
       read before the arrival it would be a promise. The human sentence
       follows the machine receipt rather than leading it — the reader should
       see the thing happen, then be told the receipt, then be told what the
       receipt means. */
    stampState(receipts[0]!, RCP_DELIVERED);
    fadeIn(cueArrive, B1_ARRIVE + 3.2, 1.3);

    /* ── BEAT 2 · the reply ──────────────────────────────────────────────
       The camera pushes in (above), the screen changes underneath it, and then
       nothing in the frame moves except twenty-two characters.

       The screen change is a crossfade between two groups that both exist in
       the markup — the inbox out, the thread in, overlapping by 0.8 units so
       the phone is never blank. Mutating the DOM instead would be a change
       that cannot be scrubbed backwards. */
    fadeOut(inbox, B2_SWAP, 1.6);
    fadeIn(thread, B2_SWAP + 0.8, 1.6);
    /* The arrival's cue goes with the inbox it was about. Two beats later it
       would be a caption for something off screen. */
    fadeOut(cueArrive, B2_SWAP, 1.2);
    /* The delivery's event line arrives just after the receipt it annotates,
       and leaves with the inbox — same lifetime as the arrival cue, because
       it names the same moment. */
    fadeIn(evtD, RCP_DELIVERED + 0.5, 1.0);
    fadeOut(evtD, B2_SWAP, 1.2);
    fadeIn(replyHint, B2_SWAP + 1.6, 1.0);

    /* Tapping the mail IS opening it, so the screen change and the receipt's
       second state are the same event rather than two things that happen to
       be near each other. The old state leaves as the new one arrives. */
    fadeOut(receipts[0]!, RCP_OPENED - 0.4, RCP_SWAP_FADE);
    stampState(receipts[1]!, RCP_OPENED);

    /* The hint leaves and the cursor arrives, in that order: a field says
       "Reply" right up until somebody is standing in it. */
    fadeOut(replyHint, B2_HINT_OUT, B2_HINT_FADE);
    fadeIn(cursor, B2_CURSOR, 0.8);

    chars.forEach((ch, i) => {
      const at = TYPE_T0 + i * CHAR_STEP;
      fadeIn(ch, at, CHAR_FADE);
      /* The cursor is one discrete step per character, authored as its own
         short tween rather than as a stepped ease: a fromTo pair per step is
         exact at both ends under a reverse scrub, and it means the cursor and
         the glyph it follows are written on the same line of code and can
         never drift apart. */
      ft(cursor, { x: i * CHAR_W }, { x: (i + 1) * CHAR_W, duration: 0.06 }, at);
    });

    /* The sentence is finished, so the thing that sends it appears. Not
       before: a send button beside an empty field is a control, and this is a
       moment. */
    fadeIn(send, B2_SEND_IN, 0.9);

    /* ── BEAT 3 · the reversal ───────────────────────────────────────────
       THE PRESS, and everything after it is a consequence. A quick dip about
       the glyph's own centre — 0.18 down under power2.in, 0.26 back under
       power2.out, which is DESIGN §3's press-feedback curve and the same
       gesture every button on this site makes at :active. */
    ft(
      send,
      { scale: 1 },
      { scale: 0.82, duration: B3_PRESS_DOWN, ease: "power2.in", transformOrigin: "50% 50%" },
      B3_PRESS,
    );
    ft(
      send,
      { scale: 0.82 },
      { scale: 1, duration: B3_PRESS_UP, ease: "power2.out", transformOrigin: "50% 50%" },
      B3_PRESS + B3_PRESS_DOWN,
    );
    /* The receipt's third state arrives with the press, not with the landing:
       "replied" is true the instant the user sends, and everything after it is
       the engine's problem. */
    fadeOut(receipts[1]!, RCP_REPLIED - 0.4, RCP_SWAP_FADE);
    stampState(receipts[2]!, RCP_REPLIED);
    /* The accept's event line, under the receipt whose moment it is. It leaves
       once the dot has landed and the story has moved to the chip — at the
       wide ending the phone side keeps only its receipt, or the frame's two
       corners would both be talking at once. */
    fadeIn(evtR, RCP_REPLIED + 0.4, 1.0);
    fadeOut(evtR, B3_LAND + 0.8, 1.2);
    /* And the glyph goes with the words it sent. */
    fadeOut(send, B3_COLLAPSE + 0.2, 0.8);

    /* Note for note the dedupe dissolve from scene 2 — shrink under power2.in,
       fade — because it is the same kind of claim: this text stops being text
       and becomes one thing the engine can carry. It begins 0.3 units after
       the press, which is what makes the press its cause rather than its
       neighbour. */
    ft(
      charsG,
      { scale: 1 },
      /* transformOrigin restated on the tween as well as in restState: gsap
         re-derives an SVG element's origin whenever it rebuilds the transform
         cache, and a collapse that silently re-pivots to the middle of the
         sentence is a collapse toward a point no dot ever appears at. */
      { scale: 0.55, duration: 1.3, ease: "power2.in", transformOrigin: "0% 50%" },
      B3_COLLAPSE,
    );
    fadeOut(chars, B3_COLLAPSE, 0.9);
    fadeOut(cursor, B3_COLLAPSE, 0.5);
    /* The field goes back to saying what an empty field says. It is also what
       the finished frame has in it, so this tween is the one that leaves the
       scene where the stylesheet already had it. */
    fadeIn(replyHint, B3_COLLAPSE + 1.4, 1.0);
    fadeIn(dotIn, B3_COLLAPSE + 0.6, 0.5);

    /* Out through the phone's left wall, and then STOP. The pause is not a gap
       in the storyboard; it is the beat the whole scene turns on — and the
       camera opens up behind the stopped dot (CAM's last keyframe), so the
       reader learns how far it has to go at the exact moment it decides. */
    run(dotIn, gStep, B3_STEP, B3_STEP_DUR, "power2.out");
    run(dotIn, gBack, B3_COMMIT, B3_RUN_DUR, "power1.inOut");

    /* The one thing the travel cannot say for itself. It arrives as the dot
       joins the line rather than as it leaves the phone, so the reader is
       looking at the wire when they are told which wire it is — and it stays,
       because it names the route and not the moment. */
    fadeIn(cueReturn, B3_COMMIT + 1.6, 1.3);

    /* The engine hears it. NEUTRAL ink and no green anywhere in this beat:
       green is a message of ours arriving, and this one is the user's. */
    pop(dotIn, B3_LAND, 1.35);
    ack(chip, B3_LAND, COLOR.text, COLOR.hairlineStrong);

    /* The traveller goes, the mark it left stays — same handoff as scene 2's
       timeline strip, and for the same reason: what the engine heard has to
       still be on screen for a reader who arrives after the motion, and for a
       reader whose browser never plays it at all. */
    fadeIn(markIn, B3_LAND + 0.5, 0.45);
    fadeOut(dotIn, B3_LAND + 0.8, 0.45);

    /* The cliffhanger, stamped in the engine's own corner. Scene 4 opens on
       what the engine does about it. Nothing fades out after this: the last
       eight units of the scrub are the reader sitting with the final frame. */
    fadeIn(stampIn, B3_LAND + 1.8, 1.5);
    /* The queue's name, between the fact and the door: the dot just took a
       seat in this queue, and this is what that seat is called. Part of the
       final frame — the cliffhanger's technical name. */
    fadeIn(evtQ, B3_LAND + 2.6, 1.3);
    /* And the door out of the scene — drawn, not said: the wire leaves the
       chip's wall, bends into the scroll direction and runs off the bottom of
       the frame, arrowhead landing as it arrives. The hand-off label rides it
       at stamp size. This is the last thing the scene builds, and it points
       at the next one. */
    /* Retimed for the through-wire's continuity (user call): the door used
       to finish ~17 units before the scene ends and then sit frozen through
       the held ending -- a dead arrow the bridge had to apologise for. Now
       the wire GROWS through the hold and the arrowhead lands at the very
       last beat, so the pin releases with the line still alive and the
       bridge continues a motion instead of resuming a corpse. The label
       appears as the wire passes its latitude. */
    /* AFTER the landing, not through it (user catch: an earlier retime used a
       stale landing time and had the door drawing while the dot was still
       flying home). The true order: land 60.4 -> mark seated 60.9 -> stamps
       62.2..63.7 -> ONE quiet beat with the message at rest in its seat ->
       then the door leaves the wall and grows to the frame's edge, arrowhead
       landing at the scene's last breath for the bridge to take over. */
    draw(doorWire, 64.6, 6.8);
    fadeIn(tease, 66.6, 1.3); // mid-descent, as the wire passes its latitude
    draw(doorHead, 71.4, 0.4);

    if (!ledger) return undefined;
    return () => {
      ledger.restore();
      camView = DESKTOP_VIEW;
    };
  }

  /* ════════════════════════════════════════════════════════════════════════
     MEDIA GATING
     One matchMedia owns every choice. The bridge is a fade and works at any
     width, so it is gated on the motion preference alone; the scene itself is
     gated on both, same as scene 2.
     ════════════════════════════════════════════════════════════════════════ */

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => buildBridge());

  mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    buildScrub();
  });

  /* A phone gets the scene itself now, not the still cards (tasks/todo.md
     P0). Same query string the still used, so the two can never both run. */
  mm.add(PHONE_MOTION, () => buildScrub("close"));

  mm.add("(prefers-reduced-motion: reduce)", () => buildStill(true));

  function destroy(): void {
    mm.revert();
  }

  return { destroy };
}
