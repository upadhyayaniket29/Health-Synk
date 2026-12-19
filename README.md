# Health Synk

Health Synk is an independent adult anatomy teaching prototype. It runs in a WebGL 2 browser without a backend, accounts or connected wearables.

## Run and package

- Open Health-Synk.html in a WebGL 2 browser, or serve dist from a static host.
- For the editable version use Node 22, npm ci and npm run dev.
- To build use npm run build, then python3 pack.py to regenerate the standalone HTML. Vercel settings are the Vite preset and dist output directory.
- Run node verify.cjs http://localhost:5173 with a local development server running and Chromium at /usr/bin/chromium. It checks the initial progression, both view controls, stage navigation, device images and study entries. This browser check does not validate anatomy.

## Demonstration
 
Home shows a synchronized 3D close-up beside the figure on wide screens and below it on phones. Drag the close-up to rotate, use the corner button to expand and move the slider to pause at any point in the step. Resume continues both views. Markers can represent material, movement or a signal. Shapes, timing and pathways are schematic.


Select Eating food and switch between Cutaway and Skin while the hand lifts the apple. The same timeline continues. Pause to inspect a pose, select a progress segment to repeat a movement, or drag to rotate and pan. The opening movement precedes the numbered stages. The elapsed time of a demonstration does not correspond to actual physiological time.

Home includes 20 activities or health events. Cancer uses a lung tumor example. The reproductive health and urinary examples include illustrated adult anatomy and fluid pathways. Consider an audience notice before a public presentation.

Anatomy includes 88 selected entries. Regional markers stand in for some structures. Muscle overlays and cell models are simplified. Wearables includes Apple Watch, WHOOP and Temple. Change to Skin to see the device exterior, or select Cutaway to examine the illustrated sensor mechanism. Drag inside the sensor diagram to rotate it separately. The optical paths, tissue layers, wavelengths represented by colors and hardware layouts are conceptual. There are no live biometric readings.

## Editing and attribution

- The body surface is adapted from MakeHuman base.obj and caucasian-male-young.target, released under CC0. Three.js and Lucide licenses are in public/licenses.txt.
- scene.js builds anatomy, actions.js animates the figure, physiology.js updates organ positions and flows, and wearable.js constructs the sensor illustrations.
- data.js contains activity descriptions and myth prompts. atlas.js contains study entries. public/links.txt is the source index. Topic source numbers match its line numbers.
- Manufacturer photographs are credited and linked in the interface. Apple, WHOOP and Temple retain their respective rights. Review publication rights before sharing externally. Replace or remove photos if needed. No manufacturer or health institution has endorsed this prototype.

## Review before public use

The models use procedural poses and approximate structures. They are not motion capture, patient scans, validated fluid simulations or manufacturer engineering drawings. Occlusion and hand contact can vary with viewing angle. Ask a qualified clinician to review the anatomy, emergency guidance and educational claims. Myth examples are prompts for discussion, not measures of prevalence in India. Source links provide background rather than clinical validation. NINDS and India's 112 site previously blocked or timed out during link checks. Recheck links before publication.
