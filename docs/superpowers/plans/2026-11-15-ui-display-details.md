# UI 显示细节对齐 DESIGN-1.md（v2 科技紧凑版）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 bid-platform 主壳 + 6 个子应用的界面显示细节对齐到最新设计规范 `/home/jingle/opc/DESIGN-1.md`（v2 科技紧凑版），重点修复 Apple HIG 遗留值、顶栏/页脚玻璃态与尺寸、设置侧栏激活态、主题命名。

**Architecture:** 各项目共享同一 token 体系与布局组件模式。改动以「token 基线 + 每项目显示细节」为主线：先统一 token（§7 权威值 + 缺失变量），再逐项目修 TopNav / PageFooter / Settings 侧栏 / 主题 store 的显示细节。每项目独立可构建验证。

**Tech Stack:** Vue3+Vite（bid-boomerang / bid-extractor / bid-maker / bid-checker / bid-typesetting / bid-compare）、React19+Vite+Tailwind4（bid-quotation）。无单测基建，验证手段为 `build` / `vue-tsc` + 规范 grep 断言。

**Spec:** `/home/jingle/opc/DESIGN-1.md`（§1 设计语言 / §2.1 TopNav / §2.2 SideNav / §2.3 标签 / §5.3 设置侧栏 / §7 颜色速查表 / §8.1 UiModal / §A.2 / §A.3 / §A.4 / §A.6 / §A.8 / §A.10 / §A.11）

---

## Global Constraints

- **§7 浅色·Light 权威 token**（所有项目 `:root` 静态值必须为此，不得为 Apple `#FBFBFD`/`#F2F2F7` 系）：
  `--color-primary #C0392B`、`--color-primary-deep #3A5C96`、`--color-primary-soft #FBE9E7`、`--color-on-primary #FFFFFF`、`--color-system-blue #007AFF`、`--color-system-blue-soft rgba(0,122,255,0.10)`、`--color-bg-main #FAF7F2`、`--color-bg-secondary #F7F3EA`、`--color-bg-card #FCFBF8`、`--color-bg-white #FFFFFF`、`--color-text-primary #1F1D1A`、`--color-text-body #3A3A3A`、`--color-text-secondary #6E6A60`、`--color-text-muted #8A8578`、`--color-text-faint #A7A296`、`--color-border #E5DFD3`、`--color-border-soft #EDE9E0`、`--color-border-hover #D9D2C2`、`--color-border-line #E5DFD3`、`--color-success #4E9B7A`、`--color-success-strong #3E8A6B`、`--color-success-soft #E4F0EA`、`--color-info #4A72A8`、`--color-info-soft #E8F0F8`、`--color-warning #F39C12`、`--color-warning-soft #FEF5E7`、`--color-error #E74C3C`、`--color-error-soft #FADCDA`
- **§7 深色·Dark 权威 token**（`[data-theme='dark']` 块）：
  `--color-primary #E05050`、`--color-primary-soft #3A2323`、`--color-on-primary #FFFFFF`、`--color-system-blue #007AFF`（**与浅色共用单一 token，不得改为 #0A84FF**）、`--color-system-blue-soft rgba(0,122,255,0.10)`、`--color-bg-main #17171A`、`--color-bg-secondary #1C1C1F`、`--color-bg-card #232324`、`--color-bg-white #232324`、`--color-text-primary #F2F3F5`、`--color-text-body #DDE0E6`、`--color-text-secondary #C9CDD4`、`--color-text-muted #A7AEB9`、`--color-text-faint #86909C`、`--color-border #2A2B2E`、`--color-border-soft #2A2B2E`、`--color-border-hover #3A3B3F`、`--color-border-line #2A2B2E`、`--color-success #5CB98C`、`--color-success-soft #1A3A2A`、`--color-info #82AEDD`、`--color-info-soft #1A2A3A`、`--color-warning #F2B23E`、`--color-warning-soft #3A2A1A`、`--color-error #E86A5A`、`--color-error-soft #3A1A1A`
