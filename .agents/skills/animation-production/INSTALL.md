# Use this skill with another agent

This package contains instructions, examples and templates. It does not install a model or grant access to a running Studio. Keep its folder structure intact so relative links work.

## Shared entry point

Start with the Studio repository's `AGENTS.md`, then read `.agents/skills/animation-production/SKILL.md` and the references relevant to the task. These are ordinary Markdown files that any agent with file access can read. No specific model, vendor or agent application is required.

## Use with any agent

Give the agent this instruction from the Studio checkout:

> Read `AGENTS.md` and `.agents/skills/animation-production/SKILL.md`, then load the relevant linked references. Use them to plan, draw, animate and visually review this project. Preserve existing work, query the available tools, and identify what you actually inspected. Start with the current phase rather than rebuilding everything.

Verify the agent reports reading the files. Merely copying a folder does not prove that an agent loaded it. Automatic skill discovery and shorthand invocation depend on the host; neither is required to use these instructions.

For another project, copy the complete `animation-production` folder to a location its agent can read, then explicitly supply that folder's `SKILL.md` path. If the host has a skills directory, use its documented convention and keep the package intact. No global files or vendor-specific instruction files are required.

## Example tasks

> Read the animation-production skill and develop a 45-second original short. Start with story beats, shot layouts and a moving animatic. Keep editable vector characters, use images selectively for environments, and revise visible problems before polishing.

> Read the animation-production skill and fix the weight of this jump. Inspect the current playback, preserve the previous version, study contact and apex frames, then compare the corrected motion. Keep unrelated artwork intact.

> Use the skill to design this character from the supplied reference. Build and inspect one still plus the required angle drawings before rigging. Record reference evidence and any remaining likeness problems.

## Connect to JSFL Studio separately

Run Studio locally for desktop agents. Read the app's `AGENT_TOOLS.md` for tool-by-tool steps and examples, then `AI_GUIDE.md` for exact connection contracts. The skill's Studio adapter explains revision-checked editing and frame review. A hosted Cloud preview link alone does not grant another desktop agent API access. Use the intended local instance and protect its application token.

## Boundaries

Learning links are references, not bundled videos/books. Actual source material and production previews still need to be inspected. This skill cannot guarantee good art, automatically score animation, or supply missing tool capabilities. No installation step changes permissions, sends messages or publishes artwork.
