(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CleaningContent = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const THEME_ORDER = ["ivory", "sage", "rose"];

  const THEMES = {
    ivory: {
      id: "ivory",
      name: "晨光米白",
      desc: "像刚晒过的棉麻诊室",
      price: 0,
      paper: "#F4F0EA",
      paper2: "#E9E0D5",
      card: "#FBF8F2",
      ink: "#29241F",
      muted: "#766C64",
      faint: "#A49A90",
      line: "rgba(41,36,31,0.14)",
      accent: "#9B6042",
      accent2: "#C88D73",
      accentSoft: "#EAD8CC",
      olive: "#7B8A73",
      blush: "#CB8D87",
      gold: "#B68B4C",
      dark: "#2E2823",
      onDark: "#F7F2EA",
      fallbackA: "#E7BBA4",
      fallbackB: "#C38A70"
    },
    sage: {
      id: "sage",
      name: "鼠尾草疗愈",
      desc: "雨后植物温室的安静绿",
      price: 140,
      paper: "#F0F2EB",
      paper2: "#DDE4D7",
      card: "#FAFAF5",
      ink: "#273029",
      muted: "#667166",
      faint: "#96A094",
      line: "rgba(39,48,42,0.14)",
      accent: "#5F745F",
      accent2: "#94A78F",
      accentSoft: "#DCE5D8",
      olive: "#6F8667",
      blush: "#C49A90",
      gold: "#AD8D52",
      dark: "#263029",
      onDark: "#F5F5EE",
      fallbackA: "#E4BDA7",
      fallbackB: "#B98E7A"
    },
    rose: {
      id: "rose",
      name: "暮色玫瑰",
      desc: "傍晚六点的玫瑰色浴室",
      price: 200,
      paper: "#F6EFED",
      paper2: "#EADBD6",
      card: "#FDF9F6",
      ink: "#302527",
      muted: "#79686A",
      faint: "#A99597",
      line: "rgba(48,37,39,0.14)",
      accent: "#965D64",
      accent2: "#CD969A",
      accentSoft: "#EEDADD",
      olive: "#788475",
      blush: "#C98089",
      gold: "#B68D5B",
      dark: "#34262A",
      onDark: "#FBF4F0",
      fallbackA: "#E8BDA9",
      fallbackB: "#C18F80"
    }
  };

  const SCENES = {
    nose: {
      name: "鼻翼微距",
      short: "鼻翼",
      file: "skin-nose.jpg",
      box: { x0: 0.19, x1: 0.81, y0: 0.03, y1: 0.61 },
      focus: [0.5, 0.46],
      zenTypes: [
        "blackhead",
        "blackhead",
        "whitehead",
        "blackhead",
        "deep",
        "whitehead",
        "glitter",
        "blackhead",
        "whitehead"
      ]
    },
    cheek: {
      name: "脸颊微距",
      short: "脸颊",
      file: "skin-cheek.jpg",
      box: { x0: 0.1, x1: 0.88, y0: 0.1, y1: 0.8 },
      focus: [0.5, 0.5],
      zenTypes: [
        "milia",
        "blackhead",
        "whitehead",
        "deep",
        "milia",
        "blackhead",
        "whitehead",
        "glitter",
        "blackhead",
        "milia"
      ]
    },
    forehead: {
      name: "额头微距",
      short: "额头",
      file: "skin-forehead.jpg",
      box: { x0: 0.13, x1: 0.87, y0: 0.13, y1: 0.79 },
      focus: [0.5, 0.5],
      zenTypes: [
        "whitehead",
        "blackhead",
        "whitehead",
        "deep",
        "blackhead",
        "milia",
        "glitter",
        "whitehead",
        "blackhead",
        "deep"
      ]
    },
    back: {
      name: "肩背微距",
      short: "肩背",
      file: "skin-back.jpg",
      box: { x0: 0.08, x1: 0.65, y0: 0.16, y1: 0.83 },
      focus: [0.45, 0.48],
      zenTypes: [
        "whitehead",
        "deep",
        "whitehead",
        "milia",
        "blackhead",
        "glitter",
        "whitehead",
        "milia",
        "deep",
        "blackhead"
      ]
    }
  };

  const CASES = [
    {
      id: "nose-dew",
      no: "01",
      group: "入门",
      scene: "nose",
      title: "会呼吸的小鼻翼",
      patient: "阿柚",
      concern: "鼻翼黑头 · 初次护理",
      desc: "先从最轻的一轮开始，把闷在毛孔里的小情绪，一颗一颗请出来。",
      types: ["blackhead", "blackhead", "blackhead", "blackhead", "whitehead", "blackhead"],
      reward: 120,
      pool: ["sesame", "golden", "crescent", "milkcaps"],
      tip: "热毛巾多停一会儿，黑头会更好按。"
    },
    {
      id: "nose-strawberry",
      no: "02",
      group: "入门",
      scene: "nose",
      title: "草莓鼻急救日",
      patient: "林檎",
      concern: "密集黑头 · 偶尔冒白头",
      desc: "今晚有重要约会。菜单已经选好，只差把鼻尖的小芝麻收干净。",
      types: ["blackhead", "blackhead", "whitehead", "blackhead", "blackhead", "blackhead", "glitter", "blackhead"],
      reward: 140,
      pool: ["sesame", "golden", "crescent", "twin", "stardust"],
      tip: "偶尔会有金色的小星屑，别把它揉碎。"
    },
    {
      id: "forehead-overtime",
      no: "03",
      group: "入门",
      scene: "forehead",
      title: "加班后的 T 区",
      patient: "Momo",
      concern: "闭口与白头 · 熬夜油光",
      desc: "连续三天赶方案，额头开始悄悄抗议。慢慢来，今晚只照顾自己。",
      types: ["whitehead", "blackhead", "whitehead", "blackhead", "milia", "blackhead", "whitehead"],
      reward: 150,
      pool: ["milkcaps", "sesame", "pearl", "crescent"],
      tip: "白头先点一下微针开口，再换挤压器。"
    },
    {
      id: "cheek-garden",
      no: "04",
      group: "进阶",
      scene: "cheek",
      title: "闭口小森林",
      patient: "小满",
      concern: "脸颊闭口 · 埋得有点深",
      desc: "不急着用力。换个角度、换把小镊子，顽固的小家伙也会乖乖出来。",
      types: ["milia", "milia", "blackhead", "whitehead", "deep", "blackhead", "whitehead", "blackhead"],
      reward: 180,
      pool: ["pearl", "spiral", "golden", "twin", "amber"],
      tip: "米粒状的小颗粒，用镊子向上轻提更合适。"
    },
    {
      id: "nose-classic",
      no: "05",
      group: "进阶",
      scene: "nose",
      title: "顽固角栓专场",
      patient: "南栀",
      concern: "深层角栓 · 双生与螺旋",
      desc: "它们藏得很认真。蒸汽、耐心和一点点手感，缺一不可。",
      types: ["deep", "deep", "blackhead", "blackhead", "deep", "whitehead", "blackhead", "glitter", "whitehead", "blackhead"],
      reward: 200,
      pool: ["spiral", "twin", "amber", "stardust", "sesame"],
      tip: "深层角栓要按两次，第一层出来后稍等再继续。"
    },
    {
      id: "back-sunset",
      no: "06",
      group: "进阶",
      scene: "back",
      title: "露背日前夜",
      patient: "山茶",
      concern: "肩背白头 · 深层角栓",
      desc: "把夏末的海风留到明天。今晚先让肩背恢复安静、平滑的光。",
      types: ["whitehead", "deep", "whitehead", "milia", "blackhead", "deep", "whitehead", "glitter", "milia"],
      reward: 220,
      pool: ["milkcaps", "pearl", "amber", "spiral", "meteor"],
      tip: "导出膜适合成片的黑头，记得在膜上来回揉开。"
    },
    {
      id: "cheek-sensitive",
      no: "07",
      group: "进阶",
      scene: "cheek",
      title: "敏感期的轻护理",
      patient: "白露",
      concern: "浅层白头 · 泛红肌",
      desc: "今天不追求清空一切。轻一点，再轻一点，让皮肤先感到安全。",
      types: ["whitehead", "whitehead", "blackhead", "milia", "blackhead", "whitehead", "deep", "blackhead", "glitter"],
      reward: 230,
      pool: ["milkcaps", "pearl", "sakura", "crescent", "moon"],
      tip: "用镊子可以少给皮肤一点压力。"
    },
    {
      id: "forehead-macro",
      no: "08",
      group: "大师",
      scene: "forehead",
      title: "微距大扫除",
      patient: "Kiko",
      concern: "混合角栓 · 高密度",
      desc: "八倍微距下，每一颗都有名字。深呼吸，把这一片慢慢整理成干净的月光。",
      types: ["blackhead", "blackhead", "whitehead", "deep", "milia", "blackhead", "whitehead", "deep", "glitter", "milia", "blackhead", "whitehead"],
      reward: 260,
      pool: ["sesame", "milkcaps", "spiral", "stardust", "meteor", "amber"],
      tip: "先清白头和黑头，把深处的留给导出膜。"
    },
    {
      id: "nose-finale",
      no: "09",
      group: "大师",
      scene: "nose",
      title: "鼻尖的终章",
      patient: "澄澄",
      concern: "深层角栓 · 星屑限定",
      desc: "这是预约簿里最挑剔的一位客人。它值得一场安静、完整、郑重的护理。",
      types: ["deep", "deep", "blackhead", "deep", "whitehead", "glitter", "blackhead", "deep", "whitehead", "glitter", "blackhead", "deep"],
      reward: 300,
      pool: ["amber", "spiral", "stardust", "meteor", "moon"],
      tip: "星级取决于连击、软化与修护，不必只追求速度。"
    },
    {
      id: "cheek-final",
      no: "10",
      group: "大师",
      scene: "cheek",
      title: "把光留在脸上",
      patient: "Yuki",
      concern: "全类型 · 大师级",
      desc: "最后一份预约，也是送给自己的小小仪式。做完这一场，预约簿就写满了。",
      types: ["deep", "whitehead", "milia", "glitter", "blackhead", "deep", "whitehead", "blackhead", "milia", "glitter", "deep", "whitehead", "blackhead", "blackhead"],
      reward: 360,
      pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon"],
      tip: "让每一次取出都干净利落，连击会记住你的节奏。"
    }
  ];

  const SPOT_INFO = {
    blackhead: { name: "黑头", base: 100, radius: 12, hit: 32, color: "#8A5A36" },
    whitehead: { name: "白头", base: 130, radius: 14, hit: 34, color: "#F1DDC4" },
    milia: { name: "米粒粒", base: 140, radius: 10, hit: 32, color: "#F7E8D7" },
    deep: { name: "深层角栓", base: 180, radius: 16, hit: 36, color: "#A8703E" },
    glitter: { name: "星屑角栓", base: 220, radius: 14, hit: 35, color: "#E8B85C" }
  };

  const RARITIES = {
    common: { name: "常见", color: "#8C8176" },
    uncommon: { name: "少见", color: "#6F8A72" },
    rare: { name: "稀有", color: "#52739A" },
    epic: { name: "珍稀", color: "#9A5B8D" },
    legend: { name: "传说", color: "#B47A32" }
  };

  const SPECIMENS = [
    {
      id: "sesame",
      name: "小芝麻",
      rarity: "common",
      shape: "sesame",
      color: "#8B5D3B",
      accent: "#D9AE78",
      desc: "最常见的小住客。深棕色外壳下，藏着一点奶金色的芯。",
      hint: "清理鼻翼黑头时遇见"
    },
    {
      id: "golden",
      name: "金砂粒",
      rarity: "common",
      shape: "golden",
      color: "#C28A3F",
      accent: "#F3D28B",
      desc: "被热毛巾蒸得微微发亮，像一粒很小的焦糖砂。",
      hint: "充分软化后取出黑头"
    },
    {
      id: "crescent",
      name: "月牙卷",
      rarity: "uncommon",
      shape: "crescent",
      color: "#B77E4E",
      accent: "#F2D4A2",
      desc: "自然弯成一道小月牙的角栓，尾部总是比想象中更完整。",
      hint: "用导出膜整片揭下"
    },
    {
      id: "milkcaps",
      name: "奶盖珠",
      rarity: "uncommon",
      shape: "milkcaps",
      color: "#F0DDC4",
      accent: "#FFF8EB",
      desc: "圆润、安静、带一点奶油光泽。它是最配合挤压器的住客。",
      hint: "给白头开口后取出"
    },
    {
      id: "twin",
      name: "双生籽",
      rarity: "uncommon",
      shape: "twin",
      color: "#A66D43",
      accent: "#EDC98E",
      desc: "两颗共享同一个小窝。分开它们的时候，手感会格外清晰。",
      hint: "深层角栓分两次取出"
    },
    {
      id: "pearl",
      name: "珍珠米",
      rarity: "rare",
      shape: "pearl",
      color: "#F8ECE0",
      accent: "#FFFFFF",
      desc: "藏在皮肤浅表的小珍珠，表面光滑，几乎挑不出棱角。",
      hint: "用镊子轻提米粒粒"
    },
    {
      id: "spiral",
      name: "螺旋卷",
      rarity: "rare",
      shape: "spiral",
      color: "#9B633C",
      accent: "#E9BE7F",
      desc: "一圈一圈卷得极有耐心。完整取出时，连镊子都会愣一下。",
      hint: "用镊子处理深层角栓"
    },
    {
      id: "amber",
      name: "琥珀芯",
      rarity: "rare",
      shape: "amber",
      color: "#B8782F",
      accent: "#FFE2A0",
      desc: "半透明的蜜金色芯体，在暖光下像一颗刚凝固的琥珀。",
      hint: "在进阶预约中发现"
    },
    {
      id: "sakura",
      name: "樱粉晶",
      rarity: "rare",
      shape: "sakura",
      color: "#D69398",
      accent: "#FFE3E0",
      desc: "带着淡淡玫瑰色的稀有角栓，只在皮肤被温柔对待时悄悄出现。",
      hint: "敏感期轻护理限定"
    },
    {
      id: "stardust",
      name: "星屑",
      rarity: "epic",
      shape: "stardust",
      color: "#D3A756",
      accent: "#FFF0B8",
      desc: "金色角栓里闪着细碎的星点。它像在提醒你：今天也做得很好。",
      hint: "清理星屑角栓时遇见"
    },
    {
      id: "meteor",
      name: "小陨石",
      rarity: "epic",
      shape: "meteor",
      color: "#76513A",
      accent: "#E5B263",
      desc: "深色外壳拖着一条金色尾巴，是导出膜最偏爱的大奖。",
      hint: "成片揭下深层角栓"
    },
    {
      id: "moon",
      name: "奶油月亮",
      rarity: "legend",
      shape: "moon",
      color: "#F4DBA7",
      accent: "#FFF9E9",
      desc: "只在最完整的护理之后出现。奶金色的弧面，像被擦亮的一弯月亮。",
      hint: "在高级护理中偶遇"
    }
  ];

  const UPGRADE_ORDER = ["warmth", "comfort", "membrane", "calm"];

  const UPGRADES = {
    warmth: {
      id: "warmth",
      name: "蒸汽热毛巾",
      icon: "towel",
      desc: "软化更快，热敷范围更宽，让角栓自己松动。",
      effects: ["柔软热敷", "软化效率 +20% · 范围 +12%", "软化效率 +42% · 范围 +26%", "软化效率 +68% · 范围 +42%"],
      costs: [80, 160, 280]
    },
    comfort: {
      id: "comfort",
      name: "圆头挤压器",
      icon: "extractor",
      desc: "更圆润的接触面，按压力度更稳定，取出时间更短。",
      effects: ["温和按压", "挤压时间 -10%", "挤压时间 -20%", "挤压时间 -30%"],
      costs: [90, 170, 300]
    },
    membrane: {
      id: "membrane",
      name: "角栓导出膜",
      icon: "mask",
      desc: "缩短冷却等待，揉膜时更容易带走顽固黑头。",
      effects: ["基础导出膜", "冷却 -2.5 秒 · 揉膜 +12%", "冷却 -5 秒 · 揉膜 +24%", "冷却 -7.5 秒 · 揉膜 +38%"],
      costs: [100, 190, 320]
    },
    calm: {
      id: "calm",
      name: "舒缓修护组",
      icon: "toner",
      desc: "爽肤棉与修护乳吸收更快，减少需要反复涂抹的面积。",
      effects: ["基础修护", "修护目标 -5%", "修护目标 -10%", "修护目标 -16%"],
      costs: [90, 170, 300]
    }
  };

  const ACHIEVEMENTS = [
    {
      id: "first_clean",
      name: "初次净肤",
      desc: "完成第一份预约",
      icon: "sparkle"
    },
    {
      id: "combo_8",
      name: "手感升温",
      desc: "单局达到 8 连击",
      icon: "flame"
    },
    {
      id: "collector_5",
      name: "图鉴新星",
      desc: "收录 5 种角栓图鉴",
      icon: "album"
    },
    {
      id: "slow_hands",
      name: "慢工细活",
      desc: "以 85% 以上软化度完成护理",
      icon: "leaf"
    },
    {
      id: "daily_3",
      name: "日常仪式",
      desc: "连续 3 天完成每日微距",
      icon: "sun"
    },
    {
      id: "zen_3",
      name: "松弛感",
      desc: "完成 3 次自由护理",
      icon: "wave"
    },
    {
      id: "score_3000",
      name: "微距大师",
      desc: "单局评分达到 3000",
      icon: "crown"
    },
    {
      id: "all_clear",
      name: "十全十美",
      desc: "完成全部 10 份预约",
      icon: "star"
    }
  ];

  const TOOL_INFO = {
    towel: { name: "热毛巾", short: "热敷", icon: "towel" },
    extractor: { name: "挤压器", short: "挤压", icon: "extractor" },
    needle: { name: "微针", short: "开口", icon: "needle" },
    tweezers: { name: "镊子", short: "轻提", icon: "tweezers" },
    mask: { name: "导出膜", short: "导出", icon: "mask" },
    toner: { name: "爽肤棉", short: "爽肤", icon: "toner" },
    cream: { name: "修护乳", short: "修护", icon: "cream" }
  };

  const LEVEL_TITLES = ["初见学徒", "鼻翼观察员", "毛孔整理师", "微距护理师", "澄净主理人", "光感收藏家", "清洁达人"];

  function levelInfo(xp) {
    const level = Math.max(1, Math.floor((xp || 0) / 140) + 1);
    const current = (xp || 0) % 140;
    return {
      level,
      current,
      need: 140,
      title: LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)]
    };
  }

  function starThresholds(runCase) {
    const types = runCase && runCase.types ? runCase.types : ["blackhead"];
    const base = types.reduce(function (total, type) {
      return total + ((SPOT_INFO[type] && SPOT_INFO[type].base) || 100);
    }, 0);
    const factor = 1 + Math.min(Math.max(0, types.length - 1), 9) * 0.08;
    const core = base * (1 + (factor - 1) * 0.45);
    return [Math.round(core + 160), Math.round(core + 440), Math.round(core + 650)];
  }

  return {
    THEME_ORDER,
    THEMES,
    SCENES,
    CASES,
    SPOT_INFO,
    RARITIES,
    SPECIMENS,
    UPGRADE_ORDER,
    UPGRADES,
    ACHIEVEMENTS,
    TOOL_INFO,
    LEVEL_TITLES,
    levelInfo,
    starThresholds
  };
});
