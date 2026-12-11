# Symbols, layers and native classic tweens

Use these APIs when motion can be expressed as transforms. The exported JSFL draws library artwork once, places instances, and creates native classic tween spans. It does not expand tweened motion into per-frame drawings. Existing frame-by-frame scripts remain supported; they are not automatically converted to tweens.

## Recommended recipe

1. Draw the static background on its own layer.
2. Extend the timeline once with `timeline.insertFrames(frameCount - 1, true, 0)`.
3. Create one layer for each independently animated object.
4. Draw that object once. Select it and call `doc.convertToSymbol('graphic', name, registration)`.
5. Create a few endpoint keys with `insertKeyframe`, select the instance at each key, and change its transforms. The exporter copies continuing single-symbol instances rather than placing replacements at every endpoint.
6. Call `createMotionTween(start, end)` and set easing on the starting frame.
7. Inspect an in-between frame through the API, and export the native JSFL.

```js
var doc = fl.getDocumentDOM();
var timeline = doc.getTimeline();
doc.frameRate = 24;
timeline.insertFrames(47, true, 0);
timeline.layers[0].name = 'Background';
timeline.addNewLayer('Ball', 'normal', true);
doc.setCustomFill({style:'solid', color:'#CA7655'});
doc.setCustomStroke({style:'noStroke'});
doc.addNewOval({left:100, top:400, right:180, bottom:480});
doc.convertToSymbol('graphic', 'Ball', 'center');

// The first instance is already selected after conversion.
var homeY = doc.selection[0].y;
timeline.insertKeyframe(23);
timeline.currentFrame = 23;
doc.selectAll();
doc.selection[0].y = homeY - 220;
doc.selection[0].rotation = 30;
doc.selection[0].scaleX = 1.1;
timeline.insertKeyframe(47);
timeline.currentFrame = 47;
doc.selectAll();
doc.selection[0].y = homeY;
doc.selection[0].rotation = 0;
doc.selection[0].scaleX = 1;

timeline.createMotionTween(0, 23);
timeline.layers[timeline.currentLayer].frames[0].tweenEasing = 100;
timeline.createMotionTween(23, 47);
timeline.layers[timeline.currentLayer].frames[23].tweenEasing = -100;
timeline.currentFrame = 0;
```

For a full example, import `artwork/tweened-elephant.jsfl`, or choose **Tweened elephant** in the gallery.

## Timeline and layers

- `timeline.layers` is ordered front to back; index 0 is the top layer.
- `timeline.addNewLayer(name, 'normal', addAbove)` inserts above the current layer by default, selects it, returns its index, and starts it with a blank frame spanning the current document duration. It does not reset `currentFrame`; select frame 0 before drawing new artwork.
- `timeline.currentLayer = index` selects an existing layer.
- `timeline.findLayerIndex(name)` returns all matching layer indices.
- Layer properties: `name`, `visible`, `locked`, and `layerType` (`'normal'`, `'folder'`, `'mask'` or `'masked'`). Visibility affects preview and export. Locking is exported UI metadata; script edits are not blocked by it.
- `timeline.insertFrames(count, allLayers, afterFrame)` inserts held frames after the given frame, shifting later keys. `allLayers` defaults to true. With false only the active layer changes. Layers ending before the document's last frame disappear after their own exposure ends.
- `insertKeyframe(frame)` copies the currently exposed drawing on the active layer into an independent endpoint; `insertBlankKeyframe(frame)` starts empty. They extend that layer as needed, clear the selection, and do not move the playhead.
- `currentFrame`, `frameCount`, `layers[index].frames`, frame `startFrame`, `duration`, and `elements` remain available. Select the target frame explicitly before editing. `selectAll()` selects objects on the active layer and current exposure.

## Library and instances

`doc.convertToSymbol(type, name, registrationPoint)` replaces selected artwork on the active layer with one selected symbol instance. Names must be new and nonempty. Symbol types are `'graphic'`, `'movie clip'`, and `'button'`; animated internal timelines are supported for synchronized graphic symbols. Independent movie-clip clocks and button states are not simulated. Read [RIGGING_API.md](RIGGING_API.md).

