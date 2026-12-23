(() => {
  const layer = $("keepsake"),
    paper = layer.querySelector(".paper"),
    folds = [...layer.querySelectorAll(".fold")];
  const facts = [
    [
      "What if Jo wears an eye mask?",
      "The camera admits it can’t see her eyes. The radar still follows her breathing, the oximeter still reads her oxygen and the crane still asks for a squeeze.",
      "#how",
      "Cover the camera",
    ],
    [
      "Who can close the eye?",
      "Jo can. The lid is a real piece of plastic, so everyone in the room can see whether the camera is open. No routine video is stored.",
      "#model",
      "Close it in 3D",
    ],
    [
      "Why a crane?",
      "A folded crane is a wish for someone to get well. This one is soft, fits in a palm and gives a doctor’s old question a gentler voice: are you still with me?",
      "#diff",
      "Read the research behind it",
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
      await load("keldo-unit.js");
      await load("chair.js");
      window.createChair();
      panel.querySelector(".studio-controls").inert = false;
    } catch (error) {
      panel.querySelector(".studio-controls").inert = false;
      $("loading-model").textContent = "3D unavailable on this device";
      $("chair3d").hidden = true;
      panel.querySelector(".view-tools").hidden = true;
      panel.querySelector(".studio-controls").innerHTML =
        '<h3>Explore the camera design</h3><p>This view requires WebGL 2. Try the interactive close-up below to see what’s inside.</p><a href="#unit" class="btn pri">View camera details</a>';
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
