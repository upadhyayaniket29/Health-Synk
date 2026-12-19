import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Local coordinates keep the diagnostic view steady when the full body turns.
const V = (...xyz) => new T.Vector3(...xyz);
const configs = {
  Mouth: ["Mouth", "Teeth, tongue and food"],
  Esophagus: ["Esophagus|Stomach", "Swallowing pathway"],
  Stomach: ["Stomach|Pancreas", "Stomach and outlet"],
  "Small intestine": [
    "Small intestine|Large intestine",
    "Coils of the small intestine",
  ],
  "Large intestine": [
    "Large intestine|Small intestine|Rectum",
    "Colon and rectum",
  ],
  Rectum: ["Rectum|Large intestine", "End of the bowel"],
  Heart: ["Heart|Coronary artery|Aorta|Veins", "Heart and coronary vessels"],
  "Coronary artery": ["Coronary artery|Heart", "Coronary circulation"],
  Aorta: ["Aorta|Heart", "Blood leaving the heart"],
  Airway: ["Airway|Lungs|Trachea", "Trachea and bronchi"],
  Nose: ["Nose|Airway|Trachea", "Upper airway"],
  Lungs: ["Lungs|Airway|Diaphragm", "Lungs and diaphragm"],
  Diaphragm: ["Diaphragm|Lungs", "Breathing muscle"],
  Kidneys: ["Kidneys|Ureters|Bladder", "Kidneys and urinary tract"],
  Ureters: ["Ureters|Kidneys|Bladder", "Urine transport"],
  Bladder: ["Bladder|Urethra|Prostate", "Bladder and outlet"],
  Urethra: ["Urethra|Bladder|Prostate", "Fluid pathway"],
  Testes: ["Testes|Vas deferens", "Sperm production"],
  "Vas deferens": [
    "Vas deferens|Testes|Seminal vesicles|Prostate",
    "Sperm transport",
  ],
  "Seminal vesicles": [
    "Seminal vesicles|Prostate|Vas deferens",
    "Fluid secretion",
  ],
  Prostate: ["Prostate|Seminal vesicles|Urethra", "Glands and ducts"],
  "Pelvic vessels": ["Pelvic vessels", "Pelvic circulation"],
  Brain: ["Brain", "Neural activity"],
  Eyes: ["Eyes", "Eyelids and tear film"],
  Cells: ["Cells", "Cell division"],
  Arm: ["Arm", "Blood flow in the arm"],
  Legs: ["Legs", "Leg movement"],
  "Blood vessel": ["Blood vessel", "Vessel injury and repair"],
  Skin: ["Skin", "Surface and sensory nerves"],
};
const minmax = (n, a, b) => Math.max(a, Math.min(b, n));
export function createFocus(parts, colors) {
  let renderer,
    host,
    key = "",
    name,
    stage,
    event,
    dirty = true,
    rx = 0,
    ry = 0,
    zoom = 1,
    drag = null,
    caption = "";
  const scene = new T.Scene(),
    group = new T.Group(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  const light = new T.DirectionalLight(0xfff4ed, 2.35),
    rim = new T.DirectionalLight(0xffb5a3, 1.75);
  light.position.set(-3, 5, 6);
  rim.position.set(4, 3, -3);
  scene.add(group, light, rim, new T.HemisphereLight(0xfff8f2, 0x988b91, 1.64));
  const all = {},
    moving = [],
    special = {},
    sphere = new T.SphereGeometry(1, 32, 20);
  for (const n of new Set(
    Object.values(configs).flatMap((c) => c[0].split("|")),
  )) {
    all[n] = parts[n].map((m) => {
      const clone = new T.Mesh(m.geometry.clone(), m.material.clone());
      clone.material.color.set(colors[n] ?? 0xcb715c);
      clone.material.emissive.set(0x1d0705);
      clone.position.copy(m.position);
      clone.rotation.copy(m.rotation);
      clone.scale.copy(m.scale);
      clone.userData.size = clone.scale.clone();
      clone.visible = false;
      group.add(clone);
      return clone;
    });
  }
  function mesh(parent, geo, c, x, y, z) {
    const m = new T.Mesh(
      geo,
      new T.MeshPhongMaterial({ color: c, shininess: 28, specular: 0x493733 }),
    );
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function oval(parent, c, x, y, z, w, h, d) {
    const m = mesh(parent, sphere, c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function tube(parent, c, r, ...points) {
    const path = new T.CatmullRomCurve3(points.map((a) => V(...a)));
    let m = mesh(parent, new T.TubeGeometry(path, 48, r, 12), c, 0, 0, 0);
    m.path = path;
    return m;
  }
  function model(n) {
    const m = new T.Group();
    group.add(m);
    m.visible = false;
    special[n] = m;
    return m;
  }
  const mouth = model("Mouth"),
    jaw = new T.Group();
  mouth.add(jaw);
  oval(mouth, 0x691d29, 0, 0.01, -0.52, 1.18, 0.66, 0.53);
  const tongue = oval(jaw, 0xd56065, 0, -0.36, 0.12, 0.84, 0.24, 0.66);
  for (const s of [-1, 1]) {
    const base = s === 1 ? mouth : jaw;
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.235,
        x = Math.sin(a) * 1.04,
        z = 0.78 * Math.cos(a);
      oval(base, 0xc96063, x, 0.52 * s, z, 0.23, 0.18, 0.18);
      const tooth = mesh(
        base,
        new RoundedBoxGeometry(0.236, 0.34, 0.24, 4, 0.062),
        0xfff3d8,
        x,
        0.297 * s,
        z + 0.015,
      );
      tooth.rotation.y = a;
    }
  }
  const eye = model("Eyes");
  oval(eye, 0xfff6e4, 0, 0, 0, 1, 0.86, 0.86);
  oval(eye, 0x437772, 0, 0, 0.79, 0.42, 0.42, 0.12);
  oval(eye, 0x14222a, 0, 0, 0.885, 0.22, 0.22, 0.052);
  oval(eye, 0xffffff, -0.09, 0.12, 0.938, 0.052, 0.052, 0.016);
  const lid = oval(eye, 0xd18d6e, 0, 0.72, 0.66, 1.065, 0.38, 0.36);
  oval(eye, 0xc57f64, 0, -0.81, 0.64, 1.01, 0.36, 0.33);
  const skin = model("Skin");
  for (const [y, h, c] of [
    [0.47, 0.21, 0xe6a77f],
    [0, 0.75, 0xc96551],
    [-0.51, 0.31, 0xe6ad58],
  ])
    mesh(skin, new RoundedBoxGeometry(2.65, h, 0.93, 3, 0.044), c, 0, y, 0);
  const capillary = tube(
    skin,
    0xa1282e,
    0.07,
    [-1.3, -0.22, 0.48],
    [-0.54, -0.16, 0.48],
    [0.28, -0.26, 0.48],
    [1.3, -0.16, 0.48],
  );
  for (let j = -1; j <= 1; j++)
    tube(
      skin,
      0xffd372,
      0.028,
      [j * 0.78, -0.55, 0.53],
      [j * 0.78 + 0.08, -0.15, 0.53],
      [j * 0.78 - 0.04, 0.16, 0.53],
      [j * 0.78 + 0.05, 0.37, 0.53],
    );
  const vessel = model("Blood vessel");
  for (let s of [-1, 1]) {
    const m = mesh(
      vessel,
      new T.CylinderGeometry(0.32, 0.32, 1.22, 36),
      0xab3335,
      0.71 * s,
      0,
      0,
    );
    m.rotation.z = Math.PI / 2;
  }
  const clot = Array.from({ length: 28 }, (_, i) =>
    oval(
      vessel,
      i % 2 ? 0xffbd84 : 0xe89261,
      0.18 * Math.sin(i * 9),
      0.23 * Math.cos(i * 7),
      0.23 * Math.sin(i * 3),
      0.092,
      0.092,
      0.07,
    ),
  );
  const legs = model("Legs"),
    limbs = [];
  for (let s of [-1, 1]) {
    let thigh = new T.Group(),
      shin = new T.Group();
    legs.add(thigh);
    thigh.add(shin);
    limbs.push([thigh, shin, s]);
    thigh.position.set(s * 0.55, 1.68, 0);
    shin.position.y = -1.68;
    for (let b of [thigh, shin]) {
      oval(b, 0xe7d9b9, 0, -0.82, 0, 0.118, 0.87, 0.122);
      oval(b, 0xf1debc, 0, -1.64, 0, 0.22, 0.18, 0.18);
      oval(
        b,
        0xbc4940,
        0.11 * s,
        -0.75,
        b === thigh ? 0.14 : -0.14,
        0.225,
        0.742,
        0.226,
      );
    }
  }
  const arm = model("Arm");
  const artery = tube(
    arm,
    0xcc4842,
    0.105,
    [-1.5, 0.26, 0],
    [-0.5, 0.18, 0],
    [0.1, -0.16, 0],
    [1.5, -0.21, 0],
  );
  tube(
    arm,
    0x517195,
    0.085,
    [-1.5, 0.52, 0.1],
    [-0.55, 0.43, 0.1],
    [0.1, 0.13, 0.1],
    [1.5, 0.12, 0.1],
  );
  for (let i = 0; i < 4; i++)
    tube(
      arm,
      0xe17053,
      0.037,
      [0.25 + i * 0.29, -0.21, 0],
      [0.46 + i * 0.29, -0.48, 0],
      [0.62 + i * 0.29, -0.53, 0],
    );
  const marker = mesh(group, sphere, 0xffbb50, 0, 0, 0);
  marker.material = new T.MeshBasicMaterial({
    color: 0xffbd4c,
    depthTest: false,
    transparent: true,
  });
  marker.renderOrder = 9;
  const halo = marker.clone();
  halo.material = marker.material.clone();
  halo.material.opacity = 0.19;
  group.add(halo);
  for (let i = 0; i < 16; i++) {
    let m = marker.clone();
    m.material = marker.material.clone();
    group.add(m);
    moving.push(m);
  }
  const blocked = oval(group, 0xe8ad50, 0.15, 4.89, 1.44, 0.078, 0.085, 0.078);
  let center = V(),
    size = V(),
    last = "";
  function select() {
    group.rotation.set(0, 0, 0);
    group.position.set(0, 0, 0);
    group.updateMatrixWorld(true);
    const [names, description] = configs[name];
    caption = description;
    const visible = names.split("|");
    if (event === "Cancer" && name === "Lungs") visible.push("Cells");
    for (let [n, meshes] of Object.entries(all))
      for (let m of meshes) {
        m.visible = visible.includes(n) && !special[n];
        const active =
          n === name ||
          n === "Coronary artery" ||
          n === "Cells" ||
          (n === "Airway" && name === "Nose");
        m.material.opacity = active ? 1 : 0.23;
        m.material.depthWrite = active;
        m.material.transparent = !active;
        m.renderOrder = active ? 0 : 1;
        m.scale.copy(m.userData.size);
      }
    for (const [n, o] of Object.entries(special)) o.visible = n === name;
    const box = new T.Box3();
    if (special[name]) {
      center.set(0, 0, 0);
      size.set(
        ...{
          Mouth: [2.9, 2.08, 1],
          Eyes: [2.7, 2.7, 2],
          Skin: [3.32, 1.99, 1],
          Legs: [2.1, 4.3, 2],
          Arm: [3.7, 1.63, 1],
          "Blood vessel": [3.36, 1.66, 1],
        }[name],
      );
    } else {
      for (let m of all[name]) box.expandByObject(m, true);
      if (name === "Nose") box.expandByObject(all.Airway[2], true);
      box.getCenter(center);
      box.getSize(size).multiplyScalar(1.34);
    }
    if (name === "Heart" || name === "Coronary artery") {
      center.set(0.2, 4.81, 1);
      size.set(1.86, 1.97, 1);
    }
    if (name === "Rectum") {
      center.set(0, 0.82, 0.3);
      size.set(1.41, 1.74, 1);
    }
    if (name === "Urethra" || name === "Bladder") {
      center.set(0, 0.58, 0.74);
      size.set(1.56, 2.02, 1);
    }
    if (name === "Diaphragm") {
      center.set(0, 4.55, 0.56);
      size.set(3.68, 2.41, 1);
    }
    if (name === "Airway") {
      center.set(0, 6.04, 0.68);
      size.set(3.82, 4.52, 1);
    }
    if (
      name === "Testes" ||
      name === "Prostate" ||
      name === "Seminal vesicles"
    ) {
      center.set(0, 0.61, 0.63);
      size.set(1.65, 1.91, 1);
    }
    rx = 0;
    ry = name === "Mouth" ? -0.22 : name === "Legs" ? 0.65 : -0.18;
    zoom = 1;
  }
  function mount(el) {
    host = el;
    if (!renderer) {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(1.8, devicePixelRatio));
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-label", "Drag to rotate the close-up");
      canvas.tabIndex = 0;
      canvas.onpointerdown = (e) => {
        canvas.setPointerCapture(e.pointerId);
        drag = [e.clientX, e.clientY, rx, ry];
      };
      canvas.onpointermove = (e) => {
        if (!drag) return;
        ry = drag[3] + (e.clientX - drag[0]) * 0.013;
        rx = minmax(drag[2] + (e.clientY - drag[1]) * 0.012, -1.4, 1.4);
        dirty = true;
      };
      canvas.onlostpointercapture =
        canvas.onpointercancel =
        canvas.onpointerup =
          () => (drag = null);
      canvas.onkeydown = (e) => {
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          ry +=
            e.key === "ArrowRight" ? 0.15 : e.key === "ArrowLeft" ? -0.15 : 0;
          rx += e.key === "ArrowUp" ? -0.15 : e.key === "ArrowDown" ? 0.15 : 0;
          dirty = true;
        }
      };
    }
    host.prepend(renderer.domElement);
    for (let b of host.querySelectorAll("[data-factor]"))
      b.onclick = () => {
        const n = +b.dataset.factor;
        if (n) zoom = minmax(zoom * n, 0.6, 3.5);
        else select();
        dirty = true;
      };
    dirty = true;
  }
  return function draw(activity, organ, index, t, point) {
    const el = document.querySelector("#focus");
    if (!el || !configs[organ]) return;
    if (host !== el) mount(el);
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    const token = [activity, organ, index].join("|");
    if (key !== token) {
      key = token;
      event = activity;
      name = organ;
      stage = index;
      select();
      dirty = true;
    }
    const stamp = [w, h, t].join("|");
    if (!dirty && last === stamp) return;
    last = stamp;
    dirty = false;
    if (
      renderer.domElement.clientWidth !== w ||
      renderer.domElement.clientHeight !== h
    )
      renderer.setSize(w, h);
    const beat = Math.sin(t * 48),
      breath = Math.sin(t * 2 * Math.PI);
    for (let n of ["Heart", "Lungs", "Bladder", "Stomach", "Cells"])
      for (let m of all[n]) {
        let k =
          n === "Heart"
            ? 1 + 0.05 * beat
            : n === "Lungs"
              ? 1 + 0.056 * breath
              : n === "Bladder"
                ? name === "Urethra"
                  ? 1 - 0.48 * t
                  : 0.77 + 0.26 * t
                : n === "Cells"
                  ? 0.26 + 0.76 * t
                  : 1 + 0.038 * Math.sin(t * 38);
        m.scale.copy(m.userData.size).multiplyScalar(k);
      }
    for (let m of all.Diaphragm)
      m.position.y =
        event === "Hiccups"
          ? -0.22 * Math.max(0, Math.sin(32 * t)) ** 6
          : -0.14 * breath;
    blocked.visible = event === "Heart attack";
    const f = point.clone();
    let radius = Math.max(0.03, Math.min(0.082, size.length() * 0.019));
    let color = 0xffbd4c,
      shown = true;
    const breathe = ["Breathing", "Sneezing", "Hiccups"].includes(event),
      gas = ["Bloating", "Passing gas"].includes(event);
    if (breathe || gas) color = 0x77e6ff;
    if (name === "Mouth") {
      const chew = event === "Eating food",
        start = stage === 0;
      const c = start ? Math.max(0, (t - 0.38) / 0.62) : t;
      jaw.position.y = chew
        ? -0.38 +
          (start && t < 0.38
            ? 0
            : 0.3 * (0.5 - 0.5 * Math.cos(c * Math.PI * 10)))
        : -0.24;
      tongue.position.y = -0.37 + 0.06 * Math.sin(c * 26);
      f.set(
        0.33 * Math.sin(c * 11),
        -0.13 + jaw.position.y * 0.37,
        start ? 1.3 - Math.min(1, t * 2) * 0.65 : 0.64 - t * 0.8,
      );
      radius = (start ? 0.18 : 0.125) * (1 - 0.37 * c);
      shown = !start || t > 0.29;
    }
    if (name === "Eyes") {
      const closure = Math.pow(Math.max(0, Math.cos(t * 32)), 12);
      lid.position.y = 0.72 - 0.48 * closure;
      lid.scale.y = 0.38 + 0.43 * closure;
      lid.position.z = 0.66 + 0.26 * closure;
      shown = false;
    }
    if (name === "Skin") {
      f.set(0, 0.36 - 0.9 * ((t * 3) % 1), 0.55);
      capillary.scale.y = 1 + 0.08 * beat;
      shown = true;
    }
    if (name === "Legs") {
      for (let [a, b, s] of limbs) {
        a.rotation.x = s * 0.5 * Math.sin(6 * Math.PI * t);
        b.rotation.x = 0.5 * Math.max(0, s * Math.cos(6 * Math.PI * t));
      }
      shown = false;
    }
    if (name === "Arm") f.copy(artery.path.getPointAt(t));
    if (name === "Blood vessel") {
      shown = false;
      for (let [j, a] of clot.entries())
        a.visible = stage > 1 && j < 28 * (stage === 2 ? t : 1);
    }
    if (name === "Nose") f.copy(parts.Airway[2].path.getPointAt(t));
    if (name === "Cells") shown = false;
    if (name === "Urethra" && event === "Masturbation") color = 0xfffdfa;
    if (name === "Heart" && event === "Heart attack") f.copy(blocked.position);
    marker.visible = halo.visible = shown;
    marker.position.copy(f);
    halo.position.copy(f);
    marker.scale.setScalar(radius);
    halo.scale.setScalar(radius * 2.1);
    marker.material.color.set(color);
    halo.material.color.set(color);
    for (let [i, a] of moving.entries()) {
      a.visible = true;
      a.material.color.set(color);
      a.scale.setScalar(radius * 0.45);
      const u = (t * 2 + i / 16) % 1;
      if (name === "Mouth") {
        a.visible = shown;
        a.position
          .copy(f)
          .add(
            V(Math.cos(i * 3.5) * radius, Math.sin(i * 4.2) * radius * 0.69, 0),
          );
      } else if (name === "Lungs" && event !== "Cancer") {
        a.position.set(
          (i % 2 ? 1 : -1) * (0.4 + 0.53 * u),
          5.53 - 1.13 * u + 0.1 * Math.sin(i),
          0.95,
        );
        a.material.color.set(0x7aeaf1);
      } else if (name === "Arm") {
        a.position.copy(artery.path.getPointAt(u));
      } else if (name === "Blood vessel") {
        a.position.set(
          stage < 2 ? 0.17 * Math.sin(i) : -0.2 + u * 0.36,
          stage < 2 ? -u * 0.68 : Math.cos(i) * 0.15,
          0.29,
        );
        a.material.color.set(stage < 2 ? 0xf65346 : 0xffb771);
      } else if (gas) {
        a.position
          .copy(f)
          .add(
            V(
              0.11 * Math.sin(i * 14 + t * 7),
              0.095 * Math.cos(i * 7 + t * 5),
              0.03,
            ),
          );
      } else a.visible = false;
    }
    group.rotation.set(rx, ry, 0);
    group.position.copy(center).applyQuaternion(group.quaternion).negate();
    const height = Math.max(size.y, (size.x * h) / w, 0.47) / zoom;
    cam.position.set(0, 0, 24);
    Object.assign(cam, {
      top: height / 2,
      bottom: -height / 2,
      left: (-height * w) / h / 2,
      right: (height * w) / h / 2,
    });
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    const label = host.querySelector("strong");
    if (label.textContent !== name) label.textContent = name;
    const sub = host.querySelector("small");
    if (sub.textContent !== caption) sub.textContent = caption;
  };
}
