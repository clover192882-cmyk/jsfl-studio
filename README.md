# JSFL Studio

A browser workspace for previewing the drawing, symbol, layer and classic tween subset of Adobe Animate JSFL, with live AI agent editing and editable Animate JSFL export.

## Run on your desktop

Install Node.js 20.11 or later, extract this folder, then run:

```sh
npm start
```

Open http://localhost:3000 and keep the browser open. No build step or runtime dependencies are required. Paste or import a script; it saves and renders automatically after a short pause. **Run script** or **Ctrl/Cmd + Enter** renders immediately. Samples, zoom controls, console feedback, and an API reference are included. Choose **Tweened elephant** for native classic tweens with reusable symbols. Choose **Bounce** for a frame-by-frame animation, or import `artwork/jumping-elephant.jsfl` for the jumping-elephant example. Use Play/Pause, the timeline slider, frame stepping, and Loop to inspect it. The FPS control updates `frameRate` in your script, keeping playback and export in sync.

The project is stored in `.data/project.json`. Browser edits and AI edits share the same document. Revision conflicts are shown instead of silently overwriting unsaved browser changes. Export requires a successful render of the current script.

## Connect an AI

An AI agent with terminal access on the same computer can run:

```sh
node agent.js capabilities
node agent.js read
node agent.js write artwork.jsfl --revision N
node agent.js status --frame 12
node agent.js audit
node agent.js png preview.png --frame 12
node agent.js export artwork-animate.jsfl
```

Replace N with the revision from `read`. Frame arguments are zero-based; omit `--frame` for complete scene metadata or the first PNG. An AI can inspect frame images without moving the browser playhead. Keep the browser open to render AI updates and return preview feedback. This is an agent API; an AI model is not bundled with the app. Click **AI API ready** in the header for connection details.

Start with [AGENT_TOOLS.md](AGENT_TOOLS.md) for step-by-step use of the CLI, browser controls, drawing, selection/library, timelines/easing, folders/masks, nested animation, rigs/IK, camera/depth, images, inspection and export. Read [ADVANCED_API.md](ADVANCED_API.md) for exact symbol/layer/tween contracts. Agents should draw assets once and use sparse keyframes rather than rebuilding each frame. Run `node agent.js audit` to catch dense layers before delivery; a few prop tweens do not optimize a frame-by-frame character. [AGENTS.md](AGENTS.md) is the shared entry point for any agent that can read project files and use the CLI or HTTP API. If your agent does not discover it automatically, explicitly ask it to read that file.

For creative production, use the portable [animation-production skill](.agents/skills/animation-production/SKILL.md). It covers story and cinematography, reference study, character/environment design, the 12 animation principles, visual review and focused iteration. Its [quality-assessment guide](.agents/skills/animation-production/references/quality-assessment.md) explains how to identify weak animation, inspect evidence, separate defects from style preferences, prioritize problems and verify corrections. Worked examples include bounce spacing, a weighted jump, an authored turn and a 45-second film plan, plus reusable production templates. [Installation and invocation](.agents/skills/animation-production/INSTALL.md) support repository discovery or explicit loading by other desktop agents. The existing **Art workflow** guide and copyable brief point agents to it. The skill adds guidance, not new renderer APIs, model access or automatic quality scoring.

See [AI_GUIDE.md](AI_GUIDE.md) for complete API documentation, supported drawing methods, authentication, and workflow instructions. The private Cloud preview gateway does not grant an external desktop agent access merely through an application token; run the app locally to connect your desktop AI.

## Use the result in Adobe Animate

1. Render your script successfully.
2. Click **Animate JSFL** to download drawing commands for the current scene.
3. In Animate, choose **Commands → Run Command…** and select that file.
4. The command creates a new document with editable shapes/text and animation keyframes. Save it as an FLA.

