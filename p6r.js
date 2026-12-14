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
