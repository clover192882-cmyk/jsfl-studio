# JSFL Studio agent workflow

Read AI_GUIDE.md and ADVANCED_API.md before authoring artwork. Query `node agent.js capabilities` and `node agent.js read` against the running instance.

Prefer native Animate structures for animation: draw reusable assets once, convert them to named symbols, place one animated instance per layer, and use sparse endpoint keys with classic motion tweens. Avoid generating a full drawing on every frame for translation, scale, rotation or opacity. Use frame-by-frame drawing only for deformations that the supported tween API cannot represent.

Keep the user's original script or reconcile changes if a revision conflict occurs. Publish via `node agent.js write file.jsfl --revision N`. Inspect render feedback and both endpoint and in-between PNGs. Run `node agent.js audit` before finishing: address dense-layer recommendations when the motion can use instances. Adding tweens to only one prop while redrawing a main character on every frame does not satisfy the optimization goal. Use held symbol changes for eye blinks and mouth expressions; tween body transforms and particle lifetimes. Then export native JSFL. Do not claim unsupported Animate APIs or native Animate execution were tested.

For code changes run `npm test`; run `npm run test:live` for UI/API changes when Playwright and Chromium are available. Exclude `.data`, credentials and generated preview images from commits.

For character/environment art, read ART_WORKFLOW.md. Use real references and image-generation tools when available; upload PNG assets rather than silently substituting generic geometry for a named character. Use cubic paths for detailed vector silhouettes and real layer folders for organization. Inspect the likeness visually. Read RIGGING_API.md for implemented graphic subtimelines, masks, custom easing, pressure outlines, cutout rigs/IK and 2D camera/depth helpers. Distinguish these from native armatures, skin deformation, dynamic reparenting and true native camera/3D, which remain unsupported; see AUTHORING_ROADMAP.md. Run the exported command in Animate, not original Studio-extension source.
