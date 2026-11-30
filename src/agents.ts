/* ══════════════════════════════════════════════════════════════════════════
   SCENE 4 — AGENTS
   ──────────────────────────────────────────────────────────────────────────
   One composition, pinned, scrubbed over two viewport heights, in four beats
   and NO camera:

     1  THE PICKUP    the wire scene 3 ended on comes down out of the top of
                      the frame and into an agent box — YOUR agent, your model,
                      your prompt. The user's reply rides it in as the same
                      neutral dot that left the last scene, lands on the model,
                      and the box acknowledges in ink. Nothing here is green:
                      this message is the customer's, not one of our deliveries.
     2  THE LOOKUP    two tool calls, in the brain's real order — remember
                      first, then look up. Each is a trace drawn OUT of the box
                      to a card that materialises, and then a result line
                      fading in INSIDE that card. Request as a draw, response
                      as a fade: the same two-part anatomy the real Turn
                      Inspector shows, rather than one round trip animated
                      twice.
     3  THE GUARDRAIL the agent reaches for a third tool and walks into a
                      policy. The card's border goes amber and STOPS, an
                      approval card asks a person, and the person says yes.
                      This is the only amber in the scene and the only pause
                      in it, and they are the same event.
     4  THE ANSWER    the reply the agent writes leaves the machine as a green
                      dot, rides the one road that was drawn in beat 1, and
                      lands in the thread the reader has been looking at the
                      whole time — with a citation, a receipt, the platform
                      event it fires, and the four channels the same agent
                      could have answered on.

   It obeys the same four rules scenes 2 and 3 do — one scrubbed timeline with
   no .set() or .call() in it, every tween a fromTo with immediateRender:false,
   CSS painting the finished frame and restState() inverting it, and
   transform/opacity/stroke/drawSVG only. Two things about this scene are
   worth naming up front:

     · THE CHECKLIST IS THE TRACKER. Scenes 2 and 3 hand the reader back the
       scrollbar a pinned section took away, with a fill that grows. This one
       hands back something better: five claims, listed empty from the first
       frame, each getting a checkmark DRAWN into its box at the instant the
       scene demonstrates it. A tick's moment is data (QUALITIES), asserted
       strictly increasing at boot, and every one of them un-draws on a
       reverse scrub — which is the whole reason it is a drawSVG on a path
       rather than a glyph being swapped in.
     · THERE IS NO CAMERA. Scenes 2 and 3 move the lens because their subject
       is one small thing inside a big drawing. This scene's subject is a
       SEQUENCE, and a camera that visited each card in turn would show three
       close-ups and hide the thread between them. The composition is sized so
       that every string reads at the wide shot instead — which is what fixes
       the frame at 1120 × 600 and the type ladder at 9–13 user units.

   Every path that rests at drawSVG "0% 0%" carries stroke-linecap: butt, and
   this scene is the sharpest case of that law the site has: five checkmarks
   resting at zero length with round caps would paint five filled dots inside
   five empty boxes, which does not read as a bug — it reads as five rows that
   are already checked, on the frame where the scene is still promising them.

   Constants first, with the arithmetic, same as engine.ts and turn.ts.
   ══════════════════════════════════════════════════════════════════════════ */

import { gsap } from "gsap";
import { type CamKey, PHONE_MOTION, domLedger } from "./phone";
import { type Glide, SCENE_ANTICIPATE_PIN, SCENE_SCRUB, glide, lenis } from "./smooth";

/* ══════════════════════════════════════════════════════════════════════════
   TUNING CONSTANTS  —  change these, not the code below
   ══════════════════════════════════════════════════════════════════════════ */

/* ── The scrub window ──────────────────────────────────────────────────────
   SCROLL PER TIMELINE UNIT is 2.0 / 80 = 0.025 viewport heights, which is
   exactly scene 3's density and just above the 0.020 scene 2 settled on. The
   three pinned scenes are read in one continuous scroll and a change of
   density between them reads as the page speeding up, not as a new scene.

   PIN_HEIGHTS began at 2.0 against scene 3's 1.8 (the eight extra units
   itemised below), and later grew to 2.6 when the three camera asides
   landed on the same timeline and the scene read as rushed (user call) --
   the original itemisation still explains the 2.0 floor:

       +3   a third and fourth object (the card stack and the approval card)
            that have to assemble, where scene 3 had two
       +3   the guardrail beat, which is a PAUSE — the one thing in this scene
            that costs scroll precisely because nothing moves during it
       +2   the held ending, which is six units of nothing and is the frame the
            reader is meant to leave the scene on

   Nothing that existed in the storyboard was slowed down to reach it. */
const PIN_HEIGHTS = 3.0; // SETTLED (user call, 2026-08-04): rode 2.0/2.6/2.7/2.8/3.0 -- 3.0 is the keeper
const TL_END = 80;

/** Scrub catch-up, in seconds. Matched to scenes 2 and 3 on purpose — one
 *  value for all five (smooth.ts): 0.55, or a closer follow while the page
 *  glides under Lenis. */
const SCRUB = SCENE_SCRUB;

/* Beat boundaries, in timeline units. The split is 14 / 24 / 22 / 20, and the
   shape of it is the argument: the pickup is short because the reader already
   knows the two objects in it; the lookup is the longest because it happens
   twice and both halves have to be legible; the guardrail is nearly as long
   for the opposite reason — most of it is a machine standing still. */
const BEAT_1 = 0;
const BEAT_2 = 14;
const BEAT_3 = 38;
const BEAT_4 = 60;

/** Where the scene stops building anything that moves. Everything after this
 *  is either already standing or is the door to scene 5 drawing itself, and
 *  NOTHING fades out past it — the reader is meant to be able to stop here
 *  and read the finished frame. Asserted below. */
const HOLD_FROM = 74;

/* ── The composition ───────────────────────────────────────────────────────
   1120 × 600, and the width is a legibility decision rather than a framing
   one. With no camera, the stage renders the whole viewBox at about 0.91 on a
   1512px laptop; at 1200 wide that drops to 0.85 and every mono label in the
   scene loses 7% of its rendered size for eighty units of margin nobody sees.

   Everything is hung off ONE horizontal: SPINE_Y is the agent box's own
   centre line, the road to the phone runs along it, and the answer is the
   only thing that ever travels it. The tool traces are the only lines that
   leave it, and they are the only lines that come back. */
const FRAME_W = 1080;
const FRAME_H = 634; // 600 + the second 34u drop of the beat-3 cluster (user call) — the foot margin was already at its floor, so the frame grew instead
const SPINE_Y = 306;

/** The chassis, as one box — scene 3's chip dialect, one scene on. It grew
 *  from 200 × 116 to 240 × 140 and moved 50u left when the customer guide's
 *  five capability rows went into it: the rows need the measure, and the left
 *  is where the frame had the room (it also hands the tool traces 88u of
 *  runway where they used to have 78). */
const AGENT_X = 190;
const AGENT_Y = 236;
const AGENT_W = 240;
const AGENT_H = 140;

/* ── the chassis's contents, from the customer guide ────────────────────
   notification-system/docs/ASYNCIFY-AGENTS-GUIDE.md §1 draws Asyncify as a
   chassis listing what it owns, handing off to a brain the customer supplies.
   These five rows are that list, compressed to fit at a legible size and not
   otherwise reworded (the guide's `identity` and `human` are the two words
   that did not fit). The copy itself lives in the markup, next to the comment
   that cites the source; what lives here is only the geometry that has to
   agree with the packets. */
const GUTS_X = 204;
const GUTS_Y0 = 272;
/* 34, up from the 24 five rows needed. THE BOX DID NOT SHRINK WITH THE LIST,
   and that is deliberate: the chassis is the guide's own picture of "Asyncify
   owns everything around the brain", and a box that contracts every time a row
   leaves reads as a list in a container rather than as a machine. It also has
   to stay visibly bigger than the 28u brain seated in it, and its height is
   load-bearing in four other places — the label stack above it, the channel
   row's clearance below it, the three trace departure latitudes on its wall,
   and SPINE_Y being its exact centre. Shrinking would ripple through all four
   to buy nothing. The three rows take the space instead, which is the right
   answer to a clutter complaint: air, not a tighter box.

   The middle row lands on SPINE_Y exactly, which is the brain's own latitude
   — the busiest line in the scene now reads as one continuous thought from
   the chassis, through the brain, out to the phone. */
const GUTS_PITCH = 34;
const GUTS_SIZE = 11.5;
/** What the rows drop to once the work starts. The chassis is the subject for
 *  exactly one beat; after that it is scenery, and scenery that keeps talking
 *  at reading weight competes with the three tool cards for the same eye.
 *
 *  THIS IS AN OPACITY AND NOT A LADDER STEP, which BRAND §1 discourages for
 *  text — "no opacity-faked grays over the canvas for a resting colour". The
 *  exception is argued rather than assumed: the rows already sit on
 *  --text-faint, the bottom rung, so there is no darker step to tween to, and
 *  what is wanted here is not a different colour but a state change the scene
 *  drives and un-drives. 0.4 puts #6e6e6e at roughly --hairline-strong against
 *  the canvas: the reader can still see there is a list, and has stopped
 *  reading it. Which is the whole instruction. */
const GUTS_DIM = 0.4;

/** THE BRAIN, on the chassis's right wall where the guide puts it, and the
 *  thing the "any model · your system prompt" label is naming. The inbound
 *  reply comes to rest ON it — not merely inside the box — because the first
 *  thing the checklist claims is "any model" and a tick has to be earned
 *  by something the reader can point at. With the box full of text it is also
 *  the only landing point that is not a word. */
const BRAIN_CX = 406;
const BRAIN_CY = 306;
const BRAIN_R = 14;

/** Where scene 3's door wire comes back into the frame. It comes down on the
 *  BRAIN's own centre line, so the reply drops straight into the thing that
 *  thinks — no elbow, no curve, and nothing for it to cross on the way in.
 *  It is also far enough right that the box's two-line label, which is
 *  left-aligned on the box's own wall, never runs under it (asserted at
 *  boot). */
const IN_X = BRAIN_CX;

/** The road to the person. Wall to wall, at the spine. */
const WIRE_OUT_X0 = AGENT_X + AGENT_W;

/* ── The tool cards ────────────────────────────────────────────────────────
   One column, three calls and one question, all the same width so the stack
   reads as a trace log rather than as four unrelated boxes. The y ranges are
   authored here and asserted against three things at boot: that they are in
   order, that none of them overlaps its neighbour, and — the load-bearing one
   — that none of them straddles SPINE_Y. The answer's road runs through this
   column at y 306, and a card sitting on it would turn the one line the eye is
   supposed to follow across the frame into a line that disappears behind a
   box. The gap between card 2 and card 3 is that clearance, and it is also the
   beat break: everything above the spine is the agent thinking, everything
   below it is the agent acting.

   THE GUARDED-ACTION CLUSTER SITS 34u LOWER THAN IT USED TO — the annotation,
   the action card, the connector and the approval card, moved as ONE object
   (user call). At the old latitudes the cluster started 110u under card 2 and
   read as a third entry in the same trace log; the beat it belongs to is not
   another lookup, it is the scene stopping. 154u of daylight is what makes it
   its own act, and it is bought at the bottom rather than in the middle: the
   approval card's floor lands on 566, which is the door cue's own baseline at
   the other end of the frame, so the composition's foot is one band and the
   frame keeps a 34u margin under it.

   Nothing INSIDE the cluster moved relative to anything else in it: the
   annotation is still 10u over the card it explains, the connector is still the
   same 22u stem, and the approval card still hangs 22u under the action it
   asks about. A cluster whose parts drifted apart while it travelled would be
   a different drawing, not the same one lower down. */
const CARD_X = 518;
const CARD_W = 246;
const CARD_PAD = 12;
const CARDS: readonly { y: number; h: number }[] = [
  { y: 96, h: 74 },
  { y: 208, h: 58 },
  { y: 454, h: 54 },
];
const APPROVE_Y = 530;
const APPROVE_H = 70;
/** The policy annotation's own baseline. It is authored in the markup like
 *  every other string in the world, and it lives here too because it is the
 *  one label in the scene whose POSITION carries meaning: it explains the card
 *  under it, so "paired, above, and closer to that card than to anything else"
 *  is an invariant rather than a placement. Asserted against the markup and
 *  against both its neighbours at boot. */
const GUARD_Y = 444;
const GUARD_SIZE = 11;
/** How much frame has to be left under the deepest thing in the world. The
 *  cluster is what pushed against this, and 24u is the floor the move was
 *  designed to keep clear of — .agt-svg scales the whole viewBox to the
 *  viewport, so anything past 600 is not clipped, it simply never existed. */
const FRAME_FOOT_MIN = 24;

/* ── The tool traces' departure latitudes ──────────────────────────────────
   Three lines out of the chassis's right wall, one per card, and the three
   numbers are here rather than only in the markup because they are a FAN and
   not three placements: they have to stay on their card's own side of the
   spine, inside the wall between its corners, and in the same order as the
   cards they serve.

   282 and 296 are the two questions — adjacent, just above the spine, because
   they are one kind of act happening twice. 352 is the ACTION, and it moved
   down from 338 with the cluster it serves: a departure that stayed where it
   was would have turned a swept elbow into a drop, and the trace would have
   been a leftover of the old composition pointing at the new one. At 352 it
   leaves 46u under the spine and 24u over the box's bottom corner — the wall's
   last honest latitude — and the fan now reads the way the scene does, two
   lines thinking and one line acting. */
const TRACE_OUT_Y: readonly number[] = [282, 296, 352];

/* ── The phone ─────────────────────────────────────────────────────────────
   Scene 3's device at 228u against its 260 — 88%, and the reduction is the
   point rather than a fit. One scene ago the phone was the SUBJECT and the
   engine was a chip; here the machine is the subject and the phone is the
   destination. Making it the same size would be the composition arguing with
   the story.

   Its screen is a 208 × 380 window, which at 11.5u mono is 26 characters
   across with the screen's own 10u padding — measured, not guessed, and the
   reason the agent's answer breaks where it does. It grew by 12u when the
   type ladder went up a step; a screen that could not hold the sentence the
   whole scene is building toward would be a screen sized for the wrong
   thing. */
const PHONE_X = 816;
const PHONE_Y = 100;
const PHONE_W = 228;
const PHONE_H = 400;
const SCREEN_X = 826;
const SCREEN_Y = 110;
const SCREEN_W = 208;
const SCREEN_H = 380;
const SCREEN_PAD = 10;

/** Geist Mono's advance at 1em, plus the 0.01em tracking every mono run on
 *  this site carries. Every width assert below is this number times a length. */
const MONO_ADVANCE = 0.61;
/** The type sizes the asserts measure against. They mirror styles.css exactly;
 *  a stylesheet cannot tell this file what it chose, so the two agree here or
 *  the scene refuses to boot. */
const AGENT_SUB_SIZE = 11;
const MSG_SIZE = 11.5;
const CARD_LINE_SIZE = 11.5;
const CARD_TITLE_SIZE = 12;

const monoWidth = (s: string, size: number): number => s.length * size * MONO_ADVANCE;

/** Packet radius. 4.5u, the same dot as the hero's clapper ball and every
 *  packet in scenes 2 and 3 — the fourth scene in a row is not the place to
 *  invent a new one. */
const DOT_R = 4.5;

/* ── The channel row ───────────────────────────────────────────────────────
   Four line marks and four lowercase words (BRAND §6 — the channels are
   lowercase because that is how the API spells them), LEFT-ALIGNED TO THE
   CAPTION COLUMN and stacked directly above caption 3's rule (user call).

   It used to be right-aligned to the phone's right wall, and that was the
   wrong argument: down there it read as a claim about the phone, and it was a
   fifth object in a composition that already had four. Above the sentence
   that names it, it is the picture of that sentence — marks, a rule, then the
   words — and the two are one statement that arrives and leaves together.

   Laid out from a cursor rather than from four hand-placed x values, so the
   spacing is arithmetic and stays even if a channel is ever renamed.

   Each glyph is authored in its own 12 × 12 box at the origin and placed with
   a translate — which is why none of them carries an offset in its `d`. */
/** The caption column's own left edge, shared with the glass so the row and
 *  the sentence under it hang on one margin. */
const CAP_X = 40;
/** The rule every caption draws itself out from. Authored in the markup;
 *  asserted against it at boot, because the row is placed above it by
 *  arithmetic and nothing else in the system would notice them colliding. */
const CAP_RULE_Y = 424;
/** The CLOSING STATEMENT's own rule, 44u below the captions'. It is a
 *  different object with a different lifetime (see #agt-closing in the
 *  markup), so it gets its own latitude rather than borrowing theirs — which
 *  is also what buys the channel marks above it their clearance from the
 *  chassis. The two zones overlap in space and never in time; the schedule
 *  asserts below are what keep that true. */
const CLOSE_RULE_Y = 468;
/** The channel words' baseline. The row used to sit 14u under the chassis's
 *  bottom wall, which was close enough that it read as a fifth row OF the
 *  chassis rather than as a statement about the scene (user call). It now sits
 *  58u clear of it and 14u above its own rule — far enough that the eye files
 *  the block separately, near enough that the marks still belong to the words
 *  under them. Both clearances are asserted, because this is the one place in
 *  the scene where a frame-level layer and the world share a band. */
const CHAN_BASE_Y = 449;
/** Each glyph is authored in a CHAN_ART box and PLACED at CHAN_GLYPH with a
 *  scale transform, so the marks grow and the hairline does not (the class
 *  carries vector-effect: non-scaling-stroke). 20 against the 12 it was:
 *  ~16.9 CSS px on a 1250px viewport, ~20.8 on a 1536px one. */
const CHAN_ART = 12;
const CHAN_GLYPH = 20;
const CHAN_GAP = 7;
const CHAN_SEP = 22;
const CHAN_SIZE = 12; // was 14 — the enlarged row's words outgrew their glyphs (user call)
const CHANNELS: readonly { word: string; d: string }[] = [
  /* in-app: a speech bubble with a tail, which is the one shape that means
     "inside your product" without drawing a product. */
  { word: "widget", d: "M 0.5 1 L 11.5 1 L 11.5 8 L 4 8 L 1.5 11 L 1.5 8 L 0.5 8 Z" },
  /* telegram: the paper plane, in one outline and one crease — the same
     construction as scene 3's send glyph, and no fill, for the same reason. */
  { word: "telegram", d: "M 0.5 5.6 L 11.5 1.2 L 7.6 10.8 L 5.4 6.9 Z M 5.4 6.9 L 11.5 1.2" },
  /* slack: the actual pinwheel — four rounded lozenges in Slack's rotational
     arrangement (top-left vertical, top-right horizontal, bottom-right
     vertical, bottom-left horizontal), as ONE-ink outlines. The first draft
     drew a hash instead, reasoning the real logo is four colours; the user
     overruled — the SHAPE is the recognizable part, and an outline keeps the
     colour law intact. */
  {
    word: "slack",
    d:
      "M 3.4 2.1 A 1.1 1.1 0 0 1 5.6 2.1 L 5.6 4.5 A 1.1 1.1 0 0 1 3.4 4.5 Z " +
      "M 7.5 3.4 L 9.9 3.4 A 1.1 1.1 0 0 1 9.9 5.6 L 7.5 5.6 A 1.1 1.1 0 0 1 7.5 3.4 Z " +
      "M 6.4 7.5 A 1.1 1.1 0 0 1 8.6 7.5 L 8.6 9.9 A 1.1 1.1 0 0 1 6.4 9.9 Z " +
      "M 2.1 6.4 L 4.5 6.4 A 1.1 1.1 0 0 1 4.5 8.6 L 2.1 8.6 A 1.1 1.1 0 0 1 2.1 6.4 Z",
  },
  /* email: the site's own envelope, whose fold is the M. Same glyph scene 2
     stamps on its digest and scene 3 puts in the mail app. */
  { word: "email", d: "M 0.5 2 L 11.5 2 L 11.5 10 L 0.5 10 Z M 0.5 2 L 6 6.6 L 11.5 2" },
];

/** Each item's width, and the row's, computed once from the constants above:
 *  the boot assert that keeps the row inside its own column and the builder
 *  that lays it out then read the same two numbers, instead of one of them
 *  re-deriving what the other measured. */
const CHAN_WIDTHS = CHANNELS.map((c) => CHAN_GLYPH + CHAN_GAP + monoWidth(c.word, CHAN_SIZE));
const CHAN_TOTAL =
  CHAN_WIDTHS.reduce((acc, w) => acc + w, 0) + (CHANNELS.length - 1) * CHAN_SEP;

/* ══════════════════════════════════════════════════════════════════════════
   THE BEATS
   ══════════════════════════════════════════════════════════════════════════ */

/* ── Beat 1 · the pickup ───────────────────────────────────────────────── */
/* The world starts assembling at 2.4, not at 0: the first two units of the
   pin belong to the rail column alone — the reader arrives from the bridge,
   the scene's NAME and its five empty promises greet them, and only then does
   the stage start drawing. Scene 3's entry pattern, deliberately. */
const B1_BOX = 4.0;
const B1_WIRE_OUT = 4.6;
const B1_PHONE = 5.0;
const B1_LABEL = 5.4;
const B1_SUB = 6.2;
const B1_SCREEN = 6.6;
const B1_BRAIN = 6.4;
const B1_GUTS = 7.2;
/** The queue's name arrives with the dot, not with the wire: the wire is a
 *  road and roads do not have job ids. */
const B1_STAMP = 8.0;
const B1_THREAD = 8.6;
/** When the reply appears in the chip, and how long the run in takes. */
const B1_FLY = 8.4;
const B1_FLY_DUR = 3.4;
const B1_LAND = B1_FLY + B1_FLY_DUR; // 11.8
const B1_REPLY = 10.0;
/** The first tick, once the box and its label have settled — the claim is not
 *  "a message arrived", it is "the thing that picked it up is yours". */
const T_MODEL = 12.4;

/* ── Beat 2 · the lookup ───────────────────────────────────────────────── */
/* Two calls, and each one is four events in the same order: the trace draws
   out, the card draws itself, the call's name appears, and — after a real gap,
   because a lookup that returned instantly would be a lookup nobody believes —
   the result fades in. The tick lands on the RETURN, never on the request. */
const B2_T1 = 15.2;
const B2_C1 = 16.6;
const B2_C1_TITLE = 17.8;
const B2_C1_RESULT = 20.0;
const T_MEMORY = 20.4;

/* ── The memory close-up ──────────────────────────────────────────────────
   (user call) The "remembers" tick is the one moment to show what the word
   MEANS: the platform's three memories (guide §9 — transcript, episodic
   summaries, durable profile). For seven units the rail becomes the subject:
   the world dims, the checklist scales up about the remembers row (this
   scene's only "camera" move), and three curves fan out of the row one at a
   time, each naming a memory. Then everything folds away and the lookup
   resumes — which is why the card-2 chain below sits +4 from where it was
   authored: the fan needed a stage, and the only honest way to get one in a
   fixed timeline is to move the next act, not to talk over it. */
const MEM_IN = 20.8;
/* The close-up is a REAL one (user call, after the 1.16/0.35 draft read as a
   lean-in rather than a camera move): scene 3's typing zoom is the model --
   the subject owns the frame, everything else is present but unreadable. At
   1.9 the row's word renders ~25px and the fan's labels ~22px; the world at
   0.15 is context, not competition; the title and the other rows hold at 0.2
   so the reader keeps the anchor of "this is the list" without anything to
   read but the subject. One set of constants for all three asides -- one
   camera language, not three. */
