# 薪资计算器 · 网页版（无密码，给朋友用）

由 Android 1.0.3 的 `www/index.html` 改出，只动了 4 处界面/入口，**计算逻辑一字未改**：

1. 锁屏：首次进入不再强制设置密码，锁屏层默认隐藏，`Lock.init` / `Lock.relock` 置空
2. 隐藏「隐私设置 · 防截图」面板（网页里本来就不生效）
3. 补 iOS PWA 元信息：`apple-touch-icon`、`apple-mobile-web-app-*`、`manifest.webmanifest`
4. 申请持久存储 `navigator.storage.persist()` + Service Worker 离线缓存（`sw.js`）

## 文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 主页面（单文件，含全部业务逻辑） |
| `capacitor-bridge.js` | 存储 / 备份 / 锁屏桥接（原样拷贝） |
| `manifest.webmanifest` | PWA 清单，`display: standalone` |
| `sw.js` | 离线缓存（改页面后把 `CACHE` 版本 +1）；发现新版本时页面顶部出现「页面有新版本，点此刷新」提示条 |
| `apple-touch-icon.png` / `icon-192.png` / `icon-512.png` / `favicon-32.png` | 图标 |

## 部署

任意 HTTPS 静态托管，把整个目录传上去即可（需保留 `index.html` 与 `capacitor-bridge.js` 同目录）。
例如 Cloudflare Pages / GitHub Pages / Netlify / 腾讯云 COS 静态网站。

## 给朋友的操作

1. 用 **Safari** 打开链接
2. 底部「分享」→「添加到主屏幕」
3. **之后只从主屏幕图标进入**并录入（Safari 书签与主屏幕 App 的存储是隔离的，别混用）
4. 定期点「💾 备份」导出 JSON 存到「文件」/iCloud（数据只存在本机，不跨设备同步）

## 本地验证

`python3 -m http.server 8765` 后打开 `http://127.0.0.1:8765/index.html`。
