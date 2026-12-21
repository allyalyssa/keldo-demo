(() => {
  const layer = $("keepsake"),
    paper = layer.querySelector(".paper"),
    folds = [...layer.querySelectorAll(".fold")];
  const facts = [
    [
      "What if Jo wears an eye mask?",
      "The design would mark eye signals as unavailable. The fingertip sensor can still report oxygen independently. Try covering the lens in the simulation.",
      "#how",
      "Block the camera",
    ],
    [
      "What leaves the room?",
      "The plan is to process images on the unit and share readings and events with the care team. No routine video storage or facial identification is planned.",
      "#unit",
      "Explore local processing",
    ],
    [
      "Why attach it to the chair?",
      "A fixed mount keeps the camera close, but Jo’s face moves when she reclines. Tilt the camera in the 3D model to see how the angle changes.",
      "#model",
      "Adjust the camera in 3D",
    ],
  ];
  const seen = new Set();
  $("save").onclick = () => {
    layer.showModal();
    layer.scrollTop = 0;
  };
  $("fold-close").onclick = () => layer.close();
  layer.onclick = (e) => {
    if (e.target === layer) layer.close();
  };
  $("bird-link").onclick = () => {
    if ($("bird-link").hash === "#unit") document.querySelector('[data-part="1"]').click();
    if ($("bird-link").hash === "#how") document.querySelector("#modes button:last-child").click();
    layer.close();
  };
  folds.forEach(
    (button, i) =>
      (button.onclick = () => {
        const [title, copy, href, label] = facts[i];
        $("bird-title").textContent = title;
        $("bird-fact").textContent = copy;
        $("bird-link").href = href;
        $("bird-link").textContent = label;
        seen.add(i);
        folds.forEach((b, j) => {
          b.setAttribute("aria-pressed", i === j);
          b.classList.toggle("found", seen.has(j));
        });
        paper.dataset.open = i;
        $("discovered").textContent =
          seen.size === 3 ? "All three folds opened" : seen.size + " of 3 folds opened";
      }),
  );
  // Load WebGL only near the viewer. A visitor can read the story without starting a renderer.
  const panel = $("model");
  const load = (src) =>
    new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  async function start() {
    try {
      if (!$("chair3d").getContext("webgl2", { antialias: true, alpha: true }))
        throw new Error("WebGL2 unavailable");
      await load("vendor/three.min.js");
      await load("chair.js");
      window.createChair();
      panel.querySelector(".studio-controls").inert = false;
    } catch (error) {
      panel.querySelector(".studio-controls").inert = false;
      $("loading-model").textContent = "3D unavailable on this device";
      $("chair3d").hidden = true;
      panel.querySelector(".view-tools").hidden = true;
      panel.querySelector(".studio-controls").innerHTML =
        '<h3>Explore the camera design</h3><p>This view requires WebGL 2. Try the interactive close-up below to inspect the lens, processor and chair mount.</p><a href="#unit" class="btn pri">View camera details</a>';
    }
  }
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        watcher.disconnect();
        start();
      }
    },
    { rootMargin: "440px" },
  );
  watcher.observe(panel);
})();
