/**
 * Bilingual Personal Site Configuration (Default: zh, Switchable: en).
 * Profile: 李昊哲 (LIHAOZHE / 凡羽九 / FANYUJIU)
 */
window.SITE_CONFIG = {
  brand: {
    orbitalRingText: "FANYUJIU · VISUAL ARCHITECTURE · AIGC DIRECTION · INTERACTIVE ARCHIVE · ",
    backdropWords: {
      top: "FORM",
      bottom: "VOID",
      blueTop: "AIGC",
      blueBottom: "LABS"
    }
  },
  mdPlayer: {
    durationSeconds: 225,
    // Optional: set "assets/color-your-night.mp3" if hosted locally, or click MP3 on the player
    audioSrc: ""
  },
  contact: {
    email: "lifanyujiu@gmail.com",
    phone: "+86 15512265970",
    github: "https://github.com/FanYUJ1U",
    xUrl: "https://x.com"
  },
  i18n: {
    zh: {
      pageTitle: "李昊哲 FANYUJIU // FORM IN MOTION — 视觉与 AI 设计档案",
      modePop: "POP // 极简波普",
      modeLune: "NOCTURNE // 深蓝夜曲",
      replayIntro: "↻ 重播",
      skipTip: "点击或按 ESC 跳过",
      introKicker: "FANYUJIU // EDITION 2026",
      introHero: "FORM IN MOTION.",
      heroLines: {
        back: "BEYOND THE GRID",
        mid: "visual systems & aigc",
        front: "FORM IN MOTION."
      },
      mdSubtitle: "Color Your Night (Piano) · Chewie Melodies",
      mdStandby: "待机",
      mdPlaying: "播放中",
      mdLoadLabel: "MP3",
      mdLoadTip: "导入本地 Color Your Night MP3",
      telemetryHint: "点击月轮切换月相 · 轻触水面生涟",
      moonPhases: ["满月 · 100%", "亏凸月 · 78%", "弦月 · 50%", "蛾眉月 · 24%", "月食环 · 08%"],
      nav: {
        worksWord: "WORKS",
        worksSub: "01 / 作品 · 正在搭建中",
        capWord: "SKILLS",
        capSub: "02 / 核心能力矩阵",
        aboutWord: "PROFILE",
        aboutSub: "03 / 个人档案页面",
        contactWord: "CONTACT",
        contactSub: "04 / 复制邮箱联络"
      },
      fortuneEn: "Skill<br />Matrix",
      fortuneZh: "能力矩阵！",
      subpage: {
        back: "← BACK / 返回主界面",
        toWorks: "WORKS (WIP) / 作品展架 →",
        toCap: "SKILLS / 能力矩阵 →",
        toProfile: "PROFILE / 个人档案 →",
        capTitle: "CORE<br />SKILLS",
        capHint: "点击左侧精致塔罗卡牌可 3D 翻面查看能力详情",
        wipBanner: "正在搭建中 // UNDER CONSTRUCTION",
        wipCardBadge: "正在搭建中 · UNDER CONSTRUCTION",
        wipSubNote: "商业项目全链路图文展厅正在搭建中（UNDER CONSTRUCTION），点击翻转可查看过往项目概览。",
        flipBtn: "↻ 3D 翻转查看项目概览",
        flipBackHint: "↻ 再次点击翻回正面",
        specsLabel: "PROJECT ARCHIVE // WIP",
        statusValue: "正在搭建中 / UNDER CONSTRUCTION"
      },
      about: {
        tag: "OPERATOR DOSSIER // FANYUJIU",
        pageSubtitle: "VISUAL DESIGN · AIGC WORKFLOW · CREATIVE ENGINEERING",
        nameZh: "李昊哲",
        nameEn: "LIHAOZHE",
        alias: "凡羽九 / FANYUJIU · 2026届应届生 · 1个月内随时到岗",
        eduLabel: "教育背景",
        eduValue: "保定学院 · 数字媒体艺术专业（2026年9月毕业，应届生窗口期）",
        availLabel: "到岗时间",
        availValue: "1 个月内随时到岗（全职 / 独立项目制 Freelance 均可）",
        capSectionTitle: "四维核心能力矩阵",
        projSectionTitle: "代表性商业项目经历（展厅正在搭建中）",
        intentSectionTitle: "求职意向与合作边界",
        intentRolesLabel: "目标方向",
        intentRoles: "品牌视觉设计、营销视觉设计、平面设计、UI设计、AIGC视觉/产品设计、数据艺术（全职或 Freelance）",
        intentCityLabel: "期望城市",
        intentCity: "北京、天津、雄安，或国内其他城市优质机会；海外及外企岗位优先考虑远程办公（Remote）",
        contactSectionTitle: "直接联络 & 社交渠道",
        copyEmailBtn: "复制邮箱 lifanyujiu@gmail.com",
        copyPhoneBtn: "复制电话 +86 15512265970",
        xNote: "X (Twitter)：追踪海外 AI 视觉前沿 · 直连海外设计团队",
        wipLinkBtn: "查看商业项目展架（正在搭建中）→"
      },
      tarotCards: [
        {
          numeral: "XVII · THE STAR",
          footer: "PHOTOSHOP · FIGMA",
          ribbonZh: "品牌电商",
          ribbonEn: "PS / Figma",
          menuWord: "BRAND",
          img: "assets/tarot-brand.png",
          backCat: "能力维度 01 // 商业基建",
          backTitle: "品牌与电商视觉架构",
          backBody: "擅长从 0 到 1 搭建品牌视觉规范（VI）、高转化电商详情页体系、商业产品精修，以及多比例营销素材的快速迭代。",
          art: "star"
        },
        {
          numeral: "I · THE MAGICIAN",
          footer: "GEMINI · VEO · SEEDANCE",
          ribbonZh: "AIGC 视频",
          ribbonEn: "Veo / Seedance",
          menuWord: "AIGC",
          img: "assets/tarot-aigc.png",
          backCat: "能力维度 02 // 可控工作流",
          backTitle: "AIGC 视觉与视频工作流",
          backBody: "擅长商业产品视频生成与高拟真视觉渲染；掌握严格几何与字体约束的可控性工作流，降低 I2V 形变与文字畸变；具备系统化质控方法论（现象 → 影响 → 修改动作）。",
          art: "magician"
        },
        {
          numeral: "XIV · TEMPERANCE",
          footer: "ANTIGRAVITY · CODEX · MCODE",
          ribbonZh: "AI 工程化",
          ribbonEn: "Vibe Coding",
          menuWord: "AGENT",
          img: "assets/tarot-agent.png",
          backCat: "能力维度 03 // 原型开发",
          backTitle: "AI 工程化与原型开发",
          backBody: "擅长 Vibe Coding 快速原型搭建，能独立编写交互式网页 Demo、个人作品集网站，并构建可复用的 AI Agent 自动化设计工作流。",
          art: "temperance"
        },
        {
          numeral: "VII · THE CHARIOT",
          footer: "TYPOGRAPHY · BRUTALIST UI",
          ribbonZh: "空间与风格",
          ribbonEn: "Spatial / UI",
          menuWord: "SPACE",
          img: "assets/tarot-space.png",
          backCat: "能力维度 04 // 陈列与美学",
          backTitle: "线下陈列与风格化视觉",
          backBody: "具备线下活动与节日 KT 板全流程拆板、白模与落地交付经验；个人创作擅长工业粗野主义界面（Industrial Brutalist UI）与实验性档案编辑风海报设计。",
          art: "chariot"
        }
      ],
      projects: [
        {
          roman: "I",
          zhTitle: "正在搭建中 · 宇阳泽丽",
          title: "UNDER CONSTRUCTION",
          sub: "「宇阳泽丽」电商视觉架构体系 · 正在搭建中",
          cat: "WIP // E-COMMERCE VISUAL",
          stack: "PHOTOSHOP · FIGMA · 信息架构",
          desc: "【正在搭建中 / UNDER CONSTRUCTION】过往商业沉淀：主导完成 50 余张详情页的视觉信息架构设计与全链路商业交付。",
          detail: "项目图文案例页正在搭建中（Under Construction）。该商业项目已完成 50+ 详情页视觉架构与全链路落地交付，完整展板即将上线。"
        },
        {
          roman: "II",
          zhTitle: "正在搭建中 · WESQUER",
          title: "UNDER CONSTRUCTION",
          sub: "「Wesquer」品牌规范与广告体系 · 正在搭建中",
          cat: "WIP // BRAND & ADS SYSTEM",
          stack: "BRAND VI · 竞品对标广告体系",
          desc: "【正在搭建中 / UNDER CONSTRUCTION】过往商业沉淀：完成 18 件工具类产品的品牌视觉规范搭建及竞品对标广告视觉体系设计。",
          detail: "项目图文案例页正在搭建中（Under Construction）。涵盖 18 款工具产品 VI 规范与竞品对标广告物料体系，完整案例整理中。"
        },
        {
          roman: "III",
          zhTitle: "正在搭建中 · 喜来财 IP",
          title: "UNDER CONSTRUCTION",
          sub: "「喜来财」原创 IP 互动设计 · 正在搭建中",
          cat: "WIP // ORIGINAL IP & INTERACTION",
          stack: "IP CHARACTER · 互动视觉延展",
          desc: "【正在搭建中 / UNDER CONSTRUCTION】过往商业沉淀：负责原创 IP 形象探索及互动视觉延伸设计。",
          detail: "项目图文案例页正在搭建中（Under Construction）。包含原创 IP 角色设定、延展图形规范与互动场景应用展示。"
        },
        {
          roman: "IV",
          zhTitle: "正在搭建中 · 2027 羊年",
          title: "UNDER CONSTRUCTION",
          sub: "「2027 羊年」互动陈列与节日 KT 板 · 正在搭建中",
          cat: "WIP // SPATIAL & KT BOARD",
          stack: "空间拆板 · 白模 · 多媒介物料",
          desc: "【正在搭建中 / UNDER CONSTRUCTION】过往商业沉淀：负责线下空间陈列、节日主题 KT 板产品视觉及多媒介物料落地。",
          detail: "项目图文案例页正在搭建中（Under Construction）。涵盖线下空间白模规划、节日 KT 板全流程拆板与多媒介落地实拍。"
        }
      ]
    },
    en: {
      pageTitle: "LI HAOZHE (FANYUJIU) // FORM IN MOTION — Visual & AI Design Archive",
      modePop: "POP // MINIMAL",
      modeLune: "NOCTURNE // DEEP BLUE",
      replayIntro: "↻ INTRO",
      skipTip: "CLICK OR ESC TO SKIP",
      introKicker: "FANYUJIU // EDITION 2026",
      introHero: "FORM IN MOTION.",
      heroLines: {
        back: "BEYOND THE GRID",
        mid: "visual systems & aigc",
        front: "FORM IN MOTION."
      },
      mdSubtitle: "Color Your Night (Piano) · Chewie Melodies",
      mdStandby: "STANDBY",
      mdPlaying: "PLAYING",
      mdLoadLabel: "MP3",
      mdLoadTip: "Load local MP3 track",
      telemetryHint: "CLICK MOON FOR PHASE · GLIDE WATER TO RIPPLE",
      moonPhases: ["FULL MOON · 100%", "GIBBOUS · 78%", "HALF MOON · 50%", "CRESCENT · 24%", "ECLIPSE · 08%"],
      nav: {
        worksWord: "WORKS",
        worksSub: "01 / UNDER CONSTRUCTION",
        capWord: "SKILLS",
        capSub: "02 / CAPABILITY MATRIX",
        aboutWord: "PROFILE",
        aboutSub: "03 / OPERATOR DOSSIER",
        contactWord: "CONTACT",
        contactSub: "04 / COPY DIRECT EMAIL"
      },
      fortuneEn: "Skill<br />Matrix",
      fortuneZh: "CAPABILITIES!",
      subpage: {
        back: "← BACK / HOME",
        toWorks: "WORKS (WIP) / UNDER CONSTRUCTION →",
        toCap: "SKILLS / CAPABILITIES →",
        toProfile: "PROFILE / DOSSIER →",
        capTitle: "CORE<br />SKILLS",
        capHint: "CLICK ANY TAROT CARD ON THE LEFT TO 3D FLIP",
        wipBanner: "UNDER CONSTRUCTION // 正在搭建中",
        wipCardBadge: "UNDER CONSTRUCTION · 正在搭建中",
        wipSubNote: "Visual case study gallery is currently UNDER CONSTRUCTION (正在搭建中). Flip or browse cards for commercial archive summaries.",
        flipBtn: "↻ 3D FLIP PROJECT SUMMARY",
        flipBackHint: "↻ CLICK AGAIN TO FLIP BACK",
        specsLabel: "PROJECT ARCHIVE // WIP",
        statusValue: "UNDER CONSTRUCTION / 正在搭建中"
      },
      about: {
        tag: "OPERATOR DOSSIER // FANYUJIU",
        pageSubtitle: "VISUAL DESIGN · AIGC WORKFLOW · CREATIVE ENGINEERING",
        nameZh: "LI HAOZHE",
        nameEn: "FANYUJIU",
        alias: "凡羽九 (FANYUJIU) · Class of 2026 · Available within 1 Month",
        eduLabel: "EDUCATION",
        eduValue: "Baoding University · B.A. in Digital Media Art (Graduating Sep 2026)",
        availLabel: "AVAILABILITY",
        availValue: "Within 1 Month (Full-time or Freelance / Project-based)",
        capSectionTitle: "FOUR-DIMENSIONAL CAPABILITY MATRIX",
        projSectionTitle: "COMMERCIAL EXPERIENCE (GALLERY UNDER CONSTRUCTION)",
        intentSectionTitle: "JOB PREFERENCES & BOUNDARIES",
        intentRolesLabel: "TARGET ROLES",
        intentRoles: "Brand Visual, Marketing Visual, Graphic Design, UI Design, AIGC Visual / Product Design, Data Art (Full-time or Freelance)",
        intentCityLabel: "LOCATIONS",
        intentCity: "Beijing, Tianjin, Xiong'an, or top roles across China; Remote-first for Overseas & Global Teams",
        contactSectionTitle: "DIRECT CONTACT & SOCIAL",
        copyEmailBtn: "Copy Email: lifanyujiu@gmail.com",
        copyPhoneBtn: "Copy Phone: +86 15512265970",
        xNote: "X (Twitter): Tracking global AI visual frontiers & connecting with overseas design teams",
        wipLinkBtn: "Open Commercial Works (Under Construction) →"
      },
      tarotCards: [
        {
          numeral: "XVII · THE STAR",
          footer: "PHOTOSHOP · FIGMA",
          ribbonZh: "BRAND",
          ribbonEn: "PS / Figma",
          menuWord: "BRAND",
          img: "assets/tarot-brand.png",
          backCat: "CAPABILITY 01 // COMMERCE",
          backTitle: "Brand & E-Commerce Visuals",
          backBody: "0-to-1 Brand VI systems, high-conversion e-commerce detail page architecture, commercial product retouching, and rapid multi-ratio campaign iteration.",
          art: "star"
        },
        {
          numeral: "I · THE MAGICIAN",
          footer: "GEMINI · VEO · SEEDANCE",
          ribbonZh: "AIGC",
          ribbonEn: "Veo / Seedance",
          menuWord: "AIGC",
          img: "assets/tarot-aigc.png",
          backCat: "CAPABILITY 02 // CONTROLLABILITY",
          backTitle: "AIGC Visual & Video Pipeline",
          backBody: "Commercial product video & photorealistic rendering; strict geometry & typography constraints reducing I2V distortion; systematic QA framework (Symptom → Impact → Action).",
          art: "magician"
        },
        {
          numeral: "XIV · TEMPERANCE",
          footer: "ANTIGRAVITY · CODEX · MCODE",
          ribbonZh: "AGENT",
          ribbonEn: "Vibe Coding",
          menuWord: "AGENT",
          img: "assets/tarot-agent.png",
          backCat: "CAPABILITY 03 // PROTOTYPING",
          backTitle: "AI Engineering & Prototyping",
          backBody: "Rapid Vibe Coding prototyping, standalone interactive web demos & portfolio sites, and reusable automated AI Agent design workflows.",
          art: "temperance"
        },
        {
          numeral: "VII · THE CHARIOT",
          footer: "TYPOGRAPHY · BRUTALIST UI",
          ribbonZh: "SPACE",
          ribbonEn: "Spatial / UI",
          menuWord: "SPACE",
          img: "assets/tarot-space.png",
          backCat: "CAPABILITY 04 // DISPLAY & STYLE",
          backTitle: "Offline Display & Stylized UI",
          backBody: "Full-pipeline festival KT board layout, white-box mockups, and offline production delivery; Industrial Brutalist UI & experimental archival editorial posters.",
          art: "chariot"
        }
      ],
      projects: [
        {
          roman: "I",
          zhTitle: "UNDER CONSTRUCTION · YUYANGZELI",
          title: "UNDER CONSTRUCTION",
          sub: "Yuyangzeli E-Commerce Visual System · 正在搭建中",
          cat: "WIP // E-COMMERCE VISUAL",
          stack: "PHOTOSHOP · FIGMA · ARCHITECTURE",
          desc: "[UNDER CONSTRUCTION / 正在搭建中] Led visual information architecture and end-to-end commercial delivery for 50+ detail pages.",
          detail: "Full visual case study is currently under construction (正在搭建中). Completed 50+ high-conversion detail pages with end-to-end delivery."
        },
        {
          roman: "II",
          zhTitle: "UNDER CONSTRUCTION · WESQUER",
          title: "UNDER CONSTRUCTION",
          sub: "Wesquer Brand VI & Ad System · 正在搭建中",
          cat: "WIP // BRAND & ADS SYSTEM",
          stack: "BRAND VI · COMPETITOR AD SYSTEM",
          desc: "[UNDER CONSTRUCTION / 正在搭建中] Built brand visual guidelines for 18 tool products and benchmarked competitor ad visual systems.",
          detail: "Full visual case study is currently under construction (正在搭建中). Covered 18 utility products and comparative ad campaign systems."
        },
        {
          roman: "III",
          zhTitle: "UNDER CONSTRUCTION · XILAICAI IP",
          title: "UNDER CONSTRUCTION",
          sub: "Xilaicai Original IP Interaction · 正在搭建中",
          cat: "WIP // ORIGINAL IP & INTERACTION",
          stack: "IP CHARACTER · INTERACTIVE VISUALS",
          desc: "[UNDER CONSTRUCTION / 正在搭建中] Spearheaded original IP character exploration and interactive visual extension design.",
          detail: "Full visual case study is currently under construction (正在搭建中). Included original IP exploration and interactive extension touchpoints."
        },
        {
          roman: "IV",
          zhTitle: "UNDER CONSTRUCTION · 2027",
          title: "UNDER CONSTRUCTION",
          sub: "2027 Year of the Goat Spatial & KT · 正在搭建中",
          cat: "WIP // SPATIAL & KT BOARD",
          stack: "SPATIAL LAYOUT · MOCKUPS · PRINT",
          desc: "[UNDER CONSTRUCTION / 正在搭建中] Directed offline spatial display, festive KT board product visuals, and multi-media material delivery.",
          detail: "Full visual case study is currently under construction (正在搭建中). Full-pipeline offline spatial mockups, die-cut KT boards, and print delivery."
        }
      ]
    }
  }
};
