# How to decide whether an animation needs revision

Judge the visible result against the brief, the character's intention, the chosen style and the current production phase. “Bad animation” is too broad to direct a correction. Translate it into an observable failure, its effect on the viewer, and a testable revision.

This is a manual critique method, not an automatic detector, universal numeric score or guarantee of audience response. Use evidence from the actual render. Do not infer quality from a working script, API coverage, layer/tween count, duration, resolution or render time.

## 1. Establish what success means before reviewing

Write a short target for the shot:

- **Intent:** what does the character want, notice or decide? What information should the viewer gain?
- **Style:** realistic, graphic, limited, exaggerated, stepped, soft, rigid, or another specified treatment?
- **Phase:** storyboard, animatic, design, blocking, motion refinement, polish or final delivery?
- **Critical relationships:** who touches/supports/carries what, where the ground is, what should remain visible, and what changes across the cut?
- **Viewing conditions:** target size, frame rate and playback speed; whether sound/dialogue is part of the intended communication.

Choose the acceptance checks relevant to this pass. For example: “The jump clearly crosses the gap; the star stays in the hand until release; the landing reads as supported weight.” Do not require finished linework from blocking, realistic inertia from an intentional graphic snap, or continuous interpolation from a deliberately stepped turn. A draft can have rough art and still satisfy its current purpose.

Keep **style choice**, **personal preference**, **unfinished work**, **visible defect** and **unverified observation** distinct. A choice may still fail its intended purpose, but diagnose that failure instead of treating a preferred style as a rule.

## 2. Watch first, explain second

1. Verify that the reviewed preview belongs to the intended source revision and plays at the intended speed. A stalled viewer or dropped display frames can resemble authored stutter; investigate playback conditions before changing the drawing/timing.
2. Watch the whole shot or sequence at normal speed and intended size. On this first pass, describe only what is visible: what happened, where attention went, what felt unclear. Do not use the script or logline to fill in information absent from the picture.
3. Record the most distracting moments with shot/time/frame ranges. Ask whether the intended goal, thought change and outcome were actually conveyed. Phrase this as the reviewer's observation; do not invent a test audience's reaction.
4. Replay the suspicious section. Then step through relevant keys and in-betweens. Inspect the neighboring shot if the problem crosses a cut.
5. Compare the design/reference and the previous version. Diagnose only after identifying evidence. A known failure mode is a hypothesis, not proof of its cause.

If only stills are available, you can assess pose/readability and visible construction, but timing, pacing and continuity of motion remain unreviewed. If no visual access exists, mark visual review blocked and provide the inspection steps; do not declare the animation good or bad from code alone.

## 3. Evaluate the relevant dimensions

Use the table to find evidence. Do not mechanically demand every test for every shot. A logo animation does not need facial acting; a locked camera does not need parallax.

| Dimension | A useful success signal | Warning signs | How to check |
| --- | --- | --- | --- |
| Story / context | Visible actions establish the relevant goal, obstacle, decision and result. | Destination appears arbitrary; action happens without a cause; payoff needs an explanation the film never provides. | Watch the sequence without reading its synopsis. Write the events actually visible, then compare with the intended beats. |
| Staging / attention | The important action and eye target read at the intended viewing size. | Hand blends into torso; competing effects hide the prop; tangencies confuse limbs; camera crops the landing. | Inspect thumbnails and key silhouettes; temporarily simplify background/effects when useful. Check the full shot, not only a crop. |
| Character design / solid construction | Identity, head volume, feature landmarks and costume remain consistent with the chosen model. | Face drifts between views; far/near overlap is inconsistent; asymmetrical details switch sides without intent. | Compare matched-scale views, face close-ups and turn breakdowns to the actual model/reference. Distinguish deliberate foreshortening from accidental distortion. |
| Acting / intention | Eye line, pose and timing convey a specific thought or attitude. | Constant idle smile conflicts with danger; gesture has no target; reactions occur before the event without a story reason. | Name the thought at each key beat. Watch eyes/head/body order at normal speed. If the thought reads only in the explanation, revise pose or timing. |
| Timing / spacing | Acceleration, holds and rhythm support the action and material. | Identical easing on every move; floaty apex; abrupt speed changes; actions and pauses all have the same duration. | Trace successive positions and compare spacing, then replay. Distinguish planned snaps/holds from unintended jumps. |
| Weight / balance | Support, weight transfer and impact response fit the character and style. | Feet skate during planted intervals; body passes through the floor; landing has no absorption; heavy object moves without effort. | Track planted feet and support area in world space. Inspect last/first contact and compression/recovery frames. Lock the camera temporarily if it obscures the cause. |
| Anatomy / articulation / arcs | Limbs connect, bends are deliberate, and trajectories describe coherent movement. | Elbow pops, disconnected wrist, unintended limb-length changes, hand cuts through face. | Trace head/wrist/foot paths and joint pivots across keys and in-betweens. Compare silhouette-changing poses to authored drawings. |
| Prop and feature continuity | Ownership, visibility and attachment change only at intended moments. | Carried object drifts or teleports; eyes vanish during a frontal deformation; closed strokes disappear. | Inspect frame before/at/after pickup, release, blink and view changes. Check local/world transforms, draw order, alpha, mask and clock state. Intentional profile occlusion is different from an eye-layer defect. |
| Overlap / secondary motion | Supporting parts respond to a driver and reinforce the performance. | Everything stops together; scarf floats independently; constant bobbing distracts from a serious action. | Identify the attachment, acceleration change and material. Compare response order and settle timing; remove a secondary motion to see whether clarity improves. |
| Camera / editing / geography | Framing and cuts preserve necessary spatial relationships or establish a deliberate change. | Screen direction flips confusingly; eye lines mismatch; horizon jumps; world slides under planted feet. | Compare outgoing/incoming compositions, ground coordinates and landmarks. Watch cuts at speed and check motivated camera starts/finishes. |
| Visual coherence / finish | Value, color, linework, light and effects support one readable style. | Character disappears into background; inconsistent light direction; distracting flicker; detail competes with the performance. | Compare full frames at target size and selected grayscale/thumbnail views. Inspect repeated frames for accidental flicker versus intentional line boil. |
| Delivery / technical integrity | The intended version plays completely with necessary assets and correct timing. | Missing shots/assets, unintended blank frames, wrong FPS, clipped masks, stale export. | Check frame coverage, revision, assets and representative render/export frames. Keep these checks separate from artistic quality and native-application verification. |