- **§2.3.2 六星品牌色**（工具图标）：Light `--brand-red #FF4D6D`、`--brand-gold #FFB347`、`--brand-green #00A878`、`--brand-blue #4A9EFF`；Dark `--brand-red #FF6B85`、`--brand-gold #FFCC66`、`--brand-green #00D4AA`、`--brand-blue #6BB3FF`（`--brand-red-strong`/`--brand-gold-strong` 为产品强调色别名，主壳朱红系 `--brand-red-strong #C0392B`）
- **§1 布局/圆角/过渡/玻璃 token**：`--nav-h 72px`、`--footer-h 58px`、`--radius-xs 4px`、`--radius-sm 8px`、`--radius-md 12px`、`--radius-lg 16px`、`--radius-xl 20px`、`--t-fast 120ms`、`--t-base 180ms`、`--t-slow 280ms`、`--ease cubic-bezier(0.4,0,0.2,1)`、`--ease-spring cubic-bezier(0.34,1.56,0.64,1)`、`--glass-bg-rgb 255 255 255`（浅色）/`--glass-bg-rgb 13 15 20`（深色）、`--glass-opacity 0.78`（浅色）/`0.72`（深色）
- **产品强调色**（§7 朱红为默认，各产品可切）：boomerang/extractor/compare `--color-primary #C0392B`；maker 鎏金 `#D3A93F`；checker 玉绿 `#3E8C6E`；typesetting 云蓝 `#4A72A8`。深色一律 `#E05050` 亮朱红。
- **§2.1 TopNav**：高 `--nav-h`；左右 padding `32px`；背景毛玻璃 `backdrop-filter: blur(16px); background: rgba(var(--glass-bg-rgb), var(--glass-opacity))`；底部微光渐变分隔线 `border-bottom: 0.7px; border-image: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-primary) 25%, transparent) 50%, transparent) 1`；右侧 `.nav-btn` `40×40px`、图标 `18px`、Secondary 色；hover 背景→主色、图标→`--color-on-primary`、`translateY(-2px)`、阴影 `0 4px 12px color-mix(in srgb, var(--color-primary) 30%, transparent)`、过渡 `var(--t-base) var(--ease-spring)`（**禁止**残留 `/* Apple HIG：按钮 hover 禁用 transform 位移 */` 注释与禁用位移）
- **§2.1 PageFooter**：高 `--footer-h`；padding `0 32px`；毛玻璃 `rgba(var(--glass-bg-rgb), 0.75)`；顶部 `0.7px` 微光渐变分隔线；居中 `.footer-icon-btn` `26×26px`、图标 `13px`；左侧品牌文字 `13px Medium`；hover 主色底/on-primary + `translateY(-2px)`（恢复，禁注释）
- **§5.3 设置侧栏**：宽 `180px`；项高 `44px`；图标 `18px`、Secondary；文字 `14px`、Body；激活态背景 `--color-system-blue-soft`、图标+文字 `--color-system-blue`、`font-weight 600`、左侧 `3px` accent 条；hover 背景 `var(--color-bg-secondary)`（**禁止**硬编码 `rgba(0,0,0,0.04)`）
- **§A.10 SettingsModal**：`92vw`/max `1280px`/`92vh`、圆角 `12px`、阴影主题感知（浅色 `0 8px 40px rgba(0,0,0,0.1)` / 深色 `0 8px 48px rgba(0,0,0,0.55), inset 0 1px 0 rgba(0,212,170,0.08)`）
- **§A.11 上传主按钮**：禁止 `:disabled` 灰置，执行中态保持原色可点击；移除 `.btn:disabled {opacity:0.6}` 与 `.btn-primary:hover {opacity:0.9}` 这类灰置样式
- **§7 主题命名**：内部类型名统一 `light`/`dark`；移除潜伏 `white` 主题；`dataset.theme = 'light'|'dark'`
- **禁止**：任何 `/* Apple HIG ... */` 注释、`#FBFBFD`/`#F2F2F7`/`#34C759`/`#FF3B30` 等 Apple 语义色残留于 token 静态值、`--navbar-height`（统一 `--nav-h`）、硬编码 `0.25s ease` 过渡（改 `var(--t-base) var(--ease)`）

---

## Review Focus

- 样式表在 JS（theme store）注入前首帧渲染：静态 `:root` 值必须已是 §7，不得先闪 Apple 值再被 JS 覆盖 → Task 1（token）把静态 `:root` 直接写 §7 值；Task 7 用 grep 断言无 `#FBFBFD` 等残留。
- 顶栏/页脚 hover 反馈：`translateY(-2px)` 必须生效（§2.3.5/2.1），任何项目不得因注释禁用 → 每项目 Task 断言 `.nav-btn:hover`/`.footer-icon-btn:hover` 含 transform 且无 "Apple HIG" 注释。
- 设置侧栏激活态在深色下可辨识：`--color-system-blue-soft`/`--color-system-blue` 必须由 token 驱动，浅深共用单值 → 每项目断言激活态引用 system-blue 变量。
- `--nav-h`/`--footer-h` 未定义导致组件回退硬编码：6 个项目缺这两个 token → Task 1 全量补齐，Task 7 grep 断言无 `height: 72px` 硬编码于 TopNav。
- 主题切换一致性：`data-theme` 属性模型（§7）vs Tailwind `.dark`（quotation）——quotation 采用 `--color-dark-*` 已合规，其余项目确保 `dataset.theme` 已设置且深色值为 §7。

