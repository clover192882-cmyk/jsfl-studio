# Character and environment authoring

The renderer is not an art-generation model. Better APIs allow detailed work; they do not guarantee character likeness. Do not silently substitute an unrelated blob or generic face for a named character.

## Reference and image workflow

1. Read the user's requested character, form, outfit, setting, mood and action. For a recognizable character such as Rimuru Tempest, obtain a usable reference or use a reference the user supplies. Identify silhouette, hair, eye color, clothing and proportions before animating. Do not claim a reference was inspected if it was not.
2. If the agent has an image-generation tool, use it for a design sheet, background, texture, or transparent character parts when appropriate. Keep the requested identity consistent. If no such tool is available, say so and request an image/reference instead of pretending that the renderer generates images.
3. Inspect the design visually before spending time animating it. Compare the result against the reference, including silhouette and identifying details. Keep reference-only layers distinct from final artwork. Do not use a reference image merely as decoration while claiming the character design matches it.
4. Upload PNG files via **Image assets**, or with `node agent.js asset rimuru_head /path/to/head.png`. List registered assets with `node agent.js assets`.
5. Use the image as a scene asset. This supports backgrounds, detailed painted characters, textures already composited into parts, and reusable cutout pieces. The renderer does not automatically segment a flat image into a rig or turn it into editable vector artwork.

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
