# SourceRating Studio — R13 长审核记录（自审，非独立）

| 项 | 值 |
|---|---|
| 审核对象 | 分支 `feat/studio-feed-sow-20261216` @ `e8817354d78302cda3592c84ecba612b52c87072`（本地 launch 构建）+ 线上预览 `https://sr-studio-preview.pages.dev/studio/en` |
| 审核日期 | 2026-12-16 |
| 审核者 | Claude Sonnet 5.5 —— **与 `e881735` 的作者是同一模型，因此本报告不是独立审核** |
| 范围约束 | 只读核查；未改动任何业务源码、`main`、域名、DNS、生产数据库、密钥 |
| 工具 | Node v24、Playwright (Python) + Chromium 145、本地静态服务器；脚本见 `scripts/studio/audit/` |

## 状态词（保持区分）

| 状态 | 本轮 |
|---|---|
| 方案已确认 | 是 |
| 代码/内容完成 | 是（`e881735` 为被审对象；本轮只增加截图与审核记录） |
| 独立审核通过 | **否** —— 仍需 Codex / Claude Opus 独立验收；本报告是执行者证据 |
| Preview 已验证 | 本地 launch 构建 + 线上 Pages 预览（见下方 verified 标注） |
| 已上线生产 | **否** —— `main`、域名、DNS 均 HARD HOLD，未改动 |
| 真实业务功能可用 | **否** —— 无客户流量；询盘仅 `mailto:` |

标注：`[V]` verified（亲自执行并观察到）、`[A]` agent-reported（来自既有文档/STATE，未重做）、`[U]` unverified。

## 1. 已执行检查

| 检查 | 结果 |
|---|---|
| `npm run test:studio` | 5 套 / **87 个测试全部通过** `[V]` |
| 页面矩阵：13 语言 × (落地页 + 6 个 demo 首页) × 1440/1024/390/320 | 364 次加载，全部 200，运行时 meta 均含 noindex `[V]` |
| 工具区块状态探测（6 模板 × 13 语言 × 4 视口 × 多状态） | 1508 次探测，**0 处重叠 / 裁切 / 越界**（Travel X/Y/Z 与 Spindle 修复得到确认）；唯一例外见 B4 `[V]` |
| 工具数值 oracle（en/ar/fa） | 645 项检查，3 项失败，同一根因（C1）`[V]` |
| 报价 DOM 测试 | 14 个市场 × en/ar/vi × 1440/390，**258/258 通过**（4 个价格、本地区间行、mailto 主题、SOW 条目 8/6、无溢出）`[V]` |
| 静态 HTML 默认市场价格 vs `markets.ts`（13 语言） | 一致 `[V]` |
| 静态导出完整性（`cloudflare/staging/out`，2815 文件，94.5 MB） | 394 个 studio 页面，364/364 预期路由齐全；12,787 个内部链接 0 断链；0 断资源；所有 mailto = `contact@sourcerating.com`；每个 demo 首页/产品页恰好 1 个 `#tool`；12 张缩略图尺寸正确；无禁用字符串；无密钥模式命中；canonical 全部指向 `www.sourcerating.com` `[V]` |
| 线上 curl（响应头、robots、sitemap、`build-meta.json`） | 见 A1–A4 `[V]` |
| 与 `origin/main` 的 diff（主站文件、`package.json`、`next.config.ts`、`.env.example` 等） | 已逐项查看，无密钥、无越权写入 `[V]` |

## 2. 问题清单与修复建议

严重度：High / Medium / Low。以下均为**建议**，本轮未改源码。

### A. 隔离 / SEO / 安全

