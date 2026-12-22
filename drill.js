(() => {
  // Fictional staff calls. No physiological reading can start or close a call.
  const ids = [2, 4, 6],
    people = ["Maya", "Team A", "Team B"];
  const rows = ids.map((id, i) => {
    const row = document.createElement("div");
    row.className = "call";
    row.innerHTML = "<b>Chair " + id + "</b><span></span><button></button>";
    $("calls").append(row);
    const button = row.querySelector("button");
    button.onclick = () => advance(i);
    return { row, button, text: row.querySelector("span") };
  });
  const pressed = (id) => $(id).getAttribute("aria-pressed") === "true";
  const set = (id, on) => $(id).setAttribute("aria-pressed", String(on));
  let calls = [],
    fallback = false;
  $("fallback").onclick = () => {
    fallback = true;
    render();
  };
  function nextPerson() {
    return people.findIndex(
      (_, person) => (person === 0 || !pressed("no-team")) && !calls.some((c) => c.person === person),
    );
  }
  function advance(i) {
    const call = calls[i];
    if (!call || pressed("lan") || call.arrived) return;
    if (call.person === null) {
      const person = nextPerson();
      if (person < 0) return;
      call.person = person;
    } else call.arrived = true;
    render();
  }
  $("start-calls").onclick = () => {
    fallback = false;
    calls = calls.length ? [] : ids.map(() => ({ person: null, arrived: false }));
    if (!calls.length) for (const id of ["wan", "lan", "no-team"]) set(id, false);
    render();
  };
  for (const id of ["wan", "lan", "no-team"])
    $(id).onclick = () => {
      set(id, !pressed(id));
      if (id === "lan" && pressed(id)) {
        for (const c of calls) c.arrived = false;
      }
      if (id !== "wan" && pressed(id)) fallback = false;
      if (id === "no-team" && pressed(id))
        for (const c of calls) {
          if (c.person > 0) {
            c.person = null;
            c.arrived = false;
          }
        }
      render();
    };
  function render() {
    const active = calls.length > 0,
      broken = pressed("lan"),
      short = pressed("no-team");
    const unmet = calls.filter((c) => c.person === null).length;
    const waiting = calls.filter((c) => !c.arrived).length;
    $("start-calls").textContent = active ? "Reset drill" : "Start three calls";
    $("wan").disabled = !navigator.onLine;
    $("wan").textContent = !navigator.onLine
      ? "Browser offline"
      : pressed("wan")
        ? "Restore internet"
        : "Cut internet";
    $("lan").textContent = broken ? "Restore local link" : "Cut local link";
    $("no-team").textContent = short ? "Restore backup" : "Remove backup";
    $("links-state").textContent =
      "Drill · Internet " +
      (!navigator.onLine || pressed("wan") ? "off" : "on") +
      " / Local link " +
      (broken ? "down" : "up");
    $("dispatch").dataset.warn = active && (broken || waiting > 0);
    $("call-title").textContent = broken
      ? "Local link lost · delivery unknown"
      : !active
        ? "Choose a failure or start the drill"
        : unmet
          ? unmet + " of 3 calls unclaimed"
          : waiting
            ? waiting + " of 3 awaiting arrival"
            : "Three arrivals confirmed";
    $("call-note").textContent = broken
      ? "Chair alarms stay local. The board cannot confirm who is responding. Use the clinic’s separate emergency call route."
      : !active
        ? "All three chairs will request help together. Choose where Maya responds first."
        : !waiting
          ? "The drill ends at arrival. All three patients still need clinical assessment."
          : short
            ? "Backup unavailable. Escalate through the clinic’s emergency plan. Maya can only take one call."
            : unmet
              ? "All three calls are open to the response team. Simulate each responder accepting a single call."
              : "An accepted call stays open. Confirm each arrival separately.";
    $("fallback").hidden = !active || (!broken && !short);
    $("fallback").disabled = fallback;
    $("fallback").textContent = fallback
      ? "Separate call simulated · response unconfirmed"
      : "Simulate a separate emergency call";
    rows.forEach(({ row, text, button }, i) => {
      const call = calls[i],
        owner = people[call?.person],
        next = nextPerson();
      row.dataset.stage = !active
        ? "idle"
        : broken
          ? "lost"
          : call.arrived
            ? "arrived"
            : owner
              ? "accepted"
              : "open";
      text.textContent = !active
        ? "On standby"
        : broken
          ? "Local alarm · status unknown"
          : owner
            ? owner + (call.arrived ? " at bedside · call open" : " accepted · en route")
            : short && next < 0
              ? "Uncovered · escalate"
              : "Emergency call · unclaimed";
      button.hidden = !active;
      button.disabled = broken || !!call?.arrived || (!owner && next < 0);
      button.textContent = broken
        ? "Link down"
        : call?.arrived
          ? "At bedside"
          : owner
            ? "Confirm arrival"
            : next < 0
              ? "No backup"
              : people[next] + " accepts";
      button.setAttribute("aria-label", button.textContent + " · Chair " + ids[i]);
    });
  }
  addEventListener("online", render);
  addEventListener("offline", render);
  render();
  // Synthetic samples have an illustrative freshness window. A good packet
  // cannot dismiss the need for review after any interruption.
  const faults = ["drop", "stale", "noise", "blind", "conflict"];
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
    const mismatch = pressed("conflict");
    if (problem || mismatch) holdOxygen = true;
    const reason = [problem, mismatch ? "Bedside check disagrees" : "", blind ? "Camera blocked" : ""]
      .filter(Boolean)
      .join(" · ");
    if (reason) needsCheck = true;
    $("sample").textContent = holdOxygen ? "—" : packet.spo2 + "%";
    $("image-state").textContent = blind ? "No view" : "Head upright";
    $("quality").dataset.warn = needsCheck;
    $("quality").textContent = reason
      ? reason + ". Check at bedside. Restore inputs to retest."
      : needsCheck
        ? "Inputs restored. Independent check still pending."
        : "Inputs available. A reading alone cannot confirm Jo’s condition.";
    $("verify-signal").hidden = !!reason || !needsCheck;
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
    if (faults.some(pressed)) return;
    needsCheck = false;
    holdOxygen = false;
    bedside();
    $("quality").textContent = "Simulated check logged. Sensor accuracy remains unverified.";
    $("fresh").focus({ preventScroll: true });
  };
  bedside();
})();
