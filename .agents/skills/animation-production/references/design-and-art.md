# Character and environment design workflow

## Design for a specific role and performance

Name the character's role, attitude and required actions. Define a shape language, proportion landmarks, palette and distinctive features. For an existing character, study the requested version and outfit; for an original character, make a deliberate reference sheet. Neither a matching color palette nor familiar accessories alone establish likeness.

Start small: thumbnail silhouettes and value masses. Choose a readable design before adding line detail. Shape language is a compositional choice, not a universal rule that triangles are evil or circles are good. Use contrast and rhythm deliberately.

## Build one still before a rig

1. Establish baseline, head volume/axis, eye line, shoulder line, hips and limb lengths. Mark joint centers and contact points.
2. Draw the large silhouette with purposeful contours. Establish face, torso and limb construction before costume detail.
3. Resolve near/far overlap, negative spaces and tangencies. Separate the arm from the torso enough to read the gesture.
4. Add identifying facial shapes, hair or helmet construction, clothing seams and accessories. Keep line weight and palette controlled.
5. Inspect full silhouette and close face/hands at actual output size. Correct construction before adding texture or lighting.

Simple forms are useful construction tools; they are not a reason to replace a requested complex design with an unrelated stack of ellipses. Conversely, a deliberately simple original design may be the right artistic choice. Complexity must serve the target style.

## Model sheet and angle consistency

Author only views needed for the shots: front, three-quarter, profile, back-quarter, back, plus special high/low angles where necessary. Compare them at the same scale. Check skull/helmet volume, eye line, nose/visor projection, shoulder width, limb lengths, costume seams and asymmetry.

A turn changes contours, visible surfaces and overlap. A flat-image spin, mirrored front view or crossfade is not a constructed turn. Mirroring an authored side may work for a symmetric design, but preserve asymmetrical emblems, hair, tools and handedness deliberately. State when a turn consists of held views; use designed breakdowns to improve continuity where needed.

For facial acting, define neutral and the expressions the story uses. Keep eyes attached to the changing head construction. Reserve separate layers for features that must remain above changing face/body fills. Check open, closed and transitional eyes in the actual render, especially after deformations and view changes.

## Drawing medium and reuse

- **Vector contours:** useful for silhouettes, costume masses, facial geometry and editable clean-up. Prefer designed cubic/quadratic curves to excessive tiny segments.
- **Brush strokes:** useful for tapered ink, hair accents, texture marks and expressive line rhythm. A pressure-outline API does not automatically imitate a textured paint brush.
- **Raster images:** useful for reference, painted environments, texture or intentional cutouts. Use their strengths without pretending they provide unseen character views or editable anatomy.

Choose based on the shot and user's preference. Do not call image generation repeatedly for routine poses or every frame. If image generation is used, state its purpose and reuse the result where appropriate. No image-generation tool or model is supplied by this skill.

## Components, rig and layer organization

Name components by meaning and view: `Pip/head/quarter`, `Pip/eyes/worried`, `Pip/arm/near`, `Shrine/foreground`. Group each character, environment plane and effect family. Keep folder children contiguous when the tool requires it.

Use organizational folders for browsing and visibility; use nested transforms/symbols for inherited movement. Place pivots at meaningful joints. Plan which limb is near/far in each angle. Use cutout rotation where a rigid segment describes the action. Draw replacements when foreshortening, bending anatomy, a turning face or a changing silhouette cannot be represented by the rig.

Build a contact/prop plan: parent to the hand while carried, keep world placement stable at pickup/release, and change ownership on an explicit frame. Do not assume a tool supports dynamic reparenting. A hand drawn to fit a held object may need a separate open release pose.

## Environment development

Create rough layouts for all required angles before polishing one painting. Reuse a set's landmark map, horizon, palette and light direction. Assign foreground/middle/background value groups. Establish ground planes for contact and camera moves. Use reusable vector silhouettes plus images where painting benefits the scene; do not trace every texture pixel into thousands of paths.

Test the character over the environment at thumbnail size. If it disappears, adjust values, staging or light rather than adding outlines and effects indiscriminately. Keep the focal area quieter and use detail selectively.
