# 薪资计算器 · 网页版（无密码，给朋友用）

由 Android 版 `www/index.html` 经 `scripts/build-friend-web.mjs` 生成，计算逻辑一字未改，只动了界面/入口：

1. 锁屏：首次进入不再强制设置密码，锁屏层默认隐藏，`Lock.init` / `Lock.relock` 置空
2. 隐藏「隐私设置 · 防截图」面板（网页里本来就不生效）
3. 补 iOS PWA 元信息：`apple-touch-icon`、`apple-mobile-web-app-*`、`manifest.webmanifest`
4. 申请持久存储 `navigator.storage.persist()` + Service Worker 离线缓存（`sw.js`）
5. 顶部更新提示条：SW 发现新版本时显示「🔄 页面有新版本，点此刷新」

## 生成

```bash
node scripts/build-friend-web.mjs ../salary-web-friend
```

输出目录包含 `index.html`、`capacitor-bridge.js`、`manifest.webmanifest`、`sw.js`、4 个图标、`.nojekyll`、`README.md`。

## 部署

任意 HTTPS 静态托管（当前：GitHub Pages `wf6604/salary-web`），把整个目录传上去即可。
**网址不要改**：改了域名，朋友手机里 localStorage 的旧数据就看不到了。

## 给朋友的操作

1. 用 **Safari** 打开 `https://wf6604.github.io/salary-web/`
2. 底部「分享」→「添加到主屏幕」
3. **之后只从主屏幕图标进入**并录入（Safari 书签与主屏幕 App 的存储是隔离的）
4. 定期点「💾 备份」导出 JSON，或「复制备份文本」存到备忘录（数据只在本机，不跨设备同步）

## 更新

改完 `www/` 后重新生成并推送；`sw.js` 的 `CACHE` 版本号 +1，朋友打开时顶部会出现刷新提示条。
