# JSFL Studio agent workflow

Read AI_GUIDE.md and ADVANCED_API.md before authoring artwork. Query `node agent.js capabilities` and `node agent.js read` against the running instance.

Prefer native Animate structures for animation: draw reusable assets once, convert them to named symbols, place one animated instance per layer, and use sparse endpoint keys with classic motion tweens. Avoid generating a full drawing on every frame for translation, scale, rotation or opacity. Use frame-by-frame drawing only for deformations that the supported tween API cannot represent.

Keep the user's original script or reconcile changes if a revision conflict occurs. Publish via `node agent.js write file.jsfl --revision N`. Inspect render feedback and both endpoint and in-between PNGs. Run `node agent.js audit` before finishing: address dense-layer recommendations when the motion can use instances. Adding tweens to only one prop while redrawing a main character on every frame does not satisfy the optimization goal. Use held symbol changes for eye blinks and mouth expressions; tween body transforms and particle lifetimes. Then export native JSFL. Do not claim unsupported Animate APIs or native Animate execution were tested.

For code changes run `npm test`; run `npm run test:live` for UI/API changes when Playwright and Chromium are available. Exclude `.data`, credentials and generated preview images from commits.