---

## 文件结构

- **Token 基线（每项目 1 个文件）**：`bid-*/.../assets/global.css`（quotation 为 `src/index.css`，compare 为 `src/assets/styles/variables.css`）— 统一 §7 值 + 补齐缺失变量。
- **布局组件（每项目 2 个文件）**：`components/(layout/)?TopNav.vue|tsx`、`PageFooter.vue|tsx`。
- **设置侧栏（每项目 1 个）**：`components/layout/SettingsModal.vue`（quotation 为 `components/SettingsPanel.tsx`）。
- **主题 store（4 个项目）**：`stores/theme.ts|js`（extractor/maker/checker/typesetting）。
- **杂项**：extractor `views/ProjectView.vue`（侧栏玻璃）、maker `views/EditorView.vue`（`.outline-panel` 310px）、checker `views/CheckResultView.vue`（侧栏玻璃）、typesetting `views/Editor.vue`（侧栏玻璃）、compare（`--navbar-height` 改名 + 弹窗阴影）、extractor/typesetting global.css（`.btn:disabled` 灰置移除）。

---

## Task 1: Token 基线 — 7 个项目统一 §7 值 + 缺失变量

**Files:**
- Modify: `bid-boomerang/src/assets/global.css`
- Modify: `bid-extractor/frontend/src/assets/global.css`
- Modify: `bid-maker/frontend/src/assets/global.css`
- Modify: `bid-checker/src/assets/global.css`
- Modify: `bid-typesetting/src/assets/global.css`
- Modify: `bid-compare/src/assets/styles/variables.css`
- Modify: `bid-quotation/src/index.css`

**Interfaces:**
- Produces: 7 个项目的 token 文件，浅色/深色值 = §7，含 `--nav-h/--footer-h/--glass-*/--radius-xs/--t-fast/--t-base/--t-slow/--ease/--ease-spring/--color-border-line/--color-system-blue/--color-primary-deep/--color-success-strong`，品牌色 = §2.3.2。后续所有任务依赖这些变量。

- [x] **Step 1: 修改 6 个 Vue 项目 `:root` 浅色静态值 → §7（boomerang 含 `[data-theme='dark']` 块改 §7 深色值；其余项目若为 JS 注入深色，确保 `dataset.theme` 已设置且 JS 深色值=§7）**

每个项目的 `:root` 段把 `--color-bg-main #FBFBFD→#FAF7F2`、`--color-bg-secondary #F2F2F7→#F7F3EA`、`--color-bg-card #FFFFFF→#FCFBF8`、`--color-text-*`、`--color-border-*`、`--color-success/info/warning/error` 及 `-soft` 全部替换为 Global Constraints 列出的 §7 浅色值；`--color-primary` 按产品强调色（boomerang/extractor/compare `#C0392B`、maker `#D3A93F`、checker `#3E8C6E`、typesetting `#4A72A8`）。删除文件头 `DESIGN_Apple.md v2.2` 注释，改为「对齐 DESIGN-1.md §7」。**断言：grep 文件无 `#FBFBFD|#F2F2F7|#34C759|#FF3B30|#FF9500`（浅色段）。**

- [x] **Step 2: 补齐缺失变量（7 项目）** — 在 `:root` 增加 `--nav-h:72px; --footer-h:58px; --radius-xs:4px; --t-fast:120ms; --t-base:180ms; --t-slow:280ms; --ease:cubic-bezier(0.4,0,0.2,1); --ease-spring:cubic-bezier(0.34,1.56,0.64,1); --glass-bg-rgb:255 255 255; --glass-opacity:0.78; --color-border-line:#E5DFD3; --color-system-blue:#007AFF; --color-system-blue-soft:rgba(0,122,255,0.10); --color-primary-deep:#3A5C96; --color-success-strong:#3E8A6B`（已存在的按 §7 校准；`--transition-*` 保留为别名指向 `--t-*` 或删除，不得再被组件引用）。

