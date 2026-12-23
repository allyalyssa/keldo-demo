// The recliner is a stand-in. The Keldo unit is the real CAD geometry, loaded from keldo-unit.js.
window.createChair = function createChair() {
  const cad = Uint8Array.from(atob(window.KELDO_UNIT), (c) => c.charCodeAt(0)).buffer;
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
    box(root, navy, side * 0.885, 1.04, -0.02, 0.2, 0.64, 1.64, 0.09);
    box(root, satin, side * 0.885, 1.349, 0, 0.21, 0.058, 1.75, 0.027);
    box(root, pad, side * 0.94, 1.44, 0, 0.393, 0.155, 1.81, 0.073);
    box(root, navy, side * 0.94, 1.428, 0, 0.4, 0.018, 1.8, 0.009);
    round(root, satin, side * 0.99, 0.93, -0.61, 0.123, 0.048, "x");
    round(root, light, side * 1.015, 0.93, -0.61, 0.077, 0.012, "x");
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

  // Millimeters to scene units. The clamp hangs off the outside of the patient's right armrest.
  const MM = 0.0031,
    EYE = { y: 2, z: 15 },
    JOINT = -40;
  const unit = group(scene, -0.955, 1.517 + 127 * MM, 0.62);
  unit.scale.setScalar(MM);
  const swivel = group(unit, 0, JOINT, 0);
  swivel.rotation.y = 2.52;
  const head = group(swivel),
    shell = group(head, 0, -JOINT, 0),
    lid = group(shell, 0, EYE.y, EYE.z);
  const paint = {
    "front shell": surface(0xeef2f7, 0.36),
    "back shell": surface(0xeef2f7, 0.36),
    window: surface(0x0a1428, 0.12, 0.2),
    eye: surface(0x1f63f2, 0.22),
    lens: surface(0x050a1c, 0.08, 0.3),
    eyelid: surface(0xf4f7fb, 0.32),
    "infrared leds": surface(0x4a1420, 0.3),
    "status light": new T.MeshBasicMaterial({ color: 0x5fdcff }),
    "camera board": surface(0x1d7a50, 0.5),
    "breathing radar": surface(0x2467c9, 0.45),
    speaker: surface(0x1a1f29, 0.6),
    "carrier board": surface(0x12613f, 0.5),
    "compute module": surface(0x1c8a5a, 0.42),
    battery: surface(0xe0a63a, 0.5),
    neck: steel,
    collar: steel,
    clamp: surface(0xb9c4d1, 0.34, 0.5),
    "clamp screw": satin,
    "clamp pad": rubber,
    crane: surface(0x1a55f0, 0.5),
    "crane dock": light,
  };
  // How far each piece slides along the optical axis when the unit comes apart.
  const travel = {
    lens: 128, eyelid: 112, eye: 100, "infrared leds": 62, "status light": 62, window: 62, "front shell": 30,
    speaker: 14, "breathing radar": 14, "camera board": 6, "carrier board": -18, "compute module": -42,
    battery: -68, "back shell": -98,
  };
  const fixed = ["neck", "collar", "clamp", "clamp screw", "clamp pad", "crane", "crane dock"];
  const pieces = {};
  const headLength = new DataView(cad).getUint32(0, true),
    base = 4 + headLength;
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(cad, 4, headLength)));
  for (const p of list) {
    const q = new Int16Array(cad, base + p.at, p.verts * 3),
      n = new Int8Array(cad, base + p.normals, p.verts * 3);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(Float32Array.from(q, (v) => v / 50), 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(Float32Array.from(n, (v) => v / 127), 3));
    g.setIndex(Array.from(new Uint16Array(cad, base + p.index, p.tris * 3)));
    const held = p.name === "eyelid",
      parent = fixed.includes(p.name) ? unit : held ? lid : shell;
    const m = mesh(parent, g, paint[p.name], 0, held ? -EYE.y : 0, held ? -EYE.z : 0);
    if (parent === shell || held) m.castShadow = p.name.endsWith("shell");
    pieces[p.name] = m;
  }

  const beam = group(shell, 0, EYE.y, 26),
    cone = [],
    rays = [];
  const edges = [
    [-0.65, -0.43, 0.95],
    [0.65, -0.43, 0.95],
    [0.65, 0.43, 0.95],
    [-0.65, 0.43, 0.95],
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
  beam.scale.setScalar(1 / MM);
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
      -0.82, 0.3, 6.63, 0, 1.47, -0.17,
      "One unit per chair",
      "The camera turns toward the patient. The crane rests where a hand already goes. Recline the chair to see how the view changes.",
    ],
    [
      2.42, 0.2, 1.25, -0.955, 1.86, 0.6,
      "An eye with a real lid",
      "People should be able to see whether a camera is watching. Close the lid and nothing gets past it. The other signals keep going.",
    ],
    [
      -0.62, 0.42, 1.1, -0.93, 1.62, 0.72,
      "The part you hold",
      "96 millimeters from beak to tail. It gives the same gentle squeeze every few minutes and waits for one back. It charges in its dock. This version is hard-edged. The real one will be soft, with a rounded beak.",
    ],
    [
      1.5, 0.3, 1.45, -0.94, 1.9, 0.6,
      "What’s inside",
      "Slide to take it apart. The boards and battery are stock sizes, which keeps the first units affordable to build.",
    ],
  ];
  const inside = [
    ["Eyelid", ["eyelid"], "A plain mechanical shutter. No software can see around it."],
    ["Camera", ["eye", "lens", "camera board", "infrared leds"], "Sized for a Raspberry Pi Camera Module 3 Wide: 25 by 24 by 11.4 mm, with 120° of view. Six infrared lights for dark rooms."],
    ["Radar", ["breathing radar"], "Space for a 60 GHz breathing sensor. It sees movement, not faces."],
    ["Computer", ["compute module", "carrier board"], "Sized for a Raspberry Pi Compute Module 5: 55 by 40 mm. Everything is processed here."],
    ["Battery", ["battery"], "Room for a 72 by 46 by 9.5 mm pack, to ride out a power cut."],
    ["Speaker", ["speaker"], "The chair can sound its own alarm if the network goes down."],
  ];
  let mode = 0,
    glow = -1;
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
  // Slides open on arrival so the first look is the exploded one, then the slider takes over.
  let settle;
  function place(k) {
    for (const [name, mm] of Object.entries(travel)) {
      if (name === "eyelid") lid.position.set(0, EYE.y + 16 * k, EYE.z + mm * k);
      else pieces[name].position.z = mm * k;
    }
    $("gap").textContent = Math.round(k * 100) + "%";
    request();
  }
  function spread(goal) {
    cancelAnimationFrame(settle);
    $("apart").value = goal * 100;
    if (!goal || matchMedia("(prefers-reduced-motion: reduce)").matches) return place(goal);
    const from = performance.now();
    (function tick(now) {
      const x = Math.min(1, Math.max(0, (now - from) / 1100));
      place(goal * (1 - (1 - x) ** 3));
      if (x < 1) settle = requestAnimationFrame(tick);
    })(from);
  }
  function light3(i) {
    glow = i;
    const chosen = i < 0 ? null : inside[i][1];
    for (const name of Object.keys(travel)) {
      const m = paint[name];
      m.transparent = !!chosen;
      m.opacity = !chosen || chosen.includes(name) ? 1 : 0.14;
      m.depthWrite = m.opacity === 1;
      m.needsUpdate = true;
    }
    [...$("part-list").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    if (chosen) $("view-text").textContent = inside[i][2];
    request();
  }
  inside.forEach(([label], i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      light3(glow === i ? -1 : i);
      if (glow < 0) $("view-text").textContent = views[3][7];
    };
    $("part-list").append(b);
  });
  function shut(on) {
    lid.rotation.x = on ? 1.66 : -0.62;
    $("lid").setAttribute("aria-pressed", on);
    $("lid").textContent = on ? "Open the eye" : "Close the eye";
    if (on && beam.visible) setBeam(false);
    $("beam").disabled = on;
    request();
  }
  $("lid").onclick = () => shut($("lid").getAttribute("aria-pressed") !== "true");
  $("apart").oninput = () => {
    cancelAnimationFrame(settle);
    place(+$("apart").value / 100);
  };
  function choose(i) {
    zoom = 1;
    mode = i;
    const v = views[i],
      apart = i === 3;
    root.visible = !apart;
    panel.dataset.inside = apart;
    for (const name of fixed) pieces[name].visible = !apart;
    $("on-chair").hidden = apart;
    $("in-unit").hidden = !apart;
    $("beam").hidden = apart;
    $("apart").value = 0;
    light3(-1);
    spread(apart ? 1 : 0);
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
    elev = T.MathUtils.clamp(elev + dy, mode === 3 ? -0.6 : -0.08, 1.32);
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
    $("aim").value = 8;
    shut(false);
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
