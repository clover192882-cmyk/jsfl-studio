# Visual review and iteration

Use [Quality assessment](quality-assessment.md) to decide what counts as a problem, how to check it, and how severe it is. Judge against the current brief/style/phase, not a universal smoothness standard. Mark insufficient evidence unreviewed; keep preferences separate from demonstrated defects.

## Review in three modes

1. **Normal speed, intended size:** does intention read, do cuts make sense, does movement feel weighted, and does the important action have enough time?
2. **Scrub / step:** inspect key poses plus selected in-betweens, especially contact changes, blinks, head turns, prop handoffs, mask edges and shot cuts.
3. **Still comparison:** compare silhouette, face, proportions, ground and environment landmarks to the design sheet and preceding version. Thumbnail or grayscale checks can reveal staging issues.

Actual playback matters. A set of attractive keyframes cannot establish smoothness or pacing. If only stills were inspected, label playback review pending. Automated structural validation cannot judge acting or likeness.

## Diagnose before changing

| Visible symptom | Likely checks | First correction to try |
| --- | --- | --- |
| Goal or destination is unclear | Establishing geography, eye line, readable prop and causal beats | Revise shot composition or add a short reaction/reveal; avoid explanatory captions as a substitute. |
| Character looks wrong | Head volume, feature placement, silhouette and distinctive landmarks | Fix the named drawing/component against reference before adding motion or effects. |
| Character floats | Foot contact, planted intervals, root/foot coordinate spaces, shadow timing | Correct planted-foot transforms and weight transfer; do not merely darken the shadow. |
| Jump feels weightless | Launch/landing timing, vertical spacing, apex hold, body compression | Adjust trajectory and contacts; remove inappropriate symmetric easing. |
| Movement feels robotic | Uniform timing, all parts starting/stopping together, weak poses | Clarify thought and key poses, vary timing, add motivated overlap. |
| Turn looks like a cardboard spin | Missing angle drawings, unchanged overlap, distorted face | Author the needed view/breakdown; do not squash a front drawing further. |
| Eyes vanish | Draw order, view-specific placement, fill/stroke state, mask/alpha, local clock | Isolate the eye/head component at affected frames and correct the underlying cause. |
| Hand or prop pops | Joint pivots, local/world transforms, contact-frame mismatch | Compare both ownership states at the switch; match world placement and key the release explicitly. |
| Camera distracts or causes sliding | World versus screen coordinates, camera curve, depth and ground contacts | Lock camera temporarily, fix action, then reintroduce the minimum motivated move. |
| Scene is detailed but hard to read | Value contrast, tangencies, competing movement and focal hierarchy | Reduce background contrast/detail and stage the main silhouette more clearly. |
| Export differs | Current revision, source versus native command, supported feature mapping | Reproduce the smallest affected shot, inspect native structure, and label emulator/desktop results separately. |

These are hypotheses, not automatic diagnoses. Inspect evidence before applying a fix.

## Keep passes focused

Log the highest-impact problems with shot/frame range, observed evidence, severity, probable cause, proposed change and an explicit recheck criterion. Preserve the current version. Change a coherent set of related causes; compare before/after at the same frames and speed. Keep improvements, undo regressions and reprioritize. Do not repeatedly rerender without a hypothesis.

Order work by dependency: story/geography → layout/design → key acting poses → timing/spacing/contacts → breakdowns/overlap → clean-up/light/effects → delivery. A late export defect may still need immediate correction, but a beautiful particle pass will not repair an unclear story.

## Completion evidence

Record phase, source revision, artifact paths, inspected references, frames/time ranges, playback actually viewed, structural/export results, remaining compromises and next action. Write observations such as “the star stays aligned with the wrist at frames 142–145,” not “quality is 9/10.”

Stop a pass when the named issues are resolved or a concrete limitation blocks them. A pass can be complete while the film remains a work in progress. Report that distinction. User approval is not a default gate for reversible creative iteration unless requested.
