# JSFL Studio adapter

This adapter connects artistic decisions to existing Studio tools. It does not add drawing APIs or change their limits. In a Studio checkout, start with `AGENT_TOOLS.md` for the step-by-step CLI/browser and drawing/animation tool walkthrough. The repository root also contains `agent.js`, `AGENTS.md`, `AI_GUIDE.md`, `ADVANCED_API.md`, `RIGGING_API.md`, `CHARACTER_DRAWING.md` and `AGENT_ART_WORKFLOW.md`. Read those relative to the checkout root; a standalone skill installation may not include the app.

## Before authoring

1. Run `node agent.js capabilities`, `node agent.js workflow`, and `node agent.js read` from the app root against the intended running server. A connected browser renders the shared source. Do not mistake this for a server-side renderer or a bundled AI model.
2. Preserve the current code/revision. Reconcile concurrent edits rather than blindly replacing the latest version.
3. Check duration and resource limits from the current manifest. At the time this adapter was authored, Studio limits each timeline to 600 frames; a 45-second film at 24 fps needs 1,080. Resolve that constraint in the implementation or supported sequencing workflow before promising the whole film plays. Do not silently change FPS or stretch a short sample.
4. Inspect the existing design sheet and rendered still before producing long motion. Use the general skill's story/layout and motion-review steps; the existing six-phase character guide remains useful for construction.

## Map artistic choices to structures

| Decision | Existing Studio technique | Limit to remember |
| --- | --- | --- |
| Designed contours / clean silhouettes | `fl.drawingLayer.newPath`, cubic and quadratic curves, fills/strokes | No automatic likeness, anatomy or path morphing. |
| Tapered ink / accent marks | `fl.studio.brush` | Procedural vector outlines, not native textured painting. |
| Reusable head/body/view | Named graphic symbols and component layers | A new view still needs authored artwork. |
| Organization | Contiguous folder children, useful names, visibility | Folder parents do not inherit animated transforms. |
| Inherited movement | Nested symbols or `createRig`/`poseRig` cutout hierarchy | Rigid cutouts, not native bone armatures or deformable skin. |
| Reach / planted contact poses | `solveIK2`, explicit local transforms and contact keys | Solves authored poses; not a persistent constraint during every in-between. |
| Translation / scale / rotation / opacity | One animated symbol per layer, sparse classic tween endpoints | Interpolation needs breakdowns for paths/poses it cannot infer. |
| Facial acting | Held eye/mouth symbol changes and synchronized graphic clocks | Preserve `firstFrame` at outer keys so expressions do not restart. |
| Turnaround | Authored view symbols with selected breakdowns | Rotation/mirroring of one flat view cannot reveal hidden surfaces. |
| Image background or texture | Registered PNG assets and `doc.addBitmap` | Raster stays raster; image assets require a complete export ZIP. |
| Reveal | Animated vector masks and masked layers | Not bitmap-alpha masks. Check nested content and layer ordering. |
| Camera / depth | `camera2D`, `projectInstance`, `sortDepth` | Exported 2D transforms and projected placements, not native camera/true 3D. |

## Inspect and iterate

Publish through `node agent.js write shot.jsfl --revision N`. Wait for matching rendered revision via `status`; inspect errors first. Request endpoints **and** in-betweens with `node agent.js png review.png --frame N`. Match feedback/PNG revision to the source being reviewed. Watch actual browser playback or a captured video before claiming motion quality.

Use short shot symbols and explicit local clocks for multi-shot work. Keep camera-controlled world content distinct from fixed overlays. At pickup/release, compare the prop's world transform on both sides of the ownership switch; use explicit visibility swaps if dynamic reparenting is unsupported. Check eye fill/stroke and overlap during deformation and angle changes.

Run `node agent.js audit` before delivery. Replace avoidable dense redraw layers with reusable symbols and sparse keys; retain selective replacement drawings when the art requires them. Tween count is a structural measurement, not an artistic quality score.

## Export and validation scope

Export the current rendered revision with `node agent.js export film-animate.jsfl`, or a `.zip` when PNGs are used. The exported command translates Studio helpers into supported native calls. Run that command in Adobe Animate, not original extension source. Extract image bundles completely, preserving `assets/`.

Keep artistic review, export replay and actual Adobe execution separate in the delivery note. The user's current priority may defer detailed native testing; preserve source/assets and state that limit rather than interrupting creative iteration unnecessarily. A locally correct preview and emulator replay do not prove native appearance or import speed.
