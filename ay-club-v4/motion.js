(() => {
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{

    const story=document.querySelector('.statement'),line=story.querySelector('h2');
    story.classList.add('moving');
    const frames=[...story.querySelectorAll('figure')];
    const parallax=progress=>{

      frames.forEach((el,i)=>{
        const dir=i%2?-1:1, k=progress-.5,compact=innerWidth<innerHeight*.82;
        el.style.transform='translate3d('+(-k*(compact?[5,4,4,5]:[15,8,10,15])[i])+'vw,'+(k*dir*4)+'vh,0) rotate('+(dir*5-k*6)+'deg)';
        el.firstElementChild.style.transform='scale('+(1.13+k*dir*.15)+') translate3d('+(dir*k*6)+'%,0,0)';
      });
    };
    parallax(0);
    const travel=()=>Math.max(0,line.scrollWidth-story.clientWidth);
    // One typeset line. Both the pictures and the type follow the same
    // damped progress, so a trackpad or a stepped wheel can reverse smoothly.
    const progress={value:0};
    const place=gsap.quickSetter(line,'x','px');
    let distance=travel();
    const draw=()=>{place(-progress.value*distance);parallax(progress.value)};
    const sentence=gsap.to(progress,{value:1,ease:'none',onUpdate:draw,scrollTrigger:{
      id:'sentence',trigger:story,pin:true,scrub:.37,start:'top top',
      end:()=>'+='+Math.max(innerHeight*.76,travel()*.97),anticipatePin:1,
      onRefresh:()=>{distance=travel();draw()}
    }});
    // The next scene comes up underneath a dissolving lower edge. Tie its
    // movement to distance so a reversal lands on exactly the same frame.
    const visit=document.getElementById('visit');
    const cross=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:visit,start:'top bottom',end:'top top',scrub:true,invalidateOnRefresh:true
    }});
    cross.to(story,{'--blend':'58%',duration:.54},0)
      .to(story.querySelector('.story-pictures'),{yPercent:-3,opacity:.2,duration:.85},0)
      .fromTo(visit.querySelector('.process-pic'),{scale:.945,y:24},{scale:1,y:0,duration:.94},0)
      .fromTo(visit.querySelector('.process-text'),{y:45,opacity:.25},{y:0,opacity:1,duration:.74},.13);
    return ()=>{place(0);story.classList.remove('moving');frames.forEach(el=>{el.style.removeProperty('transform');el.firstElementChild.style.removeProperty('transform')})};
  });
  // Remeasure after the fonts and images load.
  const refit=()=>requestAnimationFrame(()=>{ScrollTrigger.sort();ScrollTrigger.refresh()});
  document.fonts.ready.then(refit);
  if(['#testimonial','#clubs','#faq','#work','#services','#journey','#book'].includes(location.hash)){
    window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(location.hash)document.querySelector(location.hash)?.scrollIntoView({block:location.hash==='#testimonial'?'center':'start'});
    })),{once:true});
  }
  window.addEventListener('load',refit,{once:true});
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  gsap.matchMedia().add('(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
    for(const copy of document.querySelectorAll('.hero .headline')){
      gsap.from(copy.children,{y:24,autoAlpha:0,duration:.8,ease:'power2.out',stagger:.06,clearProps:'transform,opacity,visibility'});
    }
  });
  gsap.matchMedia().add('(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
    gsap.utils.toArray('.offers,.quote').forEach(el=>{
      const group=el.classList.contains('offers')?el.children:el;
      gsap.from(group,{y:18,stagger:.065,duration:.72,ease:'power2.out',clearProps:'transform',scrollTrigger:{trigger:el,start:'top 92%',once:true}});
    });
  });
  const menu=document.querySelector('#ay-links'),toggle=document.querySelector('.ay-toggle');
  function setMenu(open){
    toggle.setAttribute('aria-expanded',String(open));
    menu.classList.toggle('open',open);
  }
  toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))setMenu(false)});
  document.addEventListener('focusin',e=>{
    if(menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target))setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus({preventScroll:true})}
  });
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const section=document.getElementById(a.hash.slice(1));
    if(!section)return;
    e.preventDefault();setMenu(false);
    const pin=ScrollTrigger.getById(a.hash==='#story'?'sentence':a.hash.slice(1));
    const top=pin?pin.start+1:window.scrollY+section.getBoundingClientRect().top;
    window.scrollTo({top,behavior:quiet.matches?'instant':'smooth'});
    if(section.id!=='top')section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
  }));
})();
