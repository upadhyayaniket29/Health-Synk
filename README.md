# Health Synk

Explore how the body works in 3D. Watch a person take a bite of food, then follow it through the digestive system in a synchronized close-up.

![A cutaway of the body beside an enlarged small intestine during nutrient absorption](docs/images/digestion.png)

**20 activities and health events** · **88 anatomy entries** · **3 wearable devices**

Health Synk runs in a WebGL 2 browser without an account, backend or paired device. It includes illustrations of adult male anatomy and reproductive health. The animations simplify anatomy and time for teaching and have not been clinically validated.

## Try the explorer

1. On **Home**, select **Eating food**. The animation starts automatically.
2. Switch between **Skin** and **Cutaway** while the hand lifts the apple. Both views follow the same timeline.
3. Expand the organ view and drag to rotate it. On phones, scroll below the figure to see the close-up.
4. Move the slider to pause at a specific moment. Select **Resume** to continue or choose a progress segment to revisit a step.

The moving marker can represent material, a signal or a location. Other topics include breathing, sleep, bleeding and a lung tumor example.

## Anatomy atlas

Search for an organ, muscle or cell to see its location, structure and function. Some entries use a regional marker to show where a structure sits.

![The brain highlighted in the anatomy atlas alongside its location, structure and function](docs/images/anatomy.png)

## Wearable sensors

Choose **Apple Watch**, **WHOOP** or **Temple**. Use Skin to see where the device sits and Cutaway to explore the sensing mechanism. Drag the sensor diagram to rotate it independently. The diagrams illustrate measurement principles using simplified hardware and tissue layers. They display no live biometric data.

![Temple sensor placement on the head and a diagram of motion sensor vibration](docs/images/wearables.png)

## Run locally

Download [Health-Synk.html](Health-Synk.html) and open the saved file in a WebGL 2 browser. To edit the project, install Node.js 22 and run the following commands from the repository root.

```sh
npm ci
npm run dev
```

### Build and deploy

```sh
npm run build
python3 pack.py
```

The build creates `dist/` for static hosting. The Python script regenerates the standalone HTML. For Vercel, choose the Vite preset and `dist` as the output directory.

### Browser checks

With the development server running and Chromium installed at `/usr/bin/chromium`, run `node verify.cjs http://localhost:5173`. Adjust the port if needed. The script checks animation progression, view controls, stage navigation, device images and study entries.

## Editing and attribution

- The body surface is adapted from MakeHuman base.obj and caucasian-male-young.target, released under CC0. Three.js and Lucide licenses are in public/licenses.txt.
- scene.js builds anatomy, actions.js animates the figure, physiology.js updates organ positions and flows, and wearable.js constructs the sensor illustrations.
- data.js contains activity descriptions and myth prompts. atlas.js contains study entries. public/links.txt is the source index. Topic source numbers match its line numbers.
- Manufacturer photographs are credited and linked in the interface. Apple, WHOOP and Temple retain their respective rights. Review publication rights before sharing externally. Replace or remove photos if needed. No manufacturer or health institution has endorsed this prototype.

## Review before public use

The models use procedural poses and approximate structures. They are not motion capture, patient scans, validated fluid simulations or manufacturer engineering drawings. Occlusion and hand contact can vary with viewing angle. Ask a qualified clinician to review the anatomy, emergency guidance and educational claims. Myth examples are prompts for discussion, not measures of prevalence in India. Source links provide background rather than clinical validation. NINDS and India's 112 site previously blocked or timed out during link checks. Recheck links before publication.
