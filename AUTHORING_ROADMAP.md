# Advanced authoring: implementation boundaries

Implemented in 1.4: Bézier paths; pressure-shaped vector brush outlines; PNG assets and asset ZIP exports; folders and a hierarchy viewer; animated graphic symbol timelines; hierarchical symbol transforms; vector masks; custom cubic easing; rigid cutout rig creation and sparse pose authoring; two-bone IK pose solving; 2D camera composition; 2.5D point projection and sibling depth ordering. Read RIGGING_API.md for the exact semantics and native export mapping.

The following are still separate work, and must not be advertised as native features:

- **Native armatures and deformation:** Animate Bone tool/armature data, deforming skin meshes, joint limits, full-body IK, continuously solved contact constraints. Current IK solves selected poses for rigid cutout symbols.
- **Native camera and 3D:** true camera-layer tracks, 3D rotation, perspective plane deformation, near-plane clipping and dynamic depth sorting/occlusion. Current helpers generate 2D transforms and fixed layer order.
- **Dynamic reparenting:** local/world transform preservation across parent changes and native parenting tracks. Current parenting is nested symbol inheritance.
- **Painting UI:** interactive pen handles, tablet input and textured pressure brushes. Current procedural pressure API outputs filled vector paths; images supply painted detail.
- **Additional timeline behavior:** movie-clip independent clocks, ActionScript, button states, per-property easing, shape morphs, motion-object XML and guide layers.
- **Additional masks/assets:** bitmap alpha/luminance masks, SVG/JPEG imports, automatic character segmentation, mesh deformation and editable vector tracing.
- **Design fidelity:** automated reference comparison and iterative design-sheet review depend on the external agent's vision and image tools. No image-generation model is bundled. The app should not silently substitute a generic design for a requested recognizable character.

Native API output has automated structural and browser verification. New paths, images, masks, nested timelines and easing still need real Adobe Animate import verification. Do not claim that replay through this app is equivalent to native execution.
