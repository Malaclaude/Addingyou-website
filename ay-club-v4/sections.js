/* Each chapter has a readable interval. A still screen has one stop, while
   pinned scenes and long mobile copy have room for natural scrolling inside. */
(() => {
  const {gsap,ScrollTrigger}=window;if(!gsap||!ScrollTrigger)return;
  const quiet=matchMedia('(max-width:850px), (hover:none), (pointer:coarse), (prefers-reduced-motion:reduce)');
  const nodes=[...document.querySelectorAll('main > .hero, .statement, #visit')];
  let bounds=[],glide=null,direction=0,delay=0,lock=0,lastWheel=0,lastY=0,scrollDir=1,down=false,swipe=null;
  const y=()=>Math.max(0,window.scrollY);
  function measure(){
    const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    bounds=nodes.map(el=>{
      const pin=ScrollTrigger.getById(el.id==='story'?'sentence':el.id);
      if(pin&&el.id)return {a:Math.round(pin.start),b:Math.round(pin.end)};
      const a=Math.min(max,Math.round(y()+el.getBoundingClientRect().top));
      if(el.id==='visit')return {a,b:max};
      return {a,b:Math.min(max,a+Math.max(0,el.offsetHeight-innerHeight))};
    });
  }
  function cancel(){
    clearTimeout(delay);glide?.kill();glide=null;lock=0;
  }
  function to(top){
    cancel();
    const from=y(),dist=top-from;
    if(Math.abs(dist)<1)return;
    if(quiet.matches){window.scrollTo(0,top);return}
    direction=Math.sign(dist);
    const play={pos:from};
    const exiting=Math.max(from,top)>bounds[1].b+1;
    const distance=Math.min(1,Math.abs(dist)/innerHeight);
    glide=gsap.to(play,{pos:top,duration:exiting?.45+.51*distance:.36+.39*distance,ease:'sine.inOut',
      onUpdate:()=>window.scrollTo(0,Math.round(play.pos)),
      onComplete:()=>{glide=null;lock=performance.now()+85;lastY=y()}});
  }
  function interval(at){return bounds.findIndex(s=>at>=s.a-1&&at<=s.b+1)}
  // Inside a pin, scroll remains native. Crossing its end first completes the
  // animation so a fast wheel gesture cannot cut off the final words.
  function boundary(delta){
    const at=y(),i=interval(at),dir=Math.sign(delta);
    if(i<0)return null;
    const here=bounds[i],adjacent=bounds[i+dir];
    const edge=dir===1?here.b:here.a;
    if(Math.abs(edge-at)>1){
      if((at+delta-edge)*dir>0){
        // A normal gesture crossing the last few pixels should carry on
        // into the next photograph, instead of stopping against a hard edge.
        if(i===1&&dir===1&&edge-at<Math.min(105,innerHeight*.14))return {go:adjacent.a};
        return {end:edge};
      }
      return null;
    }
    if(!adjacent)return null;
    return {go:dir>0?adjacent.a:adjacent.b};
  }
  function settle(){
    if(down||glide||quiet.matches||!bounds.length)return;
    const at=y();
    if(interval(at)>=0)return;
    const next=bounds.findIndex(s=>s.a>at);
    if(next<1)return;
    const back=bounds[next-1].b,front=bounds[next].a;
    const p=(at-back)/(front-back);
    to((scrollDir>0?p>.10:p>.90)?front:back);
  }
  window.addEventListener('wheel',e=>{
    if(!e.cancelable||quiet.matches||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    const sign=Math.sign(dy),now=performance.now(),tail=now-lastWheel<80;lastWheel=now;
    if(glide&&sign!==direction){cancel();e.preventDefault();settleReverse(sign);return}
    if(glide||(now<lock&&sign===direction)){
      e.preventDefault();if(tail)lock=now+85;return;
    }
    const intent=boundary(dy);
    if(!intent)return;
    e.preventDefault();
    if(intent.end!=null){window.scrollTo(0,intent.end);direction=sign;lock=now+92;return}
    if(Math.abs(dy)>=1.5)to(intent.go);
  },{passive:false});
  function settleReverse(sign){
    const at=y(),next=bounds.findIndex(s=>s.a>at);
    if(next>0)to(sign>0?bounds[next].a:bounds[next-1].b);
  }
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||quiet.matches)return;
    if(e.key==='Escape'){cancel();return}
    if(e.key==='Tab'||e.key==='Home'||e.key==='End'){cancel();return}
    if(e.target.closest('a,button,summary,input,select,textarea,[contenteditable=true]'))return;
    const jump=innerHeight*.84;
    const dy={ArrowDown:54,ArrowUp:-54,PageDown:jump,PageUp:-jump,' ':e.shiftKey?-jump:jump}[e.key];
    if(!dy)return;
    if(glide){e.preventDefault();return}
    const intent=boundary(dy);
    if(intent){e.preventDefault();to(intent.go??intent.end)}
  });
  window.addEventListener('scroll',()=>{
    const at=y();if(Math.abs(at-lastY)>.5)scrollDir=Math.sign(at-lastY);lastY=at;
    if(glide||quiet.matches||down)return;
    clearTimeout(delay);delay=setTimeout(settle,110);
  },{passive:true});
  window.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||quiet.matches)return;
    cancel();down=true;const f=e.touches[0];swipe={i:interval(y()),x:f.clientX,y:f.clientY,start:y()};
  },{passive:true});
  window.addEventListener('touchend',e=>{
    down=false;
    if(quiet.matches){swipe=null;return}
    if(swipe&&swipe.i>=0&&e.changedTouches[0]&&!quiet.matches){
      const pt=e.changedTouches[0],dy=swipe.y-pt.clientY;
      const dir=Math.sign(dy),cur=bounds[swipe.i],adj=bounds[swipe.i+dir];
      if(cur&&adj&&Math.abs(dy)>Math.max(36,Math.abs(pt.clientX-swipe.x))&&Math.abs(swipe.start-(dir>0?cur.b:cur.a))<3){
        to(dir>0?adj.a:adj.b);swipe=null;return;
      }
    }
    swipe=null;clearTimeout(delay);delay=setTimeout(settle,128);
  },{passive:true});
  window.addEventListener('touchcancel',()=>{down=false;swipe=null;settle()},{passive:true});
  document.addEventListener('click',e=>{if(e.target.closest('a,button,summary'))cancel()},true);
  window.addEventListener('pointerdown',cancel,{passive:true});
  window.addEventListener('resize',()=>{cancel();requestAnimationFrame(measure)});
  quiet.addEventListener('change',()=>{down=false;swipe=null;cancel();requestAnimationFrame(measure)});
  ScrollTrigger.addEventListener('refresh',measure);
  window.addEventListener('load',()=>requestAnimationFrame(measure),{once:true});
  document.fonts.ready.then(()=>requestAnimationFrame(measure));
  measure();
})();