| ID | 严重度 | 问题 | 建议 |
|---|---|---|---|
| A1 | **High** | 预览站托管的是**整份主站静态导出**：16 个主站页面（about、contact、services、pricing…）为 `index, follow`，canonical 指向 www；另外公开了 `/sitemap.xml`、`/ads.txt`、`/llms.txt`；`/robots.txt` 为 `Allow: /` 并带生产 sitemap。无 `_headers`，无 `X-Robots-Tag`。"全部 noindex" 的说法对 Studio 之外不成立。`[V]` | 为预览构建单独生成 `robots.txt`（`Disallow: /`，去掉 sitemap/ads/llms），并在 `cloudflare/staging/out/_headers` 加 `X-Robots-Tag: noindex, nofollow`；或在 `build-worker` 中只导出 `/studio/**`。 |
| A2 | Medium | `/studio`、`/studio/privacy`、`/studio/credits` 的 robots 为 `index, follow`；noindex 仅在 `[locale]/layout.tsx` 设置，`src/app/studio/layout.tsx` 没有。`[V]` | 在 `src/app/studio/layout.tsx` 统一设置 `robots: { index: false, follow: false }`。 |
| A3 | Medium | 预览页 canonical 指向 `https://www.sourcerating.com/studio/...`，该地址在生产返回 **404**（这同时确认了生产未被污染）。上线前若不重写，会把预览权重指向不存在的页面。`[V]` | 预览构建把 canonical 去掉或指向预览主机；生产放量时再切换。 |
| A4 | Low–Medium | 线上无 `X-Frame-Options` / CSP；`Access-Control-Allow-Origin: *`；`build-meta.json`（含 SHA、构建时间）公开可读；字体来自 `fonts.googleapis.com`。静态 Pages 部署不会应用 Worker 的安全头。`[V]` | 通过 `_headers` 补 `X-Frame-Options: DENY`、`Referrer-Policy`、`X-Content-Type-Options`、CSP；自托管字体；预览阶段可保留 `build-meta.json`，生产前移除。 |
| A5 | Low | 所有 13 个语言的 `<html lang>` 恒为 `en`，RTL 的 `dir` 只设在包装元素上；Studio 页面内含隐藏的主站 header 标记。`[V]` | 为 locale 路由提供独立根布局，设置 `lang` 与 `dir`；或客户端在 hydration 后同步（对 SEO/读屏次优）。 |
| A6 | Low | `DemoCompany` 把 `?company=` 参数写入文本节点：无 XSS，但可被用来伪造页面内容（内容欺骗）。`[V]` | 限制长度/字符集，或仅在预览域显示"示例"标识。 |

### B. 布局 / 多语言 / RTL（均已截图佐证，见 `screenshots/v11/audit/`）

| ID | 严重度 | 问题 | 建议 |
|---|---|---|---|
| B1 | **High**（落地页首屏可读性） | "How it works" 步骤徽标在 ≤390px：1 号覆盖标题首字母，2–4 号向左偏移并被裁切。探测命中：390px 下 11 种语言、320px 下 8 种。`[V]` | 小屏下让徽标成为 flow 内元素（行内/上方），或给卡片加 `padding-left` 并取消绝对定位负偏移。 |
| B2 | Medium | 落地页 header "Menu" 按钮在 320px 被裁切（en、ru、es、pt、fr、tr、id、vi），id 在 390px 也被裁。`[V]` | 允许 header 换行，或在 ≤360px 改用图标按钮；给 logo 区加 `min-width:0`。 |
| B3 | Medium | 1024px 下第 4 个导航链接被截断（es、pt、id、vi，如 "Brief del proyec…"）。`[V]` | 1024 采用汉堡菜单，或缩短这些语言的导航文案。 |
| B4 | Medium | `ru/professional-services@320`：服务行 H3/P 出现 24px 页面级横向溢出（长词 "Верификационные"）；H1 在词中断开（"документиро/ванные"）。`[V]` | 给标题加 `overflow-wrap:anywhere` 与 `hyphens:auto`（并正确设置 `lang`，见 A5）。 |
| B5 | Low | zh@320："菜单"按钮折为两行。`[V]` | `white-space:nowrap` + 缩小内边距。 |
| B6 | Low | 落地页过滤 chip 行横向滚动无任何提示：1440 下 8 个语言的行业 chip 溢出（最后一个被切），390/320 全部 13 种语言可滚。`[V]` | 加渐隐边缘/箭头，或允许换行。 |
| B7 | Low | 320px 下 Feed 双列卡片约 139px 宽，可读性差。`[V]` | ≤360px 改为单列。 |
| B8 | Low（外观） | 工业设备配置器结果网格在 1440 下只占卡片约 60% 宽度。`[V]` | 使用 `grid-template-columns: repeat(auto-fit, minmax(...))` 占满。 |