- [x] **Step 3: 品牌色 → §2.3.2（6 个 Vue 项目；quotation 已在 index.css 有 `--color-brand-*` 映射则校准）** — `--brand-red #FF4D6D`、`--brand-gold #FFB347`、`--brand-green #00A878`、`--brand-blue #4A9EFF`；保留 `--brand-red-strong`/`--brand-gold-strong` 作为产品强调色别名（朱红系 `#C0392B`，鎏金 `#D3A93F`）。深色 `[data-theme='dark']`（或深色 JS 块）加 `--brand-red #FF6B85`、`--brand-gold #FFCC66`、`--brand-green #00D4AA`、`--brand-blue #6BB3FF`。

- [x] **Step 4: compare 命名收敛** — `variables.css` `--navbar-height:72px` → `--nav-h:72px`；删除 `--navbar-height` 所有引用（grep 全项目 `--navbar-height`，改为 `--nav-h`）；`:root` 静态 `#FBFBFD` 与 `useTheme.ts` 运行时双源统一为 `#FAF7F2`。

- [x] **Step 5: quotation 补 token** — `src/index.css` 增加 `--color-system-blue:#007AFF`、`--color-system-blue-soft:rgba(0,122,255,0.10)`、`--nav-h:72px`、`--footer-h:58px`、`--glass-bg-rgb:255 255 255`、`--glass-opacity:0.78`、`--color-border-line:#E5DFD3`、`--radius-xs:4px`、`--ease-spring:cubic-bezier(0.34,1.56,0.64,1)`（已有 `--t-base:200ms` 改 `180ms`）。

- [x] **Step 6: 验证** — 每项目跑 `npm run build`（compare/quotation 含 `vue-tsc`/`tsc`）。期望全部通过；grep 断言无 `#FBFBFD|#F2F2F7|DESIGN_Apple`。

- [x] **Step 7: Commit** — `git add <7 token 文件> && git commit -m "feat(ui): 对齐 DESIGN-1 §7 token 基线（羊皮纸/系统蓝/品牌色/布局变量）"`

---

## Task 2: TopNav 显示细节（7 项目）

**Files:**
- Modify: 每项目 `TopNav.vue|tsx`（boomerang `src/components/TopNav.vue`；extractor/maker `frontend/src/components/layout/TopNav.vue`；checker/typesetting `src/components/layout/TopNav.vue`；compare `src/components/layout/TopNav.vue`；quotation `src/components/TopNav.tsx`）

**Interfaces:**
- Consumes: Task 1 的 `--nav-h/--glass-*/--t-base/--ease-spring/--color-system-blue` 等 token。
- Produces: 每项目顶栏玻璃态、32px 内边距、40×40 右侧按钮、hover 上浮+主色投影、无 Apple 注释。

- [x] **Step 1: 高度与内边距** — `height: var(--nav-h, 72px)`；`padding: 0 32px`。**断言：无硬编码 `height: 72px`。**

- [x] **Step 2: 毛玻璃背景 + 微光渐变分隔线** — 背景 `backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); background: rgba(var(--glass-bg-rgb), var(--glass-opacity))`；底部 `border-bottom: 0.7px solid transparent; border-image: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-primary) 25%, transparent) 50%, transparent) 1`（或用 `::after` 绝对定位 0.7px 渐变条）。**断言：含 `blur(16px)` 与 `color-mix` 渐变。**

- [x] **Step 3: `.nav-btn` 40×40 + hover 恢复** — `width:40px; height:40px; border-radius:50%`；hover：`background: var(--color-primary); color: var(--color-on-primary); transform: translateY(-2px); box-shadow: 0 4px 12px color-mix(in srgb, var(--color-primary) 30%, transparent)`；过渡 `transition: background-color var(--t-base) var(--ease-spring), color var(--t-base) var(--ease-spring), transform var(--t-base) var(--ease-spring), box-shadow var(--t-base) var(--ease-spring)`。**断言：删除所有 `/* Apple HIG ... */` 注释；含 `translateY(-2px)` 与 `color-mix`。** 若 maker/typesetting 的 `.nav-btn` 背景 `transparent`，改 `background-color: var(--color-bg-white); box-shadow: 0 1px 3px rgba(0,0,0,0.06)`（§2.3.5）。

- [x] **Step 4: compare 移动端 56px 高度改回** — 删除 media query 中 `height: 56px` 覆盖，保持 `--nav-h`。

