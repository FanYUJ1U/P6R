(()=>{
  const lab=document.querySelector('#lab'), find=s=>lab.querySelector(s);
  const canvas=find('canvas'), c=canvas.getContext('2d'), pi=Math.PI;
  const names=['ECLIPSE','INTERFERENCE','TIDE'];
  const palettes=[['#123cff','#fcfff2','#e1ff00'],['#080c24','#54ffff','#ff5947'],['#efffff','#1536ea','#ff3820']];
  const fresh=i=>({x:.68,y:.4,tone:i});
  const prints=names.map((_,i)=>fresh(i));
  let mode=0,paintFrame;
  function preview(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint()});
  }
  function updateInk(){
    const {tone}=prints[mode];
    [...find('.swatches').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tone));
    lab.style.setProperty('--pop',palettes[tone][2]);
    lab.style.setProperty('--light',palettes[tone][1]);
    canvas.ariaLabel=names[mode];
    paint();
  }
  function paint(){
    const {x,y,tone}=prints[mode];
    const [bg,ink,accent]=palettes[tone];
    c.setTransform(1.6,0,0,1.6,800,800);
    c.fillStyle=bg;c.fillRect(-500,-500,1000,1000);
    function disc(a,b,r,color){
      c.beginPath();c.arc(a,b,r,0,2*pi);c.fillStyle=color;c.fill();
    }
    c.save();
    c.rotate((y-.6)*.85);
    c.strokeStyle=ink;
    if(mode===0){
      disc(0,0,334,ink);
      disc((x-.5)*510,(y-.5)*390,327,tone===1?'#1033a2':'#070b20');
      for(let i=0;i<8;i++){
        c.beginPath();c.ellipse(0,0,456,90+i*11,-.34+i*.018,0,2*pi);
        c.strokeStyle=i===0?accent:ink;c.lineWidth=i===0?5:1.2;c.stroke();
      }
      disc(360,-185,24,accent);
    }else if(mode===1){
      for(let i=0;i<72;i++){
        c.beginPath();c.ellipse(0,0,365,42+x*240,i*pi/72*(.4+y),0,2*pi);
        c.lineWidth=2;c.stroke();
      }
      disc(0,0,28+x*60,accent);
    }else{
      disc((x-.5)*510,-145,187,accent);
      for(let i=0;i<55;i++){
        c.beginPath();
        for(let j=-550;j<=550;j+=5){
          c.lineTo(j,i*11-110+(55+y*120)*Math.sin(j*.007+i*.09+x*6)+35*Math.cos(j*.016-i*.07));
        }
        c.lineTo(550,750);c.lineTo(-550,750);c.fillStyle=bg;c.fill();
        c.lineWidth=2+5*i/55;c.stroke();
      }
    }
    c.restore();
    c.fillStyle=bg;c.fillRect(-500,-500,1000,82);c.fillRect(-500,407,1000,93);
    c.fillStyle=ink;c.font='bold 21px monospace';
    c.fillText('FANYUJ1U   /   SIDE B',-462,-445);c.fillText('0'+(mode+1)+'   +',365,-445);
    c.fillText([x,y].map(v=>v.toFixed(3)).join('  /  '),240,463);
    c.font='italic 900 52px sans-serif';c.fillText(names[mode],-465,469);
  }
  function select(i){
    mode=(i+3)%3;
    [...find('nav').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===mode));
    updateInk();
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
      canvas.animate([{transform:'translateY(10px) rotate(-2deg)'},{transform:'none'}],{duration:420,easing:'ease-out'});
  }
  lab.addEventListener('showlab',()=>{
    const en=document.documentElement.lang==='en';
    find('p').textContent=en?'Drag the print or use arrow keys':'拖动海报改变构图，方向键可微调';
    find('nav').ariaLabel=en?'Prints':'图形实验';
    const inks=find('.swatches');
    inks.ariaLabel=en?'Palette':'海报配色';
    inks.replaceChildren();
    palettes.forEach(([paper,ink,accent],i)=>{
      const b=document.createElement('button');
      b.title=b.ariaLabel=(en?['Cobalt','Midnight','Ice']:['钴蓝','午夜','冰白'])[i];
      b.style.setProperty('--ink','linear-gradient(115deg,'+paper+' 40%,'+ink+' 40% 70%,'+accent+' 70%)');
      b.onclick=()=>{prints[mode].tone=i;updateInk()};
      inks.append(b);
    });
    find('.shuffle').textContent=en?'Shuffle':'换个构图';
    find('.shuffle').onclick=()=>{
      prints[mode].x=.06+.88*Math.random();prints[mode].y=.06+.88*Math.random();paint();
    };
    find('.reset').textContent=en?'Reset':'重置';
    find('.reset').onclick=()=>{prints[mode]=fresh(mode);updateInk()};
    find('nav').replaceChildren();
    names.forEach((name,i)=>{
      const b=document.createElement('button');
      b.textContent='0'+(i+1)+' / '+(en?['ECLIPSE','WAVE','TIDE'][i]:['月蚀','干涉','潮汐'][i]);
      b.onclick=()=>select(i);find('nav').append(b);
    });
    const save=document.createElement('button');
    save.textContent=en?'SAVE PNG ↓':'保存 PNG ↓';
    save.onclick=()=>{
      paint();
      const a=document.createElement('a');
      a.download='SIDE-B-'+names[mode]+'.png';a.href=canvas.toDataURL();a.click();
    };
    find('figcaption').replaceChildren('1600 × 1600',save);
    lab.showModal();select(mode);
  });
  async function returnHome(){
    if(!lab.open || lab.classList.contains('returning'))return;
    const cut=lab.getAnimations().find(a=>a.animationName==='cutB');
    if(!cut || !cut.currentTime || matchMedia('(prefers-reduced-motion:reduce)').matches){
      lab.close();
      return;
    }
    lab.classList.add('returning');
    // Reverse from the visible edge even if the entrance is still playing.
    if(cut.playState==='finished')cut.effect.updateTiming({easing:'cubic-bezier(.65,0,.35,1)'});
    cut.reverse();
    try{await cut.finished}
    catch{} // A change in motion preferences cancels the CSS animation.
    finally{
      lab.close();
      lab.classList.remove('returning');
      cut.cancel();
    }
  }
  find('header button').onclick=returnHome;
  lab.oncancel=e=>{e.preventDefault();returnHome()};
  lab.onkeydown=e=>{
    if(lab.classList.contains('returning'))return;
    if(e.target===canvas&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      const state=prints[mode],step=e.shiftKey ? .05 : .01;
      const axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?'x':'y';
      const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
      state[axis]=clamp(state[axis]+step*dir);
      preview();
    }else if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();select(mode+(e.key==='ArrowLeft'?-1:1));
    }
    e.stopPropagation();
  };
  const clamp=n=>Math.min(1,Math.max(0,n));
  function move(e){
    prints[mode].x=clamp(e.offsetX/canvas.clientWidth);
    prints[mode].y=clamp(e.offsetY/canvas.clientHeight);
    preview();
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e)};
})();
