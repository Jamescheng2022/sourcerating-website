# SourceRating Studio — R20 v2 切换顺畅度与“不跳回老页面”（执行者自验，非独立审核）

分支 `feat/studio-feed-sow-20261216`，基于 `f528e20`（R19）。范围：只改 Studio v2 前端与其出口页面；不改 `main`、生产、域名、DNS、真实公司官网；部署目标只有隔离预览项目 `sr-studio-preview`。

## 1. 问题与修复

| 体感 | 原因 | 修复 |
|---|---|---|
| 在详情/菜单里按返回，直接退出 v2 甚至回到上一条老页面 | 打开面板只 `replaceState`，没有历史条目 | 打开面板 `pushState`（保留 Next 路由自带的 history state），返回/后退先关面板；面板内换模板、换菜单分区只 `replace`，不堆条目；点关闭/Esc/遮罩/安卓返回手势只撤销我们压入的那一条；直接带 `#try-…` 打开的页面关闭时只清 hash，不 `back()` 出站 |
| 点圆点“没反应”或点开的卡与高亮不一致 | ① 圆点被 `position:relative` 的舞台盖住（deck 负 margin），触摸落在 deck 上；② 平滑滚动期间每帧按最近中心重算 `active`，高亮逐张闪过 | ① `.v2-dots{position:relative;z-index:1}`；② `useDeck`：程序滚动期间锁定目标卡，`scrollend`（或 140 ms 静止）后再按实测同步，用户滚轮/触摸接管时立即释放 |
| 点“询盘/完整演示/隐私/图片来源”后回不来，退出键回到老长页 | 出口链接不带上下文，目标页退出键写死 `/studio/{locale}` | 出口链接带 `?from=v2`、当前模板与公司名；询盘/隐私/图片来源页顶部出现“返回 v2 预览”条；演示页三处退出（顶栏条、手机底栏、页脚）在 v2 来源下回到 `/studio/{locale}/v2#try-<模板>`；来源记在 `sessionStorage`，演示站内换页后仍有效 |
| 顶栏 Logo 回老页 | Logo 指向 `/studio/{locale}` | Logo 指向 `v2Path(locale)` |
| 切语言后掉出 v2 / 丢面板 | `localePath` 不认 `/studio/v2`；切换不带 hash | 认 `v2` 段；切换时保留 query 与 hash；`/studio/v2` 转到已存语言的 v2 页时保留 query 与 hash |
| 老站导航偶尔露出 | 仅靠 `body:has(.ws-page)` 隐藏主站页眉页脚 | Studio 布局内联普通规则 `body>.editorial-header,body>.editorial-footer{display:none}`；v2 的画布色与滚动锁改为 `html.v2-on` / `html.v2-lock` 类，v2.css 不再含 `:has()` |

“返回 v2 预览”文案新增词典键 `growth.v2Back`，13 种语言各一句（zh：返回 v2 预览）。

## 2. 验证（执行者自验）

- `npm run test:studio`：13 个测试文件全部通过，新增 `test-v2-navigation.mjs`（历史条目、popstate/hashchange、幂等关闭、出口链接上下文、回流条、13 语言文案、deck 锁定与纯函数、无 `:has()`、隔离不变）。既有 `test-v2-experience.mjs` / `test-r17-mobile-bar.mjs` 中钉死旧源码写法的断言已随实现更新。
- `npx tsc --noEmit` 无错误；Studio 相关 `eslint` 0 error。
- 真实 Chrome（headless，390 宽触摸模拟，DevTools 协议驱动）：打开详情 → 返回只关面板且停在 `/studio/en/v2`；前进重开；X / Esc 关闭只撤销自己的条目；面板内换模板不堆条目且一次返回即关；直接 `#try-trading` 打开后关闭不出站；外部清 hash 关闭；点圆点 1→6 高亮只经过 `[0,5]`（旧实现为 `[0,5,0,1,2,3,4,5]`）；点圆点后立即“打开”打开的是高亮的那张；询盘/演示链接带 `template/from/company`；询盘页、隐私页、演示页（含站内换页后）都有回 v2 的入口并回到同一模板详情；切语言保持 `/v2` 与 hash；`/studio/v2` 按已存语言进 `/studio/zh/v2`；语言选择器按钮停留在 v2 路由。

## 已知限制

- Android 返回手势依赖浏览器对 `<dialog>.showModal()` 的原生 CloseWatcher；这里没有自己再挂一个 CloseWatcher（会和原生的重复关闭）。手势路径与 Esc 同为 dialog 的 close 事件，已由 Esc 场景覆盖，没有在真机上测。
- 价格 / 经典页链接（菜单里的“价格”“模板”）仍有意进入经典页，不带回流条。
- 订阅价格、超额额度、付款节奏仍待 Owner 书面确认；独立审计（Codex 代码审 + Claude 验收）未做，不得视为已通过审核或可上线。
