import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const photos = { 12: "./apple.png", 13: "./whoop.webp", 22: "./temple.webp" };
export function product(id, links) {
  const host = document.querySelector("#product");
  host.innerHTML = photos[id]
    ? '<a target="_blank" rel="noopener" href="' +
      links[{ 12: 30, 13: 11, 22: 31 }[id]] +
      '"><img alt="' +
      { 12: "Apple Watch", 13: "WHOOP", 22: "Temple" }[id] +
      ' product photograph" src="' +
      photos[id] +
      '"><span>Manufacturer photo ↗</span></a>'
    : "";
}
const V = (...a) => new T.Vector3(...a);
function part(g, geo, color, x, y, z, metal = 0) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, metalness: metal, roughness: 0.46 }),
  );
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function box(g, c, x, y, z, w, h, d, r = 0.05, metal = 0) {
  return part(g, new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z, metal);
}
function cylinder(g, c, x, y, z, r, h) {
  return part(g, new T.CylinderGeometry(r, r, h, 48), c, x, y, z);
}
function pipe(g, c, r, points) {
  return part(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => V(...a))),
      48,
      r,
      10,
    ),
    c,
    0,
    0,
    0,
  );
}
export function hardware(name) {
  const g = new T.Group(),
    isTemple = name === "Temple",
    apple = name === "Apple Watch";
  if (isTemple) {
    box(g, 0xbfc5c4, 0, 0.22, 0, 1.01, 0.45, 2.03, 0.215, 0.36);
    box(g, 0x30383d, 0, 0.018, 0, 0.9, 0.13, 1.97, 0.064);
    box(g, 0xebeeed, 0, 0.44, 0, 0.83, 0.052, 1.84, 0.025);
  } else {
    for (let sign of [-1, 1]) {
      box(
        g,
        apple ? 0x253347 : 0x222528,
        0,
        0.33,
        sign * 1.38,
        1.21,
        0.17,
        1.39,
        0.08,
      );
      for (let i = 0; i < (apple ? 4 : 25); i++) {
        if (apple)
          cylinder(
            g,
            0x101921,
            0,
            0.416,
            sign * (1.14 + i * 0.24),
            0.052,
            0.014,
          );
        else
          box(
            g,
            i % 2 ? 0x444649 : 0x343537,
            0,
            0.425,
            sign * (0.86 + i * 0.048),
            1.17,
            0.028,
            0.022,
            0.009,
          );
      }
    }
    if (apple) {
      box(g, 0x99a2a8, 0, 0.36, 0, 1.7, 0.54, 1.92, 0.25, 0.58);
      box(g, 0x080e17, 0, 0.62, 0, 1.62, 0.17, 1.84, 0.084);
      cylinder(g, 0xbac1c4, 0.89, 0.38, -0.34, 0.16, 0.14).rotation.z =
        Math.PI / 2;
      for (let [i, c] of [0xf6416c, 0x99db42, 0x2dd5ea].entries()) {
        const arc = part(
          g,
          new T.TorusGeometry(0.53 - i * 0.131, 0.051, 9, 46, 4.3 + i * 0.6),
          c,
          0,
          0.724,
          0,
        );
        arc.rotation.x = -Math.PI / 2;
        arc.material.emissive.set(c).multiplyScalar(0.57);
      }
    } else {
      box(g, 0x24272c, 0, 0.29, 0, 1.32, 0.49, 1.75, 0.19, 0.26);
      box(g, 0x151a1e, 0, 0.55, 0, 1.37, 0.17, 1.98, 0.08);
      for (let i = 0; i < 36; i++)
        box(
          g,
          i % 3 ? 0x303437 : 0x434549,
          0,
          0.644,
          i * 0.05 - 0.88,
          1.29,
          0.026,
          0.029,
          0.01,
        );
      box(g, 0x7f8788, 0, 0.65, 0.79, 1.45, 0.11, 0.25, 0.05, 0.6);
    }
  }
  cylinder(g, 0x14191f, 0, 0.03, 0, isTemple ? 0.42 : 0.63, 0.2);
  for (let x of [-0.26, 0.26])
    cylinder(g, x < 0 ? 0x44ff92 : 0x90bcd5, x, -0.081, 0, 0.106, 0.046);
  return g;
}
let state;
function build() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
  const scene = new T.Scene(),
    root = new T.Group(),
    cam = new T.OrthographicCamera(-3, 3, 2, -2, 0.01, 50);
  cam.position.z = 15;
  const key = new T.DirectionalLight(0xfff7eb, 3.1);
  key.position.set(-3, 6, 4);
  scene.add(root, key, new T.HemisphereLight(0xffffff, 0xcbdce4, 1.7));
  const devices = ["Apple Watch", "WHOOP", "Temple"].map(hardware);
  root.add(...devices);
  const tissue = new T.Group();
  root.add(tissue);
  box(tissue, 0xe8ae86, 0, -0.32, 0, 4.65, 0.17, 1.48);
  box(tissue, 0xdb8568, 0, -0.775, 0, 4.65, 0.77, 1.48);
  box(tissue, 0xe9b367, 0, -1.28, 0, 4.65, 0.27, 1.48);
  const vessel = pipe(tissue, 0xa42c3f, 0.123, [
    [-2.3, -0.83, 0.74],
    [-1, -0.73, 0.75],
    [0.2, -0.85, 0.75],
    [2.32, -0.72, 0.74],
  ]);
  pipe(tissue, 0x484e86, 0.069, [
    [-2.3, -1.06, 0.75],
    [0.2, -1.12, 0.75],
    [2.32, -0.97, 0.74],
  ]);
  const beam = pipe(tissue, 0x51eb89, 0.025, [
    [-0.26, 0.72, 0.01],
    [-0.26, -0.16, 0.32],
    [-0.1, -0.68, 0.85],
    [0.26, -0.16, 0.41],
    [0.26, 0.72, 0],
  ]);
  beam.material.emissive.set(0x13b660);
  beam.material.depthTest = false;
  beam.material.transparent = true;
  beam.renderOrder = 3;
  const dots = Array.from({ length: 7 }, () =>
    part(tissue, new T.SphereGeometry(0.06, 15, 11), 0xbaff6a, 0, 0, 0),
  );
  const rings = Array.from({ length: 4 }, () => {
    let a = part(
      tissue,
      new T.TorusGeometry(0.5, 0.031, 10, 48),
      0x6ee1ff,
      0,
      0.13,
      0.2,
    );
    a.material.transparent = true;
    return a;
  });
  let angle = 0,
    drag = 0;
  renderer.domElement.onpointerdown = (e) => {
    renderer.domElement.setPointerCapture(e.pointerId);
    drag = e.clientX;
  };
  renderer.domElement.onpointermove = (e) => {
    if (renderer.domElement.hasPointerCapture(e.pointerId)) {
      angle += (e.clientX - drag) * 0.015;
      drag = e.clientX;
      root.rotation.y = angle;
      renderer.render(scene, cam);
    }
  };
  return {
    renderer,
    scene,
    cam,
    root,
    tissue,
    devices,
    beam,
    vessel,
    dots,
    rings,
    getAngle: () => angle,
  };
}
export function showDevice(id, step, fraction, cut) {
  const host = document.querySelector("#instrument");
  if (!host) return;
  state ??= build();
  let {
    renderer,
    scene,
    cam,
    root,
    tissue,
    devices,
    beam,
    vessel,
    dots,
    rings,
    getAngle,
  } = state;
  const w = host.clientWidth,
    h = host.clientHeight;
  if (!w || !h) return;
  const cacheKey = [id, step, fraction, cut, w, h].join("|");
  if (state.cacheKey === cacheKey && host.contains(renderer.domElement)) return;
  state.cacheKey = cacheKey;
  if (!host.contains(renderer.domElement)) host.prepend(renderer.domElement);
  if (
    renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) ||
    renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h);
  const i = { 12: 0, 13: 1, 22: 2 }[id],
    d = devices[i];
  devices.forEach((m, j) => (m.visible = i === j));
  const motion = (id == 22 && step <= 2) || (id == 13 && step == 3);
  const scale = Math.max(1.97, (2.96 * h) / w);
  Object.assign(cam, {
    left: (-scale * w) / h,
    right: (scale * w) / h,
    top: scale,
    bottom: -scale,
  });
  cam.updateProjectionMatrix();
  d.position.y = cut ? 0.78 : -0.26;
  const pulse = 0.5 + 0.5 * Math.sin(fraction * 12 * Math.PI);
  root.rotation.set(
    cut ? 0.22 : 1.06,
    getAngle() +
      (cut ? -0.34 : -0.51) +
      0.18 * Math.sin(fraction * Math.PI * 2),
    cut ? 0 : -0.24,
  );
  root.position.y = cut ? 0.05 : 0.1;
  tissue.visible = cut;
  beam.visible = !motion;
  vessel.scale.y = 1 + 0.043 * pulse;
  rings.forEach((r, j) => {
    let f = (fraction * 5 + j / 4) % 1;
    r.visible = motion;
    r.scale.setScalar(f * 2);
    r.material.opacity = 1 - f;
  });
  dots.forEach((a, j) => {
    a.material.depthTest = false;
    a.material.transparent = true;
    a.renderOrder = 4;
    a.visible = !motion;
    a.position.copy(
      beam.geometry.parameters.path.getPointAt((fraction * 5 + j / 7) % 1),
    );
    a.material.emissive.set(0x60ff55).multiplyScalar(0.48 + 0.52 * pulse);
  });
  host.lastElementChild.textContent = !cut
    ? "Device exterior · drag to rotate"
    : motion
      ? "Motion sensor · vibration"
      : "Light emitter → tissue → detector";
  renderer.render(scene, cam);
}
