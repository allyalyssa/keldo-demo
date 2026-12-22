const SED = ["", "Hard to rouse", "Responds to touch", "Responds to a loud voice", "Drowsy", "Awake"];
const POOL = ["A.R.", "J.M.", "T.L.", "Jo", "D.P.", "M.O.", "R.C.", "E.W.", "N.B.", "L.V.", "K.H.", "G.F."];
const START = [98, 88, 61, 18, 47, 34, 4, -6],
  PEAK = [3, 4, 3, 3, 4, 3, 3, 4],
  DISS = [55, 30, 72, 60, 40, 82, 50, 35];
const COL = {
  calm: "#456282",
  watch: "#ffc561",
  alert: "#f78166",
  ready: "#79c0ff",
  wait: "#21262d",
  off: "#21262d",
};
const LABEL = {
  off: "Cleaning",
  wait: "Waiting",
  alert: "Alert",
  ready: "Review",
  watch: "Watch",
  calm: "No alert",
};
const CX = [130, 335, 540, 745],
  CY = [175, 465],
  STATION = { x: 884, y: 330 },
  STAFF = ["Maya", "Sam", "Priya"],
  SCRUBS = ["#58a6ff", "#7ee0c0", "#f2b66d"];
let chairs,
  t,
  speed = 4,
  run = false,
  sel = 3,
  tour = -1,
  poolI = 8,
  lastLog = -1,
  capAt = 0,
  cur = [],
  staffAt = [],
  roomSeen = false;
