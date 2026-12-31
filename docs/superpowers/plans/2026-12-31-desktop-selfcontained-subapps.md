# 桌面端自包含子应用打包（portable 免安装版可运行子项目）

日期: 2026-12-31
目标: 修复「portable exe 运行子项目报错」——portable/安装版加载子应用时指向
本机 dev 地址 `http://127.0.0.1:5101~5106`，而打包后本机无这些服务。

## 根因
主壳通过 wujie 加载 6 个子应用，地址默认 `http://127.0.0.1:5101~5106`（本地 dev 服务器）。
portable/安装版打包后本机无这些服务 → wujie 拉取子应用资源失败 →「无法连接子应用服务」。

## 方案：子应用随桌面端一起打包（自包含）
把 6 个子应用的静态构建产物打进桌面端（extraResources），主进程启动 6 个本地静态服务
（5101~5106，端口被占则回落空闲端口）供 wujie 加载；未配置 subs.json 时注入内置地址。
用户仍可用 subs.json / BID_SUBAPP_URLS 覆盖指向远端部署（保持「一个安装包适配任意部署」）。

## 改动（主壳 bid-boomerang）
1. `electron/main.cjs`
   - `serveStatic(root, port, { injectRuntimeConfig })`：参数化端口；子应用不注入 runtime-config。
   - 新增 `subappsRoot()` / `startBundledSubApps()`：启动 6 个内置子应用静态服务，记录实际 URL。
   - `loadSubAppUrls()`：无用户配置时回落内置地址。
   - `whenReady`（非 dev）：启动内置子应用服务；`before-quit` 统一关闭。
2. `package.json`
   - `build.extraResources` 增加 6 条 `subapps/<app>`。
   - scripts 增加 `subapps:build`。
3. `scripts/build-subapps.cjs`（新增）
   - 从兄弟仓库构建 6 个子应用（frontend/ 或根目录），`npm install && npm run build`，
     拷贝 dist → `subapps/<app>/`；缺失源写占位页。
4. `scripts/package-desktop.cjs`
   - electron-builder 前：`subapps/` 已暂存则跳过，否则调 build-subapps。
5. `.github/workflows/ci.yml`
   - 新增 `subapps` job（ubuntu）：checkout 6 子应用仓库 → build-subapps → 上传 `subapps-bundle`。
   - desktop job：`needs: [build, subapps]`，下载 `subapps-bundle` 到 `subapps/`。
6. `.gitignore` 增加 `subapps`。

## 验证
- `node -c` 校验 main.cjs / package-desktop.cjs / build-subapps.cjs。
- 本地运行 `node scripts/build-subapps.cjs`，确认 `subapps/<app>/index.html` 全部生成。
- CI：push main 触发 `subapps` job 成功；打 tag 触发 desktop job 产出含子应用的 portable exe。
- 用户运行 portable exe，子应用可正常加载（前端加载问题；子应用后端 API 另议）。

## 范围说明
- 本方案解决「子应用前端加载」。部分子应用（extractor/checker:3000、maker:8080）依赖本地后端，
  纯前端 bundle 不含后端，对应 API 调用需另配后端地址（后续单独处理）。
- 子应用 base 多为根路径 `/`，各子应用独立端口服务，无需改 base。
