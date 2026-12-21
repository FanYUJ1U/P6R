const orbit = (() => {
  const view = document.querySelector('#view-depth');
  const find = s => view.querySelector(s);
  const rail = find('.rail'), controls = find('.orbit-controls');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const modal = document.createElement('dialog');
  modal.className = 'orbit-case';
  modal.setAttribute('aria-labelledby','case-heading');
  document.body.append(modal);
  let index=0, works=[], en=false, start=null, locked=0, closing=false;
  const notes=[
    ['用朱红日轮压住远山，浪尖向内收拢，把视线引到一叶白帆。竖排标题沿右侧落下，给海面留出横向延伸的空间。','The red sun anchors the horizon. Curling waves lead to a lone sail, while the vertical title leaves the horizon open.'],
    ['让水花越过建筑轮廓，借青色和黑色的反差，把防水材料与建筑表面的关系浓缩在一张图里。','Cyan spray cuts across a building silhouette, connecting waterproof materials with the surfaces they protect.'],
    ['放大电钻的金属夹头，让钻头的方向与警示条纹交叉。即使缩成商品缩略图，也能辨认工具轮廓。','The drill chuck fills the frame. Its axis cuts across the hazard stripes to keep the silhouette clear at thumbnail size.'],
    ['用一个张嘴大笑的表情和举起的爪子传达招财的动作。花朵、祥云和海浪围成边框，给角色留出清晰的轮廓。','A raised paw and a wide smile carry the greeting. Blossoms and waves frame the character without hiding its outline.'],
    ['用对称羊角和剪纸纹样构成远处可辨认的轮廓。走近后，花卉、卷草和年份成为第二层阅读细节。','Symmetrical horns form a silhouette legible from a distance. Up close, floral cutouts reveal a second layer around the year.']
  ];
  const art = i => '<span class="print" style="background-position:'+((i%3)*50)+'% '+(i>2?100:0)+'%"></span>';
  function select(n){
    const count=works.length;
    index=(n+count)%count;
    [...rail.children].forEach((el,i)=>{
      const d=(i-index+count+2)%count-2;
      el.dataset.pos=d;
      el.setAttribute('aria-current',String(d===0));
    });
    controls.querySelector('strong').textContent='0'+(index+1)+' / 0'+count;
    find('output').textContent=works[index].sub;
    find('.luna div').style.rotate=(index*8)+'deg';
  }
  function render(projects,lang){
    en=lang==='en';
    works=[{sub:en?'VIATOR · Travel poster':'VIATOR · 浮世行记',stack:'VIATOR / POSTER STUDY',
      desc:en?'A cover study for the gallery, inspired by Japanese woodblock travel prints.':'为失重展厅创作的封面习作，取材于浮世绘旅行版画中的海浪、远山和帆船。'},
      ...projects.map(p=>({...p,sub:p.sub.split(' · 正在搭建中')[0],desc:p.desc.replace(/^(?:【.*?】过往商业沉淀：|\[.*?\] )/,'')}))];
    rail.replaceChildren();
    works.forEach((p,i)=>{
      const el=document.createElement('button');
      el.className='folio';
      el.setAttribute('aria-label',p.sub);
      el.style.setProperty('--period',4+i*.54+'s');
      el.innerHTML='<span class="mount">'+art(i)+'</span>';
      el.onclick=()=>i===index?openCase():select(i);
      rail.append(el);
    });
    find('.previous').ariaLabel=en?'Previous':'上一件';
    find('.next').ariaLabel=en?'Next':'下一件';
    find('.inspect').textContent=en?'OPEN PROJECT ↗':'查看项目 ↗';
    select(index);
  }
  function openCase(){
    if(modal.open)return;
    const p=works[index];
    modal.innerHTML='<button class="exit-case" autofocus>× '+(en?'BACK':'返回')+'</button><article>'+art(index)+
      '<div><small>0'+(index+1)+' / '+p.stack+'</small><h2 id="case-heading">'+p.sub+'</h2><p>'+p.desc+
      '</p><h3>'+(en?'COVER STUDY':'封面设计')+'</h3><p>'+notes[index][+en]+'</p><small>'+
      (en?'AI concept cover · Gallery edition':'AI 概念封面 · 展厅专用')+'</small></div></article>';
    modal.querySelector('button').onclick=closeCase;
    modal.showModal();
    modal.scrollTop=0;
    view.classList.add('reading');
    requestAnimationFrame(()=>modal.classList.add('opened'));
  }
  async function closeCase(){
    if(closing)return;
    closing=true;
    modal.classList.remove('opened');
    view.classList.remove('reading');
    if(!reduced.matches)await new Promise(r=>setTimeout(r,380));
    modal.close();
    closing=false;
  }
  modal.oncancel=e=>{e.preventDefault();closeCase()};
  modal.onclick=e=>{if(e.target===modal)closeCase()};
  find('.inspect').onclick=openCase;
  find('.previous').onclick=()=>select(index-1);
  find('.next').onclick=()=>select(index+1);
  window.addEventListener('keydown',e=>{
    if(!view.classList.contains('active')||modal.open||view.inert)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  view.addEventListener('wheel',e=>{
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(e.ctrlKey||modal.open||Math.abs(delta)<9||performance.now()<locked)return;
    locked=performance.now()+650;
    select(index+Math.sign(delta));
  },{passive:true});
  rail.onpointerdown=e=>{
    if(!e.isPrimary||e.button)return;
    start=e.clientX;
    e.target.setPointerCapture(e.pointerId);
  };
  rail.onpointermove=e=>{
    if(reduced.matches)return;
    const x=start===null?(e.clientX/innerWidth-.5)*24:Math.max(-52,Math.min(52,e.clientX-start));
    rail.style.setProperty('--dx',x+'px');
    rail.style.setProperty('--tilt',x*.22+'deg');
  };
  const reset=()=>{start=null;rail.style.removeProperty('--dx');rail.style.removeProperty('--tilt')};
  rail.onpointercancel=reset;
  rail.onpointerleave=()=>{if(start===null)reset()};
  rail.onpointerup=e=>{
    if(start===null)return;
    const dx=e.clientX-start;
    reset();
    if(Math.abs(dx)>32){
      const suppress=ev=>ev.stopPropagation();
      rail.addEventListener('click',suppress,{capture:true,once:true});
      setTimeout(()=>rail.removeEventListener('click',suppress,true),250);
      select(index-Math.sign(dx));
    }
  };
  async function enter(previous,moon){
    const origin=moon?.getBoundingClientRect();
    reset();
    view.scrollTop=0;
    view.classList.add('active');
    previous.classList.remove('active');
    if(reduced.matches)return;
    const luna=find('.luna'), b=luna.getBoundingClientRect();
    // Only HOME has a live moon. Other views unfold from the gallery axis.
    const x=origin ? origin.left+origin.width/2-b.left-b.width/2 : 0;
    const y=origin ? origin.top+origin.height/2-b.top-b.height/2 : 0;
    const scale=origin?.width ? origin.width/b.width : .38;
    const opts={duration:1450,easing:'cubic-bezier(.35,.05,.15,1)'};
    view.style.zIndex='60';
    try {
      previous.animate([{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],
        {duration:450,easing:'ease-in'});
      luna.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},{transform:'none'}],opts);
      luna.firstElementChild.animate([{transform:'translate(110%,-50%)'},{transform:'none'}],opts);
      await rail.animate([{opacity:0,transform:'translateY(22%) scale(.55)'},{opacity:1,transform:'none'}],opts).finished;
    } finally {
      view.style.removeProperty('z-index');
    }
  }
  return {enter,render};
})();
