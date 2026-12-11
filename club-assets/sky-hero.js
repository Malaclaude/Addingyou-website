(() => {
  const hero = document.querySelector(".sky-hero");
  const gsap = window.gsap;
  if (!hero || !gsap) return;

  const gallery = hero.querySelector(".sky-gallery");
  const stage = gallery.querySelector(".sky-stage");
  const orbit = gallery.querySelector(".sky-orbit");
  const cards = [...orbit.children];
  const stars = [...gallery.querySelectorAll(".sky-star")];
  const controls = gallery.querySelector(".sky-controls");
  const name = controls.querySelector(".sky-club-name");
  const play = controls.querySelector(".sky-play");
  const count = cards.length;
  if (count !== stars.length || !count) return;

  // Three sets form one cylinder. Only the front half is visible.
  const slots = [...cards];
  for (let set = 1; set < 3; set++) {
    for (const card of cards) {
      const clone = card.cloneNode(true);
      clone.querySelector("img").removeAttribute("fetchpriority");
      orbit.append(clone);
      slots.push(clone);
    }
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let visible = false;
  let hovered = false;
  let pointerStart;
  let timer;
  let active = -1;
  let width, height;
  const state = { phase: 2, flight: 0 };
  const mod = (value, length) => ((value % length) + length) % length;

  function draw() {
    const centre = state.phase + state.flight;
    const radius = width * .485;
    slots.forEach((slot, index) => {
      const angle = (index - centre) * 2 * Math.PI / slots.length;
      const depth = Math.cos(angle);
      if (depth <= .035) {
        slot.style.visibility = "hidden";
        return;
      }
      const side = Math.sin(angle);
      const x = radius * side;
      const y = (1 - depth) * height * .34;
      slot.style.visibility = "visible";
      slot.style.opacity = Math.min(1, (depth - .035) * 5).toFixed(3);
      slot.style.zIndex = Math.round(depth * 100);
      slot.style.transform = `translate(-50%, 0) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) perspective(760px) rotateY(${(side * 78).toFixed(2)}deg) rotateZ(${(side * 3.4).toFixed(2)}deg) scale(${(.87 + .13 * depth).toFixed(4)})`;
    });
    const next = mod(Math.round(centre), count);
    if (active !== next) {
      active = next;
      name.textContent = cards[next].dataset.club;
      stars.forEach((star, i) => star.setAttribute("aria-pressed", String(i === next)));
    }
  }

  function measure() {
    width = stage.offsetWidth;
    height = stage.offsetHeight;
    draw();
  }

  function advance(delta) {
    const target = Math.round(state.phase + state.flight) + delta - state.flight;
    gsap.to(state, { phase: target, duration: reduced.matches ? 0 : 1.25,
      ease: "power2.inOut", overwrite: "auto", onUpdate: draw });
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || hovered || document.hidden) return;
    timer = setTimeout(() => {
      advance(1);
      schedule();
    }, 4100);
  }

  function setPaused(value) {
    paused = value;
    const label = paused ? "Play carousel" : "Pause carousel";
    play.dataset.paused = String(paused);
    play.setAttribute("aria-label", label);
    play.title = label;
    schedule();
  }

  function choose(index) {
    const centre = Math.round(state.phase + state.flight);
    const delta = mod(index - centre + Math.floor(count / 2), count) - Math.floor(count / 2);
    setPaused(true);
    advance(delta);
  }
  stars.forEach((star, i) => {
    star.addEventListener("click", () => choose(i));
    star.addEventListener("keydown", event => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 :
        mod(i + (event.key === "ArrowRight" ? 1 : -1), count);
      stars[next].focus();
      choose(next);
    });
  });
  play.addEventListener("click", () => setPaused(!paused));
  gallery.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hovered = true; schedule(); } });
  gallery.addEventListener("pointerleave", () => { hovered = false; schedule(); });
  gallery.addEventListener("focusin", e => { if (e.target !== play) setPaused(true); });
  stage.addEventListener("pointerdown", e => { pointerStart = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointercancel", () => { pointerStart = null; });
  stage.addEventListener("pointerup", e => {
    if (!pointerStart) return;
    const dx = e.clientX - pointerStart.x, dy = e.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    setPaused(true);
    advance(dx < 0 ? 1 : -1);
  });
  stage.addEventListener("dragstart", e => e.preventDefault());
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(gallery);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", () => setPaused(reduced.matches));
  gallery.classList.add("is-orbiting");
  controls.hidden = false;
  measure();
  setPaused(paused);

  if (!window.ScrollTrigger) return;
  gsap.registerPlugin(window.ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const flight = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .55 }
    });
    flight.to(state, { flight: 1.2, onUpdate: draw }, 0)
      .to(orbit, { y: -22, scale: 1.045 }, 0)
      .to(".sky-atmosphere", { yPercent: -9 }, 0)
      .to(".sky-copy", { y: -15 }, 0);
    return () => { state.flight = 0; draw(); };
  });
})();
