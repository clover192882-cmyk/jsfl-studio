# Working with JSFL Studio in Antigravity

Follow AGENTS.md, AI_GUIDE.md and ADVANCED_API.md in this folder. The app has a local agent CLI and authenticated HTTP API; it does not bundle an AI model.

For animation, use reusable library symbols, independent layers and sparse classic tween spans. Do not redraw every object in every frame when a transform tween can describe the motion. Start by reading `node agent.js capabilities` and `node agent.js read`; inspect intermediate frames through the PNG API and preserve native tweens when exporting.

After rendering, run `node agent.js audit` and fix dense-layer advice before delivery. Inspect closed-eye and other stroked expressions as well as the initial pose. A few prop tweens do not make a frame-by-frame main character efficient.

For character/environment art, read ART_WORKFLOW.md. Use real references and image-generation tools when available; upload PNG assets rather than silently substituting generic geometry for a named character. Use cubic paths for detailed vector silhouettes and real layer folders for organization. Inspect the likeness visually. Read RIGGING_API.md for implemented graphic subtimelines, masks, custom easing, pressure outlines, cutout rigs/IK and 2D camera/depth helpers. Distinguish these from native armatures, skin deformation, dynamic reparenting and true native camera/3D, which remain unsupported; see AUTHORING_ROADMAP.md. Run the exported command in Animate, not original Studio-extension source.