const MEM_SCALE = 1.9;
/* 0.05/0.1, down from 0.15/0.2: at the deeper zoom the leftover dims still
   left READABLE text under the fan's labels, and dim-text-over-dim-text is
   mush (user catch). At these values the world and the neighbours are
   silhouettes -- shape without words -- which is what "context" meant. */
const MEM_STAGE_DIM = 0.05;
/* 0.6, up from 0.1 (user call): under the TRUE camera the whole checklist
   rides into the close-up and should read as the list it is -- the reader
   must see WHERE the subject row sits among the five. The neighbours are
   subordinate, not absent; only the masthead leaves. */
const MEM_ROW_DIM = 0.6;

/** One memory at a time — a list revealed all at once is read as one item. */
const MEM_CURVES: readonly number[] = [21.6, 23.1, 24.6];
const MEM_CURVE_DRAW = 0.8;
const MEM_LABEL_LAG = 0.35;
const MEM_OUT = 26.6;
/* The pull-back gets 1.3 units where the push-in gets 0.9 -- a return that
   spanned 0.8 read as a snap in a crowd (user catch): it shared its instant
   with the fold, the re-brighten and the next act. Now it starts AS the fold
   collapses (film grammar: the aside folds while the camera leaves) and
   lands just before the scene resumes. */
const CAM_RETURN = 0.9; // the user's ruling: the pull-back IS the push-in reversed -- same span, same ease
const MEM_FOCUS_OUT = 26.7; // 26.8 put the landing at B2_T2 exactly; the assert (rightly) wants real margin

/* -- The grounded close-up ------------------------------------------------
   The memory aside's sibling, at the grounded tick, same rhythm on purpose --
   twice is a motif (and it stops at twice; a third would be a template).
   Three curves out of row 3: the agent's grounding is your tools (signed
   calls), your company's documents (cited answers), and the honest boundary
   (no source, no invention). Beat 3's whole chain sits +2 from where it was
   authored to give this the same stage the memory aside got. */
const GRD_IN = 33.6;
const GRD_CURVES: readonly number[] = [34.4, 35.9, 37.4];
const GRD_OUT = 39.2;
const GRD_FOCUS_OUT = 39.5;

/* -- The guarded footnote --------------------------------------------------
   (user call) A third close-up, but deliberately NOT a third fan: guarded is
   the one quality beat 3 dramatizes IN the world (the pause, the human, the
   yes), so the rail owes only what the stage never shows -- the OTHER two
   fences, and the sentence that makes all three matter. One curve, two-line
   label, right after the action completes: the reader has just watched one
   fence work, and this says there are more, built where the model cannot
   talk its way past them. It fits the pocket between the world's tick and
   the answer's flight, so nothing had to move. */
const GUA_IN = 55.6;
const GUA_CURVE = 56.4;
const GUA_OUT = 59.0;
const GUA_FOCUS_OUT = 59.4;

const B2_T2 = 28.2;
const B2_C2 = 29.4;
const B2_C2_TITLE = 30.6;
const B2_C2_RESULT = 32.8;
const T_GROUND = 33.2;

/* ── Beat 3 · the guarded action ───────────────────────────────────────── */
/* The policy is stated BEFORE the call it stops, because that is the order it
   is true in: the rule exists, and then the agent walks into it. */
const B3_GUARD = 41.0;
const B3_T3 = 42.4;
const B3_C3 = 43.6;
const B3_C3_TITLE = 44.8;
/** THE PAUSE. The card's border leaves the ink ladder for the only time in
 *  the scene, and stays there for nearly seven units — a twelfth of the whole
 *  scrub in which the machine does nothing at all. AMBER_MIN_HOLD refuses to
 *  boot if an edit takes that away: an approval that resolves as fast as it is
 *  asked for is not a guardrail, it is a speed bump. */
const B3_AMBER = 45.8;
const B3_AMBER_DUR = 1.0;
const B3_CONN = 47.0;
const B3_APPROVE = 47.6;
const B3_APPROVE_TITLE = 49.0;
const B3_APPROVE_WHO = 49.8;
const B3_YES_IN = 50.4;
/** THE YES. The last human act in the scene, and the cause of everything
 *  after it — the same press gesture scene 3 gives its send glyph, which is
 *  DESIGN §3's press-feedback curve. */
const B3_PRESS = 52.6;
const B3_PRESS_DOWN = 0.18;
const B3_PRESS_UP = 0.26;
const T_GUARD = B3_PRESS;
const B3_DRAIN = 53.0;
const B3_DRAIN_DUR = 1.6;
const B3_RESULT = 54.4;
const AMBER_MIN_HOLD = 4;

/* ── Beat 4 · the answer ───────────────────────────────────────────────── */
/* 5.2 units for 553u of road, which is slower per unit than scene 3's outbound
   delivery and about the speed of its journey home. It is the last travel on
   the page and the reader is meant to watch all of it. */
const B4_FLY = 61.0;
const B4_FLY_DUR = 5.2;
const B4_LAND = B4_FLY + B4_FLY_DUR; // 66.2
const T_ANSWER = B4_LAND;
const B4_MSG = 66.5;
const B4_CITE = 68.2;
const B4_RECEIPT = 67.9;
const B4_EVT = 68.5;
/* ── the receipt pair's viewing window ────────────────────────────────
   `delivered · email` and `websocket event: message.changed` used to stand in
   the finished frame forever. They now stamp, hold long enough to be read at
   scrub pace, and go (user call) — the reader has seen them, and the ending is
   better without two lines of machine muttering hanging in the middle of it.

   The window is measured, not felt: 4.5 units for the receipt and 3.5 for the
   event line, which at this scene's 0.025 viewport-heights-per-unit is a tenth
   of a screen of scroll each with the string standing still. RCP_WINDOW_MIN
   refuses a schedule that gives them less. They are also the LAST thing in the
   scene that ever leaves, so the fade is timed to land exactly on HOLD_FROM:
   past it, the frame is finished and nothing moves but the door drawing itself.

   Nothing is lost by their going. The answer is still in the thread with its
   citation, the checklist's fifth row still reads `answers back / ws ·
   message.changed`, and the closing statement now persists under it. */
const RCP_OUT = 73.0;
const RCP_OUT_DUR = 1.0;
const RCP_WINDOW_MIN = 3;
/** The row leads its own sentence in by a beat, left to right. Each mark is
 *  its own explicit fromTo, so a reverse scrub un-staggers them in the order
 *  they arrived — a stagger built with gsap's `stagger` shorthand would be one
 *  tween with an internal offset, and this scene has to be a pure function of
 *  timeline position. */
const B4_CHANNELS = 68.8;
const CHAN_STEP = 0.22;
const CHAN_FADE = 0.5;
/** The door to scene 5, drawn last and inside the held ending — a build, not
 *  a fade, which is the one kind of motion the held ending allows. */
const B4_DOOR_RULE = 75.0;
const B4_DOOR_TEXT = 75.8;

/** How long a receipt settles after arriving one notch brighter — scene 2's
 *  and scene 3's stamp emphasis, unchanged. */
const RCP_SETTLE = 1.3;

/* ── The glass ─────────────────────────────────────────────────────────────
   Three narrator sentences, one on the frame at a time, each timed to the
   quiet stretch of its own beat:

     1  after both lookups have returned, when the reader has just watched the
        thing the sentence is about and has scroll left to think about it
     2  over the pause itself, so the caption is up while the machine is
        waiting and is still up when the person says yes
     3  riding the answer's arrival, gone well before the held ending

   The system is scene 3's, borrowed whole (styles.css keeps the ink): a rule
   drawn out from its own middle and a block of text rising into place under
   it, leaving by dipping and fading. The boot assert below refuses a schedule
   where one caption is still leaving as the next arrives. */
const CAP_RULE_IN = 0.9;
const CAP_TEXT_IN = 1.1;
const CAP_TEXT_OUT = 0.9;
const CAP_RULE_OUT = 0.7;
const CAP_RISE = 5;
const CAP_DIP = 6;
/** The tracking settle, as a group scaleX about the text's own left anchor
 *  rather than as a letter-spacing tween — letter-spacing is a LAYOUT property
 *  and DESIGN §3 bans animating one outright. */
const CAP_TRACK = 1.03;
const CAPS: readonly { at: number; out: number }[] = [
  /* Between the two checklist asides: it narrates the second lookup and must
     be OFF the glass before the grounded close-up dims the stage under it. */
  { at: 29.0, out: 32.6 },
  { at: 48.8, out: 54.6 },
];

/* ── the closing statement ─────────────────────────────────────────────
   There used to be a third caption here and there is not any more, because it
   stopped being one (user call). It arrives the way a caption does — the marks
   lead, the rule draws under them, the words rise last — and then it simply
   never leaves. The scene ends with it on the frame.

   That is a deliberate exception to the rule the glass layer states about
   itself, and it is worth naming rather than quietly breaking: narration is a
   thing that was said, so it goes; this is the claim the scene exists to make,
   so it stays. Everything that is still a caption is still governed by the
   one-at-a-time assert, and the statement gets its own assert saying it may
   not arrive while the last of them is still leaving. */
const CLOSE_AT = 69.4;

/* ── The checklist ─────────────────────────────────────────────────────────
   Five capabilities, listed complete from the pin's entry fade, each ticked at
   the instant the scene demonstrates it. A row's y is derived from its index
   and its MOMENT is data, so the two can never be typed in inconsistently —
   the same discipline scene 3's tracker keeps, aimed at a different question.

   THE STRINGS ARE CHECKED. Verified in the platform repo
   (C:\...\notification-system), not invented:

     search_history      src/core/managed-brain.ts:1082 — the built-in
                         episodic-retrieval tool's registered name, dispatched
                         at :1251 and executed at :1545; also
                         docs/AGENT-TOOLS.md:119. Snake case, exactly as here.
     maxAutoCalls        src/api/routes/agent-tools.ts:60 — the per-tool
                         repeat-action guardrail's config key. Enforced at
                         src/core/managed-brain.ts:1684-1700, where exceeding
                         it flips the tool's effectiveApproval from 'auto' to
                         'required' and parks a tool-call row at status
                         'pending' — which is literally what "maxAutoCalls →
                         approval" says.
     message.changed     src/core/tenant-events.ts:29, pushed over the
                         WebSocket gateway's admin plane, which is why it reads
                         `ws ·` here exactly as it does in scene 3.

   `orders_lookup` and `refund_reissue` are STORY names for tools this
   scene's fictional customer registered themselves, over
   POST /v1/agents/:identifier/tools (src/api/routes/agent-tools.ts:139) —
   custom tools are user-defined, so inventing two of them is honest. They are
   snake_case rather than dotted because the platform's own name regex is
   ^[a-z][a-z0-9_]{0,63}$ (agent-tools.ts:44): a dotted name would be rejected
   with a 400, and a fictional string the real API would refuse is not a
   fiction, it is a mistake. */
const QUALITIES: readonly { word: string; evidence: string; at: number }[] = [
  /* The word follows the box's own label (user call): the box says "any
     model", so a checklist that still claimed "your own model" was quoting a
     line the scene no longer has. The EVIDENCE is unchanged on purpose — the
     word is the claim the product makes, the evidence is the receipt the
     customer supplies, and "any model" backed by "your endpoint · your prompt"
     is those two facts in the right order. */
  { word: "any model", evidence: "your endpoint · your prompt", at: T_MODEL },
  { word: "remembers", evidence: "search_history", at: T_MEMORY },
  { word: "grounded", evidence: "orders_lookup · cited", at: T_GROUND },
  { word: "guarded", evidence: "maxAutoCalls → approval", at: T_GUARD },
  { word: "answers back", evidence: "ws · message.changed", at: T_ANSWER },
];

/* The checklist's own geometry, in REAL PIXELS: the svg's CSS width equals its
   viewBox width, so it renders at scale 1 and every number here is a number on
   screen. Row pitch has to clear a word row plus an evidence row plus air, and
   Q_MIN_PITCH is what refuses a tighter edit.

   THESE ARE THE SECOND SET. The first was a 9px box, an 11px word and a 9.5px
   evidence line at a 42px pitch — arithmetically correct, rendered at scale 1
   exactly as intended, and unreadable. Two things were wrong and only one of
   them was size: the unlit word sat at --text-faint, so the five claims this
   column exists to make up front could not be read until the scene had already
   proved them. A checklist whose unchecked state is invisible is not a
   checklist, it is a reveal. The word now rests at --text-dim and lights to
   --text, --text-faint is reserved for the evidence rows, and everything is
   one clear step larger. */
const Q_TRACK_W = 220;
const Q_TRACK_H = 240;
const Q_BOX = 13;
const Q_X = 0.5;
const Q_TEXT_X = 26;
const Q_Y0 = 12;
const Q_PITCH = 46;
/** The memory fan pivots the close-up on the remembers row's own latitude
 *  (declared here, beside the geometry it is derived from). */
/* The per-row aim points retired with them: the camera now takes ONE shot
   (masthead + full checklist, fitted) for all three asides. */
const Q_MIN_PITCH = 38;
const Q_WORD_DY = 11;
/* Measured rather than eyeballed, twice. At the original 22 the word and its
   evidence had 0.6px of daylight between their em boxes and read as one
   smudged block; 26 fixed that at the old 11/9.5px sizes. At today's 13/11px
   the same ratio wants 28, which leaves ~5.9px inside a row and ~9px before
   the next row's word — the relation that actually matters, because a row is
   one thing and the gap between rows has to be visibly bigger than the gap
   inside one. Q_RULE_DY is where the hairline that says so is drawn. */
const Q_EVID_DY = 28;
/* The row's own rule, below its evidence line and above the next row's word.
   Q_Y0 leaves room for the list's TOP rule at Q_RULE_TOP, so the column is
   bounded the same way the still's list is by border-top. */
const Q_RULE_DY = 38;
const Q_RULE_TOP = 2;
const Q_WORD_SIZE = 13;
const Q_EVID_SIZE = 11;
/** The checkmark, as offsets from its box's own origin — redrawn for the 13u
 *  box, not scaled up from the 9u one, because a tick is a gesture and its
 *  proportions are not linear in its size. Two segments, one corner: the
 *  shortest path that is unmistakably a tick and not an arrow. */
const Q_TICK: readonly (readonly [number, number])[] = [
  [3.4, 7.2],
  [5.7, 10.1],
  [10.2, 3.9],
];
/** How long a tick takes to draw, and how long the row's word takes to lift
 *  off the bottom of the ladder with it. */
const Q_DRAW = 0.7;
const Q_LIGHT = 0.7;
const Q_EVID_IN = 0.9;

/** The scene's name, and the ONE place the two strings live: the pin shows
 *  them in HTML, the still fallback rebuilds them, and a title that said two
 *  different things in the two renderings would be a title nobody could
 *  quote. MUST match #agt-title in index.html. */
const TITLE_NUM = "04";
const TITLE_NAME = "agents";
const TITLE_HEAD = "It answers. You stay in control.";

/* The title and the checklist have NO timeline entrance: they are the pin's
   FURNITURE and ride its entry fade, so the scene is named — and its five
   promises are already made — before the first stroke of the world is drawn.
   Scene 3 was changed to work this way and this scene is built that way. */

/* The still fallback's windows: "x y w h" in scene units, cut so each one's
   own mono text is legible on a ~380px phone, plus each beat's narrator line,
   which the still carries as TEXT rather than in the figure — a caption is a
   thing that was said over a moving picture, and cropped into a 300u window it
   would be four words lying across a diagram. Verbatim, and the same three
   sentences the glass says (index.html #agt-glass).

   Unlike scene 3 these windows need no per-phase overrides at all: nothing in
   this composition is erased by a later beat, so a window cut into the
   finished frame is already the right picture. */
const STILL_WHOLE = `0 0 ${FRAME_W} ${FRAME_H}`;
const STILL_VIEW = [
  {
    chans: false,
    kicker: "the pickup",
    text: "The reply comes out of the queue and into an AI agent that is yours: Asyncify owns the conversation, the channels and the safety rails; any model you like does the thinking.",
    glass: "",
    event: "job · conversation-inbound",
    /* The wire from the top edge, the box, both label lines and the job stamp.
       Square, because this beat is one object and its name. */
    boxes: ["180 96 300 300"],
  },
  {
    chans: false,
    kicker: "the lookup",
    text: "Two calls, in the order a brain makes them: what do I already know about this person — short-term transcript, episodic past conversations, long-term profile — and what does the order actually say.",
    glass: "It doesn't guess. It remembers, and it looks things up.",
    event: "tool · search_history",
    /* Both traces and both cards, so the crop still shows a request going
       somewhere rather than two floating boxes. The left wall is 440 and not
       418: the agent box's own right wall is at 430, and 418 put a 12u vertical
       slice of a 240u box against the window edge — a fragment of a rect reads
       as damage, where a trace crossing the same edge reads as a wire. */
    boxes: ["440 84 356 206"],
  },
  {
    chans: false,
    kicker: "the guardrail",
    text: "The third call is an action, not a question. It stops at the policy and waits for a person.",
    glass: "Real actions wait for a human yes.",
    event: "guard · maxAutoCalls → approval",
    /* Cut to the cluster's own block — the annotation's em box at ~402 down to
       the approval card's floor at 566 — and it followed the cluster 34u down
       when the cluster moved. A window left at the old latitude would have
       framed the empty gap the move created. */
    boxes: ["500 424 300 190"],
  },
  {
    chans: true,
    kicker: "the answer",
    text: "The answer lands in the thread the reply was written in, with the source it came from and a receipt for the send.",
    glass: "One agent. Every channel your user lives on.",
    event: "ws · message.changed",
    /* Two windows. The old single 500u window was trying to hold the receipt
       band (x 570–806) and the phone (x 816–1044) at once: it cut the handset
       clean in half down its right wall, missed the whole top of the thread,
       and rendered the scene's 15u mono at 10px. Split at the phone's wall, the
       receipt band gets 1.3× scale and the phone is whole.
       The channel row is NOT one of these windows — this card rebuilds it as an
       HTML strip below (stillChannels), which is a better strip than a 16u-tall
       sliver of the drawing would be. */
    boxes: [
      "556 288 258 96", // the answer leaves, stamped: delivered · email
      "806 88 250 426", // and lands in the thread it was written in
    ],
    /* The crop overlaps the approval act's region; the class hides it (the
       guardrail card owns that story). */
    cls: "agt-fig-answer",
  },
] as const;

/* ── The phone camera (the close cut) ──────────────────────────────────────
   The same film through a portrait lens (tasks/phone-cut-spec.md, Turn's and
   Engine's construction), with one difference this scene forces: there is no
   camera GROUP to move, because the laptop films this composition whole.
   So the phone build films it by writing the stage svg's own viewBox, once
   per frame, from three tweened numbers. The laptop never runs that code;
   its viewBox is the authored one, and the phone build's ledger puts the
   authored one back on the way out.

   The frame is 470 × 606 at the desktop's unit scale: 606 is the stage box
   on a 390 × 780 phone (390 × 503 CSS px under the 229px rail, measured) at
   470 units across, so there the svg fills its box edge to edge. At zoom z
   the frame shows 470/z × 606/z world units about its centre (235, 303):
     · visible world = fx ± 235/z by fy ± 303/z
     · the central 70% band (frame x 70.5…399.5) = fx ± 164.5/z
     · 12u type renders at 9.96·z CSS px, so z ≥ 0.955 reads at 9.5px.

   The captions and the closing statement are frame furniture, not world:
   the phone build pins them to the frame's top band at their authored size
   (Turn's glass), by giving their two layers the inverse of the camera. So
   every key that is on screen while one of them is up keeps the world under
   that band bare — caption 1 needs frame y 0…94, caption 2 0…68, the
   closing statement 0…118 (PHONE_BAND_*, asserted at boot). Across x the
   band runs frame x 24…376; a plain wire may pass under it, a box may not.

   THE BRAIN IS THE HUB (the owner's phone test, 2026-11-30: "you are showing
   one thing … but you aren't showing that previous connected thing"). Every
   trace in this scene leaves the chassis's right wall beside the brain, and
   the answer leaves the brain itself, so from the first trace to the
   answer's departure every resting frame holds the brain AND the card
   column the traces reach (asserted at boot). The frame's left edge cuts the
   chassis to do it: the rows are dimmed scenery by then, and a partly
   visible source beats an absent one (tasks/phone-cut-spec.md, R5 and R6).
   Between beats the camera travels — along trace 1 out of the wall, down the
   approval stem, along the spine with the answer — so each resting frame
   shares the brain, a card or the phone with the one before.

   The three rail asides dim this stage to a silhouette while the rail
   zooms. No key moves inside one, so the reader comes back to exactly the
   frame they left (asserted). Every key here is ADDED: the laptop films the
   composition whole and has no camera keys whose timings could be kept. */
const PHONE_FRAME_W = 470;
const PHONE_FRAME_H = 606;
const PHONE_CAM_CX = PHONE_FRAME_W / 2;
const PHONE_CAM_CY = PHONE_FRAME_H / 2;
/** How deep, in frame units, each layer pinned over the top of the frame
 *  reaches: caption 1 (two lines), caption 2 (one), the closing statement
 *  (marks, rule, two lines). The world under them must be bare. */
const PHONE_BAND_CAPS: readonly number[] = [94, 68];
const PHONE_BAND_CLOSE = 118;
/** A camera key, plus the ease the move runs on. Every key moves on the
 *  house camera curve except the ones that ride a mover (a trace drawing, a
 *  packet), which take that mover's own ease so the two travel as one. */
interface AgtCamKey extends CamKey {
  ease?: string;
}
/** The opening, at reading zoom on where the story starts: the wire coming
 *  down from scene 3 and the machine it lands in. 318 ± 168 covers x
 *  150…486 and 216.4 ± 216.4 covers y 0…433 — the wire from the frame's top
 *  edge (frame x 358), the job stamp (192…382), both label lines (190…391),
 *  the whole chassis (190…430, frame x 56…393, to frame y 526) and its
 *  brain. The reply's dot falls down that wire at frame x 358 (inside the
 *  central band) and lands on the brain. The road out leaves by the right
 *  edge toward a phone this frame does not show; the reader meets it when
 *  the answer travels that road. 12u type at 13.9px. */
