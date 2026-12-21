// Local concept model. Dimensions are illustrative scene units, not an engineering drawing.
window.createChair = function createChair() {
  const T = window.Keldo3D,
    canvas = $("chair3d"),
    panel = $("stage3d");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  const scene = new T.Scene(),
    eye = new T.PerspectiveCamera(35, 1, 0.015, 45);
  const rad = T.MathUtils.degToRad,
    V = T.Vector3;
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(parent, geom, material, x, y, z) {
    const m = new T.Mesh(geom, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function surface(color, roughness = 0.55, metalness = 0.04, extra = {}) {
    return new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  }
  function box(p, m, x, y, z, w, h, d, r = 0.035) {
    return mesh(p, new T.RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
  }
  function round(p, m, x, y, z, r, len, axis = "y") {
    const o = mesh(p, new T.CylinderGeometry(r, r, len, 48), m, x, y, z);
    if (axis === "z") o.rotation.x = Math.PI / 2;
    if (axis === "x") o.rotation.z = Math.PI / 2;
    return o;
  }
  function rail(p, m, a, b, r) {
    const v = new V(...a),
      w = new V(...b),
      mid = v.clone().lerp(w, 0.5);
    const rod = round(p, m, mid.x, mid.y, mid.z, r, v.distanceTo(w));
    rod.quaternion.setFromUnitVectors(new V(0, 1, 0), w.sub(v).normalize());
  }
  function tube(p, m, coords, r, closed = false) {
    const path = new T.CatmullRomCurve3(
      coords.map((v) => new V(...v)),
      closed,
    );
    const o = mesh(p, new T.TubeGeometry(path, closed ? 72 : 32, r, 6, closed), m, 0, 0, 0);
    o.castShadow = false;
    return o;
  }
  const navy = surface(0x294669, 0.8),
    pad = surface(0x355478, 0.8),
    seam = surface(0x597694, 0.76),
    ink = surface(0x101f32, 0.53),
    steel = surface(0x9daec0, 0.3, 0.5),
    light = surface(0xe8edf4, 0.34, 0.14),
    satin = surface(0x64788f, 0.35, 0.5),
    rubber = surface(0x1b2531, 0.9),
    rim = surface(0x26334a, 0.26, 0.4),
    glass = surface(0x071228, 0.18, 0.38),
    blue = surface(0x214a9c, 0.24, 0.18),
    shine = new T.MeshBasicMaterial({ color: 0xbcecff }),
    led = new T.MeshBasicMaterial({ color: 0x44d9ff });
  // A separate section of piping follows each rounded upholstered cushion.
  function cushion(p, m, x, y, z, w, h, d, r) {
    box(p, m, x, y, z, w, h, d, r);
    const a = w / 2 - 0.04,
      b = h / 2 - 0.04,
      k = r * 0.82,
      f = z + d / 2 - 0.036;
    tube(
      p,
      seam,
      [
        [x - a + k, y + b, f],
        [x + a - k, y + b, f],
        [x + a - 0.012, y + b - 0.018, f],
        [x + a, y + b - k, f],
        [x + a, y - b + k, f],
        [x + a - 0.012, y - b + 0.018, f],
        [x + a - k, y - b, f],
        [x - a + k, y - b, f],
        [x - a + 0.012, y - b + 0.018, f],
        [x - a, y - b + k, f],
        [x - a, y + b - k, f],
        [x - a + 0.012, y + b - 0.018, f],
      ],
      0.006,
      true,
    );
  }
  const root = group(scene);
  // Low hospital base, cross-braces, lifting column and four casters.
  box(root, ink, 0, 0.255, 0, 1.72, 0.16, 1.52, 0.075);
  box(root, steel, 0, 0.36, 0, 1.49, 0.1, 1.32, 0.05);
  box(root, satin, 0, 0.57, -0.04, 0.81, 0.41, 0.78, 0.06);
  box(root, ink, 0, 0.745, 0, 1.92, 0.22, 1.62, 0.08);
  for (const side of [-1, 1]) {
    for (const z of [-0.59, 0.59]) {
      const x = side * 0.77;
      round(root, steel, x, 0.207, z, 0.08, 0.115);
      round(root, rubber, x, 0.114, z, 0.114, 0.123, "x");
      round(root, satin, x, 0.114, z, 0.071, 0.134, "x");
      round(root, steel, x, 0.114, z, 0.034, 0.139, "x");
    }
    box(root, navy, side * 0.94, 1.04, -0.02, 0.345, 0.64, 1.64, 0.105);
    box(root, satin, side * 0.94, 1.349, 0, 0.363, 0.058, 1.75, 0.027);
    box(root, pad, side * 0.94, 1.44, 0, 0.393, 0.155, 1.81, 0.073);
    box(root, navy, side * 0.94, 1.428, 0, 0.4, 0.018, 1.8, 0.009);
    round(root, satin, side * 1.11, 0.93, -0.61, 0.123, 0.048, "x");
    round(root, light, side * 1.135, 0.93, -0.61, 0.077, 0.012, "x");
  }
  box(root, pad, 0, 0.954, 0.055, 1.56, 0.28, 1.69, 0.128);
  const back = group(root, 0, 0.96, -0.72);
  box(back, ink, 0, 1.025, -0.14, 1.65, 2.16, 0.19, 0.095);
  cushion(back, navy, 0, 1.055, 0, 1.74, 2.19, 0.36, 0.172);
  cushion(back, pad, 0, 0.84, 0.158, 1.32, 1.29, 0.18, 0.085);
  cushion(back, pad, 0, 1.79, 0.185, 1.46, 0.61, 0.26, 0.125);
  for (const side of [-1, 1]) box(back, navy, 0.738 * side, 0.89, 0.16, 0.215, 1.22, 0.196, 0.096);
  const foot = group(root, 0, 0.864, 0.817);
  box(foot, satin, 0, -0.33, -0.043, 1.34, 0.66, 0.117, 0.05);
  cushion(foot, navy, 0, -0.345, 0.063, 1.52, 0.717, 0.222, 0.105);
  box(foot, pad, 0, -0.64, 0.06, 1.515, 0.09, 0.2, 0.04);

  // C-shaped bracket surrounds the arm pad. The tensioner sits outside the side panel.
  const mount = group(root, -0.944, 1.517, 0.55);
  box(mount, steel, -0.05, 0.023, 0, 0.536, 0.052, 0.186, 0.021);
  box(mount, steel, -0.291, -0.125, 0, 0.054, 0.342, 0.186, 0.022);
  box(mount, steel, -0.226, -0.274, 0, 0.18, 0.05, 0.184, 0.019);
  round(mount, ink, -0.168, -0.186, 0, 0.065, 0.025);
  round(mount, satin, -0.168, -0.254, 0, 0.019, 0.154);
  round(mount, rubber, -0.168, -0.343, 0, 0.059, 0.064);
  round(mount, steel, -0.168, -0.376, 0, 0.039, 0.006);
  round(mount, satin, 0, 0.063, 0, 0.094, 0.05);
  round(mount, light, 0, 0.104, 0, 0.067, 0.052);
  rail(mount, steel, [0, 0.11, 0], [0, 0.322, -0.079], 0.048);
  rail(mount, steel, [0, 0.322, -0.079], [0.035, 0.54, -0.015], 0.048);
  round(mount, satin, 0, 0.322, -0.079, 0.074, 0.128, "x");
  round(mount, light, 0, 0.322, -0.079, 0.052, 0.136, "x");
  tube(
    mount,
    rubber,
    [
      [-0.04, 0.565, -0.106],
      [-0.058, 0.31, -0.136],
      [-0.091, 0.086, -0.081],
      [-0.242, 0.03, -0.132],
      [-0.32, -0.14, -0.134],
      [-0.273, -0.62, -0.35],
      [-0.121, -0.81, -0.74],
    ],
    0.012,
  );
  const swivel = group(mount, 0.035, 0.54, -0.015);
  swivel.rotation.y = 2.52;
  round(swivel, ink, 0, 0, 0, 0.05, 0.133, "x");
  const head = group(swivel);
  // Housing, sealed window, optical rings, reflections and IR illuminators.
  box(head, light, 0, 0.145, 0, 0.495, 0.315, 0.206, 0.091);

  box(head, rim, 0, 0.145, 0.055, 0.454, 0.278, 0.132, 0.065);
  box(head, glass, 0, 0.145, 0.065, 0.426, 0.254, 0.126, 0.062);
  round(head, rim, 0, 0.145, 0.135, 0.098, 0.023, "z");
  round(head, steel, 0, 0.145, 0.148, 0.08, 0.005, "z");
  round(head, ink, 0, 0.145, 0.153, 0.076, 0.01, "z");
  round(head, blue, 0, 0.145, 0.16, 0.062, 0.006, "z");
  round(head, glass, 0, 0.145, 0.165, 0.048, 0.007, "z");
  const lens = mesh(
    head,
    new T.SphereGeometry(0.036, 36, 20),
    surface(0x18256e, 0.08, 0.28),
    0,
    0.145,
    0.167,
  );
  lens.scale.z = 0.35;
  round(head, shine, -0.014, 0.163, 0.178, 0.006, 0.002, "z");
  round(head, shine, -0.006, 0.158, 0.18, 0.0025, 0.002, "z");
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      round(head, rim, side * (0.119 + i * 0.029), 0.145, 0.13, 0.009, 0.005, "z");
      round(head, satin, side * (0.119 + i * 0.029), 0.145, 0.133, 0.0045, 0.002, "z");
    }
  box(head, led, 0, 0.041, 0.13, 0.103, 0.007, 0.004, 0.002);
  round(head, navy, 0, 0.145, -0.104, 0.05, 0.004, "z");
  round(head, light, 0, 0.145, -0.107, 0.04, 0.004, "z");
  box(head, navy, 0, 0.162, -0.109, 0.082, 0.033, 0.004, 0.002);
  round(head, blue, 0, 0.132, -0.113, 0.012, 0.003, "z");
  for (let i = -3; i <= 3; i++) box(head, satin, i * 0.022, 0.066, -0.102, 0.01, 0.018, 0.005, 0.002);

  const beam = group(head, 0, 0.145, 0.18),
    cone = [],
    rays = [];
  const edges = [
    [-0.65, -0.43, 1.52],
    [0.65, -0.43, 1.52],
    [0.65, 0.43, 1.52],
    [-0.65, 0.43, 1.52],
  ];
  edges.forEach((v, i) => {
    const next = edges[(i + 1) % 4];
    cone.push(0, 0, 0, ...v, ...next);
    rays.push(0, 0, 0, ...v, ...v, ...next);
  });
  const geo = (coords) =>
    new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  beam.add(
    new T.Mesh(
      geo(cone),
      new T.MeshBasicMaterial({
        color: 0x238eff,
        transparent: true,
        opacity: 0.145,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  beam.add(
    new T.LineSegments(
      geo(rays),
      new T.LineBasicMaterial({ color: 0x38b7ff, transparent: true, opacity: 0.94 }),
    ),
  );
  beam.visible = false;
  scene.add(new T.HemisphereLight(0xf3faff, 0xc7d7eb, 1.84));
  const key = new T.DirectionalLight(0xfff6e8, 2.15);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, bottom: -3, top: 3, near: 0.1, far: 14 });
  key.shadow.normalBias = 0.012;
  key.shadow.bias = -0.00025;
  scene.add(key);
  const fill = new T.DirectionalLight(0xc9e3ff, 1.65);
  fill.position.set(-3, 3, -4);
  scene.add(fill);
  const floor = mesh(
    scene,
    new T.PlaneGeometry(40, 40),
    new T.ShadowMaterial({ opacity: 0.095, color: 0x25436a }),
    0,
    -0.003,
    0,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  // Soft contact shadow anchors the base even without a dedicated GPU.
  const map = document.createElement("canvas");
  map.width = map.height = 128;
  const ctx = map.getContext("2d"),
    shade = ctx.createRadialGradient(64, 64, 5, 64, 64, 63);
  shade.addColorStop(0, "rgba(18,40,83,.34)");
  shade.addColorStop(1, "rgba(18,40,83,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 128);
  const contact = mesh(
    scene,
    new T.PlaneGeometry(3.55, 3),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(map), transparent: true, depthWrite: false }),
    0,
    0,
    0,
  );
  contact.rotation.x = -Math.PI / 2;
  contact.castShadow = false;

  let yaw,
    elev,
    distance,
    zoom = 1,
    drawPending = false;
  const focus = new V();
  const views = [
    [
      -0.82,
      0.3,
      6.63,
      0,
      1.47,
      -0.17,
      "One unit per chair",
      "The backrest and footrest move together. Watch how the patient’s position would change relative to the fixed mount.",
    ],
    [
      2.24,
      0.35,
      1.39,
      -0.91,
      2.19,
      0.535,
      "See the optics",
      "The central lens faces the patient. Six proposed infrared emitters flank it for dim rooms. Adjust tilt to see the head pivot.",
    ],
    [
      -0.91,
      0.17,
      1.92,
      -1.02,
      1.49,
      0.54,
      "Follow the mount",
      "The proposed bracket grips the armrest. A pivot above the clamp lets the camera tilt independently as the chair reclines.",
    ],
  ];
  const buttons = [...document.querySelectorAll("#views button")];
  function draw() {
    drawPending = false;
    const r = distance * zoom * Math.max(1, 0.98 / eye.aspect);
    eye.position
      .set(Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev))
      .multiplyScalar(r)
      .add(focus);
    eye.lookAt(focus);
    renderer.render(scene, eye);
  }
  function request() {
    if (!drawPending) {
      drawPending = true;
      requestAnimationFrame(draw);
    }
  }
  function choose(i) {
    zoom = 1;
    const v = views[i];
    [yaw, elev, distance] = v;
    focus.set(v[3], v[4], v[5]);
    $("view-title").textContent = v[6];
    $("view-text").textContent = v[7];
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", i === k));
    request();
  }
  function adjust() {
    const amount = +$("recline").value / 100,
      angle = 12 + amount * 42;
    back.rotation.x = -rad(angle);
    foot.rotation.x = -rad(4 + amount * 78);
    head.rotation.x = -rad(+$("aim").value);
    $("angle").textContent = Math.round(angle) + "°";
    $("pitch").textContent = $("aim").value + "°";
    $("recline").setAttribute("aria-valuetext", Math.round(angle) + " degrees");
    $("aim").setAttribute("aria-valuetext", $("aim").value + " degrees");
    request();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    // Frame the subject above the toolbar but let the ground and shadows fill the whole canvas.
    eye.setViewOffset(w, h - 54, 0, 0, w, h);
    renderer.setSize(w, h, false);
    request();
  }
  function magnify(k) {
    zoom = T.MathUtils.clamp(zoom * k, 0.58, 1.55);
    request();
  }
  function rotate(dx, dy) {
    yaw -= dx;
    elev = T.MathUtils.clamp(elev + dy, -0.08, 1.32);
    request();
  }
  function setBeam(on) {
    beam.visible = on;
    $("beam").setAttribute("aria-pressed", on);
    $("beam").textContent = on ? "Hide viewing angle" : "Show viewing angle";
    request();
  }
  function home() {
    $("recline").value = 0;
    $("aim").value = 14;
    setBeam(false);
    adjust();
    choose(0);
  }
  $("recline").oninput = adjust;
  $("aim").oninput = adjust;
  $("home-view").onclick = home;
  $("larger").onclick = () => magnify(0.84);
  $("smaller").onclick = () => magnify(1.19);
  $("beam").onclick = () => {
    if (!beam.visible) {
      choose(0);
      yaw = -1.28;
      elev = 0.34;
    }
    setBeam(!beam.visible);
  };
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (i > 0) setBeam(false);
        choose(i);
      }),
  );
  const touches = new Map();
  function separation() {
    const [a, b] = touches.values();
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  canvas.onpointermove = (e) => {
    const pt = touches.get(e.pointerId);
    if (!pt) return;
    const before = touches.size === 2 ? separation() : 0;
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y;
    pt.x = e.clientX;
    pt.y = e.clientY;
    if (touches.size === 2) magnify(before / separation());
    else if (touches.size === 1) rotate(dx * 0.011, dy * 0.008);
  };
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      (e) => touches.delete(e.pointerId);
  canvas.onkeydown = (e) => {
    const actions = {
      ArrowLeft: () => rotate(-0.17, 0),
      ArrowRight: () => rotate(0.17, 0),
      ArrowDown: () => rotate(0, -0.12),
      ArrowUp: () => rotate(0, 0.12),
      "+": () => magnify(0.84),
      "=": () => magnify(0.84),
      "-": () => magnify(1.19),
      Home: home,
    };
    if (Object.hasOwn(actions, e.key)) {
      e.preventDefault();
      actions[e.key]();
    }
  };
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener("webglcontextrestored", request);
  home();
  resize();
  draw();
  $("placeholder").hidden = true;
  panel.querySelector(".view-tools").hidden = false;
};
