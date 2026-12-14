/**
 * App Orchestration Module.
 * Wires bilingual SITE_CONFIG (default: zh, toggleable: en), StageFX Canvas,
 * MD Audio Synth, 3-Act Opening Sequence, Dual-Layer Kinetic Cursor,
 * Ornate Tarot Cards, Full-Screen 3D Floating Profile View, and Airtight Wipes.
 */
(() => {
  const cfg = window.SITE_CONFIG;
  const root = document.documentElement;
  let currentLang = localStorage.getItem('site_lang') === 'en' ? 'en' : 'zh';
  let activeDepthIdx = 0;
  let moonPhase = 0;
  let zCardEls = [];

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

  function renderTarotSection(dict) {
    const cardsContainer = document.getElementById('floating-cards-stage');
    const menuContainer = document.getElementById('perspective-menu-list');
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
            <img class="card-artwork-bg" src="${card.img}" alt="${card.backTitle}" />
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
        menuContainer.querySelectorAll('.pmenu-item').forEach((p) => p.classList.remove('active'));
        mItem.classList.add('active');
        cardsContainer.querySelectorAll('.tarot-card-slot').forEach((c) => {
          c.classList.toggle('highlighted', c.dataset.card === String(i));
        });
      };
      for (const target of [slot,mItem]) {
        target.addEventListener('mouseenter',activate);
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

  function renderDepthQueue(dict) {
    const queueStage = document.getElementById('depth-queue-stage');
    queueStage.innerHTML = '';
    zCardEls = dict.projects.map((proj, idx) => {
      const el = document.createElement('div');
      el.className = 'z-card';
      el.innerHTML = `
        <div class="z-card-label">${proj.zhTitle}</div>
        <div class="z-card-num">${proj.roman}</div>
        <div>
          <div class="z-card-cat">${proj.cat}</div>
          <div class="z-card-name">${proj.title}</div>
        </div>
        <div style="font-size:12px; color:rgba(255,255,255,0.84);">${proj.sub}</div>
      `;
      el.addEventListener('click', () => selectProject(idx));
      queueStage.appendChild(el);
      return el;
    });
    selectProject(activeDepthIdx);
  }

  function selectProject(idx) {
    const dict = t();
    const projects = dict.projects;
    activeDepthIdx = (idx + projects.length) % projects.length;
    const p = projects[activeDepthIdx];

    document.getElementById('depth-numeral-bg').textContent = p.roman;
    document.getElementById('hero-roman').textContent = p.roman;
    document.getElementById('hero-wip-pill').textContent = dict.subpage.wipCardBadge;
    document.getElementById('hero-proj-title').textContent = p.title;
    document.getElementById('hero-proj-sub').textContent = p.sub;
    document.getElementById('hero-proj-desc').textContent = p.desc;
    document.getElementById('hero-specs-label').textContent = dict.subpage.specsLabel;
    document.getElementById('hero-back-title').textContent = p.sub;
    document.getElementById('hero-back-stack').textContent = p.stack;
    document.getElementById('hero-back-detail').textContent = p.detail;
    document.getElementById('hero-status-value').textContent = dict.subpage.statusValue;
    document.getElementById('depth-info-title').textContent = p.zhTitle;
    document.getElementById('depth-info-pill').textContent = p.cat;
    document.getElementById('depth-hero-card-wrap').classList.remove('flipped');

    const isMobile = window.innerWidth <= 900;
    zCardEls.forEach((el, i) => {
      const offset = (i - activeDepthIdx + projects.length) % projects.length;
      const tx = isMobile ? offset * 24 : 65 - offset * 78;
      const ty = isMobile ? offset * 14 : 22 - offset * 34;
      const tz = -offset * 150;
      const scale = 1 - offset * 0.14;
      const blur = offset * 1.1;
      el.style.zIndex = String(projects.length - offset);
      el.style.opacity = offset === 0 ? '1' : String(Math.max(0.42, 0.92 - offset * 0.16));
      el.style.filter = blur > 0 ? `blur(${blur}px)` : 'none';
      el.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(-8deg) scale(${scale})`;
      el.style.borderColor = offset === 0 ? '#D8FF00' : '#38E4FF';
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
        <span class="miniature"><img alt="" src="${c.img}" />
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
    localStorage.setItem('site_lang', currentLang);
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
    const isLune = document.getElementById('view-home').classList.contains('lune-mode');
    document.getElementById('mode-label').textContent = isLune ? dict.modeLune : dict.modePop;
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
      ltPhaseEl.textContent = dict.moonPhases[moonPhase] || dict.moonPhases[0];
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
    document.getElementById('tarot-big-title').innerHTML = dict.subpage.capTitle;
    document.getElementById('tarot-sub-bar').textContent = dict.subpage.capHint;

    document.getElementById('depth-back-btn').textContent = dict.subpage.back;
    document.getElementById('depth-profile-btn').textContent = dict.subpage.toProfile;
    document.getElementById('depth-next-btn').textContent = dict.subpage.toCap;
    document.getElementById('wip-banner-text').textContent = dict.subpage.wipBanner;
    document.getElementById('hero-flip-label').textContent = dict.subpage.flipBtn;
    document.getElementById('depth-info-hint').textContent = dict.subpage.wipSubNote;

    document.getElementById('profile-back-btn').textContent = dict.subpage.back;
    document.getElementById('profile-skills-btn').textContent = dict.subpage.toCap;
    document.getElementById('profile-works-btn').textContent = dict.subpage.toWorks;

    renderTarotSection(dict);
    renderDepthQueue(dict);
    renderProfileView(dict);
  }

  // 2. Canvas FX, Pure Vector Pointer & Mouse Parallax
  const stageFX = window.createStageFX(document.getElementById('stage-canvas'));
  const cursorCore = document.getElementById('cursor-core');
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;

  let ptrPx = window.innerWidth * 0.5, ptrPy = window.innerHeight * 0.5;
  let lastWakeX = -999, lastWakeY = -999;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    ptrPx = e.clientX;
    ptrPy = e.clientY;
    if (cursorCore) {
      cursorCore.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      cursorCore.classList.add('visible');
    }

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

  document.addEventListener('mouseleave', () => {
    if (cursorCore) cursorCore.classList.remove('visible');
  });

  window.addEventListener('mousedown', () => {
    if (cursorCore) cursorCore.classList.add('pressed');
  });

  window.addEventListener('mouseup', () => {
    if (cursorCore) cursorCore.classList.remove('pressed');
  });

  document.addEventListener('mouseover', (e) => {
    if (!cursorCore) return;
    const hit = e.target.closest('button, a, .tarot-card-slot, .z-card, .cassette-widget, .pfloat-card, .center-white-disc');
    cursorCore.classList.toggle('hovering', !!hit);
  });

  function tickParallax() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    root.style.setProperty('--ry', (curX * 2.4).toFixed(3) + 'deg');
    root.style.setProperty('--rx', (-curY * 1.8).toFixed(3) + 'deg');
    root.style.setProperty('--px', (curX * 28).toFixed(2) + 'px');
    root.style.setProperty('--py', (curY * 20).toFixed(2) + 'px');
    stageFX.setPointer(curX, curY, ptrPx, ptrPy);

    const energy = mdPlayer ? mdPlayer.getEnergy() : 0;
    stageFX.setAudioEnergy(energy);
    root.style.setProperty('--audio-energy', energy.toFixed(3));
    requestAnimationFrame(tickParallax);
  }
  requestAnimationFrame(tickParallax);

  // 3. Home Stage, Interactive Moon Phase Dial & 3-Act Intro Sequence
  const viewHome = document.getElementById('view-home');
  viewHome.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .cassette-widget, #moon-aperture')) return;
    stageFX.spawnRipple(e.clientX, e.clientY, true);
    mdPlayer.playWaterChime(moonPhase);
  });

  const moonAperture = document.getElementById('moon-aperture');
  function cycleMoonPhase(e) {
    if (e) e.stopPropagation();
    moonPhase = (moonPhase + 1) % 5;
    if (moonAperture) {
      moonAperture.dataset.phase = String(moonPhase);
      const rect = moonAperture.getBoundingClientRect();
      stageFX.spawnMoonPulse(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, moonPhase);
    }
    stageFX.setMoonPhase(moonPhase);
    mdPlayer.playWaterChime(moonPhase);
    const dict = t();
    const ltPhaseEl = document.getElementById('lt-phase-label');
    if (ltPhaseEl && dict.moonPhases) {
      ltPhaseEl.textContent = dict.moonPhases[moonPhase] || dict.moonPhases[0];
    }
  }
  if (moonAperture) {
    moonAperture.addEventListener('click', cycleMoonPhase);
    moonAperture.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cycleMoonPhase(e);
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
    const isLune = viewHome.classList.toggle('lune-mode');
    const dict = t();
    modeLabel.textContent = isLune ? dict.modeLune : dict.modePop;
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
        copyTextWithToast(`LOADED: ${file.name}`);
      }
    });
  }

  // 6. Bilingual Switcher (Home below CONTACT + Subpage top-left)
  document.querySelectorAll('.js-lang-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
    });
  });

  // 7. Immersive Luminous Azure-Prism View Transitions (EN Primary + ZH Sub)
  const wipeCurtain = document.getElementById('wipe-curtain');
  const wipeHud = document.getElementById('wipe-hud');
  const wipeHudLabel = document.getElementById('wipe-hud-label');
  const wipeHudSub = document.getElementById('wipe-hud-sub');
  const VIEW_HUD_TITLES = {
    'view-home': { en: 'HOME // STAGE', zh: '主页舞台' },
    'view-tarot': { en: 'SKILLS // MATRIX', zh: '核心能力矩阵' },
    'view-depth': { en: 'WORKS // ARCHIVE', zh: '商业作品展架 · 正在搭建中' },
    'view-profile': { en: 'PROFILE // DOSSIER', zh: '个人档案与履历' }
  };
  let transitioning = false;

  async function switchView(targetId) {
    if (transitioning) return;
    const current = document.querySelector('.view.active');
    const next = document.getElementById(targetId);
    if (!next || current === next) return;

    transitioning = true;
    const hudMeta = VIEW_HUD_TITLES[targetId] || { en: 'PHASE // NEXT', zh: '切换视图' };
    if (wipeHudLabel) wipeHudLabel.textContent = hudMeta.en;
    if (wipeHudSub) wipeHudSub.textContent = hudMeta.zh;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reverse = targetId === 'view-home';
    const swipe = async (from,to,duration) => {
      const layer = wipeCurtain.animate([from,to].map(x=>({
        transform:'translateX('+(reverse?-x:x)+'%) skewX(-14deg)'
      })),{duration,easing:'cubic-bezier(.65,0,.18,1)',fill:'forwards'});
      await layer.finished;
      wipeCurtain.style.transform = 'translateX('+(reverse?-to:to)+'%) skewX(-14deg)';
      layer.cancel();
    };
    const order = ['view-home','view-depth','view-tarot','view-profile'].indexOf(targetId);
    wipeCurtain.dataset.number = '0'+order;
    wipeHud.querySelector('.wipe-hud-kicker').textContent='FANYUJIU    /    0'+order;
    wipeHud.style.setProperty('--direction',reverse?'-1':'1');
    current.inert = true;
    if (!reduced) {
      await swipe(-115,0,395);
      wipeHud.classList.add('active');
    }
    current.classList.remove('active');
    next.inert=false;
    next.scrollTop=0;
    next.classList.add('active');
    stageFX.setCausticsVisible(targetId === 'view-home');
    if (!reduced) {
      await new Promise(done=>setTimeout(done,420));
      wipeHud.classList.remove('active');
      await swipe(0,115,480);
      wipeCurtain.style.transform='';
    }
    transitioning=false;
  }

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });

  // 8. Z-Axis Depth Works Controls
  const heroWrap = document.getElementById('depth-hero-card-wrap');
  document.getElementById('hero-flip-btn').addEventListener('click', () => {
    heroWrap.classList.toggle('flipped');
  });

  const viewDepth = document.getElementById('view-depth');
  viewDepth.addEventListener('wheel', (e) => {
    if (!viewDepth.classList.contains('active')) return;
    if (Math.abs(e.deltaY) > 15) {
      selectProject(activeDepthIdx + (e.deltaY > 0 ? 1 : -1));
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (!viewDepth.classList.contains('active')) return;
    if (e.key === 'ArrowRight') selectProject(activeDepthIdx + 1);
    if (e.key === 'ArrowLeft') selectProject(activeDepthIdx - 1);
  });

  let touchStartX = 0;
  viewDepth.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  viewDepth.addEventListener('touchend', (e) => {
    if (!viewDepth.classList.contains('active')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 36) {
      selectProject(activeDepthIdx + (dx < 0 ? 1 : -1));
    }
  });

  // 9. Copy Contact Toast
  const toastBar = document.getElementById('toast-bar');
  let toastTimer = null;
  function copyTextWithToast(value) {
    toastBar.textContent = `COPIED: ${value}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    toastBar.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBar.classList.remove('show'), 2400);
  }

  document.getElementById('copy-contact-btn').addEventListener('click', () => copyTextWithToast(cfg.contact.email));
  document.getElementById('drawer-copy-email').addEventListener('click', () => copyTextWithToast(cfg.contact.email));
  document.getElementById('drawer-copy-phone').addEventListener('click', () => copyTextWithToast(cfg.contact.phone));

  // Initialize Language & Play Opening Animation
  renderOrbitalAndBackdrop();
  applyLanguage(currentLang);
  introSeq.play();
})();
