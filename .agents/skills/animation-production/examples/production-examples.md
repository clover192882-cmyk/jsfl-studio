# Worked production examples

These are original teaching examples and plans, not claims that a finished film has been rendered or reviewed. Frame numbers are zero-based. Treat counts as starting points to test, not formulas for all characters.

## Example 1: a bouncing ball — timing, spacing, arcs and squash

**Intention:** a lively ball loses energy with successive rebounds. At 24 fps, use a floor at screen y=420 and a normal ball radius of 20 pixels. Positive y points down. This exercise starts just after an upward impulse at frame 0; it does not depict a ball initially dropping from rest.

For the first airborne arc, use `centerY = 220 + 1.25 * (frame - 12)^2`, frames 0–24. The center starts at y=400, rises to y=220 at frame 12 and returns to y=400 at frame 24. Horizontal motion may be `centerX = 160 + 6 * frame`. Sample positions are provided in [bounce-spacing.csv](bounce-spacing.csv).

At frames 0, 3, 6, 9, 12, the upward displacements are 180, 101.25, 45, 11.25 and 0 pixels from the apex: spacing gets smaller as the ball rises. Reverse this on descent. There is no extra static hold at the apex. Two equal-height endpoints connected by one transform tween cannot describe the arc; use an appropriate curve/path or selected breakdowns on a reusable symbol.

For a smaller second arc, frames 24–40, use `centerY = 320 + 1.25 * (frame - 32)^2`; for a still smaller third, frames 40–50, use `centerY = 368.75 + 1.25 * (frame - 45)^2`. These keep the illustrative acceleration consistent while reducing launch speed and height. The exact damping is stylized.

On each impact, add a short compression drawing or transform accent without moving the bottom below the floor. For a normal circle, approximate constant projected area with `scaleX * scaleY ≈ 1` (for example, 1.2 and 1/1.2), then adjust centerY so the bottom remains at y=420. This is a 2D area cue, not a physical 3D volume model. Rejoin the airborne trajectory without a visible pop. Stretch along velocity near launch/impact; keep the ball round near the apex.

**Review:** watch at normal speed, trace every selected center, inspect floor contact and apex spacing. If the bounce floats, remove arbitrary apex holds and generic slow-in/slow-out. If it feels slippery, check contact, trajectory and shadow alignment. Reuse one drawn ball; do not redraw the whole scene on every frame.

## Example 2: Pip jumps with a star — pose-to-pose and overlapping action

**Intention:** a small rigid courier commits to a risky jump while protecting a fragile object. A 48-frame, two-second exercise can isolate mechanics before adding it to a film. Helmet and torso remain rigid; joints provide compression. Keep the star in the carrying hand's local space.

| Frame | Main pose / event | Contact and staging | Supporting behavior |
| --- | --- | --- | --- |
| 0 | Looks across the gap | Feet planted; star silhouette clear of torso | Eyes lead a small head turn. |
| 5 | Decides; shifts weight back | Support stays over the feet; hands tighten | Antenna/scarf initially lag. |
| 8 | Deepest anticipation | Knee/hip compression, feet still planted | Hold the clear line of action briefly if needed. |
| 12 | Last ground contact / launch | Strong extension, clear travel direction | Scarf trails; star remains attached. |
| 16 | Rising breakdown | No planted feet; readable leg separation | Head stabilizes around the protected prop. |
| 20 | Apex | Clean silhouette, no extra frozen hold | Scarf catches up as upward speed reduces. |
| 24 | Falling breakdown | Legs prepare for landing | Preserve the hand/prop relationship. |
| 28 | First landing contact | Foot meets the floor; stop downward travel there | Secondary parts continue. |
| 31 | Deepest landing compression | Weight absorbed through joints | Helmet and star do not squash like soft rubber. |
| 37 | Recovery overshoot | Feet remain fixed while body rises | Scarf/antenna pass through and settle later. |
| 43–47 | Settled result | Balanced stance; no foot drift | Small reaction reveals whether the star survived. |

An illustrative foot-reference trajectory from launch frame 12 to contact frame 28 is `x = 300 + 15*(frame-12)`, `y = 400 + 2.5*(frame-20)^2`: endpoints y=560, apex y=400. This describes the travel reference, not every limb; solve local leg poses and contact separately. The crouch keeps soles at the baseline while lowering the body. Do not translate the whole character down through the floor.

**Principles applied:** anticipation, timing/spacing, arcs, staging, pose-to-pose, overlap, selective exaggeration, solid construction. The supporting eye/grip action reinforces the thought. Appeal comes from the specific protective attitude, not additional accessories. Squash/stretch is expressed mainly through articulated pose; soft scarf motion contrasts with rigid armor.

**Review:** compare frames 12, 16, 20, 24, 28 and 31 plus the hand/prop at intervening frames. If the star drifts, repair hierarchy/contact transforms. If the body feels weightless, revise trajectory and landing timing before adding particles or camera shake.

## Example 3: a 45-second film

**Logline:** Pip finds a fallen star, carries it over a broken crossing and returns it to a forgotten shrine before its light goes out.

| Time | Frames, end-exclusive | Shot / purpose | Camera and performance |
| --- | --- | --- | --- |
| 0–5 s | 0–120 | Forest trail: a star interrupts Pip's routine | Wide establishing shot; star lands, Pip stops. |
| 5–9 s | 120–216 | Recognition | Eye-level three-quarter close-up; eyes/head find the light. |
| 9–14 s | 216–336 | A destination | Over-shoulder pickup; match the star's mark to a distant shrine. |
| 14–20 s | 336–480 | Approach | Side tracking walk; grounded steps, secure carry, reveal the crossing. |
| 20–25 s | 480–600 | An obstacle | High oblique wide shows both edges; Pip measures the gap and prepares. |
| 25–30 s | 600–720 | Commitment | Low side angle follows launch, air arc, landing and recovery. |
| 30–35 s | 720–840 | A cost | Close view of fading star and concerned face; attention turns to the shrine. |
| 35–41 s | 840–984 | The choice pays off | Medium three-quarter placement, held release, shrine light spreads. |
| 41–45 s | 984–1080 | Answering light | Wide rising reveal of a constellation; Pip relaxes and watches. |

The three settings share landmarks, light direction and travel direction. This is a shot plan until rough boards are actually cut into a moving animatic. Watch that animatic before making detailed art. The jump's five-second editorial slot includes anticipation/reaction; it need not contain five seconds of slow airborne motion.

**Example correction record:** “Shot 06, frames 640–652: the action reads as floating because upward and downward travel use identical endpoint easing with a long apex hold. Replace the hold with a continuous arc, shorten the flight, and spend the recovered time on anticipation and landing recovery. Compare the same cut at 24 fps.” This specifies a visible cause and correction, rather than requesting “more cinematic movement.”

## Example 4: a character turn — solid drawing and controlled holds

Build front, front-quarter, profile, back-quarter and back drawings at the same scale. Keep head volume and costume landmarks comparable. Plan a 32-frame glance/turn with a front hold, an eye lead, selected quarter/profile breakdowns, and a back-facing settle. The exact exposure pattern follows the intention; five views exposed equally can look like a rotating display rather than a thought.

If the far eye should become occluded in profile, author that change deliberately. If both eyes vanish in a front/quarter pose, investigate feature layering or local time. Do not retain all facial features through every view merely to avoid disappearance. Separate intentional occlusion from a rendering defect.

Reuse local view components and change overlap as the form turns. Add the needed opposite-side artwork for asymmetric features. Call the result a stepped turn when held drawings remain visibly discrete; more transform tweens do not make unseen surfaces exist.
