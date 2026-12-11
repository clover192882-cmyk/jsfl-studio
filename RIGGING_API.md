# Advanced animation and rigging

Use these with ART_WORKFLOW.md. Inspect the artwork against the user's reference before animating. PNG parts, pen paths, and brush outlines can all become graphic symbols. These APIs improve the tools available to an agent; they do not guarantee that its design matches a named character.

## Animated symbol timelines and transform parenting

`doc.library.addNewItem('graphic', name)` creates an empty symbol at local origin (0,0). `doc.library.editItem(name)` enters that symbol's own timeline. `doc.getTimeline()` and drawing/selection methods then operate inside it. `doc.exitEditMode()` returns to the previous timeline. Reacquire the timeline after switching contexts. Unclosed contexts are exited at the end of script execution. Use explicit exits for clarity.

```js
var d = fl.getDocumentDOM();
d.library.addNewItem('graphic', 'Head');
d.library.editItem('Head');
var inner = d.getTimeline();
// Draw local artwork, place image/vector symbols and author sparse tweens here.
// The same layer, folder, mask and tween APIs work in a symbol timeline.
d.exitEditMode();
d.library.addItemToDocument({x:300,y:220}, 'Head');
```

Nested instances inherit position, rotation, scale and alpha from their parent symbol. This supports cutout character hierarchies: torso → upper arm → forearm → hand. Put each joint at its symbol's local origin. A folder organizes layers; it does not transform them.

An animated graphic instance has `firstFrame` (zero-based, default 0) and `loop`: `'loop'`, `'play once'`, or `'single frame'`. Its local time starts at the containing keyframe. To maintain synchronization across new pose keys, set `firstFrame` to the intended local frame on each endpoint. Static symbols continue to work as before. Animated symbol timelines export through native library editing; they are not flattened into frame-by-frame drawings. Nested frame rates share the document FPS. Movie-clip independent clocks, ActionScript and button states are not simulated; author synchronized animation as graphics.

Each timeline allows 3600 frames and 64 layers; the library allows 256 symbols, 16 nesting levels and 100,000 stored objects. Cyclic references fail explicitly. Pose frames do not automatically extend the main stage timeline: extend it to the required animation length.

## Custom easing

Numeric `frame.tweenEasing` (-100 to 100) remains available. For a cubic curve:

```js
var frame = d.getTimeline().layers[0].frames[0];
frame.setCustomEase('all', [
  {x:0,y:0}, {x:0.42,y:0}, {x:0.58,y:1}, {x:1,y:1}
]);
```

Use 4, 7, … up to 31 points: first anchor followed by groups of two control points and one anchor. X coordinates must be nondecreasing from 0 to 1, Y must be finite within -10 to 10, and endpoints must be (0,0) and (1,1). The browser solves cubic X for time and evaluates Y. `getCustomEase('all')` returns a copy; `hasCustomEase=false` disables it. Only one curve for all transform properties is supported. The curve overrides numeric easing and exports with native `hasCustomEase`, `useSingleEaseCurve` and `setCustomEase` calls. No extra frame keys are generated.

## Vector masks

Create a `'mask'` layer, then contiguous `'masked'` child layers directly below it. Set each child's `parentLayer` to the mask layer object. A normal child is automatically marked masked when assigned to a mask. The mask itself can contain a tweened vector symbol and can live inside an animated symbol timeline.

```js
var t = d.getTimeline();
t.layers[0].layerType = 'mask';
t.layers[0].name = 'Reveal window';
// Draw the filled vector window on the active mask layer.
var mask = t.layers[0];
t.addNewLayer('Revealed artwork', 'masked', false);
t.layers[t.currentLayer].parentLayer = mask;
// Draw or place content here. Multiple children share the same window.
```

Masks use vector fill silhouettes, not visible strokes; PNG alpha/luminance masks are not supported. PNG artwork can be masked **content**. Hidden masks hide their contents. The exporter locks mask and masked layers so Animate displays the mask effect in the authoring stage. Nested symbol masks work; native guide layers are not implemented. Keep every folder/mask above its contiguous descendants; invalid hierarchy order fails with an actionable error instead of silently changing depth.

## Pressure-shaped brush marks (Studio extension)

```js
fl.studio.brush([
  {x:20,y:20,pressure:0.1},
  {x:40,y:30,pressure:1},
  {x:80,y:15,pressure:0.05}
], {size:18,color:'#263449',smooth:true});
```

This makes an editable filled vector outline with a width derived from each point's pressure. There must be 2–4096 finite points, pressure 0–1 (default 1), and size >0 up to 1024. `smooth` defaults to true and rounds the polygon through quadratic segments. False preserves the raw outline. This is a procedural brush API, not Animate's interactive Brush tool, textured paint engine, or a tablet-pressure UI. Use PNG textures for painted detail. Exported marks use standard paths, so the native command needs no Studio plugin.

## Cutout rigs and two-bone IK (Studio extensions)

