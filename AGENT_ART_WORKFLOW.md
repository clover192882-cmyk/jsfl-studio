# Character art workflow

Build and inspect the character design before spending time animating it. Use references, reusable vector components and evidence from actual previews. For a film, establish story beats, shot layouts and a moving animatic before polishing shots.

## Animation production skill

A portable production skill covering story, reference study, character and environment design, the 12 animation principles, cinematography, worked timing examples and visual iteration.

Establish intention and references; cut rough boards into an animatic; inspect designs and layouts; block strong poses and contacts; refine spacing, arcs and overlap; finish and compare actual playback. Diagnose visible problems before changing code.

Read `.agents/skills/animation-production/SKILL.md` in the checkout, or install the complete portable skill folder in your agent's supported skills directory.

## 1. Study the reference and shot

Establish the intended character, form, outfit, style and movement.

- Read the current project and capabilities. Preserve the existing source before replacing it, and use its revision for writes.
- Inspect the supplied reference or an existing design sheet. Record its source and the identifying silhouette, hair, eyes, costume, palette and proportions. State when no usable reference was inspected.
- List the angles, expressions and poses the shot needs. Default to editable vectors for characters; use images for references, backgrounds, textures or intentional cutouts.

Continue when: The design brief identifies the requested form and outfit, useful reference material, essential features and required views. Resolve any critical ambiguity without inventing a reference.

Record: A short design brief and reference filenames/links, including any limitations.

## 2. Construct one convincing view

Make the silhouette and facial construction work in a still drawing.

- Choose a baseline, head height, eye line, shoulder line, body proportions and joint positions from the reference. Keep these as explicit source parameters or draw temporary guide layers.
- Draw the silhouette and large costume masses, then refine the face, eyes, hair and folds using designed cubic/quadratic contours and pressure-shaped brush strokes.
- Render and inspect the full-resolution PNG. Zoom into the face and hands in an image viewer; also inspect the whole silhouette. Correct blank expressions, displaced features, awkward neck/scarf overlap and proportion errors before adding more detail.

Continue when: The still view reads as the intended character and style. Its proportions, expression and silhouette are deliberate; matching colors or a successful render alone is insufficient.

Record: A still-design source file and inspected full-body/face preview, with specific corrections recorded.

## 3. Compare the model sheet

Keep the design consistent as the view changes.

- Draw only the views needed by the shot: front, three-quarter, profile and back as appropriate. Reuse the same scale and landmarks; arrange the drawings together in a temporary model-sheet script for comparison.
- Check head volume, eye line, shoulder width, limb lengths, costume seams and foot contact across views. Change silhouettes and front/back overlap where the angle requires it.
- Do not treat 2D rotation, horizontal compression or mirroring of a front drawing as a newly designed side/back. Mirroring an authored side view may suit a symmetric design, but asymmetric features need separate treatment.
- Refine the drawings before animation if the sheet looks inconsistent or uncanny. Describe held-view turns as stepped; add authored breakdowns when a smoother turn is required.

Continue when: Every required view is visually checked against the reference and adjacent views. Remaining simplifications are explicit. A design checkpoint is a visual review, not an automatic quality score or a mandatory permission prompt.

Record: An inspected model-sheet PNG/source and a concise list of fixes or remaining design limitations.

## 4. Organize reusable components

Make targeted corrections and animation possible without rebuilding the character.

- Name graphic symbols and source functions for face, expressions, front/back hair, clothing, hands and accessories. Preserve identifying details instead of burying them in anonymous shapes.
- Use folders with contiguous children to organize each character/effect group. Use nested symbols for inherited transforms and view-specific overlap; folders do not provide transform parenting.
- Separate eye/mouth states for held expression swaps. Use cutout rigs where joint rotation fits the motion, and new drawings where anatomy or the silhouette changes.
- Correct a specific named component in the JSFL source and rerender. Keep revision protection and preserve unrelated user edits.

Continue when: Components have useful names, sensible pivots and clear overlap. The character still looks correct after organization, with expressions and silhouette preserved.

Record: Named source/library components and an inspected assembled-character preview.

## 5. Animate and inspect the performance

Move a reviewed design while preserving its structure and identity.

- Use sparse classic tween endpoints for position, scale, rotation and opacity. Use held angle/expression symbols and selected breakdown drawings when transforms cannot describe the change.
- Keep graphic subtimelines synchronized with firstFrame at outer pose keys. Inspect endpoints AND in-between frames through the PNG API, including each angle change and blink.
- Check eye visibility, face/neck overlap, pose continuity, attached joints, foot contact, clipping, shape distortion and whether the action reads at playback speed.
- Fix underlying drawing errors in the design components. Additional effects, tweens or detail do not repair an incorrect face or inconsistent anatomy.

Continue when: Representative stills and playback have been reviewed; the motion preserves the intended design. Report stepped turns or other visible limitations accurately.

Record: Frame numbers and inspected PNGs for key poses, transitions and expressions, plus a short motion-review note.

## 6. Audit and verify the export

Deliver editable artwork and animation with clear validation limits.

- Run node agent.js audit and resolve dense redraw layers where symbols/tweens can represent the motion. Detailed vector definitions can cost more native drawing calls than one bitmap; author each definition once.
- Export the current successful revision. Use an Animate ZIP when PNG assets are referenced; extract the entire bundle with its assets folder before running the native command.
- Read back the exported files and state what was checked. Browser/replay tests do not establish native Adobe Animate appearance or import timing.
- Deliver the source, relevant previews and export, identifying any remaining design or compatibility limitations. Never claim likeness, smoothness or native execution was verified without evidence.

Continue when: The export matches the reviewed revision, includes its assets and has been inspected. Claims distinguish browser results from actual native Animate testing.

Record: Export/audit results and artifact paths, with explicit native-testing status.

## Agent commands

```sh
node agent.js capabilities
node agent.js workflow
node agent.js read
node agent.js write design.jsfl --revision N
node agent.js status
node agent.js png design-review.png --frame 0
node agent.js png transition-review.png --frame N
node agent.js audit
node agent.js export artwork-animate.jsfl
```

For artwork with images, export to a .zip filename.

## Review record

- Phase and project revision
- Reference actually inspected
- Source/PNG paths and frame numbers actually reviewed
- Observed design or motion problems
- Specific corrections and next checkpoint
- Remaining limitations and native Animate testing status

## Tools and boundaries

Use the JSFL editor, named graphic symbols/folders, pen paths, procedural brush outlines, masks, nested timelines, the zoom controls, and full-resolution frame PNGs. Model sheets and construction guides can be authored as ordinary JSFL artwork. Edit named components through source and revision-checked writes.

This guide is advisory; it does not automatically grade likeness or track approval. Pinned reference overlays, interactive curve handles, stable per-path patch APIs and automated anatomy/reference scoring are not implemented. Inspect PNG details with a viewer or author a separate inspection layout. No new crop endpoint, automatic back-view generation, path morphing or native 3D turn is implied.

Read: AGENT_TOOLS.md, CHARACTER_DRAWING.md, ART_WORKFLOW.md, ADVANCED_API.md, RIGGING_API.md, .agents/skills/animation-production/SKILL.md.
