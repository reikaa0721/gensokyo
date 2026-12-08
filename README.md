# 幻想乡 · 山谷异闻录

一座可自由探索的日式幻想山谷。旅人可以在舆图上移动，切换季节和昼夜，循着线索找到四处秘境。

线上体验 · [gensokyo-two.vercel.app](https://gensokyo-two.vercel.app/)

## 本地运行

需要 Node.js 20.19+ 或 22.12+。

```bash
npm ci
npm run dev
```

`npm run build` 生成静态站点到 `dist/`，`npm run preview` 可预览生产构建。项目内的 Vercel 配置使用 Vite，不需要环境变量或服务端。

## 探索方式

- 用鼠标拖动或手势平移舆图，用滚轮、双指或地图按钮缩放。地图获得焦点时，方向键也能平移已放大的地图。
- 在时历切换四季，在舆图顶栏切换昼夜。正确的时节里，放大舆图或徒步接近相应区域，就能调查发光的异常标记。
- 选择「徒步漫游」后，可点击地面、按住地图方向按钮，或使用方向键和 WASD 移动。已经拜访的地点可作为漫游起点。
- 旅人手记保存拜访记录及已发现的秘境，并列出待调查线索。进度存于当前浏览器的本地存储。
- 环境音默认关闭，可在页首打开。声音由 Web Audio 合成，并随时节变化。

## 实现与素材

- Vite、原生 JavaScript、CSS 和 Canvas 2D。程序运行时无需外部接口。
- 地图独立处理指针捕获、双指缩放、视口边界和山谷步行边界。Canvas 按季节生成樱瓣、萤火、落叶和雪花，并遵循系统的减少动态效果设置。
- 山谷舆图、封面和风物插画为本项目使用图像生成工具创作。文字、地名和秘境内容为原创。
- 界面图标使用 [Lucide](https://lucide.dev/)（[许可](licenses/lucide.txt)）。标题字体使用 [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) 本地字符子集（[SIL OFL 1.1](licenses/noto-serif-sc.txt)）。
