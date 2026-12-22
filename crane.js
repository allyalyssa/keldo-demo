// The squeeze: a gentle pulse from the crane, answered by whoever is holding the page.
window.squeezer = function squeezer({ button, pulse, every = 5200, onAnswer }) {
  let at = 0,
    timer,
    live = false,
    touched = false;
  function beat() {
    at = performance.now();
    for (const el of [pulse, button]) {
      el.classList.remove("beat");
      void el.offsetWidth;
      el.classList.add("beat");
    }
    if (touched && navigator.vibrate) navigator.vibrate([110, 70, 160]);
  }
  function loop() {
    clearTimeout(timer);
    if (!live) return;
    timer = setTimeout(() => {
      if (!document.hidden) beat();
      loop();
    }, every);
  }
  button.addEventListener("pointerdown", () => button.classList.add("held"));
  for (const type of ["pointerup", "pointerleave", "pointercancel"])
    button.addEventListener(type, () => button.classList.remove("held"));
  button.addEventListener("click", () => {
    touched = true;
    const wait = at ? performance.now() - at : Infinity;
    onAnswer(wait <= every ? wait / 1000 : null);
    at = 0;
  });
  return {
    start() {
      if (live) return;
      live = true;
      timer = setTimeout(() => {
        beat();
        loop();
      }, 900);
    },
    stop() {
      live = false;
      clearTimeout(timer);
      pulse.classList.remove("beat");
      button.classList.remove("beat");
    },
  };
};
(() => {
  const say = $("squeeze-say"),
    unit = $("hero-unit");
  let answers = 0;
  const lines = ["Hello to you, too.", "Still with us.", "That’s three. Jo is about to miss one."];
  const hero = squeezer({
    button: $("squeeze"),
    pulse: unit,
    onAnswer(seconds) {
      unit.classList.add("wink");
      setTimeout(() => unit.classList.remove("wink"), 260);
      if (seconds === null) {
        say.textContent = "You squeezed first. That works, too: it’s how a patient asks for someone.";
        return;
      }
      say.textContent = seconds.toFixed(1) + " seconds. " + lines[Math.min(answers, 2)];
      if (++answers === 3) $("meet-jo").classList.add("pri");
    },
  });
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? hero.start() : hero.stop()), {
    threshold: 0.1,
  }).observe($("top"));
})();
