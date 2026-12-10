# Working with JSFL Studio in Antigravity

Follow AGENTS.md, AI_GUIDE.md and ADVANCED_API.md in this folder. The app has a local agent CLI and authenticated HTTP API; it does not bundle an AI model.

For animation, use reusable library symbols, independent layers and sparse classic tween spans. Do not redraw every object in every frame when a transform tween can describe the motion. Start by reading `node agent.js capabilities` and `node agent.js read`; inspect intermediate frames through the PNG API and preserve native tweens when exporting.
