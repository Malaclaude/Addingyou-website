(()=>{
 const menu=document.querySelector('#ay-links'),toggle=document.querySelector('.ay-toggle');
 const show=open=>{toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open)};
 toggle.addEventListener('click',()=>show(!menu.classList.contains('open')));
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))show(false)});
  document.addEventListener('focusin',e=>{
    if(menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target))show(false);
  });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){show(false);toggle.focus()}});
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);
 const desktop=gsap.matchMedia();
 desktop.add('(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
   const all=gsap.utils.toArray, lines=[];
   const clean='transform,opacity,visibility,clipPath';
   const intro=gsap.timeline({defaults:{ease:'power3.out'}});
   intro.from('.opening-type > *',{y:22,autoAlpha:0,duration:.64,stagger:.062,clearProps:clean})
        .from('.opening .label i',{scaleX:0,duration:.71,clearProps:'transform'},.12);
   const accent=document.querySelector('h1 span');
   if(accent)gsap.fromTo(accent,{color:getComputedStyle(accent.parentElement).color},{color:getComputedStyle(accent).color,duration:.8,ease:'power1.inOut',
     clearProps:'color',delay:.14});
   const strip=document.querySelector('.stills');
   if(strip){
     const frames=all('.still',strip);
     gsap.from(frames,{duration:.92,stagger:{each:.07,from:'center'},y:55,opacity:0,ease:'power3.out',clearProps:'opacity,transform'});
     gsap.fromTo(strip,{scale:1},{scale:1.046,y:-16,ease:'none',scrollTrigger:{trigger:'.opening',start:'top top',end:'bottom top',scrub:.42}});
   }
   all('[data-lens]').forEach(pic=>{
     const cover=pic.closest('.opening'),wide=pic.classList.contains('wide');
     if(cover&&document.body.classList.contains('location')){
       gsap.fromTo(pic.firstElementChild,{scale:1.125,yPercent:-4.8},{scale:1.125,yPercent:4.8,ease:'none',scrollTrigger:{trigger:cover,start:'top top',end:'bottom top',scrub:.3}});
       return;
     }
     const turn=pic.closest('.reverse')?-1:1;
     gsap.fromTo(pic,{clipPath:'inset(9% 14% 9% 14% round 22px)'},{clipPath:'inset(0% 0% 0% 0% round 16px)',
       duration:.96,ease:'power3.out',clearProps:'clipPath',
       scrollTrigger:cover?undefined:{trigger:pic.parentElement,start:'top 94%',once:true}});
     if(wide||pic.querySelector('img[src*="elevate-photo-away-day"]')||pic.querySelector('img[src*="elevate-"][src$=".png"]'))return;
     const distance=cover?32:18;
     const drift=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pic, start:cover?'top top+=90':'top bottom',end:'bottom top',scrub:.35}});
     drift.fromTo(pic,{y:cover?0:distance*turn},{y:-distance*turn},0)
          .fromTo(pic.firstElementChild,{scale:1.064,yPercent:-2.45*turn},{scale:1.064,yPercent:2.45*turn},0);
   });
   all('.case-caption').forEach(el=>gsap.from(el.children,{opacity:.25,y:16,duration:.63,stagger:.04,ease:'power3.out',clearProps:clean,scrollTrigger:{trigger:el,start:'top 94%',once:true}}));
   all('.visit-stack').forEach(stack=>{
     const front=stack.querySelector('.member'),guest=stack.querySelector('.guest');
     const exchange=gsap.timeline({scrollTrigger:{trigger:stack.closest('.layout'),start:'top 79%',end:'bottom 71%',scrub:.35},
       defaults:{duration:1,ease:'power2.inOut'}});
     exchange.fromTo(guest,{rotation:-2,xPercent:14,yPercent:14},{rotation:-9,xPercent:0,yPercent:0},0)
             .fromTo(front,{rotation:6,yPercent:16,clipPath:'inset(0% 100% 0% 0% round 15px)'},{rotation:1,yPercent:0,clipPath:'inset(0% 0% 0% 0% round 15px)'},0)
             .fromTo(front.querySelector('svg'),{xPercent:21},{xPercent:0},0);
   });
   all('.steps').forEach(list=>{
     const rule=document.createElement('span');
     rule.className='runway';rule.setAttribute('aria-hidden','true');
     rule.innerHTML='<i></i><b></b>';list.before(rule);lines.push(rule);
     
     const move=gsap.timeline({scrollTrigger:{trigger:list,start:'top 68%',end:'bottom 52%',scrub:.18,invalidateOnRefresh:true},defaults:{ease:'none'}});
     move.fromTo(rule.firstElementChild,{scaleY:0},{scaleY:1},0)
         .fromTo(rule.lastElementChild,{y:-4},{y:()=>rule.clientHeight-4},0);
     all('li',list).forEach(li=>{
       gsap.from(li,{x:24,ease:'power3.out',duration:.74,clearProps:'transform',scrollTrigger:{trigger:li,start:'top 95%',once:true}});
       gsap.fromTo(li.querySelector('h3'),{color:'#171925'},{color:'#3857ad',ease:'none',scrollTrigger:{trigger:li,start:'top 71%',end:'top 53%',scrub:.21}});
     });
   });
   all('.chapter-type,.notice-grid article>h2,.book').forEach(el=>{
     const nodes=el.classList.contains('chapter-type') ? el.querySelectorAll('h2,p,.read-on') :
       el.classList.contains('book') ? el.querySelectorAll('.founder,h2,p,.ay-call') : el;
     gsap.from(nodes,{y:24,opacity:.23,stagger:.05,ease:'power3.out',duration:.64,clearProps:clean,
       scrollTrigger:{trigger:el,start:'top 96%',once:true}});
   });
   const entries=all('.notice-grid aside a[href^="#"]');
   entries.forEach(a=>{
     const heading=document.getElementById(a.hash.slice(1)); if(!heading)return;
     const mark=()=>entries.forEach(link=>link===a?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
     ScrollTrigger.create({trigger:heading,start:'top 37%',end:'bottom 37%',onEnter:mark,onEnterBack:mark});
   });
   return ()=>{lines.forEach(line=>line.remove());entries.forEach(link=>link.removeAttribute('aria-current'))};
 });
})();
