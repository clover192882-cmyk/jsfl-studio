// One guide supplies the UI, agent endpoint, CLI and checked-in Markdown.
export const artWorkflow = {
  version: 2,
  title: 'Character art workflow',
  purpose: 'Build and inspect the character design before spending time animating it. Use references, reusable vector components and evidence from actual previews. For a film, establish story beats, shot layouts and a moving animatic before polishing shots.',
  productionSkill: {
    name: 'animation-production',
    entrypoint: '.agents/skills/animation-production/SKILL.md',
    summary: 'A portable production skill covering story, reference study, character and environment design, the 12 animation principles, cinematography, worked timing examples and visual iteration.',
    workflow: 'Establish intention and references; cut rough boards into an animatic; inspect designs and layouts; block strong poses and contacts; refine spacing, arcs and overlap; finish and compare actual playback. Diagnose visible problems before changing code.'
  },
  phases: [
    {
      id: 'reference', title: 'Study the reference and shot',
      goal: 'Establish the intended character, form, outfit, style and movement.',
      actions: [
        'Read the current project and capabilities. Preserve the existing source before replacing it, and use its revision for writes.',
        'Inspect the supplied reference or an existing design sheet. Record its source and the identifying silhouette, hair, eyes, costume, palette and proportions. State when no usable reference was inspected.',
        'List the angles, expressions and poses the shot needs. Default to editable vectors for characters; use images for references, backgrounds, textures or intentional cutouts.'
      ],
      checkpoint: 'The design brief identifies the requested form and outfit, useful reference material, essential features and required views. Resolve any critical ambiguity without inventing a reference.',
      evidence: 'A short design brief and reference filenames/links, including any limitations.'
    },
    {
      id: 'construction', title: 'Construct one convincing view',
      goal: 'Make the silhouette and facial construction work in a still drawing.',
      actions: [
        'Choose a baseline, head height, eye line, shoulder line, body proportions and joint positions from the reference. Keep these as explicit source parameters or draw temporary guide layers.',
        'Draw the silhouette and large costume masses, then refine the face, eyes, hair and folds using designed cubic/quadratic contours and pressure-shaped brush strokes.',
        'Render and inspect the full-resolution PNG. Zoom into the face and hands in an image viewer; also inspect the whole silhouette. Correct blank expressions, displaced features, awkward neck/scarf overlap and proportion errors before adding more detail.'
      ],
      checkpoint: 'The still view reads as the intended character and style. Its proportions, expression and silhouette are deliberate; matching colors or a successful render alone is insufficient.',
      evidence: 'A still-design source file and inspected full-body/face preview, with specific corrections recorded.'
    },
    {
      id: 'model-sheet', title: 'Compare the model sheet',
      goal: 'Keep the design consistent as the view changes.',
      actions: [
        'Draw only the views needed by the shot: front, three-quarter, profile and back as appropriate. Reuse the same scale and landmarks; arrange the drawings together in a temporary model-sheet script for comparison.',
        'Check head volume, eye line, shoulder width, limb lengths, costume seams and foot contact across views. Change silhouettes and front/back overlap where the angle requires it.',
        'Do not treat 2D rotation, horizontal compression or mirroring of a front drawing as a newly designed side/back. Mirroring an authored side view may suit a symmetric design, but asymmetric features need separate treatment.',
        'Refine the drawings before animation if the sheet looks inconsistent or uncanny. Describe held-view turns as stepped; add authored breakdowns when a smoother turn is required.'
      ],
      checkpoint: 'Every required view is visually checked against the reference and adjacent views. Remaining simplifications are explicit. A design checkpoint is a visual review, not an automatic quality score or a mandatory permission prompt.',
      evidence: 'An inspected model-sheet PNG/source and a concise list of fixes or remaining design limitations.'
    },
    {
      id: 'components', title: 'Organize reusable components',
      goal: 'Make targeted corrections and animation possible without rebuilding the character.',
      actions: [
        'Name graphic symbols and source functions for face, expressions, front/back hair, clothing, hands and accessories. Preserve identifying details instead of burying them in anonymous shapes.',
        'Use folders with contiguous children to organize each character/effect group. Use nested symbols for inherited transforms and view-specific overlap; folders do not provide transform parenting.',
        'Separate eye/mouth states for held expression swaps. Use cutout rigs where joint rotation fits the motion, and new drawings where anatomy or the silhouette changes.',
        'Correct a specific named component in the JSFL source and rerender. Keep revision protection and preserve unrelated user edits.'
      ],
      checkpoint: 'Components have useful names, sensible pivots and clear overlap. The character still looks correct after organization, with expressions and silhouette preserved.',
      evidence: 'Named source/library components and an inspected assembled-character preview.'
    },
    {
      id: 'animation', title: 'Animate and inspect the performance',
      goal: 'Move a reviewed design while preserving its structure and identity.',
      actions: [
        'Use sparse classic tween endpoints for position, scale, rotation and opacity. Use held angle/expression symbols and selected breakdown drawings when transforms cannot describe the change.',
        'Keep graphic subtimelines synchronized with firstFrame at outer pose keys. Inspect endpoints AND in-between frames through the PNG API, including each angle change and blink.',
        'Check eye visibility, face/neck overlap, pose continuity, attached joints, foot contact, clipping, shape distortion and whether the action reads at playback speed.',
        'Fix underlying drawing errors in the design components. Additional effects, tweens or detail do not repair an incorrect face or inconsistent anatomy.'
      ],
      checkpoint: 'Representative stills and playback have been reviewed; the motion preserves the intended design. Report stepped turns or other visible limitations accurately.',
      evidence: 'Frame numbers and inspected PNGs for key poses, transitions and expressions, plus a short motion-review note.'
    },
    {
      id: 'export', title: 'Audit and verify the export',
      goal: 'Deliver editable artwork and animation with clear validation limits.',
      actions: [
        'Run node agent.js audit and resolve dense redraw layers where symbols/tweens can represent the motion. Detailed vector definitions can cost more native drawing calls than one bitmap; author each definition once.',
        'Export the current successful revision. Use an Animate ZIP when PNG assets are referenced; extract the entire bundle with its assets folder before running the native command.',
        'Read back the exported files and state what was checked. Browser/replay tests do not establish native Adobe Animate appearance or import timing.',
        'Deliver the source, relevant previews and export, identifying any remaining design or compatibility limitations. Never claim likeness, smoothness or native execution was verified without evidence.'
      ],
      checkpoint: 'The export matches the reviewed revision, includes its assets and has been inspected. Claims distinguish browser results from actual native Animate testing.',
      evidence: 'Export/audit results and artifact paths, with explicit native-testing status.'
    }
  ],
  commands: [
    'node agent.js capabilities', 'node agent.js workflow', 'node agent.js read',
    'node agent.js write design.jsfl --revision N', 'node agent.js status',
    'node agent.js png design-review.png --frame 0',
    'node agent.js png transition-review.png --frame N', 'node agent.js audit',
    'node agent.js export artwork-animate.jsfl'
  ],
  reviewRecord: [
    'Phase and project revision', 'Reference actually inspected',
    'Source/PNG paths and frame numbers actually reviewed',
    'Observed design or motion problems', 'Specific corrections and next checkpoint',
    'Remaining limitations and native Animate testing status'
  ],
  availableNow: 'Use the JSFL editor, named graphic symbols/folders, pen paths, procedural brush outlines, masks, nested timelines, the zoom controls, and full-resolution frame PNGs. Model sheets and construction guides can be authored as ordinary JSFL artwork. Edit named components through source and revision-checked writes.',
  limits: 'This guide is advisory; it does not automatically grade likeness or track approval. Pinned reference overlays, interactive curve handles, stable per-path patch APIs and automated anatomy/reference scoring are not implemented. Inspect PNG details with a viewer or author a separate inspection layout. No new crop endpoint, automatic back-view generation, path morphing or native 3D turn is implied.',
  documents: ['AGENT_ART_WORKFLOW.md', 'AGENT_TOOLS.md', 'CHARACTER_DRAWING.md', 'ART_WORKFLOW.md', 'ADVANCED_API.md', 'RIGGING_API.md', '.agents/skills/animation-production/SKILL.md']
};