**Export PNG** downloads the selected frame at full stage resolution. **Animate JSFL** preserves library symbols, normal layers, sparse keyframes and classic motion tweens. The optimized elephant uses 2 symbols, 11 keys and 8 tween spans: 55 native drawing calls instead of 2,640. It supports 3600 frames, 1–120 FPS, 64 layers and 256 symbols. Existing frame-by-frame scripts still export their explicit drawings; they are not automatically optimized. Shape tweens, modern motion-object XML, independent movie-clip clocks, ActionScript and binary FLA generation remain unsupported. Exports use independent oval/rectangle primitives and explicit per-shape styling to preserve overlapping detail. Font metrics may differ. Adobe Animate execution has not been verified here.

## Checks

```sh
npm test
npm run test:live
```

Unit tests cover geometry, selection edits, state reset, invalid sizes, unsupported APIs, frame exposures, timeline limits, and exported animation replay. Live checks require Playwright and Chromium (available in the build environment) and launch an isolated server. They cover CLI/API edits, authentication, live updates, two browsers, conflicts, feedback, PNG/JSFL export, timeout recovery, persistence, per-frame AI queries, playback, scrubbing, looping, FPS edits, and mobile layout. Browser tests use `/usr/bin/chromium`.

Scripts execute in disposable Web Workers with a three-second timeout and drawing limits. Use trusted scripts; workers provide responsiveness, not a secure sandbox for hostile code.


Version 1.3 adds an export cost audit, stable copied symbol endpoints, and explicit solid stroke fills for line-based expressions. The native command reports construction time in Animate's Output panel. These changes reduce repeated object placement and selection updates; they do not promise to eliminate every Properties panel refresh. Actual Adobe performance and visual results require checking on the target machine.


Version 1.4 adds native Bézier paths, folder layers with a layer-tree viewer, and PNG assets (upload in the UI or with `node agent.js asset ID file.png`). PNG scenes export as an extracted JSFL + assets ZIP. Read [ART_WORKFLOW.md](ART_WORKFLOW.md) for reference-based character design, image use, pen paths, foldering and limitations. The app has no built-in image-generation model. Animated graphic subtimelines, custom cubic easing, vector masks, pressure-shaped outlines, hierarchical cutout rigs and two-bone IK poses are also supported. Camera and depth helpers compile to 2D composition. Read [RIGGING_API.md](RIGGING_API.md) for APIs and an executable rig example. Native armatures, skin deformation, dynamic reparenting and true native cameras/3D remain unsupported; [AUTHORING_ROADMAP.md](AUTHORING_ROADMAP.md) records the boundaries.

Version 1.4.1 documents a vector-first character workflow in [CHARACTER_DRAWING.md](CHARACTER_DRAWING.md), the in-app API reference and the agent capability manifest. Draw reusable detailed paths/brush outlines and view symbols for turns; use images where appropriate without generating every pose. Turnarounds require authored views/breakdowns or suitable rigging; flat-image rotation cannot reveal hidden surfaces.

Version 1.4.2 adds **Art workflow**, a dedicated in-app guide with six phases, visual checkpoints, review evidence and a copyable agent brief. The same guide is available through `node agent.js workflow`, authenticated `GET /api/workflow`, and [AGENT_ART_WORKFLOW.md](AGENT_ART_WORKFLOW.md). It directs agents to refine the still design/model sheet before long animation and clearly labels tools that are not implemented. This release adds guidance, not automatic art scoring, reference overlays or interactive curve handles.

Version 1.4.3 changes native symbol/bitmap reuse to name-based library placement, checks placement success and selection, and includes layer/frame/symbol context in native import failures. This targets an object-transfer compatibility path while investigating an Animate OLE embedding warning; native confirmation is still required.

Version 1.4.4 supports up to 3,600 frames per timeline so a 45-second, 24 FPS film fits without reducing its frame rate. Sparse timeline/export checks cover both 1,080 frames and the advertised maximum. Existing layer, symbol, object-budget and script-timeout limits still apply.