误报已排除：demo 导航链接与 H1（菜单收起状态）、brand 与副标签的行盒紧贴、320 下 feed 标题/副标题"重叠"（截图确认不存在）。

### C. 交互工具数值逻辑

| ID | 严重度 | 问题 | 建议 |
|---|---|---|---|
| C1 | Medium | `SteelWeight` 用 `n(kg/1000, 2)` 浮点舍入：IPE 400 × 1.5 m × 100 显示 9.94 t（应为 9.95）。Node 穷举 576,000 种组合，**1,133 种少显示 0.01 t**。Container 的 `ceil()` 无浮点偏差。`[V]` | 先按整数克/毫吨计算再格式化，或 `Math.round((kg/1000 + Number.EPSILON) * 100) / 100`。 |
| C2 | Low | `Num` 输入：键入 0 或 250 时显示键入文本，而结果使用已夹取值，直到失焦才一致。`[V]` | 失焦前在输入旁显示生效值，或实时夹取。 |
| C3 | Low | 允许小数数量（如 2.5 个样品 → "2.5 reports"）。`[V]` | 对计数类字段强制整数。 |

### D. 各国报价 / SOW 文案一致性

| ID | 严重度 | 问题 | 建议 |
|---|---|---|---|
| D1 | **High**（文案矛盾） | 落地页第 4 步在 13 种语言中都写"支持首年基础技术维护"（`step4b`），与 SOW 的"上线后 30 天修复"以及维护作为付费附加项（"from USD 199 / year"）矛盾。`[V]` | 改文案为"30 天上线后修复，维护另购"；需 Owner 确认商业口径。 |
| D2 | Medium（Owner 决策） | PK：Launch PKR 149,000 ≥ "当地典型代理"区间低端 100,000，Global 639,000 > 区间高端 600,000，与"比本地更便宜"的叙事不符。ID：Launch 9.9M ≈ 区间低端 10M。`[V]`（比率为内部隐含汇率，**未与真实汇率核对**，`[U]`） | Owner 复核本地区间与定价，或改写区间文案。 |
| D3 | Low–Medium | 隐含汇率离散：CN 出口比 1.968 vs USD 2.132（−7.7%）；TH Global 比 +8.2%，各套餐隐含汇率离散 1.08×；VN/PK 维护比 +6.1%。TR 与 CIS 以 USD 定价（无 TRY/RUB）。`[V]` | 统一定价汇率表并写入 `markets.ts` 注释，或接受并说明差异。 |
| D4 | Low | fa 的 SOW 文案使用波斯数字（۱、۵），工具与价格使用拉丁数字；ar 出现"24 أيام عمل"，复数形式疑似不符合阿拉伯语数词规则（`[U]`，需母语确认）。`[V]` | 统一数字系统；由母语审校确认复数。 |

确认一致项：13 语言中的 `pk1d/pk2d/pk3d/i8/pkMd` 数字一致（ar `pk1d`、th `i8` 的"差异"是数字拼写造成的误报）；39 个锚点 0 缺失。

### E. 构建与导出

构建与静态导出本身无缺陷（见第 1 节）。主要风险只在 A1/A3：导出内容多于 Studio 本身。

## 3. 局限

