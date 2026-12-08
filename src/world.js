export const seasons = {
  spring: {
    name: "春",
    title: "花信",
    icon: "flower-2",
    caption: "花信  ·  樱间薄雾",
    note: "樱瓣顺着石阶飘落。天亮时，花径东侧偶尔会传来铃声。",
    color: "#eaa8aa",
  },
  summer: {
    name: "夏",
    title: "长夏",
    icon: "sun",
    caption: "长夏  ·  山间暮色",
    note: "山风温暖，竹影渐深。入夜后，萤火会照亮南边的旧渡口。",
    color: "#f8da82",
  },
  autumn: {
    name: "秋",
    title: "红叶",
    icon: "leaf",
    caption: "红叶  ·  镜水长天",
    note: "红叶落满西岸。晴日里，沿湖寻找水面倒映的那棵枫树。",
    color: "#c77643",
  },
  winter: {
    name: "冬",
    title: "深雪",
    icon: "snowflake",
    caption: "深雪  ·  静山明月",
    note: "薄雪覆盖北坡。等月亮升起，再去追寻山脊上的灯。",
    color: "#f5f3e8",
  },
};

export const landmarks = [
  {
    id: "shrine",
    name: "雾门神社",
    region: "东境 · 结界入口",
    season: "spring",
    icon: "gate",
    x: 86,
    y: 39,
    blurb: "花影轻拂朱红鸟居",
    story:
      "三道鸟居立在东境山腰。最外一道迎接旅人，最里一道立在白雾里。据说春天走过石阶时，如果风铃响了两次，就会多看见一段山路。",
  },
  {
    id: "bamboo",
    name: "灯竹之径",
    region: "南境 · 竹林",
    season: "summer",
    icon: "trees",
    x: 30,
    y: 76,
    blurb: "萤光漫过幽深竹海",
    story:
      "竹根下面流着一条看不见的溪。夏夜，萤火顺着水声向东飞。早年渡船人用竹枝挑灯，现在渡口沉寂了，竹海里却还有一串光始终不肯熄灭。",
  },
  {
    id: "lake",
    name: "镜水之湖",
    region: "西境 · 湖泽",
    season: "autumn",
    icon: "waves",
    x: 15,
    y: 42,
    blurb: "一叶小舟泊于红枫",
    story:
      "湖水由山腹涌出，水底只有黑色砂砾。秋日正午，岸边最大的枫树会在水面映出第二条枝干，像一只手伸向对岸。老船夫曾在那个方向系过一条空船。",
  },
  {
    id: "ridge",
    name: "白岚山脊",
    region: "北境 · 云上山口",
    season: "winter",
    icon: "mountain",
    x: 48,
    y: 22,
    blurb: "雪地尽头独留一盏灯",
    story:
      "下过第一场雪，岩脊上的脚印便会消失。上山的人需要沿着背风的石壁摸索。月光穿过云层时，许久没有人添油的石灯仍会亮起。",
  },
  {
    id: "village",
    name: "稻见里",
    region: "中境 · 山谷驿村",
    season: "summer",
    icon: "house",
    x: 53,
    y: 48,
    blurb: "沿梯田升起的炊烟",
    story:
      "稻见里有擅长修伞的木匠，也有会记梦的酒馆老板。每次山风转向，她都会换一种纸挂在门前。旅人的路便从那扇门开始。",
  },
];

export const secrets = [
  {
    id: "bells",
    name: "花铃隙庭",
    region: "东境 · 隐藏地点",
    season: "spring",
    time: "day",
    icon: "flower-2",
    x: 73,
    y: 49,
    clue: "春日白昼，从雾门神社沿山路向西南，留意山路边的铃音。",
    story:
      "山壁间藏着一方庭院。系在枝梢的铃铛没有铃舌，轻风穿过花瓣时，它们却依次响起。石桌上放着两盏杯，你面前的那一盏还是温的。",
  },
  {
    id: "ferry",
    name: "萤渡旧津",
    region: "南境 · 隐藏地点",
    season: "summer",
    time: "night",
    icon: "sparkles",
    x: 49,
    y: 72,
    clue: "夏夜从灯竹之径往东，沿着萤光找河流第一次折向南方的弯。",
    story:
      "萤群飞过水面，浮桥的轮廓才一点点从河里显现。斜靠在木桩上的舟桨刻着许多陌生名字。侧耳听，船板还在缓缓摇动。",
  },
  {
    id: "mirror",
    name: "倒枫汀",
    region: "西境 · 隐藏地点",
    season: "autumn",
    time: "day",
    icon: "leaf",
    x: 25,
    y: 47,
    clue: "秋日白昼，从镜水之湖向东南走，去倒影末端的浅滩。",
    story:
      "汀上没有枫树，只有一湖赤红的树影。踩进浅水，倒影便向两侧散开，露出石阶。第三阶压着一封没有字的信，纸上还留有淡淡的墨香。",
  },
  {
    id: "lantern",
    name: "雪灯回廊",
    region: "北境 · 隐藏地点",
    season: "winter",
    time: "night",
    icon: "snowflake",
    x: 59,
    y: 30,
    clue: "冬夜从白岚山脊往东南，背风处有一盏被积雪藏住的灯。",
    story:
      "两列石灯自雪下亮起，照着一条拐向山腹的回廊。最深处的岩壁刻了一轮新月。雪花在那里向上飘，仿佛山谷正梦见很久以前的冬天。",
  },
];

export const places = [...landmarks, ...secrets];
export const seasonCards = landmarks.slice(0, 4);
export const art = (name) => `/art/${name}.webp`;
