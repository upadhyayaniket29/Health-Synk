// Individual teaching models, in arbitrary units. All models share the viewer camera.
import * as T from "three";
export function cellModel(name) {
  const group = new T.Group();
  function part(geometry, color, opacity = 1) {
    const m = new T.Mesh(
      geometry,
      new T.MeshPhongMaterial({
        color,
        shininess: 29,
        transparent: opacity < 1,
        opacity,
        depthWrite: opacity === 1,
        side: T.DoubleSide,
      }),
    );
    group.add(m);
    return m;
  }
  function ball(x, y, z, r, h = r, d = r, c = 0x594571, o = 1) {
    const m = part(new T.SphereGeometry(1, 40, 26), c, o);
    m.position.set(x, y, z);
    m.scale.set(r, h, d);
    return m;
  }
  const line = (ps, w, c = 0x287c7a) =>
    part(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(ps.map((v) => new T.Vector3(...v))),
        42,
        w,
        9,
      ),
      c,
    );
  const teal = 0x4caaa0,
    pink = 0xcc7775,
    blue = 0x6598b1,
    amber = 0xf3bd76;
  let key = "Nucleus",
    spot = [0, 0, 0.48];
  if (name == "Red blood cell") {
    let m = ball(0, 0, 0, 1.78, 1.78, 0.78, 0xc42d34),
      v = m.geometry.attributes.position;
    for (let i = 0; i < v.count; i++) {
      let z = v.getZ(i);
      v.setZ(i, z * (0.32 + 1.9 * (1 - z * z)));
    }
    m.geometry.computeVertexNormals();
    m.rotation.x = -0.44;
    m.rotation.y = 0.42;
    key = "Central depression";
    spot = [0.1, 0.1, 0.2];
  } else if (name == "Sperm cell") {
    ball(-0.83, 1.24, 0, 0.36, 0.58, 0.26, blue, 0.7).rotation.z = 0.59;
    ball(-0.81, 1.2, 0, 0.265, 0.39, 0.19).rotation.z = 0.59;
    line(
      [
        [-0.57, 0.83, 0],
        [-0.36, 0.48, 0],
        [-0.17, 0.18, 0],
      ],
      0.102,
      amber,
    );
    line(
      [
        [-0.17, 0.18, 0],
        [0.56, -0.49, 0.12],
        [0.8, -1.33, 0.14],
        [1.36, -2, 0],
      ],
      0.03,
    );
    key = "Flagellum";
    spot = [0.58, -0.53, 0.12];
  } else if (
    ["Neuron", "Astrocyte", "Melanocyte", "Osteocyte", "Macrophage"].includes(
      name,
    )
  ) {
    let neuron = name == "Neuron",
      base = neuron ? 0.84 : 0;
    ball(0, base, 0, 0.63, 0.55, 0.51, teal, 0.66);
    ball(0, base, 0.1, 0.29);
    spot = [0, base, 0.38];
    for (let j = 0; j < 11; j++) {
      let a = (6.28 * j) / 11,
        x = Math.cos(a),
        y = Math.sin(a);
      if (neuron && y < -0.45) continue;
      let l = name == "Macrophage" ? 1.15 : 1.61;
      line(
        [
          [x * 0.4, base + y * 0.4, 0],
          [x * 0.9, base + y * 0.74, 0.2],
          [l * x, base + l * y * 0.8, 0],
        ],
        0.058,
      );
      for (let i of [-1, 1])
        line(
          [
            [x * 0.88, base + y * 0.72, 0.2],
            [x * 1.18 - i * y * 0.26, base + y * 0.92 + i * x * 0.18, 0.15],
            [x * l - i * y * 0.51, base + y * l * 0.82 + i * x * 0.38, 0.25],
          ],
          0.028,
        );
    }
    if (neuron) {
      line(
        [
          [0, 0.5, 0],
          [0.12, -0.6, 0],
          [0, -1.74, 0],
        ],
        0.055,
      );
      for (let j = 0; j < 5; j++)
        ball(
          0.1 * Math.sin(j * 0.75),
          0.1 - j * 0.37,
          0,
          0.115,
          0.157,
          0.115,
          amber,
        );
      for (let x of [-0.5, 0, 0.5])
        line(
          [
            [0, -1.71, 0],
            [x * 0.6, -1.93, 0],
            [x, -2, 0.06],
          ],
          0.023,
        );
      key = "Axon";
      spot = [0.1, -0.59, 0.1];
    }
  } else if (name == "Photoreceptor") {
    ball(0, -0.4, 0, 0.41, 0.72, 0.41, teal, 0.62);
    ball(0, -0.5, 0.08, 0.24);
    for (let j = 0; j < 22; j++)
      ball(0, 0.39 + j * 0.069, 0, 0.26, 0.044, 0.26, blue);
    line(
      [
        [0, -1, 0],
        [0, -1.45, 0],
        [0, -1.88, 0],
      ],
      0.08,
    );
    ball(0, -1.88, 0, 0.32, 0.14, 0.3, pink);
    key = "Outer segment";
    spot = [0, 1.31, 0.26];
  } else if (
    ["Enterocyte", "Goblet cell", "Endothelial cell", "Cardiomyocyte"].includes(
      name,
    )
  ) {
    let flat = name == "Endothelial cell",
      muscle = name == "Cardiomyocyte",
      wide = flat || muscle;
    ball(
      0,
      0,
      0,
      wide ? 1.95 : 0.72,
      flat ? 0.35 : muscle ? 0.59 : 1.55,
      0.65,
      muscle ? pink : teal,
      0.63,
    );
    let y = wide ? 0 : -0.59;
    ball(0, y, 0.24, 0.36, 0.27, 0.33);
    spot = [0, y, 0.54];
    if (muscle)
      for (let i = -8; i <= 8; i++)
        ball(
          i * 0.19,
          0,
          0,
          0.033,
          0.54 * Math.sqrt(1 - (i / 10) ** 2),
          0.64 * Math.sqrt(1 - (i / 10) ** 2),
          0xaf4841,
          0.45,
        );
    if (name == "Enterocyte") {
      for (let i = -8; i <= 8; i++)
        line(
          [
            [i * 0.077, 1.15, 0],
            [i * 0.086, 1.42, 0],
            [i * 0.086, 1.72, 0],
          ],
          0.034,
        );
      key = "Microvilli";
      spot = [0, 1.65, 0];
    }
    if (name == "Goblet cell")
      for (let j = 0; j < 29; j++)
        ball(
          0.48 * Math.sin(j * 9),
          0.2 + (j % 8) * 0.145,
          0.38 * Math.cos(j * 9),
          0.135,
          0.135,
          0.135,
          amber,
        );
  } else {
    let immune = ["B lymphocyte", "T lymphocyte"].includes(name);
    ball(0, 0, 0, 1.56, 1.49, 1.5, name == "Neutrophil" ? blue : teal, 0.43);
    if (name == "Neutrophil") {
      for (let i = -1; i < 2; i++)
        ball(i * 0.62, i * i * 0.46 - 0.21, 0.12, 0.45, 0.45, 0.5);
      key = "Lobed nucleus";
      spot = [0, -0.21, 0.52];
    } else
      ball(
        0,
        0,
        0.09,
        immune ? 1.17 : 0.72,
        immune ? 1.12 : 0.66,
        immune ? 1.1 : 0.63,
      );
    for (let j = 0; j < 83; j++) {
      let a = j * 2.4,
        y = (2 * j) / 83 - 1,
        r = Math.sqrt(1 - y * y),
        dist = immune ? 1.54 : 1.29;
      ball(
        dist * r * Math.cos(a),
        dist * y,
        dist * r * Math.sin(a),
        0.058,
        0.077,
        0.056,
        j % 3 ? amber : blue,
      );
    }
  }
  return { group, key, spot: new T.Vector3(...spot) };
}
