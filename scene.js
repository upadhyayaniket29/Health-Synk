import { createFocus } from "./focus";
import { physiology } from "./physiology";
import { movements } from "./actions";
import { paths, back } from "./muscles";
import { cellModel } from "./cells";
import * as T from "three";
export async function model(host, choose) {
  const scene = new T.Scene(),
    body = new T.Group(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80),
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  scene.add(body);
  camera.position.z = 30;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  host.prepend(renderer.domElement);
  const [verts, idx] = await fetch("./body.json").then((r) => r.json()),
    geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const uniform = {
    cut: { value: 1 },
    brain: { value: 0 },
    pelvis: { value: 0 },
    arm: { value: 0 },
  };
  const skin = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: uniform,
      transparent: true,
      depthWrite: true,
      vertexShader: `varying vec3 n,p;void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 n,p;uniform float cut,brain,pelvis,arm;
    float fade(float a,float b,float d){return 1.-smoothstep(a,b,d);}
    void main(){
      vec3 v=normalize(n);float x=abs(p.x),y=p.y;
      float d=dot(v,normalize(vec3(-.53,.68,.59)));
      float rim=pow(1.-abs(v.z),3.);
      float noise=fract(sin(dot(gl_FragCoord.xy,vec2(13.98,78.23)))*43758.54);
      vec3 c=mix(vec3(.40,.185,.113),vec3(.99,.75,.58),clamp(.41+.61*d,0.,1.));
      c+=vec3(.085,.07,.06)*pow(max(dot(v,normalize(vec3(-.3,.6,1.))),0.),22.)+.12*rim+(noise-.5)*.024;
      if(y>7.){
        float lip=fade(.05,.092,length(vec2(x*.32,y-7.55)))*smoothstep(1.49,1.56,p.z);
        c=mix(c,c*vec3(.93,.59,.64),lip);
        float hair=smoothstep(8.48,8.56,y+.05*x+.04*sin(x*5.)-.29*p.z+.025*noise+.18*max(0.,1.-p.z));
        c=mix(c,vec3(.105,.08,.071)+.08*d+.045*noise,hair);
        float brow=fade(.017,.046,abs(y-8.28+.7*(x-.37)*(x-.37)))*smoothstep(.08,.2,x)*fade(.52,.64,x)*smoothstep(1.24,1.4,p.z);
        c=mix(c,vec3(.145,.09,.07)+.05*noise,.87*brow);
      }
      float neck=fade(.095,.166,x)*smoothstep(5.4,6.,y)*fade(6.8,7.52,y);
      float width=1.1+.23*smoothstep(3.3,5.,y)-.28*smoothstep(5.4,6.2,y);
      float opening=fade(width-.22,width+.07,x)*smoothstep(.45,1.38,y)*fade(5.86,6.37,y+.25*x*x);
      opening=max(opening,neck);
      opening=max(opening,pelvis*fade(.73,1.33,x)*smoothstep(-.36,.21,y)*fade(1.5,2.7,y));
      opening=max(opening,brain*smoothstep(8.12,8.51,y));
      opening=max(opening,arm*smoothstep(1.85,2.25,x)*smoothstep(-.3,.5,y));
      c*=1.-.28*sin(opening*3.14159)*cut;
      if(p.z>.69&&y>1.45&&y<6.3&&x<1.66){
        float core=fade(.56,.84,x)*smoothstep(1.55,2.21,y)*fade(4.15,4.6,y);
        c*=1.-core*(.052*pow(abs(sin(y*4.7)),8.)+.105*fade(0.,.083,x));
        float chest=fade(1.,1.46,x)*smoothstep(4.38,4.9,y)*fade(5.75,6.3,y);
        c*=1.-chest*.15*fade(0.,.1,x)-.12*fade(0.,.085,abs(y-4.68-.18*x*x))*fade(1.06,1.38,x);
        c=mix(c,c*vec3(.66,.47,.43),fade(.067,.117,length(vec2(x-1.01,y-5.04))));
        c*=1.-.27*fade(.019,.084,length(vec2(x,y-2.6)));
      }
      gl_FragColor=vec4(c,1.-opening*cut*.95);
    }`,
    }),
  );
  body.add(skin);
  skin.renderOrder = 4;
  const lining = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x6e382d }),
  );
  body.add(lining);
  let parts = {},
    active = [],
    current,
    targets = [],
    tags = [],
    zoom = 1,
    center = 4.55,
    span = 11,
    time = 0,
    hit = [],
    drag;
  const vec = (p) => new T.Vector3(...p),
    sphere = new T.SphereGeometry(1, 36, 24);
  function add(name, g, p = [0, 0, 0], s = [1, 1, 1]) {
    let m = new T.Mesh(
      g,
      new T.MeshPhongMaterial({
        transparent: true,
        opacity: 0.23,
        color: 0x468eb6,
        depthWrite: false,
        shininess: 45,
      }),
    );
    m.position.set(...p);
    m.scale.set(...s);
    m.userData = { name, s };
    body.add(m);
    (parts[name] ??= []).push(m);
    return m;
  }
  function oval(name, ...a) {
    return add(name, sphere, ...a);
  }
  function tube(name, r, ...points) {
    let path = new T.CatmullRomCurve3(points.map(vec)),
      m = add(
        name,
        new T.TubeGeometry(path, Math.max(32, points.length * 5), r, 12),
      );
    m.path = path;
    return m;
  }
  const light = new T.DirectionalLight(0xfff5e9, 2.05);
  light.position.set(-4, 7, 5);
  scene.add(light, new T.HemisphereLight(0xd5f6ff, 0x966850, 1.45));
  for (let i of [-1, 1]) {
    oval("Brain", [i * 0.28, 8.61, 0.54], [0.365, 0.464, 0.64]);
    for (let k = 0; k < 9; k++)
      tube(
        "Brain",
        0.065,
        ...Array.from({ length: 20 }, (_, j) => {
          let a = j * 0.15;
          return [
            i * (0.079 + k * 0.061 + 0.035 * Math.sin(j * 2 + k)),
            8.56 + (0.49 - 0.012 * (k - 4) ** 2) * Math.sin(a),
            0.51 + 0.66 * Math.cos(a),
          ];
        }),
      );
    oval("Eyes", [i * 0.32, 8.05, 1.38], [0.15, 0.105, 0.11]);
    oval("Lungs", [i * 0.742, 4.98, 0.32], [0.563, 1.13, 0.63]).rotation.z =
      i * 0.18;
    tube(
      "Airway",
      0.08,
      [0, 5.63, 0.55],
      [i * 0.55, 5.22, 0.52],
      [i * 0.97, 4.45, 0.46],
    );
    for (let j = 0; j < 8; j++) {
      let y = 6.03 - j * 0.29,
        r = 1.38 + 0.23 * Math.sin(j * 0.47);
      tube(
        "Ribs",
        0.046,
        [i * 0.14, y, -0.35],
        [i * r * 0.72, y + 0.03, -0.18],
        [i * r, y - 0.28, 0.4],
        [i * r * 0.77, y - 0.51, 1],
        [i * (0.13 + Math.max(j - 4, 0) * 0.27), y - 0.43, 1.18],
      );
    }
    tube(
      "Ribs",
      0.085,
      [0, 5.95, 1],
      [i * 0.92, 6.28, 0.84],
      [i * 1.93, 6.14, 0.27],
    );
    oval("Kidneys", [i * 0.74, 3.44, -0.04], [0.31, 0.52, 0.31]).rotation.z =
      i * 0.24;
    tube(
      "Ureters",
      0.047,
      [i * 0.61, 3.44, 0.1],
      [i * 0.5, 2.1, 0.15],
      [i * 0.2, 1.04, 0.67],
    );
    tube(
      "Legs",
      0.19,
      [i * 0.83, 0.7, 0.15],
      [i * 1.31, -3.58, 0.57],
      [i * 1.88, -7.26, -0.08],
    );
    for (let k = 0; k < 2; k++) {
      let x = k * 0.11;
      tube(
        "Arm",
        0.035,
        [0.15, 5.42, 0.57],
        [i * 1.94, 5.9, 0.45],
        [i * (2.45 + x), 3.28, 0.39],
        [i * (3.01 + x), 1.63, 1.13],
      );
      tube(
        "Pelvic vessels",
        0.04,
        [x, 3.5, 0.08],
        [i * 0.18, 1.85, 0.2],
        [i * 0.64, 1, 0.33],
        [i * 0.36, 0.4, 0.7],
      );
    }
    oval("Skin", [i * 1.98, 5.95, 0.62], [0.42, 0.29, 0.12]);
  }
  for (let j = 0; j < 26; j++)
    oval("Spine", [0, 7 - j * 0.24, -0.32], [0.19, 0.108, 0.19]);
  oval("Nose", [0, 7.86, 1.59], [0.135, 0.14, 0.16]);
  tube("Airway", 0.104, [0, 7.87, 1.52], [0, 7.63, 0.65], [0, 5.59, 0.59]);
  oval("Heart", [0.26, 4.73, 0.97], [0.48, 0.62, 0.42]).rotation.z = 0.54;
  tube(
    "Aorta",
    0.12,
    [0.23, 4.8, 1],
    [0.02, 5.47, 0.94],
    [0.34, 5.61, 0.53],
    [0.18, 4.8, 0.07],
    [0.11, 1.85, 0.08],
  );
  oval("Mouth", [0, 7.51, 1.47], [0.235, 0.071, 0.12]);
  tube(
    "Esophagus",
    0.09,
    [0, 7.51, 1.46],
    [0, 7.42, 0.61],
    [0, 6.84, 0.53],
    [0.07, 4.18, 0.7],
    [0.39, 3.68, 0.81],
  );
  oval("Stomach", [0.67, 3.42, 0.79], [0.436, 0.65, 0.37]).rotation.z = -0.4;
  tube(
    "Stomach",
    0.206,
    [0.65, 3.17, 0.76],
    [0.37, 2.91, 0.79],
    [-0.28, 3, 0.69],
    [-0.5, 2.8, 0.67],
    [-0.34, 2.54, 0.68],
  );
  oval("Liver", [-0.58, 3.55, 0.59], [0.69, 0.46, 0.48]).rotation.z = 0.21;
  let coils = [];
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 12; k++) {
      let x = (k / 11 - 0.5) * 1.26 * (-1) ** j;
      coils.push([
        x,
        2.54 - j * 0.195 + 0.069 * Math.sin(x * 7 + j),
        0.73 + 0.15 * Math.sin(k * 0.72 + j),
      ]);
    }
  tube("Small intestine", 0.112, ...coils, [-0.89, 1.62, 0.74]);
  tube(
    "Large intestine",
    0.164,
    [-0.94, 1.48, 0.77],
    [-1, 2.82, 0.76],
    [-0.69, 2.94, 1],
    [0, 2.76, 1.04],
    [0.98, 2.91, 0.97],
    [1, 1.46, 0.74],
    [0.53, 1.28, 0.62],
    [0, 1.32, 0.29],
  );
  oval("Rectum", [0, 0.93, 0.13], [0.17, 0.43, 0.14]);
  tube("Rectum", 0.088, [0, 1.28, 0.27], [0, 0.79, 0.11], [0, 0.24, 0.31]);
  oval("Bladder", [0, 1, 0.87], [0.39, 0.35, 0.32]);
  oval("Prostate", [0, 0.61, 0.74], [0.19, 0.13, 0.16]);
  tube(
    "Urethra",
    0.054,
    [0, 0.86, 0.83],
    [0, 0.52, 0.75],
    [0, 0.36, 1.12],
    [0, -0.19, 1.21],
  );
  for (let n of ["Watch", "Band"]) {
    let m = add(
      n,
      new T.TorusGeometry(0.36, n == "Band" ? 0.15 : 0.095, 14, 42),
      [2.86, 0.99, 1.46],
    );
    m.rotation.x = 1.99;
    if (n == "Watch")
      add(n, new T.BoxGeometry(0.62, 0.69, 0.16), [2.86, 0.99, 1.85]);
  }
  const sensor = new T.Group();
  body.add(sensor);
  function hardware(g, z, color) {
    let a = new T.Mesh(g, new T.MeshBasicMaterial({ color }));
    a.position.set(2.86, 0.99, z);
    a.renderOrder = 4;
    sensor.add(a);
    return a;
  }
  let face = hardware(new T.BoxGeometry(0.55, 0.61, 0.06), 1.95, 0x07151c);
  let led = hardware(new T.SphereGeometry(0.09, 20, 16), 2.02, 0x4aff9a);
  let wave = hardware(new T.TorusGeometry(0.18, 0.017, 8, 40), 2.03, 0x4aff9a);
  const bead = oval("_", [0, 0, 0], [0.065, 0.065, 0.065]);
  bead.material = new T.MeshBasicMaterial({ color: 0xfff5bd });
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  let ctx = cv.getContext("2d"),
    gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "#ff8739");
  gr.addColorStop(1, "#ff660000");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  let glow = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(cv),
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  body.add(glow);
  glow.renderOrder = 5;
  oval("Cavity", [0, 4.83, -0.23], [1.265, 1.53, 0.29]);
  oval("Cavity", [0, 2.6, -0.24], [1.23, 1.92, 0.29]);
  for (let sign of [-1, 1]) {
    tube(
      "Vessels",
      0.058,
      [0.22, 5.3, 0.84],
      [0.18 * sign, 5.8, 0.77],
      [1.36 * sign, 5.96, 0.54],
    );
    tube(
      "Veins",
      0.061,
      [-0.14, 4.97, 1.04],
      [-0.18, 5.59, 0.99],
      [1.04 * sign, 6.02, 0.58],
    );
    tube(
      "Vessels",
      0.04,
      [0.14 * sign, 5.76, 0.69],
      [0.13 * sign, 6.34, 0.74],
      [0.18 * sign, 6.92, 0.62],
    );
    oval("Thyroid", [0.128 * sign, 6.45, 0.89], [0.092, 0.182, 0.07]);
  }
  for (let j = 0; j < 10; j++) {
    const ring = add("Trachea", new T.TorusGeometry(0.109, 0.019, 9, 24), [
      0,
      5.65 + j * 0.084,
      0.74,
    ]);
    ring.rotation.x = Math.PI / 2;
  }
  oval("Spleen", [1.06, 3.64, 0.48], [0.226, 0.422, 0.27]).rotation.z = 0.24;
  oval("Gallbladder", [-0.53, 3.24, 1.011], [0.085, 0.214, 0.077]).rotation.z =
    -0.83;
  oval("Pancreas", [0.03, 3.16, 0.48], [0.68, 0.15, 0.19]).rotation.z = 0.16;
  const colors = {
    Veins: 0x38597d,
    Vessels: 0xad3530,
    Thyroid: 0xba4c3f,
    Trachea: 0xecbe9c,
    Spleen: 0x853750,
    Gallbladder: 0x709438,
    Pancreas: 0xdfaa66,
    Cavity: 0x823b32,
    Lungs: 0xd58379,
    Heart: 0xa82a2b,
    Aorta: 0xab2927,
    Airway: 0xd3a48b,
    Esophagus: 0xb75542,
    Liver: 0x89382b,
    Stomach: 0xe4816b,
    "Small intestine": 0xdc8669,
    "Large intestine": 0xb75948,
    Rectum: 0xa95949,
    Kidneys: 0x943e36,
    Bladder: 0xd99370,
    Brain: 0xcf8d7d,
    Arm: 0xb43429,
    Legs: 0xb0493a,
    Watch: 0x243339,
    Band: 0x23343a,
    Diaphragm: 0xad5946,
    "Coronary artery": 0xe5af78,
    Skin: 0xd88b62,
    "Blood vessel": 0x9f2124,
    Prostate: 0xcb8063,
    Testes: 0xe6ad83,
    Cells: 0x8a4766,
  };
  for (let [name, [a, b, c, width]] of Object.entries(paths)) {
    for (let sign of [-1, 1]) {
      const curve = new T.QuadraticBezierCurve3(
        ...[a, b, c].map(([x, y, z]) => vec([sign * x, y, z])),
      );
      let g = new T.TubeGeometry(curve, 36, width, 24),
        v = g.attributes.position;
      for (let j = 0; j < v.count; j++) {
        let t = Math.floor(j / 25) / 36,
          mid = curve.getPointAt(t),
          r = 0.105 + 0.895 * Math.pow(Math.sin(t * Math.PI), 0.66);
        let q = new T.Vector3()
          .fromBufferAttribute(v, j)
          .sub(mid)
          .multiplyScalar(r);
        q.z *= 0.52;
        q.add(mid);
        v.setXYZ(j, q.x, q.y, q.z);
      }
      g.computeVertexNormals();
      let m = add(name, g);
      m.path = curve;
      colors[name] = 0xbb4335;
    }
  }
  function sculpt(mesh, fn) {
    let g = (mesh.geometry = mesh.geometry.clone()),
      a = g.attributes.position;
    for (let j = 0; j < a.count; j++)
      a.setXYZ(j, ...fn(a.getX(j), a.getY(j), a.getZ(j)));
    g.computeVertexNormals();
  }
  for (let [i, m] of parts.Lungs.entries())
    sculpt(m, (x, y, z) => [
      x * (1 - 0.42 * y),
      y + 0.28 * x * (i ? 1 : -1) * y,
      z * (1 - 0.27 * y),
    ]);
  sculpt(parts.Heart[0], (x, y, z) => [x * (1 + 0.38 * y), y, z]);
  sculpt(parts.Liver[0], (x, y, z) => [
    x * 1.08,
    y * (1 - 0.38 * x) + 0.06 * Math.sin(4 * x),
    z,
  ]);
  sculpt(parts.Stomach[0], (x, y, z) => [x + 0.22 * Math.cos(3 * y), y, z]);
  const colon = parts["Large intestine"][0].path;
  for (let i = 0; i <= 33; i++) {
    const a = colon.getPointAt(i / 33);
    oval("Large intestine", a.toArray(), [0.19, 0.19, 0.196]);
  }
  for (let i of [-1, 1]) {
    oval("Testes", [i * 0.19, 0.035, 0.68], [0.134, 0.19, 0.115]);
    tube(
      "Vas deferens",
      0.035,
      [i * 0.19, 0.05, 0.68],
      [i * 0.41, 0.65, 0.67],
      [i * 0.47, 1.26, 0.54],
      [i * 0.18, 1.17, 0.39],
      [i * 0.081, 0.63, 0.74],
    );
    oval(
      "Seminal vesicles",
      [i * 0.16, 0.85, 0.45],
      [0.085, 0.21, 0.095],
    ).rotation.z = -i * 0.35;
    oval("Heart", [0.2 + i * 0.225, 5.05, 1.04], [0.225, 0.195, 0.225]);
    tube(
      "Diaphragm",
      0.075,
      [0, 3.94, 0.56],
      [i * 0.68, 4.12, 0.64],
      [i * 1.35, 3.82, 0.5],
    );
    for (let j = 0; j < 5; j++) {
      let y = 5.58 - j * 0.28;
      tube(
        "Lungs",
        0.012,
        [i * 0.68, y + 0.08, 0.94],
        [i * 0.86, y, 0.98],
        [i * 1.04, y - 0.24, 0.96],
      );
    }
  }
  tube(
    "Coronary artery",
    0.035,
    [-0.12, 5.08, 1.25],
    [0.12, 4.94, 1.42],
    [0.27, 4.68, 1.41],
    [0.47, 4.36, 1.27],
  );
  tube(
    "Coronary artery",
    0.02,
    [0.24, 4.77, 1.41],
    [0.48, 4.74, 1.36],
    [0.62, 4.56, 1.27],
  );
  tube(
    "Blood vessel",
    0.056,
    [2.49, 3, 0.53],
    [2.62, 2.48, 0.92],
    [2.77, 1.64, 1.22],
  );
  for (let i = 0; i < 17; i++)
    oval(
      "Cells",
      [
        0.69 + 0.16 * Math.cos(i * 2.4) * Math.sqrt(i / 12),
        4.94 + 0.15 * Math.sin(i * 2.4) * Math.sqrt(i / 12),
        1.14 + i * 0.005,
      ],
      [0.076, 0.084, 0.081],
    );
  const eyes = [];
  for (let i of [-1, 1]) {
    for (let [z, r, c] of [
      [1.284, 0.164, 0xefe4d9],
      [1.445, 0.066, 0x422c25],
      [1.458, 0.032, 0x110f0d],
    ]) {
      let o = new T.Mesh(sphere, new T.MeshPhongMaterial({ color: c }));
      o.position.set(i * 0.334, 8.15 + (r == 0.164 ? 0 : 0.026), z);
      o.scale.set(r, r * 0.84, r == 0.164 ? r : 0.024);
      body.add(o);
      eyes.push(o);
    }
  }
  oval("Temple", [-0.72, 8.22, 1.04], [0.08, 0.2, 0.11]);
  const food = new T.Group();
  body.add(food);
  for (let j = 0; j < 14; j++) {
    const f = new T.Mesh(
      new T.DodecahedronGeometry(j ? 0.044 : 0.104, 0),
      new T.MeshPhongMaterial({
        color: [0xffb022, 0xf49319, 0xffdd63][j % 3],
        depthTest: false,
        transparent: true,
      }),
    );
    f.position.set(
      0.085 * Math.sin(j * 7),
      0.091 * Math.cos(j * 3),
      0.07 * Math.sin(j * 3),
    );
    f.renderOrder = 9;
    food.add(f);
  }
  const bubbles = [];
  for (let i = 0; i < 13; i++) {
    const a = new T.Mesh(
      sphere,
      new T.MeshPhongMaterial({
        color: 0x79c6ce,
        transparent: true,
        opacity: 0.78,
        depthTest: false,
      }),
    );
    a.renderOrder = 7;
    body.add(a);
    bubbles.push(a);
  }
  let event = "",
    layer = 1,
    stepIndex = 0;
  function reveal() {
    uniform.cut.value = paths[current] ? 0 : layer;
    for (const [n, ms] of Object.entries(parts))
      if (n != "_") for (let m of ms) m.visible = !!layer && !!m.allowed;
    sensor.visible =
      !acting &&
      !!layer &&
      (active.includes("Band") || active.includes("Watch"));
    uniform.brain.value = +(current == "Brain");
    uniform.pelvis.value =
      +active.some((n) =>
        [
          "Testes",
          "Bladder",
          "Rectum",
          "Seminal vesicles",
          "Prostate",
          "Vas deferens",
          "Urethra",
        ].includes(n),
      ) * (current == "Rectum" || !active.includes("Mouth") ? 1 : 0);
    uniform.arm.value = active.includes("Legs")
      ? 0.55
      : active.includes("Arm") || active.includes("Blood vessel")
        ? 0.19
        : 0;
  }
  const act = movements(skin, eyes, body, camera),
    rig = physiology(body, parts, skin, eyes);
  let yaw = 0,
    pose = null,
    phase = 0;
  const viewPoint = (n, m) => {
    if (pose && ["Watch", "Band"].includes(n))
      return pose.band.localToWorld(new T.Vector3()).project(camera);
    if (
      pose &&
      m.path &&
      ["Airway", "Esophagus", "Legs", "Arm", "Blood vessel"].includes(n)
    )
      return body
        .localToWorld(rig.mapPoint(m.path.getPointAt(0.47), n, pose))
        .project(camera);
    return project(m);
  };
  const canvasPattern = document.createElement("canvas");
  canvasPattern.width = canvasPattern.height = 256;
  const ctxPattern = canvasPattern.getContext("2d");
  ctxPattern.fillStyle = "#faece4";
  ctxPattern.fillRect(0, 0, 256, 256);
  let seed = 24;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let j = 0; j < 10500; j++) {
    ctxPattern.fillStyle = random() < 0.5 ? "#ac55422b" : "#fffaf038";
    ctxPattern.beginPath();
    ctxPattern.arc(random() * 256, random() * 256, random() * 2, 0, 7);
    ctxPattern.fill();
  }
  function branch(x, y, angle, len, size) {
    if (size < 0.18) return;
    ctxPattern.strokeStyle = "#95383764";
    ctxPattern.lineWidth = size;
    ctxPattern.beginPath();
    ctxPattern.moveTo(x, y);
    for (let n = 0; n < 4; n++) {
      angle += random() * 0.57 - 0.285;
      x += Math.cos(angle) * len * 0.25;
      y += Math.sin(angle) * len * 0.25;
      ctxPattern.lineTo(x, y);
    }
    ctxPattern.stroke();
    branch(x, y, angle + 0.54, len * 0.78, size * 0.67);
    branch(x, y, angle - 0.54, len * 0.79, size * 0.64);
  }
  for (let k = 0; k < 9; k++)
    branch(256 * random(), 256 * random(), random() * 6.28, 34, 1.32);
  const pattern = new T.CanvasTexture(canvasPattern);
  for (let name of [
    "Lungs",
    "Heart",
    "Liver",
    "Stomach",
    "Large intestine",
    "Small intestine",
    "Brain",
    "Kidneys",
  ]) {
    for (let m of parts[name]) {
      m.material.map = pattern;
      m.material.bumpMap = pattern;
      m.material.bumpScale = 0.022;
    }
  }
  const renderFocus = createFocus(parts, colors);
  let micro,
    acting = false,
    panBase = 4.64;
  function select(names, index, reset, title, cell, action) {
    phase = action;
    acting = title !== "Atlas";
    if (!acting) {
      rig.update(null);
      pose = null;
    }
    if (micro) {
      body.remove(micro.group);
      micro.group.children.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
      micro = null;
    }
    if (cell) {
      micro = cellModel(cell);
      body.add(micro.group);
    }
    for (let c of body.children) c.visible = micro ? c === micro.group : true;
    if (!acting) act.restore();
    lining.visible = skin.visible = !micro;

    stepIndex = index;
    event = title;
    cache = "";
    current = names[index];
    active = [...new Set(names)];
    reveal();
    if (reset) {
      zoom = 1;
      yaw = 0;
      span = names.includes("Legs") ? 19 : 10.6;
      center = span == 19 ? 0.55 : 4.64;
    }
    if (paths[current]) {
      const y = paths[current][1][1];
      span = y < 1 ? 11 : 10.6;
      center = y < 1 ? -3.2 : 4.64;
      yaw = back.includes(current) ? Math.PI : 0;
    }
    if (micro) {
      span = 6.3;
      center = 0;
    }
    const close =
      (title == "Masturbation" && current != "Brain") ||
      (title == "Atlas" &&
        [
          "Testes",
          "Seminal vesicles",
          "Prostate",
          "Urethra",
          "Vas deferens",
        ].includes(current));
    if (!acting && close) {
      span = close ? 3.7 : 10.6;
      center = close ? 0.86 : 4.64;
      zoom = 1;
    }
    sensor.visible =
      !acting &&
      !!layer &&
      (active.includes("Watch") || active.includes("Band"));
    face.visible = active.includes("Watch");
    targets = [];
    for (let [name, ms] of Object.entries(parts))
      if (name != "_")
        for (let m of ms) {
          m.scale.set(...m.userData.s);
          let on = active.includes(name),
            hot = current == name;
          m.visible =
            on ||
            [
              "Cavity",
              "Vessels",
              "Veins",
              "Trachea",
              "Thyroid",
              "Gallbladder",
              "Pancreas",
              "Spleen",
              "Lungs",
              "Heart",
              "Coronary artery",
              "Aorta",
              "Esophagus",
              "Liver",
              "Stomach",
              "Small intestine",
              "Large intestine",
              "Rectum",
              "Airway",
              "Kidneys",
            ].includes(name);
          if (paths[current]) m.visible = on;
          if (acting && ["Watch", "Band", "Temple"].includes(name))
            m.visible = false;
          if (acting && name === "Brain" && current !== "Brain")
            m.visible = false;
          if (["Nose", "Eyes", "Skin", "Mouth"].includes(name))
            m.visible = false;
          if ((active.includes("Testes") || close) && ["Rectum"].includes(name))
            m.visible = false;
          let dim =
            (!on &&
              active.includes("Kidneys") &&
              [
                "Liver",
                "Stomach",
                "Small intestine",
                "Large intestine",
                "Rectum",
              ].includes(name)) ||
            (!on && active.includes("Testes") && ["Rectum"].includes(name));
          const mat = m.material;
          m.renderOrder = paths[name] ? 6 : dim ? 1 : on ? 3 : 2;
          mat.depthTest = !paths[name];
          mat.depthWrite = !dim;
          mat.opacity = dim ? 0.13 : 1;
          mat.shininess = 24;
          mat.specular.set(0x342221);
          mat.color.set(colors[name] || 0xe1b69a);
          mat.emissive.set(hot ? 0x441b06 : 0x130505);
          m.allowed = m.visible;
          m.visible = !micro && !!layer && m.allowed;
          if (
            m.allowed &&
            !dim &&
            !["Cavity", "Trachea", "Vessels", "Veins", "Cells"].includes(name)
          )
            targets.push(m);
        }
    if (acting && reset) {
      center = panBase = 4.64;
      yaw = 0;
      zoom = 1;
    }
    tags.forEach((t) => t.remove());
    tags = active.map((n) => {
      let t = document.createElement("button");
      t.className = "tag " + (n == current ? "hot" : "");
      t.textContent = n;
      t.onclick = () => choose(n);
      t.hidden = !!acting;
      host.append(t);
      return t;
    });
  }
  function project(m) {
    let p = m.path ? m.path.getPointAt(0.47) : new T.Vector3();
    return m.localToWorld(p).project(camera);
  }
  const focusPoint = new T.Vector3();
  let cache = "";
  function frame(dt, position) {
    let key = [
      host.clientWidth,
      host.clientHeight,
      position,
      yaw,
      zoom,
      center,
      active.join(),
      current,
    ].join("|");
    if (cache === key) return;
    cache = key;
    time = position;
    let w = host.clientWidth,
      h = host.clientHeight;
    if (
      w != renderer.domElement.clientWidth ||
      h != renderer.domElement.clientHeight
    )
      renderer.setSize(w, h);
    if (acting) {
      pose = act(
        event,
        Math.min(0.9999, time / 8000),
        yaw,
        center - panBase,
        zoom,
        w / h,
        phase,
        layer,
        current,
      );
    } else {
      body.rotation.y = yaw;
      let size = micro
        ? Math.max(6.3, (5.9 * h) / w) / zoom
        : Math.max(span, ((span < 5 ? 3.25 : 7.6) * h) / w) / zoom;
      Object.assign(camera, {
        left: (-size * w) / h / 2,
        right: (size * w) / h / 2,
        top: size / 2,
        bottom: -size / 2,
      });
      camera.position.y = center;
      camera.updateProjectionMatrix();
    }
    if (micro) {
      rig.flow("Cell", "", 0, 0, 0);
      food.visible = bead.visible = glow.visible = false;
      bubbles.forEach((b) => (b.visible = false));
      renderer.render(scene, camera);
      let q = micro.group.localToWorld(micro.spot.clone()).project(camera);
      tags[0].textContent = micro.key;
      tags[0].style.cssText =
        "left:10px;top:" +
        ((1 - q.y) * h) / 2 +
        "px;--line:" +
        (((1 + q.x) * w) / 2 - 10) +
        "px";
      return;
    }
    let p = Math.min(0.99999, time / 8000),
      items = parts[current],
      m = items[0];
    wave.scale.setScalar(0.56 + (time % 900) / 1050);
    led.scale.setScalar(0.85 + 0.26 * Math.cos(time * 0.012));
    for (let n of [
      "Heart",
      "Lungs",
      "Stomach",
      "Cells",
      "Bladder",
      "Diaphragm",
    ])
      for (let a of parts[n]) {
        let k =
          n == "Heart"
            ? 1 + 0.05 * Math.sin(time * 0.006)
            : n == "Lungs"
              ? 1 + 0.025 * Math.sin(time * 0.0016)
              : n == current && n == "Cells"
                ? 0.3 + p
                : n == current && n == "Bladder"
                  ? 0.7 + 0.3 * p
                  : n == "Stomach" && n == current
                    ? 1 +
                      0.04 * Math.cos(time * 0.006) +
                      (event == "Bloating" ? 0.19 * p : 0)
                    : 1;
        a.scale.set(...a.userData.s).multiplyScalar(a.path ? 1 : k);
        if (n == "Diaphragm")
          a.position.y =
            current == n
              ? -0.23 * Math.pow(Math.max(0, Math.sin(time * 0.004)), 6)
              : 0;
      }
    if (!acting)
      for (let a of eyes)
        a.scale.y =
          a.scale.x *
          (a.scale.x > 0.1 ? 0.4 : 0.89) *
          (current == "Eyes"
            ? 1 - 0.98 * Math.pow(Math.max(0, Math.cos(time * 0.004)), 12)
            : 1);
    if (paths[current]) p = 0.5;
    if (current == "Airway") {
      m = items[2];
      p = 1 - p;
    }
    if (current == "Rectum") m = items[1];
    if (current == "Ureters" && event == "Urinating") m = items[0];
    if (current == "Coronary artery" && event == "Heart attack") m = items[0];
    if (current == "Brain") {
      m = items[1 + Math.floor(p * 8)];
      p = (p * 8) % 1;
    }
    if (
      (sensor.visible || active.includes("Watch") || active.includes("Band")) &&
      current == "Arm"
    )
      m = items[2];
    if (["Vomiting", "Acid reflux"].includes(event) && current == "Esophagus")
      p = event == "Acid reflux" ? 1 - 0.47 * p : 1 - p;
    if (event == "Heart attack" && current == "Coronary artery")
      p = Math.min(p * 2, 0.43);
    if (current == "Urethra" && event == "Masturbation") p = 0.32 + 0.68 * p;
    let pt = m.path ? m.path.getPointAt(p) : m.position.clone();
    if (current == "Nose" && event == "Breathing")
      pt = parts.Airway[2].path.getPointAt(p);
    if (current == "Heart" && event == "Heartbeat")
      pt.y += 0.25 * Math.sin(p * Math.PI * 12);
    if (current == "Airway" && event == "Sneezing")
      pt = items[2].path.getPointAt(Math.max(0, p * 1.8 - 0.8));
    if (current == "Arm" && event == "Studying") pt = m.path.getPointAt(p);
    if (current == "Prostate" && event == "Masturbation")
      pt.set(-0.09 + 0.09 * p, 0.7 - 0.08 * p, 0.75);
    if (current == "Mouth" && event == "Eating food")
      pt.set(
        0.07 * Math.sin(32 * p),
        7.54 + 0.045 * Math.sin(38 * p),
        1.58 - 0.14 * p,
      );
    if (current == "Stomach" && event == "Eating food") {
      if (p < 0.6)
        pt.set(
          0.39 + 0.3 * Math.sin(p * 5) + 0.09 * Math.sin(p * 32),
          3.68 - 0.85 * p + 0.08 * Math.sin(p * 23),
          1.15,
        );
      else pt = items[1].path.getPointAt((p - 0.6) / 0.4);
    }
    if (current == "Stomach" && event == "Vomiting")
      pt.lerp(new T.Vector3(0.39, 3.68, 0.81), p);
    if (current == "Blood vessel" && event == "Bleeding")
      pt = m.path.getPointAt(Math.min(0.5, p));
    bubbles.forEach((a, i) => {
      let f = (p + i / 13) % 1;
      a.visible = !!layer;
      a.scale.setScalar(0.033 + 0.023 * Math.sin(i * 13) ** 2);
      a.material.color.set(0x79c6ce);
      if (event == "Bloating" || event == "Passing gas") {
        a.position.copy(
          m.path
            ? m.path.getPointAt(
                event == "Passing gas" ? Math.min(1, p + i * 0.008) : f,
              )
            : pt,
        );
        a.position.x += 0.12 * Math.cos(i * 11 + p * 6);
        a.position.y += 0.123 * Math.sin(i * 12 + p * 5);
        if (current == "Rectum") a.scale.multiplyScalar(1 - p ** 5);
      } else if (event == "Breathing" && current == "Lungs") {
        a.position.set(
          (i % 2 ? 1 : -1) * (0.42 + f * 0.58),
          5.5 - f * 1.05 + 0.12 * Math.sin(i),
          0.8,
        );
      } else if (event == "Sneezing" && current == "Airway") {
        let u = Math.max(0, (0.44 - p) * 2.2);
        a.position.set(u * Math.sin(i) * 0.84, 7.85 - u * i * 0.066, 1.72 + u);
        a.scale.multiplyScalar(1 - u);
      } else if (event == "Bleeding" && current == "Blood vessel") {
        a.material.color.set(stepIndex == 0 ? 0xa32323 : 0xffc78a);
        a.position.copy(pt);
        a.position.x += 0.075 * Math.cos(i * 4);
        a.position.y += stepIndex == 0 ? -f * 0.53 : 0.08 * Math.sin(i * 12);
        a.scale.multiplyScalar(stepIndex == 0 ? 1 : p);
      } else if (event == "Masturbation" && current == "Seminal vesicles") {
        a.material.color.set(0xffe4a3);
        a.position.set(
          (i % 2 ? 1 : -1) * (0.17 - 0.1 * f),
          0.95 - 0.31 * f,
          0.48 + 0.25 * f,
        );
        a.scale.multiplyScalar(0.45);
      } else a.visible = false;
    });
    focusPoint.copy(pt);
    food.visible = event == "Eating food" && layer > 0;
    food.position.copy(pt);
    food.rotation.z = p * 7;
    food.scale.setScalar(
      (current == "Mouth" ? 1.24 - 0.56 * p : 0.66) *
        (current == "Rectum" ? 1 - p ** 6 : 1),
    );
    bead.visible = !food.visible && layer > 0;
    bead.material.depthTest = false;
    bead.material.transparent = true;
    bead.renderOrder = 8;
    if (current == "Urethra" && event == "Masturbation")
      bead.scale.setScalar(0.05);
    bead.position.copy(pt);
    bead.material.color.set(
      event == "Bleeding" || event == "Heart attack" ? 0xba1626 : 0xffed9d,
    );
    bead.scale.setScalar(current == "Blood vessel" ? 0.14 - 0.09 * p : 0.073);
    if (current == "Urethra") bead.scale.multiplyScalar(1 - p ** 8);
    glow.visible = layer > 0;
    glow.material.depthTest = false;
    glow.position.copy(pt);
    glow.scale.setScalar(0.46 + 0.09 * Math.sin(time * 0.005));
    if (acting) {
      rig.update(pose);
      for (let o of [bead, glow, food, ...bubbles])
        if (o.visible) rig.mapPoint(o.position, current, pose);
      if (phase === 0 && event !== "Cancer")
        bead.visible = glow.visible = food.visible = false;
      if (["Watch", "Band", "Temple"].includes(current))
        bead.visible = glow.visible = false;
      if (current === "Urethra") bead.visible = glow.visible = false;
    }
    rig.flow(event, current, Math.min(1, time / 8000), layer, phase);
    renderer.render(scene, camera);
    let last = [-30, -30];
    const points = tags
      .map((t, i) => {
        let n = active[i],
          q = viewPoint(
            n,
            parts[n][
              n == "Airway" ||
              (n == "Arm" && ["WHOOP", "Apple Watch"].includes(event))
                ? 2
                : 0
            ],
          );
        return { n, t, x: ((1 + q.x) * w) / 2, y: ((1 - q.y) * h) / 2, i };
      })
      .sort((a, b) => a.y - b.y);
    for (let { n, t, x, y, i } of points) {
      let side = +(i % 2 === 1);
      if (n == "Stomach" || n == "Large intestine") side = 1;
      if (n === "Heart" && (event === "Apple Watch" || event === "WHOOP"))
        side = 1;
      if (
        n == "Small intestine" ||
        n == "Rectum" ||
        n == "Watch" ||
        n == "Band"
      )
        side = 0;
      if (n == "Rectum" && active.includes("Mouth")) side = 1;
      if (
        (event == "Masturbation" ||
          event == "Sleeping" ||
          event == "Blinking") &&
        n != current
      ) {
        t.hidden = true;
        continue;
      }
      if (n == "Blood vessel" || n == "Arm" || n == "Watch" || n == "Band")
        side = 0;
      if (event === "Temple" && n === "Temple") side = 0;
      if (n == "Arm" && ["WHOOP", "Apple Watch"].includes(event)) side = 1;
      if (n == "Watch" || n == "Band") side = 0;
      let top = Math.max(last[side] + 37, y);
      last[side] = top;
      t.classList.toggle("right", !!side);
      t.style.cssText =
        "top:" +
        top +
        "px;" +
        (side ? "right" : "left") +
        ":10px;--line:" +
        Math.abs(x - (side ? w - 10 : 10)) +
        "px";
      t.hidden =
        (layer == 0 && !["Temple", "Watch", "Band"].includes(n)) ||
        y < 0 ||
        top > h - 10 ||
        x < 0 ||
        x > w ||
        (w < 435 && n != current && active.length > 3 && i > 2);
    }
  }
  let canvas = renderer.domElement,
    ray = new T.Raycaster();
  function pick(e) {
    let r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - r.left)) / r.width - 1,
        y: 1 - (2 * (e.clientY - r.top)) / r.height,
      },
      camera,
    );
    hit =
      layer &&
      ray
        .intersectObjects(targets, false)
        .sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0]?.object
        .userData.name;
    canvas.title = hit || "Drag to rotate";
    canvas.style.cursor = hit ? "pointer" : "grab";
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, center];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return pick(e);
    yaw = drag[2] + (e.clientX - drag[0]) * 0.011;
    center = T.MathUtils.clamp(
      drag[3] + ((e.clientY - drag[1]) * camera.top * 2) / host.clientHeight,
      -5,
      8,
    );
  };
  canvas.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6) {
      pick(e);
      if (hit) choose(hit);
    }
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  return {
    select,
    focus: () =>
      renderFocus(event, current, phase, Math.min(1, time / 8000), focusPoint),
    frame,
    layer: (k) => {
      layer = k;
      cache = "";
      reveal();
    },
    scale: (k) => {
      if (!k) {
        zoom = 1;
        center = acting
          ? panBase
          : paths[current] && paths[current][1][1] < 1
            ? -3.2
            : micro
              ? 0
              : span == 19
                ? 0.55
                : span < 5
                  ? 0.86
                  : 4.64;
        yaw = back.includes(current) ? Math.PI : 0;
      } else zoom = T.MathUtils.clamp(zoom * k, 0.55, 3);
    },
  };
}