## 4. Decide what kind of result you have

For each relevant dimension, use one of these descriptive outcomes:

- **Meets this pass's target:** inspected evidence supports the stated criterion. This is a local finding, not a claim that the entire film is excellent.
- **Needs revision:** a specific visible problem interferes with the criterion. State its location and effect.
- **Not applicable:** the dimension does not apply to this shot/phase; explain briefly when it might be ambiguous.
- **Unreviewed:** evidence or viewing conditions are insufficient. Do not convert missing evidence into a pass or a failure.

Then prioritize visible problems by impact:

| Severity | Meaning | Examples |
| --- | --- | --- |
| Blocker | Prevents the intended deliverable or central action from being understood or viewed. | Missing main shot, inaccessible preview, protagonist/essential prop absent at the decisive event, unintelligible story geography throughout. A viewing blocker prevents artistic judgment; it does not itself prove poor animation. |
| Major | Clearly weakens the intended performance, design or continuity. | Sliding planted feet, unmotivated prop jump at handoff, unreadable emotional beat, distorted identity during a required turn. |
| Minor | Noticeable local distraction while the main action still reads. | Brief tangent, small noncritical line-weight inconsistency, a secondary settle that slightly outlasts its beat. |
| Preference / optional | Alternative treatment without demonstrated failure against the brief. | A reviewer prefers a warmer palette or a longer pause, while the current treatment meets the intended style and communication. |

Severity depends on the shot, visibility and consequence. One missing frame at the central reveal may matter more than a recurring background detail. Frequency and duration help establish impact but are not automatic scoring formulas. Do not average a blocker away because several unrelated categories look good. Do not treat the easiest change as the most important one.

Choose the top one to three issues for the next coherent pass, in dependency order: story/staging and design, then performance/timing/contact, then supporting polish. A simple technical defect hiding the performance can need immediate attention. Keep preferences separate from required fixes and respect user-approved style choices.

## 5. Turn criticism into a correction you can verify

Use: **At [shot/frames], [visible behavior] weakens [intended effect]. Evidence: [actual preview]. Hypothesis: [possible cause]. Change: [targeted revision]. Recheck: [same frames and playback criterion].**

Examples below are hypothetical teaching cases, not diagnoses of a delivered project:

- **Vague:** “The jump looks bad.” **Actionable:** “Shot 06, frames 640–652: vertical positions cluster in a long apex hold, making the risky jump feel weightless. Inspect the trajectory, remove the accidental hold, and shift time to preparation/landing. Recheck the complete cut at 24 fps and the foot at first landing contact.”
- **Vague:** “The face is creepy.” **Actionable:** “In the three-quarter breakdown, the far eye remains front-facing while the visor turns, breaking the established head construction. Redraw its placement/occlusion against the model sheet and compare the neighboring angle poses. Preserve the intended expression.”
- **Vague:** “Make it smoother.” **Actionable:** “The carried star changes world position between the last hand-parented frame and the first free frame. Match those transforms, then inspect the switch and its neighbors. Additional easing elsewhere will not fix the handoff.”
- **Vague:** “Make it cinematic.” **Actionable:** “The camera push crops the gesture that identifies the shrine. Widen or retime the push so the hand and landmark remain legible during the recognition beat; replay that beat without its explanatory caption.”

## 6. Verify improvement, including regressions

Preserve a baseline and change a coherent cause. Compare the same shot/frame ranges at the same FPS, size and playback conditions. Check the intended improvement and affected dependencies: moving a hand may alter prop contact, a head redraw may change eye placement, and a cut adjustment may reset a nested timeline.

Keep, revise or revert the change based on evidence. Use measurements as supporting clues: a supposedly planted foot's screen movement must account for camera motion; a steady world-space contact is more informative than a raw pixel difference. Do not invent universal tolerances for all output sizes or styles.

Conclude the pass with resolved issues, unresolved major issues, optional preferences and unreviewed areas. A pass is ready when its agreed targets are met, no known blocker for that pass remains, and new regressions have been checked. Label the broader film as a work in progress when later stages remain. If the user explicitly asks for a final delivery, address known major failures or state concrete remaining limits rather than declaring success from a partial review.

Use the [assessment record](../templates/production-record.md#quality-assessment) to keep this concise. If the problem is still unclear, the next action is a specific inspection or reference study, not random additional detail, more effects or a blanket rewrite.