- [x] **Step 5: 验证 + 提交** — 每项目 `npm run build`；grep 断言 `.nav-btn` hover 含 `translateY(-2px)` 且无 `Apple HIG`。`git commit -m "feat(ui): TopNav 玻璃态+微光分隔线+40×40按钮 hover 上浮（<项目>）"`

---

## Task 3: PageFooter 显示细节（7 项目）

**Files:**
- Modify: 每项目 `PageFooter.vue|tsx`

**Interfaces:**
- Consumes: Task 1 `--footer-h/--glass-*`。Produces: 页脚玻璃态、26×26 按钮、13px 图标/文字、0.7px 分隔线、hover 上浮。

- [x] **Step 1: 高度/内边距/背景** — `height: var(--footer-h, 58px); padding: 0 32px`；背景 `rgba(var(--glass-bg-rgb), 0.75)` + `backdrop-filter: blur(12px)`；顶部 `border-top: 0.7px solid var(--color-border-soft)`。**断言：无 `linear-gradient(180deg` 渐变背景，无 `height: 58px` 硬编码。**

- [x] **Step 2: 居中按钮 26×26 + 图标 13px** — `.footer-icon-btn { width:26px; height:26px; border-radius:50%; background: var(--color-bg-white); box-shadow: 0 1px 3px rgba(0,0,0,0.06) }`；图标 `size="13"`（Vue）/`text-[13px]`（React）；`.footer-actions gap:10px`。quotation：背景从 `bg-primary-soft text-primary` 改 `bg-white` + shadow（§2.1）。

- [x] **Step 3: 品牌文字 13px + hover 恢复** — `.footer-brand-text { font-size:13px }`；`.footer-icon-btn:hover { background: var(--color-primary); color: var(--color-on-primary); transform: translateY(-2px) }`；过渡 `var(--t-base) var(--ease-spring)`。**断言：无 `/* Apple HIG */`，含 `translateY(-2px)`。**

- [x] **Step 4: 验证 + 提交** — 每项目 `npm run build`；grep 断言 `.footer-icon-btn` 26px/hover 含 `translateY(-2px)`。`git commit -m "feat(ui): PageFooter 玻璃态+26×26按钮+13px 文字（<项目>）"`

---

## Task 4: 设置侧栏显示细节（7 项目）

**Files:**
- Modify: 每项目 `SettingsModal.vue`（quotation `components/SettingsPanel.tsx`）
- Modify: `bid-extractor/frontend/src/components/settings/SettingsNavLayout.vue`

**Interfaces:**
- Consumes: Task 1 `--color-system-blue(-soft)/--color-bg-secondary`。Produces: 设置侧栏 hover=bg-secondary、激活=system-blue+3px accent、quotation 尺寸 180/44/18/14。

- [x] **Step 1: hover 改变量（6 Vue 项目）** — `.nav-item:hover { background: var(--color-bg-secondary) }`，删除硬编码 `rgba(0,0,0,0.04)`（含 extractor SettingsNavLayout L140/L220）。

- [x] **Step 2: quotation SettingsPanel 尺寸+激活** — nav `w-60(240px)→w-[180px]`、项高 `h-[52px]→h-[44px]`、icon `20→18px`、文字 `15→14px`；激活态背景 `--color-system-blue-soft`、文字/图标 `--color-system-blue` + 左侧 `3px` accent（`border-left: 3px solid var(--color-system-blue)`）；弹窗 `max-w-[1400px]→1280px`、`rounded-[18px]→rounded-[12px]`、阴影改主题感知（浅色 `0 8px 40px rgba(0,0,0,0.1)` / 深色 `.dark` 下 `0 8px 48px rgba(0,0,0,0.55), inset 0 1px 0 rgba(0,212,170,0.08)`）。

- [x] **Step 3: 验证 + 提交** — 每项目 `npm run build`；grep 断言设置侧栏无 `rgba(0,0,0,0.04)`、quotation 含 `w-[180px]`/`--color-system-blue`。`git commit -m "feat(ui): 设置侧栏 hover=bg-secondary+激活 system-blue（<项目>）"`

---

## Task 5: 主题 store 命名 light/dark + 移除潜伏 white（4 项目）

**Files:**
- Modify: `bid-extractor/frontend/src/stores/theme.ts`
- Modify: `bid-maker/frontend/src/stores/theme.ts`
- Modify: `bid-checker/src/stores/theme.ts`
- Modify: `bid-typesetting/src/stores/theme.js`

**Interfaces:**
- Consumes: Task 1 深色值。Produces: 主题类型 `'light'|'dark'`，无 `'parchment'|'white'`。