Registration points: `'top left'`, `'top center'`, `'top right'`, `'center left'`, `'center'`, `'center right'`, `'bottom left'`, `'bottom center'`, `'bottom right'`.

The selected instance exposes:

| Property | Meaning |
| --- | --- |
| `x`, `y` | Registration position on the stage |
| `scaleX`, `scaleY` | Multipliers; 1 is 100%; negative values mirror |
| `rotation` | Degrees around the registration point |
| `colorAlphaPercent` | Opacity from 0 to 100; alpha mode only |
| `name` | Instance name, preserved in export |
| `libraryItem` | Read the referenced library item |

`doc.moveSelectionBy({x,y})` moves selected primitives or instances. `doc.scaleSelection(x, y)`, `doc.rotateSelection(degrees)`, and `doc.setElementProperty(property, value)` operate on selected instances around each registration point. For grouped-selection transforms, first convert the group into one symbol. `doc.getSelectionRect()` returns the geometric selection bounds, or null. Bounds and font metrics approximate Animate and do not include exact stroke extents.

Library methods:

```js
var library = doc.library;
var exists = library.itemExists('Ball');
var item = library.items[library.findItemIndex('Ball')];
doc.addItem({x:300, y:250}, item);
// Or:
library.selectItem('Ball');
library.addItemToDocument({x:500, y:250});
```

Placement selects the new instance. `library.addItemToDocument(point, name)` also accepts an explicit name. Keyframe copies share one library definition while retaining independent transforms. Nested static symbols export in dependency order.

## Classic motion tweens

`timeline.createMotionTween(start, end)` creates tween spans between existing endpoint keys on the active layer, creating copied endpoint keys if needed. Each span must contain exactly one instance of the same symbol at both ends, on its own layer. Put the background or other artwork on separate layers. The endpoint key is not tweened beyond itself.

Alternatively, set `timeline.layers[layer].frames[start].tweenType = 'motion'` after creating endpoints. `'none'` disables a tween. Shape tween requests fail explicitly.

Set properties on the **starting** frame:

- `tweenEasing`: -100 to 100. Negative eases in, positive eases out, 0 is linear. The preview blends quadratic easing; the original native numeric value is preserved for Animate.
- `motionTweenRotate`: `'auto'` (shortest turn), `'none'`, `'clockwise'`, or `'counter-clockwise'`.
- `motionTweenRotateTimes`: nonnegative whole extra rotations, up to 100, for directed rotation.
- `motionTweenScale`: true by default; false holds the start scale until the endpoint.

Position, scale, rotation and opacity interpolate. Names and symbol identity remain constant across a span. For a symbol swap, create a non-tweened keyframe or another layer.

This is native **classic** tween authoring. Shape morphing, modern motion-object XML, guide motion paths, and full Adobe Animate DOM compatibility are not implemented. Animated graphic timelines and all-property custom cubic easing are documented in RIGGING_API.md. Unsupported calls should be replaced with supported APIs; do not fabricate preview behavior.

## AI inspection and efficient export

Run `node agent.js capabilities` before scripting. `/api/capabilities` advertises the implemented methods and limits. `/api/preview` returns sparse `timeline.layers`, a reusable `library`, and `stats` for layer/keyframe/tween/symbol/stored-object counts. The legacy `timeline.keyframes` aliases the top layer; use `timeline.layers` for the complete timeline.

`node agent.js status --frame 12` returns the interpolated instance transforms at zero-based frame 12 with the library definitions. `node agent.js png preview.png --frame 12` obtains the rendered result without changing playback. Hidden layers are excluded from these frame drawings. Inspect endpoint and intermediate frames, not only the first frame.

