# Character and environment authoring

Follow [AGENT_ART_WORKFLOW.md](AGENT_ART_WORKFLOW.md) for the six-stage reference → still design → model sheet → components → animation → export process. Run `node agent.js workflow`, or open **Art workflow** in the app. Review the design with actual PNG evidence before extending the animation.

The renderer is not an art-generation model. Better APIs allow detailed work; they do not guarantee character likeness. Do not silently substitute an unrelated blob or generic face for a named character.

## Default: draw reusable vector characters

Use editable vector artwork as the default for characters, particularly when the shot needs a turn, a new pose, facial acting or repeated animation. Use cubic/quadratic pen contours for the silhouette and designed shapes; use `fl.studio.brush` for tapered ink, hair strands, fur and fold accents. Build the actual design from a reference. Do not replace a recognizable character with a collection of generic ellipses, and do not assume the existence of drawing APIs guarantees an accurate drawing.

Start with a small design sheet: front, three-quarter, side and back. Draw each needed view once, store it in a named graphic symbol and reuse it. Separate hair behind the face, face/expressions, front hair, clothing, hands and accessories so their overlap can change between views. Use folders for organization and nested symbols for inherited movement. A new view can need new contours and a different front/back order; rotating or mirroring one flat front image cannot reveal a side or a back.

A turnaround uses authored angle drawings or a suitable rig with view-specific artwork. Use held symbol swaps for designed views, sparse classic tweens for position/scale/rotation, and selective extra breakdown drawings where the turn needs them. The current renderer does not infer hidden surfaces, perform true 3D rotation or morph incompatible vector paths automatically. A five-view turn is a limited pose sequence, not a continuous 3D model. Inspect every angle and in-between before claiming the turn is smooth or the likeness is correct.

Image generation has latency and cost. Do not call it for every frame, pose or angle. Use existing references and draw reusable artwork first. Images remain useful for backgrounds, textures, reference sheets and deliberately chosen cutout animation. A single character image is appropriate only when that approach suits the shot or the user chooses it. See [CHARACTER_DRAWING.md](CHARACTER_DRAWING.md) for the full workflow and pose-switching example.

## Reference and image workflow

1. Read the requested character, form, outfit, setting, mood and action. Identify silhouette, hair, eyes, clothing and proportions from a usable reference before animating. Do not claim a reference was inspected if it was not.
2. Plan the views, expressions, joints and overlaps the shot needs. Draw these as reusable vectors using paths and brush outlines. Compare the design and each new angle against the reference before polishing motion.
3. Use images when they help the shot: a painted environment, texture, reference, or an intentional cutout piece. Use an external image-generation tool only when useful and authorized by the task, not as a prerequisite for character animation. No model is bundled.
4. Upload needed PNGs via **Image assets**, or with `node agent.js asset forest /path/to/forest.png`. List registered assets with `node agent.js assets`. Keep reference-only layers distinct from final artwork.
5. The renderer does not automatically segment a flat image into a rig, reveal hidden views, or turn raster artwork into editable vector geometry.

The following is an optional image-part workflow, not the default character authoring method:

```js
var doc = fl.getDocumentDOM();
doc.addBitmap('rimuru_head', {left:300,top:100,right:600,bottom:400});
doc.selectAll();
doc.convertToSymbol('graphic','Rimuru head','center');
// Use sparse classic tween endpoints on this symbol's own animation layer.
```

`doc.addBitmap` is a **Studio extension**, not a native Adobe Document method. The export translates it to `document.importFile` plus bitmap placement. Images remain raster artwork. If the scene contains images, **Animate JSFL** downloads a ZIP. Extract the whole ZIP, keeping `assets/` next to `artwork-animate.jsfl`, and run that command in Animate. The CLI likewise requires a `.zip` filename for image artwork:

```sh
node agent.js export character-animate.zip
```