export function workflowMarkdown(workflow = artWorkflow) {
  const out = [`# ${workflow.title}`, '', workflow.purpose, ''];
  if (workflow.productionSkill) out.push('## Animation production skill', '', workflow.productionSkill.summary, '', workflow.productionSkill.workflow, '', `Read \`${workflow.productionSkill.entrypoint}\` in the checkout, or install the complete portable skill folder in your agent's supported skills directory.`, '');
  for (const [i, phase] of workflow.phases.entries()) {
    out.push(`## ${i + 1}. ${phase.title}`, '', phase.goal, '', ...phase.actions.map(a => `- ${a}`), '', `Continue when: ${phase.checkpoint}`, '', `Record: ${phase.evidence}`, '');
  }
  out.push('## Agent commands', '', '```sh', ...workflow.commands, '```', '', 'For artwork with images, export to a .zip filename.', '', '## Review record', '', ...workflow.reviewRecord.map(a => `- ${a}`), '', '## Tools and boundaries', '', workflow.availableNow, '', workflow.limits, '', 'Read: ' + workflow.documents.filter(d => d !== 'AGENT_ART_WORKFLOW.md').join(', ') + '.', '');
  return out.join('\n');
}

export function agentArtBrief(workflow = artWorkflow) {
  return [
    'Use JSFL Studio\'s character-art workflow for this task.',
    'Read AGENTS.md, AGENT_TOOLS.md and AGENT_ART_WORKFLOW.md, then run node agent.js capabilities, node agent.js workflow, and node agent.js read. AGENT_TOOLS.md explains each supported tool family, browser controls, prerequisites, steps, examples and failure recovery; use the live capability manifest for current limits.',
    ...(workflow.productionSkill ? [
      `For story, design or animation work, read ${workflow.productionSkill.entrypoint} and the relevant linked references. If the package is unavailable, report that and use the workflow guidance below without claiming the skill was loaded.`,
      workflow.productionSkill.workflow,
      'Apply the animation principles selectively: clear staging and thought, anticipation, weight and contact, purposeful timing/spacing, arcs, solid construction and motivated overlap. Do not apply identical easing to every movement. Watch playback as well as inspecting endpoint and in-between frames.'
    ] : []),
    'Preserve the current source and use revision-checked writes. Follow these phases:',
    ...workflow.phases.map((p, i) => `${i + 1}. ${p.title}: ${p.goal} Continue when: ${p.checkpoint} Record: ${p.evidence}`),
    'Review the actual design before building long animation. Do not treat a successful render, matching colors or a few tweens as evidence of likeness or quality.',
    'Prefer reusable editable vector character artwork. Images remain optional references, backgrounds, textures or intentional cutouts; do not generate every frame/angle.',
    'Use the available source editor, symbols and frame PNGs. Do not invent overlays, curve-handle editing, path-patch endpoints, automatic scoring or native 3D support.',
    'Provide a concise review record with inspected references, source/PNG paths, frame numbers, observed problems, fixes and remaining limitations. User approval is needed only when the user requests it or a genuinely consequential decision requires it.'
  ].join('\n\n');
}
