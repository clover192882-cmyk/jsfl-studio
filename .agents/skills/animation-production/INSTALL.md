# Use this skill with another agent

This package contains instructions, examples and templates. It does not install a model or grant access to a running Studio. Keep its folder structure intact so relative links work.

## Codex or agents that discover `.agents/skills`

The Studio repository includes it at `.agents/skills/animation-production/SKILL.md`. In a project using that discovery convention, invoke `$animation-production`, or explicitly ask the agent to read that file. Verify the agent reports loading it; merely copying a folder does not prove every host discovers it.

For another project, copy the entire `animation-production` directory into that project's `.agents/skills/` directory. Follow the agent's own documentation for user-wide installation if desired; no global files are changed by this repository.

## Antigravity and other desktop agents

For hosts that use the `.agent/skills` project convention, copy the entire folder to `.agent/skills/animation-production/`. This repository's `GEMINI.md` also points to the canonical `.agents` copy. Skill discovery and invocation vary by host/version, so use this explicit fallback when needed:

> Read `.agent/skills/animation-production/SKILL.md` and the relevant linked references. Use it to plan, draw, animate and visually review this project. Preserve existing work, query the available tools, and identify what you actually inspected. Start with the current phase rather than rebuilding everything.

Substitute `.agents/skills/animation-production/SKILL.md` when using the repository's original path. A host without automatic discovery can still read the same Markdown files directly.

## Example tasks

> Use `$animation-production` to develop a 45-second original short. Start with story beats, shot layouts and a moving animatic. Keep editable vector characters, use images selectively for environments, and revise visible problems before polishing.

> Read the animation-production skill and fix the weight of this jump. Inspect the current playback, preserve the previous version, study contact and apex frames, then compare the corrected motion. Keep unrelated artwork intact.

> Use the skill to design this character from the supplied reference. Build and inspect one still plus the required angle drawings before rigging. Record reference evidence and any remaining likeness problems.

## Connect to JSFL Studio separately

Run Studio locally for desktop agents and read the app's `AI_GUIDE.md`. The skill's Studio adapter explains revision-checked editing and frame review. A hosted Cloud preview link alone does not grant another desktop agent API access. Use the intended local instance and protect its application token.

## Boundaries

Learning links are references, not bundled videos/books. Actual source material and production previews still need to be inspected. This skill cannot guarantee good art, automatically score animation, or supply missing tool capabilities. No installation step changes permissions, sends messages or publishes artwork.