const hm = (m) => {
  const x = Math.round(630 + m),
    h = Math.floor(x / 60) % 24,
    mm = ((x % 60) + 60) % 60;
  return `${h}:${String(mm).padStart(2, "0")}`;
};
const mk = (i, e) => ({
  i,
  init: POOL[i % POOL.length],
  e,
  peak: PEAK[i],
  diss: DISS[i],
  sb: 96 + (i % 3),
  hb: 68 + i * 3,
  hist: [],
  log: [],
  bp0: `${118 + i * 2}/${76 + i}`,
  bp40: null,
  ev: null,
  min: 100,
  deep: 5,
  off: 0,
  flags: {},
});
function note(c, txt, dm = 0, a = false) {
  c.log.push({ m: t + dm, txt, a });
}
function seed(c) {
  if (c.e > 0) note(c, "Dose given, watch window started", -c.e);
  if (c.e >= 42) {
    c.bp40 = `${124 + c.i}/${80 + (c.i % 4)}`;
    note(c, `BP check entered: ${c.bp40}`, 40 - c.e);
  }
  if (c.e >= 120) note(c, "Two hours complete", 120 - c.e);
}
function shape(e) {
  if (e <= 0) return 0;
  if (e < 40) return Math.sin(((Math.PI / 2) * e) / 40);
  return Math.max(0, 1 - ((e - 40) / 75) ** 1.3);
}
function vit(c, e) {
  const f = shape(e),
    n = Math.sin(e * 1.7 + c.i * 2.1),
    n2 = Math.cos(e * 1.3 + c.i);
  let spo2 = c.sb - 1.4 * f + n * 0.6,
    hr = c.hb + 9 * f + n2 * 2,
    sed = Math.round(5 - (5 - c.peak) * f),
    diss = Math.max(0, c.diss * f + n * 4),
    ev = c.ev;
  if (ev && !ev.done && e >= ev.start) {
    spo2 = c.sb - Math.min(9.5, (e - ev.start) * 3.5);
    sed = Math.min(sed, e >= ev.start + 2 ? 2 : 3);
    hr += 6;
  }
  return {
    spo2: Math.round(Math.min(100, spo2)),
    hr: Math.round(hr),
    sed: Math.max(1, Math.min(5, sed)),
    diss: Math.round(Math.min(100, diss)),
  };
}
function status(c, v) {
  if (c.off) return "off";
  if (c.e < 0) return "wait";
  if (v.spo2 < 90 || v.sed <= 2) return "alert";
  if (c.e >= 120 && v.sed === 5 && v.spo2 >= 94 && c.bp40) return "ready";
  if (v.spo2 < 93 || v.sed === 3 || v.diss > 65 || v.hr > 110) return "watch";
  return "calm";
}
function reset() {
  t = 0;
  staffAt = STAFF.map(() => null);
  sel = 3;
  poolI = 8;
  chairs = START.map((e, i) => mk(i, e));
  chairs[3].ev = { start: 36, ack: null, done: false, scripted: true };
  chairs.forEach((c) => {
    for (let k = Math.max(-60, Math.floor(c.e) - 60); k < Math.floor(c.e); k++)
      if (k >= 0) c.hist.push(vit(c, k).spo2);
    for (let k = 0; k < c.e; k++) {
      const v = vit(c, k);
      c.min = Math.min(c.min, v.spo2);
      c.deep = Math.min(c.deep, v.sed);
    }
    seed(c);
  });
  lastLog = -1;
}
function buildRoom() {
  const sv = $("svgroom");
  let h =
    '<title>Simulated eight-chair room</title><rect x="10" y="10" width="1080" height="620" rx="14" fill="#10223c" stroke="#2a313a"/><rect x="40" y="10" width="760" height="10" rx="3" fill="#1f2a37"/>';
  for (let x = 60; x < 1060; x += 80) h += `<line x1="${x}" y1="30" x2="${x}" y2="610" stroke="#142b48"/>`;
  h +=
    '<rect x="905" y="250" width="160" height="140" rx="10" fill="#142b48" stroke="#2a313a"/><rect x="925" y="268" width="120" height="44" rx="4" fill="#0d1117" stroke="#456282"/><text x="985" y="296" text-anchor="middle" font-size="17" fill="#58a6ff">Wall screen</text><text x="985" y="365" text-anchor="middle" font-size="17" fill="#aec6db">Nurse station</text>';
  START.forEach((_, i) => {
    const x = CX[i % 4],
      y = CY[i < 4 ? 0 : 1],
      up = i < 4,
      dir = up ? 1 : -1;
    h += `<g class="chair" id="ch${i}" data-i="${i}" tabindex="0" role="button" aria-pressed="false" aria-label="Chair ${i + 1}, simulated patient">
 <rect id="gl${i}" x="${x - 92}" y="${y - 118}" width="184" height="236" rx="14" fill="none" stroke="#456282" stroke-width="2"/><polygon id="cn${i}" points="${x + 80},${y - dir * 68} ${x + 12},${y - dir * 58} ${x + 12},${y - dir * 30}" fill="rgba(88,166,255,.10)"/><rect x="${x - 50}" y="${up ? y - 95 : y + 45}" width="100" height="50" rx="16" fill="#2a3440"/><rect x="${x - 58}" y="${y - 48}" width="116" height="96" rx="14" fill="#3e5b76"/><rect x="${x - 44}" y="${up ? y + 48 : y - 98}" width="88" height="50" rx="12" fill="#2a3440"/><rect x="${x - 34}" y="${up ? y - 10 : y - 50}" width="68" height="60" rx="12" fill="#5681a4" id="bk${i}"/><ellipse cx="${x}" cy="${y - dir * 22}" rx="30" ry="16" fill="#7d8fa0"/><circle id="hd${i}" cx="${x}" cy="${y - dir * 44}" r="17" fill="#c9a48a" stroke="#0d1117" stroke-width="2"/><rect x="${x + 66}" y="${y - dir * 20 - 22}" width="58" height="44" rx="6" fill="#0d1117" stroke="#456282"/><text id="sp${i}" x="${x + 95}" y="${y - dir * 20 + 8}" text-anchor="middle" font-size="22" font-weight="600" fill="#eef6ff" font-family="Manrope">96</text><rect x="${x + 68}" y="${y - dir * 68 - 8}" width="24" height="16" rx="6" fill="#e2e8f0"/><circle cx="${x + 80}" cy="${y - dir * 68}" r="4" fill="#1e40af"/><rect id="dm${i}" x="${x - 50}" y="${up ? y - 112 : y + 106}" width="0" height="6" rx="3" fill="#a5a0ff"/><text x="${x - 82}" y="${up ? y - 126 : y + 142}" font-size="19" font-weight="600" fill="#eef6ff">Chair ${i + 1}</text><text id="st${i}" x="${x + 84}" y="${up ? y - 126 : y + 142}" text-anchor="end" font-size="15" fill="#aec6db">Stable</text></g>`;
  });
  STAFF.forEach((name, i) => {
    h += `<g class="nurse" id="nurse${i}" style="pointer-events:none;transform:translate(${STATION.x}px,${STATION.y - 85 + i * 74}px)"><ellipse cx="0" cy="34" rx="24" ry="7" fill="rgba(0,0,0,.4)"/><ellipse cx="0" cy="14" rx="23" ry="17" fill="${SCRUBS[i]}"/><circle cx="0" cy="-10" r="13" fill="${["#b88a6e", "#e0b08c", "#8d5f48"][i]}" stroke="#0d1117" stroke-width="2"/><text x="0" y="50" text-anchor="middle" font-size="16" font-weight="600" fill="#eef6ff">${name}</text></g>`;
  });
  sv.innerHTML = h;
  sv.addEventListener("click", (e) => {
    const g = e.target.closest(".chair");
    if (g) {
      sel = +g.dataset.i;
      draw(true);
    }
  });
  sv.addEventListener("keydown", (e) => {
    const g = e.target.closest(".chair");
    if (g && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      sel = +g.dataset.i;
      draw(true);
    }
  });
}
function step(dt) {
  t += dt;
  chairs.forEach((c) => {
    if (c.off) {
      c.off -= dt;
      if (c.off <= 0) {
        Object.assign(c, mk(c.i, -8), {
          init: POOL[poolI++ % POOL.length],
          peak: 3 + Math.floor(Math.random() * 2),
          diss: 30 + Math.floor(Math.random() * 50),
        });
        note(c, "New patient seated, waiting for dose");
      }
      return;
    }
    const b = c.e;
    c.e += dt;
    if (b < 0 && c.e >= 0 && chairs.filter(attended).length + waiting() >= STAFF.length) {
      c.e = -0.01;
      if (!c.flags.held) note(c, "Dose held. Nobody is free to take the next call.");
      c.flags.held = true;
      return;
    }
    if (b < 0 && c.e >= 0) note(c, "Dose given, watch window started", -c.e);
    if (b < 40 && c.e >= 40) note(c, "BP check due", 40 - c.e);
    if (b < 42 && c.e >= 42 && !c.bp40) {
      c.bp40 = `${124 + c.i}/${80 + (c.i % 4)}`;
      note(c, `BP check entered by nurse: ${c.bp40}`, 42 - c.e);
    }
    if (b < 120 && c.e >= 120) note(c, "Two hours complete", 120 - c.e);
    if (Math.floor(b) < Math.floor(c.e) && c.e >= 0) {
      for (let minute = Math.max(0, Math.floor(b) + 1); minute <= Math.floor(c.e); minute++) {
        const v = vit(c, minute);
        c.hist.push(v.spo2);
        if (c.hist.length > 60) c.hist.shift();
        c.min = Math.min(c.min, v.spo2);
        c.deep = Math.min(c.deep, v.sed);
      }
    }
  });
}
const waiting = () => chairs.filter((c) => c.flags.alerted && !attended(c)).length;
const attended = (c) => !!c.ev && c.ev.ack != null && !c.ev.done;
function draw(force) {
  $("clock").textContent = hm(t);
  $("ptime").textContent = hm(t);
  const open = [];
  cur = chairs.map((c) => {
    const v = vit(c, c.e),
      s = status(c, v);
    if (c.e >= 0 && !c.off) {
      c.min = Math.min(c.min, v.spo2);
      c.deep = Math.min(c.deep, v.sed);
    }
    if (s === "alert" && !c.flags.alerted) {
      c.flags.alerted = true;
      c.flags.assessed = false;
      note(
        c,
        `Simulated call: no squeeze back, SpO2 ${v.spo2}%, ${SED[v.sed].toLowerCase()}.`,
        0,
        true,
      );
    }
    if (s !== "alert") c.flags.alerted = false;
    if (s === "alert") open.push(c);
    return { v, s };
  });
  chairs.forEach((c, i) => {
    const { v, s } = cur[i],
      y = CY[i < 4 ? 0 : 1],
      dir = i < 4 ? 1 : -1,
      live = !c.off && c.e >= 0,
      gl = $("gl" + i);
    gl.setAttribute("stroke", i === sel ? "#eef6ff" : COL[s]);
    gl.setAttribute("stroke-width", i === sel || s === "alert" ? 3 : 2);
    gl.setAttribute(
      "fill",
      s === "alert"
        ? "rgba(247,129,102,.16)"
        : s === "watch"
          ? "rgba(210,153,34,.10)"
          : s === "ready"
            ? "rgba(121,192,255,.10)"
            : "none",
    );
    $("cn" + i).setAttribute("fill", s === "alert" ? "rgba(247,129,102,.28)" : "rgba(88,166,255,.10)");
    $("sp" + i).textContent = live ? v.spo2 : "–";
    $("sp" + i).setAttribute("fill", s === "alert" ? "#f78166" : "#eef6ff");
    $("st" + i).textContent = LABEL[s];
    $("st" + i).setAttribute("fill", s === "calm" || s === "wait" || s === "off" ? "#aec6db" : COL[s]);
    $("dm" + i).setAttribute("width", live ? v.diss : 0);
    $("hd" + i).setAttribute("cy", y - dir * (44 - (live ? (5 - v.sed) * 3 : 0)));
    $("hd" + i).setAttribute("opacity", c.off ? 0 : 1);
    $("bk" + i).setAttribute("opacity", c.off ? 0 : 1);
    $("ch" + i).setAttribute("aria-pressed", String(i === sel));
    const mobile = $("mobile" + i);
    const label = LABEL[s] + (live ? " " + v.spo2 + "%" : "");
    $("ch" + i).setAttribute("aria-label", "Chair " + (i + 1) + ", " + label);
    mobile.setAttribute("aria-pressed", String(i === sel));
    mobile.dataset.alert = s === "alert";
    mobile.lastChild.textContent = label;
  });
  const posts = STAFF.map((_, who) => chairs.findIndex((c) => attended(c) && c.ev.who === who));
  const free = posts.indexOf(-1);
  const alarmC = open.find((c) => c.i === sel) || open[0];
  $("nhot").hidden = !alarmC;
  if (alarmC) {
    const id = alarmC.i,
      owner = attended(alarmC);
    const title =
      "Chair " +
      (id + 1) +
      ", " +
      alarmC.init +
      " · " +
      open.length +
      " open" +
      (free < 0 && open.some((c) => !attended(c)) ? " · Call backup" : "");
    if ($("nhott").textContent !== title) $("nhott").textContent = title;
    $("nhots").textContent =
      "SpO₂ " +
      cur[id].v.spo2 +
      "% · " +
      (owner
        ? alarmC.ev.reviewed
          ? STAFF[alarmC.ev.who] + " checked · awaiting follow-up"
          : STAFF[alarmC.ev.who] + " is at the chair"
        : "No squeeze back · unclaimed");
    $("nhot").dataset.i = id;
    $("ack").hidden = owner;
    $("ack").disabled = free < 0;
    $("ack").textContent = free < 0 ? "All three are with patients · call backup" : "Send " + STAFF[free];
    $("check-bed").hidden = !owner;
    $("check-bed").textContent = alarmC.ev?.reviewed ? "Load scripted follow-up" : "Simulate bedside review";
    const key = open.map((c) => c.i).join(",") + "|" + id + "|" + posts;
    const pending = $("pending");
    if (pending.dataset.key !== key) {
      pending.dataset.key = key;
      pending.replaceChildren();
      for (const c of open) {
        if (c === alarmC) continue;
        const button = document.createElement("button");
        button.dataset.chair = c.i;
        button.textContent =
          "Chair " +
          (c.i + 1) +
          " · " +
          (attended(c) ? STAFF[c.ev.who] + " responding" : "Unclaimed") +
          " →";
        button.onclick = () => {
          sel = c.i;
          draw(true);
          $(attended(c) ? "check-bed" : "nhott").focus({ preventScroll: true });
        };
        pending.append(button);
      }
    }
  }
  const w = [],
    r = [];
  cur.forEach((x, i) => {
    if (x.s === "watch") w.push(i + 1);
    if (x.s === "ready") r.push(i + 1);
  });
  $("nsumt").textContent = w.length || r.length ? "Chairs to look at" : "No open alerts";
  $("nsums").textContent =
    [w.length ? `Watch: chair ${w.join(", ")}` : "", r.length ? `Review: chair ${r.join(", ")}` : ""]
      .filter(Boolean)
      .join(". ") || "No simulated alerts at this time.";

  posts.forEach((at, who) => {
    if (at === staffAt[who]) return;
    staffAt[who] = at;
    $("nurse" + who).style.transform =
      at < 0
        ? `translate(${STATION.x}px,${STATION.y - 85 + who * 74}px)`
        : `translate(${CX[at % 4] - 75}px,${at < 4 ? CY[0] + 105 : CY[1] - 110}px)`;
  });
  detail(force);
}
const CHK =
    '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  OK = '<path d="M4 7.2l2 2 4-4.4" fill="none" stroke="currentColor" stroke-width="1.6"/>';