const CAM_PHONE_START = { z: 1.4, fx: 318, fy: 216.4 };
const CAM_PHONE: readonly AgtCamKey[] = [
  /* B2 — the lookup, ridden out of the wall WITH trace 1 on its own clock
     and ease (2.0 units, power2.out), so the trace's tip runs frame x
     392 → 189 and the camera arrives as card 1 draws. 560 ± 213.6 covers x
     346…774: the brain (392…420, frame x 50…81) and the chassis's right
     wall (frame x 92), all three trace departures, and the whole card column
     (518…764, frame x 189…460). 275.5 ± 275.5 covers y 0…551: card 1 at
     frame y 106 under caption 1's band (world 0…85, where only the wire down
     from scene 3 runs), card 2 and the spine. This one frame holds both
     lookups and both of their traces back to the brain, and the stage
     returns to it from both checklist asides unchanged; 12u type at
     10.9px. */
  { at: 15.2, dur: 2.0, z: 1.1, fx: 560, fy: 275.5, ease: "power2.out" },
  /* B3 — the stop. The moment the grounded aside hands the stage back, the
     camera tilts down and eases back a step while the policy annotation
     fades in under card 2 (41.0), and is still before trace 3 draws (42.4).
     560 ± 226 covers x 334…786: the brain still at frame x 60…89 (centre
     75), trace 3's whole run from the wall to card 3, the annotation whole
     (it ends at x 780; the lookup frame's edge, 774, would cut it) and the
     approval card. 314.35 ± 291.35 covers y 23…606: cards 1 and 2 stay at
     the top (card 1 at frame y 76, under caption 2's band, world 23…88,
     which only the wire crosses) and the approval card's floor (600) lands
     on frame y 600. The annotation, the approval card, the brain and the
     band cannot all fit at 1.1, hence 1.04 — still reading zoom (11u at
     9.5px). The whole guarded act draws into this one frame, and the
     answer's flight starts from it. */
  { at: 40.4, dur: 1.6, z: 1.04, fx: 560, fy: 314.35 },
  /* B4 — the answer's flight, ridden on the dot's own ease and window: the
     camera pans along the spine with it, from the brain (frame x 75) to the
     phone's wall (frame x 244), the dot never leaving the central band. It
     lands at reading zoom on the thread and the receipts: 807 ± 243.5
     covers x 563.5…1050.5, the receipt pair (572…806, the longer line from
     frame x 8) and the phone (816…1044, frame x 244…464); 274 ± 314 covers
     y −40…588, the phone's top (100) at frame y 135 and card 1's top at
     frame y 131, both a clear 13 units under the closing statement's band
     (world −40…82, bare), and the approval card's yes (to 586) above the
     floor. The card column is cut at its left: its lines are finished and
     not what this beat reads (the receipts start at 572, so a frame that
     kept the cards' lines whole would be medium, z 0.89). */
  { at: 61.0, dur: 5.2, z: 0.965, fx: 807, fy: 274, ease: "power1.inOut" },
  /* The ending, eased back a step as the receipts leave and the dispenser
     opens: 796.5 ± 286.6 covers x 510…1083 (the card column whole, the
     phone, the ticket and the whole of "click here", which ends at 1079)
     and 300 ± 369.5 covers y −70…670, the ticket's foot (628) at frame y 572
     and card 1 at frame y 135, under the band. Medium (R2) because three
     things must stand together and do not fit at reading zoom: the closing
     statement's band over the phone's top, the thread, and the ticket under
     it (that alone forces z ≤ 0.907; keeping the card column's lines whole
     forces 0.82). The laptop ends on the whole composition; this is its
     right two thirds, everything in it already seen at reading zoom. */
  { at: 73.0, dur: 1.4, z: 0.82, fx: 796.5, fy: 300 },
];
/** Where the glass and the closing statement go in the portrait frame. Both
 *  are authored on the drawing's left margin (x 40); the phone moves each
 *  layer whole so it starts at frame x 24 in the top band, at authored size.
 *  Caption rules (y 424) land on y 28; the closing statement's channel marks
 *  (glyph tops at 434.7) land on 18.7, so its words end at 113. Widest line:
 *  the channel row, 350u, to frame x 374. */
const PHONE_GLASS_DX = 24 - CAP_X;
const PHONE_GLASS_DY = 28 - CAP_RULE_Y;
const PHONE_CLOSE_DX = 24 - CAP_X;
const PHONE_CLOSE_DY = -416;

/* ── The checklist, laid flat (the phone's rail) ────────────────────────────
   On a phone the rail sits above the drawing, and the laptop's checklist is
   240px tall: under its masthead it left a 360 × 640 phone a 241px stage.
   Turn's precedent, for furniture too tall to stand in a phone's rail: lay
   it sideways, never remove it, never shrink it. Here each row's evidence
   moves from under its word to beside it, on the word's own baseline, in a
   column of its own — same five boxes, ticks, words, evidence lines, rules,
   type sizes and tweens. 312 wide fits a 360 phone's rail (360 − 2 × 24),
   and the column is 146 tall instead of 240. */
const Q_FLAT_W = 312;
const Q_FLAT_PITCH = 28;
const Q_FLAT_BASE_DY = 11;
const Q_FLAT_RULE_DY = 20;
const Q_FLAT_EVID_X = 130;
const Q_FLAT_H = Q_Y0 + (QUALITIES.length - 1) * Q_FLAT_PITCH + Q_FLAT_RULE_DY + 2;

/* ── The asides' fans, re-hung for the phone ────────────────────────────────
   On the laptop each fan leaves its row to the right and its labels run out
   over the dimmed stage, to x 573 of the checklist. A phone's rail is 312
   wide, so they would run off the screen. On a phone the dimmed stage is
   BELOW the list, so that is where the labels go: stacked under the list,
   joined to their row by a stem in the left margin (clear of every box and
   rule) that branches into each label in turn — the same curves, drawn in
   the same order at the same moments. */
const FAN_STEM_X = -8;
const FAN_CORNER = 4;
const FAN_TIP_X = 12;
const FAN_LABEL_X = 18;
const FAN_Y0 = 170;
const FAN_PITCH = 24;
/** The guarded footnote's second line, under its first — the laptop's 18. */
const FAN_GUA_LINE = 18;

/** The ticket's tap target. The drawn ticket ends the scene ~108 × 71u; on a
 *  360 × 640 phone that is 52 × 34 CSS px, under the 40px a finger needs. An
 *  invisible rect over it, 156 × 120u (75 × 58px there), carries the tap. */
const TKT_HIT = { x: 912, y: 536, w: 156, h: 120 };

const COLOR = {
  green: "#3dd68c",
  greenDim: "#2ba36c",
  amber: "#ffb224",
  text: "#ededed",
  /* Where a receipt settles after arriving one notch brighter. */
  textDim: "#a1a1a1",
  /* The unlit ink of a checklist row's word — --text-dim, not --text-faint.
     A promise the reader cannot read before it is kept is not a promise. */
  textFaint: "#6e6e6e",
  /* The rest ink of every box in this scene that ever changes colour: the
     agent box acknowledging, the action card pausing, the yes affordance
     being pressed. One value, because all three sit on the same rung. */
  hairlineStrong: "#3f3f3f",
} as const;

const SVG_NS = "http://www.w3.org/2000/svg";

/* ══════════════════════════════════════════════════════════════════════════
   IMPLEMENTATION
   ══════════════════════════════════════════════════════════════════════════ */

function q<T extends Element>(root: ParentNode, sel: string): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`[agents] missing element: ${sel}`);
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

/** The checkmark's `d`, for a box whose origin is (x, y). Written once and
 *  used in three places — the rail's five ticks, the world's one tick, and the
 *  still fallback's list — so a checkmark on this page is always the same
 *  checkmark. */
function tickPath(x: number, y: number): string {
  return Q_TICK.map(([dx, dy], i) => `${i === 0 ? "M" : "L"} ${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`).join(" ");
}

export interface AgentsScene {
  destroy(): void;
}

/**
 * Scene 4, plus the bridge line that hands over to it. Owns its own media
 * gating: gsap.matchMedia() decides between the pinned scrub and the still
 * cards, and re-decides for free if the reader crosses 768px or turns reduced
 * motion on mid-visit.
 */
