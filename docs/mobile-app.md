# 手机 / 平板 App

快乐拼音使用 [Capacitor 7](https://capacitorjs.com/) 把同一份 Vue 应用打包为 Android 与 iOS 原生应用。应用内已包含完整前端、内置发音音频和图标，不需要再部署服务器。

## 直接安装

### Android

从 [最新 Release](https://github.com/ispace-top/HappyPinyin/releases/latest) 下载：

- **[HappyPinyin-android.apk](https://github.com/ispace-top/HappyPinyin/releases/latest/download/HappyPinyin-android.apk)** — 可直接安装的签名包（Android 6.0 / API 23 及以上，手机和平板通用）。
- [HappyPinyin-android.aab](https://github.com/ispace-top/HappyPinyin/releases/latest/download/HappyPinyin-android.aab) — Google Play 使用的 Android App Bundle。
- [SHA256SUMS.txt](https://github.com/ispace-top/HappyPinyin/releases/latest/download/SHA256SUMS.txt) — 校验值。

安装 APK 时，如果系统提示“未知来源”，请在系统设置中允许当前浏览器 / 文件管理器安装应用。包名是 `top.ispace.happypinyin`。

> 目前通过 GitHub Releases 分发，尚未提交 Google Play 商店。`aab` 已为后续上架准备好；上架还需要 Google Play 开发者账号。

### iPhone / iPad

**推荐现在就用 PWA 安装**：

1. 用 Safari 打开 <https://hpinyin.vercel.app>。
2. 点击分享按钮 → **添加到主屏幕**。
3. 以后从主屏幕图标启动，就是没有浏览器地址栏的全屏体验；进度保存在本机。

网站包含 Web App Manifest 和 Service Worker：图标、页面以及全部内置发音音频（示范、口诀、拼读、声调名、例字和词语）会进入离线缓存。首次打开仍需联网；朗读不依赖系统中文语音，浏览器 TTS 仅作本地音频缺失时的后备。

原生 iOS 工程在 [`ios/`](../ios/) 中，但 **App Store / TestFlight 发布需要 Apple Developer Program 的签名证书**，仓库不包含这些私密凭据，所以目前不能直接提供可安装的 App Store 版本。详见下面的「iOS 原生构建」。

## 开发者构建

环境：

- Node.js 20+
- Android：Android SDK 35、JDK 21（Android Studio Ladybug+ 自带）
- iOS：macOS、Xcode 16+（工程使用 Swift Package Manager，不需要 CocoaPods）

```bash
npm ci
npm run build
npx cap sync            # 把 dist 同步到 android/ 与 ios/

npm run android:debug   # 调试 APK
npm run ios:open         # 在 Xcode 打开 iOS 工程
```

平台目录：

| 目录 | 内容 |
| --- | --- |
| [`android/`](../android/) | Capacitor Android 工程、Gradle 构建、图标与启动图 |
| [`ios/`](../ios/) | Capacitor iOS Xcode 工程（Swift Package Manager）、图标与启动图 |
| [`capacitor.config.ts`](../capacitor.config.ts) | App ID、名称、状态栏、安全区与启动画面配置 |
| [`assets/`](../assets/) | App 图标、启动图源文件/PWA 图标源文件 |
| [`public/manifest.webmanifest`](../public/manifest.webmanifest) | Web App Manifest（PWA 安装） |
| [`public/sw.js`](../public/sw.js) | Web/PWA 离线缓存；原生 App 不注册 Service Worker |

## 横竖屏支持

- Android 没有锁定屏幕方向，`AndroidManifest.xml` 已声明 `orientation|screenSize` 等 `configChanges`；iOS 的 `UISupportedInterfaceOrientations` 同时支持竖屏和横屏，iPad 还支持倒置方向。
- 页面会按方向重新排布，不会要求重启 App；对战中旋转屏幕会保留当前题目与分数。
- 手机竖屏、手机横屏、平板竖屏和横屏都使用 CSS safe-area 处理刘海/圆角，Android 与 iOS 均适用。
- 矮屏横屏（高度 ≤ 500px）时底部标签栏收起，导航链接移到紧凑页头；拼一拼、找一找、泡泡湖和打字玩法会压缩 HUD/卡片/键盘，结果弹窗会把“再玩一次 / 返回”固定在可见区域。
- 路由切换会回到页面顶部，返回时恢复离开时的滚动位置。

已覆盖的回归视口：390×844、844×390、375×667、667×375、360×800、800×360、320×568、568×320、480×320、640×360、768×1024、1024×768、820×1180、1180×820。

### Android 发布签名

`android/app/build.gradle` 从 `package.json` 读取版本号，并把 `versionCode` 设为 `major*10000 + minor*100 + patch`。正式构建必须提供上传密钥的环境变量（不要在仓库里提交 keystore）：

```bash
export ANDROID_KEYSTORE_PATH=/绝对路径/happypinyin-release.jks
export ANDROID_KEYSTORE_PASSWORD='...'
export ANDROID_KEY_ALIAS=happypinyin
export ANDROID_KEY_PASSWORD='...'
npm run android:release
```

产物：

- `android/app/build/outputs/apk/release/app-release.apk`
- `android/app/build/outputs/bundle/release/app-release.aab`

本仓库的 GitHub Actions secrets 已配置 `ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`。上传密钥文件及密码保存在维护者本机的安全位置；丢失密钥将无法给已安装用户发布更新。

### iOS 原生构建

`ios/App/App.xcodeproj` 已支持 iPhone 和 iPad（`TARGETED_DEVICE_FAMILY = 1,2`）。在 Xcode 中打开工程，选择自己的 **Signing & Capabilities → Team**，即可在真机运行或 Archive 上传 TestFlight / App Store。仓库里有：

- Bundle ID：`top.ispace.happypinyin`
- 版本号：从 `package.json` 同步到 `MARKETING_VERSION`
- App 图标与启动屏（PWA / App Store / iPad 规格）
- `ITSAppUsesNonExemptEncryption = false`（不涉及非豁免加密）

没有 Apple 签名凭据时，CI 会生成两个**仅用于测试**的产物，不能直接安装到普通 iPhone：

- `HappyPinyin-ios-simulator.zip`：给 Mac 上的 iOS 模拟器运行。
- `HappyPinyin-ios-unsigned.ipa`：供开发者用自己账号签名 / Sideloadly 等工具侧载，需自行承担签名步骤。

## 自动构建与发布

[`.github/workflows/mobile.yml`](../.github/workflows/mobile.yml) 会在以下时机运行：

- **Release published**：构建 Android 的 APK + AAB 和 iOS 验证包，并自动上传到对应 GitHub Release；Android 使用仓库 secrets 中的上传密钥签名。
- **workflow_dispatch**：手动构建并上传 Actions artifact，不发布。
- **切换到 Android / iOS 相关文件的 PR**：验证构建；外部 fork 的 PR 没有 secrets 时只构建 debug APK。

Android `apk` 可直接安装；`aab` 用于 Google Play。iOS 的 TestFlight / App Store 上架尚未自动签名，需要先在 GitHub secrets 或本地配置 Apple Developer 凭据。

## 验证

```bash
npm test
npm run build
```

本地 Android 发布构建已在 JDK 21、Android SDK 35 下通过；生成的 `app-release.apk` 通过 `apksigner verify`（v1 + v2 签名）并通过 Gradle `bundleRelease` 产出 AAB。iOS 由 macOS CI 做模拟器与无签名设备构建验证。
