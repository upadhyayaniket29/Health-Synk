import { hardware } from "./wearable";
import * as T from "three";
export const intros = {
  "Eating food": [
    "Hand to mouth",
    "Taking a bite",
    "The shoulder lifts the arm and the elbow bends. The fingers hold the apple steady as the front teeth bite. The jaw then starts chewing.",
  ],
  Breathing: [
    "Chest and abdomen",
    "A quiet breath",
    "Watch the lower chest and abdomen expand as air enters. They settle again as the breath leaves.",
  ],
  Heartbeat: [
    "Wrist",
    "Feeling a pulse",
    "Two fingertips rest over the radial artery on the thumb side of the wrist. Each pressure wave comes from a heartbeat.",
  ],
  Sleeping: [
    "Head and chest",
    "Settling into sleep",
    "The head settles onto a pillow. The eyelids close and breathing becomes more regular as sleep begins.",
  ],
  Blinking: [
    "Eyelids",
    "A protective blink",
    "The upper eyelids sweep down and lift again. This brief movement spreads tears across the front of each eye.",
  ],
  Sneezing: [
    "Nose and mouth",
    "Covering a sneeze",
    "A tissue covers the nose and mouth before a sudden outward breath. Without a tissue, use the crook of your elbow. Discard used tissues and wash your hands.",
  ],
  Urinating: [
    "Pelvis",
    "Using the toilet",
    "This example shows standing urination. The bladder muscle contracts and the outlet relaxes during emptying. The yellow stream appears at the final step.",
  ],
  "Bowel movement": [
    "Hips and knees",
    "Sitting on the toilet",
    "The body leans forward and the feet rest on a low support. Raising the knees above the hips can help some people pass stool without straining.",
  ],
  Bathing: [
    "Skin",
    "Washing the shoulder",
    "The arm reaches across the body to wash the opposite shoulder. Warm water stimulates sensory receptors in the skin.",
  ],
  Studying: [
    "Eyes and hands",
    "Reading and writing",
    "The eyes track the page. The fingers guide the pencil while the other hand steadies the notebook.",
  ],
  Walking: [
    "Arms and legs",
    "Taking a stride",
    "One foot takes weight while the other swings forward. The opposite arm swings with the advancing leg to balance the trunk.",
  ],
  Masturbation: [
    "Sensory pathways",
    "Touch and sensation",
    "Touch activates sensory nerves. Follow the signals and changes in blood flow, then see how sperm and glandular fluids travel through the reproductive tract.",
  ],
  Bloating: [
    "Abdomen",
    "Feeling fullness",
    "A hand rests over the abdomen. Bloating can feel like pressure or fullness even when there is no visible swelling.",
  ],
  "Passing gas": [
    "Abdomen",
    "A change of posture",
    "A small shift in posture can accompany the sensation of gas moving through the bowel. Passing gas often has no visible signs.",
  ],
  Hiccups: [
    "Chest",
    "A sudden catch",
    "A brief involuntary contraction interrupts normal breathing. Watch for a small upward movement of the chest.",
  ],
  Vomiting: [
    "Head and trunk",
    "Leaning forward",
    "An alert person bends forward over a basin as the abdominal muscles contract. The next view follows the reflex inside the body.",
  ],
  "Heart attack": [
    "Chest",
    "One possible warning sign",
    "A person may feel pressure in the chest. Symptoms vary, and some people have little chest pain. Call emergency services immediately for a suspected heart attack.",
  ],
  Bleeding: [
    "Forearm",
    "Applying pressure",
    "The opposite hand presses a clean cloth firmly against a cut. For severe bleeding, maintain pressure while emergency help is on the way.",
  ],
  "Acid reflux": [
    "Upper chest",
    "Feeling a burning sensation",
    "Burning can travel upward behind the breastbone. The location alone cannot distinguish reflux from a heart emergency.",
  ],
  "Apple Watch": [
    "Wrist",
    "Checking the watch",
    "The forearm turns to bring the watch into view. Its optical sensor sits against the skin beneath the watch face.",
  ],
  Temple: [
    "Temple",
    "Positioning the sensor",
    "A small device sits at the temple beside the eye. Temple describes optical pulse sensing and a motion-based interface activated by two taps.",
  ],
  WHOOP: [
    "Wrist",
    "Wearing the band",
    "The strap holds the sensor against the wrist. Movement and loose contact can affect optical measurements.",
  ],
};
const V = (...v) => new T.Vector3(...v),
  Q = () => new T.Quaternion(),
  X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1);