PNG only for this release: convert other formats to PNG first. Limits are 5 MiB per image, 4096 × 4096 pixels, 32 images and 32 MiB total. Uploaded assets persist in `.data/assets`, are authenticated, and are excluded from Git commits. Asset IDs are letters, numbers, underscores and hyphens. `GET /api/assets` lists metadata; `PUT /api/assets/ID` accepts PNG bytes; `GET /api/assets/ID` returns the PNG. All require the standard API authorization. Scene reports include metadata for referenced assets.

## Pen contours and brush-like outlines

The native `fl.drawingLayer.newPath()` API now supports actual straight, quadratic and cubic segments. Use these for hair contours, clothing folds, facial outlines, environment silhouettes, and filled brush-like regions instead of approximating everything with ellipses. The Studio pressure-shaped outline API is described in RIGGING_API.md. Textured brushes and interactive pen editing are not implemented.

```js
var doc = fl.getDocumentDOM();
doc.setCustomFill({style:'solid',color:'#8CBDE4'});
doc.setCustomStroke({style:'solid',color:'#233E64',thickness:2});
var path = fl.drawingLayer.newPath();
path.addPoint(180,100);
path.addCubicCurve(180,100,120,160,140,300,260,330);
path.addCurve(260,330,340,280,320,160);
path.addPoint(280,110);
path.close();
path.makeShape(false,false);
```

`addCurve(x0,y0,cx,cy,x1,y1)` is quadratic. `addCubicCurve(x0,y0,c1x,c1y,c2x,c2y,x1,y1)` is cubic. Curves explicitly include their starting anchor, as Adobe's API specifies. `addPoint` starts a contour or appends a line, `newContour` starts another contour, `close` closes it, and `makeShape(suppressFill,suppressStroke)` creates the geometry and clears the path. Coordinates must be finite. Use images for painted detail rather than tracing every pixel into thousands of curve points. Paths are limited to 10,000 segments. Path bounds use actual Bézier extrema rather than the control-point hull. Curve artwork stays vector artwork on export. Stroke bounds and font layout remain approximations in the browser.

## Folder organization and layer order

Organize work by character/component or environment plane. A useful tree is:

- Environment: sky, distant landscape, foreground
- Character: body, head/hair, eyes, mouth, clothing/accessories
- Effects: highlights, particles, contact shadow

```js
var t = fl.getDocumentDOM().getTimeline();
t.layers[0].name = 'Character';
t.layers[0].layerType = 'folder';
var folder = t.layers[0];
t.addNewLayer('Hair','normal',false); // Below the folder, not above it.
t.layers[t.currentLayer].parentLayer = folder;
```

Use `addNewLayer(name,'folder',true)` to create another folder. Set `child.parentLayer` to the folder object. Cycles and invalid parents are rejected; mask parents are also supported as described in RIGGING_API.md. Never draw on a folder: draw on a normal child layer. Folder visibility hides descendants. The app's **Layers and folders** viewer shows this hierarchy; it is a viewer, not a drag-and-drop editor. Folder relationships survive native export. Index 0 remains frontmost; organize folders above their contiguous children. Up to 64 total layers are supported.

Folder parenting is **organizational**, not animated transform parenting. Animated nested symbols provide inherited transforms and local timelines; Studio cutout rigs use that hierarchy. Read RIGGING_API.md for rig creation, local poses, IK, camera composition and masks.

## Motion and truthful capability use

Keep body parts and effects reusable. Use the existing numeric easing and classic transform tween API. Run `node agent.js capabilities`, `node agent.js audit`, and inspect endpoint and in-between PNGs. Frame-by-frame rebuilding is not an appropriate default for a detailed character or painted background.

For animated graphic subtimelines, custom easing, vector masks, pressure-shaped outlines, hierarchical cutout rigs, two-bone IK poses, camera composition and depth projection, read [RIGGING_API.md](RIGGING_API.md). These are implemented with explicit limits. Native armatures, deforming skin meshes, dynamic reparenting, native cameras/3D, and textured paint tools remain unsupported. [AUTHORING_ROADMAP.md](AUTHORING_ROADMAP.md) records those boundaries. Run exported commands in Animate: `fl.studio.*` and `doc.addBitmap` are Studio source extensions compiled into standard native APIs.