1. 自审：作者与审核者同一模型；独立 Codex / Opus 验收仍待执行，**不得据此宣称"独立审核通过"**。
2. 隐含汇率、本地代理价格区间未与真实市场数据核对（`[U]`）。
3. 13 种语言的译文质量（语法、行业措辞）未经母语审校，仅检查数字与布局。
4. 浏览器验证限于 Chromium；未覆盖 Safari / Firefox 与真实设备。
5. 线上检查仅限于 `sr-studio-preview.pages.dev`；生产仅用于确认 404（隔离验证），未做任何写入。

## 4. 建议的下一步

1. Owner：确认 D1（维护文案）与 D2（PK/ID 定价口径）。
2. 修复 A1/A2/A3 后再做任何对外分享（预览站目前对搜索引擎存在被索引的主站页面）。
3. 修复 B1（徽标）、B2/B3（header）、C1（吨位舍入）。
4. 交由 Codex（代码）+ Claude Opus medium（验收）做独立复审。
5. `main`、生产、域名、DNS 保持 HOLD。

## 5. 证据文件

- 截图：`docs/studio/screenshots/v11/`（6 张因 `e881735` 修复而更新）与 `docs/studio/screenshots/v11/audit/`（B1–B5）。
- 脚本：`scripts/studio/audit/`（`serve.mjs` 静态服务、`probe.js` DOM 探针、`matrix.py` 矩阵、`tools-oracle.py`、`pricing-dom.py`、`export-audit.py`、`audit-data.mjs`、截图脚本）。用法：先 `npm run studio:build:launch`，再 `node scripts/studio/audit/serve.mjs cloudflare/staging/out 4173`，之后运行 Python 脚本（第一个参数为输出目录，`matrix.py` 第二个参数为逗号分隔的语言列表）。

## 6. 修复记录（R13 follow-up，执行者自验，非独立审核）

| ID | 处理 | 验证 |
|---|---|---|
| A1 | 预览/Staging 导出在 `build-worker.mjs` 中经 `preview-isolation.mjs` 处理：`robots.txt` 改为 `Disallow: /`，删除 `sitemap.xml` / `ads.txt` / `llms.txt`，新增 `_headers`（`X-Robots-Tag: noindex, nofollow, noarchive` 等）；构建与 `deploy-pages.mjs` 都会审计，部署后再抓取线上 `robots.txt` 与响应头。`main` 与 `public/robots.txt` 未改动。 | `test-r13-fixes.mjs`；构建内审计；线上核验见提交回执 |
| A2 | `src/app/studio/layout.tsx` 统一 `robots: { index: false, follow: false }`，覆盖 `/studio`、`/studio/privacy`、`/studio/credits`、`/studio/request`。 | 导出 HTML 中均含 noindex meta |
| A3 | 预览构建（`STUDIO_STATIC_EXPORT=true`）不再输出 canonical / hreflang / og:url（`src/lib/studio/seo.ts`、`src/lib/metadata.ts`）；非导出（生产）构建保持原行为。 | 导出审计：Studio 页面无指向生产 `/studio` 的 canonical |
| C1 | 吨位改用整数千分位 + BigInt 计算并按 0.01 t 半入（`src/lib/studio/tool-math.ts`）。IPE 400 × 1.5 m × 100 = 9.95 t。 | 6 型材 × 48 种长度 × 2000 数量 = 576,000 组合与整数参照全部一致 |
| B1 | ≤860px 步骤时间线改为竖向轨道，徽标固定在左侧独立栏，不再覆盖标题或被裁切。 | 13 语言 × 390/320：0 处重叠、0 处裁切、0 处横向溢出 |
| B6 | 筛选横条改为出血到视口边缘，仅在仍有隐藏项的一侧渐隐（RTL 镜像）。 | 滚动到末尾后右侧渐隐消失、左侧出现 |
| Hero | ≤640px 取消 62vh 最小高度并收紧间距：390px 下 hero 523→377 px，模板卡片顶部 880→686 px（首屏可见）。 | 本地 launch 构建截图 |

未处理：A4–A6、B2–B5、B7–B8、C2–C3、D1–D4（见上表建议；D1/D2 待 Owner 决策）。独立审核仍待 Codex / Claude Opus。
