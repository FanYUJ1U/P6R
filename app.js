/**
 * App Orchestration Module.
 * Wires bilingual SITE_CONFIG (default: zh, toggleable: en), StageFX Canvas,
 * MD Audio Synth, 3-Act Opening Sequence, Dual-Layer Kinetic Cursor,
 * Ornate Tarot Cards, Full-Screen 3D Floating Profile View, and Airtight Wipes.
 */
(() => {
  const cfg = window.SITE_CONFIG;
  const root = document.documentElement;
  let currentLang='zh';
  try{if(localStorage.getItem('site_lang')==='en')currentLang='en'}catch{}
  let moonPhase = 0;
  let eclipse = false, previousLune = false;
  function phaseLabel(dict){
    return eclipse ? (currentLang==='en'?'TOTAL ECLIPSE':'月全食') : dict.moonPhases[moonPhase];
  }
  function modeName(dict,isLune) {
    if(eclipse) return currentLang==='en'?'ECLIPSE // EXIT':'ECLIPSE // 退出月食';
    return isLune ? dict.modeLune : dict.modePop;
  }

  function t() {
    return cfg.i18n[currentLang];
  }

  function getOrnateFrameSvg() {
    return `
      <svg class="card-ornate-frame" viewBox="0 0 242 368" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="226" height="352" stroke="#D8FF00" stroke-opacity="0.82" stroke-width="1.5"/>
        <rect x="14" y="14" width="214" height="340" stroke="#38E4FF" stroke-opacity="0.72" stroke-width="1"/>
        <path d="M14 38 L26 26 L38 14 M228 38 L216 26 L204 14 M14 330 L26 342 L38 354 M228 330 L216 342 L204 354" stroke="#D8FF00" stroke-width="1.5"/>
        <polygon points="24,24 29,29 24,34 19,29" fill="#D8FF00"/>
        <polygon points="218,24 223,29 218,34 213,29" fill="#D8FF00"/>
        <polygon points="24,334 29,339 24,344 19,339" fill="#D8FF00"/>
        <polygon points="218,334 223,339 218,344 213,339" fill="#D8FF00"/>
        <line x1="20" y1="306" x2="222" y2="306" stroke="#38E4FF" stroke-opacity="0.52" stroke-width="1"/>
      </svg>
    `;
  }

  function renderOrbitalAndBackdrop() {
    const tp = document.getElementById('orbital-text-path');
    if (tp) tp.textContent = cfg.brand.orbitalRingText;
    document.getElementById('mega-top').textContent = cfg.brand.backdropWords.top;
    document.getElementById('mega-bottom').textContent = cfg.brand.backdropWords.bottom;
    document.getElementById('blue-disc-type').innerHTML = `${cfg.brand.backdropWords.blueTop}<br />${cfg.brand.backdropWords.blueBottom}`;
  }

  function getOrnateBackFrameSvg() {
    return `
      <svg class="card-back-frame" viewBox="0 0 242 368" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="226" height="352" stroke="#D8FF00" stroke-opacity="0.34" stroke-width="1"/>
        <rect x="14" y="14" width="214" height="340" stroke="#38E4FF" stroke-opacity="0.28" stroke-width="1"/>
        <path d="M14 34 L24 24 L34 14 M228 34 L218 24 L208 14 M14 334 L24 344 L34 354 M228 334 L218 344 L208 354" stroke="#D8FF00" stroke-opacity="0.7" stroke-width="1.4"/>
        <polygon points="22,22 26,26 22,30 18,26" fill="#38E4FF" fill-opacity="0.75"/>
        <polygon points="220,22 224,26 220,30 216,26" fill="#38E4FF" fill-opacity="0.75"/>
        <polygon points="22,338 26,342 22,346 18,342" fill="#38E4FF" fill-opacity="0.75"/>
        <polygon points="220,338 224,342 220,346 216,342" fill="#38E4FF" fill-opacity="0.75"/>
      </svg>
    `;
  }

  // The four original prints are shared by the fan and the profile thumbnails.
  // Fetch them only when either section is requested or its link is approached.
  let cardsReady=false;
  function prepareCards(){
    if(cardsReady)return;
    renderTarotSection(t());
    renderProfileView(t());
    cardsReady=true;
  }

  function renderTarotSection(dict) {
    const cardsContainer = document.getElementById('floating-cards-stage');
    const menuContainer = document.getElementById('perspective-menu-list');
    cardsContainer.parentElement.style.setProperty('--bearing','0deg');
    cardsContainer.innerHTML = '';
    menuContainer.innerHTML = '';

    dict.tarotCards.forEach((card, i) => {
      const romanNum = (card.numeral || '').split(' ')[0];
      const slot = document.createElement('div');
      slot.className = `tarot-card-slot slot-${i}${i === 0 ? ' highlighted' : ''}`;
      slot.dataset.card = String(i);
      slot.innerHTML = `
        <div class="card-flipper">
          <div class="card-face card-face-front">
            <img class="card-artwork-bg" decoding="async" fetchpriority="low" src="${card.img}" alt="${card.backTitle}" />
            ${getOrnateFrameSvg()}
            <div class="card-foil-sheen"></div>
            <div class="card-numeral">${card.numeral}</div>
            <div class="card-footer-title">${card.footer}</div>
          </div>
          <div class="card-face card-face-back">
            ${getOrnateBackFrameSvg()}
            <div class="card-back-watermark" aria-hidden="true">${romanNum}</div>
            <span class="card-back-cat">${card.backCat}</span>
            <div class="card-back-content">
              <h3 class="card-back-title">${card.backTitle}</h3>
              <p class="card-back-body">${card.backBody}</p>
            </div>
            <span class="card-back-tip">${dict.subpage.flipBackHint}</span>
          </div>
        </div>
        <div class="card-ribbon-tag">
          <span class="card-ribbon-zh">${card.ribbonZh}</span>
          <span class="card-ribbon-en">${card.ribbonEn}</span>
        </div>
      `;
      slot.tabIndex = 0;
      slot.setAttribute('role','button');
      slot.setAttribute('aria-haspopup','dialog');
      slot.setAttribute('aria-label',card.numeral+' · '+card.backTitle);
      cardsContainer.appendChild(slot);

      const mItem = document.createElement('button');
      mItem.type = 'button';
      mItem.className = `pmenu-item${i === 0 ? ' active' : ''}`;
      mItem.setAttribute('translate', 'no');
      mItem.dataset.cardLink = String(i);
      mItem.innerHTML = `
        <div class="pmenu-top"><span class="pmenu-the">THE</span><span class="pmenu-word">${card.menuWord}</span></div>
        <span class="pmenu-sub">${card.ribbonZh}</span>
      `;
      const activate = () => {
        cardsContainer.parentElement.style.setProperty('--bearing',i*43+'deg');
        menuContainer.querySelectorAll('.pmenu-item').forEach((p) => p.classList.remove('active'));
        mItem.classList.add('active');
        cardsContainer.querySelectorAll('.tarot-card-slot').forEach((c) => {
          c.classList.toggle('highlighted', c.dataset.card === String(i));
        });
      };
      slot.addEventListener('arcana-select',activate);
      for (const target of [slot,mItem]) {
        // Layout changes and dialog dismissal can fire mouseenter on a stationary cursor.
        target.addEventListener('pointermove',e=>{
          if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&!mItem.classList.contains('active'))activate();
        });
        target.addEventListener('focus',activate);
        target.addEventListener('click',() => {
          activate();
          window.inspectArcana(i,dict.tarotCards,currentLang);
        });
      }
      slot.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!e.repeat) slot.click();
        }
      });
      menuContainer.appendChild(mItem);
    });
  }

  function renderProfileView(dict) {
    const a = dict.about;
    document.getElementById('about-tag').textContent = a.tag;
    document.getElementById('about-name').innerHTML = `${a.nameZh} <span class="pfloat-name-en">${a.nameEn}</span>`;
    document.getElementById('about-alias').textContent = a.alias;
    document.getElementById('about-subtitle').textContent = a.pageSubtitle;

    document.getElementById('about-edu-label').textContent = a.eduLabel;
    document.getElementById('about-edu-value').textContent = a.eduValue;
    document.getElementById('about-avail-label').textContent = a.availLabel;
    document.getElementById('about-avail-value').textContent = a.availValue;

    document.getElementById('about-intent-title').textContent = a.intentSectionTitle;
    document.getElementById('about-roles-label').textContent = a.intentRolesLabel;
    document.getElementById('about-roles-val').textContent = a.intentRoles;
    document.getElementById('about-city-label').textContent = a.intentCityLabel;
    document.getElementById('about-city-val').textContent = a.intentCity;

    document.getElementById('about-contact-title').textContent = a.contactSectionTitle;
    document.getElementById('drawer-copy-email').textContent = a.copyEmailBtn;
    document.getElementById('drawer-copy-phone').textContent = a.copyPhoneBtn;
    document.getElementById('drawer-github-link').href = cfg.contact.github;
    document.getElementById('drawer-x-link').href = cfg.contact.xUrl;
    document.getElementById('about-x-note').textContent = a.xNote;

    document.getElementById('about-cap-title').textContent = a.capSectionTitle;
    const capList = document.getElementById('about-cap-list');
    capList.innerHTML = '';
    document.getElementById('inspect-tip').textContent = currentLang === 'en' ? 'SELECT TO INSPECT ↗' : '点击卡牌检视能力 ↗';
    dict.tarotCards.forEach((c,i) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dossier-skill';
      item.setAttribute('aria-haspopup','dialog');
      item.setAttribute('aria-label',c.backTitle+' · '+c.numeral);
      item.innerHTML = `
        <span class="miniature"><img alt="" decoding="async" fetchpriority="low" src="${c.img}" />
          <b>${c.numeral.split(' ')[0]}</b>
        </span>
        <strong>${c.ribbonZh}</strong>
        <small>${c.footer}</small>`;
      item.onclick = () => window.inspectArcana(i,dict.tarotCards,currentLang,item.querySelector('.miniature'));
      capList.appendChild(item);
    });

    document.getElementById('about-proj-title').textContent = a.projSectionTitle.split(/[（(]/)[0];
    const projList = document.getElementById('about-proj-list');
    projList.innerHTML = '';
    dict.projects.forEach((p) => {
      const div = document.createElement('div');
      div.className = 'profile-proj-item';
      const title = p.sub.split(' · 正在搭建中')[0];
      const summary = p.desc.replace(/^(?:【.*?】过往商业沉淀：|\[.*?\] )/, '');
      div.innerHTML = `<strong>${title}</strong> ${summary}`;
      projList.appendChild(div);
    });

    document.getElementById('profile-goto-works').textContent = a.wipLinkBtn;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    try{localStorage.setItem('site_lang',currentLang)}catch{}
    const dict = t();

    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.title = dict.pageTitle;

    document.querySelectorAll('.lang-opt-zh').forEach((el) => el.classList.toggle('active', currentLang === 'zh'));
    document.querySelectorAll('.lang-opt-en').forEach((el) => el.classList.toggle('active', currentLang === 'en'));

    // Intro copy
    document.getElementById('intro-kicker').textContent = dict.introKicker;
    document.getElementById('intro-hero-ghost').textContent = dict.introHero;
    document.getElementById('intro-hero-main').textContent = dict.introHero;
    document.getElementById('intro-skip-tip').textContent = dict.skipTip;

    // Home copy
    document.getElementById('moon-aperture').setAttribute('aria-label',moonLabel());
    syncPicker();
    const isLune = document.getElementById('view-home').classList.contains('lune-mode');
    document.getElementById('mode-label').textContent = modeName(dict,isLune);
    document.getElementById('replay-intro-label').textContent = dict.replayIntro;

    document.getElementById('persp-back').textContent = dict.heroLines.back;
    document.getElementById('persp-mid').textContent = dict.heroLines.mid;
    document.getElementById('persp-front-ghost').textContent = dict.heroLines.front;
    document.getElementById('persp-front-main').textContent = dict.heroLines.front;

    document.getElementById('md-track-line').textContent = mdPlayer.getState().customTrackTitle || dict.mdSubtitle;
    document.getElementById('md-status-tag').textContent = mdPlayer.isPlaying() ? dict.mdPlaying : dict.mdStandby;
    const mdLoadBtn = document.getElementById('md-load-btn');
    if (mdLoadBtn) {
      mdLoadBtn.textContent = dict.mdLoadLabel;
      mdLoadBtn.title = dict.mdLoadTip;
    }

    const ltPhaseEl = document.getElementById('lt-phase-label');
    if (ltPhaseEl && dict.moonPhases) {
      ltPhaseEl.textContent = phaseLabel(dict);
    }
    const ltHintEl = document.getElementById('lt-hint');
    if (ltHintEl && dict.telemetryHint) {
      ltHintEl.textContent = dict.telemetryHint;
    }

    // 3D perspective home nav
    document.getElementById('nav-works-en').textContent = dict.nav.worksWord;
    document.getElementById('nav-works-zh').textContent = dict.nav.worksSub;
    document.getElementById('nav-cap-en').textContent = dict.nav.capWord;
    document.getElementById('nav-cap-zh').textContent = dict.nav.capSub;
    document.getElementById('nav-about-en').textContent = dict.nav.aboutWord;
    document.getElementById('nav-about-zh').textContent = dict.nav.aboutSub;
    document.getElementById('nav-contact-en').textContent = dict.nav.contactWord;
    document.getElementById('nav-contact-zh').textContent = dict.nav.contactSub;

    document.getElementById('fortune-en').innerHTML = dict.fortuneEn;
    document.getElementById('fortune-zh').textContent = dict.fortuneZh;

    // Subpage navs & labels (View 2, View 3, View 4)
    document.getElementById('tarot-back-btn').textContent = dict.subpage.back;
    document.getElementById('tarot-profile-btn').textContent = dict.subpage.toProfile;
    document.getElementById('tarot-next-btn').textContent = dict.subpage.toWorks;
    document.getElementById('tarot-big-title').innerHTML = dict.subpage.capTitle.replace('<br />', ' <br />');
    document.getElementById('tarot-sub-bar').textContent = dict.subpage.capHint;

    document.getElementById('depth-back-btn').textContent = dict.subpage.back;
    document.getElementById('depth-profile-btn').textContent = dict.subpage.toProfile;
    document.getElementById('depth-next-btn').textContent = dict.subpage.toCap;

    document.getElementById('profile-back-btn').textContent = dict.subpage.back;
    document.getElementById('profile-skills-btn').textContent = dict.subpage.toCap;
    document.getElementById('profile-works-btn').textContent = dict.subpage.toWorks;

    if(cardsReady){
      renderTarotSection(dict);
      renderProfileView(dict);
    }
    orbit.render(dict.projects,currentLang);
  }

  // 2. Canvas FX, Pure Vector Pointer & Mouse Parallax
  const stageFX = window.createStageFX(document.getElementById('stage-canvas'));

  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let parallaxFrame=0, lastEnergy='';
  function requestParallax(){
    if(!parallaxFrame&&!motion.matches)parallaxFrame=requestAnimationFrame(tickParallax);
  }
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;

  let ptrPx = window.innerWidth * 0.5, ptrPy = window.innerHeight * 0.5;
  let lastWakeX = -999, lastWakeY = -999;

  window.addEventListener('mousemove', (e) => {
    if(motion.matches||!viewHome.classList.contains('active')||viewHome.inert||e.target.closest('dialog'))return;
    requestParallax();
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    ptrPx = e.clientX;
    ptrPy = e.clientY;
    // Step-on-water elliptical wake ripples when gliding across the lower water mirror or azure pool
    if (viewHome && viewHome.classList.contains('active')) {
      const dx = e.clientX - lastWakeX;
      const dy = e.clientY - lastWakeY;
      const inWater = e.clientY > window.innerHeight * 0.60;
      const inPool = e.clientX > window.innerWidth * 0.34 && e.clientX < window.innerWidth * 0.84 && e.clientY > window.innerHeight * 0.14;
      if ((inWater || inPool) && (dx * dx + dy * dy) >= 42 * 42) {
        lastWakeX = e.clientX;
        lastWakeY = e.clientY;
        stageFX.spawnWake(e.clientX, e.clientY);
      }
    }
  });

  function tickParallax() {
    parallaxFrame=0;
    if(!viewHome.classList.contains('active')||document.querySelector('dialog[open]'))return;
    const moving=curX!==targetX||curY!==targetY;
    if(moving){
      const settled=Math.abs(targetX-curX)+Math.abs(targetY-curY)<.001;
      curX=settled?targetX:curX+(targetX-curX)*.11;
      curY=settled?targetY:curY+(targetY-curY)*.11;
      root.style.setProperty('--ry',(curX*2.4).toFixed(3)+'deg');
      root.style.setProperty('--rx',(-curY*1.8).toFixed(3)+'deg');
      root.style.setProperty('--px',(curX*28).toFixed(2)+'px');
      root.style.setProperty('--py',(curY*20).toFixed(2)+'px');
      stageFX.setPointer(curX,curY,ptrPx,ptrPy);
    }
    const energy=mdPlayer.getEnergy().toFixed(3);
    if(lastEnergy!==energy){
      lastEnergy=energy;
      root.style.setProperty('--audio-energy',energy);
      stageFX.setAudioEnergy(energy);
    }
    if(moving||mdPlayer.isPlaying()||Number(energy)>0)requestParallax();
  }
  motion.addEventListener('change',()=>{
    targetX=targetY=curX=curY=0;
    for(const key of ['--px','--py','--rx','--ry'])root.style.removeProperty(key);
    stageFX.setPointer(0,0);
    requestParallax();
  });

  // 3. Home Stage, Interactive Moon Phase Dial & 3-Act Intro Sequence
  const viewHome = document.getElementById('view-home');
  viewHome.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .cassette-widget, #moon-aperture')) return;
    stageFX.spawnRipple(e.clientX, e.clientY, true);
    mdPlayer.playWaterChime(moonPhase);
  });

  new MutationObserver(requestParallax).observe(viewHome,{attributes:true,attributeFilter:['class','inert']});
  document.addEventListener('close',requestParallax,true);
  const moonAperture = document.getElementById('moon-aperture');
  function moonLabel(){
    const en=currentLang==='en';
    if(eclipse)return en?'Exit eclipse':'退出月食';
    if(moonPhase===4)return en?'Enter eclipse':'进入月食';
    return en?'Switch moon phase':'切换月相';
  }
  const picker=document.getElementById('phase-picker');
  const phases=['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20',
    'M12 2a10 10 0 0 0 0 20C19 20 19 4 12 2',
    'M12 2a10 10 0 0 0 0 20Z','M12 2a10 10 0 0 0 0 20Q1 12 12 2',
    'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14',
    'M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0'];
  phases.forEach((path,i)=>{
    const button=document.createElement('button');
    button.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="'+path+'"/></svg>';
    button.onclick=()=>setPhase(i);
    picker.append(button);
  });
  function syncPicker(){
    const en=currentLang==='en';
    picker.ariaLabel=en?'Lunar phases':'选择月相';
    const labels=[...t().moonPhases,en?'Total eclipse':'月全食'];
    [...picker.children].forEach((button,i)=>{
      button.title=button.ariaLabel=labels[i];
      button.setAttribute('aria-pressed',String(i===(eclipse?5:moonPhase)));
    });
  }
  function cycleMoonPhase(e){
    e?.stopPropagation();
    setPhase(eclipse?0:moonPhase+1);
  }
  function setPhase(phase){
    if(phase===(eclipse?5:moonPhase))return;
    const total=phase===5;
    if(total!==eclipse){
      eclipse=total;
      if(total)previousLune=viewHome.classList.contains('lune-mode');
      const night=total||previousLune;
      root.classList.toggle('eclipse',total);
      viewHome.classList.toggle('lune-mode',night);
      stageFX.setMode(night?'lune':'pop');
      modeLabel.textContent=modeName(t(),night);
    }
    moonPhase=Math.min(phase,4);
    syncPicker();
    if (moonAperture) {
      moonAperture.dataset.phase = String(moonPhase);
      moonAperture.setAttribute('aria-label',moonLabel());
      const rect = moonAperture.getBoundingClientRect();
      stageFX.spawnMoonPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, moonPhase);
    }
    stageFX.setMoonPhase(moonPhase);
    mdPlayer.playWaterChime(moonPhase);
    const dict = t();
    const ltPhaseEl = document.getElementById('lt-phase-label');
    if (ltPhaseEl && dict.moonPhases) {
      ltPhaseEl.textContent = phaseLabel(dict);
    }
  }
  if (moonAperture) {
    moonAperture.addEventListener('click', cycleMoonPhase);
    moonAperture.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if(!e.repeat) cycleMoonPhase(e);
      }
    });
  }

  document.querySelectorAll('.home-persp-nav .hnav-item').forEach((item, idx) => {
    item.addEventListener('mouseenter', () => mdPlayer.playHoverNote(idx));
  });

  const introSeq = window.createIntroSequence({
    overlayEl: document.getElementById('intro-overlay'),
    homeEl: viewHome,
    stageFX
  });

  const replayBtn = document.getElementById('replay-intro-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => introSeq.play());
  }

  // 4. Dual Mode Toggle (POP <-> LUNE)
  const modeBtn = document.getElementById('mode-toggle-btn');
  const modeLabel = document.getElementById('mode-label');
  function toggleHomeMode() {
    if(eclipse){cycleMoonPhase();return}
    const isLune = viewHome.classList.toggle('lune-mode');
    const dict = t();
    modeLabel.textContent = modeName(dict,isLune);
    stageFX.setMode(isLune ? 'lune' : 'pop');
    stageFX.spawnRipple(window.innerWidth * 0.38, window.innerHeight * 0.5, true);
  }
  modeBtn.addEventListener('click', toggleHomeMode);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat && !e.target.closest('button,input,a,[role=button]') && viewHome.classList.contains('active')) {
      e.preventDefault();
      toggleHomeMode();
    }
  });

  // 5. Web Audio + MP3 MD Player
  const mdPlayer = window.createMDPlayer({
    durationSeconds: cfg.mdPlayer.durationSeconds,
    audioSrc: cfg.mdPlayer.audioSrc
  });
  const cassetteEl = document.getElementById('cassette-widget');
  const mdTimerEl = document.getElementById('md-timer');
  const mdProgressEl = document.getElementById('md-progress-fill');
  const mdStatusEl = document.getElementById('md-status-tag');
  const mdTrackLine = document.getElementById('md-track-line');
  const mdLoadBtn = document.getElementById('md-load-btn');
  const mdFileInput = document.getElementById('md-file-input');
  const mdMuteBtn = document.getElementById('md-mute-btn');
  const mdVolumeSlider = document.getElementById('md-volume-slider');

  mdPlayer.subscribe((state) => {
    requestParallax();
    const dict = t();
    cassetteEl.classList.toggle('playing', state.playing);
    viewHome.classList.toggle('music-playing', state.playing);
    mdStatusEl.textContent = state.playing ? dict.mdPlaying : dict.mdStandby;
    mdTimerEl.textContent = state.formatted;
    mdProgressEl.style.width = `${state.progress}%`;
    if (mdTrackLine) {
      mdTrackLine.textContent = state.customTrackTitle || dict.mdSubtitle;
    }
    if (mdMuteBtn) {
      mdMuteBtn.classList.toggle('muted', !!state.muted);
      mdMuteBtn.textContent = state.muted ? '×' : '♪';
    }
    if (mdVolumeSlider && typeof state.volume === 'number') {
      mdVolumeSlider.value = String(state.volume);
    }
  });
  cassetteEl.addEventListener('click', () => mdPlayer.toggle());
  if (mdMuteBtn) {
    mdMuteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mdPlayer.toggleMute();
    });
  }
  if (mdVolumeSlider) {
    mdVolumeSlider.addEventListener('click', (e) => e.stopPropagation());
    mdVolumeSlider.addEventListener('input', (e) => {
      mdPlayer.setVolume(parseFloat(e.target.value));
    });
  }
  if (mdLoadBtn && mdFileInput) {
    mdLoadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mdFileInput.click();
    });
    mdFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        mdPlayer.loadLocalFile(file);
        showToast((currentLang==="en"?"Loaded · ":"已载入 · ")+file.name);
      }
    });
  }

  // 6. Bilingual Switcher (Home below CONTACT + Subpage top-left)
  document.querySelectorAll('.js-lang-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
    });
  });

  // 7. Page transitions
  async function dealTarot(current,next) {
    const sky=document.createElement('div');
    sky.className='deal-sky';
    sky.setAttribute('aria-hidden','true');
    sky.innerHTML=`<svg viewBox="-200 -200 400 400" fill="none" stroke="#85edff" stroke-width=".7">
      <circle r="174" stroke-dasharray="1 5.07" stroke-width="8"/>
      <circle r="163"/><circle r="126" stroke="#fff398"/>
      <path d="M0 -161 161 0 0 161 -161 0Z M-114 -114H114V114H-114Z"/>
      <ellipse rx="249" ry="80" transform="rotate(-22)"/>
      <path d="M-185 0h370M0 -185v370" stroke-dasharray="2 6"/>
      <g fill="#eeff68" stroke="none">${[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 -185 Q2 -163 17 -161 Q2 -159 0 -137 Q-2 -159 -17 -161 Q-2 -163 0 -185"/>').join('')}</g>
    </svg>`;
    const motions=[];
    function play(el,frames,duration,delay=0,easing='cubic-bezier(.22,.72,.22,1)'){
      motions.push(el.animate(frames,{duration,delay,easing,fill:'both'}));
    }
    current.inert=next.inert=true;
    next.prepend(sky);
    next.classList.add('dealing','active');
    next.scrollTop=0;
    try {
      play(next,[{opacity:0},{opacity:1}],430,0,'ease-in-out');
      play(sky,[{opacity:1},{opacity:0}],660,740,'ease-in-out');
      play(sky.firstChild,[{transform:'scale(.54) rotate(-38deg)'},{transform:'scale(1.18) rotate(12deg)'}],1450);
      const cards=[...next.querySelectorAll('.tarot-card-slot')];
      const bounds=cards.map(el=>el.getBoundingClientRect());
      cards.forEach((el,i)=>{
        const b=bounds[i], k=i-1.5;
        const dx=innerWidth/2-b.left-b.width/2,dy=innerHeight/2-b.top-b.height/2;
        const pose=(x,y,r,s)=>({translate:x+'px '+y+'px',rotate:r+'deg',scale:String(s)});
        const rest=getComputedStyle(el).rotate;
        const stack=pose(dx,dy,k*3,.84);
        const fan=pose(dx+k*Math.min(innerWidth*.117,155),dy+Math.abs(k)*24-25,k*14,.89);
        play(el,[{...pose(dx,dy+85,-18,.62),opacity:0},{...stack,opacity:1,offset:.43},fan],780,90+i*30);
        play(el,[fan,{...pose(0,0,0,1),rotate:rest==='none'?'0deg':rest}],780,870+i*84,'cubic-bezier(.32,.04,.15,1)');
        motions.at(-1).effect.updateTiming({fill:'forwards'});
        play(el.querySelector('.card-flipper'),[{transform:'rotateY(-180deg)'},{transform:'rotateY(0deg)'}],620,870+i*84,'ease-in-out');
        play(el.querySelector('.card-ribbon-tag'),[{opacity:0,translate:'18px 0'},{opacity:1,translate:'0 0'}],330,1280+i*84);
      });
      next.querySelectorAll('.pmenu-item,.tarot-title-lockup,.subpage-nav-bar').forEach((el,i)=>{
        play(el,[{opacity:0,translate:'45px 0'},{opacity:1,translate:'0 0'}],500,1010+i*72);
      });
      await Promise.all(motions.map(m=>m.finished));
    } finally {
      current.classList.remove('active');
      motions.forEach(m=>m.cancel());
      sky.remove();
      next.classList.remove('dealing');
      next.inert=false;
      stageFX.setCausticsVisible(false);
    }
  }

  async function revealProfile(current,next) {
    const field=document.createElement('div');
    field.className='id-field';
    field.setAttribute('aria-hidden','true');
    field.innerHTML='<b>PROFILE</b><i></i>';
    const frame=document.createElement('div');
    frame.className='id-frame';
    frame.setAttribute('aria-hidden','true');
    frame.innerHTML='<span>03 / PROFILE &nbsp; + &nbsp; FANYUJIU</span><b>OPERATOR ID</b>';
    const beam=document.createElement('div');
    beam.className='id-beam';
    const [id,...panels]=next.querySelectorAll('.pfloat-card');
    const motions=[];
    function play(el,frames,duration,delay=0,easing='cubic-bezier(.22,.78,.18,1)'){
      motions.push(el.animate(frames,{duration,delay,easing,fill:'both'}));
    }
    current.inert=next.inert=true;
    next.prepend(field);
    id.append(frame,beam);
    next.classList.add('scanning','active');
    next.scrollTop=0;
    try {
      const rect=id.getBoundingClientRect();
      const dx=(next.clientWidth-rect.width)/2-rect.left;
      const dy=(next.clientHeight-rect.height)/2-rect.top;
      const scale=Math.min(1.09,next.clientWidth*.83/rect.width,next.clientHeight*.69/rect.height);
      const center={translate:dx+'px '+dy+'px',scale:String(scale)};
      play(next,[{opacity:0},{opacity:1}],350,0,'ease-in-out');
      play(field,[{opacity:1},{opacity:0}],630,910,'ease-in-out');
      play(field.firstChild,[{translate:'-64% -50%'},{translate:'-42% -50%'}],1540,0,'linear');
      play(id,[
        {...center,opacity:0,scale:String(scale*.79),offset:0},
        {...center,opacity:1,offset:.29},
        {...center,opacity:1,offset:.6,easing:'cubic-bezier(.62,0,.16,1)'},
        {translate:'0px 0px',scale:'1',opacity:1}
      ],1440,60,'linear');
      play(frame,[{opacity:0,scale:'1.14'},{opacity:1,scale:'1',offset:.28},{opacity:1,offset:.75},{opacity:0,scale:'1'}],870,135,'linear');
      play(beam,[{backgroundPosition:'100% 0'},{backgroundPosition:'0% 0'}],720,218,'ease-in-out');
      play(id.querySelector('.file-moon'),[{opacity:0,transform:'rotate(-100deg) scale(.42)'},{opacity:1,transform:'rotate(0deg) scale(1)'}],640,380);
      panels.forEach((panel,i)=>{
        const x=i===1?'-12%':'12%';
        play(panel,[{opacity:0,translate:x+' 40px',scale:'.94'},{opacity:1,translate:'0 0',scale:'1'}],610,1070+i*112);
      });
      play(next.querySelector('.subpage-nav-bar'),[{opacity:0,translate:'0 -28px'},{opacity:1,translate:'0 0'}],440,1360);
      await Promise.all(motions.map(m=>m.finished));
    } finally {
      current.classList.remove('active');
      motions.forEach(m=>m.cancel());
      field.remove();frame.remove();beam.remove();
      next.classList.remove('scanning');
      next.inert=false;
      stageFX.setCausticsVisible(false);
    }
  }

  async function returnThroughEclipse(current,home) {
    current.inert=home.inert=true;
    const layers=[];
    const layer=name=>{
      const node=document.createElement('div');
      node.className='return-'+name;
      node.setAttribute('aria-hidden','true');
      document.body.append(node);
      layers.push(node);
      return node;
    };
    const rim=layer('rim'), sky=layer('sky'), dial=layer('dial');
    dial.innerHTML=`<svg viewBox="-150 -150 300 300" fill="none" stroke="#76edff">
      <circle r="130" stroke-width="5" stroke-dasharray="1 5.807"/>
      <circle r="122" stroke-width=".55"/>
      <ellipse rx="178" ry="42" transform="rotate(-24)" stroke-width=".9"/>
      <path d="M-167 0H167M0 -151V151" stroke-dasharray="2 5" opacity=".6"/>
      <path fill="#e1ff00" stroke="none" d="M155-89Q153-68 133-67Q153-66 155-45Q157-66 177-67Q157-68 155-89Z"/>
      <circle cx="-154" cy="66" r="4" fill="#e1ff00" stroke="none"/>
    </svg><div><i></i></div>`;
    const ease='cubic-bezier(.5,.04,.2,1)';
    const play=(el,frames,duration,delay=0,easing=ease)=>
      el.animate(frames,{duration,delay,easing,fill:'both'}).finished;
    const size=dial.offsetWidth;
    const radius=Math.hypot(innerWidth,innerHeight)*.56;
    const full=2*radius;
    for(const node of [rim,sky])node.style.width=full+'px';
    const reveal=()=>{
      current.classList.remove('active');
      home.scrollTop=0;
      home.classList.add('active');
      stageFX.setCausticsVisible(true);
    };
    try {
      play(rim,[{scale:0},{scale:1}],610);
      play(dial,[{opacity:0,scale:'.34'},{opacity:1,scale:'1'}],520,85);
      play(dial.querySelector('svg'),[{rotate:'-48deg'},{rotate:'36deg'}],1750,0,'linear');
      play(dial.querySelector('i'),[
        {translate:'-106% 0',offset:0},{translate:'-2% 0',offset:.48},
        {translate:'2% 0',offset:.55},{translate:'106% 0'}
      ],1280,176,'ease-in-out');
      await play(sky,[{scale:0},{scale:1}],610,52);
      reveal();
      // Let the home layout settle under totality before measuring its live moon.
      await new Promise(resolve=>setTimeout(resolve,255));
      const box=moonAperture.getBoundingClientRect();
      const x=box.left+box.width/2-innerWidth/2;
      const y=box.top+box.height/2-innerHeight/2;
      const dest=x+'px '+y+'px';
      const collapse=[{scale:1,translate:'0px 0px'},{scale:box.width/full,translate:dest}];
      const vanish=[{opacity:1,offset:0},{opacity:1,offset:.61},{opacity:0}];
      for(const node of [sky,rim]){
        play(node,collapse,810,node===rim?0:42);
        play(node,vanish,830);
      }
      play(dial,[{translate:'0px 0px',scale:1},{translate:dest,scale:box.width/size}],810);
      await play(dial,vanish,850);
    } finally {
      if(!home.classList.contains('active'))reveal();
      layers.forEach(el=>el.remove());
      home.inert=false;
    }
  }

  // 8. Let every address resolve to one view. Browser navigation may arrive mid-deal.
  const routes=new Map([['','view-home'],['#works','view-depth'],['#skills','view-tarot'],
                         ['#profile','view-profile'],['#side-b','lab']]);
  const lab=document.getElementById('lab');
  const activePage=()=>document.querySelector('.view.active');
  const destination=()=>routes.get(location.hash)||'view-home';
  let transitioning=false,homeButton=null;
  function showImmediately(current,next){
    current.classList.remove('active');
    current.inert=true;
    next.scrollTop=0;
    next.classList.add('active');
    next.inert=false;
    stageFX.setCausticsVisible(next===viewHome);
  }
  async function syncPage(){
    if(transitioning)return;
    transitioning=true;
    let requested=destination();
    try{
      introSeq.skip();
      const dialog=document.querySelector('dialog[open]');
      if(dialog){
        if(dialog===lab&&destination()==='lab')return;
        const closed=new Promise(done=>dialog.addEventListener('close',done,{once:true}));
        if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();
        await closed;
      }
      const current=activePage(),target=destination();
      requested=target;
      const next=document.getElementById(target==='lab'?'view-home':target);
      if(target==='view-profile'||target==='view-tarot')prepareCards();
      if(current!==next){
        if(motion.matches)showImmediately(current,next);
        else if(next===viewHome)await returnThroughEclipse(current,next);
        else if(next.id==='view-profile')await revealProfile(current,next);
        else if(next.id==='view-tarot')await dealTarot(current,next);
        else{
          current.inert=next.inert=true;
          try{await orbit.enter(current,current===viewHome?moonAperture:null)}
          finally{stageFX.setCausticsVisible(false);next.inert=false}
        }
        // The last address wins if back/forward was pressed during the animation.
        if(target!==destination())return;
        const focus=next===viewHome?(homeButton||next.querySelector('.hnav-item')):next.querySelector('[data-goto="view-home"]');
        focus?.focus({preventScroll:true});
      }
      if(target==='lab'&&!lab.open)lab.dispatchEvent(new Event('showlab'));
    }finally{
      transitioning=false;
      if(requested!==destination())queueMicrotask(syncPage);
    }
  }
  function navigate(id){
    if(transitioning||id===destination())return;
    const route=[...routes].find(([,page])=>id===page);
    if(!route)return;
    if(id==='view-home'&&history.state?.fromHome){
      history.back();
      return;
    }
    history.pushState({fromHome:activePage()===viewHome},'',route[0]||location.href.split('#')[0]);
    syncPage();
  }
  document.querySelectorAll('[data-goto]').forEach(btn=>{
    if(['view-profile','view-tarot'].includes(btn.dataset.goto)){
      for(const event of ['pointerenter','focus'])btn.addEventListener(event,prepareCards,{once:true});
    }
    btn.addEventListener('click',()=>{
      if(viewHome.contains(btn))homeButton=btn;
      navigate(btn.dataset.goto);
    });
  });
  window.addEventListener('hashchange',syncPage);
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.repeat&&!event.defaultPrevented&&!document.querySelector('dialog[open]')&&activePage()!==viewHome){
      event.preventDefault();
      navigate('view-home');
    }
  });
  lab.addEventListener('close',()=>{
    if(destination()!=='lab'||transitioning)return;
    if(history.state?.fromHome)history.back();
    else history.replaceState(null,'',location.href.split('#')[0]);
  });

  // 9. Copy Contact Toast
  const toastBar = document.getElementById('toast-bar');
  let toastTimer = null;
  function showToast(message){
    toastBar.textContent=message;
    toastBar.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastBar.classList.remove('show'),2400);
  }
  const manual=document.getElementById('manual-copy');
  const valueField=manual.querySelector('input');
  valueField.onclick=()=>valueField.select();
  async function copyTextWithToast(value){
    try{
      await navigator.clipboard.writeText(value);
      showToast((currentLang==='en'?'Copied · ':'已复制 · ')+value);
    }catch{
      toastBar.classList.remove('show');
      manual.querySelector('label').textContent=currentLang==='en'?
        'Select and copy this contact':'请手动复制联系方式';
      valueField.value=value;
      if(!manual.open)manual.showModal();
      valueField.select();
    }
  }

  document.getElementById('copy-contact-btn').addEventListener('click', () => copyTextWithToast(cfg.contact.email));
  document.getElementById('drawer-copy-email').addEventListener('click', () => copyTextWithToast(cfg.contact.email));
  document.getElementById('drawer-copy-phone').addEventListener('click', () => copyTextWithToast(cfg.contact.phone));

  // Initialize Language & Play Opening Animation
  renderOrbitalAndBackdrop();
  applyLanguage(currentLang);
  if(destination()==='view-home')introSeq.play();
  else{
    viewHome.classList.replace('is-entering','is-ready');
    syncPage();
  }
})();
