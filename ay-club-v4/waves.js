/* One continuous dot wave, colour and density set for the surface behind it.
   Bending the wave changes only dot positions, never the photos or the words. */
(()=>{
  // Mobile gets a CSS colour wash, with no animation loop or canvas allocation.
  const desktop=matchMedia('(min-width:851px) and (hover:hover) and (pointer:fine)');
  const quiet=matchMedia('(prefers-reduced-motion:reduce)');
  const fields=[];
  const pointer={x:0,y:0,tx:0,ty:0,active:false,power:0};
  let raf=0,previous=-100;
  const add=(el,kind,colour,alpha,size)=>{
    if(!el)return;
    const c=document.createElement('canvas');
    c.setAttribute('aria-hidden','true');c.className='wave wave-'+kind;
    el.appendChild(c);
    const field={el:c,kind,ctx:c.getContext('2d'),colour,alpha,size,visible:false};
    fields.push(field);
    new IntersectionObserver(([item])=>{field.visible=item.isIntersecting;request()}).observe(c);
    new ResizeObserver(request).observe(c);
  };
  function mount(){
    if(!desktop.matches || fields.length)return;
    const hero=document.querySelector('.site-main > .hero');
    if(hero){
      add(hero,'frame','187,206,255',1.1,1.08);
      new MutationObserver(request).observe(hero,{attributes:true,attributeFilter:['data-playback']});
    }
    add(document.querySelector('.statement'),'story','201,213,255',1,1);
    document.querySelectorAll('.journey,.endorsement,.delivery,.opening').forEach(el=>add(el,'night','201,213,255',1,1));
    add(document.querySelector('.end-mesh'),'end','201,213,255',1,1);
  }
  mount();
  desktop.addEventListener('change',()=>{mount();request()});
  function draw(f,time){
    const {el:c,ctx,kind,colour,alpha,size}=f;
    const {width:w,height:h,left,top}=c.getBoundingClientRect();
    if(!w||!h)return;
    const edge=kind==='frame';
    // The photo is opaque. Skip the middle of the field and freeze the
    // surrounding points when the same control pauses the court.
    const frame=edge?c.parentElement.querySelector('.base'):null;
    const paused=edge && c.parentElement.dataset.playback==='paused';
    const d=Math.min(window.devicePixelRatio||1,1.6);
    const width=Math.round(w*d),height=Math.round(h*d);
    if(paused && c.width===width && c.height===height)return;
    if(c.width!==width||c.height!==height){
      c.width=width;c.height=height;ctx.setTransform(d,0,0,d,0,0);
    }
    ctx.clearRect(0,0,w,h);
    const fx=pointer.x-left,fy=pointer.y-top;
    const R=Math.min(248,w*.34,h*.4),R2=R*R;
    const strength=quiet.matches?0:pointer.power;
    const t=quiet.matches?.7:time*.00019+(kind==='story'?scrollY*.00045:0);
    const pitch=Math.max(4.5,Math.min(10,w/206));
    const rows=edge?34:Math.min(50,Math.ceil(h/11));
    const head=frame?frame.offsetTop:0;
    const rail=frame?frame.offsetLeft:0;
    for(let row=0;row<rows;row++){
      const v=row/(rows-1);
      ctx.fillStyle='rgba('+colour+','+((.13+.15*Math.sin(v*Math.PI))*alpha)+')';
      ctx.beginPath();
      for(let x=0;x<w;x+=pitch){
        const u=x/w;
        let y=h*(.28+.47*v+.19*Math.sin(6.3*u-2.8*v+t)+.1*Math.sin(u*9+1.5*v-t*.6));
        if(edge){
          // Carry the same field along the masthead, then fold it down each side.
          const rim=Math.abs(2*u-1);
          const arch=.33*Math.sin(11*u+t-2.9*v)+.17*Math.sin(15*u-1.25*t+2*v);
          y=head*(.62+.75*v+arch)+h*(rim**9)*(.05+.67*v+.18*Math.sin(7*u+2.45*v+t));
          if(y>head+92 && x>rail+92 && x<w-rail-92)continue;
        }
        const dx=x-fx,dy=y-fy,dist=dx*dx+dy*dy;
        const bend=dist<R2?strength*(1-dist/R2)**3:0;
        const X=x+bend*(dx*.45-dy*.22),Y=y+bend*(dy*.56+dx*.22-R*.135);
        const r=(edge ? .37+.48*(2*u-1)**2+.19*bend : .22+.58*(2*u-1)**2+.24*bend)*size;
        ctx.moveTo(X+r,Y);ctx.arc(X,Y,r,0,Math.PI*2);
      }
      ctx.fill();
    }
  }
  function running(f){
    return f.visible && (f.kind!=='frame'||f.el.parentElement.dataset.playback!=='paused');
  }
  function render(now){
    raf=0;
    if(!desktop.matches||document.hidden)return;
    const dt=now-previous;
    if(dt>=(pointer.active||pointer.power>.025?26:42)||quiet.matches){
      previous=now;
      const mix=1-Math.exp(-dt/87);
      pointer.x+=(pointer.tx-pointer.x)*mix;pointer.y+=(pointer.ty-pointer.y)*mix;
      pointer.power+=((pointer.active?1:0)-pointer.power)*(1-Math.exp(-dt/155));

      fields.forEach(f=>{if(f.visible)draw(f,now)});
    }
    if(!quiet.matches&&fields.some(running))request();
  }
  function request(){if(!raf)raf=requestAnimationFrame(render)}
  function move(e){
    if(!desktop.matches||quiet.matches||!e.isPrimary)return;
    pointer.tx=e.clientX;pointer.ty=e.clientY;
    if(!pointer.active&&pointer.power<.1){pointer.x=e.clientX;pointer.y=e.clientY}
    pointer.active=true;request();
  }
  function fade(){pointer.active=false}
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerdown',move,{passive:true});
  document.documentElement.addEventListener('pointerleave',fade);
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')fade()});
  window.addEventListener('pointercancel',fade);
  window.addEventListener('blur',fade);
  document.addEventListener('visibilitychange',request);
  quiet.addEventListener('change',request);
})();
