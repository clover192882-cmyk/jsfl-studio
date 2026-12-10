# Drawing characters and authoring turnarounds

Follow [AGENT_ART_WORKFLOW.md](AGENT_ART_WORKFLOW.md) for the six-stage reference → still design → model sheet → components → animation → export process. Run `node agent.js workflow`, or open **Art workflow** in the app. Review the design with actual PNG evidence before extending the animation.

## Choose the medium for the movement

Default to editable vector character artwork built from designed Bézier contours and pressure-shaped brush marks. Keep references, painted environments and textures as images when useful. Generating a fresh image for every angle or frame is slow, costs calls and can change identity between images. Drawing is also real work: the tools enable detail but do not automatically supply good anatomy, likeness, costume design or animation judgment.

Use the user's reference or an existing design sheet. Identify the actual silhouette, proportion, hair, eyes, outfit, colors and accessories. For Rimuru's familiar human form, for example, those include long pale blue hair, golden eyes, dark blue clothing and the specific chosen scarf/coat design. Different forms and outfits must not be silently mixed. Compare the drawing visually, not just its palette.

## Build once, reuse and organize

1. Establish a consistent scale, baseline, head construction and joint positions.
2. Draw back hair and the far limbs first; then clothing, face, near limbs and front hair. Use curves instead of stacking ovals as a substitute for a designed silhouette.
3. Use `fl.drawingLayer.newPath()` with cubic/quadratic segments for filled shapes, outlines, costume panels and facial features. Use `fl.studio.brush(points,{size,color})` for pressure-shaped hair, ink, fur and folds. The procedural brush outputs editable filled paths; it is not a tablet or textured-paint UI.
4. Store components and completed views as named graphic symbols. Use a folder for each character and effect group, with contiguous children. Nested symbols supply transform parenting; folders supply organization.
5. Use separate eye/mouth symbols or held expression keys. Build a cutout rig when rotation at a joint describes the motion; draw new breakdowns when the silhouette or anatomy changes.
6. Reuse existing artwork and sparse tween endpoints. Do not rebuild the entire character on each frame just to translate, bounce, fade or rotate it.

## A turn needs different views

A 2D `rotation` spins a drawing in its own plane. Negative `scaleX` mirrors it. Neither reveals the back of a head, the far arm or the side of a coat. A front-image crossfade is also not a turnaround.

Draw the views the shot requires: front, front three-quarter, profile, back three-quarter and back. For a full turn, author or adapt the opposite-facing views too. Mirroring may be suitable for a symmetric design, but asymmetric hair, emblems, tools and clothing need separate treatment. Maintain head volume, eye line, shoulder width, limb lengths, costume seams and foot contact across the sequence. Change layer overlap as the form turns.

The current renderer can switch reusable view symbols on held keys and animate their containing symbol. It does not generate unseen anatomy, automatically morph unrelated contours or simulate true 3D rotation. A limited set of held views produces a stepped turn; add authored breakdown drawings or view-specific rigs to improve continuity. State that limitation rather than calling a five-view sequence a smooth 3D model.

After creating the named view symbols, this pose-switch sequence uses actual different artwork:

```js
var d=fl.getDocumentDOM();
d.library.addNewItem('graphic','Character turn');
d.library.editItem('Character turn');
var t=d.getTimeline();
t.layers[0].name='Authored angle poses';
t.insertFrames(39,true,0);
var views=['Front','ThreeQuarter','Profile','BackThreeQuarter','Back'];
for(var i=0;i<views.length;i++){
  var at=i*8;
  if(at>0)t.insertBlankKeyframe(at);
  t.currentFrame=at;
  d.library.addItemToDocument({x:0,y:0},views[i]);
}
d.exitEditMode();
d.library.addItemToDocument({x:480,y:560},'Character turn');
// Extend the main stage timeline to show the full local animation.
```

Put this animated symbol on its own stage layer. When adding outer pose keys, set the graphic instance's `firstFrame` to the intended local frame so the internal performance does not restart. `loop='single frame'` plus `firstFrame` can select a held pose for a particular shot. Use `loop='play once'` for a turn that should hold its last pose. Read RIGGING_API.md for exact playback and rig APIs.

## Cost and verification

Author only the angles and breakdowns the shot uses; keep a reusable model sheet for later shots. Detailed vectors can require more native drawing calls to import than a single bitmap. Draw each definition once and profile the export; vector-first does not mean every import is faster. Use a few well-designed images where they help instead of generating replacements for routine motion. Image generation remains an optional tool, not a required step.

Inspect the front, profile, back, expression changes and intermediate frames using `node agent.js png output.png --frame N`. Check eyes, silhouette, overlaps and foot contact. Run `node agent.js audit`; fixing a main-character redraw layer matters more than adding tweens to a minor prop. Exported vectors remain editable in Animate. A background PNG still requires a ZIP bundle. Native Animate appearance and timing need checking on the target version.
