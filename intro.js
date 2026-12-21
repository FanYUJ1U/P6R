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
  function skip(){
    if(!active)return;
    active=false;
    timers.splice(0).forEach(id=>clearTimeout(id));
    overlayEl.classList.add('is-hidden');
    overlayEl.classList.remove('active');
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
    animate(find('.rise-disc i'),[{translate:'-1% 0'},{translate:'-104% 0'}],1020,80,'ease-in-out');
    animate(find('#intro-kicker'),[{translate:'-40% 0',opacity:0},{translate:'0 0',opacity:1}],600,170);
    overlayEl.querySelectorAll('.rise-type').forEach(node=>{
      animate(node.firstElementChild,[
        {translate:'-14% 4%',clipPath:'inset(0 100% 0 0)',offset:0},
        {translate:'0 0',clipPath:'inset(0 0% 0 0)',offset:.39},
        {translate:'0 0',clipPath:'inset(0 0% 0 0)',offset:.72},
        {translate:'12% -3%',clipPath:'inset(0 0% 0 100%)',offset:1}
      ],1470,640,'ease-in-out');
    });
    at(1520,assemble);
    at(2040,()=>{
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
