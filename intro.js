window.createIntroSequence = function createIntroSequence({overlayEl,homeEl,stageFX}) {
  const find=s=>overlayEl.querySelector(s);
  const track=find('.rise-track');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=false;
  const timers=[],animations=[];
  function animate(node,frames,duration,delay=0,easing='cubic-bezier(.22,.74,.22,1)'){
    animations.push(node.animate(frames,{duration,delay,easing,fill:'both'}));
  }
  function at(ms,fn){timers.push(setTimeout(fn,ms))}
  function assemble(){
    homeEl.classList.remove('is-entering');
    homeEl.classList.add('is-ready');
  }
  let clearTitle;
  function flowTitle(){
    const lines=[...overlayEl.querySelectorAll('.rise-type text')];
    const source=lines[0], title=source.textContent;
    const ns=source.namespaceURI;
    const groups=lines.map(line=>{
      const group=document.createElementNS(ns,'g');
      line.style.visibility='hidden';
      line.parentNode.append(group);
      return group;
    });
    // Measure the original line so the two colours share the exact same baseline.
    source.removeAttribute('textLength');
    const chars=Array.from(title);
    const pairs=chars.map((ch,i)=>{
      if(ch===' ')return [];
      return groups.map(group=>{
        const glyph=document.createElementNS(ns,'text');
        glyph.textContent=ch;
        glyph.setAttribute('y','171');
        glyph.style.transformBox='fill-box';
        glyph.style.transformOrigin='50% 75%';
        group.append(glyph);
        return glyph;
      });
    });
    function align(){
      if(!groups[0].isConnected)return;
      const width=source.getComputedTextLength();
      if(!width)return;
      const positions=chars.map((_,i)=>source.getStartPositionOfChar(i).x-40);
      groups.forEach(g=>g.setAttribute('transform','translate(40 0) scale('+(1000/width)+' 1)'));
      pairs.forEach((pair,i)=>pair.forEach(el=>el.setAttribute('x',positions[i])));
    }
    align();
    document.fonts.ready.then(align);
    pairs.forEach((pair,i)=>{
      const t=i/(chars.length-1);
      const delay=430+350*t;
      const duration=1470-90*t;
      const lift=65+25*Math.sin(t*Math.PI);
      const frames=[
        {offset:0,opacity:0,transform:'translate(-78px,'+lift+'px) rotate(8deg) scale(.92)',easing:'cubic-bezier(.18,.67,.24,1)'},
        {offset:.24,opacity:1,transform:'translate(2px,-4px) rotate(-1deg) scale(1.008)',easing:'ease-out'},
        {offset:.38,opacity:1,transform:'translate(0,0) rotate(0deg) scale(1)',easing:'ease-in-out'},
        {offset:.74,opacity:1,transform:'translate(5px,-2px) rotate(0deg) scale(1)',easing:'cubic-bezier(.54,.01,.78,.42)'},
        {offset:1,opacity:0,transform:'translate(104px,-'+lift+'px) rotate(-6deg) scale(.92)'}
      ];
      pair.forEach(el=>animate(el,frames,duration,delay,'linear'));
    });
    return ()=>{
      groups.forEach(g=>g.remove());
      lines.forEach(line=>line.style.removeProperty('visibility'));
      source.setAttribute('textLength','1000');
    };
  }
  function skip(){
    if(!active)return;
    active=false;
    timers.splice(0).forEach(id=>clearTimeout(id));
    overlayEl.classList.add('is-hidden');
    overlayEl.classList.remove('active');
    clearTitle?.();
    clearTitle=null;
    animations.splice(0).forEach(a=>a.cancel());
    document.body.classList.remove('intro-active');
    homeEl.inert=false;
    assemble();
  }
  function play(){
    if(active)return;
    active=true;
    if(motion.matches){skip();return}
    document.body.classList.add('intro-active');
    homeEl.inert=true;
    homeEl.classList.remove('is-ready');
    homeEl.classList.add('is-entering');
    overlayEl.classList.remove('is-hidden');
    overlayEl.classList.add('active');
    animate(track,[{scale:'.22',opacity:0},{scale:'1',opacity:1}],960);
    animate(find('.rise-track svg'),[{rotate:'-88deg'},{rotate:'4deg'}],2560,0,'cubic-bezier(.19,.56,.44,1)');
    const shadowTiming=[1020,80,'ease-in-out'];
    animate(find('.rise-disc i'),[{translate:'-1% 0'},{translate:'-104% 0'}],...shadowTiming);
    // Subtract the dark lunar shadow from the inverted copy while the disc grows.
    const negative=find('.rise-negative');
    const diameter=track.offsetWidth;
    negative.style.maskImage='radial-gradient(circle '+(diameter/2+1)+'px, transparent 99%, black 100%)';
    negative.style.maskSize='300% 100%';
    negative.style.maskRepeat='no-repeat';
    animate(negative,[
      {maskPosition:'calc(50% - '+diameter*.01+'px) 0%'},
      {maskPosition:'calc(50% - '+diameter*1.04+'px) 0%'}
    ],...shadowTiming);
    animate(negative,[{clipPath:'circle('+diameter*.11+'px)'},{clipPath:'circle('+diameter*.5+'px)'}],960);
    animate(find('#intro-kicker'),[{translate:'-40% 0',opacity:0},{translate:'0 0',opacity:1}],600,170);
    clearTitle=flowTitle();
    at(1520,assemble);
    at(2160,()=>{
      const b=homeEl.querySelector('#moon-aperture').getBoundingClientRect();
      const x=b.left+b.width/2,y=b.top+b.height/2;
      const center=x+'px '+y+'px';
      const dx=x-innerWidth/2,dy=y-innerHeight/2;
      const ease='cubic-bezier(.5,.04,.16,1)';
      animate(track,[{translate:'-50% -50%',scale:1},
        {translate:'calc(-50% + '+dx+'px) calc(-50% + '+dy+'px)',scale:b.width/track.offsetWidth}],800,0,ease);
      animate(overlayEl,[
        {clipPath:'circle(75vmax at 50% 50%)',opacity:1},
        {clipPath:'circle('+b.width/2+'px at '+center+')',opacity:1}
      ],800,0,ease);
      animate(overlayEl,[{opacity:1},{opacity:0}],320,530,'ease-in-out');
      if(stageFX)at(620,()=>stageFX.spawnRipple(x,y,true));
      at(860,skip);
    });
  }
  overlayEl.addEventListener('click',skip);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')skip()});
  motion.addEventListener('change',()=>{if(motion.matches)skip()});
  return {play,skip};
};
