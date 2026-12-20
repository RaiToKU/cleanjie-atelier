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
      name: "暖白",
      desc: "暖白底，朱红点缀",
      price: 0,
      paper: "#F1EEE6",
      paper2: "#E4DFD3",
      card: "#FCFAF5",
      ink: "#1C1916",
      muted: "#6E665D",
      faint: "#A0988D",
      line: "rgba(28,25,22,0.17)",
      accent: "#C3412D",
      accent2: "#E07A5F",
      accentSoft: "#F3D8D0",
      olive: "#2F6E63",
      blush: "#D77C75",
      gold: "#B98A2E",
      dark: "#171513",
      onDark: "#F8F4EC",
      fallbackA: "#E8C7B5",
      fallbackB: "#C79A86"
    },
    sage: {
      id: "sage",
      name: "灰绿",
      desc: "灰绿底，深绿点缀",
      price: 140,
      paper: "#ECF0EA",
      paper2: "#D8E1D8",
      card: "#FAFCF8",
      ink: "#18221C",
      muted: "#5B6B60",
      faint: "#91A095",
      line: "rgba(24,34,28,0.17)",
      accent: "#1F6B58",
      accent2: "#5A9C88",
      accentSoft: "#CCE2D9",
      olive: "#2E6A54",
      blush: "#CF8177",
      gold: "#B08932",
      dark: "#15241C",
      onDark: "#F3F8F2",
      fallbackA: "#E5C4B1",
      fallbackB: "#BD9984"
    },
    rose: {
      id: "rose",
      name: "浅粉",
      desc: "浅粉底，暗红点缀",
      price: 200,
      paper: "#F4ECEA",
      paper2: "#E8D8D5",
      card: "#FEFAF8",
      ink: "#241B1C",
      muted: "#746163",
      faint: "#A59294",
      line: "rgba(36,27,28,0.17)",
      accent: "#B73F4C",
      accent2: "#DA7F87",
      accentSoft: "#F0D5D7",
      olive: "#486B60",
      blush: "#CF6D77",
      gold: "#B3893D",
      dark: "#281C1F",
      onDark: "#FBF3EF",
      fallbackA: "#E8C1AE",
      fallbackB: "#C39484"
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
        "pimple",
        "glitter",
        "pimple",
        "whitehead",
        "sebum",
        "sebum"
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
        "pimple",
        "glitter",
        "blackhead",
        "milia",
        "sebum",
        "pimple"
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
        "pimple",
        "blackhead",
        "deep",
        "sebum",
        "hair"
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
        "pimple",
        "milia",
        "deep",
        "blackhead",
        "hair",
        "sebum",
        "pimple"
      ]
    }
  };

  const CASES = [
    {
      id: "nose-dew",
      no: "01",
      group: "入门",
      scene: "nose",
      title: "鼻翼黑头清理",
      patient: "阿柚",
      concern: "鼻翼黑头 · 初次护理",
      desc: "阿柚的鼻翼有点颗粒感。先把毛巾敷热，再一颗颗清干净。",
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
      desc: "晚上要见面，鼻尖的黑头得先处理掉。别硬挤，热敷到位再上手。",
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
      title: "熬夜后的 T 区",
      patient: "Momo",
      concern: "闭口与白头 · 熬夜油光",
      desc: "连续加班三天，额头又油又堵。白头、红痘先开口，油光交给湿巾。",
      types: ["whitehead", "blackhead", "pimple", "blackhead", "milia", "sebum", "whitehead", "pimple", "sebum"],
      reward: 150,
      pool: ["milkcaps", "sesame", "pearl", "crescent"],
      tip: "白头和红肿痘都要先用微针开口；油光用湿巾擦掉。"
    },
    {
      id: "cheek-garden",
      no: "04",
      group: "进阶",
      scene: "cheek",
      title: "脸颊闭口清理",
      patient: "小满",
      concern: "脸颊闭口 · 埋得有点深",
      desc: "脸颊摸上去一片小疙瘩，闭口埋得有点深。米粒粒用镊子往上提。",
      types: ["milia", "milia", "blackhead", "whitehead", "deep", "hair", "whitehead", "blackhead", "sebum", "deep"],
      reward: 180,
      pool: ["pearl", "spiral", "golden", "twin", "amber"],
      tip: "米粒粒和小杂毛用镊子向上轻提；油脂粒交给湿巾。"
    },
    {
      id: "nose-classic",
      no: "05",
      group: "进阶",
      scene: "nose",
      title: "顽固角栓专场",
      patient: "南栀",
      concern: "深层角栓 · 双生与螺旋",
      desc: "鼻翼全是硬货，深层角栓要按两轮。先蒸透，再慢慢来。",
      types: ["deep", "deep", "blackhead", "pimple", "deep", "whitehead", "blackhead", "glitter", "whitehead", "sebum", "blackhead", "pimple"],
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
      desc: "明天要穿露背装，肩背上的白头和深层角栓今天必须清完。",
      types: ["whitehead", "deep", "pimple", "milia", "blackhead", "deep", "whitehead", "glitter", "milia", "hair", "sebum", "hair"],
      reward: 220,
      pool: ["milkcaps", "pearl", "amber", "spiral", "meteor"],
      tip: "导出膜适合成片的黑头，记得在膜上来回揉开。"
    },
    {
      id: "cheek-sensitive",
      no: "07",
      group: "进阶",
      scene: "cheek",
      title: "泛红脸颊轻护理",
      patient: "白露",
      concern: "浅层白头 · 泛红肌",
      desc: "脸最近有点敏感，别追求一次清空。白头用镊子轻提，热敷别太久。",
      types: ["whitehead", "whitehead", "blackhead", "milia", "pimple", "whitehead", "deep", "blackhead", "glitter", "sebum", "hair"],
      reward: 230,
      pool: ["milkcaps", "pearl", "sakura", "crescent", "moon"],
      tip: "用镊子可以少给皮肤一点压力。"
    },
    {
      id: "forehead-macro",
      no: "08",
      group: "大师",
      scene: "forehead",
      title: "高密度大扫除",
      patient: "Kiko",
      concern: "混合角栓 · 高密度",
      desc: "Kiko 的额头从没清得这么细过。八倍微距，一颗都别漏。",
      types: ["blackhead", "blackhead", "whitehead", "deep", "milia", "pimple", "whitehead", "deep", "glitter", "milia", "blackhead", "sebum", "hair", "pimple"],
      reward: 260,
      pool: ["sesame", "milkcaps", "spiral", "stardust", "meteor", "amber"],
      tip: "先清白头和黑头，把深处的留给导出膜。"
    },
    {
      id: "nose-finale",
      no: "09",
      group: "大师",
      scene: "nose",
      title: "鼻尖压轴清理",
      patient: "澄澄",
      concern: "深层角栓 · 星屑限定",
      desc: "鼻尖的深层角栓和星屑都藏得很深。热敷够久，评分才稳。",
      types: ["deep", "deep", "blackhead", "deep", "whitehead", "glitter", "blackhead", "deep", "pimple", "glitter", "blackhead", "sebum", "deep", "whitehead"],
      reward: 300,
      pool: ["amber", "spiral", "stardust", "meteor", "moon"],
      tip: "星级取决于连击、软化与修护，不必只追求速度。"
    },
    {
      id: "cheek-final",
      no: "10",
      group: "大师",
      scene: "cheek",
      title: "全类型大师局",
      patient: "Yuki",
      concern: "全类型 · 大师级",
      desc: "最后一单，什么类型都有。工具会轮着用，按自己的节奏清完。",
      types: ["deep", "whitehead", "milia", "glitter", "blackhead", "deep", "pimple", "blackhead", "milia", "glitter", "deep", "sebum", "hair", "pimple", "blackhead", "whitehead"],
      reward: 360,
      pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon"],
      tip: "让每一次取出都干净利落，连击会记住你的节奏。"
    },
    {
      id: "forehead-oil",
      no: "11",
      group: "进阶",
      scene: "forehead",
      title: "安全帽闷出的油光",
      patient: "周野",
      concern: "油脂粒 · 毛孔堵塞",
      desc: "戴了一整天安全帽，额头油得反光。湿巾擦表层，吸管吸油脂粒。",
      types: ["sebum", "sebum", "blackhead", "sebum", "pimple", "blackhead", "sebum", "whitehead", "blackhead", "hair"],
      reward: 240,
      pool: ["golden", "amber", "milkcaps", "stardust", "sesame"],
      tip: "吸管适合慢慢吸出松动的油脂粒，湿巾能把表面油光一次带走。"
    },
    {
      id: "nose-twins",
      no: "12",
      group: "进阶",
      scene: "nose",
      title: "双生角栓专场",
      patient: "阿七",
      concern: "深层角栓 · 成片黑头",
      desc: "鼻翼两侧都是住得很深的角栓。先热敷，再贴膜或按两轮。",
      types: ["deep", "deep", "blackhead", "deep", "blackhead", "deep", "glitter", "blackhead", "whitehead", "sebum"],
      reward: 250,
      pool: ["twin", "spiral", "amber", "crescent", "meteor"],
      tip: "深层角栓按两次；成片黑头可以先贴膜再收尾。"
    },
    {
      id: "back-gym",
      no: "13",
      group: "进阶",
      scene: "back",
      title: "练完没洗澡的背",
      patient: "阿拓",
      concern: "红肿痘 · 汗后油光",
      desc: "练完背还没来得及冲，肩胛骨上冒了红痘和油光。红痘先开口，别硬挤。",
      types: ["pimple", "pimple", "sebum", "hair", "whitehead", "pimple", "blackhead", "sebum", "deep", "hair"],
      reward: 260,
      pool: ["ruby", "bubble", "honey", "milkcaps", "pearl", "sesame"],
      tip: "红肿痘先用微针开口再按压；提前用力只会更红。"
    },
    {
      id: "cheek-exam",
      no: "14",
      group: "进阶",
      scene: "cheek",
      title: "连熬三晚的脸",
      patient: "小葵",
      concern: "闭口 · 熬夜痘",
      desc: "熬夜赶作业，脸颊冒出闭口和红痘。先冷敷，再一个个收拾。",
      types: ["milia", "milia", "pimple", "blackhead", "sebum", "milia", "whitehead", "pimple", "hair", "deep"],
      reward: 270,
      pool: ["pearl", "sakura", "ruby", "golden", "spiral", "crescent"],
      tip: "米粒粒用镊子，红肿痘用微针+挤压器，各用各的工具。"
    },
    {
      id: "forehead-stars",
      no: "15",
      group: "大师",
      scene: "forehead",
      title: "星屑角栓收集",
      patient: "栗子",
      concern: "星屑角栓 · 高密度",
      desc: "额头上全是会反光的星屑角栓。充分热敷后，它们更好吸也更好按。",
      types: ["glitter", "blackhead", "glitter", "deep", "glitter", "whitehead", "glitter", "sebum", "pimple", "glitter", "blackhead", "hair"],
      reward: 320,
      pool: ["stardust", "golden", "meteor", "moon", "amber"],
      tip: "星屑角栓藏在黑头之间，充分热敷后会更闪。"
    },
    {
      id: "nose-midnight",
      no: "16",
      group: "大师",
      scene: "nose",
      title: "睡前最后一单",
      patient: "店长",
      concern: "全类型 · 压轴预约",
      desc: "关灯前的最后一单，所有角栓类型都到齐了。慢慢清，别留尾巴。",
      types: ["deep", "blackhead", "pimple", "glitter", "whitehead", "milia", "sebum", "deep", "hair", "pimple", "blackhead", "glitter", "sebum", "whitehead", "deep", "pimple"],
      reward: 420,
      pool: ["sesame", "golden", "crescent", "twin", "milkcaps", "pearl", "spiral", "amber", "sakura", "stardust", "meteor", "moon", "ruby", "honey", "bubble"],
      tip: "所有工具都会在这一局派上用场，按自己的节奏来。"
    }
  ];

  const SPOT_INFO = {
    blackhead: { name: "黑头", base: 100, radius: 13, hit: 34, color: "#8A5A36" },
    whitehead: { name: "白头", base: 130, radius: 15, hit: 36, color: "#F1DDC4" },
    milia: { name: "米粒粒", base: 140, radius: 11, hit: 33, color: "#F7E8D7" },
    deep: { name: "深层角栓", base: 180, radius: 18, hit: 38, color: "#A8703E" },
    glitter: { name: "星屑角栓", base: 220, radius: 15, hit: 36, color: "#E8B85C" },
    pimple: { name: "红肿痘", base: 200, radius: 19, hit: 40, color: "#C74B3E" },
    sebum: { name: "油脂粒", base: 90, radius: 11, hit: 32, color: "#D9B45A" },
    hair: { name: "杂毛", base: 120, radius: 13, hit: 33, color: "#3E322A" }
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
      desc: "最常见的黑头角栓。深棕色外壳下，藏着一点奶金色的芯。",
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
      desc: "圆润，带一点奶油光泽，是最容易挤出的白头角栓。",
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
      desc: "带着淡淡玫瑰色的稀有角栓，在敏感肌轻护理里偶尔会遇到。",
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
    },
    {
      id: "ruby",
      name: "红宝石芯",
      rarity: "uncommon",
      shape: "ruby",
      color: "#B8392F",
      accent: "#FFD3C7",
      desc: "从红肿痘里取出的硬芯。虽然过程有点凶，洗干净后像一颗切过面的红宝石。",
      hint: "先用微针开口，再用挤压器取出红肿痘"
    },
    {
      id: "bubble",
      name: "奶油爆珠",
      rarity: "rare",
      shape: "bubble",
      color: "#F2D48F",
      accent: "#FFFDF4",
      desc: "圆滚滚的乳黄色软珠，按下去的瞬间会“啵”地弹开。",
      hint: "用挤压器完整取出红肿痘"
    },
    {
      id: "honey",
      name: "蜜蜡丝",
      rarity: "common",
      shape: "thread",
      color: "#D6A34A",
      accent: "#FFE7A8",
      desc: "被体温焐软的油脂粒，拉出来像一小截透明的蜂蜜糖丝。",
      hint: "用吸管吸出油脂粒"
    },
    {
      id: "nectar",
      name: "一滴蜜",
      rarity: "uncommon",
      shape: "drop",
      color: "#E0A63B",
      accent: "#FFF1C8",
      desc: "湿巾擦过油光时留下来的金色油脂滴，在灯下有一点玻璃感。",
      hint: "用湿巾擦掉油脂粒"
    },
    {
      id: "curl",
      name: "小弯毛",
      rarity: "common",
      shape: "curl",
      color: "#3B2E26",
      accent: "#8A6A4D",
      desc: "一根走错方向的小杂毛，根部带着一点白色的小鞘。",
      hint: "用镊子顺着毛尖方向拔出"
    },
    {
      id: "moss",
      name: "青苔籽",
      rarity: "epic",
      shape: "moss",
      color: "#4D7A5D",
      accent: "#D9E9C8",
      desc: "很罕见的墨绿色小角栓，只有毛孔彻底蒸开时才会出现。",
      hint: "充分热敷后清理深层角栓"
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
      desc: "冷却更短，揉膜更容易带走顽固黑头。",
      effects: ["基础导出膜", "冷却 -2.5 秒 · 揉膜 +12%", "冷却 -5 秒 · 揉膜 +24%", "冷却 -7.5 秒 · 揉膜 +38%"],
      costs: [100, 190, 320]
    },
    calm: {
      id: "calm",
      name: "舒缓修护组",
      icon: "toner",
      nameAlt: "冷敷修护组",
      desc: "冷敷棉、爽肤棉与修护乳吸收更快，减少需要反复涂抹的面积。",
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
      name: "充分热敷",
      desc: "软化度达到 85%",
      icon: "leaf"
    },
    {
      id: "daily_3",
      name: "每日打卡",
      desc: "连续 3 天做每日微距",
      icon: "sun"
    },
    {
      id: "zen_3",
      name: "自由护理",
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
      desc: "完成全部 16 份预约",
      icon: "star"
    }
  ];

  const TOOL_INFO = {
    towel: { name: "热毛巾", short: "热敷", icon: "towel" },
    extractor: { name: "挤压器", short: "挤压", icon: "extractor" },
    needle: { name: "微针", short: "开口", icon: "needle" },
    tweezers: { name: "镊子", short: "轻提", icon: "tweezers" },
    mask: { name: "导出膜", short: "导出", icon: "mask" },
    suction: { name: "吸管", short: "慢吸", icon: "suction" },
    wipe: { name: "湿巾", short: "擦净", icon: "wipe" },
    cold: { name: "冷敷棉", short: "镇静", icon: "cold" },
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
