(() => {
  const menu = $("menu");
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", open);
    $("links").classList.toggle("open", open);
  }
  menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", (e) => {
    if (e.target !== menu) toggleMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      toggleMenu(false);
      menu.focus();
    }
  });

  const story = [
    [$("chapter").textContent, $("bodycopy").textContent, $("context").textContent, $("next").textContent],
    [
      "A change at Chair 4.",
      "Jo’s head dips. The separate fingertip sensor shows oxygen saturation falling. Maya’s phone flags both changes together.",
      "Try the nurse’s part. Acknowledge the alert so the team knows who’s going.",
      "Acknowledge & go to Jo",
    ],
    [
      "Maya is with Jo.",
      "She checks on Jo. In the background, Keldo has put the readings, the alert and Maya’s response into a draft.",
      "Maya still needs to document her assessment. The camera can’t do that for her.",
      "Finish the visit",
    ],
    [
      "“You can keep this one.”",
      "Later, Jo puts the crane on Maya’s desk. “Next week I’m bringing a penguin.”",
      "The draft has the times and readings. Maya has a new bird on her desk.",
      "Replay Jo’s story",
    ],
  ];
  const alertView =
    '<div class="event"><div>Chair 4 <time>10:50</time></div><strong>96% → 89%</strong><span>SpO₂ from fingertip sensor</span><svg viewBox="0 0 370 95" role="img" aria-label="Oxygen saturation falling from 96 to 89 percent"><path d="M0 15H370M0 47H370M0 80H370" stroke="#334767"/><path class="trace" d="M0 15L45 20 92 12 128 20 164 16 202 28 233 25 276 53 304 56 358 82" fill="none" stroke="#ff967a" stroke-width="4"/><circle cx="358" cy="82" r="6" fill="#ff967a"/></svg><div>Camera signal <b>Head lowered</b></div></div>';
  const chartView =
    '<div class="event chart"><div>Chair 4 <b>Draft record</b></div><div><time>10:12</time> Dose recorded</div><div><time>10:49</time> Head position changed</div><div><time>10:50</time> SpO₂ 89% · Alert sent</div><div><time>10:51</time> Maya acknowledged</div><div>Clinical assessment pending</div></div>';
  let chapter = 0;
  function scene(n) {
    chapter = n;
    ["chapter", "bodycopy", "context", "next"].forEach((k, i) => ($(k).textContent = story[n][i]));
    $("sceneOverlay").hidden = n === 0 || n === 3;
    $("sceneOverlay").innerHTML = n === 1 ? alertView : n === 2 ? chartView : "";
    $("sceneArt").classList.toggle("finale", n === 3);
    $("back").hidden = !n;
    $("save").hidden = n !== 3;
    $("sceneArt").querySelector("img").alt =
      n === 3
        ? "Maya admires the blue paper crane Jo is giving her"
        : "Illustration of Jo with Maya, her nurse";
    $("chapterNo").textContent = n + 1 + " / 4";
    $("position").style.width = (n + 1) * 25 + "%";
    $("chapter").focus({ preventScroll: true });
    $("story").scrollIntoView({ block: "start" });
  }
  $("back").onclick = () => scene(chapter - 1);
  $("next").onclick = () => scene((chapter + 1) % 4);

  const parts = [...document.querySelectorAll("#parts details")];
  const pins = [...document.querySelectorAll("[data-part]")];
  function indicate() {
    pins
      .filter((x) => x.tagName === "BUTTON")
      .forEach((x) => x.setAttribute("aria-pressed", parts[x.dataset.part].open));
  }
  parts.forEach((item, i) =>
    item.addEventListener("toggle", () => {
      if (item.open)
        parts.forEach((other) => {
          if (other !== item) other.open = false;
        });
      indicate();
    }),
  );
  pins.forEach(
    (pin) =>
      (pin.onclick = () => {
        const i = +pin.dataset.part;
        parts.forEach((d, k) => (d.open = i === k));
        indicate();
        if (pin.tagName === "BUTTON" && innerWidth < 850) parts[i].scrollIntoView({ block: "center" });
      }),
  );
  indicate();

  // Parametric visualization, no image capture or model inference.
  const face = $("face"),
    fx = $("fx"),
    ask = $("ask2");
  const modes = [...document.querySelectorAll("#modes button")];
  let mode = 0,
    timer,
    timing,
    done;
  function mesh() {
    let out = "";
    for (let row = -9; row <= 10; row++) {
      const a = row * 0.14,
        y = 141 + 106 * Math.sin(a),
        w = 84 * Math.cos(a) * (1 - Math.max(0, row) * 0.018);
      let prev;
      for (let i = -11; i <= 11; i++) {
        const angle = i * 0.136,
          x = 200 + w * Math.sin(angle),
          z = Math.cos(angle) * Math.cos(a);
        const yy = y + z * (row < 0 ? -5 : 6);
        if (Math.abs(yy - 127) < 14 && Math.abs(Math.abs(x - 200) - 33) < 25) {
          prev = null;
          continue;
        }
        if (prev)
          out += '<path d="M' + prev + " L" + x + " " + yy + '" stroke="#5885b8" stroke-opacity=".36"/>';
        out +=
          '<circle cx="' +
          x +
          '" cy="' +
          yy +
          '" r="' +
          (0.65 + z * 0.72) +
          '" fill="#88c9ff" opacity="' +
          (0.25 + 0.68 * z) +
          '"/>';
        prev = x + " " + yy;
      }
    }
    return out;
  }
  const grid = mesh();
  function render(looking = false) {
    const f = +fx.value,
      open = looking ? 100 : Math.round(100 - f * 0.92),
      tilt = looking ? 0 : Math.round(f * 0.32);
    const eye = (x) =>
      '<g transform="translate(' +
      x +
      " 127) scale(1 " +
      open / 100 +
      ')"><path d="M-20 0Q0 -17 20 0Q0 17 -20 0" stroke="#c7f6ff" stroke-width="2" fill="#142c59"/><circle r="6" fill="#7cf2ed"/></g>';
    face.innerHTML =
      '<path stroke="#6392c2" stroke-width="1.5" fill="none" d="M25 64V42H47M353 42H375V64M25 236V258H47M353 258H375V236"/>' +
      (mode === 2
        ? '<text x="200" y="148" text-anchor="middle" fill="#ffd4a4" font-size="19">Camera view blocked</text>'
        : '<g transform="rotate(' +
          tilt +
          ' 200 175)">' +
          grid +
          '<path d="M196 131L187 164Q200 171 211 164M178 189Q200 198 222 189 M143 108Q160 98 185 107M215 107Q240 98 257 108" fill="none" stroke="#b5dafa" stroke-width="2"/>' +
          (mode === 1
            ? '<rect x="116" y="97" width="168" height="58" rx="25" fill="#253c60" stroke="#92aac5"/><text x="200" y="131" fill="white" text-anchor="middle">Eye mask</text>'
            : eye(167) + eye(233)) +
          "</g>") +
      '<text x="200" y="284" fill="#97f1dd" text-anchor="middle" font-size="14">Fingertip SpO₂  96%  ·  Pulse  72 bpm</text>';
    $("opening").textContent = mode ? "—" : open + "%";
    $("tilt").textContent = mode === 2 ? "—" : tilt + "°";
    $("blinks").textContent = mode ? "—" : Math.round(17 - f * 0.12);
    $("vlev").textContent = mode
      ? "Estimate withheld"
      : SED[f < 20 ? 5 : f < 45 ? 4 : f < 70 ? 3 : f < 88 ? 2 : 1];
    $("vchip").textContent = mode ? "Low signal" : f >= 70 ? "Alert" : f >= 45 ? "Watch" : "Simulated";
    $("vchip").className = "badge " + (mode || (f >= 45 && f < 70) ? "watch" : f >= 70 ? "alert" : "");
    $("limitation").textContent = mode
      ? "Visual prompt unavailable. Check the view and assess the patient directly."
      : "Illustrative response only. Move the slider and try the prompt again.";
  }
  function update() {
    clearTimeout(timer);
    clearInterval(timing);
    clearTimeout(done);
    ask.disabled = !!mode;
    fx.disabled = mode === 2;
    $("prompt").hidden = true;
    $("response").textContent = mode ? "—" : "Unsent";
    render();
  }
  modes.forEach(
    (b, i) =>
      (b.onclick = () => {
        mode = i;
        modes.forEach((x) => x.setAttribute("aria-pressed", x === b));
        update();
      }),
  );
  fx.oninput = update;
  ask.onclick = () => {
    ask.disabled = true;
    $("prompt").hidden = false;
    const f = +fx.value,
      delay = f >= 88 ? 8000 : Math.round(6 + 80 * (f / 100) ** 2) * 100,
      start = performance.now();
    timing = setInterval(
      () => ($("response").textContent = ((performance.now() - start) / 1000).toFixed(1) + " s"),
      100,
    );
    timer = setTimeout(() => {
      clearInterval(timing);
      $("response").textContent = f >= 88 ? "No reply" : (delay / 1000).toFixed(1) + " s";
      $("prompt").hidden = true;
      render(f < 88);
      done = setTimeout(() => {
        ask.disabled = false;
        render();
      }, 1100);
    }, delay);
  };
  update();
  document
    .querySelectorAll(".stack td")
    .forEach((c) => (c.dataset.l = c.closest("table").rows[0].cells[c.cellIndex]?.textContent || ""));
})();