export function createAgentsScene(): AgentsScene {
  const doc = document;

  /* The bridge's own lines, and NOT `.bridge-line`: turn.ts owns every element
     with that class in the document and animates the lot on scene 3's trigger.
     See the comment above #bridge-agents in index.html. */
  const bridgeLines = Array.from(doc.querySelectorAll<HTMLElement>(".agt-bridge-line"));

  const section = q<HTMLElement>(doc, "#scene-agents");
  const pin = q<HTMLElement>(doc, "#agt-pin");
  const still = q<HTMLElement>(doc, "#agt-still");

  const svg = q<SVGSVGElement>(doc, "#agt-svg");

  /* Rail-column furniture: the HTML title and the checklist's own svg, both
     outside the stage svg and queried from the document. */
  const title = q<HTMLElement>(doc, "#agt-title");
  const cam = q<HTMLElement>(doc, "#agt-cam");
  /** ONE framing for all three asides: the whole rail block -- kicker, head,
   *  full checklist -- fitted top-to-bottom. THE POSE IS MEASURED ONCE, WITH
   *  THE CAMERA HOME, AND CACHED. This is not an optimisation, it is the
   *  bug fix (user catch: "the return isn't smooth"): getBoundingClientRect
   *  returns TRANSFORMED geometry, so a pull-back that measured at its own
   *  first render -- mid-zoom -- launched from garbage coordinates and
   *  lurched home. The push-in always renders first (timeline children
   *  render in time order, and restState parks the camera at home), so the
   *  first evaluation is guaranteed untransformed; every later reader gets
   *  the cache, and both directions travel the same line. Stale on resize
   *  mid-scene -- accepted and documented: a resize re-fires the stills
   *  decision anyway. */
  const CAM_MARGIN = 20;
  let camPose: { s: number; x: number; y: number } | null = null;
  /** True only while the phone build is live; its cleanup puts it back. The
   *  laptop's code paths never see it set. */
  let phoneCut = false;
  const pose = () => {
    if (!camPose && phoneCut) camPose = phonePose();
    if (!camPose) {
      const c = cam.getBoundingClientRect();
      const ttl = title.getBoundingClientRect();
      const k = checklist.getBoundingClientRect();
      const top = ttl.top - c.top;
      const left = Math.min(ttl.left, k.left) - c.left;
      const height = k.bottom - ttl.top;
      const s = Math.min(MEM_SCALE, (c.height - 2 * CAM_MARGIN) / height);
      camPose = { s, x: CAM_MARGIN - s * left, y: CAM_MARGIN - s * top };
    }
    return camPose;
  };
  /** The same close-up, measured for the phone's layout. The block it frames
   *  is the masthead, the flat list AND the fan labels hung under it (the
   *  checklist's own box no longer contains them), scaled about the camera's
   *  top-left corner, where the rail already sits. On a phone the block is
   *  already about as wide as the screen at real pixels, so this lands near
   *  1 — never under it: a close-up that shrank its subject would not be
   *  one. Measured once, camera home, exactly like the laptop's. */
  function phonePose(): { s: number; x: number; y: number } {
    const c = cam.getBoundingClientRect();
    let right = checklist.getBoundingClientRect().right;
    let bottom = checklist.getBoundingClientRect().bottom;
    for (const el of [...memLabels, ...grdLabels, guaLabel]) {
      const r = el.getBoundingClientRect();
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    }
    const s = Math.max(
      1,
      Math.min(MEM_SCALE, c.width / (right - c.left), (c.height - 2 * CAM_MARGIN) / (bottom - c.top)),
    );
    return { s, x: 0, y: 0 };
  }
  const camS = () => pose().s;
  const camX = () => pose().x;
  const camY = () => pose().y;
  const checklist = q<SVGSVGElement>(doc, "#agt-checklist");
  const rulesG = q<SVGGElement>(checklist, "#agt-rules");
  const qualitiesG = q<SVGGElement>(checklist, "#agt-qualities");
  const memCurves = [1, 2, 3].map((i) => q<SVGPathElement>(checklist, `#agt-mem-c${i}`));
  const memLabels = [1, 2, 3].map((i) => q<SVGTextElement>(checklist, `#agt-mem-l${i}`));
  const grdCurves = [1, 2, 3].map((i) => q<SVGPathElement>(checklist, `#agt-grd-c${i}`));
  const grdLabels = [1, 2, 3].map((i) => q<SVGTextElement>(checklist, `#agt-grd-l${i}`));
  const guaCurve = q<SVGPathElement>(checklist, "#agt-gua-c");
  const guaLabel = q<SVGGElement>(checklist, "#agt-gua-label");

  const wireIn = q<SVGPathElement>(svg, "#agt-wire-in");
  const wireOut = q<SVGPathElement>(svg, "#agt-wire-out");
  const stampJob = q<SVGTextElement>(svg, "#agt-stamp-job");

  const agentBox = q<SVGRectElement>(svg, "#agt-box");
  const agentLabel = q<SVGTextElement>(svg, "#agt-label");
  const agentSub = q<SVGTextElement>(svg, "#agt-sub");
  const guts = q<SVGGElement>(svg, "#agt-guts");
  const gutsRows = Array.from(guts.querySelectorAll<SVGTextElement>(".agt-guts-row"));
  const brain = q<SVGCircleElement>(svg, "#agt-brain");
  const brainOut = q<SVGPathElement>(svg, "#agt-brain-out");

  const traces = [1, 2, 3].map((i) => q<SVGPathElement>(svg, `#agt-trace-${i}`));
  const cardBoxes = [1, 2, 3].map((i) => q<SVGRectElement>(svg, `#agt-card-${i}-box`));
  const cardTitles = [1, 2, 3].map((i) => q<SVGTextElement>(svg, `#agt-card-${i}-title`));
  const cardResults: SVGElement[] = [
    q<SVGGElement>(svg, "#agt-card-1-result"),
    q<SVGTextElement>(svg, "#agt-card-2-result"),
    q<SVGTextElement>(svg, "#agt-card-3-result"),
  ];
  const cardTick = q<SVGPathElement>(svg, "#agt-card-3-tick");
  const guard = q<SVGTextElement>(svg, "#agt-guard");

  const conn = q<SVGPathElement>(svg, "#agt-conn");
  const approveBox = q<SVGRectElement>(svg, "#agt-approve-box");
  const approveTitle = q<SVGTextElement>(svg, "#agt-approve-title");
  const approveWho = q<SVGGElement>(svg, "#agt-approve-who");
  const yesGroup = q<SVGGElement>(svg, "#agt-yes");
  const yesBox = q<SVGRectElement>(svg, "#agt-yes-box");
  const yesText = q<SVGTextElement>(svg, "#agt-yes text");

  const phone = q<SVGRectElement>(svg, "#agt-phone");
  const screen = q<SVGRectElement>(svg, "#agt-screen");
  const thread = q<SVGGElement>(svg, "#agt-thread");
  const replyMsg = q<SVGGElement>(svg, "#agt-reply");
  const answer = q<SVGGElement>(svg, "#agt-answer");
  const cite = q<SVGTextElement>(svg, "#agt-cite");

  const receipt = q<SVGTextElement>(svg, "#agt-receipt");
  const evt = q<SVGTextElement>(svg, "#agt-evt");
  const channelsG = q<SVGGElement>(svg, "#agt-channels");

  const clickMe = q<SVGTextElement>(svg, "#agt-clickme");
  const clickArrow = q<SVGPathElement>(svg, "#agt-clickme-arrow");
  const clickHead = q<SVGPathElement>(svg, "#agt-clickme-head");
  const tktSlot = q<SVGPathElement>(svg, ".agt-tkt-slot");
  const tktJaw = q<SVGPathElement>(svg, ".agt-tkt-jaw");
  const tktFeed = q<SVGGElement>(svg, "#agt-tkt-feed");
  const tktPaper = q<SVGGElement>(svg, "#agt-tkt-paper");
  const tktTilt = q<SVGGElement>(svg, ".agt-tkt-tilt");
  const tktFibers = q<SVGPathElement>(svg, "#agt-tkt-fibers");
  const tktRemnant = q<SVGPathElement>(svg, "#agt-tkt-remnant");
  const tkt = q<SVGGElement>(svg, "#agt-tkt");
  const closing = q<SVGGElement>(svg, "#agt-closing");

  const glass = q<SVGGElement>(svg, "#agt-glass");
  const caps = [1, 2].map((i) => {
    const g = q<SVGGElement>(svg, `#agt-cap-${i}`);
    return { rule: q<SVGPathElement>(g, ".trn-cap-rule"), text: q<SVGGElement>(g, ".trn-cap-text") };
  });
  /* The closing statement. Same two parts a caption has and the same ink, but
     its own elements and its own schedule — it outlives them. */
  const closeRule = q<SVGPathElement>(svg, "#agt-close-rule");
  const closeText = q<SVGGElement>(svg, "#agt-close-text");

  const dotsG = q<SVGGElement>(svg, "#agt-dots");
  const gIn = q<SVGPathElement>(svg, "#agt-g-in");
  const gOut = q<SVGPathElement>(svg, "#agt-g-out");

  /* ════════════════════════════════════════════════════════════════════════
     BOOT ASSERTS
     Inside the init function, never at module top level: a throw evaluated at
     import time once let esbuild tree-shake a whole scene away in silence.
     Each of these is an invariant a beat below actually relies on.
     ════════════════════════════════════════════════════════════════════════ */

  if (!(BEAT_1 < BEAT_2 && BEAT_2 < BEAT_3 && BEAT_3 < BEAT_4 && BEAT_4 < TL_END)) {
    throw new Error("[agents] beats are out of order");
  }

  /* The held ending is the frame the reader is meant to be able to stop on, so
     it has to be long enough to notice and nothing may leave during it. Six
     units is 0.15 of a viewport height of scroll with nothing happening. */
  if (TL_END - HOLD_FROM < 6) {
    throw new Error("[agents] the held ending is too short to be an ending");
  }

  /* ── the checklist ──────────────────────────────────────────────────────
     A tick's moment is its row's whole reason to exist, so the moments have to
     be strictly increasing and inside the timeline — a row that lit before the
     one above it would make the list a list of nothing. */
  for (const [i, qy] of QUALITIES.entries()) {
    if (qy.at <= 0 || qy.at >= TL_END) {
      throw new Error(`[agents] quality ${i + 1} (${qy.word}) ticks outside the timeline`);
    }
    const prev = QUALITIES[i - 1];
    if (prev && qy.at <= prev.at) {
      throw new Error(`[agents] quality ${i + 1} (${qy.word}) ticks before the one above it`);
    }
  }
  /* The memory close-up has to be OVER — curves retracted, world back at
     full ink — before trace 2 fires; a lookup drawn into a dimmed stage is a
     scene talking over its own aside. */
  if (MEM_FOCUS_OUT + CAM_RETURN + 0.1 > B2_T2) {
    throw new Error("[agents] the memory close-up is still folding away when the lookup resumes");
  }
  if (MEM_CURVES[MEM_CURVES.length - 1]! + MEM_CURVE_DRAW + MEM_LABEL_LAG >= MEM_OUT) {
    throw new Error("[agents] the last memory label has no time to stand before the fan folds");
  }

  /* Same two guards for the grounded aside, against the SHIFTED beat 3. */
  if (GRD_FOCUS_OUT + CAM_RETURN + 0.1 > B3_GUARD) {
    throw new Error("[agents] the grounded close-up is still folding away when the guardrail speaks");
  }
  if (GRD_CURVES[GRD_CURVES.length - 1]! + MEM_CURVE_DRAW + MEM_LABEL_LAG >= GRD_OUT) {
    throw new Error("[agents] the last grounding label has no time to stand before the fan folds");
  }
  /* And caption 1 must be off the glass before that close-up dims the stage
     it is printed on. */
  if (CAPS[0]!.out + CAP_TEXT_OUT > GRD_IN) {
    throw new Error("[agents] caption 1 is still on the glass when the grounded close-up dims it");
  }

  /* The guarded footnote's own guards: caption 2 off the glass before the
     dim, the label standing before the fold, the fold done before the
     answer flies. */
  if (CAPS[1]!.out + CAP_TEXT_OUT > GUA_IN) {
    throw new Error("[agents] caption 2 is still on the glass when the guarded footnote dims it");
  }
  if (GUA_CURVE + MEM_CURVE_DRAW + MEM_LABEL_LAG >= GUA_OUT) {
    throw new Error("[agents] the guarded footnote has no time to stand before it folds");
  }
  if (GUA_FOCUS_OUT + CAM_RETURN + 0.1 > B4_FLY) {
    throw new Error("[agents] the guarded footnote is still folding away when the answer flies");
  }

  /* And the last one has to land before the held ending: a checklist still
     completing itself while the scene is supposedly finished is a scene whose
     ending is a lie. */
  const lastQuality = QUALITIES[QUALITIES.length - 1]!;
  if (lastQuality.at + Math.max(Q_DRAW, Q_EVID_IN) + 0.2 > HOLD_FROM) {
    throw new Error("[agents] the last quality is still ticking inside the held ending");
  }

  /* Row pitch has to clear a word row plus an evidence row plus air, or the
     evidence for one claim interleaves with the word of the next. */
  if (Q_PITCH < Q_MIN_PITCH) {
    throw new Error("[agents] two checklist rows sit too close for their label rows");
  }
  /* And every label has to fit the rail the checklist is drawn on. These are
     the longest developer-facing strings in the scene and they are the ones
     nobody would notice being clipped, because a clipped mono string still
     looks like a mono string. */
  {
    const widest = Math.max(
      ...QUALITIES.map((qy) =>
        Math.max(monoWidth(qy.word, Q_WORD_SIZE), monoWidth(qy.evidence, Q_EVID_SIZE)),
      ),
    );
    if (Q_TEXT_X + widest > Q_TRACK_W) {
      throw new Error("[agents] a checklist label runs off the rail it is written on");
    }
  }
  /* The rows have to fit the svg they are drawn in, or the last one's evidence
     is clipped by the viewBox rather than by the column. */
  if (Q_Y0 + (QUALITIES.length - 1) * Q_PITCH + Q_RULE_DY + 2 > Q_TRACK_H) {
    throw new Error("[agents] the checklist is taller than its own viewBox");
  }
  /* The svg has to BE the box the arithmetic above assumes, or every number in
     this block is measured against something that is not on screen. This is
     the one assert that makes "the checklist renders at scale 1" a fact rather
     than an intention. */
  if (
    checklist.viewBox.baseVal.width !== Q_TRACK_W ||
    checklist.viewBox.baseVal.height !== Q_TRACK_H
  ) {
    throw new Error("[agents] #agt-checklist's viewBox disagrees with Q_TRACK_W / Q_TRACK_H");
  }
  /* And it has to be LAID OUT at that width, or the type is not the size this
     file says it is. A percentage width here would silently rescale the whole
     column; the rail's clamp starts at 232px so 220 always fits. */
  {
    const laid = checklist.getBoundingClientRect().width;
    if (laid > 0 && Math.abs(laid - Q_TRACK_W) > 1) {
      throw new Error("[agents] the checklist is not rendering at scale 1 — its type is not the size it says");
    }
  }

  /* ── the world's geometry ───────────────────────────────────────────────
     The markup and the constants above have to agree, because the guides are
     written from the constants and the reader watches the packets against the
     LINES. Endpoints, not whole paths: both wires are straight and these four
     points are all of them. */
  const inA = wireIn.getPointAtLength(0);
  const inB = wireIn.getPointAtLength(wireIn.getTotalLength());
  if (
    Math.abs(inA.x - IN_X) > 0.5 ||
    Math.abs(inB.x - IN_X) > 0.5 ||
    Math.abs(inA.y) > 0.5 ||
    Math.abs(inB.y - AGENT_Y) > 0.5
  ) {
    throw new Error("[agents] #agt-wire-in does not run from the frame's top edge to the agent box");
  }
  const outA = wireOut.getPointAtLength(0);
  const outB = wireOut.getPointAtLength(wireOut.getTotalLength());
  if (
    Math.abs(outA.x - WIRE_OUT_X0) > 0.5 ||
    Math.abs(outB.x - PHONE_X) > 0.5 ||
    Math.abs(outA.y - SPINE_Y) > 0.5 ||
    Math.abs(outB.y - SPINE_Y) > 0.5
  ) {
    throw new Error("[agents] #agt-wire-out does not run wall to wall along the spine");
  }

  /* The answer leaves from the MIDDLE of the machine. If the spine and the
     box ever disagree the road becomes a line that happens to pass nearby,
     and the whole composition stops being hung off one horizontal. */
  if (SPINE_Y !== AGENT_Y + AGENT_H / 2) {
    throw new Error("[agents] the answer's road is not on the agent box's own centre line");
  }
  /* The wire down from scene 3 has to land ON the box, and clear of the box's
     own two-line label — which is left-aligned on the box's wall and is the
     one thing in this composition placed by the text layout engine rather than
     by arithmetic. */
  if (IN_X <= AGENT_X || IN_X >= AGENT_X + AGENT_W) {
    throw new Error("[agents] the wire from scene 3 does not land on the agent box");
  }
  if (AGENT_X + monoWidth(agentSub.textContent ?? "", AGENT_SUB_SIZE) > IN_X - 8) {
    throw new Error("[agents] the agent's second label line runs under the inbound wire");
  }
  /* The dot has to come to rest ON the brain, because "any model" is the
     first thing the checklist claims and a tick has to be earned by something
     the reader can point at. */
  if (
    BRAIN_CX - BRAIN_R <= AGENT_X ||
    BRAIN_CX + BRAIN_R >= AGENT_X + AGENT_W ||
    BRAIN_CY !== SPINE_Y
  ) {
    throw new Error("[agents] the brain is not seated on the spine inside the chassis");
  }
  if (Number(brain.getAttribute("cx")) !== BRAIN_CX || Number(brain.getAttribute("r")) !== BRAIN_R) {
    throw new Error("[agents] #agt-brain disagrees with BRAIN_CX / BRAIN_R");
  }

  /* ── the chassis rows vs the two things that move through the box ──────
     This is the collision class this scene has already been burned by once: a
     glyph placed on a latitude a packet travels. There are exactly two hazards
     inside the chassis:

       1  THE FALL. The reply drops down a column at BRAIN_CX from the box's
          top wall to the spine, so no row may reach into that column anywhere
          above SPINE_Y.
       2  THE SEAT. The brain's disc is where the reply stops, and a row whose
          em box entered it would be a word with a packet parked on it.

     EVERY NUMBER BELOW IS ARITHMETIC, NOT A MEASUREMENT, and that is the fix
     for a bug this assert caused on its first draft: it read getBBox() on the
     rows, which at boot returns FALLBACK-FONT metrics, because the scene is
     built before document.fonts has resolved. The rows were fine and the scene
     refused to start. turn.ts states the same rule for the typed reply —
     placement by arithmetic "does not depend on the web font having loaded
     when the scene booted" — and a boot assert has to obey it twice over,
     because an assert that fails on slow fonts is worse than no assert. */
  {
    const lane = BRAIN_CX - DOT_R - 6;
    /* Geist Mono's em box, in ems: cap-and-ascender up, descender down. Wider
       than the glyphs actually are, which is the direction an assert should
       err in. */
    const ROW_UP = GUTS_SIZE * 0.75;
    const ROW_DOWN = GUTS_SIZE * 0.25;

    if (gutsRows.length !== 3) {
      throw new Error("[agents] the chassis does not have its three rows");
    }
    /* The rows have to be at full ink before the scene asks them to step back,
       or the dim tween starts from a value that was never reached and the
       reverse pass has nowhere to return to. */
    if (B2_T1 < B1_GUTS + 1.4) {
      throw new Error("[agents] the chassis rows are told to dim before they have finished arriving");
    }
    if (GUTS_DIM <= 0 || GUTS_DIM >= 1) {
      throw new Error("[agents] the chassis rows dim to nothing, or do not dim at all");
    }

    for (const [i, row] of gutsRows.entries()) {
      /* The markup is the source of the copy and this file is the source of
         the geometry, so the two have to be checked against each other before
         anything is computed from either. */
      const baseline = GUTS_Y0 + i * GUTS_PITCH;
      if (
        Number(row.getAttribute("x")) !== GUTS_X ||
        Number(row.getAttribute("y")) !== baseline
      ) {
        throw new Error(`[agents] chassis row ${i + 1} disagrees with GUTS_X / GUTS_Y0 / GUTS_PITCH`);
      }

      const x0 = GUTS_X;
      const x1 = GUTS_X + monoWidth(row.textContent ?? "", GUTS_SIZE);
      const y0 = baseline - ROW_UP;
      const y1 = baseline + ROW_DOWN;

      if (y0 < SPINE_Y && x1 > lane) {
        throw new Error(`[agents] chassis row ${i + 1} reaches into the column the reply falls down`);
      }
      const nearestX = Math.max(x0, Math.min(BRAIN_CX, x1));
      const nearestY = Math.max(y0, Math.min(BRAIN_CY, y1));
      if (Math.hypot(nearestX - BRAIN_CX, nearestY - BRAIN_CY) < BRAIN_R + 4) {
        throw new Error(`[agents] chassis row ${i + 1} runs into the brain`);
      }
      /* And every row has to fit the chassis it is the inside of. */
      if (x0 < AGENT_X + 8 || x1 > AGENT_X + AGENT_W - 8) {
        throw new Error(`[agents] chassis row ${i + 1} runs past the chassis wall`);
      }
      if (y0 < AGENT_Y + 8 || y1 > AGENT_Y + AGENT_H - 8) {
        throw new Error(`[agents] chassis row ${i + 1} does not fit between the chassis walls`);
      }
    }
  }

  /* ── the card column ────────────────────────────────────────────────────
     Ordered, gapped, and — the load-bearing one — clear of the spine. A card
     sitting on y 306 would put a box on top of the one line the reader is
     meant to follow from the machine to the person. */
  const allCards = [...CARDS, { y: APPROVE_Y, h: APPROVE_H }];
  for (const [i, c] of allCards.entries()) {
    if (c.y < SPINE_Y && c.y + c.h > SPINE_Y) {
      throw new Error(`[agents] card ${i + 1} straddles the answer's road`);
    }
    const prev = allCards[i - 1];
    if (prev && c.y < prev.y + prev.h + 8) {
      throw new Error(`[agents] card ${i + 1} overlaps the card above it`);
    }
  }
  if (CARD_X <= AGENT_X + AGENT_W || CARD_X + CARD_W >= PHONE_X) {
    throw new Error("[agents] the card column does not fit between the agent box and the phone");
  }
  /* Every line in every card has to fit the card. They are placed by hand in
     the markup and measured by nobody, so a string that grew by four
     characters would simply run out through the wall. */
  {
    const inner = CARD_W - 2 * CARD_PAD;
    for (const t of Array.from(svg.querySelectorAll<SVGTextElement>(".agt-l-card .agt-card-title"))) {
      if (monoWidth(t.textContent ?? "", CARD_TITLE_SIZE) > inner) {
        throw new Error(`[agents] a card title runs past its own wall: ${t.textContent}`);
      }
    }
    for (const t of Array.from(svg.querySelectorAll<SVGTextElement>(".agt-l-card .agt-card-line"))) {
      if (monoWidth(t.textContent ?? "", CARD_LINE_SIZE) > inner) {
        throw new Error(`[agents] a card line runs past its own wall: ${t.textContent}`);
      }
    }
  }
  /* And the boxes in the markup have to BE where this file says the column is.
     Everything below — the traces' landing points, the connector, the cluster's
     clearances — is computed from CARDS and APPROVE_Y, so a rect that drifted
     from them would make every assert in this section true about a drawing
     nobody is looking at. */
  {
    const drawn: readonly { el: SVGRectElement; y: number; h: number }[] = [
      ...cardBoxes.map((el, i) => ({ el, y: CARDS[i]!.y, h: CARDS[i]!.h })),
      { el: approveBox, y: APPROVE_Y, h: APPROVE_H },
    ];
    for (const [i, d] of drawn.entries()) {
      if (
        Number(d.el.getAttribute("x")) !== CARD_X ||
        Number(d.el.getAttribute("width")) !== CARD_W ||
        Number(d.el.getAttribute("y")) !== d.y ||
        Number(d.el.getAttribute("height")) !== d.h
      ) {
        throw new Error(`[agents] card ${i + 1} in the markup disagrees with the card column's constants`);
      }
    }
  }
  /* The connector has to actually join the two boxes it claims to. */
  {
    const cA = conn.getPointAtLength(0);
    const cB = conn.getPointAtLength(conn.getTotalLength());
    const card3 = CARDS[2]!;
    if (Math.abs(cA.y - (card3.y + card3.h)) > 0.5 || Math.abs(cB.y - APPROVE_Y) > 0.5) {
      throw new Error("[agents] the approval connector does not join the action card to the approval");
    }
  }

  /* ── the tool traces ────────────────────────────────────────────────────
     A trace is the only thing in this scene that joins two objects placed by
     two different hands — a latitude on the chassis's wall and the middle of a
     card's wall — and until the guarded-action cluster moved, nothing checked
     that it still reached either of them. It does now, at both ends and in
     four ways.

     ENDPOINTS ARE THE WHOLE CHECK, because of how the `d`s are authored: each
     is one cubic whose first control point carries its start's y and whose
     second carries its end's y, so both tangents are horizontal and the curve's
     y is bounded by its own two endpoints. A trace therefore cannot bulge
     across the spine between checks — the two points are the path. */
  for (const [i, t] of traces.entries()) {
    const card = CARDS[i]!;
    const wall = TRACE_OUT_Y[i]!;
    const mid = card.y + card.h / 2;
    const a = t.getPointAtLength(0);
    const b = t.getPointAtLength(t.getTotalLength());

    if (Math.abs(a.x - (AGENT_X + AGENT_W)) > 0.5 || Math.abs(a.y - wall) > 0.5) {
      throw new Error(`[agents] trace ${i + 1} does not leave the chassis wall at its own latitude`);
    }
    if (Math.abs(b.x - CARD_X) > 0.5 || Math.abs(b.y - mid) > 0.5) {
      throw new Error(`[agents] trace ${i + 1} does not land on the middle of card ${i + 1}'s wall`);
    }
    /* Out of the wall, not out of a corner. 12u is twice the box's own corner
       radius, which is the distance at which a line still reads as leaving a
       flat surface. */
    if (wall < AGENT_Y + 12 || wall > AGENT_Y + AGENT_H - 12) {
      throw new Error(`[agents] trace ${i + 1} leaves the chassis through a corner`);
    }
    /* And it stays on its card's own side of the spine. The answer's road is
       the one line the reader follows across the frame; a request crossing it
       would be a second road. */
    if ((wall < SPINE_Y) !== (mid < SPINE_Y)) {
      throw new Error(`[agents] trace ${i + 1} crosses the answer's road`);
    }
    const prev = TRACE_OUT_Y[i - 1];
    if (prev !== undefined && wall <= prev) {
      throw new Error(`[agents] trace ${i + 1} leaves the wall above the trace before it`);
    }
  }

  /* ── the guarded-action cluster ─────────────────────────────────────────
     Four objects that have to move as one, and the two relations that make
     them one: the annotation is PAIRED to the card under it, and the whole
     block is further from the lookup cards than any of its own parts are from
     each other. Both are arithmetic on the constants, and the second one is
     the user's complaint written down — the cluster used to sit 102u under
     card 2 and read as a third entry in the same log. */
  {
    const card2 = CARDS[1]!;
    const card3 = CARDS[2]!;
    if (Number(guard.getAttribute("x")) !== CARD_X || Number(guard.getAttribute("y")) !== GUARD_Y) {
      throw new Error("[agents] the guardrail annotation disagrees with CARD_X / GUARD_Y");
    }
    /* Baseline to the wall of the card it explains. Close enough to belong to
       it, far enough not to sit on it. */
    const pair = card3.y - GUARD_Y;
    if (pair < 4 || pair > 20) {
      throw new Error("[agents] the guardrail annotation has come unpaired from the card it explains");
    }
    /* 120, and the number is chosen the way the channel row's floor was: it has
       to REFUSE the arrangement we were just asked to leave. The annotation's
       em box used to clear card 2 by 102u; a floor that permits the defect is
       not a floor. */
    const top = GUARD_Y - GUARD_SIZE * 0.75;
    if (top - (card2.y + card2.h) < 120) {
      throw new Error("[agents] the guarded action has drifted back up into the lookup cards");
    }
    /* The annotation is the one string in the world wider than the card it
       belongs to, so it is the one that could reach the phone. */
    if (CARD_X + monoWidth(guard.textContent ?? "", GUARD_SIZE) > PHONE_X - 12) {
      throw new Error("[agents] the guardrail annotation runs into the phone");
    }
    /* The deepest object in the world, against the frame it is drawn in.
       .agt-svg fits the whole viewBox to the viewport, so a cluster that walked
       past 600 would not be clipped — it would be missing. */
    if (FRAME_H - (APPROVE_Y + APPROVE_H) < FRAME_FOOT_MIN) {
      throw new Error("[agents] the guarded-action cluster has walked off the bottom of the frame");
    }
    /* Going down put the approval card into the closing statement's band. They
       are two columns and never touch, but nothing in the system would notice
       them starting to: the statement's rule is what marks its column's width,
       and it is held off the card stack by the same 20u the channel row above
       it is held to. */
    const ruleEnd = closeRule.getPointAtLength(closeRule.getTotalLength());
    if (ruleEnd.x > CARD_X - 20) {
      throw new Error("[agents] the closing statement's column runs into the approval card");
    }
  }

  /* ── the phone ──────────────────────────────────────────────────────────
     The wire has to end ON the device's wall, the screen has to be inside the
     device, and — the one nobody would ever see failing — the longest line the
     agent says has to fit the screen it is said on. */
  if (
    Number(phone.getAttribute("x")) !== PHONE_X ||
    Number(phone.getAttribute("width")) !== PHONE_W ||
    Number(screen.getAttribute("x")) !== SCREEN_X ||
    Number(screen.getAttribute("width")) !== SCREEN_W
  ) {
    throw new Error("[agents] the phone and the constants disagree about where the phone is");
  }
  if (SCREEN_X < PHONE_X || SCREEN_X + SCREEN_W > PHONE_X + PHONE_W || SCREEN_Y < PHONE_Y || SCREEN_Y + SCREEN_H > PHONE_Y + PHONE_H) {
    throw new Error("[agents] the screen is not inside the device");
  }
  {
    const widest = Math.max(
      ...Array.from(svg.querySelectorAll<SVGTextElement>(".agt-msg")).map((t) =>
        monoWidth(t.textContent ?? "", MSG_SIZE),
      ),
    );
    if (2 * SCREEN_PAD + widest > SCREEN_W) {
      throw new Error("[agents] a message in the thread is wider than the screen it is on");
    }
  }

  /* ── the one amber, and the one pause ───────────────────────────────────
     Amber is pain (BRAND §2), and this scene spends it once. The press has to
     happen while the card is still paused — a yes granted before the block or
     after it has already drained is a yes for nothing — and the hold has to be
     long enough that the reader sees a machine waiting rather than a machine
     blinking. */
  if (B3_PRESS <= B3_AMBER + B3_AMBER_DUR || B3_PRESS >= B3_DRAIN) {
    throw new Error("[agents] the human approves outside the pause they are approving");
  }
  if (B3_DRAIN - (B3_AMBER + B3_AMBER_DUR) < AMBER_MIN_HOLD) {
    throw new Error("[agents] the guardrail resolves as fast as it is hit — that is not a guardrail");
  }
  /* And the thing being approved must not report a result before it is
     approved. */
  if (B3_RESULT <= B3_PRESS) {
    throw new Error("[agents] the guarded action completes before the human says yes");
  }

  /* ── the glass ──────────────────────────────────────────────────────────
     One caption on the frame at a time, including the tail of the one that is
     leaving. A schedule where two overlap is two narrators. */
  for (const [i, c] of CAPS.entries()) {
    if (c.out <= c.at) throw new Error(`[agents] caption ${i + 1} leaves before it arrives`);
    const next = CAPS[i + 1];
    if (next && next.at < c.out + Math.max(CAP_TEXT_OUT, CAP_RULE_OUT + 0.2)) {
      throw new Error(`[agents] caption ${i + 2} arrives before caption ${i + 1} has left`);
    }
  }
  /* ── the channel row, and the sentence it belongs to ──────────────────
     The row is placed above the caption's rule by arithmetic and the rule is
     authored in the markup, so nothing else in the system would ever notice
     the two colliding — or notice the row drifting up into the agent box,
     which is the only world object that shares this band of frame. */
  {
    const ra = closeRule.getPointAtLength(0);
    if (Math.abs(ra.x - CAP_X) > 0.5 || Math.abs(ra.y - CLOSE_RULE_Y) > 0.5) {
      throw new Error("[agents] the closing rule disagrees with CAP_X / CLOSE_RULE_Y");
    }
    /* The two real captions still hang on the band above. They share the left
       column with the statement and never the frame, so what has to hold is
       only that they are a different latitude and the higher one — a caption
       drawn at the statement's y would be the scene contradicting itself about
       where its own margin note lives. */
    if (CAP_RULE_Y >= CLOSE_RULE_Y) {
      throw new Error("[agents] the captions no longer sit above the closing statement");
    }
    for (const [i, c] of caps.entries()) {
      const ca = c.rule.getPointAtLength(0);
      if (Math.abs(ca.x - CAP_X) > 0.5 || Math.abs(ca.y - CAP_RULE_Y) > 0.5) {
        throw new Error(`[agents] caption ${i + 1}'s rule disagrees with CAP_X / CAP_RULE_Y`);
      }
    }
    const rowTop = CHAN_BASE_Y - CHAN_SIZE * 0.36 - CHAN_GLYPH / 2;
    const rowBottom = rowTop + CHAN_GLYPH;
    if (CLOSE_RULE_Y - rowBottom < 12) {
      throw new Error("[agents] the channel row is sitting on its own rule");
    }
    /* 40, not the 12 this started at. The whole point of moving the block was
       that 14u read as "attached to the chassis" (user call), so the floor has
       to be a number that refuses the arrangement we were just asked to leave
       — a floor that permits the defect is not a floor. */
    if (rowTop - (AGENT_Y + AGENT_H) < 40) {
      throw new Error("[agents] the channel row has drifted back up under the chassis");
    }
    /* And it has to stay in its own column rather than running under the card
       stack, which is 100u of frame to its right at exactly this latitude. */
    if (CAP_X + CHAN_TOTAL > CARD_X - 20) {
      throw new Error("[agents] the channel row runs into the tool-card column");
    }
  }

  /* The row and its sentence are ONE statement (user call), so the schedule
     has to keep them one: the marks lead the words in and cannot still be
     assembling after the sentence has landed, and they cannot start while the
     previous narrator is still leaving. */
  {
    const rowEnd = B4_CHANNELS + (CHANNELS.length - 1) * CHAN_STEP + CHAN_FADE;
    const lastCaption = CAPS[CAPS.length - 1]!;
    if (B4_CHANNELS < lastCaption.out + CAP_TEXT_OUT) {
      throw new Error("[agents] the closing statement arrives while the last caption is still leaving");
    }
    if (B4_CHANNELS > CLOSE_AT) {
      throw new Error("[agents] the channel row follows its own sentence instead of leading it");
    }
    if (rowEnd > CLOSE_AT + CAP_TEXT_IN + 0.6) {
      throw new Error("[agents] the channel row is still assembling after its sentence has landed");
    }
    /* The statement is the last thing the scene builds before the door, and it
       has to be standing by the time the held ending starts — it is what the
       reader is meant to be able to stop and read. */
    if (CLOSE_AT + 0.25 + CAP_TEXT_IN > HOLD_FROM) {
      throw new Error("[agents] the closing statement is still arriving inside the held ending");
    }
  }

  /* ── the receipt pair's window ──────────────────────────────────────
     A string that leaves has to have been readable first, and "readable" here
     is a distance in scroll rather than a feeling: RCP_WINDOW_MIN units with
     the line standing still and nothing else arriving on top of it. The two
     have different windows because the event line stamps after the receipt it
     annotates, so both are checked. */
  {
    const receiptUp = B4_RECEIPT + 0.6;
    const evtUp = B4_EVT + 1.0;
    if (RCP_OUT - receiptUp < RCP_WINDOW_MIN || RCP_OUT - evtUp < RCP_WINDOW_MIN) {
      throw new Error("[agents] the delivery receipt leaves before anyone could have read it");
    }
    if (RCP_OUT < B4_LAND) {
      throw new Error("[agents] the receipt leaves before the delivery it is a receipt for");
    }
    /* They are the last thing in the scene that ever leaves. */
    if (RCP_OUT + RCP_OUT_DUR > HOLD_FROM) {
      throw new Error("[agents] the receipt is still leaving inside the held ending");
    }
  }

  /* Captions and the receipt pair are the only things in this scene that ever
     leave; the receipt's bound is checked above, and this is the captions'.
     The closing statement is deliberately not in either list — it stays. */
  const lastCap = CAPS[CAPS.length - 1]!;
  if (lastCap.out + Math.max(CAP_TEXT_OUT, CAP_RULE_OUT + 0.2) > HOLD_FROM) {
    throw new Error("[agents] the last caption is still leaving inside the held ending");
  }

  /* ── the phone cut's own numbers ────────────────────────────────────────
     Constants only, so these hold or fail identically at every width. The
     camera's keys run in order and never overlap (two moves at once would be
     one move nobody authored), and the last one lands before the held
     ending's still frame. Holding or failing the same on every load, the
     camera's checks run on the dev server and are not carried by the
     shipped bundle (DESIGN.md §6). */
  if (import.meta.env.DEV) {
  for (const [i, k] of CAM_PHONE.entries()) {
    const prev = CAM_PHONE[i - 1];
    if (k.z <= 0 || k.dur <= 0) throw new Error(`[agents] phone camera key ${i + 1} is not a move`);
    if (prev && k.at < prev.at + prev.dur) {
      throw new Error(`[agents] phone camera key ${i + 1} starts before key ${i} has landed`);
    }
    if (k.at + k.dur > TL_END - 2) {
      throw new Error(`[agents] phone camera key ${i + 1} is still moving in the held ending`);
    }
  }
  /* The ride along with the answer has to BE the answer's flight, or the dot
     drifts across the frame instead of riding in it. */
  const ride = CAM_PHONE.find((k) => k.at === B4_FLY && k.dur === B4_FLY_DUR && k.ease === "power1.inOut");
  if (!ride) {
    throw new Error("[agents] the phone camera no longer rides the answer's flight");
  }
  /* Reading zoom by default, medium at the widest (tasks/phone-cut-spec.md
     R1–R3): the scene opens close, and no key is wider than 0.76. A move
     interpolates z between its two ends, so the keys bound the moves too. */
  if (CAM_PHONE_START.z < 0.955) throw new Error("[agents] the phone camera opens on a wide shot");
  for (const [i, k] of CAM_PHONE.entries()) {
    if (k.z < 0.76) throw new Error(`[agents] phone camera key ${i + 1} is wider than medium`);
  }
  /* The phone camera's pose at any timeline position, on the keys' own eases,
     and where a world point lands in its frame. */
  const camAt = (t: number): { z: number; fx: number; fy: number } => {
    let from: { z: number; fx: number; fy: number } = CAM_PHONE_START;
    for (const k of CAM_PHONE) {
      if (t < k.at) break;
      const p = Math.min(1, (t - k.at) / k.dur);
      const e = gsap.parseEase(k.ease ?? "power2.inOut")(p);
      if (p < 1) {
        return { z: from.z + (k.z - from.z) * e, fx: from.fx + (k.fx - from.fx) * e, fy: from.fy + (k.fy - from.fy) * e };
      }
      from = k;
    }
    return from;
  };
  const inFrameX = (c: { z: number; fx: number }, x: number, lo = 0, hi = PHONE_FRAME_W): boolean => {
    const f = PHONE_CAM_CX + (x - c.fx) * c.z;
    return f >= lo && f <= hi;
  };
  const inFrameY = (c: { z: number; fy: number }, y: number): boolean => {
    const f = PHONE_CAM_CY + (y - c.fy) * c.z;
    return f >= 0 && f <= PHONE_FRAME_H;
  };
  /* THE HUB (R5). While each act's result lands, its frame holds the brain
     the trace left from AND the box the trace reached, whole across the
     card column. This is the owner's continuity complaint as a number: a
     frame that rests on a card with its source pushed out of shot fails. */
  const hubChecks: readonly { t: number; top: number; bottom: number; what: string }[] = [
    { t: B2_C1_RESULT, top: CARDS[0]!.y, bottom: CARDS[0]!.y + CARDS[0]!.h, what: "card 1" },
    { t: B2_C2_RESULT, top: CARDS[1]!.y, bottom: CARDS[1]!.y + CARDS[1]!.h, what: "card 2" },
    { t: B3_AMBER, top: GUARD_Y - GUARD_SIZE, bottom: CARDS[2]!.y + CARDS[2]!.h, what: "card 3 and its policy" },
    { t: B3_RESULT, top: APPROVE_Y, bottom: APPROVE_Y + APPROVE_H, what: "the approval card" },
  ];
  for (const h of hubChecks) {
    const c = camAt(h.t);
    if (
      !inFrameX(c, BRAIN_CX - BRAIN_R) ||
      !inFrameY(c, BRAIN_CY - BRAIN_R) ||
      !inFrameY(c, BRAIN_CY + BRAIN_R) ||
      !inFrameX(c, CARD_X) ||
      !inFrameX(c, CARD_X + CARD_W) ||
      (h.t >= B3_GUARD && !inFrameX(c, CARD_X + monoWidth(guard.textContent ?? "", GUARD_SIZE))) ||
      !inFrameY(c, h.top) ||
      !inFrameY(c, h.bottom)
    ) {
      throw new Error(`[agents] the phone frame at ${h.t} shows ${h.what} without the brain its trace left from`);
    }
  }
  /* The answer's ride starts on the frame the reader already has, with the
     brain it leaves from inside the central band (R8), and lands with the
     phone's wall there too. */
  const band70 = [PHONE_FRAME_W * 0.15, PHONE_FRAME_W * 0.85] as const;
  if (!inFrameX(camAt(B4_FLY), BRAIN_CX, ...band70) || !inFrameX(ride, PHONE_X, ...band70)) {
    throw new Error("[agents] the answer's ride does not start on the brain and land on the phone");
  }
  /* The asides dim this stage to a silhouette: a move inside one would hand
     the reader back a frame they never saw being reached. */
  const asides: readonly (readonly [number, number])[] = [
    [MEM_IN, MEM_FOCUS_OUT + CAM_RETURN],
    [GRD_IN, GRD_FOCUS_OUT + CAM_RETURN],
    [GUA_IN, GUA_FOCUS_OUT + CAM_RETURN],
  ];
  for (const [a, b] of asides) {
    if (CAM_PHONE.some((k) => k.at < b && k.at + k.dur > a)) {
      throw new Error(`[agents] the phone camera moves inside the aside at ${a}`);
    }
  }
  /* The pinned bands: for as long as a caption or the closing statement is
     up, the world under it sits above card 1's top and the phone's, the
     highest boxes the camera ever shows beside the wire from scene 3. Sampled
     through every move that overlaps a window. */
  const bandWindows: readonly { from: number; to: number; depth: number }[] = [
    ...CAPS.map((c, i) => ({ from: c.at, to: c.out + CAP_TEXT_OUT, depth: PHONE_BAND_CAPS[i]! })),
    { from: B4_CHANNELS, to: TL_END, depth: PHONE_BAND_CLOSE },
  ];
  if (PHONE_BAND_CAPS.length !== CAPS.length) throw new Error("[agents] a caption has no phone band depth");
  const highestBox = Math.min(CARDS[0]!.y, PHONE_Y);
  for (const w of bandWindows) {
    for (let t = w.from; t <= w.to + 1e-9; t += 0.1) {
      const c = camAt(t);
      if (c.fy + (w.depth - PHONE_CAM_CY) / c.z > highestBox - 2) {
        throw new Error(`[agents] at ${t.toFixed(1)} a box runs under the phone's pinned band`);
      }
    }
  }
  }
  /* The flat checklist: every word clear of the evidence column, every
     evidence line inside the column's own width. */
  for (const qy of QUALITIES) {
    if (Q_TEXT_X + monoWidth(qy.word, Q_WORD_SIZE) + 6 > Q_FLAT_EVID_X) {
      throw new Error(`[agents] the flat checklist's word "${qy.word}" runs into its evidence`);
    }
    if (Q_FLAT_EVID_X + monoWidth(qy.evidence, Q_EVID_SIZE) > Q_FLAT_W) {
      throw new Error(`[agents] the flat checklist's evidence "${qy.evidence}" runs off its rail`);
    }
  }
  if (Q_FLAT_PITCH < Q_FLAT_RULE_DY + 6) {
    throw new Error("[agents] two flat checklist rows sit on each other's rule");
  }
  /* The re-hung fan labels (11.5px, .agt-mem-label) have to stay on a 360
     phone's screen: the rail is Q_FLAT_W wide and the page gutter beyond it
     is 24px, so 8px short of the glass is the floor. */
  for (const t of [...memLabels, ...grdLabels, ...Array.from(guaLabel.querySelectorAll("text"))]) {
    if (FAN_LABEL_X + monoWidth(t.textContent ?? "", 11.5) > Q_FLAT_W + 24 - 8) {
      throw new Error(`[agents] a phone fan label runs off a 360 phone: ${t.textContent}`);
    }
  }

  /* ════════════════════════════════════════════════════════════════════════
     GENERATED DOM
     The two flight routes, the checklist's five rows, and the channel row.
     Written from the constants above so the markup can never drift from them.
     ════════════════════════════════════════════════════════════════════════ */

  /* A ROUTE and a LINE are two different objects, exactly as in scenes 2 and
     3. The reader sees two wires; the packets fly on guides that lie on top of
     them and run further at the machine end, into the BRAIN itself — a guide
     that stopped at the box's wall would make the last leg of each journey a
     jump. The route in is now a plain vertical: the wire comes down at the
     brain's own centre line, so the reply falls into the thing that thinks
     without turning a corner or crossing a single row of the chassis. A packet
     in this scene never crosses drawn ink, and the boot asserts are what keep
     that true when somebody edits a row. */
  gIn.setAttribute("d", `M ${IN_X} 0 L ${IN_X} ${BRAIN_CY}`);
  gOut.setAttribute("d", `M ${BRAIN_CX} ${BRAIN_CY} L ${PHONE_X} ${SPINE_Y}`);

  /* The checklist's five rows. A box, a checkmark resting at zero length
     inside it, the claim beside it, and the evidence under that — generated
     from QUALITIES so a row's y is derived from its index and its moment is
     the same datum the timeline reads. */
  /* The rules first, in their own group under the rows: a top edge for the
     list and one under each row, exactly the border-top / border-bottom the
     still's list gets from CSS. Permanent furniture — they are never drawn
     and never tweened, because the STRUCTURE of the list is not one of the
     things this scene has to prove. */
  rulesG.replaceChildren();
  rulesG.appendChild(
    svgEl("path", { class: "agt-q-rule", d: `M 0 ${Q_RULE_TOP} L ${Q_TRACK_W} ${Q_RULE_TOP}` }),
  );
  for (let i = 0; i < QUALITIES.length; i++) {
    const y = Q_Y0 + i * Q_PITCH + Q_RULE_DY;
    rulesG.appendChild(svgEl("path", { class: "agt-q-rule", d: `M 0 ${y} L ${Q_TRACK_W} ${y}` }));
  }

  qualitiesG.replaceChildren();
  const rows = QUALITIES.map((qy, i) => {
    const y = Q_Y0 + i * Q_PITCH;
    const box = svgEl("rect", {
      class: "agt-q-box",
      x: Q_X,
      y: y + 0.5,
      width: Q_BOX,
      height: Q_BOX,
      rx: 2,
    });
    const tick = svgEl("path", { class: "agt-q-tick", d: tickPath(Q_X, y + 0.5) });
    const word = svgEl("text", { class: "agt-q-word", x: Q_TEXT_X, y: (y + Q_WORD_DY).toFixed(2) });
    word.textContent = qy.word;
    const evidence = svgEl("text", {
      class: "agt-q-evidence",
      x: Q_TEXT_X,
      y: (y + Q_EVID_DY).toFixed(2),
    });
    evidence.textContent = qy.evidence;
    qualitiesG.append(box, tick, word, evidence);
    return { box, tick, word, evidence, at: qy.at };
  });

  /* The channel row, laid out from a cursor: total width first, then
     right-aligned to the phone's own wall. Each glyph is authored at the
     origin in its own 12u box and placed with a translate, so none of them
     carries an offset in its `d` and renaming a channel cannot move a mark. */
  channelsG.replaceChildren();
  /** One group per channel, so each mark-and-word pair can arrive on its own
   *  beat. The pair is grouped rather than tweened as two elements because a
   *  glyph that faded in without its own name is a mark nobody can read. */
  const chanItems: SVGGElement[] = [];
  {
    /* The glyph box hangs so its middle sits on the word's optical centre.
       Geist Mono's caps are ~0.72em, so the centre of a cap is 0.36em above
       the baseline, and the box starts half its own height above that. */
    const glyphTop = CHAN_BASE_Y - CHAN_SIZE * 0.36 - CHAN_GLYPH / 2;
    /* The marks are authored in a CHAN_ART box and scaled into place. The
       transform is static — written once here, never tweened — and the class
       is non-scaling-stroke, so the drawing grows and the hairline does not. */
    const k = (CHAN_GLYPH / CHAN_ART).toFixed(4);
    let x = CAP_X;
    for (const [i, c] of CHANNELS.entries()) {
      const item = svgEl("g", { class: "agt-chan" });
      const mark = svgEl("g", {
        transform: `translate(${x.toFixed(2)} ${glyphTop.toFixed(2)}) scale(${k})`,
      });
      mark.appendChild(svgEl("path", { class: "agt-chan-glyph", d: c.d }));
      const word = svgEl("text", {
        class: "agt-chan-word",
        x: (x + CHAN_GLYPH + CHAN_GAP).toFixed(2),
        y: CHAN_BASE_Y,
      });
      word.textContent = c.word;
      item.append(mark, word);
      channelsG.appendChild(item);
      chanItems.push(item);
      x += CHAN_WIDTHS[i]! + CHAN_SEP;
    }
  }

  /** The two packets. The one coming in is the CUSTOMER'S reply and is neutral
   *  ink; the one going out is OUR answer and is the only green in the scene.
   *  That is the rationing law being made into the plot rather than obeyed by
   *  it (BRAND §2), and it is the same pair of colours scene 3 used for the
   *  same two directions — reversed, because in that scene we spoke first. */
  const dotIn = svgEl("circle", { class: "trn-dot trn-dot-in", cx: 0, cy: 0, r: DOT_R });
  const dotOut = svgEl("circle", { class: "trn-dot trn-dot-out", cx: 0, cy: 0, r: DOT_R });
  dotsG.append(dotIn, dotOut);

  /* ── the pristine clone ────────────────────────────────────────────────
     Captured now: the composition is complete and no gsap.set has touched it,
     so this node IS the scrub's final frame. Ids stripped (a document may only
     have one of each, and the still figures are clones), packets removed, and
     the glass removed — a narrator caption cropped into a 300u window would be
     four words of a sentence lying across a diagram, and the still cards carry
     those three lines as text instead. */
  const pristine = svg.cloneNode(true) as SVGSVGElement;
  pristine.removeAttribute("id");
  for (const el of Array.from(pristine.querySelectorAll("[id]"))) el.removeAttribute("id");
  pristine.querySelector(".agt-l-dots")?.replaceChildren();
  pristine.querySelector(".trn-l-glass")?.remove();

  /** Everything traced rather than faded — every line and every wall that is
   *  STRUCTURE, plus the two checkmarks in the world's own dialect. Nothing
   *  inside the phone's screen is traced: an app does not draw itself line by
   *  line, it comes on. */
  const strokeParts: SVGGeometryElement[] = [
    wireIn,
    wireOut,
    ...traces,
    agentBox,
    brain,
    brainOut,
    phone,
    screen,
    ...cardBoxes,
    cardTick,
    conn,
    approveBox,
    yesBox,
    tktSlot,
    tktJaw,
    clickArrow,
    clickHead,
    ...rows.map((r) => r.tick),
  ];
  /** The boxes whose fill comes up behind their own outline, so each is a line
   *  before it is a surface. The yes affordance is not among them: it has no
   *  fill, because it is the one control in the scene and a filled control on
   *  a hairline dark UI reads as already pressed. */
  const boxRects: SVGRectElement[] = [agentBox, phone, screen, ...cardBoxes, approveBox];
  /** Everything that only ever fades. The thread and the reply are single
   *  groups on purpose: a screen that came on in nine pieces would be nine
   *  events, and a phone showing a conversation is one. */
  const fadeParts: SVGElement[] = [
    agentLabel,
    agentSub,
    guts,
    stampJob,
    ...cardTitles,
    ...cardResults,
    guard,
    approveTitle,
    approveWho,
    yesText,
    thread,
    replyMsg,
    answer,
    cite,
    receipt,
    evt,
    ...chanItems,

    ...caps.map((c) => c.text),
    closeText,
    ...rows.map((r) => r.evidence),
  ];

  /* ════════════════════════════════════════════════════════════════════════
     REST STATE — the inverse of the stylesheet
     ════════════════════════════════════════════════════════════════════════ */

  function restState(): void {
    gsap.set(clickMe, { opacity: 0 });
    /* The ticket parked fully behind the dispenser's mouth: the feed group
       carries the whole paper above the static clip aperture. 84 = the
       paper's height (78) plus the tilt's reach. */
    gsap.set(tktFeed, { y: -84 });
    gsap.set(pin, { opacity: 0 });
    /* Fully standing at rest — the pin's entry fade is the only entrance the
       rail column gets, so the scene is named and its five promises are made
       before a single stroke of the world is drawn. */
    gsap.set(title, { opacity: 1, y: 0 });
    /* Every checklist row unticked and unlit. The stylesheet already paints
       them this way, but the scrub tweens the word's ink, so rest owes an
       explicit inverse for it. */
    gsap.set(
      rows.map((r) => r.word),
      { fill: COLOR.textDim },
    );
    /* The memory close-up fully folded: curves at zero length, labels dark,
       the checklist at scale 1 about the pivot it will use, every row and the
       stage at full ink. */
    gsap.set([...memCurves, ...grdCurves, guaCurve], { drawSVG: "0% 0%" });
    gsap.set([...memLabels], { opacity: 0 });
    gsap.set([...grdLabels, guaLabel], { opacity: 0 });
    gsap.set(cam, { scale: 1, x: 0, y: 0, transformOrigin: "0px 0px" });
    gsap.set(svg, { opacity: 1 });
    gsap.set(rulesG, { opacity: 1 });
    gsap.set(
      rows.flatMap((r) => [r.word, r.box]),
      { opacity: 1 },
    );
    gsap.set(strokeParts, { drawSVG: "0% 0%" });
    gsap.set(boxRects, { fillOpacity: 0 });
    /* The three boxes that ever change colour, put back to the ink the
       stylesheet paints them in. All three sit on the same rung, which is why
       there is one constant and not three. */
    gsap.set([agentBox, cardBoxes[2]!, yesBox], { stroke: COLOR.hairlineStrong });
    gsap.set(fadeParts, { opacity: 0 });
    /* The affordance is unpressed and pivots on its own middle. A bbox origin
       rather than svgOrigin: this scene has no camera, but the rule is the
       rule, and a bbox origin cannot be wrong under a transform that arrives
       later. */
    gsap.set(yesGroup, { scale: 1, transformOrigin: "50% 50%" });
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
    /* The closing statement rests exactly as a caption does — it is only its
       exit that differs, and a rest state owes an inverse for the way in. */
    gsap.set(closeRule, { drawSVG: "50% 50%" });
    gsap.set(closeText, { y: CAP_RISE, scaleX: CAP_TRACK, transformOrigin: "0% 50%" });
    /* Packets parked where their own journey starts rather than at the scene
       origin — same insurance as scenes 2 and 3. A circle authored at 0,0 sits
       in the viewBox's corner until something moves it, so the failure mode of
       a beat that forgets to place one is a dot floating over the drawing;
       parked, the same mistake puts it on its own route. */
    gsap.set(dotIn, { opacity: 0, scale: 1, x: IN_X, y: 0, transformOrigin: "50% 50%" });
    gsap.set(dotOut, {
      opacity: 0,
      fill: COLOR.greenDim,
      scale: 1,
      x: BRAIN_CX,
      y: SPINE_Y,
      transformOrigin: "50% 50%",
    });
  }

  /* ════════════════════════════════════════════════════════════════════════
     THE STILL STATE  (< 768px, and prefers-reduced-motion)
     Same information, delivered by layout instead of by time (DESIGN §3).
     ════════════════════════════════════════════════════════════════════════ */

  function buildStill(reduced: boolean): () => void {
    const frag = doc.createDocumentFragment();

    function figure(box: string, cls?: string): HTMLElement {
      const wrap = doc.createElement("div");
      wrap.className = cls ? `trn-card-figure ${cls}` : "trn-card-figure";
      const clone = pristine.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("viewBox", box);
      // As tall as its own window is deep, so nothing letterboxes.
      const n = box.split(" ");
      clone.style.aspectRatio = `${n[2]} / ${n[3]}`;
      wrap.appendChild(clone);
      return wrap;
    }

    /* The scene's name, once, at the head of the block — the same two lines
       the pin's rail carries, in HTML because a still has no rail. */
    function stillTitle(): HTMLElement {
      const wrap = doc.createElement("div");
      wrap.className = "trn-still-title";
      /* The rail's own two-tone kicker, rebuilt: the number a rung brighter
         than the word, same as the pinned version. A still that quoted the
         string but dropped the treatment would be a second design. */
      const k = doc.createElement("p");
      k.className = "agt-kicker";
      const num = doc.createElement("span");
      num.className = "agt-kicker-num";
      num.textContent = TITLE_NUM;
      k.append(num, doc.createTextNode(` · ${TITLE_NAME}`));
      const h = doc.createElement("p");
      h.className = "trn-still-head";
      h.textContent = TITLE_HEAD;
      wrap.append(k, h);
      return wrap;
    }

    /* The checklist, as a checklist. This is the one part of the scene that
       survives the fallback by CHANGING FORM rather than by being cropped, and
       it survives better than it started: five claims and their five pieces of
       evidence, in a list, on a device that is good at lists. Every row is
       already checked, because in a still there is no "yet". */
    function stillChecklist(): HTMLElement {
      const ul = doc.createElement("ul");
      ul.className = "agt-still-list";
      for (const qy of QUALITIES) {
        const li = doc.createElement("li");
        li.className = "agt-still-row";
        const mark = document.createElementNS(SVG_NS, "svg");
        mark.setAttribute("class", "agt-still-tick");
        mark.setAttribute("viewBox", `0 0 ${Q_BOX + 1} ${Q_BOX + 1}`);
        mark.setAttribute("aria-hidden", "true");
        mark.append(
          svgEl("rect", { class: "agt-q-box", x: 0.5, y: 0.5, width: Q_BOX, height: Q_BOX, rx: 1 }),
          svgEl("path", { class: "agt-q-tick", d: tickPath(0.5, 0.5) }),
        );
        const body = doc.createElement("div");
        const w = doc.createElement("span");
        w.className = "agt-still-q";
        w.textContent = qy.word;
        const e = doc.createElement("span");
        e.className = "agt-still-e";
        e.textContent = qy.evidence;
        body.append(w, e);
        li.append(mark, body);
        ul.appendChild(li);
      }
      return ul;
    }

    /* Kicker, then what happened, then — where the beat has one — what it
       meant, the third line being the sentence the glass says over this beat
       in the scrubbed version. The pickup has no narrator and gets no third
       voice either. */
    /* The channel row, rebuilt as a strip. Same CHANNELS const, same four
       marks; the glyph `d`s are authored in a CHAN_ART box so a viewBox of
       exactly that size renders them at whatever the stylesheet asks for. */
    function stillChannels(): HTMLElement {
      const ul = doc.createElement("ul");
      ul.className = "agt-still-chans";
      for (const c of CHANNELS) {
        const li = doc.createElement("li");
        li.className = "agt-still-chan";
        const mark = document.createElementNS(SVG_NS, "svg");
        mark.setAttribute("viewBox", `0 0 ${CHAN_ART} ${CHAN_ART}`);
        mark.setAttribute("aria-hidden", "true");
        mark.appendChild(svgEl("path", { class: "agt-chan-glyph", d: c.d }));
        const w = doc.createElement("span");
        w.textContent = c.word;
        li.append(mark, w);
        ul.appendChild(li);
      }
      return ul;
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
      /* The platform string this beat produces. The scrubbed version puts
         these in the checklist's evidence rows; a still reader gets them
         twice, in the list above and on the card whose beat they belong to,
         which is the right kind of redundancy for the most copy-pasteable
         words on the page. */
      const e = doc.createElement("p");
      e.className = "trn-still-event";
      e.textContent = event;
      el.appendChild(e);
      return el;
    }

    frag.appendChild(stillTitle());
    if (reduced) {
      /* The finished frame whole, then the checklist, then the argument as
         four close-ups — because at 1120u wide this scene's 10.5u mono is
         about 4px, and every claim it makes is made in mono. */
      const lede = doc.createElement("p");
      lede.className = "eng-still-lede";
      lede.textContent = "An agent of yours reads the reply, looks things up, waits for a human on the one action that matters, and answers back.";
      frag.append(lede, figure(STILL_WHOLE));
    }
    frag.appendChild(stillChecklist());
    for (const v of STILL_VIEW) {
      const el = block(v.kicker, v.text, v.glass, v.event);
      /* One or two windows: a beat whose mechanism cannot be held by a single
         window without slicing something is drawn as two stacked, each whole. */
      for (const b of v.boxes) el.appendChild(figure(b, (v as { cls?: string }).cls));
      /* The beat that makes the multi-channel claim carries the row that
         proves it — in the scrub that row is on the glass, and the glass is
         stripped out of every still figure. */
      if (v.chans) el.appendChild(stillChannels());
      frag.appendChild(el);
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
     Two lines, revealed on a scrub as the section rises. Same construction as
     the first bridge (turn.ts), on its own trigger and its own class.
     ════════════════════════════════════════════════════════════════════════ */

  function buildBridge(): void {
    /* ── the through-wire's path, measured off the real text ────────────────
       Five anchors, all runtime boxes: scene 3's arrowhead (entry x), the era
       phrase (the underline), the two sentences (the side rail's stations),
       and scene 4's inbound wire (exit x). Built here rather than authored,
       because centred responsive text has no author-time coordinates. Called
       after fonts are ready (see the mm.add below), so the boxes are true. */
    const svgB = doc.querySelector<SVGSVGElement>("#agt-bridge-svg");
    const bwire = doc.querySelector<SVGPathElement>("#agt-bwire");
    const bdot = doc.querySelector<SVGCircleElement>("#agt-bdot");
    const eraCaret = doc.querySelector<HTMLElement>("#agt-era-caret");
    const eraPhrase = doc.querySelector<HTMLElement>("#agt-era-phrase");
    const eraLetters = Array.from(doc.querySelectorAll<HTMLElement>("#agt-era-word .agt-era-ch"));
    const sectionB = doc.querySelector<HTMLElement>("#bridge-agents");

    gsap.set(bridgeLines, { opacity: 0, y: 22 });

    let fractions: number[] = [];
    let totalLen = 0;
    /* Arc-length fraction where the rider crosses the second sentence's
       latitude -- found by bisection on the measured path (the grand sweep
       is one curve; there is no seam at that latitude to read it from). */
    let fL2 = 0;
    /* The selection's geometry, captured with the path's: the base band's box,
       the serif word's own (taller) band, and the underline's x-range that
       maps the dot's position onto both. */
    let selGeom: { hlX0: number; hlX1: number; wX0: number; wX1: number; ux0: number; ux1: number } | null = null;
    const eraHl = doc.querySelector<HTMLElement>("#agt-era-hl");
    const eraHlWord = doc.querySelector<HTMLElement>("#agt-era-hl-word");
    const eraWordEl = doc.querySelector<HTMLElement>("#agt-era-word");
    /* THE WIRE NEEDS WIDTH. Below ~900px the sentence spans nearly the full
       viewport: there is no corner for the flask bend, and the journey
       degenerates into one long kinked line wandering a black runway (user
       report at 768). Narrow screens take the no-wire branch below — the
       era still types itself; the through-line is a wide-screen luxury.
       Measured once at fonts.ready with the path itself; crossing the
       boundary needs a reload, like every other boot-measured geometry. */
    const wireFits = sectionB ? sectionB.getBoundingClientRect().width >= 900 : false;
    /* A PHONE gets the wire back (user call: "the same kinda thing in
       mobile"), routed through the side margins instead of across a corner
       the column does not have -- see phonePath. 768-899 keeps the no-wire
       branch: a tablet column has neither the laptop's corner nor margins
       this narrow. */
    const onPhone = window.matchMedia(PHONE_MOTION).matches;
    if ((wireFits || onPhone) && svgB && bwire && bdot && eraPhrase && sectionB && bridgeLines.length >= 3) {
      const r = sectionB.getBoundingClientRect();
      const ph = eraPhrase.getBoundingClientRect();
      const l2 = bridgeLines[1]!.getBoundingClientRect();
      const l3 = bridgeLines[2]!.getBoundingClientRect();
      const doorHead = doc.querySelector<SVGPathElement>("#trn-door-head");
      const wireIn = doc.querySelector<SVGPathElement>("#agt-wire-in");
      const dh = doorHead ? doorHead.getBoundingClientRect() : null;
      const wi = wireIn ? wireIn.getBoundingClientRect() : null;
      /* THE CONNECTION IS TO ENDPOINTS, NOT EDGES (user catch: the wire did
         not meet either scene). Scene 3's arrowhead lives in a PINNED
         element: measured at boot it reports its pre-pin position, but by
         the time the reader is here the pin has carried it its full travel
         down the page. Its resting place is derivable without scrolling:
         the pinned frame ends flush at its own section's bottom, so
         final = sectionBottom - frameHeight + offsetInFrame. Scene 4 has
         not pinned yet when the bridge plays, so its wire-in measures true
         as-is. Both endpoints land OUTSIDE this svg's box -- overflow is
         visible, and that overdraw IS the connection. */
      const s3 = doc.querySelector<HTMLElement>("#scene-turn");
      const trnPin = doc.querySelector<HTMLElement>("#trn-pin");
      let entryX = r.width * 0.42;
      let entryY = -6;
      if (dh && s3 && trnPin) {
        const s3r = s3.getBoundingClientRect();
        const pr = trnPin.getBoundingClientRect();
        entryX = dh.left + dh.width / 2 - r.left;
        entryY = s3r.bottom - pr.height + (dh.top + dh.height / 2 - pr.top) - r.top;
      }
      const exitX = wi ? wi.left - r.left : r.width * 0.5;
      const exitY = wi ? wi.top - r.top : r.height + 8;
      /* The underline hangs off the MONO tail's box, not the phrase's: the
         27px serif word inflates the phrase box downward and the rule
         floated below the text it belongs to (user catch). */
      const tail = doc.querySelector<HTMLElement>("#agt-era-tail");
      const tr = tail ? tail.getBoundingClientRect() : ph;
      const uy = tr.bottom - r.top - 5; // a true underline offset, ~3px under the baseline (user-tuned); it crosses the serif g's descender the way any underline crosses descenders
      const ux0 = ph.left - r.left - 18;
      const ux1 = ph.right - r.left + 4;
      const l2y = l2.top + l2.height / 2 - r.top;
      const maxSentRight = Math.max(l2.right, l3.right) - r.left;
      /* One path, five segments, each continuing from the last point. The
         fractions of the cumulative arc length at each seam are what the
         timeline's tweens are written against -- geometry and schedule are
         the same numbers, scene 3's tracker discipline. */
      const dive = (uy - entryY) * 0.5;
      /* Tangent-continuous into the underline (user catch: the first draft
         arrived at ~45 degrees and KINKED flat at the last moment): the
         second control point sits at the underline's own height, so the
         curve arrives horizontal -- already flowing into the rule it is
         about to draw. One sweep, no corner. */
      /* THE EXIT IS THE ENTRY'S MIRROR (user call, insisted on: "it should
         be the same curve or the angle... so that symmetry is maintained").
         The dive's recipe is: control along the incoming tangent at HALF the
         travel, control on the target line 170px before the endpoint. The
         exit is that recipe reflected across the underline: 170px back-off
         leaving the rule (mirror of the arrival's 170), and a control at
         half the drop on the rail (mirror of the dive's half-travel). Same
         numbers, same angles, opposite corner.

         The mirror cannot copy the terrain (the entry curves over empty
         air; the exit curves over the sentence). An earlier round bought
         "land just past queue." by lifting the second control to 0.8 of
         the drop -- which snapped the curve to vertical at the corner and
         killed the flask-neck character the entry has (user catch: "the
         curvature is perfect in the beginning"). The control is back at
         the TRUE half-travel mirror; staying off the text is the clearance
         sampler's job alone, pushing the rail out only as far as the flask
         sweep actually needs. */
      /* THE BEND LIVES ABOVE "ue." (user call, sketch-precise): the rail is
         PINNED a step past the sentence's right edge -- no clearance loop
         pushing it into the far field. What keeps the sweep off the glyphs
         is the shape itself: the control reaches scale to the actual span
         between the era's right edge and the rail (the entry's 170 was
         authored for a 360px span; this side's span is half that, and the
         un-scaled reach overshot the rail and bulged). Front-loading the
         horizontal (0.55 of the span) holds the curve in the corridor over
         the sentence's tail, and the half-drop second control gives the
         same flask flare the entry has, breaking downward exactly at the
         corner. */
      /* STRAIGHT UNTIL THE WORD IS OVER (user call, third round -- the
         cubic's early dip kept grazing "ue" at viewport widths other than
         the tested one, because where a cubic dips is width-dependent). A
         LINE SEGMENT cannot dip: the wire holds the underline's exact
         height until 8px past the sentence's measured right edge, and only
         then curls -- a compact flask flare, 84px wide, quarter-turning to
         vertical. Clearance by construction, at every width. */
      /* Tucked in against the period (user call: the bend floated too far
         right of "queue."): the reach ends 4px past the glyphs and the
         quadrant tightened to 62 -- the corner now hugs the word. */
      const bendX = maxSentRight + 2;
      const CURL_W = 46;
      const sideX = bendX + CURL_W;
      /* Everything above is the laptop's; a phone swaps in its own five
         segments and underline range, and everything below runs as is. */
      const pw = onPhone ? phonePath(r, ph, eraPhrase) : null;
      const segs = pw ? pw.segs : [
        `M ${entryX.toFixed(1)} ${entryY.toFixed(1)} C ${entryX.toFixed(1)} ${(entryY + dive).toFixed(1)} ${(ux0 - 170).toFixed(1)} ${uy.toFixed(1)} ${ux0.toFixed(1)} ${uy.toFixed(1)}`,
        `L ${ux1.toFixed(1)} ${uy.toFixed(1)}`,
        `L ${bendX.toFixed(1)} ${uy.toFixed(1)}`,
        /* The corner is a QUADRANT, not a stretched shoulder (user catch,
           against their screenshot: the entry turns inside a compact ~84px
           square; the old exit curl reached its endpoint all the way down
           at the second sentence's latitude, smearing the turn across the
           whole drop). Same 84 on both axes, 0.55 control ratio -- the
           entry corner's own proportions, mirrored. */
        `C ${(bendX + CURL_W * 0.55).toFixed(1)} ${uy.toFixed(1)} ${sideX.toFixed(1)} ${(uy + CURL_W * 0.45).toFixed(1)} ${sideX.toFixed(1)} ${(uy + CURL_W).toFixed(1)}`,
        /* Short control reaches (60/90, was 120/160): the shoulder already
           spent its turn, so the run to the drop is a near-straight glide --
           one curve at the top, one straight fall, done (user call: the
           circular curvature belongs at the beginning; the end had too much
           curve). The 90 keeps just enough blend to arrive vertical at the
           tip. */
        `C ${sideX.toFixed(1)} ${(uy + CURL_W + 70).toFixed(1)} ${exitX.toFixed(1)} ${(exitY - 90).toFixed(1)} ${exitX.toFixed(1)} ${exitY.toFixed(1)}`,
      ];
      bwire.setAttribute("d", segs.join(" "));
      if (eraHl && eraHlWord && eraWordEl) {
        const wr = eraWordEl.getBoundingClientRect();
        /* The phone's underline can be shorter than the band (a wrapped era
           is underlined on its last line only), so the band and the word's
           step are mapped onto the underline in proportion: the selection
           completes exactly as the dot leaves the rule. */
        selGeom = pw
          ? { hlX0: pw.ux0, hlX1: pw.ux1, wX0: pw.at(wr.left - 4), wX1: pw.at(wr.right + 4), ux0: pw.ux0, ux1: pw.ux1 }
          : {
              hlX0: ph.left - r.left - 8,
              hlX1: ph.right - r.left + 8,
              wX0: wr.left - r.left - 4,
              wX1: wr.right - r.left + 4,
              ux0,
              ux1,
            };
      }
      /* Seam fractions, measured: a temp path per prefix, appended so the
         engine will measure it, then removed. */
      const lens: number[] = [];
      for (let k = 1; k <= segs.length; k++) {
        const tmp = svgEl("path", { d: segs.slice(0, k).join(" "), fill: "none" });
        svgB.appendChild(tmp);
        lens.push((tmp as SVGPathElement).getTotalLength());
        tmp.remove();
      }
      totalLen = lens[lens.length - 1]!;
      fractions = lens.map((L) => L / totalLen);
      /* The second sentence's latitude, bisected on the sweep (y is
         monotonic there: both controls sit between the underline and the
         endpoint). 24 halvings of a few-hundred-px span is sub-pixel. */
      /* Five segments now (the straight reach past the sentence is its own
         L) -- the swell latitude lives in the curl-and-tail region, where y
         is monotonic (the reach holds level at uy; everything after only
         descends). */
      if (lens.length === 5) {
        let lo = lens[2]!;
        let hi = lens[4]!;
        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2;
          if (bwire.getPointAtLength(mid).y < l2y) lo = mid;
          else hi = mid;
        }
        fL2 = lo / totalLen;
      }
    }

    /* ── the phone's route ────────────────────────────────────────────────
       On a phone the copy fills the width, so there is no corner beside it
       for the laptop's flask bends: they move into the page's side margins.
       Same five segments, same roles, so the seams, the bisection, the
       renderer and the timeline above and below run unchanged:
         1  an S from scene 3's arrowhead down to the left margin, arriving
            vertical, then a compact quadrant into the underline (tangent
            to it: no kink where the curve meets the rule)
         2  the underline, under the era's LAST line (it wraps on a narrow
            phone; the rule then spans that line's own width)
         3  the level reach out to the right margin
         4  the mirrored quadrant, turning down
         5  the straight fall past both sentences, then one curve to the exit
            x, arriving vertical over scene 4's inbound wire
       The right margin mirrors the left one across the screen, pushed out
       only as far as clearing the sentences needs. */
    function phonePath(
      r: DOMRect,
      ph: DOMRect,
      phrase: HTMLElement,
    ): { segs: string[]; ux0: number; ux1: number; at: (x: number) => number } {
      const R = 14; // both quadrants' radius
      const K = 0.55; // a quadrant's control reach, the laptop corner's ratio
      const EDGE = 10; // the wire's least distance from the screen's edge (the dot's radius clears too)
      const CLEAR = 12; // the fall's least distance from the sentences' glyphs
      /* Glyph boxes, from the text itself: a block line's box is the column's
         width, and the space the wire lives in is what the GLYPHS leave. */
      const glyphs = (el: Element): DOMRect[] => {
        const out: DOMRect[] = [];
        const walk = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const rg = doc.createRange();
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          rg.selectNodeContents(n);
          for (const b of Array.from(rg.getClientRects())) if (b.width > 0) out.push(b);
        }
        return out;
      };
      const tails = (doc.querySelector("#agt-era-tail") ?? phrase).getClientRects();
      const last = tails[tails.length - 1] ?? ph;
      const all = glyphs(phrase);
      const onLast = all.filter((b) => {
        const m = (b.top + b.bottom) / 2;
        return m >= last.top && m <= last.bottom;
      });
      const line = onLast.length ? onLast : [ph];
      /* The selection band spans the phrase's box, and a WRAPPED inline-block
         is as wide as the column, not its text: a slab far past both lines,
         over the wire's own bend. Fitted here to the glyphs' extent. */
      let bandL = ph.left - 8;
      let bandR = ph.right + 8;
      if (eraHl && onLast.length < all.length) {
        bandL = Math.min(...all.map((b) => b.left)) - 8;
        bandR = Math.max(...all.map((b) => b.right)) + 8;
        eraHl.style.left = `${(bandL - ph.left).toFixed(1)}px`;
        eraHl.style.right = `${(ph.right - bandR).toFixed(1)}px`;
      }
      const lineL = Math.min(...line.map((b) => b.left)) - r.left;
      const lineR = Math.max(...line.map((b) => b.right)) - r.left;
      const below = [...glyphs(bridgeLines[1]!), ...glyphs(bridgeLines[2]!)];
      const belowR = Math.max(...below.map((b) => b.right)) - r.left;
      const belowB = Math.max(...below.map((b) => b.bottom)) - r.top;
      const screenL = -r.left;
      const screenR = doc.documentElement.clientWidth - r.left;
      const uy = last.bottom - r.top - 5; // the laptop's offset off the mono tail's box

      /* Entry: the arrowhead where Turn's LAST phone key leaves it, which
         Turn's phone build publishes in its stage's frame units (turn.ts),
         converted through that svg's box, then carried down by the laptop's
         rule: the pinned frame ends flush at its section's bottom. Turn
         builds before this scene (main.ts sceneBuilders), so the number is
         there; if Turn's phone build did not run, the wire drops in from
         the top edge at the middle instead of pointing somewhere wrong. */
      let entryX = r.width * 0.5;
      let entryY = -6;
      const trnPin = doc.querySelector<HTMLElement>("#trn-pin");
      const trnSvg = doc.querySelector<SVGSVGElement>("#trn-svg");
      const s3 = doc.querySelector<HTMLElement>("#scene-turn");
      const head = trnPin?.dataset.doorHead?.split(" ").map(Number);
      if (trnPin && trnSvg && s3 && head && head.length === 2) {
        const vb = trnSvg.viewBox.baseVal;
        const sr = trnSvg.getBoundingClientRect();
        const pr = trnPin.getBoundingClientRect();
        const k = Math.min(sr.width / vb.width, sr.height / vb.height);
        entryX = sr.left + (sr.width - vb.width * k) / 2 + (head[0]! - vb.x) * k - r.left;
        const hy = sr.top + (sr.height - vb.height * k) / 2 + (head[1]! - vb.y) * k;
        entryY = s3.getBoundingClientRect().bottom - pr.height + (hy - pr.top) - r.top;
      }
      /* Exit: the inbound wire's top tip as the Agents pin's FIRST frame
         shows it -- computed from the opening camera, not measured, so it
         holds whatever frame the camera is on when this runs. The phone
         stacks the rail above the stage, so the wire resumes under the
         rail; this one ends at the bridge's bottom edge, above that x. */
      const ar = svg.getBoundingClientRect();
      const ka = Math.min(ar.width / PHONE_FRAME_W, ar.height / PHONE_FRAME_H);
      const wx = PHONE_CAM_CX + CAM_PHONE_START.z * (wireIn.getPointAtLength(0).x - CAM_PHONE_START.fx);
      const exitX = ar.left + (ar.width - PHONE_FRAME_W * ka) / 2 + wx * ka - r.left;
      const exitY = r.height;

      /* The left bend: 18px ahead of the era like the laptop's rule, but
         never nearer the edge than EDGE. The right one mirrors it across the
         screen, unless the rule or the sentences need it further out. */
      const leftX = Math.max(screenL + EDGE, lineL - 18 - R);
      const ux0 = leftX + R;
      const sideX = Math.min(screenR - EDGE, Math.max(screenL + screenR - leftX, belowR + CLEAR, lineR + 4 + R));
      const bendX = sideX - R;
      const ux1 = Math.min(lineR + 4, bendX);
      const fallY = Math.max(uy + R, belowB + CLEAR);
      const dive = (uy - R - entryY) * 0.5;
      const land = Math.min(70, (exitY - fallY) * 0.5);
      const f = (n: number): string => n.toFixed(1);
      return {
        segs: [
          `M ${f(entryX)} ${f(entryY)} C ${f(entryX)} ${f(entryY + dive)} ${f(leftX)} ${f(uy - R - dive)} ${f(leftX)} ${f(uy - R)} ` +
            `C ${f(leftX)} ${f(uy - R + K * R)} ${f(ux0 - K * R)} ${f(uy)} ${f(ux0)} ${f(uy)}`,
          `L ${f(ux1)} ${f(uy)}`,
          `L ${f(bendX)} ${f(uy)}`,
          `C ${f(bendX + K * R)} ${f(uy)} ${f(sideX)} ${f(uy + R - K * R)} ${f(sideX)} ${f(uy + R)}`,
          `L ${f(sideX)} ${f(fallY)} C ${f(sideX)} ${f(fallY + land)} ${f(exitX)} ${f(exitY - land)} ${f(exitX)} ${f(exitY)}`,
        ],
        ux0,
        ux1,
        /* A screen x across the era's band, as the same fraction of the rule. */
        at: (x) => ux0 + ((x - bandL) / (bandR - bandL)) * (ux1 - ux0),
      };
    }

    /* The traveller's renderer: a pure function of one number, so the reverse
       scrub takes the journey apart exactly (turn.ts's applyCam discipline).
       The dot sits AT the draw head -- the wire exists because the dot has
       been there, which is what "the dot inks the underline" means. */
    const journey = { p: 0 };
    const renderJourney = (): void => {
      if (!bwire || !bdot || !totalLen) return;
      const pt = bwire.getPointAtLength(journey.p * totalLen);
      gsap.set(bdot, { attr: { cx: pt.x.toFixed(2), cy: pt.y.toFixed(2) } });
      gsap.set(bwire, { drawSVG: `0% ${(journey.p * 100).toFixed(3)}%` });
      /* The selection follows the traveller: while the dot is on the
         underline segment its x maps linearly across the phrase, and each
         band fills exactly as far as the dot has reached its own box --
         the base band at the mono's height, the serif word's band at its
         taller one, like a real selection's per-run boxes. */
      if (selGeom && eraHl && eraHlWord && fractions.length >= 2) {
        const f1 = fractions[0]!;
        const f2 = fractions[1]!;
        const su = Math.max(0, Math.min(1, (journey.p - f1) / (f2 - f1)));
        const dotX = selGeom.ux0 + su * (selGeom.ux1 - selGeom.ux0);
        const base = Math.max(0, Math.min(1, (dotX - selGeom.hlX0) / (selGeom.hlX1 - selGeom.hlX0)));
        const word = Math.max(0, Math.min(1, (dotX - selGeom.wX0) / (selGeom.wX1 - selGeom.wX0)));
        gsap.set(eraHl, { scaleX: base.toFixed(4) });
        gsap.set(eraHlWord, { scaleX: word.toFixed(4) });
      }
    };
    if (bwire && bdot && totalLen) {
      gsap.set(bwire, { drawSVG: "0% 0%" });
      renderJourney();
    }

    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      onUpdate: renderJourney,
      scrollTrigger: {
        trigger: "#bridge-agents",
        start: "top 92%",
        /* The runway ends where the NEXT scene's pin begins -- BY REFERENCE,
           not arithmetic. "top -85%" missed a ~140px layout interaction
           between the sections, so the pin engaged while the journey was
           still ~4% from done and the hand-off tore (the user saw the seam
           mismatch; a parallel session had instrumented the same bug and its
           fix was lost in a revert). endTrigger states the intent directly:
           this timeline's end IS the moment scene 4's top reaches the
           viewport top, whatever the layout between here and there does. */
        endTrigger: "#scene-agents",
        end: "top top",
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

    if (bwire && bdot && totalLen && fractions.length === 5) {
      const [f1, f2] = fractions;
      /* The journey, seam by seam. The underline segment (f1..f2) is run at
         ease "none" so the inking reads at the reader's own scroll speed;
         the exit accelerates, because scene 4 is pulling. */
      tl.fromTo(bdot, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: false }, 0.1);
      /* THE JOURNEY IS TWO TWEENS, NOT FIVE (user catch, twice: the dot kept
         "waiting"). Per-segment inOut eases start and end at ZERO VELOCITY --
         no gap on the clock, but the traveller braked to a halt at every
         seam. Constant speed has no seams to stall at -- but ONE constant
         speed gave the descent (the longest arc, playing over an
         already-empty frame) most of the remaining scroll (user call: "when
         it needs to come down, there is no room up"). So: the dive (from
         rest, arriving at speed), the underline leg at 2x the cruise (user
         call: the writing wanted pace too -- the typing compresses with it,
         it is computed from the same window), then the
         descent running the same wire 6x faster (2.4x still read as a crawl
         -- user call: speed the RIDER, not the scroll) -- the dot finishes
         writing and GOES, because scene 4 is pulling. It arrives early; the
         pad at the end holds the completed wire still for a beat before the
         pin takes over. Arrival is a state, not a wait. The landmark times
         are COMPUTED from the measured arc-length fractions, so the letters
         and pulses fire when the dot actually passes, whatever this
         viewport's geometry made of the path. */
      const t0 = 3.25; // dive ends, cruise begins
      const SPEED = (1 - f1!) / 4.0; // arc-length per timeline unit: the cruise pace
      const CRUISE_UL = (f2! - f1!) / (SPEED * 2);
      const DROP = (1 - f2!) / (SPEED * 6);
      const tU1 = t0 + CRUISE_UL;
      const tEnd = tU1 + DROP;
      tl.fromTo(journey, { p: 0 }, { p: f1!, duration: 3.2, ease: "power1.in", immediateRender: false }, 0.05);
      tl.fromTo(journey, { p: f1! }, { p: f2!, duration: CRUISE_UL, ease: "none", immediateRender: false }, t0);
      tl.fromTo(journey, { p: f2! }, { p: 1, duration: DROP, ease: "none", immediateRender: false }, tU1);
      tl.fromTo(bdot, { opacity: 1 }, { opacity: 0, duration: 0.25, immediateRender: false }, tEnd - 0.25);
      /* The settled beat: an empty spacer so the scroll after arrival shows
         the finished, connected wire -- not a crawling dot. */
      tl.to({}, { duration: Math.max(0, 6.6 - tEnd) }, tEnd);

      /* The era types itself WHILE the dot inks the underline beneath it --
         the traveller writes the era in as it passes (user's wow). */
      if (eraCaret && eraLetters.length) {
        gsap.set(eraLetters, { opacity: 0 });
        tl.fromTo(eraCaret, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, t0 - 0.2);
        /* Floor low enough that the word always fits the (now 2x faster)
           underline window -- 0.12 was authored for the wide window and
           would push the last letters past the caret's exit. */
        const step = Math.max(0.05, (tU1 - t0 - 0.25) / eraLetters.length);
        eraLetters.forEach((ch, i) => {
          tl.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: 0.16, immediateRender: false }, t0 + 0.1 + i * step);
        });
        tl.fromTo(eraCaret, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, tU1);
      }
      if (eraPhrase) {
        /* ::selection paints TEXT too (user catch): the site's selection rule
           is green behind, full --text ink on top. The words whiten across
           the same window the band sweeps them, ease none to ride the dot. */
        tl.fromTo(
          eraPhrase,
          { color: "#6e6e6e" },
          { color: "#ededed", duration: Math.max(0.4, tU1 - t0 - 0.1), ease: "none", immediateRender: false },
          t0 + 0.1,
        );
      }
      /* The reply passes the sentence about itself, and the sentence notices:
         a brightness swell as the dot crosses its latitude, then it settles. */
      const tL2 = tU1 + (DROP * (fL2 - f2!)) / (1 - f2!);
      tl.fromTo(bridgeLines[1]!, { color: "#a1a1a1" }, { color: "#ededed", duration: 0.35, immediateRender: false }, tL2 - 0.15);
      tl.fromTo(bridgeLines[1]!, { color: "#ededed" }, { color: "#a1a1a1", duration: 0.6, immediateRender: false }, tL2 + 0.4);
    } else if (eraCaret && eraLetters.length) {
      /* No wire (svg missing or zero-length path): the typing still plays. */
      gsap.set(eraLetters, { opacity: 0 });
      tl.fromTo(eraCaret, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, 3.05);
      eraLetters.forEach((ch, i) => {
        tl.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: 0.16, immediateRender: false }, 3.35 + i * 0.2);
      });
      tl.fromTo(eraCaret, { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, 4.98);
      if (eraPhrase) {
        tl.fromTo(eraPhrase, { color: "#6e6e6e" }, { color: "#a1a1a1", duration: 0.5, immediateRender: false }, 5.0);
      }
    }
  }

  /* ════════════════════════════════════════════════════════════════════════
     THE SCRUB
     ════════════════════════════════════════════════════════════════════════ */

  /* ── the phone's camera ─────────────────────────────────────────────────
     Three numbers, tweened as a plain object by the phone build only and
     written out as the stage svg's viewBox (see CAM_PHONE). The glass and
     the closing statement get the inverse, so they stay in the frame's top
     band at their authored size while the world moves under them. */
  const camState = { z: CAM_PHONE_START.z, fx: CAM_PHONE_START.fx, fy: CAM_PHONE_START.fy };
  function applyCam(): void {
    const { z, fx, fy } = camState;
    const vx = fx - PHONE_CAM_CX / z;
    const vy = fy - PHONE_CAM_CY / z;
    svg.setAttribute(
      "viewBox",
      `${vx.toFixed(3)} ${vy.toFixed(3)} ${(PHONE_FRAME_W / z).toFixed(3)} ${(PHONE_FRAME_H / z).toFixed(3)}`,
    );
    const k = (1 / z).toFixed(5);
    glass.setAttribute(
      "transform",
      `translate(${(vx + PHONE_GLASS_DX / z).toFixed(3)} ${(vy + PHONE_GLASS_DY / z).toFixed(3)}) scale(${k})`,
    );
    closing.setAttribute(
      "transform",
      `translate(${(vx + PHONE_CLOSE_DX / z).toFixed(3)} ${(vy + PHONE_CLOSE_DY / z).toFixed(3)}) scale(${k})`,
    );
  }

  /** The phone's rail and fans: the checklist laid flat (Q_FLAT_*) and the
   *  three asides' fans re-hung under it (FAN_*). Every write is an attribute
   *  through the ledger, before restState, so each drawSVG rest measures the
   *  phone's path and not the laptop's. */
  function layPhoneRail(ledger: ReturnType<typeof domLedger>): void {
    ledger.attr(checklist, "viewBox", `0 0 ${Q_FLAT_W} ${Q_FLAT_H}`);
    const ruleEls = Array.from(rulesG.querySelectorAll("path"));
    ruleEls.forEach((el, i) => {
      const y = i === 0 ? Q_RULE_TOP : Q_Y0 + (i - 1) * Q_FLAT_PITCH + Q_FLAT_RULE_DY;
      ledger.attr(el, "d", `M 0 ${y} L ${Q_FLAT_W} ${y}`);
    });
    rows.forEach((r, i) => {
      const y = Q_Y0 + i * Q_FLAT_PITCH;
      ledger.attr(r.box, "y", String(y + 0.5));
      ledger.attr(r.tick, "d", tickPath(Q_X, y + 0.5));
      ledger.attr(r.word, "y", (y + Q_FLAT_BASE_DY).toFixed(2));
      ledger.attr(r.evidence, "x", String(Q_FLAT_EVID_X));
      ledger.attr(r.evidence, "y", (y + Q_FLAT_BASE_DY).toFixed(2));
    });
    /* A stem out of the row's box, down the margin, and into label j. The
       label's optical middle is 4u over its baseline (11.5px mono caps). */
    const branch = (row: number, j: number): string => {
      const r = Q_Y0 + row * Q_FLAT_PITCH + 0.5 + Q_BOX / 2;
      const m = FAN_Y0 + j * FAN_PITCH - 4;
      const s = FAN_STEM_X;
      const c = FAN_CORNER;
      return `M 0 ${r} H ${s + c} Q ${s} ${r} ${s} ${r + c} V ${m - c} Q ${s} ${m} ${s + c} ${m} H ${FAN_TIP_X}`;
    };
    const hang = (curves: SVGPathElement[], labels: SVGTextElement[], row: number): void => {
      curves.forEach((el, j) => ledger.attr(el, "d", branch(row, j)));
      labels.forEach((el, j) => {
        ledger.attr(el, "x", String(FAN_LABEL_X));
        ledger.attr(el, "y", String(FAN_Y0 + j * FAN_PITCH));
      });
    };
    hang(memCurves, memLabels, 1);
    hang(grdCurves, grdLabels, 2);
    ledger.attr(guaCurve, "d", branch(3, 0));
    Array.from(guaLabel.querySelectorAll("text")).forEach((el, j) => {
      ledger.attr(el, "x", String(FAN_LABEL_X));
      ledger.attr(el, "y", String(FAN_Y0 + j * FAN_GUA_LINE));
    });
  }

  /* `cut` is absent on the laptop, and the laptop's build is exactly what it
     was: every phone-only write sits behind it and is undone by the ledger
     returned from here, which gsap.matchMedia runs on the way out. */
  function buildScrub(cut?: "close"): (() => void) | undefined {
    const ledger = cut ? domLedger() : null;
    let ticketOff: (() => void) | undefined;
    if (ledger) {
      phoneCut = true;
      /* The close-up is measured for whichever layout is live; a pose cached
         by a laptop build is the laptop's. */
      camPose = null;
      /* The CSS's hook for the one-column pin, the flat list and the portrait
         stage. The two frame layers' transforms are in the ledger too:
         applyCam rewrites them every frame. */
      ledger.attr(pin, "data-phone-view", cut!);
      ledger.attr(svg, "viewBox", svg.getAttribute("viewBox") ?? STILL_WHOLE);
      ledger.attr(glass, "transform", glass.getAttribute("transform") ?? "");
      ledger.attr(closing, "transform", closing.getAttribute("transform") ?? "");
      ledger.prop(pin, "--phone-frame-w", String(PHONE_FRAME_W));
      ledger.prop(pin, "--phone-frame-h", String(PHONE_FRAME_H));
      layPhoneRail(ledger);
      /* The ticket's tap target, over the paper and outside the dispenser's
         clip (a clip clips hit-testing too). It only answers once the ticket
         is out, and it hands the tap to the paper, so a tap and a click run
         the one tear (wireTicket). */
      const hit = doc.createElementNS(SVG_NS, "rect");
      hit.setAttribute("class", "agt-tkt-hit");
      hit.setAttribute("x", String(TKT_HIT.x));
      hit.setAttribute("y", String(TKT_HIT.y));
      hit.setAttribute("width", String(TKT_HIT.w));
      hit.setAttribute("height", String(TKT_HIT.h));
      hit.addEventListener("click", () => {
        if (Number(gsap.getProperty(tktFeed, "y")) > -2) {
          tktPaper.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        }
      });
      ledger.node(tkt, hit);
      /* A finger has no hover, so the laptop's pointer context never wires
         the paper on a phone: this build does, with the tap path only. Where
         a fine pointer IS present (a narrow laptop window) that context
         already has, and wiring twice would tear twice. */
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        ticketOff = wireTicket(true);
      }
    }

    restState();
    if (ledger) {
      camState.z = CAM_PHONE_START.z;
      camState.fx = CAM_PHONE_START.fx;
      camState.fy = CAM_PHONE_START.fy;
      applyCam();
    }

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

    /* Continuity, second pass (user catch: the wire was fully drawn long
       before the traveller reached it). The bridge dot lands on this wire's
       top tip when the section's top sits ~30% down the viewport -- the
       bridge's journey ends there by construction. So the wire draws FROM
       that moment: the ink continues downward as the dot arrives, one line
       still being drawn, and completes just before the pin takes over. */
    gsap.fromTo(
      wireIn,
      { drawSVG: "0% 0%" },
      {
        drawSVG: "0% 100%",
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: section, start: "top 32%", end: "top 4%", scrub: true },
      },
    );

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      /* The phone's camera is painted from its three numbers; the laptop
         timeline has no camera and no onUpdate, exactly as before. */
      ...(ledger ? { onUpdate: applyCam } : {}),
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
       every tween it is in. The same five scenes 2 and 3 are built from. */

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
     *  to `ink` and settles back. A moment, never a state. */
    const ack = (box: Element, at: number, ink: string, rest: string, out = 1.8): void => {
      ft(box, { stroke: rest }, { stroke: ink, duration: 0.2, ease: "power2.out" }, at);
      ft(box, { stroke: ink }, { stroke: rest, duration: out }, at + 0.6);
    };

    /** A receipt arriving one notch brighter than it rests and settling back —
     *  scenes 2 and 3's stamp emphasis. A status line that simply appeared
     *  would be new words; this is a change of state. */
    const stampState = (el: Element, at: number): void => {
      fadeIn(el, at, 0.6);
      ft(el, { fill: COLOR.text }, { fill: COLOR.textDim, duration: RCP_SETTLE }, at + 0.2);
    };

    /** A caption on the glass. Every value explicit at both ends, so scrubbing
     *  back takes the caption apart in the order it was built. */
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

    /* ── THE CHECKLIST ───────────────────────────────────────────────────
       Written as one block rather than scattered through the beats, because
       the checklist is the scene's ledger and a reader of this file should be
       able to see the whole of what it claims in one place. Each row: the tick
       DRAWS into its box, the word lifts off the bottom of the ink ladder with
       it, and the evidence for the claim fades in underneath a beat later —
       the claim is made and then the receipt for it arrives, never the other
       way round.

       Every one of these is a drawSVG from "0% 0%" to "0% 100%", so a reverse
       scrub un-draws it: the checklist walks backwards to five empty boxes,
       which is the only honest rest state for a list of promises. */
    rows.forEach((r) => {
      draw(r.tick, r.at, Q_DRAW);
      ft(r.word, { fill: COLOR.textDim }, { fill: COLOR.text, duration: Q_LIGHT }, r.at);
      fadeIn(r.evidence, r.at + 0.3, Q_EVID_IN);
    });

    /* The sentences on the glass, likewise in one block: they are one voice,
       and a reader should be able to see the whole of what the narrator says
       without reading the whole scene. */
    CAPS.forEach((c, i) => caption(i, c.at, c.out));

    /* ── BEAT 1 · the pickup ─────────────────────────────────────────────
       The world assembles in the order the message travels it: the wire down
       from the last scene, the machine it lands in, the road out, and the
       person at the end of it. The phone comes ON rather than being drawn —
       glass, screen, thread — because a device showing a conversation is not
       a device being sketched. */
    /* wireIn draws on the approach trigger above, not here. */
    drawBox(agentBox, B1_BOX, 2.4);
    draw(wireOut, B1_WIRE_OUT, 3.0);
    drawBox(phone, B1_PHONE, 3.4);
    fadeIn(agentLabel, B1_LABEL, 1.1);
    fadeIn(agentSub, B1_SUB, 1.1);
    drawBox(screen, B1_SCREEN, 2.6);
    /* The brain is DRAWN, a beat after the chassis closes and before its
       contents arrive: it is a peer object, not a detail, and the reader has
       to see the chassis get its brain before the reply falls into it. */
    draw(brain, B1_BRAIN, 1.0);
    draw(brainOut, B1_BRAIN + 0.9, 0.4);
    /* And the chassis's rows come up as ONE fade: what the machine owns is one
       fact, not three events, and lines fading in sequence would be the reader
       counting instead of reading. Same call scene 3 makes about its
       miniature — a machine glimpsed inside a window either is there or is
       not. */
    fadeIn(guts, B1_GUTS, 1.4);
    fadeIn(thread, B1_THREAD, 1.6);
    fadeIn(replyMsg, B1_REPLY, 1.4);

    /* The job the reply is sitting in, named as it leaves the queue — the same
       string scene 3's last frame ends on, so the two frames are demonstrably
       the same job rather than two drawings of the idea of one. */
    fadeIn(stampJob, B1_STAMP, 1.2);

    fadeIn(dotIn, B1_FLY - 0.4, 0.5);
    run(dotIn, gIn, B1_FLY, B1_FLY_DUR, "power1.inOut");
    /* The machine hears it. NEUTRAL ink, and this is the rationing law doing
       narrative work rather than being obeyed: green on this site means a
       message of OURS arrived, and this one is the customer's (BRAND §2). */
    pop(dotIn, B1_LAND, 1.35);
    ack(agentBox, B1_LAND, COLOR.text, COLOR.hairlineStrong);
    fadeOut(dotIn, B1_LAND + 0.7, 0.6);

    /* ── BEAT 2 · the lookup ─────────────────────────────────────────────
       Two calls, four events each, and the gap between the third and the
       fourth is the beat: a request that returned in the same frame it was
       sent in is a request nobody believes. */
    /* THE CHASSIS STEPS BACK. The rows have had the whole of beat 1 at
       reading weight, which is the beat they are the subject of; the instant
       the first trace starts drawing out of the wall they drop to a whisper
       and stay there. It is one tween, explicit at both ends, so scrubbing
       back up brings the list to full ink again exactly where it dimmed — the
       box does not "remember" that it has spoken. */
    ft(guts, { opacity: 1 }, { opacity: GUTS_DIM, duration: 1.8 }, B2_T1);

    draw(traces[0]!, B2_T1, 2.0);
    drawBox(cardBoxes[0]!, B2_C1, 2.0);
    fadeIn(cardTitles[0]!, B2_C1_TITLE, 1.0);
    fadeIn(cardResults[0]!, B2_C1_RESULT, 1.2);

    /* ── the memory close-up ─────────────────────────────────────────────
       The world yields, the rail speaks: three curves out of the remembers
       row, one memory at a time, then the whole aside folds away and the
       scene picks its sentence back up. Every move is an explicit pair, so
       scrubbing back re-dims, re-scales and re-folds in reverse order. */
    {
      const others = rows.filter((_, i) => i !== 1).flatMap((r) => [r.word, r.box]);
      ft(svg, { opacity: 1 }, { opacity: MEM_STAGE_DIM, duration: 0.7 }, MEM_IN);
      ft(cam, { scale: 1, x: 0, y: 0 }, { scale: camS, x: camX, y: camY, duration: 0.9, ease: "power2.inOut", transformOrigin: "0px 0px" }, MEM_IN);
      ft(others, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, MEM_IN);
      ft(rulesG, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, MEM_IN);
      MEM_CURVES.forEach((at, i) => {
        draw(memCurves[i]!, at, MEM_CURVE_DRAW);
        fadeIn(memLabels[i]!, at + MEM_LABEL_LAG, 0.6);
      });
      ft(memCurves, { drawSVG: "0% 100%" }, { drawSVG: "0% 0%", duration: 0.8, ease: "power2.in" }, MEM_OUT);
      ft(memLabels, { opacity: 1 }, { opacity: 0, duration: 0.6 }, MEM_OUT);
      ft(svg, { opacity: MEM_STAGE_DIM }, { opacity: 1, duration: CAM_RETURN }, MEM_FOCUS_OUT);
      ft(cam, { scale: camS, x: camX, y: camY }, { scale: 1, x: 0, y: 0, duration: CAM_RETURN, ease: "power2.inOut", transformOrigin: "0px 0px" }, MEM_FOCUS_OUT);
      ft(others, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, MEM_FOCUS_OUT);
      ft(rulesG, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, MEM_FOCUS_OUT);
    }

    draw(traces[1]!, B2_T2, 1.8);
    drawBox(cardBoxes[1]!, B2_C2, 1.8);
    fadeIn(cardTitles[1]!, B2_C2_TITLE, 1.0);
    fadeIn(cardResults[1]!, B2_C2_RESULT, 1.2);

    /* -- the grounded close-up -------------------------------------------
       The memory aside's sibling at the grounded tick -- same choreography,
       different pivot and different truth: tools, documents, honesty. Rows
       other than row 3 recede this time. */
    {
      const others = rows.filter((_, i) => i !== 2).flatMap((r) => [r.word, r.box]);
      ft(svg, { opacity: 1 }, { opacity: MEM_STAGE_DIM, duration: 0.7 }, GRD_IN);
      ft(cam, { scale: 1, x: 0, y: 0 }, { scale: camS, x: camX, y: camY, duration: 0.9, ease: "power2.inOut", transformOrigin: "0px 0px" }, GRD_IN);
      ft(others, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, GRD_IN);
      ft(rulesG, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, GRD_IN);
      GRD_CURVES.forEach((at, i) => {
        draw(grdCurves[i]!, at, MEM_CURVE_DRAW);
        fadeIn(grdLabels[i]!, at + MEM_LABEL_LAG, 0.6);
      });
      ft(grdCurves, { drawSVG: "0% 100%" }, { drawSVG: "0% 0%", duration: 0.8, ease: "power2.in" }, GRD_OUT);
      ft(grdLabels, { opacity: 1 }, { opacity: 0, duration: 0.6 }, GRD_OUT);
      ft(svg, { opacity: MEM_STAGE_DIM }, { opacity: 1, duration: CAM_RETURN }, GRD_FOCUS_OUT);
      ft(cam, { scale: camS, x: camX, y: camY }, { scale: 1, x: 0, y: 0, duration: CAM_RETURN, ease: "power2.inOut", transformOrigin: "0px 0px" }, GRD_FOCUS_OUT);
      ft(others, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, GRD_FOCUS_OUT);
      ft(rulesG, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, GRD_FOCUS_OUT);
    }

    /* ── BEAT 3 · the guarded action ─────────────────────────────────────
       The policy is stated before the call it stops, the call is made anyway,
       and then the card's border leaves the ink ladder. This is the only amber
       on this screen and the only stillness in this scene, and they are the
       same event. */
    fadeIn(guard, B3_GUARD, 1.2);
    draw(traces[2]!, B3_T3, 1.8);
    drawBox(cardBoxes[2]!, B3_C3, 1.8);
    fadeIn(cardTitles[2]!, B3_C3_TITLE, 1.0);
    ft(
      cardBoxes[2]!,
      { stroke: COLOR.hairlineStrong },
      { stroke: COLOR.amber, duration: B3_AMBER_DUR, ease: "power2.out" },
      B3_AMBER,
    );

    draw(conn, B3_CONN, 0.6);
    drawBox(approveBox, B3_APPROVE, 1.8);
    fadeIn(approveTitle, B3_APPROVE_TITLE, 1.1);
    fadeIn(approveWho, B3_APPROVE_WHO, 1.0);
    draw(yesBox, B3_YES_IN, 0.8);
    fadeIn(yesText, B3_YES_IN + 0.4, 0.8);

    /* THE YES. A quick dip about the affordance's own centre — 0.18 down under
       power2.in, 0.26 back under power2.out, which is DESIGN §3's press
       curve and the same gesture every button on this site makes at :active.
       The border brightens with it, because a press with no feedback is a
       press the reader has to be told about. */
    ft(
      yesGroup,
      { scale: 1 },
      { scale: 0.9, duration: B3_PRESS_DOWN, ease: "power2.in", transformOrigin: "50% 50%" },
      B3_PRESS,
    );
    ft(
      yesGroup,
      { scale: 0.9 },
      { scale: 1, duration: B3_PRESS_UP, ease: "power2.out", transformOrigin: "50% 50%" },
      B3_PRESS + B3_PRESS_DOWN,
    );
    ack(yesBox, B3_PRESS, COLOR.text, COLOR.hairlineStrong, 1.2);

    /* And the amber drains back to the ladder. Slowly — 1.6 units against the
       1.0 it took to arrive, because a block is a decision and its release is
       a consequence, and consequences settle. */
    ft(
      cardBoxes[2]!,
      { stroke: COLOR.amber },
      { stroke: COLOR.hairlineStrong, duration: B3_DRAIN_DUR },
      B3_DRAIN,
    );
    /* The action reports. INK, not green: this is a refund being reissued in
       somebody else's system, not one of our messages arriving. The tick is
       drawn rather than typed for the reason in index.html — and it is the
       same two segments the checklist uses, which makes it the fifth
       checkmark of the scene, drawn in the world instead of in the rail. */
    fadeIn(cardResults[2]!, B3_RESULT, 1.0);
    draw(cardTick, B3_RESULT + 0.2, 0.5);

    /* -- the guarded footnote --------------------------------------------
       One curve, not a fan: the stage already told guarded's story; this is
       the footnote naming the fences the story did not need -- and the line
       under the bar is the deepest claim on the page. Same camera, fourth
       row's pivot. */
    {
      const others = rows.filter((_, i) => i !== 3).flatMap((r) => [r.word, r.box]);
      ft(svg, { opacity: 1 }, { opacity: MEM_STAGE_DIM, duration: 0.7 }, GUA_IN);
      ft(cam, { scale: 1, x: 0, y: 0 }, { scale: camS, x: camX, y: camY, duration: 0.9, ease: "power2.inOut", transformOrigin: "0px 0px" }, GUA_IN);
      ft(others, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, GUA_IN);
      ft(rulesG, { opacity: 1 }, { opacity: MEM_ROW_DIM, duration: 0.7 }, GUA_IN);
      draw(guaCurve, GUA_CURVE, MEM_CURVE_DRAW);
      fadeIn(guaLabel, GUA_CURVE + MEM_LABEL_LAG, 0.6);
      ft(guaCurve, { drawSVG: "0% 100%" }, { drawSVG: "0% 0%", duration: 0.8, ease: "power2.in" }, GUA_OUT);
      ft(guaLabel, { opacity: 1 }, { opacity: 0, duration: 0.6 }, GUA_OUT);
      ft(svg, { opacity: MEM_STAGE_DIM }, { opacity: 1, duration: CAM_RETURN }, GUA_FOCUS_OUT);
      ft(cam, { scale: camS, x: camX, y: camY }, { scale: 1, x: 0, y: 0, duration: CAM_RETURN, ease: "power2.inOut", transformOrigin: "0px 0px" }, GUA_FOCUS_OUT);
      ft(others, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, GUA_FOCUS_OUT);
      ft(rulesG, { opacity: MEM_ROW_DIM }, { opacity: 1, duration: CAM_RETURN }, GUA_FOCUS_OUT);
    }

    /* ── BEAT 4 · the answer ─────────────────────────────────────────────
       Out of the model, under the loop, out of the box and down the one road
       that has been standing since beat 1 — and the box's own through-line is
       the first 140u of it, so the answer never appears to start outside the
       machine. Dim green to full green at the
       instant of arrival — a packet that was born green has nothing left to
       say when it lands — and it is the ONLY green in the scene. */
    fadeIn(dotOut, B4_FLY - 0.4, 0.5);
    run(dotOut, gOut, B4_FLY, B4_FLY_DUR, "power1.inOut");
    ft(dotOut, { fill: COLOR.greenDim }, { fill: COLOR.green, duration: 0.14 }, B4_LAND);
    pop(dotOut, B4_LAND, 1.45);
    fadeOut(dotOut, B4_LAND + 0.7, 0.8);

    /* The thread gains the answer, and then the source it came from — in that
       order and a unit and a half apart, because the sentence is what the user
       reads and the citation is what an engineer checks. */
    fadeIn(answer, B4_MSG, 1.4);
    fadeIn(cite, B4_CITE, 1.2);
    /* Our receipt for their surface, and then the platform event it fires.
       The receipt is a fact about the send; the event is the string a
       developer would subscribe to. */
    stampState(receipt, B4_RECEIPT);
    fadeIn(evt, B4_EVT, 1.0);
    /* And then they go. The pair arrived together and leaves together, because
       they are one stamp read at two rungs — a receipt whose event line
       outlived it would be half a thought left on the frame. */
    fadeOut(receipt, RCP_OUT, RCP_OUT_DUR);
    fadeOut(evt, RCP_OUT, RCP_OUT_DUR);
    /* And the four channels the SAME agent would have answered on — now the
       first half of caption 3 rather than a label beside the phone. The marks
       come in left to right, a beat ahead of the rule and two ahead of the
       words, so the reader meets the picture and is then told what it means.

       AND THEY STAY, with the sentence they belong to. That is why the block
       moved off the glass: the glass's contract is that its contents are not
       in the finished frame, and this claim is (user call). */
    chanItems.forEach((item, i) => {
      fadeIn(item, B4_CHANNELS + i * CHAN_STEP, CHAN_FADE);
    });
    /* The rule and the words that finish the statement, built exactly the way
       a caption is built and then left alone. No exit tween on any of the three
       parts, which is the entire difference between this and the two real
       captions above it. */
    ft(
      closeRule,
      { drawSVG: "50% 50%" },
      { drawSVG: "0% 100%", duration: CAP_RULE_IN, ease: "power2.out" },
      CLOSE_AT,
    );
    ft(
      closeText,
      { opacity: 0, y: CAP_RISE, scaleX: CAP_TRACK },
      { opacity: 1, y: 0, scaleX: 1, duration: CAP_TEXT_IN, ease: "power2.out", transformOrigin: "0% 50%" },
      CLOSE_AT + 0.25,
    );

    /* ── THE HELD ENDING ─────────────────────────────────────────────────
       Six units in which nothing leaves. The only thing still being built is
       the door to scene 5 — drawn, so that the last motion on the frame points
       at the next one rather than at itself. */
    /* THE DISPENSE. The mouth draws, then the ticket feeds out through the
       static aperture -- paper advancing, the scene 5 printers' own physics,
       previewed here as a single stub. power2.out: dispensers push hard and
       settle. */
    draw(tktSlot, B4_DOOR_RULE - 1.6, 0.7);
    draw(tktJaw, B4_DOOR_RULE - 1.1, 0.4);
    ft(tktFeed, { y: -84 }, { y: 0, duration: 2.0, ease: "power2.out" }, B4_DOOR_TEXT - 1.8);
    /* THE ANNOTATION, quiet draft: strictly AFTER the ticket has settled
       (feed completes at 76.0) -- a whispered word, one short dip of a
       curve, a small head on the ticket's shoulder. */
    fadeIn(clickMe, 76.4, 0.5);
    draw(clickArrow, 76.8, 0.7);
    draw(clickHead, 77.5, 0.2);

    /* THE PHONE'S CAMERA, key by key (CAM_PHONE). Explicit at both ends, so
       a reverse scrub flies the same line back. */
    if (ledger) {
      let prev: { z: number; fx: number; fy: number } = CAM_PHONE_START;
      for (const k of CAM_PHONE) {
        ft(
          camState,
          { z: prev.z, fx: prev.fx, fy: prev.fy },
          { z: k.z, fx: k.fx, fy: k.fy, duration: k.dur, ease: k.ease ?? "power2.inOut" },
          k.at,
        );
        prev = k;
      }
    }

    /* AND THE HELD ENDING, AS A LENGTH.
       A gsap timeline is exactly as long as its last tween, and ScrollTrigger
       maps the whole pin onto that length — so a scene whose last build
       finishes at 77.2 does not get 80 units of scroll with nothing at the
       end of it. It gets 77.2 units, stretched, and the frame the ending is
       supposed to rest on is handed back to the scrollbar the instant it
       finishes assembling. The reader never sees the finished picture stand
       still, which is the one thing the last beat is for.

       This inert tween on a throwaway object is those units, made explicit.
       It is also what makes TL_END mean what the file says it means at the
       top: 2.0 viewport heights over 80 units is 0.025 vh per unit only if
       the timeline is actually 80 units long. */
    const built = tl.duration();
    if (built > TL_END) {
      throw new Error("[agents] the scene's last build runs past its own timeline");
    }
    /* And the pad has to be a pause a reader can feel, not a rounding error.
       The door is allowed to draw itself inside the held ending — a build is
       the one kind of motion an ending permits, and it points at the next
       scene — but something has to be left over after it. */
    if (TL_END - built < 2) {
      throw new Error("[agents] there is no still frame left at the end of the scene");
    }
    tl.to({}, { duration: TL_END - built, ease: "none" }, built);

    if (!ledger) return undefined;
    return () => {
      ticketOff?.();
      ledger.restore();
      phoneCut = false;
      /* A pose measured on the phone's layout is the phone's. */
      camPose = null;
    };
  }

  /* ════════════════════════════════════════════════════════════════════════
     MEDIA GATING
     One matchMedia owns every choice. The bridge is a fade and works at any
     width, so it is gated on the motion preference alone; the scene itself is
     gated on both, same as scenes 2 and 3.
     ════════════════════════════════════════════════════════════════════════ */

  /* ── the ticket's pointer half ──────────────────────────────────────────
     The same two-regime split as the bell and the receipts: the scrub owns
     the dispense; after it, the PAPER belongs to the hand. Hover: the stub
     eases out a step, wanting to be taken. Click: the perforation gives --
     the stub drops off rotating, the page GLIDES to scene 5 (killed the
     instant the reader's own scroll disagrees), and the dispenser feeds the
     next ticket, because that is what dispensers do. Wall-clock and
     pointer-owned, layered on transforms the scrub never touches
     (#agt-tkt-paper is inside the scrub's feed group but the scrub only
     moves the group). */
  /* `touch` is the phone build's call: no hover lift (a finger has no hover;
     a tap would fire the lift and the tear together), and the listeners come
     off again when the phone build is reverted. The laptop's pointer context
     calls it bare, exactly as before. */
  function wireTicket(touch = false): (() => void) | undefined {
    /* The fibres draw in BEHIND the tear front, left to right, in the same
       sweep the perforation gives -- not a fade, a propagation. */
    const tearFibersIn = (): void => {
      /* The separation's stationary half: the remnant sliver and its fibre
         edge are revealed left-to-right BEHIND the tear front -- the strip
         the machine keeps as the sheet leaves. */
      /* A tremor, not a rattle (user catch: the sheet shook far too much --
         a hand tearing a ticket is mostly steady). */
      /* A whisper of jitter (user-tuned across four values: 1.4 rattled,
         0.35 still shook, 0 was too clean -- 0.12 is the hand's tremor). */
      const roughRun =
        "rough({ strength: 0.12, points: 7, taper: 'none', randomize: false, template: 'power1.inOut' })";
      gsap.set(tktFibers, { opacity: 1, drawSVG: "0% 0%" });
      gsap.set(tktRemnant, { opacity: 1, scaleX: 0 });
      gsap.to(tktFibers, { drawSVG: "0% 100%", duration: 1.45, ease: roughRun });
      gsap.to(tktRemnant, { scaleX: 1, duration: 1.45, ease: roughRun });
    };
    let gliding: gsap.core.Tween | Glide | null = null;
    const killGlide = (): void => {
      if (gliding) {
        gliding.kill();
        gliding = null;
      }
    };
    window.addEventListener("wheel", killGlide, { passive: true });
    window.addEventListener("touchmove", killGlide, { passive: true });

    if (!touch) {
      tktPaper.addEventListener("mouseenter", () => {
        gsap.to(tktPaper, { y: 3, duration: 0.22, ease: "power2.out" });
      });
      tktPaper.addEventListener("mouseleave", () => {
        gsap.to(tktPaper, { y: 0, duration: 0.3, ease: "power2.out" });
      });
    }
    const tear = (): void => {
      /* THE TEAR, FOR REAL (user catch: the first draft animated the fall
         INSIDE the dispenser's clip aperture, so the mask that makes the
         feed-out work swallowed the tear whole -- invisible by
         construction). The torn stub therefore ESCAPES the clip: the tilted
         paper is cloned into a tiny position:fixed svg overlaid exactly on
         its screen box (same authored coordinates via a matching viewBox, so
         the clone is pixel-identical), the original vanishes in the same
         frame, and the clone does what torn paper does:
           1. PEELS -- the left corner lets go first, the stub pivoting
              ~14 deg about the still-attached RIGHT perforation corner;
           2. RELEASES into a viewport-space free fall -- tumbling, drifting
              sideways like paper (not plumbing straight down), while the
              glide scrolls the page underneath it, and it fades out
              mid-flight on the way to scene 5;
           3. leaves FIBRES at the mouth -- the irregular fringe a real
              perforation leaves -- which vanish when the dispenser feeds
              the next ticket. */
      const box = tktTilt.getBoundingClientRect();
      const fall = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      fall.setAttribute("viewBox", "920 544 144 96");
      fall.setAttribute("aria-hidden", "true");
      fall.style.cssText = `position:fixed;left:${box.left - 8}px;top:${box.top - 8}px;width:${box.width + 16}px;height:${box.height + 16}px;overflow:visible;pointer-events:none;z-index:60;`;
      if (phoneCut) {
        /* The fixed 8px pads above size the overlay right only near the
           laptop's scale; at a phone's 0.4–0.7 px per unit the clone would
           land visibly bigger and off the paper it replaces. The phone takes
           the overlay straight from the stage's own matrix instead: the
           clone's viewBox, mapped exactly where the stage maps it, plus the
           feed's current offset. Its strokes keep the stage's non-scaling
           hairlines through the attribute the phone CSS keys on. */
        const m = svg.getScreenCTM();
        if (m) {
          const feedY = Number(gsap.getProperty(tktFeed, "y")) || 0;
          fall.style.left = `${m.e + 920 * m.a}px`;
          fall.style.top = `${m.f + (544 + feedY) * m.d}px`;
          fall.style.width = `${144 * m.a}px`;
          fall.style.height = `${96 * m.d}px`;
        }
        fall.setAttribute("data-phone-view", "close");
      }
      const cloneRoot = tktTilt.cloneNode(true) as SVGGElement;
      fall.appendChild(cloneRoot);
      /* THE STUB'S TORN EDGE (user catch: only the machine's half was
         ragged). The clone's clean top strip -- rounded corners, old
         perforation -- is erased under a canvas cover, and a complementary
         zigzag becomes the stub's new top, drawn in behind the tear front
         exactly as the remnant's fringe is on the other side. Both halves
         of one perforation, each ragged. */
      const oldPerf = cloneRoot.querySelector(".agt-tkt-perf");
      if (oldPerf) (oldPerf as SVGElement).style.opacity = "0";
      const NS = "http://www.w3.org/2000/svg";
      /* No cover rect (user catch: it painted a black slab between the two
         torn edges). The clean-topped body is HIDDEN and replaced by a body
         with no top at all -- sides and rounded bottom starting at the tear
         line, the fill closing invisibly under the ragged stroke. Nothing to
         hide, nothing black. */
      const oldBody = cloneRoot.querySelector(".agt-tkt-body");
      if (oldBody) (oldBody as SVGElement).style.opacity = "0";
      const tornBody = doc.createElementNS(NS, "path");
      tornBody.setAttribute("class", "agt-tkt-body");
      tornBody.setAttribute(
        "d",
        "M 936 560 L 936 621 Q 936 628 943 628 L 1037 628 Q 1044 628 1044 621 L 1044 560",
      );
      const stubEdge = doc.createElementNS(NS, "path");
      stubEdge.setAttribute("class", "agt-tkt-stub-edge");
      stubEdge.setAttribute(
        "d",
        "M 936 560 l 4 -2 5 2 3 -3 6 3 4 -2 5 2 4 -2 6 2 3 -3 5 3 4 -2 5 2 4 -3 6 3 3 -2 5 2 4 -2 5 2 4 -3 5 3 4 -2 4 2",
      );
      const paperInClone = cloneRoot.querySelector("#agt-tkt-paper");
      if (paperInClone) {
        /* Torn body under everything the clone already draws (inner frame,
           type), then the ragged edge over it. insertBefore keeps the text
           above the paper it is printed on. */
        paperInClone.insertBefore(tornBody, paperInClone.firstChild);
        paperInClone.appendChild(stubEdge);
      }
      doc.body.appendChild(fall);
      gsap.set(tktPaper, { opacity: 0 });
      tearFibersIn();

      const stub = gsap.timeline({ onComplete: () => fall.remove() });
      /* THE TEAR, AS PHYSICS (user's spec, verbatim intent): it starts at
         one end and runs SLOWLY; while it runs, the freed part HANGS under
         gravity from what still holds; only when the last fibre gives does
         it free-fall.

         Model: the hinge is the right punch corner (the tear runs left to
         right, so the right corner is what holds longest). Gravity pulls the
         freed sheet toward vertical, so the hang angle grows toward ~78 deg
         as the attachment shrinks -- slowly at first (most of the perforation
         still holds the weight), accelerating as less does: a power2.in
         template. And perforations do not give smoothly -- they give in
         little steps, dash by dash -- so a deterministic RoughEase rides the
         same curve (randomize:false: one authored jitter, replayed
         identically; the scrub laws' spirit, kept even off-scrub).

         1.45s for the run: a real ticket torn deliberately, not snatched. */
      const TEAR_RUN = 1.45;
      /* power1.inOut template, not power2.in: the gravity curve's first
         half-second was nearly MOTIONLESS, which read as nothing happening
         (user catch: "doesn't feel like tearing"). A tear must be visible
         from its first instant. */
      const roughTear =
        "rough({ strength: 0.12, points: 7, taper: 'none', randomize: false, template: 'power1.inOut' })";
      stub.fromTo(stubEdge, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: TEAR_RUN, ease: roughTear }, 0);
      /* THE HINGE TRAVELS WITH THE TEAR FRONT (user catch: the whole sheet
         was hanging from the first instant -- even the part not yet torn.
         Only as much paper may hang as has been cut). Four chained segments
         whose pivot walks rightward with the front -- 18% -> 42% -> 64% ->
         86% of the sheet -- each hanging deeper; smoothOrigin compensates
         every pivot hand-off, so the walk is seamless. Early on, only the
         freed sliver droops; the attached remainder stays glued at the
         mouth, which is what tearing IS. NEGATIVE rotation throughout
         (screen-space positive would sweep the sheet UP -- earlier catch). */

      /* ONE FIXED HINGE, THE RIGHT PUNCH, FOR THE WHOLE TEAR (user catch,
         final form: the travelling-pivot draft slid the sheet leftward --
         every pivot hand-off moved the held corner, which a held corner
         must never do). The physics both complaints share: a rigid sheet
         whose perforation mostly still holds CANNOT rotate more than a few
         degrees -- so proportionality lives in the ANGLE SCHEDULE, not in
         the pivot: near-flat while the front crosses the first half, a
         lean as it passes three-quarters, and the full gravity sweep only
         when the last stretch gives. The corner never moves. */
      stub.to(cloneRoot, { rotation: -2, duration: 0.3, ease: "power1.out", svgOrigin: "1044 559" }, 0);
      stub.to(cloneRoot, { rotation: -6, duration: 0.35, ease: roughTear, svgOrigin: "1044 559" }, 0.3);
      stub.to(cloneRoot, { rotation: -15, duration: 0.35, ease: roughTear, svgOrigin: "1044 559" }, 0.65);
      stub.to(cloneRoot, { rotation: -78, duration: TEAR_RUN - 1.0, ease: "power2.in", svgOrigin: "1044 559" }, 1.0);
      /* And the sheet SETTLES a few px as fibres let go -- weight, not just
         angle. */
      stub.to(fall, { y: "+=5", duration: TEAR_RUN, ease: "power1.in" }, 0);
      /* THE CONE (user's observation): a pulled ticket is not rigid -- it
         bunches slightly toward the held corner, a shallow conical flex,
         and it SPRINGS FLAT at the release. */
      stub.to(cloneRoot, { skewX: -6, scaleY: 0.965, duration: TEAR_RUN * 0.85, ease: "power1.in", svgOrigin: "1044 559" }, 0);

      /* THE DANGLE. Fully torn but for the corner: the sheet hangs and
         swings once, damped -- the beat that sells the gravity -- before the
         last hold gives. */
      stub.to(cloneRoot, { rotation: -69, duration: 0.24, ease: "sine.out", svgOrigin: "1044 559" }, TEAR_RUN);
      stub.to(cloneRoot, { rotation: -80, duration: 0.3, ease: "sine.inOut", svgOrigin: "1044 559" }, TEAR_RUN + 0.24);
      stub.to(cloneRoot, { rotation: -75, duration: 0.22, ease: "sine.inOut", svgOrigin: "1044 559" }, TEAR_RUN + 0.54);

      /* THE RELEASE. True fall: gravity's accelerating ease, the rotation
         carrying on from the hang rather than resetting, a paper sway, gone
         before it lands. */
      const REL = TEAR_RUN + 0.76;
      stub.to(fall, { y: `+=${Math.round(window.innerHeight * 0.66)}`, duration: 1.0, ease: "power2.in" }, REL);
      stub.to(cloneRoot, { rotation: -112, duration: 1.0, ease: "power1.in", svgOrigin: "1044 559" }, REL);
      stub.to(cloneRoot, { skewX: 0, scaleY: 1, duration: 0.25, ease: "power2.out", svgOrigin: "1044 559" }, REL);
      stub.to(fall, { x: "-=18", duration: 0.45, ease: "sine.inOut" }, REL);
      stub.to(fall, { x: "+=36", duration: 0.5, ease: "sine.inOut" }, REL + 0.45);
      stub.to(fall, { opacity: 0, duration: 0.42, ease: "power1.in" }, REL + 0.5);

      /* The dispenser serves the next number once the stub is clearly gone. */
      const next = gsap.timeline({ delay: 3.0 });
      next.set(tktPaper, { y: -84, rotation: 0 });
      next.to(tktPaper, { opacity: 1, duration: 0.01 });
      next.to([tktFibers, tktRemnant], { opacity: 0, duration: 0.3 }, 0.1);
      next.to(tktPaper, { y: 0, duration: 0.55, ease: "power2.out" }, 0.15);

      /* The glide starts AT the release, so the fall and the travel are one
         event: the stub tumbles over a page already moving toward the place
         it pointed at. Computed at click time (pin spacers move geometry). */
      /* RETARGETED BY A16: the ticket used to hand the reader straight to the
         proof, because proof was the next scene. It is not any more — THE
         EDIT is 05 and proof is 06 — so the ticket points at what it is
         printed with, and the number on it (Nº 05) is unchanged. */
      let nextPin = doc.querySelector<HTMLElement>("#edt-pin");
      /* On a phone the edit scene is still cards: its pin is hidden and
         measures 0, which would glide nowhere. Its section is where it
         starts. */
      if (phoneCut && nextPin?.hidden) nextPin = doc.querySelector<HTMLElement>("#scene-edit");
      if (nextPin) {
        const target = window.scrollY + nextPin.getBoundingClientRect().top;
        /* On a laptop the page glides under Lenis, and the glide goes through
           it (smooth.ts): same target, 1.3s, curve and release delay. A
           reader's notch mid-glide is Lenis's own takeover; the listeners
           above still kill a glide that has not left yet. */
        if (lenis) {
          gliding = glide(target, {
            duration: 1.3,
            ease: "power2.inOut",
            delay: 2.21,
            onComplete: () => {
              gliding = null;
            },
          });
          return;
        }
        gliding = gsap.to(window, {
          /* autoKill OFF: the pinned scenes' scrub nudges scrollTop every
             tick, which autoKill reads as "the user scrolled" and kills the
             glide on its first frame (caught live). We manage the kill
             ourselves -- the wheel/touch listeners above. */
          scrollTo: { y: target, autoKill: false },
          duration: 1.3,
          ease: "power2.inOut",
          delay: 2.21, // TEAR_RUN + the dangle: the glide leaves exactly at the release
          onComplete: () => {
            gliding = null;
          },
        });
      }
    };
    tktPaper.addEventListener("click", tear);

    if (!touch) return undefined;
    return () => {
      killGlide();
      window.removeEventListener("wheel", killGlide);
      window.removeEventListener("touchmove", killGlide);
      tktPaper.removeEventListener("click", tear);
    };
  }

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    /* Deferred to font readiness: the through-wire's path is measured off the
       REAL text boxes, and the serif "agentic" changes the phrase's width --
       measuring before the faces load would draw the underline for the
       fallback font. ScrollTrigger self-calibrates on late creation. */
    void doc.fonts.ready.then(() => buildBridge());
  });

  mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    buildScrub();
  });

  mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () =>
    wireTicket(),
  );

  /* A phone gets the scene itself now, in the close cut, not the still cards
     (tasks/phone-cut-spec.md). Same query string the still used, so the two
     can never both run. */
  mm.add(PHONE_MOTION, () => buildScrub("close"));

  mm.add("(prefers-reduced-motion: reduce)", () => buildStill(true));

  function destroy(): void {
    mm.revert();
  }

  return { destroy };
}
