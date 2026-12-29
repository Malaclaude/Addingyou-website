(()=>{
 const clubs=document.getElementById('clubs');
 if(!clubs)return;
 const panels=[...clubs.querySelectorAll('details')], frame=clubs.querySelector('.sectorPics');
 const photos=[...frame.querySelectorAll('img')];
 const symbols=[
   'M3 10v8m4-11v14m14-14v14m4-11v8M1 14h2m4 0h14m4 0h2M3 12h4m0 4H3m18-4h4m0 4h-4',
   'M10 20V2l13 5-13 5M7 16c-7 2-6 9 7 9 14 0 14-9 1-9M17 20h1',
   'M25 14a11 11 0 1 1-22 0 11 11 0 1 1 22 0M14 3v5M14 20v5M8 14H3m17 0h5M17 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
   'M14 24C6 24 2 18 2 10c8 0 12 6 12 14Zm0 0c8 0 12-6 12-14-8 0-12 6-12 14Zm-5-12q1-5 5-9 4 4 5 9',
   'M3 25l7-8m-1 2C3 10 16-2 23 5s-5 20-14 14Zm-3 3-1-1M14 10h.2m4-1h.2M13 14h.2m4-1h.2M25 23a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
 ];
 const spine=document.createElement('div');spine.className='spine';frame.append(spine);
 const bars=panels.map(()=>spine.appendChild(document.createElement('i')));
 let selected=-1,swap;
 function choose(i){
   if(i===selected)return;
   const previous=selected;
   selected=i;
   bars.forEach((bar,n)=>bar.classList.toggle('on',i===n));
   photos.forEach((p,n)=>p.classList.toggle('active',i===n));
   if(swap&&previous!==-1)swap(photos[i],photos[previous],i>previous);
 }
 panels.forEach((item,i)=>{
   const heading=item.querySelector('summary');
   heading.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 28 28"><path d="'+symbols[i]+'"/></svg>');
   item.addEventListener('toggle',()=>{
     if(!item.open)return;
     choose(i);
     panels.forEach(other=>{if(other!==item)other.open=false});
   });
 });
 choose(Math.max(0,panels.findIndex(p=>p.open)));
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.matchMedia().add('(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
   frame.classList.add('animated');
   const cleanup='visibility,zIndex,clipPath';
   gsap.from(panels,{y:22,stagger:.065,ease:'power3.out',duration:.73,clearProps:'transform',scrollTrigger:{trigger:clubs,start:'top 85%',once:true}});
   gsap.fromTo(frame,{clipPath:'inset(11% 8% 11% 8% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:.97,ease:'power3.out',clearProps:'clipPath',scrollTrigger:{trigger:frame,start:'top 93%',once:true}});
   gsap.fromTo(photos,{scale:1.1,yPercent:-4.3},{scale:1.1,yPercent:4.3,ease:'none',scrollTrigger:{trigger:frame,start:'top bottom',end:'bottom top',scrub:.45}});
   let reveal;
   swap=(next,prev,down)=>{
     reveal?.kill();gsap.set(photos,{clearProps:cleanup});
     prev.style.visibility='visible';prev.style.zIndex='1';next.style.zIndex='2';
     reveal=gsap.fromTo(next,{clipPath:down?'inset(0% 0% 100% 0%)':'inset(100% 0% 0% 0%)'},
       {clipPath:'inset(0% 0% 0% 0%)',duration:.63,ease:'power3.inOut',onComplete:()=>gsap.set(photos,{clearProps:cleanup})});
   };
   return ()=>{swap=null;reveal?.kill();frame.classList.remove('animated');gsap.set(photos,{clearProps:cleanup})};
 });
})();
