(() => {
  const work=document.querySelector('#work .golf-gallery');
  if(!work||!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const desktop='(min-width:851px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)';
  gsap.matchMedia().add(desktop,()=>{
    // Scroll controls the whole sequence, including the ball. No timer runs offscreen.
    const frames=work.querySelectorAll('.golf-frame'),main=frames[0].querySelector('img');
    const path=work.querySelector('.flight'),ball=work.querySelector('.ball');
    const length=path.getTotalLength(),swing={fraction:1};
    const place=()=>{
      const p=path.getPointAtLength(length*swing.fraction);
      ball.setAttribute('cx',p.x);
      ball.setAttribute('cy',p.y);
    };
    const timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:work,start:'top 94%',end:'bottom 12%',scrub:.42,invalidateOnRefresh:true,
    }});
    timeline.fromTo(frames[0],{y:26},{y:0,duration:.31},0)
      .fromTo(main,{scale:1.07,yPercent:1.8},{scale:1.045,yPercent:-1.8,duration:1},0)
      .fromTo(frames[1],{y:32},{y:0,duration:.28},.07)
      .fromTo(frames[2],{y:46},{y:0,duration:.28},.11)
      .fromTo(path,{strokeDashoffset:1},{strokeDashoffset:0,duration:.42,ease:'power1.inOut'},.03)
      .fromTo(swing,{fraction:0},{fraction:1,duration:.42,ease:'power1.inOut',onUpdate:place},.03);
    return ()=>{swing.fraction=1;place()};
  });
})();