function detail(force) {
  const c = chairs[sel],
    x = cur[sel],
    live = c.e >= 0 && !c.off;
  $("dtitle").textContent = `Chair ${sel + 1}${c.off ? "" : ", " + c.init}`;
  $("ddose").textContent = live ? hm(t - c.e) : "Not yet";
  $("dend").textContent = live ? hm(t - c.e + 120) : "-";
  $("dbp0").textContent = c.off ? "-" : c.bp0;
  $("dbp40").textContent = (live && c.bp40) || (live ? `Due at ${hm(t - c.e + 40)}` : "-");
  $("dsqueeze").textContent = !live
    ? "-"
    : x.v.sed <= 2
      ? "Missed two in a row"
      : hm(t - (c.e % 3)) + " · answered";
  $("dmin").textContent = live ? c.min + "%" : "-";
  $("dsed").textContent = live ? SED[c.deep] : "-";
  const sv = $("spark"),
    w = sv.clientWidth || 300,
    h = 60,
    d = c.hist.slice(-60);
  if (live && d.length > 1) {
    const y = (v) => h - 6 - ((Math.max(85, Math.min(100, v)) - 85) / 15) * (h - 12),
      pts = d
        .map((v, k) => `${((k / (d.length - 1)) * (w - 8) + 4).toFixed(1)},${y(v).toFixed(1)}`)
        .join(" ");
    sv.setAttribute("viewBox", `0 0 ${w} ${h}`);
    sv.innerHTML = `<line x1="0" x2="${w}" y1="${y(90)}" y2="${y(90)}" stroke="var(--accent)" stroke-dasharray="4 4"/><text x="${w - 6}" y="${y(90) - 4}" text-anchor="end" font-size="11" fill="var(--accent)">90%</text><polyline fill="none" stroke="var(--primary)" stroke-width="2" points="${pts}"/>`;
  } else sv.innerHTML = "";
  const key = sel + ":" + c.log.length;
  if (force || key !== lastLog) {
    lastLog = key;
    const ul = $("log");
    ul.innerHTML = "";
    c.log
      .slice()
      .reverse()
      .forEach((l) => {
        const li = document.createElement("li"),
          tm = document.createElement("time"),
          sp = document.createElement("span");
        tm.textContent = hm(l.m);
        sp.textContent = l.txt;
        if (l.a) sp.className = "a";
        li.append(tm, sp);
        ul.append(li);
      });
  }
  const v = x.v,
    checks = [
      ["At least 2 hours since the dose", c.e >= 120],
      ["Awake and responsive", v.sed === 5],
      ["SpO2 at 94% or above", v.spo2 >= 94],
      ["BP rechecked after the dose", !!c.bp40],
      ["No open room alerts", !cur.some((item) => item.s === "alert")],
      ["Clinician assessment recorded", !!c.flags.assessed],
    ];
  $("checks").innerHTML = checks
    .map(([l, ok]) => {
      const y = ok && live;
      return `<li style="color:${y ? "var(--primary)" : "var(--mute)"}">${CHK}${y ? OK : ""}</svg><span style="color:var(--ink)">${l}</span></li>`;
    })
    .join("");
  const blocked =
    x.s !== "ready" ||
    cur.some((item) => item.s === "alert") ||
    (tour >= 0 && (tour !== 3 || sel !== 0 || !chairs[3].ev.done));
  $("assess").disabled = blocked || !!c.flags.assessed;
  $("sign").disabled = blocked || !c.flags.assessed;
}
function setRun(r) {
  run = !!r;
  $("play").textContent = run ? "Pause" : "Play";
  $("play").setAttribute("aria-pressed", String(run));
}
function showCap(s, btn) {
  $("cap").hidden = false;
  $("capt").textContent = s;
  $("capn").hidden = !btn;
}
$("ack").onclick = () => {
  const i = +$("nhot").dataset.i,
    c = chairs[i];
  if (!c || cur[i].s !== "alert" || $("ack").disabled) return;
  if (!c.ev || c.ev.done) c.ev = { start: c.e - 2, ack: null, done: false };
  c.ev.who = STAFF.findIndex((_, who) => !chairs.some((o) => attended(o) && o.ev.who === who));
  c.ev.ack = c.e;
  note(c, STAFF[c.ev.who] + " accepted the call. Bedside review pending.");
  sel = i;
  setRun(false);
  if (tour === 2) showCap("The call is still open. Simulate Maya’s bedside check to continue.", false);
  draw(true);
  $("check-bed").focus();
};
$("check-bed").onclick = () => {
  const c = chairs[+$("nhot").dataset.i];
  if (!c?.ev || c.ev.ack == null || c.ev.done) return;
  sel = c.i;
  if (!c.ev.reviewed) {
    c.ev.reviewed = true;
    note(c, "Simulated bedside review. Awaiting new observations.");
    if (tour === 2) showCap("Review recorded. Load the next set of fictional readings.", false);
    draw(true);
    return;
  }
  c.ev.done = true;
  note(c, "Scripted follow-up with improved readings. Clinician closes this simulated alert.");
  if (tour === 2) {
    tour = 3;
    showCap("The example follow-up is in Jo’s draft. Next, review Chair 1.", false);
    setRun(true);
  }
  draw(true);
  if (!$("nhot").hidden) $("ack").focus();
  else if (tour < 0) $("dtitle").focus();
};
$("assess").onclick = () => {
  if ($("assess").disabled) return;
  chairs[sel].flags.assessed = true;
  note(chairs[sel], "Simulated clinician assessment recorded.");
  draw(true);
  if (tour === 3) showCap("Assessment recorded. Simulate signing the draft to finish.", false);
  $("sign").focus();
};
$("sign").onclick = () => {
  const c = chairs[sel];
  if ($("sign").disabled) return;
  note(c, "Signed by nurse in simulation. Draft complete.");
  c.off = 8;
  if (tour === 3) {
    endTour();
    showCap(
      "Review complete. The nurse’s sign-off is now in the log. Replay the tour or explore another chair.",
      true,
    );
    setRun(false);
  }
  draw(true);
};
$("copy").onclick = async () => {
  const c = chairs[sel],
    txt = [
      `Chair ${sel + 1} ${c.init} (simulated)`,
      `Dose ${c.e < 0 ? "pending" : hm(c.log.find((x) => x.txt.startsWith("Dose given"))?.m ?? t - c.e)}; BP before ${c.bp0}; BP after ${c.bp40 || "pending"}; lowest SpO2 ${c.e < 0 ? "pending" : c.min + "%"}`,
      ...c.log.map((l) => `${hm(l.m)} ${l.txt}`),
    ].join("\n");
  try {
    await navigator.clipboard.writeText(txt);
    $("copy").textContent = "Copied";
  } catch {
    $("copy").textContent = "Copy blocked";
  }
  setTimeout(() => ($("copy").textContent = "Copy record"), 1500);
};
$("dip").onclick = () => {
  const c = chairs[sel];
  if (c.ev && !c.ev.done && c.e >= c.ev.start) {
    showCap(
      "This chair already has an event in progress. Open the alert and complete the simulated bedside review.",
      true,
    );
    return;
  }
  if (c.off || c.e < 0 || c.e > 110) {
    showCap("Pick an active chair within 110 minutes of its dose.", true);
    return;
  }
  $("cap").hidden = true;
  startEvent(c);
};
function startEvent(...list) {
  for (const c of list) c.ev = { start: Math.max(0, c.e - 2.25), ack: null, done: false };
  setRun(true);
  draw(true);
  $("nhot").scrollIntoView({ block: "center" });
}
$("trio").onclick = () => {
  const ready = chairs.filter(
    (c) => !c.off && c.e >= 3 && c.e < 105 && !(c.ev && !c.ev.done && c.e >= c.ev.start),
  );
  if (ready.length < 3) {
    showCap("Fewer than three patients are free for this test. Reset the room and try again.", true);
    return;
  }
  const picks = ready.slice(0, 3);
  sel = picks[0].i;
  showCap(
    `Chairs ${picks.map((c) => c.i + 1).join(", ")} all need someone. ${
      chairs.some(attended)
        ? "Someone is already with a patient, so the last call will need backup."
        : "Send Maya, then open the next call and send Sam, then Priya."
    }`,
    true,
  );
  startEvent(...picks);
};
$("play").onclick = () => setRun(!run);
document.querySelectorAll("[data-sp]").forEach(
  (b) =>
    (b.onclick = () => {
      speed = +b.dataset.sp;
      document.querySelectorAll("[data-sp]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    }),
);
function endTour() {
  tour = -1;
  $("tour").textContent = "Play the guided tour";
  $("dip").disabled = $("trio").disabled = false;
  $("play").disabled = false;
  document.querySelectorAll("[data-sp]").forEach((x) => (x.disabled = false));
}
$("reset").onclick = () => {
  endTour();
  $("cap").hidden = true;
  reset();
  setRun(false);
  draw(true);
};
$("capn").onclick = () => {
  $("cap").hidden = true;
};
$("tour").onclick = () => {
  if (tour >= 0) {
    endTour();
    setRun(false);
    $("cap").hidden = true;
    draw(true);
    return;
  }
  reset();
  tour = 0;
  sel = 3;
  speed = 1;
  $("tour").textContent = "Exit tour";
  $("dip").disabled = $("trio").disabled = true;
  document.querySelectorAll("[data-sp]").forEach((x) => {
    x.setAttribute("aria-pressed", x.dataset.sp === "1");
    x.disabled = true;
  });
  setRun(true);
  draw(true);
  showCap(
    "It’s 10:30. Jo is in Chair 4. The number beside each chair is a simulated oxygen reading. Every few minutes the crane squeezes, and she squeezes back.",
    false,
  );
  $("cap").scrollIntoView({ block: "start" });
};
function advanceTour() {
  if (tour === 0 && t >= 5) {
    tour = 1;
    sel = 3;
    showCap("Watch Chair 4. When Jo misses two squeezes, one call reaches the whole team.", false);
  }
  if (tour === 1 && t >= 20) {
    tour = 2;
    sel = 3;
    setRun(false);
    $("play").disabled = true;
    showCap("Jo didn’t squeeze back. Send Maya to Chair 4. Sam and Priya stay free for anyone else.", false);
    $("ack").focus({ preventScroll: true });
    $("nhot").scrollIntoView({ block: "center" });
  }
  if (tour === 3 && chairs[3].ev.done && cur[0].s === "ready") {
    sel = 0;
    setRun(false);
    $("play").disabled = true;
    draw(true);
    showCap(
      "Chair 1 has reached two hours. Simulate a clinician assessment before signing the draft.",
      false,
    );
    $("assess").focus({ preventScroll: true });
    $("assess").scrollIntoView({ block: "center" });
  }
}
START.forEach((_, i) => {
  const button = document.createElement("button");
  button.id = "mobile" + i;
  button.append("Chair " + (i + 1), document.createElement("span"));
  button.onclick = () => {
    sel = i;
    draw(true);
  };
  $("chairList").append(button);
});
reset();
buildRoom();
setRun(false);
draw(true);
new ResizeObserver(() => detail(false)).observe($("spark"));
new IntersectionObserver(([entry]) => (roomSeen = entry.isIntersecting)).observe($("demo"));
setInterval(() => {
  if (!roomSeen || document.hidden || !run) return;
  // Compress uneventful time so the tour always stops on the alert itself.
  const dt = tour === 1 ? Math.min(0.55, 20 - t) : speed * 0.25;
  step(dt);
  if (tour === 1 && t >= 18 && t < 20) step(20 - t);

  draw(false);
  if (tour >= 0) advanceTour();
}, 250);
