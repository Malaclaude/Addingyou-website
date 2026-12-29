// Mia's story progresses on its own clock. No scroll, wheel or page-key handling.
(()=>{
  const body=document.querySelector('[data-ay-services]');
  const journey=body?.querySelector('#journey');
  if(!journey)return;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const track=journey.querySelector('.track');
  const steps=[...track.children],count=steps.length;
  const head=journey.querySelector('.controls');
  const lower=head.cloneNode(true);
  lower.classList.add('lower');
  track.after(lower);
  const controls=[head,lower];
  const rail=journey.querySelector('.rail');
  const bars=steps.map(()=>document.createElement('i'));
  rail.replaceChildren(...bars);
  rail.setAttribute('aria-hidden','true');
  const dwell=[3200,4200,4100,4100,4400];
  const clock=window.Animation && bars[0].animate;
  let current=0,timer=null,visible=false,paused=false,touch=null;
  let motion=[];
  const format=i=>String(i).padStart(2,'0');
  const playing=()=>!paused&&!reduced.matches&&clock;
  function update(){
    const active=playing();
    controls.forEach(group=>{
      const number=group.querySelector('span'),button=group.querySelector('.story-play');
      number.setAttribute('aria-live',active||group===lower?'off':'polite');
      number.textContent=format(current+1)+' / '+format(count);
      button.hidden=reduced.matches||!clock;
      button.classList.toggle('paused',!active);
      button.setAttribute('aria-label',active?'Pause story':'Play story');
      button.title=active?'Pause story':'Play story';
    });
    const running=active&&visible&&!document.hidden;
    journey.dataset.playback=running?'playing':active?'waiting':'paused';
    if(timer)running?timer.play():timer.pause();
  }
  function select(index,dir=1,animate=true){
    current=(index+count)%count;
    timer?.cancel();timer=null;
    motion.forEach(a=>a.cancel());motion=[];
    const previous=steps.find(s=>s.classList.contains('is-shown'));
    steps.forEach((step,i)=>{
      step.classList.toggle('is-shown',i===current);
      step.setAttribute('aria-hidden',String(i!==current));
      bars[i].className=i<current?'done':i===current?'now':'';
    });
    const next=steps[current];
    if(animate && !reduced.matches && clock && previous && previous!==next){
      const shift=dir*Math.min(48,track.clientWidth*.07);
      motion.push(previous.animate([
        {visibility:'visible',opacity:1,transform:'translateX(0)'},
        {visibility:'visible',opacity:0,transform:'translateX('+(-shift)+'px)'}
      ],{duration:270,easing:'ease-in'}));
      motion.push(next.animate([
        {opacity:0,transform:'translateX('+shift+'px)'},{opacity:1,transform:'translateX(0)'}
      ],{duration:470,delay:110,fill:'backwards',easing:'cubic-bezier(.18,.74,.24,1)'}));
    }
    journey.dataset.current=current+1;
    if(clock&&!reduced.matches){
      const nextTimer=bars[current].animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
        {duration:dwell[current],easing:'linear',fill:'forwards'});
      timer=nextTimer;
      timer.onfinish=()=>{if(nextTimer===timer&&playing()&&visible&&!document.hidden)select(current+1)};
    }
    update();
  }
  function manual(index,dir){paused=true;select(index,dir)}
  controls.forEach(group=>{
    const prev=group.firstElementChild,next=group.lastElementChild;
    prev.disabled=false;
    const play=document.createElement('button');play.type='button';play.className='story-play';
    play.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path class="pause-icon" d="M5.5 4H10v16H5.5zM14 4h4.5v16H14z"/><path class="play-icon" d="M6 3l14 9-14 9z"/></svg>';
    next.before(play);
    play.onclick=()=>{paused=!paused;update()};
    prev.onclick=()=>manual(current-1,-1);
    next.onclick=()=>manual(current+1,1);
  });
  track.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const to={ArrowRight:current+1,ArrowLeft:current-1,Home:0,End:count-1}[e.key];
    if(to==null)return;
    e.preventDefault();manual(to,to<current?-1:1);
  });
  track.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  track.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  track.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
    touch=null;
    if(Math.abs(dx)>Math.max(44,1.35*Math.abs(dy)))manual(current+Math.sign(dx),Math.sign(dx));
  },{passive:true});
  select(0,1,false);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.3;
    update();
  },{threshold:[0,.3]}).observe(track);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>select(current,1,false));
  const q = (s) => body.querySelector(s);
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
    ".step2 .stepCopy p:first-of-type",
  ];
  const pics = [".poster img", ".ticket img", ".postcard img"];
  const stories = {
    gym: {
      copy: fields.map((s) => q(s).innerHTML),
      images: ["strength", "weights", "training"],
    },
    padel: {
  "images": [
    "action",
    "kit",
    "coach"
  ],
  "copy": [
    "New to<br>padel?",
    "Beginner social",
    "Saturday · Racket included",
    "Mia sees the coach pair up beginners. She can come on her own.",
    "We film the social and invite local players to try it.",
    "Mia books for Saturday. A racket and playing partner are included.",
    "Do I need to bring my own racket?",
    "We’ve got one for you. Just bring trainers and water.",
    "Same group next week?",
    "Mia wants to play with the same group next week.",
    "Beginner social<strong>Attended</strong>",
    "She replies to the reminder to check what to bring."
  ]
},
    spa: {
  "images": [
    "relax",
    "pool",
    "visit"
  ],
  "copy": [
    "A weekday<br>swim",
    "Midweek spa tour",
    "Wednesday · 20 minutes",
    "Mia works weekends. She sees the pool on a quiet Wednesday.",
    "We advertise weekday tours to people nearby.",
    "Mia books a Wednesday morning tour.",
    "Can I see the sauna as well?",
    "Yes, Sam will show you round the pool and sauna.",
    "Ready for a swim?",
    "Mia asks about swimming before work on Fridays.",
    "Club tour<strong>Attended</strong>",
    "Her reminder names her host. Mia asks what’s included."
  ]
},
  };
  const storyButtons = [...body.querySelectorAll("[data-story]")];
  // Keep the previous photo in place while the replacement decodes.
  let storyVersion = 0;
  let swap;
  function replacePhotos(images) {
    const version = ++storyVersion;
    images.forEach((name, i) => {
      const next = new Image();
      next.src = "/ay-club-v4/site-body/assets/" + name + ".webp";
      const apply = () => {
        if (version === storyVersion) q(pics[i]).src = next.src;
      };
      if (next.decode) next.decode().then(apply, apply);
      else apply();
    });
  }
  storyButtons.forEach((button) =>
    button.addEventListener("click", () => {
      if(button.getAttribute('aria-pressed')==='true'){select(0,1,false);return}
      select(0,1,false);
      const key = button.dataset.story,
        story = stories[key];
      storyButtons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      fields.forEach((s, i) => (q(s).innerHTML = story.copy[i]));
      replacePhotos(story.images);
      q(".poster span").textContent =
        key === "spa" ? "Book a tour" : "Try your first session";
      q(".step0 h3").textContent = ({spa:"Mia sees the pool.",padel:"Mia sees the social.",gym:"Mia sees the class in action."})[key];
      q(".step1 h3").textContent = key==="spa"?"She books a tour.":"She books a place.";
      q(".step3 .stepCopy p:last-of-type").textContent = key==="spa"
        ? "We send the opening times, weekday price and a link to join."
        : "We send the membership options she discussed with your team.";
      swap?.cancel();
      if (!reduced.matches && steps[current].animate) {
        swap = steps[current].querySelector(".stepCopy").animate(
          [{ transform: "translate3d(0,6px,0)" }, { transform: "none" }],
          { duration: 280, easing: "cubic-bezier(.2,.75,.25,1)" },
        );
      }
    }),
  );
})();
