/* The plate stays visible throughout. Only the people and their shadows are revealed.
   Coordinates refer to each source photo, irrespective of the displayed crop. */
(() => {
  const silhouettes = {
    outdoor: [
      'M660 31 Q664 18 679 23 Q701 40 714 99 L721 126 728 127 735 141 737 164 741 182 726 179 685 216 Q656 244 642 243 L623 238 615 275 629 334 655 413 654 431 633 520 649 534 656 549 639 558 589 560 585 544 590 526 597 522 612 451 618 423 596 397 569 366 543 407 529 409 489 448 446 499 432 525 410 548 392 538 383 525 397 506 421 494 455 432 480 411 496 385 516 346 529 319 544 277 555 210 539 202 537 190 561 175 579 178 592 173 583 148 584 126 Q590 105 614 111 Q636 115 632 145 L623 171 643 186 660 203 701 174 706 154 704 144 711 128 688 101 Q663 65 660 31Z',
      'M172 627 299 590 370 564 391 564 394 571 367 589 333 608 290 627Z',
      'M301 627 378 602 427 595 531 566 584 554 615 554 594 568 508 588 407 627Z'
    ],
  };
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const folder='/ay-club-v4/court/';
  // In percentages of the player image: head x, baseline y, then the shoes
  // touching the floor [x, y, angle, apparent length, weight]. The leading
  // edges of the soles matter here, not the bottom centre of the image.
  const anchors=[
    [50.8,98.7,[54,98,2,19,.74]],
    [49.1,98.9,[19.6,91.6,-26,18,.5],[68.4,98.9,5,22]],
    [43,98,[54,98,6,29]],
    [55.1,99.2,[33.1,99.2,-8,19]],
    [46.9,98.9,[38.2,98.9,-9,24],[54.3,92.1,4,17,.45]],
    [51.6,98.4,[25.2,98.4,-6,21],[68.1,98.4,4,25]],
    [55,98,[52,89,3,23],[8,98,-14,12,.4]],
    [47.2,98.7,[60.2,93.4,2,22],[38.2,98.7,8,11,.4]],
    [49,96,[39,96,2,23]],
    [43.7,93.4,[41.7,92.6,1,25],[85.8,93.4,9,17,.66]],
    [37.4,96.8,[32.7,96.8,-2,25]],
    [46,97.4,[41.4,89.5,-8,21],[89.1,97.4,-11,15,.65]],
    [54.5,98.4,[73.3,98.4,4,26],[30.5,94.8,22,13,.44]],
    [41,98,[36,97.5,4,15]]
  ];
  // Shoe positions on the 1672 × 941 plate. Far courts only provide context.
  // Each transparent photograph contains the whole player and racket together.
  const scene = [
    ['left-far-left',378,576,52],
    ['left-far-right',474,564,45],
    ['centre-far-left',740,576,55],
    ['centre-far-right',913,562,50],
    ['right-far-left',1171,567,50],
    ['right-far-right',1283,585,53],
    ['left-near-left',124,714,78],
    ['left-near-right',262,690,75],
    ['centre-near-left',686,722,86],
    ['centre-near-right',959,699,76],
    ['right-near-left',1386,682,76],
    ['right-near-right',1501,714,77],
    ['centre-front-left',742,826,114],
    ['centre-front-right',933,837,94]
  ];
  const arrivals=[13,1,6,4,8,0,11,2,12,5,7,10,3,9];
  const departures=[5,6,9,2,0,13,11,3,7,8,4,1,10,12];
  const routes=[
    [13,'instagram','Instagram video ad','Booked a first session'],
    [8,'text','Follow-up text','Rebooked a missed trial'],
    [11,'email','Member referral email','Brought a guest'],
    [12,'social','Local Facebook ad','Joined a beginners’ class'],
    [6,'calendar','Trial booking page','Reserved a place'],
    [9,'email','Off-peak email offer','Booked a weekday court']
  ];
  // Four separate games at different points in a shot. Position, shadow,
  // angle and exposure are tied to the player, never to the viewport.
  const rallies={
    'left-near-left':    [161,39,89, -24,1.6,89,54],
    'right-near-right':  [-35,43,93,  20,1.1,10,26],
    'centre-near-right': [-82,46,78,  21,1.82,11,61],
    'centre-front-right':[-4,79,97,  -17,1.2,10,77]
  };
  function addBall(tile,name){
    const position=rallies[name];
    if(!position)return;
    const [x,y,floor,angle,travel,rx,ry]=position;
    const ball=document.createElement('span');
    ball.className='padel-ball';
    ball.style.left=x+'%';ball.style.top=y+'%';
    ball.style.setProperty('--bounce',((floor-y)/5*100).toFixed(1)+'%');
    ball.style.setProperty('--angle',angle+'deg');
    ball.style.setProperty('--travel',travel);
    tile.append(ball);
    if(CSS.supports('mask-image','radial-gradient(black,transparent)')){
      const photo=tile.querySelector('img');
      const action=document.createElement('span');
      action.className='swing';
      tile.style.setProperty('--racket',rx+'% '+ry+'%');
      tile.style.setProperty('--swing',x>0?'1.6%':'-1.6%');
      action.style.backgroundImage='url("'+photo.src+'")';
      tile.append(action);
    }
  }
  async function makePlayers(){
    const results=await Promise.all(scene.map(async ([name,x,y,height],id)=>{
      const img=new Image();
      img.alt='';img.draggable=false;
      img.src=folder+'players/'+name+'.webp?v=club-30';
      try{await img.decode()}catch{return null}
      const tile=document.createElement('div');
      tile.className='player';tile.dataset.player=id;
      const width=height*img.naturalWidth/img.naturalHeight;
      const [head,base,...feet]=anchors[id];
      tile.dataset.anchor=head;
      Object.assign(tile.style,{left:(x-width/2)/1672*100+'%',top:(y-height*base/100)/941*100+'%',
        width:width/1672*100+'%',height:height/941*100+'%'});
      for(const [left,top,angle,length,weight=1] of feet){
        const shade=document.createElement('i');
        shade.className='sole';
        Object.assign(shade.style,{left:left+'%',top:top+'%',width:length+'%',
          transform:'translate(-50%,-45%) rotate('+angle+'deg)',opacity:weight});
        tile.append(shade);
      }
      tile.append(img);
      addBall(tile,name);
      return [id,tile];
    }));
    return results.filter(Boolean);
  }
  function cutout(photo,paths,bounds){
    const [left,top,right,bottom]=bounds;
    const x=Math.max(0,left-17),y=Math.max(0,top-17);
    const w=Math.min(photo.naturalWidth,right+17)-x,h=Math.min(photo.naturalHeight,bottom+17)-y;
    const tile=document.createElement('canvas'),matte=document.createElement('canvas');
    tile.width=matte.width=w;tile.height=matte.height=h;
    const edge=matte.getContext('2d'),layer=tile.getContext('2d');
    edge.translate(-x,-y);
      edge.lineWidth=10;edge.lineJoin='round';
      for(const d of paths){const path=new Path2D(d);edge.fill(path);edge.stroke(path)}
      layer.filter='blur(3.15px)';
      layer.drawImage(matte,0,0);layer.filter='none';
    layer.globalCompositeOperation='source-in';
    layer.drawImage(photo,x,y,w,h,0,0,w,h);
    tile.className='player';
    Object.assign(tile.style,{left:x/photo.naturalWidth*100+'%',top:y/photo.naturalHeight*100+'%',
      width:w/photo.naturalWidth*100+'%',height:h/photo.naturalHeight*100+'%'});
    return tile;
  }
  const artwork={
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.8" r=".75" fill="currentColor" stroke="none"/>',
    text:'<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 3v-3.2a2 2 0 0 1-1-1.8V6a2 2 0 0 1 2-2Z"/><path d="M7.5 9h9m-9 4h5"/>',
    email:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4M9 15l2 2 4-4"/>',
    social:'<path d="M4 9h4l12-5v16L8 15H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM8 9v6l1 5H6l-1-5"/>',
    film:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="m10 9 5 3-5 3Z"/>'
  };
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  // Measure the real crop, including after a phone rotates. A partial body,
  // a player behind the headline, or a distant figure never receives a label.
  function cast(h){
    const base=h.querySelector('.base'),b=base.getBoundingClientRect();
    const w=b.width,t=b.height;
    const rect=el=>{
      const r=el.getBoundingClientRect();
      return {x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height};
    };
    const limits=[...h.querySelectorAll('.headline,.basebar,.motion-toggle,.mast')]
      .map(rect).filter(r=>r.w&&r.h);
    const seen=routes.flatMap(([id,icon,channel,result])=>{
      const el=base.querySelector('[data-player="'+id+'"]');
      if(!el)return [];
      const r=rect(el);
      if(r.h<65||r.x<9||r.y<17||r.x+r.w>w-9||r.y+r.h>t-12||
         limits.some(l=>overlaps(l,r,7)))return [];
      return [{id,icon,channel,result,left:r.x,top:r.y,width:r.w,height:r.h,
        px:r.x+r.w*Number(el.dataset.anchor)/100,py:r.y-7}];
    });
    const bodies=[...base.querySelectorAll('[data-player]')].map(rect);
    return {seen,w,t,limits,bodies};
  }
  function overlaps(a,b,gap=8){
    return a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
  }
  function scoreLabel(player,w,t,box,excluded,previous,bodies){
    const {px,py}=player,edge=10,space=clamp(t*.095,38,98);
    const options=[];
    const feet=player.top+player.height+6;
    const subject={x:player.left,y:player.top,w:player.width,h:player.height};
    const score=(left,top)=>{
      const x=clamp(left,edge,w-box.w-edge),y=clamp(top,edge,t-box.h-edge);
      const area={x,y,...box};
      const goal=y>=feet?feet:py;
      const nx=clamp(px,x+17,x+box.w-17),ny=clamp(goal,y,y+box.h);
      const distance=Math.hypot(nx-px,ny-goal);
      const blocked=excluded.some(e=>overlaps(e,area,9));
      const overlap=previous && overlaps(area,previous.area,18);
      const above=py-y-box.h;
      const covered=bodies.filter(r=>overlaps(r,area,5)).length;
      const cost=covered*290+(blocked?100000:0)+(overlaps(subject,area,5)?50000:0)
        +(distance<10?12000:0)+(distance<16?160:0)+(overlap?230:0)
        +Math.abs(distance-space)+.22*Math.abs(x+box.w/2-px)+(above>15?0:above>=0?48:685);
      options.push({area,nx,ny,goal,cost});
    };
    for(const X of [px-box.w/2,px-22,px-box.w+22,px+55,px-box.w-55,px+88,px-box.w-88,excluded[0].x+excluded[0].w+20,w-box.w-edge,edge]){
      for(const Y of [py-box.h-space,py-box.h-21,py-box.h-space*1.6,py-box.h-space*2.25,feet+space,feet+19,excluded[0].y+excluded[0].h+14,py+24,t-box.h-16]){
        score(X,Y);
      }
    }
    return options.sort((a,b)=>a.cost-b.cost)[0];
  }
  function direction(note,p,place){
    const {area,nx,ny,goal:py}=place,{px}=p;
    const badge=note.querySelector('.arrival-badge'),line=note.querySelector('.arrival-stroke');
    Object.assign(badge.style,{left:area.x+'px',top:area.y+'px'});
    const l=Math.min(nx,px)-6,t=Math.min(ny,py)-6;
    Object.assign(line.style,{left:l+'px',top:t+'px',width:(Math.abs(nx-px)+12)+'px',height:(Math.abs(ny-py)+12)+'px'});
    const m=(ny+py)/2-t;
    line.firstChild.setAttribute('d','M'+(nx-l)+' '+(ny-t)+' C'+(nx-l)+' '+m+' '+(px-l)+' '+m+' '+(px-l)+' '+(py-t));
    line.lastChild.setAttribute('cx',px-l);line.lastChild.setAttribute('cy',py-t);
  }
  function arrivalNotes(h){
    const base=h.querySelector('.base'),{seen,w,t,limits,bodies}=cast(h);
    const notes=seen.map(p=>{
      const el=document.createElement('div');
      el.className='arrival-note';el.dataset.for=p.id;
      el.setAttribute('aria-hidden','true');
      el.innerHTML='<svg class="arrival-stroke"><path pathLength="1"/><circle r="3.6"/></svg>'+
        '<div class="arrival-badge"><span class="channel-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+artwork[p.icon]+'</svg></span><span class="arrival-copy"><span>'+p.channel+'</span><strong>'+p.result+'</strong></span></div>';
      base.append(el);
      const badge=el.lastChild,line=badge.previousSibling;
      return {el,badge,line,p};
    });
    const boxes=notes.map(({badge})=>({w:badge.offsetWidth,h:badge.offsetHeight}));
    let last;
    const shown=[];
    for(const [i,n] of notes.entries()){
      const place=scoreLabel(n.p,w,t,boxes[i],limits,last,bodies);
      if(!place||place.cost>=12000||place.area.w>w-20||place.area.h>t-20){
        n.el.remove();continue;
      }
      n.at=180+shown.length*2510;
      direction(n.el,n.p,place);last=place;
      shown.push(n);
    }
    // Distant players arrive quietly during the same sequence, never in an
    // empty label slot. The completed scene holds before the separate exits.
    const depart=Math.max(6100,(shown.at(-1)?.at||0)+3770);
    const starts=new Map(arrivals.map((id,i)=>[id,420+i*(depart-2700)/arrivals.length]));
    for(const n of shown)starts.set(n.p.id,n.at+470);
    const ends=new Map(departures.map((id,i)=>[id,depart+i*114]));
    const duration=depart+departures.length*114+1000;
    function animate(add){
      shown.forEach(({at,badge,line})=>{
        const play=(el,frames)=>add(el,frames.map(([dt,opacity,extra])=>({offset:(at+dt)/duration,opacity,...extra,easing:'cubic-bezier(.24,.72,.24,1)'})));
        play(badge,[[0,0,{transform:'translateY(6px)'}],[300,1,{transform:'none'}],[1950,1,{transform:'none'}],[2280,0,{transform:'translateY(-4px)'}]]);
        play(line.firstChild,[[150,0,{strokeDashoffset:1}],[240,1,{strokeDashoffset:.85}],[580,1,{strokeDashoffset:0}],[1790,1,{strokeDashoffset:0}],[2130,0,{strokeDashoffset:0}]]);
        play(line.lastChild,[[470,0],[650,1],[1750,1],[2070,0]]);
      });
    }
    return {starts,ends,duration,animate,remove:()=>notes.forEach(n=>n.el.remove())};
  }
  function loop(h,tiles,inside){
    const em=h.querySelector('.headline em');
    const animations=[];
    const button=document.createElement('button');
    button.type='button';button.className='motion-toggle';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path class="pause" d="M6.5 5h3.7v14H6.5zM13.8 5h3.7v14h-3.7z"/><path class="play" d="M7 4l12 8-12 8z"/></svg>';
    let visible=false,manual=false,sequence,cycle=12400;
    function control(){
      const staticView=reduced.matches||!Element.prototype.animate;
      button.hidden=staticView;
      button.dataset.paused=String(manual);
      const label=(manual?'Play':'Pause')+' court animation';
      button.setAttribute('aria-label',label);button.title=label;
      const running=!manual&&visible&&!document.hidden&&!staticView;
      h.dataset.playback=staticView?'still':running?'playing':'paused';
      for(const animation of animations){
        if(running)animation.play();
        else animation.pause();
      }
    }
    function add(el,frames){
      const animation=el.animate(frames,{duration:cycle,iterations:Infinity,fill:'both'});
      animation.pause();animation.currentTime=0;animations.push(animation);
    }
    function prepare(keepTime=false){
      const elapsed=keepTime===true&&animations[0]?animations[0].currentTime%cycle:0;
      animations.splice(0).forEach(animation=>animation.cancel());
      sequence?.remove();sequence=null;
      em.classList.remove('court-accent');
      tiles.forEach(([,tile])=>tile.hidden=false);
      if(!reduced.matches&&Element.prototype.animate){
        button.hidden=false;
        if(inside&&h.closest('.site-main')){
          sequence=arrivalNotes(h);cycle=sequence.duration;
          sequence.animate(add);
        }
        for(const [id,tile] of tiles){
          const start=sequence?sequence.starts.get(id):inside?420+arrivals.indexOf(id)*222:520;
          const end=sequence?sequence.ends.get(id):inside?7900+departures.indexOf(id)*181:8840;
          const fadeIn=inside?360:1890,fadeOut=inside?400:1850;
          add(tile,[
            {opacity:0,offset:0},
            {opacity:0,offset:start/cycle,easing:'cubic-bezier(.32,0,.26,1)'},
            {opacity:1,offset:(start+fadeIn)/cycle},
            {opacity:1,offset:end/cycle,easing:'cubic-bezier(.5,0,.57,1)'},
            {opacity:0,offset:(end+fadeOut)/cycle},
            {opacity:0,offset:1}
          ]);
        }
        em.classList.add('court-accent');
        add(em,[
          {backgroundPosition:'0% 50%',offset:0},
          {backgroundPosition:'0% 50%',offset:.07,easing:'ease-in-out'},
          {backgroundPosition:'52% 50%',offset:.44,easing:'ease-in-out'},
          {backgroundPosition:'68% 50%',offset:.64,easing:'ease-in-out'},
          {backgroundPosition:'100% 50%',offset:.97},
          {backgroundPosition:'100% 50%',offset:1}
        ]);
      }
      if(elapsed)animations.forEach(a=>a.currentTime=elapsed%cycle);
      control();
    }
    button.addEventListener('click',()=>{manual=!manual;control()});
    h.append(button);
    prepare();
    if(inside&&h.closest('.site-main')){
      const box=h.querySelector('.base'),copy=h.querySelector('.headline');
      const size=()=>[box.offsetWidth,box.offsetHeight,copy.offsetWidth,copy.offsetHeight].join(',');
      let previous=size();
      const reframe=new ResizeObserver(()=>{
        const next=size();
        if(next!==previous){previous=next;prepare(true)}
      });
      reframe.observe(box);reframe.observe(copy);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;control()});
    observer.observe(h);
    document.addEventListener('visibilitychange',control);
    reduced.addEventListener('change',prepare);
  }
  function once(h,layer){
    let tween;
    const finish=()=>{tween?.kill();layer.style.maskImage='none';h.dataset.open='yes'};
    const reveal=()=>{
      if(reduced.matches||!window.gsap)return finish();
      const state={radius:-18};
      const draw=()=>{layer.style.maskImage='radial-gradient(ellipse farthest-corner at 49% 46%,black '+state.radius+'%,transparent '+(state.radius+18)+'%)'};
      draw();h.dataset.open='opening';
      tween=gsap.to(state,{radius:102,duration:3.1,ease:'sine.inOut',onUpdate:draw,onComplete:finish});
    };
    layer.style.maskImage='linear-gradient(transparent,transparent)';
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.42)return;
      observer.disconnect();reveal()
    },{threshold:.42});
    observer.observe(h);
    reduced.addEventListener('change',()=>{if(reduced.matches){observer.disconnect();finish()}});
  }
  // Mobile #visit: one decoded court and one transparent player layer.
  // Both share the same CSS crop. No masks or drawing on scroll or resize.
  async function revealMobileVisit(h,empty,photo,inside){
    const front=document.createElement('div');
    front.className='base';
    h.classList.add('court');
    h.setAttribute('role','img');
    h.setAttribute('aria-label',inside?'Players on indoor padel courts':'A player on a blue padel court');
    photo.alt=empty.alt='';
    const showPhoto=()=>{
      front.replaceChildren(photo);
      if(!front.isConnected)h.prepend(front);
      h.dataset.mode='photo';h.dataset.open='yes';h.dataset.ready='yes';
    };
    if(!inside && (reduced.matches || !Element.prototype.animate || !window.IntersectionObserver)){
      await photo.decode();
      return showPhoto();
    }
    empty.src=folder+(inside?'Indoor%20empty.webp':'Outdoor%20empty.webp');
    const decoded=await Promise.allSettled([empty.decode(),photo.decode()]);
    if(decoded[0].status==='rejected')return showPhoto();
    front.append(empty);h.prepend(front);
    if(decoded[1].status==='rejected'){
      h.setAttribute('aria-label',inside?'Indoor padel courts':'Outdoor padel court');
      h.dataset.ready='fallback';return;
    }
    const w=photo.naturalWidth,t=photo.naturalHeight;
    if(Math.abs(empty.naturalWidth/empty.naturalHeight-w/t)>.005)return showPhoto();
    let layer;
    try{
      layer=cutout(photo,silhouettes.outdoor,[0,0,w,t]);
    }catch(error){return showPhoto()}
    layer.setAttribute('aria-hidden','true');
    Object.assign(layer.style,{objectFit:'cover',objectPosition:'50% 50%',opacity:'0'});
    front.append(layer);
    h.dataset.mode='automatic';h.dataset.open='waiting';h.dataset.ready='yes';
    let observer,fade;
    const finish=()=>{
      observer?.disconnect();
      reduced.removeEventListener('change',onPreference);
      layer.style.opacity='1';
      if(fade){fade.onfinish=fade.oncancel=null;fade.cancel();fade=null}
      h.dataset.open='yes';
    };
    function onPreference(){if(reduced.matches)finish()}
    if(reduced.matches || !layer.animate || !window.IntersectionObserver)return finish();
    reduced.addEventListener('change',onPreference);
    observer=new IntersectionObserver(entries=>{
      if(h.dataset.open!=='waiting' || !entries.some(e=>e.isIntersecting && e.intersectionRatio>=.26))return;
      observer.disconnect();
      if(reduced.matches)return finish();
      h.dataset.open='opening';
      // Keep the final state in CSS so releasing the animation cannot flash empty.
      try{
        fade=layer.animate([{opacity:0},{opacity:1}],{
          duration:1650,easing:'cubic-bezier(.28,.05,.25,1)',fill:'both'
        });
        fade.onfinish=fade.oncancel=finish;
      }catch(error){finish()}
    },{threshold:.26});
    observer.observe(h);
  }
  async function build(h){
    const inside=h.dataset.photo==='indoor',hero=h.classList.contains('hero');
    const empty=new Image(),photo=new Image();
    empty.alt=inside?'Indoor padel courts':'Outdoor padel court';
    empty.draggable=photo.draggable=false;
    empty.fetchPriority=photo.fetchPriority=hero?'high':'auto';
    if(!inside)photo.src=folder+'Original.webp';
    if(!inside && !hero && h.matches('#visit .process-pic') &&
       matchMedia('(max-width:850px),(hover:none),(pointer:coarse)').matches){
      return revealMobileVisit(h,empty,photo,inside);
    }
    // A single decoded photo stays in its own box on touch screens. No animated
    // mask, resize observer or canvas that Safari needs to repaint while scrolling.
    const staticVisit=!hero && matchMedia('(max-width:850px),(hover:none),(pointer:coarse),(prefers-reduced-motion:reduce)').matches;
    if(staticVisit && !inside){
      const still=document.createElement('div');
      still.className='base';
      photo.alt=inside?'Players on indoor padel courts':'A player on a blue padel court';
      h.classList.add('court');
      h.dataset.mode='photo';
      still.append(photo);h.prepend(still);
      await photo.decode();
      h.dataset.ready='yes';h.dataset.open='yes';return;
    }
    empty.src=folder+(inside?'Indoor%20empty.webp':'Outdoor%20empty.webp');
    const front=h.querySelector(':scope > .base')||document.createElement('div'),group=document.createElement('div');
    h.classList.add('court');h.dataset.mode='automatic';
    front.className='base';group.className='lineup';group.setAttribute('aria-hidden','true');
    front.prepend(empty,group);
    if(hero && !front.querySelector('.headline'))front.append(h.querySelector('.headline'));
    if(!hero){h.setAttribute('role','img');h.setAttribute('aria-label',inside?'Players on indoor padel courts':'A player on a blue padel court')}
    if(!front.isConnected)h.prepend(front);
    const [players]=await Promise.all([inside?makePlayers():[],empty.decode(),inside?null:photo.decode()]);
    const width=empty.naturalWidth,height=empty.naturalHeight;
    if(!inside&&Math.abs(photo.naturalWidth/photo.naturalHeight-width/height)>.005)throw Error('Mismatched court proportions');
    // Mirror object-fit: cover exactly. No whole-frame rendering during playback.
    function align(w,t){
      const scale=Math.max(w/width,t/height);
      group.style.width=(width*scale)+'px';group.style.height=(height*scale)+'px';
    }
    align(front.clientWidth,front.clientHeight);
    new ResizeObserver(([entry])=>align(entry.contentRect.width,entry.contentRect.height)).observe(front);
    const tiles=inside?players:[[0,cutout(photo,silhouettes.outdoor,[0,0,width,height])]];
    group.append(...tiles.map(([,el])=>el));
    if(hero)loop(h,tiles,inside);
    else if(staticVisit){
      // On the alternate page the indoor shot includes the corrected equipment.
      // Keep its finished composite stationary, without the animated mask.
      h.dataset.open='yes';h.dataset.mode='photo';
    }else once(h,group);
    h.dataset.ready='yes';
  }
  document.querySelectorAll('[data-photo]').forEach(h=>build(h).catch(()=>{h.dataset.ready='failed'}));
})();
