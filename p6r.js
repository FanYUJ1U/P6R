(() => {
  const home = document.querySelector('#view-home');
  const disc = home.querySelector('.right-blue-disc');
  const moon=home.querySelector('#moon-aperture');
  const shadow=moon.querySelector('.moon-phase-shadow');
  const lines = [...home.querySelectorAll('#persp-back,#persp-mid,#persp-front-main')];
  const items = [...home.querySelectorAll('.hnav-item')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame, until = 0;

  // Project the disc into each moving title plane. Batch reads before writes.
  function paint(now) {
    frame = null;
    if (!home.matches('.active:not(.lune-mode)')) return;
    const regions=[disc,moon,shadow].map(node=>node.getBoundingClientRect());
    const boxes=lines.map(line=>[line.getBoundingClientRect(),line.offsetWidth,line.offsetHeight]);
    lines.forEach((line,i)=>{
      const [r,w,h]=boxes[i];
      if(!r.width || !r.height || !regions[0].width)return;
      const scale=w/r.width;
      regions.forEach((d,j)=>{
        const x=(d.left+d.width/2-r.left)*scale;
        const y=h/2+(d.top+d.height/2-r.top-r.height/2)*scale;
        const name=['disc','moon','shadow'][j];
        line.style.setProperty('--'+name+'-geometry',
          (d.width*scale/2).toFixed(1)+'px '+(d.height*scale/2).toFixed(1)+'px at '+x.toFixed(1)+'px '+y.toFixed(1)+'px');
      });
      if(line.dataset.ink!==line.textContent)line.dataset.ink=line.textContent;
      line.classList.add('disc-ink');
    });
    if (now < until) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    until = performance.now() + 1500;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  new MutationObserver(refresh).observe(home,{attributes:true,attributeFilter:['class']});
  new MutationObserver(refresh).observe(moon,{attributes:true,attributeFilter:['data-phase']});
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const sizes = new ResizeObserver(refresh);
  [disc,moon,...lines].forEach(el=>sizes.observe(el));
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

// Keep the star at the actual hit point, including inside open dialogs.
(() => {
  const cursor=document.getElementById('cursor-core');
  document.body.append(cursor);
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  const controls='a,button,[role="button"],.flight';
  function hide(){
    cursor.classList.remove('visible','pressed');
  }
  function point(e){
    if(!fine.matches||e.pointerType==='touch'){hide();return}
    const x=e.clientX,y=e.clientY,el=e.target;
    const kind=el.closest('.tarot-card-slot,.dossier-skill,.flight,.pmenu-item')?'inspect':
      el.closest('.rail')?'drag':el.closest(controls)?'hit':'idle';
    cursor.dataset.kind=kind;
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    cursor.classList.add('visible');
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
  document.documentElement.addEventListener('pointerleave',hide);
  fine.addEventListener('change',hide);
  // A modal is in the browser's top layer, above the regular page cursor.
  for(const dialog of document.querySelectorAll('dialog')){
    new MutationObserver(()=>{
      (dialog.open?dialog:document.body).append(cursor);
      cursor.dataset.kind='idle';
    }).observe(dialog,{attributes:true,attributeFilter:['open']});
  }
})();
