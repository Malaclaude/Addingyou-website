/* The static CSS state exists before first paint. No scroll listener, pin,
   reset on touch or second entrance after a section has come into view. */
(() => {
 const root=document.documentElement;
 if(!root.classList.contains('ay-intro-ready'))return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const mobile=matchMedia('(max-width:850px),(hover:none),(pointer:coarse)');
 const playing=new Map();
 let observer;
 function stop(){
   root.classList.remove('ay-intro-ready');
   observer?.disconnect();
   for(const a of playing.values())a.cancel();
   playing.clear();
 }
 function enter(el){
   observer.unobserve(el);
   if(el.hasAttribute('data-shown'))return;
   el.dataset.shown='';
   if(el.matches(':focus-within')||!root.classList.contains('ay-intro-ready'))return;
   const photo=el.matches('.story-pictures figure,.golf-frame,.case-link,.opening .film,.chapter>.layout>.photo');
   const group=el.matches('.hero .headline>*,.story-pictures figure,.golf-frame');
   const delay=group?Math.min(3,[...el.parentElement.children].indexOf(el))*58:0;
   const y=photo?18:13;
   // Preserve the existing transform on photography and never move the layout.
   const a=el.animate([
     {opacity:0,translate:'0 '+y+'px'},
     {opacity:1,translate:'0 0'}
   ],{duration:photo?620:500,easing:'cubic-bezier(.2,.68,.24,1)',delay,fill:'backwards'});
   playing.set(el,a);
   a.oncancel=a.onfinish=()=>playing.delete(el);
 }
 try{
   if(reduced.matches||!mobile.matches)return stop();
   observer=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting)enter(e.target);
   },{rootMargin:'0px 0px 18px'});
   for(const el of document.querySelectorAll('main :is(.hero .headline>*,.opening-type,.opening .film,.statement h2,.story-pictures figure,.process-text h2,.offer,.journeyHead h2,.golf-frame,.quote blockquote,#clubs h2,.delivery-title,.service-art,#faq h2,.book h2,.chapter-type,.chapter>.layout>.photo,.case-link,.work-index-title)')){
     if(el.offsetHeight===0){el.dataset.shown='';continue}
     observer.observe(el);
   }
   document.addEventListener('focusin',e=>{
     for(const [el,anim] of playing)if(el.contains(e.target))anim.finish();
   });
   reduced.addEventListener('change',stop,{once:true});
   mobile.addEventListener('change',stop,{once:true});
   addEventListener('pageshow',event=>{if(event.persisted)stop()});
   root.dataset.initialised='yes';
 }catch(e){stop()}
})();
