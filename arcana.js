(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'arcana';
  dialog.setAttribute('aria-labelledby','arc-title');
  dialog.innerHTML = `
    <div class="dial" aria-hidden="true"><i></i></div>
    <div class="arc-head"><b>ARCANA <em>//</em> <span></span></b>
      <button class="exit">×</button></div>
    <div class="arc-caption" aria-live="polite"><strong id="arc-title"></strong><small></small></div>
    <div class="flight"><div class="tilt"><div class="turn"></div></div></div>
    <div class="arc-tools">
      <button class="prev">←</button><button class="flip"></button>
      <button class="next">→</button>
    </div><div class="guide"></div>`;
  document.body.append(dialog);
  const el = selector => dialog.querySelector(selector);
  const flight = el('.flight'), tilt = el('.tilt'), turn = el('.turn');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slots = () => [...document.querySelectorAll('.tarot-card-slot')];
  let thumbnail, deck, index, en, origin, back, closing, drag, anim;
  const label = (zh,english) => en ? english : zh;
  const clamp = v => Math.min(1,Math.max(-1,v));
  const set = (key,v) => dialog.style.setProperty('--'+key,v);
  function reset() {
    drag = null;
    tilt.style.transform = '';
    set('sx','36%'); set('sy','18%');
  }
  function update() {
    dialog.classList.toggle('reverse',back);
    el('.flip').textContent = back ? label('↺ 正面','↺ FRONT') : label('↻ 翻面','↻ FLIP');
    el('.guide').textContent =
      label('拖动检视  ·  轻点翻面  ·  点击空白收起','DRAG TO TILT  /  TAP TO FLIP  /  TAP OUTSIDE TO CLOSE');
    el('.card-face-front').setAttribute('aria-hidden',String(back));
    el('.card-face-back').setAttribute('aria-hidden',String(!back));
    reset();
  }
  function showCard(n) {
    index = (n+deck.length)%deck.length;
    if(thumbnail){
      thumbnail.classList.remove('in-hand');
      thumbnail=document.querySelectorAll('.dossier-skill .miniature')[index];
      thumbnail.classList.add('in-hand');
    }else{
      slots()[index].dispatchEvent(new Event('arcana-select'));
    }
    origin = thumbnail || slots()[index];
    const card = deck[index];
    set('accent',['#56f4ff','#ffd470','#baabff','#dcff66'][index]);
    el('.arc-head span').textContent = '0'+(index+1)+' / 0'+deck.length;
    el('#arc-title').textContent = card.numeral;
    el('.arc-caption small').textContent = card.backTitle;
    turn.replaceChildren(...[...slots()[index].querySelectorAll('.card-face')].map(f=>f.cloneNode(true)));
    turn.querySelectorAll('svg').forEach(svg=>svg.setAttribute('aria-hidden','true'));
    el('img').draggable = false;
    back = false;
    turn.style.transition = 'none';
    update();
    void turn.offsetWidth;
    turn.style.transition = '';
    slots().forEach(s=>s.classList.toggle('in-hand',s===origin));
  }
  function fly(out,start) {
    anim?.cancel();
    const a=start || origin.getBoundingClientRect(), b=flight.getBoundingClientRect();
    const x=a.x+a.width/2-b.x-b.width/2, y=a.y+a.height/2-b.y-b.height/2;
    const angle=getComputedStyle(origin).rotate;
    const rotation=angle==='none'?'0deg':angle;
    const scale=origin.offsetWidth/b.width;
    const from={transform:'translate('+x+'px,'+y+'px) scale('+scale+') rotate('+rotation+')'};
    anim=flight.animate([from,{transform:'none'}],{
      duration:reduced.matches?0:out?410:580,direction:out?'reverse':'normal',
      easing:out?'cubic-bezier(.38,0,.34,1)':'cubic-bezier(.2,.72,.19,1)'});
    // Stepping during the flight intentionally replaces this animation.
    return anim.finished.catch(err=>{if(err.name!=='AbortError')throw err});
  }
  window.inspectArcana = (n,cards,lang,source=null) => {
    if(dialog.open) return;
    thumbnail=source;
    deck=cards; en=lang==='en'; closing=false;
    for(const [sel,zh,english] of [['.exit','收起','Close'],['.prev','上一张','Previous'],['.next','下一张','Next']])
      el(sel).setAttribute('aria-label',label(zh,english));
    const start = (thumbnail || slots()[n]).getBoundingClientRect();
    dialog.showModal();

    showCard(n);
    void dialog.offsetWidth;
    dialog.classList.add('lit');
    fly(false,start);
    el('.flip').focus({preventScroll:true});
  };
  async function close() {
    if(closing) return;
    closing=true;
    if(back) {back=false;update();}
    reset();
    dialog.classList.remove('lit');
    if(!reduced.matches && turn.getAnimations().length) await new Promise(done=>setTimeout(done,140));
    await fly(true);
    origin.classList.remove('in-hand');
    dialog.close();
    (thumbnail?.closest('button')||origin).focus({preventScroll:true});
    if(!thumbnail)origin.dispatchEvent(new Event('arcana-select'));
    turn.replaceChildren();
  }
  document.querySelector('#floating-cards-stage').addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
    const all=slots(),i=all.indexOf(e.target);
    if(i<0)return;
    e.preventDefault();
    const jump=innerHeight>=innerWidth?2:1;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:jump,ArrowUp:-jump}[e.key];
    all[(i+step+all.length)%all.length].focus();
  });
  function step(dir) {
    if(closing) return;
    anim?.cancel();
    showCard(index+dir);
    anim=flight.animate([{transform:'translateX('+dir*65+'px) rotateY('+dir*35+'deg)',opacity:.25},{transform:'none',opacity:1}],
       {duration:reduced.matches?0:350,easing:'ease-out'});
  }
  function flip() {
    if(closing) return;
    back=!back; update();
  }
  el('.exit').onclick=close;
  el('.flip').onclick=flip;
  el('.prev').onclick=()=>step(-1);
  el('.next').onclick=()=>step(1);
  dialog.oncancel=e=>{e.preventDefault();close()};
  dialog.onclick=e=>{if(e.target===dialog)close()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    } else if(e.key.toLowerCase()==='f'&&!e.repeat) flip();
  };
  flight.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||closing) return;
    flight.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,moved:false};
  };
  flight.onpointermove=e=>{
    if(!e.isPrimary||closing||(!drag&&e.pointerType!=='mouse'))return;
    const r=flight.getBoundingClientRect();
    const x=clamp(2*(e.clientX-r.left)/r.width-1);
    const y=clamp(2*(e.clientY-r.top)/r.height-1);
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
    set('sx',50+x*50+'%');set('sy',50+y*50+'%');
    if(!reduced.matches){
      const k=drag?26:8;
      tilt.style.transform='rotateX('+-y*k*.7+'deg) rotateY('+x*k+'deg)';
    }
  };
  flight.onpointerup=e=>{
    if(!drag||!e.isPrimary||closing)return;
    const tap=!drag.moved;
    drag=null;
    if(tap)flip();
    else reset();
  };
  flight.onpointercancel=reset;
  flight.onpointerleave=()=>{if(!drag)reset()};
})();

