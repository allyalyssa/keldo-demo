(() => {
  // A tabletop drill. Nothing here reads a patient or calls anyone.
  const crew = ["Maya", "Sam", "Priya"],
    CALLS = [2, 4, 6],
    DEAD = [3, 7];
  const pressed = (id) => $(id).getAttribute("aria-pressed") === "true";
  const set = (id, on) => $(id).setAttribute("aria-pressed", String(on));
  const tiles = Array.from({ length: 8 }, (_, i) => {
    const li = document.createElement("li");
    li.innerHTML = "<b>Chair " + (i + 1) + "</b><span></span>";
    $("board").append(li);
    return li;
  });
  // chair -> { who, here }. People keep the patient they have until that chair is settled.
  const post = new Map();
  let timer, note;
  const away = () => pressed("lunch") && ![...post.values()].some((p) => p.who === "Priya");
  const idle = () => crew.filter((n) => !(n === "Priya" && away()) && ![...post.values()].some((p) => p.who === n));
  function assign() {
    const calls = pressed("three") ? CALLS : [],
      dead = pressed("dead") ? DEAD : [];
    note = "";
    for (const chair of [...post.keys()]) if (![...calls, ...dead].includes(chair)) post.delete(chair);
    for (const chair of [...calls, ...dead]) {
      if (post.has(chair)) continue;
      let who = idle()[0];
      if (!who && calls.includes(chair)) {
        // A patient in trouble outranks watching a chair whose unit is down.
        const from = dead.find((d) => post.has(d));
        if (from) {
          who = post.get(from).who;
          post.delete(from);
          note = who + " left Chair " + from + " for a patient who needs hands. Backup covers Chair " + from + ". ";
        }
      }
      if (who) post.set(chair, { who, here: false });
    }
    if (pressed("lunch") && !away()) note += "Priya is with a patient, so lunch waits. ";
    clearTimeout(timer);
    if ([...post.values()].some((p) => !p.here))
      timer = setTimeout(() => {
        for (const p of post.values()) p.here = true;
        render();
      }, 1600);
    render();
  }
  const switches = ["three", "dead", "lunch", "wan", "lan"];
  for (const id of switches)
    $(id).onclick = () => {
      set(id, !pressed(id));
      if (id === "wan" || id === "lan") render();
      else assign();
    };
  $("clear-drill").onclick = () => {
    for (const id of switches) set(id, false);
    assign();
  };
  function render() {
    const calls = pressed("three") ? CALLS : [],
      dead = pressed("dead") ? DEAD : [],
      jobs = calls.length + dead.length,
      cut = pressed("lan"),
      short = jobs - post.size,
      free = idle().length;
    tiles.forEach((li, i) => {
      const chair = i + 1,
        p = post.get(chair),
        call = calls.includes(chair),
        fault = dead.includes(chair);
      li.dataset.state = !call && !fault ? "ok" : p?.here ? "here" : cut ? "local" : p ? "going" : "open";
      li.lastChild.textContent = call
        ? p?.here
          ? p.who + " is here"
          : cut
            ? "Alarm at the chair"
            : p
              ? p.who + " is going"
              : "Backup called"
        : fault
          ? p?.here
            ? "Unit down · " + p.who + " watching"
            : cut
              ? "Unit silent"
              : p
                ? "Unit down · " + p.who + " is going"
                : "Unit down · backup called"
          : cut
            ? "On its own"
            : "Readings steady";
    });
    $("dispatch").dataset.warn = short > 0 || cut;
    $("call-title").textContent = cut
      ? "The units can’t reach the board."
      : !jobs
        ? free + " people free. New doses can start."
        : short
          ? "Short by " + short + ". Backup is already being called."
          : jobs + " chairs, " + jobs + " people. Everyone has someone.";
    $("call-note").textContent = cut
      ? "Each unit is designed to run on its own battery and sound its own alarm. The board says it’s out of touch and tells staff to walk the room. It never shows an old reading as if it were live."
      : note +
        (short
          ? "More help is needed than there are people in the room, so the clinic’s own emergency route gets the overflow. No new dose can start."
          : jobs
            ? (free
                ? free + (free === 1 ? " person is" : " people are") + " still free. "
                : "Nobody is free for the next call, so no new dose can start. ") +
              (dead.length
                ? "A unit that goes quiet is treated as an alarm, and a person watches that chair until it’s replaced."
                : "Each person takes one patient. Nobody is asked to be in two places.")
            : "Pick something to go wrong. Then pick something else on top of it.");
    $("links-state").textContent =
      (pressed("wan") ? "Internet down · nothing changes in the room" : "Internet up") +
      (cut ? " · Clinic network down" : " · Clinic network up");
  }
  assign();

  // Erlang's loss formula: the chance a new call finds every responder already with someone.
  const inputs = ["c-chairs", "c-people", "c-rate", "c-mins"].map($);
  function blocked(people, load) {
    let b = 1;
    for (let k = 1; k <= people; k++) b = (load * b) / (k + load * b);
    return b;
  }
  const pct = (v) => (v >= 0.0995 ? Math.round(v * 100) : v >= 0.00095 ? (v * 100).toFixed(1) : "<0.1") + "%";
  function odds() {
    const [chairs, people, rate, mins] = inputs.map((x) => +x.value),
      load = (chairs * rate * mins) / 60;
    $("o-chairs").textContent = chairs;
    $("o-people").textContent = people;
    $("o-rate").textContent = rate.toFixed(2).replace(/0$/, "");
    $("o-mins").textContent = mins + " min";
    $("odds").textContent = pct(blocked(people, load));
    $("odds-text").textContent =
      "of calls would find " +
      (people === 1 ? "that one person" : "all " + people + " people") +
      " already busy.";
    $("odds-bars").innerHTML = [1, 2, 3, 4, 5]
      .map((n) => {
        const v = blocked(n, load);
        return (
          '<li data-on="' +
          (n === people) +
          '"><span>' +
          n +
          (n === 1 ? " person" : " people") +
          '</span><i style="--w:' +
          Math.max(0.6, v * 100).toFixed(1) +
          '%"></i><b>' +
          pct(v) +
          "</b></li>"
        );
      })
      .join("");
  }
  inputs.forEach((x) => (x.oninput = odds));
  odds();

  // Synthetic samples have an illustrative freshness window. A good packet
  // cannot dismiss the need for review after any interruption.
  const faults = ["drop", "stale", "noise", "blind", "lost", "conflict"];
  let needsCheck = false,
    holdOxygen = false;
  function bedside() {
    const now = Date.now();
    const packet = pressed("drop")
      ? null
      : {
          spo2: 96,
          received: now - (pressed("stale") ? 60000 : 0),
          usable: !pressed("noise"),
        };
    const problem = !packet
      ? "Sensor disconnected"
      : now - packet.received > 5000
        ? "Reading expired"
        : !packet.usable
          ? "Poor signal quality"
          : "";
    const blind = pressed("blind");
    const mismatch = pressed("conflict"),
      lost = pressed("lost");
    if (problem || mismatch) holdOxygen = true;
    const reason = [
      problem,
      mismatch ? "Bedside check disagrees" : "",
      lost ? "Two squeezes missed" : "",
      blind ? "Camera eye closed" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    // A closed eye is a choice the patient can make, so it is shown but never raises a call by itself.
    if (problem || mismatch || lost) needsCheck = true;
    $("sample").textContent = holdOxygen ? "—" : packet.spo2 + "%";
    $("image-state").textContent = blind ? "Eye closed" : "Head upright";
    $("crane-state").textContent = lost ? "No answer" : "Squeezed back";
    $("breath-state").textContent = "14 a minute";
    $("quality").dataset.warn = needsCheck;
    const urgent = problem || mismatch || lost;
    $("quality").textContent = urgent
      ? reason + ". Someone goes to look. The other signals can’t talk Keldo out of it."
      : needsCheck
        ? "Everything is back. The call stays open until a person has checked on Jo."
        : blind
          ? "Camera eye closed. Breathing, oxygen and the crane carry on without it."
          : "All four agree. That still isn’t a diagnosis.";
    $("verify-signal").hidden = !!urgent || !needsCheck;
  }
  for (const id of faults)
    $(id).onclick = () => {
      set(id, !pressed(id));
      bedside();
    };
  $("fresh").onclick = () => {
    faults.forEach((id) => set(id, false));
    bedside();
  };
  $("verify-signal").onclick = () => {
    if (faults.some((id) => id !== "blind" && pressed(id))) return;
    needsCheck = false;
    holdOxygen = false;
    bedside();
    $("quality").textContent = "A person checked on Jo and closed the call.";
    $("fresh").focus({ preventScroll: true });
  };
  bedside();
})();
