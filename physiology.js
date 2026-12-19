import * as T from "three";
const V = (...p) => new T.Vector3(...p),
  smooth = T.MathUtils.smoothstep;
export function physiology(body, parts, skin, eyes) {
  const identity = new T.Matrix4(),
    motions = new Map(),
    tmp = V(),
    other = V();
  const tubes = new Map();
  for (let n of ["Arm", "Legs", "Blood vessel", "Airway", "Esophagus"])
    for (let m of parts[n])
      tubes.set(m, m.geometry.attributes.position.clone());
  function mapPoint(out, n, pose) {
    const { torso, skull, limbs } = pose;
    const y = out.y,
      x = Math.abs(out.x),
      o = limbs[+(out.x > 0)];
    if (n === "Arm" || n === "Blood vessel") {
      const a = smooth(x, 1.44, 2.08),
        e = 1 - smooth(y, 2.95, 3.82),
        w = 1 - smooth(y, 1.3, 1.96);
      tmp
        .copy(out)
        .applyMatrix4(o.upper)
        .lerp(other.copy(out).applyMatrix4(o.lower), e)
        .lerp(other.copy(out).applyMatrix4(o.hand), w);
      return out.applyMatrix4(torso).lerp(tmp, a);
    }
    if (n === "Legs") {
      tmp.copy(out).applyMatrix4(o.shin);
      return out.applyMatrix4(o.thigh).lerp(tmp, 1 - smooth(y, -3.7, -2.45));
    }
    if (n === "Airway" || n === "Esophagus") {
      other.copy(out).applyMatrix4(skull);
      return out.applyMatrix4(torso).lerp(other, smooth(y, 6.32, 7.32));
    }
    return out.applyMatrix4(motions.get(n) || identity);
  }
  function update(pose) {
    motions.clear();
    for (let [n, ms] of Object.entries(parts)) {
      let move = identity;
      if (pose) {
        if (["Brain", "Nose", "Mouth", "Eyes", "Temple"].includes(n))
          move = pose.skull;
        else if (
          [
            "Heart",
            "Lungs",
            "Aorta",
            "Coronary artery",
            "Cells",
            "Diaphragm",
            "Stomach",
            "Liver",
            "Cavity",
            "Skin",
            "Kidneys",
            "Thyroid",
            "Pancreas",
            "Spleen",
            "Gallbladder",
            "Vessels",
            "Veins",
            "Trachea",
          ].includes(n)
        )
          move = pose.torso;
        else if (n == "Band" || n == "Watch") move = pose.limbs[1].lower;
      }
      motions.set(n, move);
      for (let m of ms) {
        if (tubes.has(m)) {
          const rest = tubes.get(m),
            a = m.geometry.attributes.position;
          if (!pose) a.copy(rest);
          else if (m.visible)
            for (let j = 0; j < a.count; j++) {
              const p = mapPoint(V().fromBufferAttribute(rest, j), n, pose);
              a.setXYZ(j, p.x, p.y, p.z);
            }
          a.needsUpdate = true;
          m.geometry.computeVertexNormals();
          m.geometry.computeBoundingSphere();
        }
        if (n != "_") {
          m.matrixAutoUpdate = !pose;
          m.updateMatrix();
          if (pose) m.matrix.premultiply(move);
        }
      }
    }
  }
  const exit = new T.Group();
  body.add(exit);
  const stream = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        Array.from({ length: 26 }, (_, i) => {
          const t = i / 25;
          return V(0, -0.19 - 0.43 * t - 2.78 * t * t, 1.21 + 3.06 * t);
        }),
      ),
      52,
      0.038,
      10,
      false,
    ),
    new T.MeshPhongMaterial({
      color: 0xf3bd43,
      transparent: true,
      opacity: 0.83,
      shininess: 85,
    }),
  );
  exit.add(stream);
  const fluid = Array.from({ length: 28 }, () => {
    let a = new T.Mesh(
      new T.SphereGeometry(1, 12, 9),
      new T.MeshPhongMaterial({
        color: 0xfffdf1,
        transparent: true,
        depthTest: false,
      }),
    );
    a.renderOrder = 9;
    exit.add(a);
    return a;
  });
  const pulse = new T.Mesh(
    new T.SphereGeometry(0.11, 18, 14),
    new T.MeshBasicMaterial({
      color: 0xffb24f,
      transparent: true,
      depthTest: false,
    }),
  );
  body.add(pulse);
  pulse.renderOrder = 8;
  const shaft = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        V(0, 0.43, 1.06),
        V(0, 0.18, 1.22),
        V(0, -0.19, 1.21),
      ]),
      30,
      0.138,
      20,
    ),
    new T.MeshStandardMaterial({
      color: 0xc98968,
      transparent: true,
      side: T.DoubleSide,
    }),
  );
  const end = new T.Mesh(new T.SphereGeometry(1, 22, 16), shaft.material);
  end.position.set(0, -0.155, 1.21);
  end.scale.set(0.144, 0.147, 0.143);
  const scrotum = new T.Mesh(new T.SphereGeometry(1, 24, 18), shaft.material);
  scrotum.position.set(0, 0.09, 0.94);
  scrotum.scale.set(0.29, 0.31, 0.23);
  for (let m of [shaft, end, scrotum]) {
    body.add(m);
    m.renderOrder = 5;
  }
  function flow(event, current, p, layer, stage) {
    const ur = event == "Urinating",
      repro = event == "Masturbation",
      bath = event == "Bathing";
    const out = current === "Urethra" && (ur || repro);
    shaft.visible = end.visible = scrotum.visible = event !== "Cell";
    shaft.material.opacity = layer && (ur || repro) ? 0.28 : 1;
    exit.visible = out;
    pulse.visible = bath && !!layer;
    if (pulse.visible) {
      pulse.position.set(
        1.88 + 0.16 * Math.cos(4 * Math.PI * p),
        5.87 + 0.28 * Math.sin(4 * Math.PI * p),
        0.72,
      );
      pulse.scale.setScalar(0.6 + 0.45 * Math.sin(p * 12) ** 2);
    }
    if (ur && out) parts.Bladder[0].scale.multiplyScalar(1 - 0.44 * p);
    if (!out) return;
    stream.visible = ur;
    let count = stream.geometry.index.count;
    const start = smooth(p, 0.84, 1),
      finish = smooth(p, 0.12, 0.27);
    stream.geometry.setDrawRange(
      3 * Math.floor((count * start) / 3),
      3 * Math.floor((count * (finish - start)) / 3),
    );
    for (let [i, a] of fluid.entries()) {
      const f = p * 4.7 - i * 0.029;
      a.visible = false;
      if (ur) {
        if (p < 0.12 || p > 0.98) continue;
        let t = (f + 1) % 1;
        a.visible = true;
        a.position.set(0, -0.19 - 0.43 * t - 2.78 * t * t, 1.21 + 3.06 * t);
        a.material.opacity = 1;
        a.material.color.set(0xffdc6c);
        a.material.depthTest = true;
        a.scale.setScalar(0.035);
      } else {
        const t = f - Math.floor(i / 9) * 0.83;
        if (t < 0 || t > 1.45) continue;
        a.visible = true;
        a.material.color.set(0xfffdf4);
        a.material.depthTest = false;
        if (t <= 1)
          a.position.copy(parts.Urethra[0].path.getPointAt(0.28 + 0.72 * t));
        else {
          let u = t - 1;
          a.position.set(
            0.036 * Math.sin(i),
            -0.19 - 0.48 * u - 4 * u * u,
            1.21 + 1.62 * u,
          );
        }
        a.material.opacity = 1 - smooth(t, 1.22, 1.45);
        a.scale.setScalar(0.044);
      }
    }
  }
  return { update, mapPoint, flow };
}