(() => {
  const moon = document.querySelector('#moon-aperture');
  const marker = document.createElement('div');
  marker.className='lunar-index';
  marker.setAttribute('aria-hidden','true');
  moon.append(marker);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let count = 0;
  function syncMoon() {
    marker.innerHTML = '<small>PHASE</small>0'+(document.documentElement.classList.contains("eclipse")?6:1+Number(moon.dataset.phase));
    moon.style.setProperty('--phase-angle',count++*73+'deg');
  }
  syncMoon();
  new MutationObserver(syncMoon).observe(moon,{attributes:true,attributeFilter:['data-phase']});
  document.querySelectorAll('.hnav-item').forEach(item=>{
    item.addEventListener('pointermove',e=>{
      if(!motion.matches||e.pointerType!=='mouse')return;
      const r=item.getBoundingClientRect();
      item.style.setProperty('--pullX',(e.clientX-r.left-r.width/2)*.07+'px');
      item.style.setProperty('--pullY',(e.clientY-r.top-r.height/2)*.12+'px');
    });
    item.onpointerleave=()=>{item.style.removeProperty('--pullX');item.style.removeProperty('--pullY')};
  });
  const home=document.querySelector('#view-home');
  document.querySelector('#mode-toggle-btn').addEventListener('click',()=>{
    if(!motion.matches)return;
    const r=moon.getBoundingClientRect();
    const center=' at '+(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px)';
    const flash=document.createElement('div');
    flash.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9999;background:'+
      (home.matches('.lune-mode')?'#061540':'#ddfbff');
    document.body.append(flash);
    flash.animate([{clipPath:'circle(0px'+center,opacity:.9},
      {clipPath:'circle(135vmax'+center,opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>flash.remove();
  });
})();