- [x] **Step 1: 类型/取值改名** — `ThemeType = 'light'|'dark'`（替换 `'parchment'|'dark'|'white'`）；`themeTokens` 键 `parchment→light`；所有引用 `theme === 'parchment'` → `'light'`；`applyTheme` 写 `dataset.theme = theme`（extractor 当前未写，需补）。**断言：grep 无 `'parchment'`、无 `'white'`。**

- [x] **Step 2: 移除潜伏 white** — 从 `themeTokens`/主题选项数组删除 `white` 条目。

- [x] **Step 3: 深色值=§7 校验** — 核对 JS 深色注入值为 §7（bg `#17171A`、border `#2A2B2E`、faint `#86909C`、primary `#E05050`）；typesetting dark border `#3A3B3F→#2A2B2E`。

- [x] **Step 4: 验证 + 提交** — 每项目 `npm run build`/`vue-tsc`。`git commit -m "feat(ui): 主题类型 light/dark + 移除潜伏 white（<项目>）"`

---

## Task 6: 杂项显示细节（6 项目，targeted）

**Files:**
- Modify: `bid-extractor/frontend/src/views/ProjectView.vue`（`.sidebar` 玻璃）
- Modify: `bid-extractor/frontend/src/assets/global.css` + `bid-typesetting/src/assets/global.css`（移除 `.btn:disabled {opacity:0.6}` 等灰置）
- Modify: `bid-maker/frontend/src/views/EditorView.vue`（`.outline-panel` 350→310px、边框 0.7px、玻璃）
- Modify: `bid-checker/src/views/CheckResultView.vue`（`.sidebar` 玻璃）
- Modify: `bid-typesetting/src/views/Editor.vue`（`.editor-side` 玻璃）
- Modify: `bid-compare/src/components/PageFooter.vue`（手写 modal 阴影主题感知）＋ `src/components/FileCompareResult.vue`/`FileCompare.vue`/`PropertyCheck.vue`（`blur(4px)`→`blur(8px)`、玻璃底色）

**Interfaces:**
- Consumes: Task 1 token。Produces: 结果页侧栏玻璃态、上传按钮不灰置、editor 面板宽度、compare 弹窗阴影主题感知。

- [x] **Step 1: 结果页侧栏玻璃** — extractor ProjectView `.sidebar`、checker CheckResultView `.sidebar`、typesetting Editor `.editor-side`、maker EditorView `.outline-panel`：背景改 `rgba(15,25,40,0.6)` + `backdrop-filter: blur(8px)`，`border-right: 0.7px`。maker `.outline-panel` 宽 350→310px。

- [x] **Step 2: 上传按钮不灰置（§A.11）** — extractor/typesetting global.css 删除 `.btn:disabled { opacity: 0.6 }`、`.btn-primary:hover { opacity: 0.9 }`；检查上传/结果页按钮是否有 `:disabled="..."` 绑定，若为上传前置条件改为 handler 内 `ElMessage.warning('请先上传文件'); return` 模式。

- [x] **Step 3: compare 玻璃与阴影** — `shared.css` `.ba-modal-overlay` `blur(4px)→blur(8px)`；FileCompare/PropertyCheck 玻璃底色对齐 `rgba(15,25,40,0.6)`；PageFooter 手写 `.modal-content` 阴影改主题感知（浅 `0 8px 40px rgba(0,0,0,0.1)` / 深 `0 8px 48px rgba(0,0,0,0.55), inset 0 1px 0 rgba(0,212,170,0.08)`）。

- [x] **Step 4: 验证 + 提交** — 受影响项目 `npm run build`。`git commit -m "feat(ui): 结果页侧栏玻璃/上传按钮不灰置/editor 宽度/compare 阴影（<项目>）"`

---

## Task 7: 跨项目一致性终验

- [x] **Step 1: grep 断言（所有 7 项目）** — 无 `#FBFBFD|#F2F2F7|#34C759|#FF3B30|DESIGN_Apple|Apple HIG|--navbar-height|rgba(0,0,0,0.04)`；`--nav-h`/`--footer-h` 已定义；`.nav-btn`/`.footer-icon-btn` hover 含 `translateY(-2px)`。

- [x] **Step 2: 构建全量** — 7 项目 `npm run build` 全部通过（compare/quotation 含类型检查）。

- [x] **Step 3: 记录结果** — 更新 `/home/jingle/opc/docs/ui-unify-design.md` 追加「第三轮 · 显示细节对齐」执行结果摘要。
