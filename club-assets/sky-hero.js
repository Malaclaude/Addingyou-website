(() => {
  const { gsap, ScrollTrigger } = window;
  const hero = document.querySelector(".sky-hero");
  if (!hero || !gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add({
    motion: "(prefers-reduced-motion: no-preference)",
    pointer: "(hover: hover) and (pointer: fine)",
    narrow: "(max-width: 600px)"
  }, ({ conditions }) => {
    if (!conditions.motion) return;
    const slots = [...hero.querySelectorAll(".sky-slot")];
    const stage = hero.querySelector(".sky-stage");
    const orbit = hero.querySelector(".sky-orbit");
    const clouds = hero.querySelector(".sky-atmosphere");
    const distance = conditions.narrow ? 0.45 : 1;

    gsap.from(slots.map(slot => slot.firstElementChild), {
      y: 36 * distance, rotationX: -17, scale: .95, duration: 1.05,
      stagger: { each: .085, from: "center" }, ease: "power3.out"
    });
    const flight = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .55 }
    });
    flight.to(clouds, { yPercent: 14, scale: 1.09 }, 0)
      .to(stage, { y: -104 * distance, scale: 1.12 }, 0)
      .to(".sky-copy", { y: -28 * distance }, 0);
    slots.forEach((slot, index) => {
      const side = index - 2;
      flight.to(slot, {
        x: side * 26 * distance,
        y: (Math.abs(side) * 17 - 34) * distance,
        rotationY: "+=" + side * 8
      }, 0);
    });
    if (!conditions.pointer) return;
    const yaw = gsap.quickTo(orbit, "rotationY", {duration:.75, ease:"power3.out"});
    const pitch = gsap.quickTo(orbit, "rotationX", {duration:.75, ease:"power3.out"});
    function look(e) {
      const r = hero.getBoundingClientRect();
      yaw(5 * ((e.clientX - r.left) / r.width - .5));
      pitch(-3 * ((e.clientY - r.top) / r.height - .5));
    }
    function centre() { yaw(0); pitch(0); }
    hero.addEventListener("pointermove", look);
    hero.addEventListener("pointerleave", centre);
    return () => {
      hero.removeEventListener("pointermove", look);
      hero.removeEventListener("pointerleave", centre);
    };
  }, hero);
})();
