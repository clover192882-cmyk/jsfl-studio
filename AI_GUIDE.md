Start with [AGENT_TOOLS.md](AGENT_TOOLS.md) for the complete tool walkthrough: connect, choose tools, author, inspect and export, with standalone examples and browser-control behavior. This file provides the detailed connection and API contracts.

For story, character, environment and animation work, load the portable [animation-production skill](.agents/skills/animation-production/SKILL.md). It teaches the 12 principles, reference study, story/shot planning, design, pose/contact timing and visual iteration, with worked examples and templates. See its [installation guide](.agents/skills/animation-production/INSTALL.md) for other agents.

For character tasks, follow [AGENT_ART_WORKFLOW.md](AGENT_ART_WORKFLOW.md) and run `node agent.js workflow`. Inspect the still design and model sheet before long animation; record actual reference/PNG evidence and corrections. The in-app **Art workflow** button offers the same guide and a copyable agent brief.

Read [CHARACTER_DRAWING.md](CHARACTER_DRAWING.md): characters default to reusable vector art and authored angle views, with optional images for references, textures, backgrounds or chosen cutouts. Do not use image generation for every pose/frame. A 2D rotation is not a turnaround.

Read [RIGGING_API.md](RIGGING_API.md) for animated symbol timelines, custom easing, masks, brush outlines, cutout rigs, two-bone IK, camera composition and depth projection. Studio helpers compile to standard native APIs; original extension source is not a native Animate command.

Read [ART_WORKFLOW.md](ART_WORKFLOW.md) for detailed vector/image authoring and folders. Query the current capabilities; the runtime capability manifest is the source of truth for supported methods.

# AI agent connection

For efficient animation, read [ADVANCED_API.md](ADVANCED_API.md) first and run `node agent.js capabilities`. Prefer symbols, separate layers, and sparse classic tweens; frame-by-frame rebuilding is unnecessary for transform motion. See `artwork/tweened-elephant.jsfl`.


JSFL Studio provides one shared project per running server. An agent can read and replace the script; connected browsers show the new code and render it automatically. No AI model or model API key is bundled. Use an agent that can run local commands or make HTTP requests.

## Recommended workflow

1. Read `ADVANCED_API.md` and query `node agent.js capabilities`. Run `npm start` in this folder and keep http://localhost:3000 open.
2. Run `node agent.js read`. The result contains `code`, `filename`, and `revision`.
3. Edit a `.jsfl` file using that source. Use only the supported API below.
4. Run `node agent.js write artwork.jsfl --revision N`, replacing N with the revision you read. A conflict requires reading again and reconciling the changes; do not blindly retry with a newer revision.
5. Run `node agent.js status`. Wait until its revision matches the write response and status is `rendered` or `error`. With no browser open, the status stays `pending`.
6. Run `node agent.js audit` after rendering. Address dense-layer advice rather than adding tweens only to one prop. Inspect `error` and `logs` to fix code, or `shapes`, `document`, and `timeline` to inspect the result. `node agent.js status --frame 12` inspects the shapes at zero-based frame 12. `node agent.js png preview.png --frame 12` saves the browser-rendered image for visual inspection.
7. Run `node agent.js export artwork-animate.jsfl` (or `.zip` for PNG assets) to export the current successful result, including all animation keyframes, as native Animate drawing commands.

Manual browser edits are saved after a short pause. Auto render can be disabled; this still saves the code. A browser with an uncommitted local edit shows a conflict instead of accepting an incoming change. The user can choose **Use latest** or **Keep my edit**. Another browser can also render a shared revision.

The CLI reads the local token from `.data/api-token`. For an instance on another reachable machine, supply `JSFL_URL` and `JSFL_API_TOKEN`, or pass `--url`. Protect this token like other local application credentials. Browser **AI API ready** opens connection details and a button to copy API configuration.

The hosted Cloud preview URL is protected by the ChatGPT preview gateway. Its application bearer token does not bypass that gateway. Agents in this Cloud workspace should use `http://127.0.0.1:3000`. For an AI running on your desktop, run a downloaded copy of the app locally and connect there. An arbitrary external chatbot cannot connect just from the hosted link.

## HTTP API

