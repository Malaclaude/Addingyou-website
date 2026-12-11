// Keep the shared footer pointed at AY's current Instagram profile on older pages.
for (const link of document.querySelectorAll('a[href="https://www.instagram.com/addingyouu"]')) {
  link.href = "https://www.instagram.com/addingyoultd/";
}

const byId = (id) => document.getElementById(id);
const nav = byId("nav"),
  menu = byId("menu");
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (nav.classList.contains("open") && !menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (document.querySelector(".track")) {
  // Native scroll snapping keeps touch, keyboard and trackpad navigation in sync.
  const track = document.querySelector(".track");
  const steps = [...track.children];
  const rail = document.querySelector(".rail div");
  const controls = document.querySelector(".controls");
  const lower = controls.cloneNode(true);
  lower.classList.add("lower");
  lower.querySelector("span").removeAttribute("aria-live");
  track.after(lower);
  const groups = [controls, lower];
  // Measure once per layout change. The scroll path only reads scrollLeft.
  let current = -1;
  let offsets = [];
  function measure() {
    const start = steps[0].offsetLeft;
    const end = track.scrollWidth - track.clientWidth;
    offsets = steps.map(step => Math.min(step.offsetLeft - start, end));
    sync();
  }
  function show(index) {
    if (index === current) return;
    current = index;
    for (const group of groups) {
      group.firstElementChild.disabled = index === 0;
      group.lastElementChild.disabled = index === steps.length - 1;
      group.querySelector("span").textContent =
        "0" + (index + 1) + " / 0" + steps.length;
    }
    rail.style.transform = "translateX(" + 100 * index + "%)";
  }
  function go(index) {
    index = Math.max(0, Math.min(steps.length - 1, index));
    show(index);
    track.scrollTo({
      left: offsets[index],
      behavior: reduced.matches
        ? "instant"
        : "smooth",
    });
  }
  groups.forEach((group) => {
    group.firstElementChild.onclick = () => go(current - 1);
    group.lastElementChild.onclick = () => go(current + 1);
  });
  track.addEventListener("keydown", (e) => {
    const keys = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: steps.length - 1,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      go(keys[e.key]);
    }
  });
  function sync() {
    const left = track.scrollLeft;
    let nearest = 0;
    for (let i = 1; i < offsets.length; i++) {
      if (Math.abs(left - offsets[i]) < Math.abs(left - offsets[nearest])) nearest = i;
    }
    show(nearest);
  }
  if ("onscrollend" in track) {
    track.addEventListener("scrollend", sync, { passive: true });
  } else {
    let settle;
    track.addEventListener("scroll", () => {
      clearTimeout(settle);
      settle = setTimeout(sync, 100);
    }, { passive: true });
  }
  measure();
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    resize.observe(steps[0]);
  } else {
    window.addEventListener("resize", measure);
  }
  const types = [...document.querySelectorAll(".sectorList details")];
  const photos = document.querySelectorAll(".sectorPics img");
  function select(i) {
    photos.forEach((p, n) => p.classList.toggle("active", i === n));
  }
  select(0);
  types.forEach((item, i) =>
    item.addEventListener("toggle", () => {
      if (item.open) {
        select(i);
        types.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    }),
  );

  // The example can change club type without losing the reader's place.
  const q = (s) => document.querySelector(s);
  const fields = [
    ".poster b",
    ".ticket b",
    ".ticket small",
    ".step0 .stepCopy p:first-of-type",
    ".step0 .stepCopy p:last-of-type",
    ".step1 .stepCopy p:first-of-type",
    ".chat span:nth-child(2)",
    ".chat span:nth-child(3)",
    ".postcard b",
    ".step3 .stepCopy p:first-of-type",
    ".ledger div:nth-of-type(2)",
  ];
  const pics = [".poster img", ".ticket img", ".postcard img"];
  const stories = {
    gym: {
      copy: fields.map((s) => q(s).innerHTML),
      images: ["strength", "weights", "training"],
    },
    padel: {
      images: ["action", "kit", "coach"],
      copy: [
        "Never played<br>padel?",
        "Intro to padel",
        "£12 · Saturday · Racket included",
        "Mia likes the look of padel but has nobody to play with. A short clip shows how the club pairs people up at a beginner social.",
        "We film a real session and invite solo players within easy travelling distance. We compare which ads bring people onto the court.",
        "Mia sees the price, checks what’s included and books a place without having to organise a group.",
        "Do I need to bring my own racket?",
        "We’ve got one ready for you. Just bring trainers and water.",
        "Same time next week?",
        "Mia enjoyed playing with the group. The club invites her to a weekly social and explains what regular games would cost as a member.",
        "Intro session<strong>Attended</strong>",
      ],
    },
    spa: {
      images: ["relax", "pool", "visit"],
      copy: [
        "A quieter<br>weekday.",
        "Midweek spa tour",
        "Complimentary · Wednesday · 20 minutes",
        "Mia wants somewhere nearby to swim and unwind on her days off. A short tour shows her exactly what a weekday membership includes.",
        "We film the pool and recovery spaces during the hours you want to fill. Local ads invite people to look around before committing.",
        "Mia checks the access hours and picks a time to see the facilities. The membership team receives her details before the tour.",
        "Can I see the pool and sauna as well?",
        "Of course. Sam will show you both and talk you through weekday access.",
        "Make it a weekly swim.",
        "After her tour, Mia gets the weekday price, access hours and a direct link to join. She can reply if she still has questions.",
        "Club tour<strong>Attended</strong>",
      ],
    },
  };
  const storyButtons = [...document.querySelectorAll("[data-story]")];
  // Keep the previous photo in place while the replacement decodes.
  let storyVersion = 0;
  let swap;
  function replacePhotos(images) {
    const version = ++storyVersion;
    images.forEach((name, i) => {
      const next = new Image();
      next.src = "/club-assets/" + name + ".webp";
      const apply = () => {
        if (version === storyVersion) q(pics[i]).src = next.src;
      };
      if (next.decode) next.decode().then(apply, apply);
      else apply();
    });
  }
  storyButtons.forEach((button) =>
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      const key = button.dataset.story,
        story = stories[key];
      storyButtons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      fields.forEach((s, i) => (q(s).innerHTML = story.copy[i]));
      replacePhotos(story.images);
      q(".poster span").textContent =
        key === "spa" ? "Book a tour ↗" : "Try your first session ↗";
      q(".step1 h3").textContent =
        key === "spa" ? "She books a tour." : "She books a first visit.";
      q(".step3 .stepCopy p:last-of-type").textContent =
        key === "spa"
          ? "We tailor the follow-up to the facilities each guest wants to use. Missed tours get a fresh invitation and your team knows who needs a call."
          : "We build different follow-ups for people who attended, missed their visit or want to talk first. Your team gets a call list and a clear record of each conversation.";
      swap?.cancel();
      if (!reduced.matches && steps[current].animate) {
        swap = steps[current].querySelector(".stepCopy").animate(
          [{ transform: "translate3d(0,6px,0)" }, { transform: "none" }],
          { duration: 280, easing: "cubic-bezier(.2,.75,.25,1)" },
        );
      }
    }),
  );
}

// One observer across home and service pages. Add motion-in to any section
// or sibling cards. Content stays visible with scripts off or motion reduced.
if ("IntersectionObserver" in window && !reduced.matches) {
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => {
    const siblings = new Map();
    const viewport = window.innerHeight;
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      const initial = !seen.has(target);
      seen.add(target);
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.matches(".constellation")) {
        target.classList.add("play");
        continue;
      }
      // Never pull already visible content down after paint or a deep link.
      if (initial && boundingClientRect.top < viewport) continue;
      if (boundingClientRect.bottom <= 0) continue;
      const parent = target.parentElement;
      const order = siblings.get(parent) || 0;
      siblings.set(parent, order + 1);
      target.style.setProperty("--delay", Math.min(order, 3) * 45 + "ms");
      target.classList.add("arrive");
    }
  }, { rootMargin: "0px 0px 64px", threshold: 0 });
  document.querySelectorAll(
    ".motion-in,.ed-grid > a,.ed-more,.nextCall,.reveal:not(.feature),.constellation,.totals>div,.combined,.pipeline,.person,.results>div,.sectorPics,.sectorList details",
  ).forEach(el => observer.observe(el));
}