Create artwork symbols first, from vector paths or individual transparent PNG pieces. Set their registration at the actual joint (or build them with an explicit local origin). Use separate parts so hidden overlap exists at elbows, shoulders and hips; a flat character picture is not automatically segmented.

```js
var rig = fl.studio.createRig({name:'CharacterArm',bones:[
  {name:'upper',symbol:'UpperArmArt',x:0,y:0},
  {name:'lower',parent:'upper',symbol:'ForearmArt',x:100,y:0},
  {name:'hand',parent:'lower',symbol:'HandArt',x:80,y:0}
]});
fl.studio.poseRig(rig,0,{upper:{rotation:0},lower:{rotation:0}});
var aim = fl.studio.solveIK2({
  root:{x:0,y:0}, target:{x:130,y:65}, length1:100,length2:80,bend:1
});
fl.studio.poseRig(rig,12,{
  upper:{rotation:aim.rotation},lower:{rotation:aim.elbowRotation}
},{easing:-40});
d.library.addItemToDocument({x:300,y:240},rig.name);
// Extend the stage and any containing timeline to show the full performance.
```

`createRig` returns a handle; retain it for `poseRig`. Bones have unique names, an existing artwork symbol, optional parent name, local x/y and rotation. It generates one hierarchical graphic wrapper per bone plus a root symbol, with one child instance per animation layer. It supports 1–32 bones within library limits. Duplicate names and parent cycles fail.

`poseRig(handle, frame, poses, {easing,customEase})` accepts local x/y, rotation, scaleX/scaleY and colorAlphaPercent. Submit poses in increasing frame order for each bone. Unspecified values are held. It extends the rig's timelines, synchronizes child firstFrame values, and creates classic tween spans between sparse pose keys. `customEase` uses the same cubic point format. Rigging can require many genuine component layers, organized inside symbols; do not create hundreds of unstructured stage layers.

`solveIK2` returns an absolute root `rotation`, relative `elbowRotation`, `joint`, `effector` and `reachable`. Angles are degrees in the stage's Y-down coordinate system. `bend` is +1 or -1. Unreachable targets are clamped to the chain's reachable range; zero/negative lengths fail. This solves selected poses. It does not continuously solve constraints at every interpolated frame: add appropriate contact poses and inspect in-betweens. Nested rotations interpolate locally, preserving attachment at the joint.

These are **rigid cutout rigs compiled into native symbols and tweens**, not native Animate armatures. Deforming skin meshes, joint limits, full-body IK and interactive Bone tool manipulation remain unsupported. No native armature is fabricated in the export. See `artwork/cutout-rig.jsfl` for a runnable technical example.

## Camera and depth composition (Studio extensions)

Put the animated world in one graphic symbol whose local coordinates match the intended world coordinates. `fl.studio.camera2D(worldInstance,{x,y,zoom,rotation})` sets that world instance's position, uniform scale and rotation to frame the chosen world point at the stage center. Default x/y is the stage center, zoom 1, rotation 0. Use it on sparse endpoint keys, then create a classic tween. It compiles to editable 2D symbol transforms, not a native Animate camera layer. Camera interpolation follows those transforms; this is not a full 3D view matrix or lens simulation.

For parallax composition, `fl.studio.project({x,y,z}, camera)` returns `{x,y,scale,depth}`. Camera options are `{x:0,y:0,z:0,focalLength:800,centerX:stageWidth/2,centerY:stageHeight/2}`. Positive Z moves farther away. Points on/behind the near plane fail. `fl.studio.projectInstance(instance, point, camera, baseScale=1)` writes projected x/y and uniform scale, returning depth.

`fl.studio.sortDepth([{layer:layerObject,depth:number}, ...])` sorts those sibling normal/masked layers front to back, nearer first. Store layer objects before adding other layers, since indices change. It preserves their existing layer slots and rejects cross-folder sorting. This establishes the authored layer order; it does not reorder layers dynamically during a tween. Use separate shots when depth order crosses. Nest groups for hierarchical composition, and organize world planes with folders.

The export retains the resulting **2.5D composition as 2D layers/transforms**. Native 3D rotation, arbitrary perspective of raster planes, dynamic Z occlusion, native camera tracks and native transform-parenting tracks are not implemented. Hierarchical symbol parenting is implemented; dynamic reparenting is not.

## Verification and source/export distinction

All `fl.studio.*` helpers and `doc.addBitmap` are extensions evaluated by this app. Run **the exported Animate command**, not the original extension source, in Adobe Animate. Native output contains standard drawing, library, layer and tween APIs. Keep the extracted PNG asset folder beside the command. The automated browser checks include pixel assertions for nested animated masks and easing; unit checks replay nested animation and rigs through the exporter. Actual Adobe execution, appearance and import timing still require checking on the target Animate version.

Adobe API references used for the native mapping: [Path.makeShape](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Path_object/path5.md), [Path.addCubicCurve](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Path_object/path.md), [Frame.setCustomEase](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Frame_object/frame24.md), and [layer parenting/masks](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Layer_object/layer_summary.md). Checking method signatures is not native execution testing.