Send `Authorization: Bearer <token>` with every request below. There is no cross-origin browser API access. The local browser obtains a session via `/api/session`; `.data` files are not served as static files.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/workflow` | Structured art phases, visual checkpoints, evidence requirements, tool boundaries, Markdown guide and copyable agent brief |
| GET | `/api/capabilities` | Supported methods, native export features, preferred animation strategy, and limits |
| GET | `/api/assets` | Registered PNG IDs, dimensions, byte sizes and versions |
| PUT | `/api/assets/ID` | Upload or replace PNG bytes under an explicit ID; invalidates preview feedback and requests a browser rerender |
| GET | `/api/assets/ID` | Retrieve the registered PNG bytes |
| GET | `/api/project` | `{revision, filename, code, source, updatedAt}` |
| PUT | `/api/project` | Replace the code with JSON `{revision, filename, code, source:"agent"}`; returns the new project |
| GET | `/api/events` | Server-sent `project` events, including the current project on connection |
| GET | `/api/preview` | Includes `exportProfile` (drawing calls, placements, copied keys, dense layers, recommendations); current revision, status (`pending`, `rendered`, or `error`), viewer count, document, first-frame shapes, complete timeline keyframes, logs, errors, and render time |
| GET | `/api/preview?frame=N` | Resolve shapes at zero-based frame N, including held exposures; timeline metadata is summarized |
| GET | `/api/preview.png?frame=N` | PNG at zero-based frame N (default 0); response headers `X-Project-Revision` and `X-Frame-Index` identify it |

The browser reports feedback to `POST /api/preview` and uploads PNGs to `PUT /api/preview.png` with `X-Project-Revision` and `X-Frame-Index`. An uncached frame image request sends a `frame` SSE event to the browser, which renders it off-screen without interrupting playback. Up to 16 images / 64 MB are cached. With no browser available, an uncached image returns 503; a browser response timeout returns 504 after eight seconds. These are renderer endpoints, not a server-side script execution service. An old revision report returns 409. The server never executes submitted JSFL.

Updates must include the exact current revision. Concurrent writes are serialized and conflicting updates receive HTTP 409. Invalid JSON or fields receive 400, missing authentication 401, rejected origins 403, and oversized bodies 413. The project filename must end in `.jsfl` without path separators. Scripts are limited to 1 MB. Feedback is limited to 16 MB and PNGs to 24 MB; a very large preview may render locally but fail to upload its feedback or image, which is reported in the console.

Project source persists in `.data/project.json` across server restarts. Preview feedback and PNGs are in memory and are regenerated when a browser opens. One server equals one shared workspace; create separate server instances/data directories for separate projects. `PORT`, `HOST`, and `JSFL_DATA_DIR` configure the server. The CLI uses `JSFL_DATA_DIR` to locate its local token.

## Drawing API

Use ES3-compatible JavaScript if you also intend to run original source in Animate. The browser also accepts newer JavaScript, but native JSFL engines may not.

```js
var doc = fl.getDocumentDOM();
doc.width = 960;
doc.height = 640;
doc.backgroundColor = '#F3EEDF';
doc.setCustomFill({style:'solid', color:'#52775E'});
doc.setCustomStroke({style:'noStroke'});
doc.addNewOval({left:100, top:100, right:300, bottom:300});
fl.trace('Drew one oval');
```

Supported:

- `fl.getDocumentDOM()`, `fl.createDocument()`, and `flash` alias
- Document `width`, `height`, `backgroundColor`, and `frameRate`
- `getCustomFill()` / `setCustomFill({style:'solid'|'noFill', color:'#RRGGBB'})`
- `getCustomStroke()` / `setCustomStroke({style:'solid'|'noStroke', color:'#RRGGBB', thickness:1})`
- `addNewRectangle({left,top,right,bottom}, cornerRadius)`
- `addNewOval({left,top,right,bottom})`
- `addNewLine({x,y}, {x,y})`
- `addNewText({left,top,right,bottom})`, `setTextString(text)`
- `setElementTextAttr('size'|'face'|'fillColor', value)`
- `selectAll()`, `selectNone()`, `deleteSelection()`, `moveSelectionBy({x,y})`
- `fl.trace(message)`, `fl.outputPanel.clear()`, and `alert(message)` as console output

`style:'none'` is accepted as a legacy preview alias, but use canonical `noFill` and `noStroke` names in new code. `getTimeline()` supports multiple normal/folder/mask layers, sparse keyframes and classic motion tweens. See `ADVANCED_API.md` for the current authoring API. For reliable results use finite coordinates, positive shape sizes, solid hex colors, and installed fonts.

A fresh worker runs each preview with a three-second timeout. Stage sizes are 1–8192 pixels in each dimension and there can be at most 50,000 shapes per frame / 100,000 shapes across all keyframes. Animations support up to 3600 frames and 1–120 FPS. Only run trusted scripts: the worker prevents UI blocking but is not a security sandbox for hostile code. There is no support for full Animate DOM operations, independent movie-clip clocks, shape tweens, modern motion-object XML, ActionScript, gradients, non-PNG image imports, filesystem calls, or loading FLA files.

## Animate export

**Animate JSFL** exports the current successfully rendered scene, not arbitrary unexecuted source. It creates a new document, sets stage properties, and recreates the supported shapes, text, and every animation keyframe using native JSFL calls. Frame exposures and FPS are preserved. This also captures the result of loops and calculations as concrete drawing commands. Original source remains available through `GET /api/project`.

In Adobe Animate:

1. Choose **Commands → Run Command…**.
2. Select the downloaded `*-animate.jsfl` file.
3. Inspect the new document, then save it as an `.fla`.

PNG export is a flattened raster alternative for one selected frame; it is not an animated PNG or GIF. Native JSFL output retains editable vector geometry and text for every supported animation keyframe. No binary FLA file is generated by this browser app. Font metrics and native shape merging may differ from Canvas. The export has been replay-tested against the preview engine; execution in Adobe Animate has not been verified in this environment.

## Legacy frame-by-frame animation

Frame indices in scripts and the AI API start at 0. The browser displays 1-based frame numbers. A scene report includes:

```json
{"timeline":{"frameCount":48,"keyframes":[{"index":0,"duration":1,"shapes":[]}]}}
```

The example above abbreviates the keyframe list. Each keyframe's `duration` runs to the next keyframe or the end of the timeline. `shapes` at the root always describes frame 0. Browser playback runs locally and does not upload every display frame; use `--frame N` to request the exact result you want.

```js
var doc = fl.getDocumentDOM();
doc.frameRate = 24;
var timeline = doc.getTimeline();
for (var frame = 0; frame < 48; frame++) {
  if (frame > 0) timeline.insertBlankKeyframe(frame);
  timeline.currentFrame = frame;
  doc.setCustomFill({style:'solid', color:'#CA7655'});
  doc.setCustomStroke({style:'noStroke'});
  var x = 100 + frame * 8;
  doc.addNewOval({left:x, top:200, right:x+80, bottom:280});
}
timeline.currentFrame = 0;
```

- `timeline.insertBlankKeyframe(frame)` creates an empty keyframe, extending the timeline as needed. Explicitly set `currentFrame` before drawing there.
- `timeline.insertKeyframe(frame)` copies the drawing exposed at that frame into an independent keyframe. It extends the timeline if needed. An existing keyframe is preserved.
- `timeline.insertFrames(count, true, afterFrame)` adds held frames after an existing frame, shifting later keys. `afterFrame` defaults to the current frame. The allLayers flag determines whether to extend every layer or only the active layer.
- `timeline.currentFrame` selects an existing frame for edits. Editing a held frame edits the drawing at its starting keyframe.
- `timeline.frameCount` is read-only. `timeline.currentLayer` selects any existing layer.
- `timeline.layers[0].frames` exposes `startFrame`, `duration`, and `elements` for each frame. Normal layers and classic motion tweens are supported as documented in `ADVANCED_API.md`; animated vector masks are supported; guide layers and other tween types remain unsupported. Read RIGGING_API.md for exact limits.

The preview automatically plays a successfully rendered animation. Pause, scrub, step, or disable Loop to inspect it. The FPS input persists a final `fl.getDocumentDOM().frameRate = N` assignment in the script, so AI feedback and Animate export use the same speed. Updating the script stops old playback and compiles a new scene; edits do not export stale frames.


## Export audit and native import feedback

`node agent.js audit` reports the current revision's estimated native drawing calls, instance placements, copied instance keys, and layers that still rebuild raw artwork on most frames. The browser console prints the same advice. This is structural cost information, not a prediction of Adobe import seconds. Resolve dense main-character layers even if a prop already has a few tweens. Build reusable body, eyes, mouths, arms, and effects; switch facial symbols on held expression keys and use transform tweens for motion.

Continuing single-instance layers export copied keyframes and only changed transforms. Expressions that change symbol identity remain explicit swaps. Solid strokes set their own `stroke.shapeFill` so a prior no-fill toolbar state cannot silently hide closed eyes or smiles. The native command prints its elapsed construction time to Animate's Output panel. No undocumented redraw-suppression setting is used; some Properties panel updates may still be visible while Animate authors the document.