`node agent.js export artwork-animate.jsfl` preserves symbols, layer order, visibility/locking, sparse keys, tween easing and rotation settings. Ovals and rectangles are exported as independent primitive objects with explicit fill/stroke suppression. Styles are reapplied for every shape because native authoring operations can change toolbar state. Object drawing mode is enabled during export and restored in a finally block. This prevents relying on merge drawing and cached styles to retain overlapping detail. No FLA binary is generated. Run the exported command in Animate and save as FLA; actual Animate execution and timing are not verified in this environment.

Limits: 3600 frames, 1–120 FPS, 64 layers per timeline, 256 symbols, 16 levels of symbol nesting, and 100,000 stored shapes/instances across keys and library definitions. The three-second script timeout and trusted-script requirement still apply.


## Native drawing compatibility

The preview accepts the Adobe signatures `addNewOval(bounds, suppressFill, suppressStroke)` and `addNewRectangle(bounds, roundness, suppressFill, suppressStroke)`, plus `addNewPrimitiveOval` and `addNewPrimitiveRectangle` with the same respective arguments. Suppression arguments are optional booleans; passing both as true creates no shape. Primitive objects remain editable in Animate while keeping intersecting artwork separate.

The 1.2.1 exporter correction addresses native results with outlined clouds or lost eye, ear and foot details. Tests include a separate host-style adapter that mutates toolbar state after drawing, not only replay through our own renderer. Actual execution of the corrected file still needs verification in Adobe Animate.

Adobe references: [addNewPrimitiveOval](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Document_object/documen7.md), [addNewPrimitiveRectangle](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Document_object/documen8.md), [setCustomFill](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Document_object/docum470.md), [setCustomStroke](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Document_object/docum480.md), [objectDrawingMode](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/flash_object_(fl)/fl44.md).


## Import cost and expressions

Run `node agent.js audit` after each completed animation. A short runtime or a nonzero tween count does not imply a lightweight import: a six-second main-character layer can still issue thousands of drawing commands if rebuilt on all 144 frames. The audit reports native drawing calls, fresh symbol placements, copied keys, dense raw-drawing layers, and recommendations. The browser console and `/api/preview.exportProfile` include the same report.

For faces, define reusable open/closed eye graphics and mouth states, then switch held symbols at the expression boundaries. Motion and deformation that can be represented with scale/position belong on tween layers. A sparse pose approximation can differ slightly from a procedural per-frame wobble; retain explicit frame drawing when exact deformation is required.

The exporter explicitly sets solid `stroke.shapeFill` for visible strokes as well as stroke style/color/thickness. This prevents an inherited disabled stroke fill from hiding line-based expressions. It copies continuing single-instance endpoint keys without explicitly moving the playhead to every endpoint, omits unchanged instance property writes, and skips tween-property writes when the native value is already correct. It does not claim to suppress all native UI repainting. Animate's Output panel reports actual construction milliseconds after the command finishes.

Adobe reference: [stroke.shapeFill](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Stroke_object/stroke17.md).


Art and animation extensions in 1.4: see [ART_WORKFLOW.md](ART_WORKFLOW.md) and [RIGGING_API.md](RIGGING_API.md). Paths, PNGs, pressure-shaped outlines, folders, animated graphic timelines, masks, custom easing and cutout rigs are implemented. Camera/projection helpers compile to 2D composition. Native armatures, deforming meshes and native 3D/camera tracks remain unsupported.


## Native placement compatibility (1.4.3)

Exports place symbols using `doc.library.addItemToDocument(position, namePath)` rather than passing native `Item` objects through `doc.addItem`. Repeated imported PNGs likewise cache library names. Both methods are documented Adobe APIs; the name-based route avoids that object-transfer path when investigating Windows OLE embedding warnings. A rejected placement or unexpected selection throws a diagnostic including the active layer, frame and symbol; the command traces it to Animate’s Output panel and restores object drawing mode. This compatibility change does not establish the cause of every OLE warning or substitute for actual Adobe execution. If a warning persists, preserve the exact exported command and copy the Output-panel failure context after dismissing the dialog.

Adobe references: [library.addItemToDocument](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/library_object/library.md), [document.addItem](https://github.com/AdobeDocs/developers-animatesdk-docs/blob/master/Document_object/documen4.md).
