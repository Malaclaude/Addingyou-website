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
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
if(document.querySelector(".track")){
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
let current = 0;
const offsets = () =>
  steps.map((step) =>
    Math.min(
      step.offsetLeft - steps[0].offsetLeft,
      track.scrollWidth - track.clientWidth,
    ),
  );
function show(index) {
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
    left: offsets()[index],
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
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
let settle;
function sync() {
  const distances = offsets().map((x) => Math.abs(track.scrollLeft - x));
  show(distances.indexOf(Math.min(...distances)));
}
track.addEventListener(
  "scroll",
  () => {
    clearTimeout(settle);
    settle = setTimeout(sync, 100);
  },
  { passive: true },
);
new ResizeObserver(sync).observe(track);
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
storyButtons.forEach((button) =>
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const key = button.dataset.story,
      story = stories[key];
    storyButtons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b === button)),
    );
    fields.forEach((s, i) => (q(s).innerHTML = story.copy[i]));
    pics.forEach((s, i) => (q(s).src = "/club-assets/" + story.images[i] + ".webp"));
    q(".poster span").textContent =
      key === "spa" ? "Book a tour ↗" : "Try your first session ↗";
    q(".step1 h3").textContent =
      key === "spa" ? "She books a tour." : "She books a first visit.";
    q(".step3 .stepCopy p:last-of-type").textContent =
      key === "spa"
        ? "We tailor the follow-up to the facilities each guest wants to use. Missed tours get a fresh invitation and your team knows who needs a call."
        : "We build different follow-ups for people who attended, missed their visit or want to talk first. Your team gets a call list and a clear record of each conversation.";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      steps[current].animate([{ opacity: 0.45 }, { opacity: 1 }], {
        duration: 400,
        easing: "ease-out",
      });
    }
  }),
);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add(
          target.matches(".constellation") ? "play" : "arrive",
        );
        observer.unobserve(target);
      }),
    { threshold: 0.15 },
  );
  document
    .querySelectorAll(
      ".constellation,.totals>div,.combined,.pipeline,.person,.results>div,.sectorList details",
    )
    .forEach((el) => {
      el.style.setProperty(
        "--delay",
        Math.min(3, [...el.parentElement.children].indexOf(el)) * 65 + "ms",
      );
      observer.observe(el);
    });
}
}
