# The 12 principles as production decisions

These are established animation principles, commonly associated with Frank Thomas and Ollie Johnston's *The Illusion of Life*. They are lenses for designing a performance, not twelve effects to add indiscriminately. Use the worked examples for applied timing. Frame counts are illustrative and depend on character, scale, acting and style.

| Principle | What to decide | Example | Common failure and correction |
| --- | --- | --- | --- |
| Squash and stretch | Where does energy compress or extend form, and what remains rigid? | A soft slime flattens on impact, stretches at launch, and recovers. A robot compresses its joint angles while its helmet stays solid. | Whole character scales like rubber, including hard parts. Localize deformation; maintain intended volume and rigid landmarks. |
| Anticipation | What preparation makes the next action legible? | Eyes identify a gap, weight shifts back, knees load, then the character jumps. | Sudden launch or an identical crouch before every small gesture. Size and time the preparation to the action and intention. |
| Staging | What should the audience look at and understand now? | A clear hand silhouette separates from the body as the star is offered. | Effects, tangencies, moving camera and background all compete. Simplify values, overlaps and motion; isolate the important action. |
| Straight ahead and pose to pose | Which motion needs planned structure and which benefits from discovery? | Plan reach/contact/release poses; draw a flickering flame forward within that structure. | Interpolation invents the performance or a straight-ahead action drifts in volume. Establish keys and constraints, then add selected spontaneous details. |
| Follow through and overlapping action | What continues after the driving part changes direction? | Body lands; antenna and scarf continue, overshoot and settle later. | All parts stop together, or secondary parts wave independently of acceleration. Trace the attachment and stagger response by material. |
| Slow in and slow out | How does spacing express acceleration or a deliberate change? | Fingers ease into a careful placement; a falling object accelerates toward impact. | Every key has symmetric ease, making a jump hover at its endpoints. Use segment-specific spacing, linear sections or breakdown keys. |
| Arcs | What path does the action describe in world or screen space? | A wrist sweeps around the shoulder; a carried star follows the hand. | Straight-line interpolation cuts through the torso. Add an arc-controlling breakdown and inspect the midpoint, not only the endpoints. |
| Secondary action | What supporting behavior reinforces the main thought? | A nervous glance and tighter grip support an approaching jump. | Extra gestures distract from the main action. Remove or retime them so the primary decision stays readable. |
| Timing | How long should an action, thought or hold last? | A short surprise snap followed by a longer recognition hold reads differently from a slow curious turn. | Uniform beats make every action equally important. Contrast quick actions with meaningful holds and test at normal speed. |
| Exaggeration | Which essential quality needs a clearer statement? | Deepen a cautious lean or strengthen a line of action while retaining the character's identity. | Random distortion or maximum intensity everywhere. Exaggerate the intended emotion/action selectively, then restore contrast. |
| Solid drawing | Does the form feel coherent across views and poses? | Helmet eye line curves around its volume; near/far limbs overlap consistently in three-quarter view. | Details slide on the face or a flat drawing is squeezed to simulate a turn. Reconstruct the form, compare landmarks and author the missing angle. |
| Appeal | Is the design and performance clear, specific and engaging? | Distinctive silhouette, controlled shape rhythm and a readable thought make even a tired or awkward character interesting. | More decoration is mistaken for personality, or “appeal” means only cute. Simplify competing shapes and choose a specific attitude. |

## Timing versus spacing

Timing is how many frames separate events. Spacing is how position changes between those frames. Keeping a move at 12 frames while clustering positions at the start changes its acceleration without changing its duration. More tween keys alone do not improve either.

For a one-dimensional 100-pixel move sampled at frames 0, 3, 6, 9, 12:

| Frame | Constant speed | Accelerating from rest | Decelerating to rest |
| --- | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 |
| 3 | 25 | 6.25 | 43.75 |
| 6 | 50 | 25 | 75 |
| 9 | 75 | 56.25 | 93.75 |
| 12 | 100 | 100 | 100 |

These illustrate linear, squared and reversed-squared progress, not a universal performance curve. A ballistic jump should have changing vertical speed and a chosen horizontal trajectory; it should not simply ease symmetrically between ground and apex.

## Weight and balance

Identify supports and the approximate center of mass. During a planted pose, the pose should balance over the support area unless it is visibly falling or accelerating. Before lifting a foot, transfer weight to the other support. Let contact stop or redirect motion; do not continue passing through the floor after the contact frame. For soft bodies, use constrained deformation rather than dropping facial features behind changing fills.

## Acting and thought

Identify the eye target and thought change. Eyes can lead a head turn, then shoulders and body follow. Use that order when it expresses attention; do not mechanically stagger every joint. Blinks can bridge thought changes but should not hide the crucial expression. Avoid default constant bobbing, smiling and blinking that contradict the scene.

## Limited animation

Strong poses, well-timed holds and selective accents can work with fewer drawings. Holds still need intention. Use replacement drawings for meaningful angle/shape changes, transform motion for reusable parts, and small local movement only where it supports the performance. A rigid puppet with many tweens can remain stiff; a few well-staged drawings can read clearly.
