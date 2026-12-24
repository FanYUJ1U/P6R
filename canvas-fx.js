/**
 * Deep Canvas FX Module — "Moonlit Water Mirror × Color Your Night" Edition.
 * Renders continuous subtle water horizon reflections in POP mode, rich nocturnal
 * moonlight lake caustics + cyan butterflies in LUNE mode, mouse-glide wake ripples,
 * piano-bokeh motes with magnetic cursor swirl, and real-time audio energy bloom.
 */
window.createStageFX = function createStageFX(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let mode = 'pop'; // 'pop' | 'lune'
  let allowCaustics = true;
  let luneMix = 0;
  let ptrX = 0;
  let ptrY = 0;
  let ptrPx = -9999;
  let ptrPy = -9999;
  let moonPhase = 0; // 0..4
  let audioEnergy = 0;
  let smoothEnergy = 0;
  let rafId = 0;
  let destroyed = false;
  let lastTime = performance.now();

  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  let reduceMotion=motion.matches,covered=false;
  function schedule(){
    if(!destroyed&&!covered&&!rafId)rafId=requestAnimationFrame(frame);
  }
  function motionChanged(){
    reduceMotion=motion.matches;
    if(reduceMotion){ripples.length=0;bursts.length=0}
    schedule();
  }
  const coverObserver=new MutationObserver(()=>{
    covered=!!document.querySelector('dialog[open]');
    if(!covered)schedule();
  });
  document.querySelectorAll('dialog').forEach(dialog=>coverObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
  motion.addEventListener('change',motionChanged);
  const shardColors = ['#38E4FF', '#0094FF', '#FFFFFF', '#D8FF00'];
  const phasePalettes = [
    { glow: 'rgba(56, 228, 255, ', warm: 'rgba(255, 255, 255, ' },   // 0: Full Moon (Crystal Ice)
    { glow: 'rgba(130, 238, 255, ', warm: 'rgba(255, 248, 228, ' },  // 1: Gibbous (Pearl Silver)
    { glow: 'rgba(56, 228, 255, ', warm: 'rgba(255, 240, 200, ' },   // 2: Half Moon (Soft Gold)
    { glow: 'rgba(84, 210, 255, ', warm: 'rgba(255, 232, 185, ' },   // 3: Crescent (Amber Moonlight)
    { glow: 'rgba(216, 255, 0, ', warm: 'rgba(255, 236, 179, ' }     // 4: Eclipse (Champagne Corona)
  ];

  const shards = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 4.5 + Math.random() * 9.5,
    speed: 0.00024 + Math.random() * 0.00055,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.016,
    depth: 0.4 + Math.random() * 0.9,
    color: shardColors[i % shardColors.length],
    alpha: 0.36 + Math.random() * 0.44
  }));

  // Floating piano-resonance bokeh motes
  const bokehMotes = Array.from({ length: 18 }, (_, i) => ({
    x: 0.1 + Math.random() * 0.8,
    y: 0.15 + Math.random() * 0.78,
    r: 3 + Math.random() * 8,
    speed: 0.00016 + Math.random() * 0.00032,
    phase: i * 0.85,
    isWarm: i % 3 === 0,
    baseAlpha: 0.14 + Math.random() * 0.24
  }));

  const butterflies = Array.from({ length: 4 }, (_, i) => ({
    x: 0.52 + i * 0.1 + Math.random() * 0.04,
    y: 0.24 + i * 0.14,
    phase: i * 1.4,
    scale: 0.72 + (i % 3) * 0.22
  }));

  const ripples = [];
  const bursts = [];

  function resize() {
    schedule();
    dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/(innerWidth*innerHeight)));
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnRipple(x, y, burst = true) {
    if(reduceMotion)return;
    const px = typeof x === 'number' ? x : width * 0.38;
    const py = typeof y === 'number' ? y : height * 0.5;
    for (let i = 0; i < 3; i++) {
      ripples.push({
        x: px,
        y: py,
        r: 6,
        maxR: 135 + i * 70,
        delay: i * 95,
        age: 0,
        life: 920 + i * 180,
        squash: 0.42,
        alphaMax: 0.68,
        lineW: 2.8,
        color: i === 0 ? '#D8FF00' : i === 1 ? '#38E4FF' : '#FFFFFF'
      });
    }
    if (burst && !reduceMotion) {
      for (let i = 0; i < 7; i++) {
        const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.35;
        const speed = 2.4 + Math.random() * 3.4;
        bursts.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 4.5 + Math.random() * 6,
          rot: angle,
          life: 520 + Math.random() * 260,
          age: 0,
          color: i % 3 === 0 ? '#FFF2CC' : i % 2 === 0 ? '#38E4FF' : '#FFFFFF'
        });
      }
    }
  }

  function spawnWake(x, y) {
    if (reduceMotion) return;
    ripples.push({
      x,
      y,
      r: 4,
      maxR: 54 + Math.random() * 28,
      delay: 0,
      age: 0,
      life: 720,
      squash: 0.34,
      alphaMax: 0.42,
      lineW: 1.8,
      color: moonPhase === 4 ? '#FFF2CC' : '#38E4FF'
    });
  }

  function spawnMoonPulse(x, y, phaseIdx) {
    if(reduceMotion)return;
    for (let i = 0; i < 2; i++) {
      ripples.push({
        x,
        y,
        r: Math.min(width, height) * 0.16,
        maxR: Math.min(width, height) * (0.34 + i * 0.1),
        delay: i * 130,
        age: 0,
        life: 1150,
        squash: 0.88,
        alphaMax: 0.56,
        lineW: 2.4,
        color: phaseIdx === 4 ? '#D8FF00' : '#38E4FF'
      });
    }
  }

  const reflection = document.createElement('canvas');
  reflection.width = 1060;
  reflection.height = 120;
  const ink = reflection.getContext('2d');
  const title = document.querySelector('#persp-front-main');
  let lastTitle;
  function drawWaterMirror(time, mix) {
    if (!allowCaustics) return;
    const isMobile = width <= 900 || height >= width;
    const horizonY = height * (isMobile ? 0.65 : 0.72);
    const moonX = width * (isMobile ? 0.5 : 0.26) + ptrX * 14;
    const poolX = width * (isMobile ? 0.5 : 0.56) + ptrX * 10;
    const pal = phasePalettes[moonPhase] || phasePalettes[0];

    ctx.save();

    // 1. Subtle POP-mode luminous water surface below 72% blending smoothly into LUNE midnight lake
    const topAlpha = 0.045 + mix * 0.36;
    const midAlpha = 0.08 + mix * 0.48;
    const botAlpha = 0.14 + mix * 0.68;

    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    waterGrad.addColorStop(0, `rgba(0, 128, 255, ${topAlpha.toFixed(3)})`);
    waterGrad.addColorStop(0.55, `rgba(0, 74, 212, ${midAlpha.toFixed(3)})`);
    waterGrad.addColorStop(1, `rgba(5, 18, 56, ${botAlpha.toFixed(3)})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // 2. Crisp shimmering water-sky hairline at horizonY
    const lineGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
    lineGrad.addColorStop(0, 'rgba(56, 228, 255, 0)');
    lineGrad.addColorStop(0.28, pal.glow + (0.48 + smoothEnergy * 0.32).toFixed(2) + ')');
    lineGrad.addColorStop(0.58, pal.warm + (0.62 + smoothEnergy * 0.28).toFixed(2) + ')');
    lineGrad.addColorStop(1, 'rgba(56, 228, 255, 0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(0, horizonY - 1, width, 1.8);

    // Mirrored type refracted in horizontal strips below the horizon.
    if (!isMobile && title) {
      if (lastTitle !== title.textContent) {
        lastTitle = title.textContent;
        ink.clearRect(0,0,1060,120);
        ink.font = '900 104px sans-serif';
        ink.fillStyle = '#aeffff';
        ink.textAlign = 'center';
        ink.fillText(lastTitle,530,98,1040);
      }
      const span = Math.min(width * .43, height * .78);
      const center = width * .505 + ptrX * 24;
      const wave = reduceMotion ? 0 : time * .002;
      for (let i=0;i<40;i++) {
        const t=i/40;
        const y=horizonY+height*(.024+t*.115);
        const wake=Math.max(0,1-Math.abs(y-ptrPy)/95);
        const dx=(Math.sin(i*.68+wave)+Math.cos(i*2.3-wave))*(3+12*t+12*wake);
        ctx.globalAlpha=(.32+mix*.12)*(1-t*.85);
        ctx.drawImage(reflection,0,117-i*3,1060,3,center-span/2+dx,y,span,height*.0029);
      }
      ctx.globalAlpha=1;
    }

    // 3. Undulating Moon Reflection Column beneath the left moon aperture (Always active on Home!)
    const barCount = 19;
    const energyBoost = smoothEnergy * 28;
    for (let i = 0; i < barCount; i++) {
      const t = i / barCount;
      const y = horizonY + 10 + t * (height - horizonY - 22);
      const waveOffset = Math.sin(time * 0.002 + i * 0.85 + ptrX * t) * (10 + t * 22);
      const barW = (145 - t * 88 + energyBoost) + Math.sin(time * 0.0028 + i) * 18;
      const alpha = (0.16 + mix * 0.16 + smoothEnergy * 0.12) * (1 - t * 0.62);

      ctx.fillStyle = (i % 3 === 0 ? pal.warm : pal.glow) + alpha.toFixed(3) + ')';
      ctx.fillRect(moonX - barW * 0.5 + waveOffset, y, barW, 2 + t * 1.5);
      ctx.fillRect(moonX - waveOffset - barW * .22, y + 5, barW * .44, 1);
    }

    // 4. Secondary Soft Azure Pool Shimmer beneath right blue disc
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const y = horizonY + 24 + t * (height - horizonY - 40);
      const waveOffset = Math.cos(time * 0.0017 + i * 1.1) * 16;
      const barW = 90 + (1 - t) * 70 + smoothEnergy * 18;
      const alpha = (0.09 + mix * 0.12) * (1 - t * 0.5);
      ctx.fillStyle = `rgba(56, 228, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(poolX - barW * 0.5 + waveOffset, y, barW, 1.5);
    }

    // 5. LUNE-mode deep underwater caustic shafts + butterflies
    if (mix > 0.02) {
      ctx.globalAlpha = mix;
      for (let i = 0; i < 6; i++) {
        const baseX = width * (0.18 + i * 0.14) + Math.sin(time * 0.0008 + i * 1.3) * 35;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 228, 255, 0.08)' : 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath();
        ctx.moveTo(baseX, horizonY);
        ctx.lineTo(baseX + 70, horizonY);
        ctx.lineTo(baseX - 110, height);
        ctx.lineTo(baseX - 200, height);
        ctx.closePath();
        ctx.fill();
      }

      for (const b of butterflies) {
        const bx = (b.x + Math.sin(time * 0.0006 + b.phase) * 0.028) * width + ptrX * 28;
        const by = (b.y + Math.cos(time * 0.0009 + b.phase) * 0.032) * height + ptrY * 18;
        const flap = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.0075 + b.phase));

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(time * 0.0012 + b.phase) * 0.25 - 0.25);
        ctx.scale(b.scale * flap, b.scale);
        ctx.fillStyle = '#38E4FF';
        ctx.strokeStyle = '#05080F';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -12);
        ctx.lineTo(-17, 4);
        ctx.lineTo(-4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14, -12);
        ctx.lineTo(17, 4);
        ctx.lineTo(4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function applyMagneticSwirl(px, py, radius) {
    const dx = px - ptrPx;
    const dy = py - ptrPy;
    const distSq = dx * dx + dy * dy;
    if (distSq > 1 && distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      const push = (1 - dist / radius) * 26;
      return {
        x: px + (dx / dist) * push,
        y: py + (dy / dist) * push
      };
    }
    return { x: px, y: py };
  }

  function frame(now) {
    rafId=0;
    if(destroyed||covered)return;
    // Decorative effects can idle at 30fps. Keep active ripples responsive.
    if(!reduceMotion&&now-lastTime<(ripples.length||bursts.length?15:31)){schedule();return}
    const dt = Math.min(now - lastTime, 50);
    lastTime = now;

    const targetMix = (mode === 'lune' && allowCaustics) ? 1 : 0;
    luneMix=reduceMotion?targetMix:luneMix+(targetMix-luneMix)*.15;
    smoothEnergy += (audioEnergy - smoothEnergy) * 0.14;

    ctx.clearRect(0, 0, width, height);

    // 1. Water mirror horizon & moonlit reflections
    drawWaterMirror(reduceMotion?0:now,luneMix);

    // 2. Piano-resonance bokeh motes (with magnetic cursor parting)
    if (allowCaustics) {
      for (const m of bokehMotes) {
        if (!reduceMotion) {
          m.y -= m.speed * (dt * 0.06);
          if (m.y < -0.05) {
            m.y = 1.05;
            m.x = 0.1 + Math.random() * 0.8;
          }
        }
        const rawX = (m.x + Math.sin(now * 0.0007 + m.phase) * 0.015) * width + ptrX * 16;
        const rawY = m.y * height + ptrY * 10;
        const pos = applyMagneticSwirl(rawX, rawY, 130);
        const radius = m.r * (1 + smoothEnergy * 0.45);
        const alpha = m.baseAlpha * (0.65 + luneMix * 0.55 + smoothEnergy * 0.75);

        ctx.save();
        ctx.globalAlpha = Math.min(0.68, alpha);
        ctx.fillStyle = m.isWarm ? '#FFF2CC' : '#38E4FF';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Drifting geometric shards (with magnetic cursor parting)
    const falling=document.documentElement.classList.contains('eclipse');
    for (const s of shards) {
      if (!reduceMotion) {
        s.y += (falling ? 1 : -1) * s.speed * (dt * 0.06);
        s.rot += s.vRot * (dt * 0.06);
        if (s.y < -0.05 || s.y > 1.05) {
          s.y = falling ? -0.05 : 1.05;
          s.x = Math.random();
        }
      }
      const rawX = s.x * width + ptrX * 24 * s.depth;
      const rawY = s.y * height + ptrY * 16 * s.depth;
      const pos = applyMagneticSwirl(rawX, rawY, 120);

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(0, -s.size);
      ctx.lineTo(s.size * 0.72, s.size * 0.58);
      ctx.lineTo(-s.size * 0.52, s.size * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 4. Water shockwaves, glide wakes & moon pulses
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (rp.delay > 0) {
        rp.delay -= dt;
        continue;
      }
      rp.age += dt;
      const p = rp.age / rp.life;
      if (p >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - p, 3);
      const radius = rp.r + (rp.maxR - rp.r) * ease;
      ctx.save();
      ctx.globalAlpha = (1 - p) * (rp.alphaMax || 0.68);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = Math.max(0.8, (rp.lineW || 2.8) * (1 - p));
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, radius, radius * (rp.squash || 0.42), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Radial burst shards
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const p = b.age / b.life;
      if (p >= 1) {
        bursts.splice(i, 1);
        continue;
      }
      b.x += b.vx * (dt * 0.06);
      b.y += b.vy * (dt * 0.06);
      b.vx *= 0.96;
      b.vy *= 0.96;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -b.size);
      ctx.lineTo(b.size * 0.65, b.size * 0.6);
      ctx.lineTo(-b.size * 0.5, b.size * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if(!reduceMotion)schedule();
  }

  resize();
  window.addEventListener('resize', resize);


  return {
    setMode(nextMode) {
      schedule();
      mode = nextMode === 'lune' ? 'lune' : 'pop';
    },
    setCausticsVisible(visible) {
      schedule();
      allowCaustics = !!visible;
    },
    setMoonPhase(phaseIdx) {
      schedule();
      moonPhase = ((phaseIdx % 5) + 5) % 5;
    },
    setAudioEnergy(val) {
      audioEnergy = Math.max(0, Math.min(1, Number(val) || 0));
    },
    setPointer(nx, ny, clientX, clientY) {
      ptrX = nx;
      ptrY = ny;
      if (typeof clientX === 'number' && typeof clientY === 'number') {
        ptrPx = clientX;
        ptrPy = clientY;
      }
    },
    spawnRipple,
    spawnWake,
    spawnMoonPulse,
    destroy() {
      destroyed = true;
      coverObserver.disconnect();
      motion.removeEventListener('change',motionChanged);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    }
  };
};
