(() => {
  const lab=document.getElementById("lab");
  const home = document.querySelector('#view-home');
  const disc = home.querySelector('.right-blue-disc');
  const moon=home.querySelector('#moon-aperture');
  const shadow=moon.querySelector('.moon-phase-shadow');
  const lines = [...home.querySelectorAll('#persp-back,#persp-mid,#persp-front-main')];
  const items = [...home.querySelectorAll('.hnav-item')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame, until = 0;

  // Sample the transformed corners instead of using an axis-aligned bounding box.
  const corners=new Map();
  function prepare(node){
    if(corners.get(node)?.[0].isConnected)return;
    corners.set(node,[[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>{
      const point=document.createElement('i');
      point.style.cssText='position:absolute;pointer-events:none;width:0;height:0;left:'+x+'%;top:'+y+'%';
      node.append(point);
      return point;
    }));
    if(lines.includes(node)){
      const layer=document.createElement('span');
      layer.className='moon-ink';
      layer.setAttribute('aria-hidden','true');
      layer.dataset.copy=node.textContent;
      node.append(layer);
    }
  }

  // Homography of a unit square to the actual screen quadrilateral.
  function plane(node){
    const [a,b,c,d]=corners.get(node).map(el=>el.getBoundingClientRect());
    const u=b.x-c.x,v=d.x-c.x,s=b.y-c.y,t=d.y-c.y;
    const det=u*t-v*s;
    if(Math.abs(det)<.01)return null;
    const x=a.x-b.x+c.x-d.x,y=a.y-b.y+c.y-d.y;
    const g=(x*t-y*v)/det,h=(y*u-x*s)/det;
    return new DOMMatrix([b.x*(1+g)-a.x,b.y*(1+g)-a.y,0,g,
      d.x*(1+h)-a.x,d.y*(1+h)-a.y,0,h,0,0,1,0,a.x,a.y,0,1]);
  }
  const circle=Array.from({length:80},(_,i)=>{
    const angle=i*Math.PI/40;
    return [(1+Math.cos(angle))/2,(1+Math.sin(angle))/2];
  });
  function contour(matrix){
    return 'polygon('+circle.map(([x,y])=>{
      const k=100/(matrix.m14*x+matrix.m24*y+matrix.m44);
      return ((matrix.m11*x+matrix.m21*y+matrix.m41)*k).toFixed(3)+'% '+
        ((matrix.m12*x+matrix.m22*y+matrix.m42)*k).toFixed(3)+'%';
    }).join(',')+')';
  }
  function paint(now){
    frame=null;
    if(!home.matches('.active'))return;
    const targets=[moon,shadow,...lines];
    targets.forEach(prepare);
    const [surface,shade,...planes]=targets.map(plane);
    const d=disc.getBoundingClientRect();
    const boxes=lines.map(el=>[el.getBoundingClientRect(),el.offsetWidth,el.offsetHeight]);
    lines.forEach((line,i)=>{
      const [r,w,h]=boxes[i];
      if(!r.width||!r.height||!d.width||!planes[i]||!surface||!shade)return;
      const scale=w/r.width;
      const x=(d.left+d.width/2-r.left)*scale;
      const y=h/2+(d.top+d.height/2-r.top-r.height/2)*scale;
      line.style.setProperty('--disc-geometry',d.width*scale/2+'px '+d.height*scale/2+'px at '+x+'px '+y+'px');
      const inverse=planes[i].inverse();
      const layer=line.querySelector('.moon-ink');
      layer.style.clipPath=contour(inverse.multiply(surface));
      layer.style.setProperty('--shade',contour(inverse.multiply(shade)));
      line.classList.add('disc-ink');
    });
    if(now<until)frame=requestAnimationFrame(paint);
  }
  function refresh() {
    if(!home.classList.contains('active')||lab.open)return;
    until=performance.now()+(reduced.matches?0:1500);
    if (!frame) frame = requestAnimationFrame(paint);
  }
  new MutationObserver(refresh).observe(home,{attributes:true,attributeFilter:['class']});
  new MutationObserver(refresh).observe(moon,{attributes:true,attributeFilter:['data-phase']});
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  moon.addEventListener('transitionrun',refresh);
  window.addEventListener('resize',refresh);
  const sizes = new ResizeObserver(refresh);
  [disc,moon,...lines].forEach(el=>sizes.observe(el));
  reduced.addEventListener('change',refresh);
  window.addEventListener('pointermove',e=>{
    if(!reduced.matches&&e.pointerType==='mouse'&&!home.inert)refresh();
  },{passive:true});
  document.addEventListener('close',refresh,true);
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
      el.closest('.rail,.orbit-case .print')?'drag':el.closest(controls)?'hit':'idle';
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
