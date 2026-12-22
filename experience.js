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

  // Start the short animation when Jo enters view, including on a story replay.
  let visit = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function greet() {
    if (!motion.matches) $("meeting").src = "visit.svg?greeting=" + ++visit;
  }
  const arrival = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        greet();
        arrival.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  arrival.observe($("meeting"));
  const story = [
    [$("chapter").textContent, $("bodycopy").textContent, $("context").textContent, $("next").textContent],
    [
      "What changed in Chair 4?",
      "Jo’s head dips. A minute later, her fingertip reading falls from 96% to 89%. Both changes appear in one alert.",
      "Rewind the last two minutes, or let the team know you’re going to Jo.",
      "Acknowledge & go to Jo",
    ],
    [
      "Maya’s back at Jo’s side.",
      "While Maya checks on Jo, Keldo drafts the timeline. Your tap added the time Maya responded.",
      "Maya adds her assessment. Later, Jo hands her the crane. “You can keep this one.”",
      "One week later…",
    ],
    [
      "“He needed a friend.”",
      "Jo sets a paper penguin beside the crane. Maya slides them both a little closer. “Good. They can share a chair.”",
      "The draft captured the readings. Maya remembered the joke.",
      "Replay Jo’s story",
    ],
  ];
  const moments = [
    { time: "10:48", oxygen: 96, posture: "Upright", y: 16 },
    { time: "10:49", oxygen: 95, posture: "Head lowered", y: 26 },
    { time: "10:50", oxygen: 89, posture: "Head lowered", y: 86 },
  ];
  const alertView = `
    <div class="event signal-event">
      <div><b>Chair 4 · Jo</b><time id="signalTime"></time></div>
      <div class="sensor"><strong id="oxygen"></strong><span>SpO₂<br>Fingertip sensor</span></div>
      <svg viewBox="0 0 370 102" aria-hidden="true">
        <path d="M8 16H362M8 51H362M8 86H362" stroke="#334767"/>
        <path d="M8 16L185 26L362 86" fill="none" stroke="#54708d" stroke-dasharray="5 6" stroke-width="2"/>
        <path class="trace" id="readingPath" fill="none" stroke="#ffa78e" stroke-width="4"/>
        <circle id="readingDot" r="7" fill="#ffa78e" stroke="#071629" stroke-width="2"/>
      </svg>
      <div class="camera-readout"><span>Camera</span><b id="posture"></b></div>
    </div>`;
  const chartView = `
    <div class="event chart">
      <div>Chair 4 · Jo <b>Draft record</b></div>
      <div><time>10:12</time> Dose recorded</div>
      <div><time>10:49</time> Head position changed</div>
      <div><time>10:50</time> SpO₂ 89% · Alert sent</div>
      <div class="signed"><time>10:51</time> Maya acknowledged</div>
      <div>Clinical assessment pending</div>
    </div>`;
  const seek = $("rewind");
  function showMoment() {
    const i = Number(seek.value),
      m = moments[i];
    $("signalTime").textContent = m.time;
    $("oxygen").textContent = m.oxygen + "%";
    $("posture").textContent = m.posture;
    seek.setAttribute("aria-valuetext", m.time + ", oxygen saturation " + m.oxygen + "%, " + m.posture);
    $("readingPath").setAttribute(
      "d",
      moments
        .slice(0, i + 1)
        .map((v, k) => (k ? "L" : "M") + (8 + 177 * k) + " " + v.y)
        .join(""),
    );
    $("readingDot").setAttribute("cx", 8 + 177 * i);
    $("readingDot").setAttribute("cy", m.y);
  }
  seek.addEventListener("input", showMoment);
  let chapter = 0;
  function scene(n) {
    chapter = n;
    ["chapter", "bodycopy", "context", "next"].forEach((k, i) => ($(k).textContent = story[n][i]));
    $("meeting").hidden = n !== 0;
    if (!n) greet();
    $("reunion").hidden = n !== 3;
    $("sceneOverlay").hidden = n === 0 || n === 3;
    $("sceneOverlay").innerHTML = n === 1 ? alertView : n === 2 ? chartView : "";
    $("timeline").hidden = n !== 1;
    if (n === 1) {
      seek.value = "2";
      showMoment();
    }
    $("back").hidden = !n;
    $("save").hidden = n !== 3;
    $("chapterNo").textContent = n + 1 + " / 4";
    $("position").style.width = (n + 1) * 25 + "%";
    $("chapter").focus({ preventScroll: true });
    $("story").scrollIntoView({ block: "start" });
  }
  $("back").onclick = () => scene(Math.max(0, chapter - 1));
  $("next").onclick = () => scene((chapter + 1) % story.length);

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
