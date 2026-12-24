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
  const edition=find('.edition'), number=edition.querySelector('b'), jumps=edition.querySelector('nav');
  const inks=[
    ['#0045ed','#092192','#eaff00'], ['#005ec8','#04206c','#51fff9'],
    ['#2546c6','#050f42','#ffd732'], ['#3242e4','#240e73','#ff987a'],
    ['#112c9d','#061139','#ffe49c']
  ];
  const two=n=>String(n).padStart(2,'0');
  let dial=0;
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
    const previous=index;
    index=(n+count)%count;
    const step=(index-previous+count+2)%count-2;
    if(step)dial+=step*36;
    if(!step && number.textContent==='')dial=18;
    find('.orbit-marker').style.rotate=dial+'deg';
    const [blue,deep,spot]=inks[index];
    view.style.setProperty('--blue',blue);
    view.style.setProperty('--deep',deep);
    view.style.setProperty('--spot',spot);
    number.textContent=two(index+1);
    if(step&&!reduced.matches&&!modal.open){
      const dir=Math.sign(step);
      number.animate([{translate:'0 '+dir*100+'%'},{translate:'0 0'}],
        {duration:490,easing:'cubic-bezier(.18,.76,.16,1)'});
      find('.orbit-controls output').animate([{opacity:0,translate:dir*18+'px 0'},{opacity:1,translate:'0 0'}],
        {duration:320,easing:'ease-out'});
    }
    [...rail.children].forEach((el,i)=>{
      const d=(i-index+count+2)%count-2;
      const wrap=Math.abs(Number(el.dataset.pos)-d)>2;
      el.dataset.pos=d;
      el.tabIndex=d===0?0:-1;
      if(wrap&&!reduced.matches&&!modal.open){
        el.animate([{opacity:0},{opacity:0,offset:.65},{opacity:portrait.matches?0:1}],620);
      }
      el.setAttribute('aria-current',String(d===0));
      jumps.children[i].setAttribute('aria-current',String(d===0));
    });
    if(rail.contains(document.activeElement)&&!modal.open){
      rail.children[index].focus({preventScroll:true});
    }
    controls.querySelector('strong').textContent=two(index+1)+' / '+two(count);
    find('output').textContent=works[index].sub;
  }
  function render(projects,lang){
    en=lang==='en';
    works=[{sub:en?'VIATOR · Travel poster':'VIATOR · 浮世行记',stack:'VIATOR / POSTER STUDY',
      desc:en?'A cover study for the gallery, inspired by Japanese woodblock travel prints.':'为失重展厅创作的封面习作，取材于浮世绘旅行版画中的海浪、远山和帆船。'},
      ...projects.map(p=>({...p,sub:p.sub.split(' · 正在搭建中')[0],desc:p.desc.replace(/^(?:【.*?】过往商业沉淀：|\[.*?\] )/,'')}))];
    rail.replaceChildren();
    jumps.replaceChildren();
    jumps.setAttribute('aria-label',en?'Project index':'作品索引');
    edition.querySelector('span').textContent='/ '+two(works.length);
    works.forEach((p,i)=>{
      const el=document.createElement('button');
      el.className='folio';
      el.setAttribute('aria-label',p.sub);
      el.style.setProperty('--period',4+i*.54+'s');
      el.innerHTML='<span class="mount">'+art(i)+'</span>';
      el.onclick=()=>i===index?openCase():select(i);
      el.setAttribute('aria-haspopup','dialog');
      rail.append(el);
      const jump=document.createElement('button');
      jump.title=jump.ariaLabel=two(i+1)+' · '+p.sub;
      jump.onclick=()=>select(i);
      jumps.append(jump);
    });
    find('.previous').ariaLabel=en?'Previous':'上一件';
    find('.next').ariaLabel=en?'Next':'下一件';
    find('.inspect').textContent=en?'OPEN PROJECT ↗':'查看项目 ↗';
    select(index);
  }
  function drawCase(){
    const p=works[index];
    modal.querySelector('article').innerHTML=art(index)+
      '<div><small>0'+(index+1)+' / '+p.stack+'</small><h2 id="case-heading">'+p.sub+'</h2><p>'+p.desc+
      '</p><h3>'+(en?'COVER STUDY':'封面设计')+'</h3><p>'+notes[index][+en]+'</p><small>'+
      (en?'AI concept cover · Gallery edition':'AI 概念封面 · 展厅专用')+'</small></div>';
    modal.querySelector('output').textContent=controls.querySelector('strong').textContent;
    modal.scrollTop=0;
  }
  function stepCase(dir){
    if(closing)return;
    select(index+dir);
    drawCase();
    if(!reduced.matches){
      modal.querySelector('article').animate([
        {opacity:.25,transform:'translateX('+dir*5+'vw) rotate('+dir*1.5+'deg)'},
        {opacity:1,transform:'none'}
      ],{duration:440,easing:'cubic-bezier(.2,.72,.2,1)'});
    }
  }
  function flyCover(back){
    if(reduced.matches)return;
    const cover=modal.querySelector('.print');
    const a=rail.children[index].querySelector('.mount').getBoundingClientRect();
    const b=cover.getBoundingClientRect();
    const x=a.left+a.width/2-b.left-b.width/2;
    const y=a.top+a.height/2-b.top-b.height/2;
    const scale=a.width/(b.width*1.08);
    cover.animate([
      {transform:'translate('+x+'px,'+y+'px) rotate(-5deg) scale('+scale+')'},
      {transform:'none'}
    ],{duration:back?440:620,direction:back?'reverse':'normal',easing:'cubic-bezier(.25,.72,.22,1)',fill:'both'});
  }
  let opener;
  function openCase(){
    if(modal.open)return;
    opener=document.activeElement;
    modal.innerHTML='<div class="case-tools"><button class="case-prev">←</button><output></output><button class="case-next">→</button>'+
      '<button class="exit-case" autofocus>× '+(en?'BACK':'返回')+'</button></div><article aria-live="polite"></article>';
    drawCase();
    modal.querySelector('.exit-case').onclick=closeCase;
    for(const dir of [-1,1]){
      const button=modal.querySelector(dir<0?'.case-prev':'.case-next');
      button.ariaLabel=find(dir<0?'.previous':'.next').ariaLabel;
      button.onclick=()=>stepCase(dir);
    }
    modal.showModal();
    flyCover(false);
    view.classList.add('reading');
    requestAnimationFrame(()=>modal.classList.add('opened'));
  }
  async function closeCase(){
    if(closing)return;
    closing=true;
    flyCover(true);
    modal.classList.remove('opened');
    view.classList.remove('reading');
    if(!reduced.matches)await new Promise(r=>setTimeout(r,450));
    modal.close();
    if(opener?.classList.contains('folio'))rail.children[index].focus({preventScroll:true});
    closing=false;
  }
  modal.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      stepCase(e.key==='ArrowLeft'?-1:1);
    }
  };
  let swipe=null;
  modal.onpointerdown=e=>{
    if(e.isPrimary && !e.button && e.target.closest('.print')){
      swipe=e.clientX;
      e.target.setPointerCapture(e.pointerId);
    }
  };
  modal.onpointercancel=()=>{swipe=null};
  modal.onpointerup=e=>{
    if(swipe!==null && e.isPrimary && Math.abs(swipe-e.clientX)>44)stepCase(Math.sign(swipe-e.clientX));
    swipe=null;
  };
  modal.oncancel=e=>{e.preventDefault();closeCase()};
  modal.onclick=e=>{if(e.target===modal)closeCase()};
  find('.inspect').onclick=openCase;
  find('.previous').onclick=()=>select(index-1);
  find('.next').onclick=()=>select(index+1);
  window.addEventListener('keydown',e=>{
    if(start||!view.classList.contains('active')||modal.open||view.inert)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  view.addEventListener('wheel',e=>{
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(start||view.inert||e.ctrlKey||modal.open||Math.abs(delta)<9||performance.now()<locked)return;
    locked=performance.now()+650;
    select(index+Math.sign(delta));
  },{passive:true});
  // Each step interpolates neighbouring poses along the same curved track.
  const portrait=matchMedia('(max-aspect-ratio:1/1)');
  const wide=[[-47,36,42,21,.41],[-31,23,32,12,.48],[0,0,10,-5,1],[31,-12,-35,-13,.53],[46,11,-42,12,.39]];
  const tall=[[-78,43,30,19,.32],[-48,29,0,14,.46],wide[2],[48,-24,0,-14,.46],[78,-40,-30,-19,.32]];
  function pose(el,position){
    const track=portrait.matches?tall:wide;
    const slot=Math.max(0,Math.min(4,position+2));
    const a=Math.min(3,Math.floor(slot)),t=slot-a;
    const [x,y,ry,rz,s]=track[a].map((v,k)=>v+(track[a+1][k]-v)*t);
    const distance=Math.abs(position);
    el.style.transform='translate('+x+'vw,'+y+'%) rotateY('+ry+'deg) rotateZ('+rz+'deg) rotateX('+Math.max(0,1-distance)*6+'deg) scale('+s+')';
    el.style.opacity=Math.min(1,Math.max(0,(portrait.matches?2:3)-distance));
    el.style.zIndex=String(Math.round(50-10*distance));
  }
  let dragged=false;
  rail.addEventListener('click',e=>{
    if(dragged && e.detail){e.stopPropagation();dragged=false}
  },true);
  rail.onpointerdown=e=>{
    if(!e.isPrimary||e.button||view.inert)return;
    dragged=false;
    start={x:e.clientX,time:e.timeStamp};
    e.target.setPointerCapture(e.pointerId);
  };
  rail.onpointermove=e=>{
    if(!e.isPrimary||view.inert)return;
    if(!start){
      if(e.pointerType==='mouse'&&!reduced.matches){
        const x=(e.clientX/innerWidth-.5)*24;
        rail.style.setProperty('--dx',x+'px');
        rail.style.setProperty('--tilt',x*.22+'deg');
      }
      return;
    }
    const dx=e.clientX-start.x;
    if(Math.abs(dx)<7&&!dragged)return;
    dragged=true;
    if(reduced.matches)return;
    rail.classList.add('tracking');
    const step=Math.max(-1,Math.min(1,dx/(innerWidth*(portrait.matches ? .48 : .31))));
    for(const el of rail.children)pose(el,Number(el.dataset.pos)+step);
  };
  function reset(){
    start=null;
    rail.classList.remove('tracking');
    rail.style.removeProperty('--dx');rail.style.removeProperty('--tilt');
    for(const el of rail.children){
      for(const prop of ['transform','opacity','z-index'])el.style.removeProperty(prop);
    }
  }
  rail.onpointercancel=reset;
  rail.onpointerleave=()=>{if(!start)reset()};
  rail.onpointerup=e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start.x;
    const speed=Math.abs(dx)/Math.max(1,e.timeStamp-start.time);
    const advance=Math.abs(dx)>Math.min(88,innerWidth*.14)||(Math.abs(dx)>22&&speed>.42);
    if(advance){dragged=true;select(index-Math.sign(dx))}
    reset();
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
      find('.orbit-scale').animate([{rotate:'-58deg',opacity:0},{rotate:'0deg',opacity:1}],opts);
      for(const [i,el] of [find('.orbit-title'),edition,controls].entries()){
        el.animate([{translate:(i===0?'-5vw':i===1?'5vw':'0')+' 2vh',opacity:0},
          {translate:'0 0',opacity:1}],{delay:390+i*135,duration:690,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'});
      }
      await rail.animate([{opacity:0,transform:'translateY(22%) scale(.55)'},{opacity:1,transform:'none'}],opts).finished;
    } finally {
      view.style.removeProperty('z-index');
    }
  }
  return {enter,render};
})();
