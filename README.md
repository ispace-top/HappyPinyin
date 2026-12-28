<!--
  🐼 快乐拼音 HappyPinyin
  作者送给女儿的六一儿童节礼物
-->

<div align="center">

# 🐼 快乐拼音 HappyPinyin

**把拼音学习变成一场小游戏。**

[在线体验](https://hpinyin.vercel.app) · [新玩法预览](https://hpinyin.vercel.app/#/preview) · [📱 手机/平板 App](docs/mobile-app.md) · [Docker Hub 镜像](https://hub.docker.com/r/wapedkj/happy-pinyin) · [问题反馈](https://github.com/ispace-top/HappyPinyin/issues) · [版本发布](https://github.com/ispace-top/HappyPinyin/releases)

[![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Docker Hub](https://img.shields.io/badge/Docker%20Hub-wapedkj%2Fhappy--pinyin-2496ED?logo=docker&logoColor=white)](https://hub.docker.com/r/wapedkj/happy-pinyin)
[![Docker Pulls](https://img.shields.io/docker/pulls/wapedkj/happy-pinyin)](https://hub.docker.com/r/wapedkj/happy-pinyin)

<a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fispace-top%2FHappyPinyin"><img src="https://vercel.com/button" alt="Deploy with Vercel" height="32" /></a>

</div>

> 最初，这是作者送给女儿的六一儿童节礼物。希望它也能陪更多小朋友，在游戏里轻松认识拼音、练习拼读。

## ✨ 这是什么

**快乐拼音**是一个面向 5–8 岁儿童的汉语拼音学习 Web 应用。无需注册，打开浏览器就可以：

- 认读 **63 个拼音元素**：23 个声母、24 个韵母、16 个整体认读音节
- 用**拼读构建器**一步步选择声母、介母、韵母和声调，查看拼出的带调音节和例字
- 在**拼音王国**的 4 个主题区域、25 个小关卡里练习听辨、拼读和拼音输入

许多音节配有例字、词语和发音，帮助孩子在学拼音时顺带认读常见汉字。它**不是汉字书写或识字课程**。

## 📸 界面预览

### 桌面端

<table>
  <tr>
    <td align="center"><img src="screenshots/desktop-home.png" width="300" alt="桌面端首页" /><br /><sub>首页</sub></td>
    <td align="center"><img src="screenshots/desktop-builder.png" width="300" alt="桌面端拼读构建器的结果页" /><br /><sub>拼一拼 · 拼读结果</sub></td>
    <td align="center"><img src="screenshots/desktop-games.png" width="300" alt="桌面端拼音王国" /><br /><sub>拼音王国 · 选择区域</sub></td>
  </tr>
</table>

### 移动端

<table>
  <tr>
    <td align="center"><img src="screenshots/mobile-home.png" width="240" alt="移动端首页" /><br /><sub>首页</sub></td>
    <td align="center"><img src="screenshots/mobile-browser.png" width="240" alt="移动端拼音浏览" /><br /><sub>读一读</sub></td>
  </tr>
</table>

### 游戏反馈与结算

<table>
  <tr>
    <td align="center"><img src="screenshots/desktop-gameplay.png" width="420" alt="游戏中答对后的分数、连击和升星提示" /><br /><sub>答对反馈 · 实时分数 / 连击 / 下一颗星</sub></td>
    <td align="center"><img src="screenshots/desktop-result.png" width="420" alt="游戏结算页的星级、积分明细和新纪录" /><br /><sub>结算 · 星级 / 积分明细 / 新纪录</sub></td>
  </tr>
</table>

### 打字街机

<table>
  <tr>
    <td align="center"><img src="screenshots/desktop-apple-blast.png" width="420" alt="消灭苹果街机：输入拼音击中苹果后碎片与火花四散" /><br /><sub>消灭苹果 · 冲击波、碎片与飘分</sub></td>
    <td align="center"><img src="screenshots/desktop-frog-river.png" width="420" alt="青蛙过河街机：答对后青蛙跳向下一片荷叶并溅起水花" /><br /><sub>青蛙过河 · 水花与荷叶进度</sub></td>
  </tr>
</table>

## 🎮 功能与玩法

### 📖 读一读

入口：`/#/browser`

按 **声母、单韵母、复韵母、整体认读音节** 四个标签浏览全部 63 个拼音元素。点卡片可以听到示范发音和助记口诀；也可以单独点卡片上的喇叭按钮反复听。

### 🧩 拼一拼

入口：`/#/builder`

按「声母 → 介母（可选）→ 韵母 → 声调」的顺序拼出一个音节。系统会按拼音规则筛选可用的介母、韵母和声调，选完后会显示带声调的拼音、例字、组词，并提供朗读。右上角可以在自动朗读和手动朗读之间切换。

### 🏰 拼音王国

入口：`/#/game`

| 区域 | 解锁条件 | 关卡数 | 练习内容 |
| --- | --- | :---: | --- |
| 🌳 字母森林 | 默认开放 | 7 | 听音找声母、韵母和整体认读音节 |
| 🏗️ 拼读工坊 | 累计 3 颗星 | 5 | 看例字、听读音，选择声母、介母和韵母 |
| ⌨️ 打字广场 | 累计 8 颗星 | 9 | 看例字，用屏幕拼音键盘或电脑键盘输入音节；其中 2 关需要选择声调，另有 2 个打字街机关卡 |
| 🫧 泡泡湖 | 累计 5 颗星 | 4 | 在泡泡中找出听到的拼音 |

- 🍎 **消灭苹果**：从 4 个苹果里找出提示字，输入拼音把它打爆。答对时会有冲击波、苹果碎片、星星火花和飘分，错题会晃动并清空连击。
- 🐸 **青蛙过河**：输入提示字的拼音，小青蛙就会跳到下一片荷叶，越过整条河；答对后会溅起水花并亮起前进的道路。
- 🎬 想先看效果？打开 [新玩法预览页](https://hpinyin.vercel.app/#/preview)，一页看完两个打字街机的新玩法。
- 每局 10 题，首次答对得 10 分，第二次答对得 6 分，第三次及以后答对得 3 分。
- 连续答对 3 题起有每题 3 分加成，连续答对 6 题起有每题 5 分加成。
- 单局得分达到 40 / 65 / 100 分，分别获得 1 / 2 / 3 颗星。
- 区域解锁看的是**所有关卡最佳星数之和**。每关的最佳成绩、解锁进度都保存在当前浏览器的 `localStorage` 里。
- 四类玩法共用同一套积分与星级规则。游戏过程中会实时显示当前星数、连击和距离下一颗星的分数；结算页会展开基础分、连击加分、新纪录，以及下一颗星的提示。
- 拼音王国顶部会汇总全部关卡的星星和历史最高分；关卡卡片也会显示该关的历史最高分。

### 🎧 发音说明

- 声母、韵母、整体认读音节的示范音频随项目提供，位于 [`public/audio/`](public/audio/)。
- 拼读、例字和词语朗读使用浏览器内置的 **Web Speech API（SpeechSynthesis）**。这部分的音色和可用性由浏览器及操作系统决定，建议使用较新的 Chrome、Edge 或 Safari，并确认系统已安装中文语音。
- 如果页面需要先把朗读功能“叫醒”，先点击一次页面上的喇叭按钮即可。

## 📱 手机和平板 App

不想配置服务器？直接安装即可使用：

- **Android**：[下载 HappyPinyin-android.apk](https://github.com/ispace-top/HappyPinyin/releases/latest/download/HappyPinyin-android.apk)（Android 6.0+，手机和平板通用）。页面、游戏和本地拼音音频都打包在 App 里，安装后无需再部署；首次打开即可离线使用核心内容。
- **iPhone / iPad**：用 Safari 打开 [hpinyin.vercel.app](https://hpinyin.vercel.app) → 分享 → **添加到主屏幕**。会以全屏 PWA 方式启动，并支持离线缓存。
- **横竖屏**：手机和 iPad 都可以横竖屏切换；横屏时会自动压缩键盘/游戏布局，并在矮屏手机横屏时用紧凑页头导航替代底部标签栏。
- Android 的 `aab`、源码打包、Android 签名密钥、iOS Xcode 工程和 App Store 签名说明，见 [手机 / 平板 App 文档](docs/mobile-app.md)。

> iPhone / iPad 的 App Store / TestFlight 发布需要 Apple Developer Program 签名；仓库提供完整 iOS 工程，但不包含 Apple 私密凭据。Android 目前通过 GitHub Releases 分发，尚未提交 Google Play。

## 🚀 本地运行

环境要求：**Node.js 20 或更高版本**。

```bash
git clone https://github.com/ispace-top/HappyPinyin.git
cd HappyPinyin
npm install
npm run dev       # 开发服务器，默认 http://localhost:5173
```

常用命令：

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 运行 `vue-tsc` 类型检查并生成 `dist/` |
| `npm run preview` | 本地预览生产构建，默认 http://localhost:4173 |
| `npm test` | 运行 Vitest 回归测试 |
| `npm run mobile:sync` | 构建并同步 Capacitor 的 Android / iOS 工程 |
| `npm run android:debug` | 本地生成调试 APK |
| `npm run ios:open` | 同步并在 Xcode 打开 iOS 工程（macOS） |

> 当前仓库还没有配置 lint。修改代码后请运行 `npm test` 和 `npm run build`。

## 🛠️ 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Vue 3 + TypeScript |
| 构建 | Vite 6 |
| 路由 | Vue Router 4（Hash 模式） |
| 样式 | 单文件组件 `<style scoped>` + CSS 自定义属性 |
| 发音 | 本地 MP3 音频 + Web Speech API |
| 数据 | 静态 TypeScript 数据，无需后端 |
| 部署 | 静态托管 / Vercel / Docker + Nginx / Android + iOS（Capacitor）+ PWA |

## 🚀 部署

### 🐳 Docker Hub 公共镜像

镜像已发布到 Docker Hub：[wapedkj/happy-pinyin](https://hub.docker.com/r/wapedkj/happy-pinyin)。`linux/amd64` 和 `linux/arm64` 使用同一个多架构 manifest，Docker 会自动选择当前机器的架构。

```bash
# 推荐固定版本，升级时再替换 tag
docker pull wapedkj/happy-pinyin:0.13.1
docker run -d --name happy-pinyin --restart unless-stopped -p 8080:80 wapedkj/happy-pinyin:0.13.1
# 打开 http://localhost:8080
```

`latest` 跟随最新稳定 Release；`0.13.1` 是固定版本，还会提供 `0.13`、`0` 等滚动别名。也可以用仓库内的 [`docker-compose.yml`](docker-compose.yml)：

```bash
docker compose up -d
# 固定某个版本：
HAPPY_PINYIN_TAG=0.13.1 docker compose up -d

docker compose down   # 停止并移除容器
```

### ☁️ 从公开 GitHub 仓库部署到 Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fispace-top%2FHappyPinyin)

点击按钮可直接从公开仓库创建并部署自己的 Vercel 项目；也可以 `Fork` 后在 Vercel 的 **Add New → Project** 中导入公开仓库。仓库里的 [`vercel.json`](vercel.json) 已配置好构建命令、输出目录和静态资源缓存，**不需要数据库、后端或环境变量**。

### 🧰 静态托管 / 从源码构建

```bash
git clone https://github.com/ispace-top/HappyPinyin.git
cd HappyPinyin
npm ci
npm run build
# 将生成的 dist/ 部署到任意静态文件服务器
```

本项目使用 Hash 路由，静态托管不需要额外的服务端重写规则。也可以从公开仓库在本地构建 Docker 镜像：

```bash
docker build -t happy-pinyin:local .
docker run --rm -p 8080:80 happy-pinyin:local
```

镜像内的 Nginx 配置见 [`nginx.conf`](nginx.conf)；镜像发布与版本工作流见 [`.github/workflows/`](.github/workflows/)。

## 📁 项目结构

```text
HappyPinyin/
├── src/
│   ├── pages/                 # 首页、读一读、拼一拼、拼音王国、关于
│   ├── components/
│   │   ├── common/            # 拼音卡片、发音按钮、庆祝动画等
│   │   ├── builder/           # 拼读步骤条、介母/声调选择
│   │   ├── kingdom/           # 4 个区域的玩法与字卡、屏幕键盘
│   │   ├── game/              # 进度条、星级、倒计时等通用游戏 UI
│   │   └── layout/            # 页头、底部导航、页脚
│   ├── composables/           # 拼读状态机、王国游戏引擎、语音播放
│   ├── data/                  # 63 个拼音元素、音节组合、例字词语、关卡配置
│   ├── services/              # 本地音频与 SpeechSynthesis 封装
│   ├── utils/                 # 拼音筛选、评分、进度存储、音效
│   ├── router/index.ts
│   ├── types/
│   └── styles/
├── public/audio/              # 声母、韵母、整体认读音节示范 MP3
├── public/icons/              # PWA / 手机图标
├── android/                   # Capacitor Android 工程（APK / AAB）
├── ios/                       # Capacitor iOS 工程（iPhone / iPad）
├── assets/                    # App 图标与启动屏源文件
├── screenshots/               # README 截图
├── tests/                     # 拼音、游戏回合、进度存储、音频回归测试
├── docs/                      # 设计阶段的 PRD / UI 稿（部分内容可能落后于实现）
├── scripts/screenshots.mjs    # 截图脚本（需要自备 Playwright）
├── .github/workflows/         # 构建与发布工作流
├── Dockerfile / nginx.conf
├── docker-compose.yml         # 直接拉取 Docker Hub 公共镜像
└── vercel.json
```

## ❓ 常见问题

<details>
<summary><b>点卡片后听不到声音？</b></summary>

先单独点一下卡片上的喇叭按钮，确认浏览器允许播放声音。声母、韵母和整体认读音节的示范音频是项目自带的 MP3；例字和词语的朗读则依赖浏览器及系统中文字音。如果仍无声，请换用较新的 Chrome、Edge 或 Safari，并检查系统中文语音包。iOS 上通常需要先点一次发声按钮。
</details>

<details>
<summary><b>选完声母后，为什么有些韵母不见了？</b></summary>

构建器会按当前声母和介母筛选可组合的韵母。例如 `b` 不能和 `ü` 直接相拼；选了 `i` 作介母后，才能拼出 `ia`、`iao` 这类三拼音节。这是拼音组合规则的一部分，不是加载失败。
</details>

<details>
<summary><b>为什么有的声调没有出现在选项里？</b></summary>

只有内置了对应带调音节示例的声调才会出现在拼读构建器里。示例数据还在持续补充和校对中。
</details>

<details>
<summary><b>进度保存在哪里？换设备会同步吗？</b></summary>

进度只保存在当前浏览器、当前域名的 `localStorage` 中，没有账号、后端或云同步。清除该站点的浏览器数据会重置进度；更换浏览器或设备后看不到原来的成绩。
</details>

<details>
<summary><b>可以离线使用吗？</b></summary>

可以安装：Android 下载 APK 后，页面、游戏和本地拼音音频都在 App 里，无需部署即可使用；iPhone / iPad 可以在 Safari 里“添加到主屏幕”。Web 版也支持 PWA 与 Service Worker：首次联网打开后，会缓存已经访问过的页面和听过的本地音频，离线时仍能继续使用这些内容。例字、词语的朗读依赖系统中文语音，离线时能否使用取决于设备。
</details>

<details>
<summary><b>拼音和汉字内容可以直接当教材吗？</b></summary>

不可以。项目中的音节组合、例字和词语是为了互动练习而整理的静态内容，不能替代教材或老师。如果发现读音、声调、拼写或例词问题，欢迎带上页面路径和截图提 [Issue](https://github.com/ispace-top/HappyPinyin/issues)。
</details>

## 🤝 参与和反馈

这是一个持续完善的小项目，欢迎提交错音、错字、交互建议或 Pull Request。

- 提交问题：<https://github.com/ispace-top/HappyPinyin/issues>
- Fork 后修改并提交 PR，或给孩子做一个自己的版本
- 如果它帮到了你家小朋友，欢迎点一个 ⭐ Star

## 📄 许可证

本项目采用 [MIT License](LICENSE)。
