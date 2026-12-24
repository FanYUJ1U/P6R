(() => {
  const home = document.querySelector('#view-home');
  const disc = home.querySelector('.right-blue-disc');
  const lines = [...home.querySelectorAll('#persp-back,#persp-mid,#persp-front-main')];
  const items = [...home.querySelectorAll('.hnav-item')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame, until = 0;

  // Project the disc into each moving title plane. Batch reads before writes.
  function paint(now) {
    frame = null;
    if (!home.matches('.active:not(.lune-mode)')) return;
    const d = disc.getBoundingClientRect();
    const geometry = lines.map(line => {
      const r = line.getBoundingClientRect();
      if (!r.width || !r.height || !d.width) return '';
      const scale = line.offsetWidth / r.width;
      const x = (d.left + d.width / 2 - r.left) * scale;
      const y = line.offsetHeight / 2 + (d.top + d.height / 2 - r.top - r.height / 2) * scale;
      return [d.width*scale/2,d.height*scale/2,x,y].map(n=>n.toFixed(1)+'px');
    });
    lines.forEach((line,i) => {
      if (!geometry[i]) return;
      const [rx,ry,x,y] = geometry[i];
      line.style.setProperty('--disc-geometry',rx+' '+ry+' at '+x+' '+y);
      line.classList.add('disc-ink');
    });
    if (now < until) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    until = performance.now() + 1500;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  new MutationObserver(refresh).observe(home,{attributes:true,attributeFilter:['class']});
  const sizes = new ResizeObserver(refresh);
  [disc,...lines].forEach(el=>sizes.observe(el));
  if (!reduced.matches) window.addEventListener('pointermove',refresh,{passive:true});
  refresh();

  items.forEach((item,i) => {
    item.addEventListener('keydown',event => {
      const step = {ArrowDown:1,ArrowUp:-1}[event.key];
      if (!step) return;
      event.preventDefault();
      items[(i+step+items.length)%items.length].focus({preventScroll:true});
    });
  });
})();

// Keep the star at the actual hit point. Only the inversion disc trails it.
(() => {
  const cursor=document.getElementById('cursor-core');
  const lens=document.createElement('div');
  lens.className='ink-lens';
  lens.setAttribute('aria-hidden','true');
  document.body.append(lens,cursor);
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  const title=document.querySelector('.layer-perspective-text');
  const home=document.querySelector('#view-home');
  const controls='a,button,[role="button"],.flight';
  function hide(){
    cursor.classList.remove('visible','pressed');
    lens.classList.remove('on');
  }
  function point(e){
    if(!fine.matches||e.pointerType==='touch'){hide();return}
    const x=e.clientX,y=e.clientY,el=e.target;
    const kind=el.closest('.tarot-card-slot,.dossier-skill,.flight,.pmenu-item')?'inspect':
      el.closest('.rail')?'drag':el.closest(controls)?'hit':'idle';
    cursor.dataset.kind=kind;
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    cursor.classList.add('visible');
    let ink=!!el.closest('.hnav-item,.pmenu-item,.pfloat-name,.pfloat-sec-head,.tarot-big-title,.subpage-btn,.orbit-controls button');
    if(home.matches('.active:not([inert])')&&!el.closest('button,a,.cassette-widget')){
      const b=title.getBoundingClientRect();
      ink=x>b.left&&x<b.right&&y>b.top&&y<b.bottom;
    }
    if(ink){
      const snap=!lens.classList.contains('on');
      lens.style.transform='translate3d('+x+'px,'+y+'px,0)';
      if(snap)lens.getAnimations().forEach(a=>a.finish());
    }
    lens.classList.toggle('on',ink&&!calm.matches);
  }
  document.addEventListener('pointermove',point,{passive:true});
  document.addEventListener('pointerover',point,{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    point(e);
    cursor.classList.add('pressed');
    if(calm.matches||!e.target.closest(controls))return;
    const flash=document.createElement('i');
    flash.className='star-flash';
    flash.setAttribute('aria-hidden','true');
    flash.style.left=e.clientX+'px';
    flash.style.top=e.clientY+'px';
    (e.target.closest('dialog')||document.body).append(flash);
    flash.animate([{scale:.28,opacity:1},{scale:1.2,opacity:0}],
      {duration:420,easing:'ease-out'}).onfinish=()=>flash.remove();
  },{passive:true});
  window.addEventListener('pointerup',()=>cursor.classList.remove('pressed'));
  window.addEventListener('blur',hide);
  document.addEventListener('pointercancel',hide);
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab')lens.classList.remove('on');
  });
  document.addEventListener('scroll',()=>lens.classList.remove('on'),true);
  const clearLens=new MutationObserver(()=>lens.classList.remove('on'));
  document.querySelectorAll('.view').forEach(view=>clearLens.observe(view,{attributes:true,attributeFilter:['inert']}));
  document.documentElement.addEventListener('pointerleave',hide);
  fine.addEventListener('change',hide);
  // A modal is in the browser's top layer, above the regular page cursor.
  for(const dialog of document.querySelectorAll('dialog')){
    new MutationObserver(()=>{
      (dialog.open?dialog:document.body).append(cursor);
      lens.classList.remove('on');
      cursor.dataset.kind='idle';
    }).observe(dialog,{attributes:true,attributeFilter:['open']});
  }
})();
