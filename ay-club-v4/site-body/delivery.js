// The service description remains a normal list. The scene follows its reading position.
(() => {
  const section = document.querySelector('#delivery');
  if (!section || !window.ResizeObserver || !window.IntersectionObserver) return;
  const layout = matchMedia('(min-width:851px) and (min-height:610px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const view = section.querySelector('.delivery-view');
  const stage = section.querySelector('.delivery-stage');
  const list = section.querySelector('.service-list');
  const steps = [...list.querySelectorAll('li')];
  const scenes = steps.map(step => step.querySelector('.service-art'));
  const copy = steps.map(step => step.querySelector('.service-copy'));
  const clamp = n => Math.max(0, Math.min(n, 1));
  let position = -1, frame = 0, onScreen = false, anchors = [], centers = [];

  function show(index) {
    if (index === position) return;
    position = index;
    steps.forEach((step,i) => {
      step.classList.toggle('is-active', i === index);
      step.classList.toggle('is-past', i < index);
      scenes[i].classList.toggle('is-current', i === index);
      scenes[i].classList.toggle('is-before', i < index);
    });
  }

  function paint() {
    frame = 0;
    if (!layout.matches || !centers.length) return;
    const point = innerHeight * .43 - list.getBoundingClientRect().top;
    let active = 0;
    while (active < centers.length - 1 && point >= (centers[active] + centers[active + 1]) / 2) active++;
    const span = anchors[anchors.length - 1] - anchors[0];
    const progress = clamp((point - anchors[0]) / Math.max(span, 1));
    const drift = Math.sin(progress * 4 * Math.PI - 1);
    list.style.setProperty('--service-fill', progress.toFixed(4));
    stage.style.setProperty('--service-drift', drift.toFixed(3));
    show(active);
  }

  function measure() {
    if (!layout.matches) return;
    const y = list.getBoundingClientRect().top;
    const rects = copy.map(el => el.getBoundingClientRect());
    centers = rects.map(r => r.top - y + r.height / 2);
    anchors = rects.map(r => r.top - y + 11);
    list.style.setProperty('--service-first', anchors[0] + 'px');
    list.style.setProperty('--service-extent', (anchors[anchors.length - 1] - anchors[0]) + 'px');
    view.style.setProperty('--service-sticky', Math.max(20,(innerHeight - view.offsetHeight) / 2) + 'px');
    request();
  }
  function request() {
    if (onScreen && !frame && layout.matches) frame = requestAnimationFrame(paint);
  }
  function scroll() {
    if (onScreen) request();
  }
  const resize = new ResizeObserver(measure);
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) measure();
  },{rootMargin:'120px 0px'});
  function update() {
    if (layout.matches) {
      section.classList.add('delivery-scroll');
      stage.append(...scenes);
      show(0);
      resize.observe(list);
      resize.observe(view);
      copy.forEach(node => resize.observe(node));
      observer.observe(section);
      window.addEventListener('resize',measure);
      window.addEventListener('scroll',scroll,{passive:true});
    } else {
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('resize',measure);
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      position = -1;
      onScreen = false;
      section.classList.remove('delivery-scroll');
      scenes.forEach((scene,i) => {
        steps[i].prepend(scene);
        steps[i].classList.remove('is-active','is-past');
        scene.classList.remove('is-current','is-before');
      });
    }
  }
  update();
  layout.addEventListener('change',update);
})();