const rot = (axis, a) => Q().setFromAxisAngle(axis, a),
  step = (a, b, t) => T.MathUtils.smoothstep(t, a, b),
  sin = Math.sin,
  pi = Math.PI;
const vec = (a, b) => b.clone().sub(a);
const orient = (a, b) =>
  Q().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
function frame(axis, normal) {
  const y = axis.clone().normalize(),
    z = V().crossVectors(normal, y).normalize(),
    x = V().crossVectors(y, z);
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
}
function at(q, p, target = p) {
  return new T.Matrix4()
    .makeRotationFromQuaternion(q)
    .setPosition(target.clone().sub(p.clone().applyQuaternion(q)));
}
export function movements(source, eyes, root, camera) {
  const g = source.geometry,
    pos = g.attributes.position,
    rest = pos.clone(),
    mat = source.material;
  g.setAttribute("rest", rest);
  mat.vertexShader =
    "attribute vec3 rest;" + mat.vertexShader.replace("p=position", "p=rest");
  source.frustumCulled = false;
  const eye = eyes,
    orig = eyes.map((e) => e.position.clone());
  const propsRoot = new T.Group();
  root.add(propsRoot);
  const props = {};
  function group(name) {
    let o = new T.Group();
    propsRoot.add(o);
    props[name] = o;
    return o;
  }
  function piece(parent, geo, color, x, y, z, scale = [1, 1, 1]) {
    let a = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, roughness: 0.63 }),
    );
    a.position.set(x, y, z);
    a.scale.set(...scale);
    parent.add(a);
    return a;
  }
  const sphere = new T.SphereGeometry(1, 32, 24);
  function oval(o, c, x, y, z, ...s) {
    return piece(o, sphere, c, x, y, z, s);
  }
  function box(o, c, x, y, z, ...s) {
    return piece(o, new T.BoxGeometry(...s), c, x, y, z);
  }
  const apple = group("apple");
  for (let i of [-1, 1])
    oval(apple, 0xd5331d, i * 0.116, 0, 0, 0.366, 0.47, 0.437);
  piece(
    apple,
    new T.CylinderGeometry(0.033, 0.044, 0.27),
    0x5f3d21,
    0.04,
    0.514,
    0,
  ).rotation.z = -0.28;
  oval(apple, 0x4e8536, 0.235, 0.59, 0, 0.22, 0.085, 0.105).rotation.z = 0.36;
  const bite = oval(apple, 0xffe5ad, 0, 0.22, -0.347, 0.254, 0.193, 0.084);
  bite.rotation.x = 0.42;
  const tissue = group("tissue");
  const paper = new T.PlaneGeometry(1.34, 1.04, 24, 24);
  const paperVert = paper.attributes.position;
  for (let j = 0; j < paperVert.count; j++) {
    let x = paperVert.getX(j),
      y = paperVert.getY(j);
    paperVert.setXYZ(
      j,
      x * (1 - 0.14 * y),
      y + 0.047 * sin(13 * x),
      0.13 - 0.66 * x * x + 0.043 * sin(14 * x + 3 * y) + 0.08 * y,
    );
  }
  paper.computeVertexNormals();
  const sheet = piece(tissue, paper, 0xffffff, 0, 0, 0);
  sheet.material.side = T.DoubleSide;
  sheet.rotation.z = -0.15;
  const toilet = group("toilet");
  oval(toilet, 0xe3e9e7, 0, -0.66, 0.44, 1.94, 0.92, 2.25);
  piece(
    toilet,
    new T.CylinderGeometry(1.15, 1.43, 3.28, 40),
    0xd3dfde,
    0,
    -2.27,
    0,
  );
  const tank = box(toilet, 0xf3f6f4, 0, 1.08, -1.77, 3.55, 3.35, 1.05);
  const seat = piece(
    toilet,
    new T.TorusGeometry(1.54, 0.244, 20, 60),
    0xfcffff,
    0,
    -0.13,
    0.46,
    [1.1, 1.28, 1],
  );
  seat.rotation.x = pi / 2;
  const stool = group("stool");
  box(stool, 0x86a69b, 0, -3.52, 5.86, 5, 0.75, 2.65);
  const desk = group("desk");
  box(desk, 0xac784e, 0, 2.87, 3.38, 9, 0.24, 3.96);
  box(desk, 0x315c5b, 0, 3.02, 3.69, 4.03, 0.08, 2.74);
  for (let s of [-1, 1]) {
    box(desk, 0xfff8df, s, 3.09, 3.68, 1.94, 0.07, 2.63);
    for (let i = 0; i < 11; i++)
      box(desk, 0xb1baba, s, 3.13, 2.65 + i * 0.2, 1.63, 0.01, 0.014);
  }
  const pencil = group("pencil");
  piece(
    pencil,
    new T.CylinderGeometry(0.05, 0.048, 1.72),
    0xd18b20,
    0,
    0.86,
    0,
  );
  pencil.rotation.z = 0.41;
  const basin = group("basin");
  piece(
    basin,
    new T.CylinderGeometry(1.97, 1.13, 1.33, 64, 1, true),
    0x618d91,
    0,
    2.65,
    3.68,
  );
  const rim = piece(
    basin,
    new T.TorusGeometry(1.97, 0.084, 12, 60),
    0x3f696a,
    0,
    3.315,
    3.68,
  );
  rim.rotation.x = pi / 2;
  const pillow = group("pillow");
  oval(pillow, 0xf4ede1, 0, 8.23, -1.06, 2.11, 1.38, 0.61);
  box(pillow, 0xb6cdc9, 0, 1, -1.99, 6.3, 18, 1.95);
  oval(pillow, 0x347873, 0, 0.32, 1.41, 3.44, 4.55, 1.32);
  const band = group("band");
  piece(
    band,
    new T.CylinderGeometry(0.405, 0.405, 0.62, 40),
    0x122833,
    0,
    0,
    0,
  );
  const watch = hardware("Apple Watch"),
    strap = hardware("WHOOP"),
    temple = hardware("Temple");
  for (let d of [watch, strap]) {
    band.add(d);
    d.scale.setScalar(0.35);
    d.rotation.x = Math.PI / 2;
    d.position.z = 0.32;
  }
  const templeRoot = group("headset");
  templeRoot.add(temple);
  temple.scale.setScalar(0.172);
  temple.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  const shower = group("shower");
  const drops = Array.from({ length: 76 }, (_, i) =>
    oval(
      shower,
      0x5aa6b0,
      2.62 * Math.sin(i * 7.21),
      8,
      1.21 + sin(i * 2.76),
      0.021,
      0.122,
      0.021,
    ),
  );
  const cloth = group("cloth");
  oval(cloth, 0xfbf8ee, 0, 0, 0, 0.58, 0.46, 0.14);
  const limbs = [-1, 1].map((s) => {
    const S = V(s * 1.9, 5.83, 0.12),
      E = V(s * 2.5, 3.37, 0.11),
      W = V(s * 3.06, 1.63, 1.14),
      H = V(s * 1.1, 1.15, -0.04),
      K = V(s * 1.53, -3.11, 0.31),
      A = V(s * 1.96, -7.46, 0.19);
    return { S, E, W, H, K, A, s };
  });
  const weights = [];
  for (let i = 0; i < pos.count; i++) {
    const x = Math.abs(rest.getX(i)),
      y = rest.getY(i),
      z = rest.getZ(i);
    const arm = step(1.57, 2.1, x) * step(-0.2, 0.04, y) + 0;
    const a = arm * step(1.26, 2.26, x + 0.16 * (5.3 - y));
    weights.push({
      i,
      side: +(rest.getX(i) > 0),
      a:
        y < -0.34
          ? 0
          : y < 2
            ? x > 2.34
              ? 1
              : 0
            : y < 4.7
              ? step(1.64, 1.87, x)
              : a * (1 - step(5.36, 6.51, y)),
      e: 1 - step(2.9, 3.85, y),
      w: 1 - step(1.29, 1.89, y),
      leg: (1 - step(0.38, 1.96, y)) * step(0.13, 0.79, x + Math.max(0, -y)),
      k: 1 - step(-3.72, -2.54, y),
      ank: 1 - step(-7.8, -7, y),
      head: step(6.37, 7.33, y),
      chest: step(1.05, 3.12, y),
      jaw: (1 - step(7.44, 7.6, y)) * step(7, 7.26, y) * step(0.87, 1.42, z),
      finger: 1 - step(0.36, 1.14, y),
    });
  }
  function solve(o, wrist, dir, pole, twist = 0) {
    const { s, S, E, W } = o,
      L1 = S.distanceTo(E),
      L2 = E.distanceTo(W);
    const D = vec(S, wrist),
      l = T.MathUtils.clamp(D.length(), 0.69, L1 + L2 - 0.025);
    D.normalize();
    wrist = S.clone().addScaledVector(D, l);
    const reach = (L1 * L1 - L2 * L2 + l * l) / (2 * l);
    const elbow = S.clone()
      .addScaledVector(D, reach)
      .addScaledVector(
        pole.addScaledVector(D, -pole.dot(D)).normalize(),
        Math.sqrt(Math.max(0, L1 * L1 - reach * reach)),
      );
    const q1 = orient(vec(S, E), vec(S, elbow));
    const fore = vec(elbow, wrist),
      q2 = orient(vec(E, W).applyQuaternion(q1), fore).multiply(q1);
    const down = V(s * 0.09, -1, 0.39);
    const q3 = orient(down.clone().applyQuaternion(q2), dir).multiply(q2);
    q3.premultiply(rot(dir.normalize(), twist));
    o.upper = at(q1, S);
    o.lower = at(q2, E, elbow);
    o.hand = at(q3, W, wrist);
    o.wrist = wrist;
  }
  function legs(o, angle, bend) {
    const { H, K, A } = o,
      q = rot(X, -angle),
      q2 = rot(X, bend - angle);
    o.thigh = at(q, H);
    o.shin = at(q2, K, K.clone().applyMatrix4(o.thigh));
    o.foot = at(
      rot(X, (bend - angle) * 0.23),
      A,
      A.clone().applyMatrix4(o.shin),
    );
  }
  function draw(name, t, yaw, pan, zoom, aspect, phase, cut, current) {
    propsRoot.visible = true;
    const progress = t;
    tank.visible = name != "Urinating";
    if (
      phase > 0 &&
      [
        "Urinating",
        "Bowel movement",
        "Sleeping",
        "Bleeding",
        "Apple Watch",
        "WHOOP",
        "Heart attack",
        "Acid reflux",
        "Bloating",
        "Passing gas",
        "Heartbeat",
      ].includes(name)
    )
      t = 0.9 + 0.06 * sin(t * 2 * pi);
    if (phase > 0 && name == "Eating food") t = 0.85 + 0.14 * t;
    if (phase > 0 && name == "Sneezing" && current !== "Airway") t = 0.012 * t;
    if (phase > 0 && name == "Masturbation") t = 0.85 + 0.14 * t;

    propsRoot.visible = true;
    for (let a of Object.values(props)) a.visible = false;
    const ease = (a, b) => step(a, b, t),
      bell = (a, b, c, d) => ease(a, b) * (1 - ease(c, d));
    const inhale = sin(progress * pi * 2),
      breathe = 0.035 * inhale;
    let pitch = 0,
      nod = 0.025 * inhale,
      turn = 0,
      blink = bell(0.735, 0.756, 0.765, 0.79),
      jaw = 0,
      heading = 0.14,
      tilt = 0,
      span = 11.6,
      cy = 4.68,
      cx = 0,
      depth = 0,
      roll = 0,
      shift = 0,
      grip = 0;
    const [r, l] = limbs;
    for (let o of limbs) {
      o.upper = o.lower = o.hand = new T.Matrix4();
      legs(o, 0, 0);
    }
    const reach = (
      o,
      x,
      y,
      z,
      dx,
      dy,
      dz,
      u = 1,
      twist = 0,
      pole = V(o.s * 0.65, -1, 0.52),
    ) => {
      solve(
        o,
        o.W.clone().lerp(V(x, y, z), u),
        V(o.s * 0.09, -1, 0.39).lerp(V(dx, dy, dz), u),
        pole,
        twist * u,
      );
    };
    switch (name) {
      case "Eating food": {
        let u = bell(0.03, 0.39, 0.56, 0.85);
        heading = 0.26;
        span = 10.94;
        cy = 4.64;
        nod =
          0.125 * (1 - u) + 0.063 * u + 0.028 * sin(45 * t) * ease(0.47, 0.63);
        turn = -0.12 * (1 - u);
        jaw =
          0.14 * bell(0.25, 0.37, 0.42, 0.5) +
          0.05 * ease(0.51, 0.58) * (1 + sin(61 * t));
        const p = V(-1.9, 3.67, 2.65).lerp(V(-0.11, 7.28, 2.145), u);
        p.z += 0.61 * sin(u * pi);
        apple.position.copy(p);
        apple.scale.setScalar(0.89);
        apple.visible = true;
        bite.visible = t > 0.47;
        apple.rotation.z = 0.13 - 0.29 * u;
        apple.rotation.y = 0.82 * ease(0.48, 0.74);
        reach(
          r,
          p.x - 0.47,
          p.y - 0.97,
          p.z + 0.48,
          0.28,
          1,
          -0.06,
          1,
          -0.06,
          V(-0.86, -1, 0.67),
        );
        grip = 0.084;
        break;
      }
      case "Sneezing": {
        const u = bell(0.07, 0.35, 0.74, 0.98),
          snap = bell(0.38, 0.44, 0.48, 0.66);
        nod = 0.08 * u - 0.087 * bell(0.18, 0.31, 0.34, 0.4) + snap * 0.32;
        pitch = 0.205 * snap;
        blink = Math.max(blink, bell(0.33, 0.4, 0.52, 0.67));
        heading = 0.55;
        let p = V(-1.75, 3.33, 2.44).lerp(V(0, 7.59, 2.14), u);
        p.z += 0.48 * sin(pi * u);
        tissue.visible = true;
        tissue.position.copy(p);
        tissue.rotation.x = nod;
        reach(r, p.x - 0.39, p.y - 0.96, p.z + 0.55, 0.24, 1, -0.17, 1, -0.45);
        break;
      }
      case "Breathing":
        nod = 0.015 * inhale;
        span = 10.6;
        break;
      case "Blinking":
        span = 4.52;
        cy = 7.87;
        heading = 0.02;
        blink = bell(0.16, 0.19, 0.215, 0.25) + bell(0.62, 0.648, 0.66, 0.7);
        break;
      case "Sleeping":
        pillow.visible = true;
        roll = 1.48;
        tilt = 0.24;
        heading = -0.15;
        span = 10.1;
        cy = 5.54;
        blink = ease(0.06, 0.32);
        turn = -0.32 * ease(0.06, 0.37);
        nod = -0.07;
        break;
      case "Walking": {
        const cycle = 6 * pi * t;
        span = 21;
        cy = 0.31;
        heading = 0.89;
        shift = 0.112 * sin(2 * cycle);
        for (let o of limbs) {
          let f = o.s * sin(cycle),
            swing = Math.max(0, o.s * Math.cos(cycle));
          legs(o, 0.37 * f + 0.25 * swing, 0.11 + 0.67 * swing);
          let q = rot(X, 0.33 * f);
          o.upper = at(q, o.S);
          o.lower = o.hand = at(
            rot(X, 0.32 * f - 0.14),
            o.E,
            o.E.clone().applyMatrix4(o.upper),
          );
        }
        break;
      }
      case "Urinating": {
        heading = 0.78;
        span = 15.7;
        cy = 2.63;
        cx = 0.73;
        toilet.visible = true;
        toilet.position.set(0, -2.55, 4.75);
        toilet.rotation.y = Math.PI;
        let u = phase ? 1 : ease(0.05, 0.55);
        nod = 0.18 * u + 0.018 * inhale;
        reach(r, -0.45, 0.98, 1.61, 0.39, -0.87, 0.36, u);
        break;
      }
      case "Bowel movement": {
        let u = ease(0.05, 0.57),
          bowel = name == "Bowel movement";
        toilet.visible = true;
        stool.visible = bowel;
        span = 17.8;
        cy = 2.32;
        cx = 0.93;
        heading = phase > 0 ? 0.52 : 0.74;
        pitch = (bowel ? 0.32 : 0.14) * u;
        nod = 0.11 * u;
        for (let o of limbs) {
          const angle = (bowel ? 1.71 : 1.54) * u;
          legs(
            o,
            angle,
            angle - 0.22 * sin(pi * u) - (bowel ? 0.04 : 0.035) * u,
          );
          reach(
            o,
            o.s * 1.55,
            bowel ? 2.82 : 2.11,
            3.4,
            -o.s * 0.12,
            -0.37,
            1,
            u,
            -o.s * 0.36,
          );
        }
        shift =
          4.28 *
            (Math.cos((bowel ? 1.71 : 1.54) * u) -
              Math.cos(bowel ? 1.71 : 1.54)) -
          0.35 * (1 - u);
        depth = 4.23 * (1 - sin(1.57 * u)) + 0.81 * sin(pi * u);
        toilet.rotation.y = 0;
        toilet.position.y = 0.26 - shift;
        toilet.position.z = -depth;
        stool.position.y = 0.15 - shift;
        stool.position.z = -depth;
        cy += shift * 0.78;
        break;
      }
      case "Studying": {
        desk.visible = pencil.visible = true;
        heading = 0.52;
        tilt = 0.33;
        cy = 4.83;
        span = 11.7;
        nod = 0.38;
        pitch = 0.09;
        let x =
            -1.7 +
            1.23 * (ease(0.03, 0.42) - ease(0.43, 0.53) + ease(0.56, 0.98)),
          y = 0.12 * sin(92 * t);
        pencil.position.set(x, 3.14, 3.4 + y + 0.36 * ease(0.43, 0.53));
        reach(
          r,
          x - 1.01,
          3.56,
          pencil.position.z - 0.25,
          0.89,
          -0.19,
          0.36,
          1,
          -0.32,
        );
        grip = 0.31;
        reach(l, 1.6, 3.48, 2.77, -0.44, -0.23, 1);
        turn = x * 0.08;
        break;
      }
      case "Bathing": {
        shower.visible = true;
        const u = bell(0.01, 0.28, 0.77, 0.98);
        for (let [i, a] of drops.entries())
          a.position.y = 10 - 10 * ((i * 0.357 + 3 * t) % 1);
        reach(r, 1.06, 5.13 + 0.41 * sin(23 * t), 1.54, 0.61, 0.81, -0.47, u);
        nod = 0.08;
        turn = 0.21 * u;
        blink = 0.89;
        break;
      }
      case "Vomiting": {
        let u = bell(0.02, 0.31, 0.77, 0.99);
        basin.visible = true;
        heading = 0.84;
        pitch = 0.51 * u + 0.07 * sin(33 * t) * u;
        nod = 0.31 * u;
        blink = u;
        span = 11.7;
        for (let o of limbs) reach(o, o.s * 1.85, 3.21, 2.21, 0, -0.17, 1);
        break;
      }
      case "Hiccups": {
        let j = Math.pow(Math.max(0, sin(6 * pi * t)), 14);
        shift = 0.16 * j;
        nod = -0.095 * j;
        pitch = 0.03 * j;
        break;
      }
      case "Masturbation": {
        const u = phase ? 1 : ease(0.06, 0.63);
        const motion =
          phase > 1 && phase < 7 ? 0.14 * sin(progress * 10 * pi) : 0;
        reach(r, -0.39, 0.94 + motion, 1.59 + motion, 0.36, -0.82, 0.34, u);
        grip = 0.21 * u;
        nod = 0.21 * u;
        heading = 0.33;
        span = 12.7;
        cy = 4.46;
        break;
      }
      case "Heart attack":
      case "Acid reflux":
      case "Bloating":
      case "Passing gas": {
        let chest = ["Heart attack", "Acid reflux"].includes(name),
          u = ease(0.04, 0.37);
        reach(
          r,
          -0.73,
          chest ? 4.2 : 2.45,
          chest ? 2.31 : 1.9,
          0.93,
          0.32,
          -0.14,
          u,
          0.24,
        );
        pitch = (chest ? 0.16 : 0.064) * u;
        nod = 0.13 * u;
        turn = 0.08 * inhale;
        break;
      }
      case "Temple": {
        heading = 0.8;
        span = 7.45;
        cy = 6.22;
        templeRoot.visible = true;
        const u =
          phase === 1
            ? bell(0.01, 0.32, 0.71, 0.98) -
              0.08 *
                (bell(0.34, 0.39, 0.4, 0.47) + bell(0.51, 0.55, 0.56, 0.63))
            : 0;
        reach(r, -1.1, 7.02, 1.44, 0.18, 1, -0.3, u);
        turn = 0.07 * inhale;
        nod = 0.025 * sin(progress * (phase == 2 ? 30 : 6));
        if (phase == 2) jaw = 0.048 * (1 + sin(progress * 65));
        break;
      }
      case "Bleeding":
      case "Apple Watch":
      case "WHOOP":
      case "Heartbeat": {
        const injury = name == "Bleeding",
          device = name == "Apple Watch" || name == "WHOOP",
          u = ease(0.04, 0.42);
        reach(
          l,
          0.03,
          3.65 + 0.57 * u,
          2.52,
          -1,
          0.12,
          0.06,
          1,
          0.47,
          V(1, -0.65, 0),
        );
        nod = 0.29 * u;
        heading = 0.37;
        if (device) {
          band.visible = true;
          band.position.copy(l.wrist).add(V(0.29, -0.09, 0));
          band.rotation.z = 1.3;
          watch.visible = name === "Apple Watch";
          strap.visible = !watch.visible;
        } else {
          if (injury) {
            cloth.visible = true;
            cloth.position.set(0.84, 4.03, 2.61);
          }
          reach(
            r,
            injury ? -0.11 : -0.76,
            4.52,
            2.96,
            1,
            -0.33,
            -0.14,
            u,
            0.51,
          );
        }
        break;
      }
    }
    const torso = at(rot(X, pitch), V(0, 1.41, 0));
    const head = at(rot(Y, turn).multiply(rot(X, nod)), V(0, 6.82, 0.56));
    const v = V(),
      v2 = V(),
      v3 = V(),
      v4 = V();
    for (let w of weights) {
      const o = limbs[w.side],
        s = o.s;
      v.fromBufferAttribute(rest, w.i);
      if (w.a > 0) {
        if (v.y > 1.68 && v.y < 4.8) {
          let h = step(1.68, 2.4, v.y) * (1 - step(3.78, 4.8, v.y));
          let z0 = 0.11 + 0.59 * Math.max(0, 3.37 - v.y);
          v.z += (v.z - z0) * h * 0.28;
        }
        v2.copy(v).applyMatrix4(o.upper);
        if (w.e > 0) {
          const anchor = v4.copy(o.E).applyMatrix4(o.upper);
          const before = v2.distanceTo(anchor);
          v2.lerp(v3.copy(v).applyMatrix4(o.lower), w.e);
          if (w.e < 1)
            v2.sub(anchor)
              .multiplyScalar(
                Math.min(1.38, before / Math.max(0.01, v2.length())),
              )
              .add(anchor);
        }
        if (w.w > 0) {
          v4.copy(v);
          if (o === r) {
            v4.x += grip * w.finger;
            v4.y += grip * w.finger * 0.35;
          }
          v2.lerp(v4.applyMatrix4(o.hand), w.w);
          if (tissue.visible && o === r && w.w > 0.6)
            v2.z = Math.max(
              v2.z,
              tissue.position.z + 0.27 - 0.41 * (v2.x - tissue.position.x) ** 2,
            );
          if (apple.visible && o === r && w.w > 0.9) {
            const rel = v4.copy(v2).sub(apple.position);
            if (rel.z > -0.2) {
              let cap = 0.47 ** 2 - rel.x ** 2 - rel.y ** 2;
              if (cap > 0)
                v2.z = Math.max(v2.z, apple.position.z + Math.sqrt(cap) + 0.05);
            }
          }
        }
        v.lerp(v2, w.a);
      } else if (w.leg > 0) {
        v2.copy(v).applyMatrix4(o.thigh);
        if (w.k > 0) v2.lerp(v3.copy(v).applyMatrix4(o.shin), w.k);
        if (w.ank > 0) v2.lerp(v4.copy(v).applyMatrix4(o.foot), w.ank);
        v.lerp(v2, w.leg);
      }
      if (w.head > 0) {
        v.y -= w.jaw * jaw;
        v.lerp(v2.copy(v).applyMatrix4(head), w.head);
      }
      const follow = name === "Sneezing" ? Math.max(w.a, w.chest) : w.chest;
      if (follow > 0) {
        let b =
          (name == "Breathing" ? 0.116 : breathe * 0.63) *
          w.chest *
          (1 - w.a) *
          (1 - w.head);
        if (name == "Breathing") b *= inhale;
        v.z += b;
        v.y += b * 0.54;
        v.lerp(v2.copy(v).applyMatrix4(torso), follow);
      }
      pos.setXYZ(w.i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    for (let [j, a] of eye.entries()) {
      a.position.copy(orig[j]).applyMatrix4(head).applyMatrix4(torso);
      a.quaternion
        .setFromRotationMatrix(torso)
        .multiply(Q().setFromRotationMatrix(head));
      a.scale.y = a.scale.x * (j % 3 ? 0.89 : 0.4) * (1 - 0.999 * blink);
    }
    for (const prop of [tissue, apple])
      if (prop.visible) prop.position.applyMatrix4(torso);
    root.rotation.set(tilt, heading + yaw, roll, "ZXY");
    root.position
      .copy(V(0, cy - shift, depth).applyQuaternion(root.quaternion))
      .negate();
    root.position.x -= cx;

    if (name == "Sleeping" && cut) pillow.children[2].visible = false;
    else pillow.children[2].visible = true;
    let h =
      Math.max(
        span,
        (name == "Sleeping" ? 12 : name == "Blinking" ? 4.2 : 8.6) / aspect,
      ) / zoom;
    Object.assign(camera, {
      top: h / 2,
      bottom: -h / 2,
      left: (-aspect * h) / 2,
      right: (aspect * h) / 2,
    });
    camera.position.y = pan;
    camera.updateProjectionMatrix();
    const skull = torso.clone().multiply(head);
    templeRoot.position.set(-0.752, 8.23, 1.016).applyMatrix4(skull);
    templeRoot.quaternion.setFromRotationMatrix(skull);
    return { torso, skull, limbs, inhale, band };
  }
  draw.restore = () => {
    propsRoot.visible = false;
    pos.copy(rest);
    pos.needsUpdate = true;
    g.computeVertexNormals();
    root.rotation.set(0, 0, 0);
    root.position.set(0, 0, 0);
    eyes.forEach((e, j) => {
      e.position.copy(orig[j]);
      e.quaternion.identity();
    });
  };
  return draw;
}
