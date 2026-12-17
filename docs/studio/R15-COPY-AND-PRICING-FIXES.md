# SourceRating Studio — R15 文案 / 多语言 / 定价修复记录（执行者自验，非独立审核）

分支 `feat/studio-feed-sow-20261216`，基于 `7b4b2cf`。范围：只改 Studio 文案、定价口径与预览卡片；不改 `main`、生产、域名、DNS、真实公司官网。

## 处理项

| # | 问题 | 处理 | 位置 |
|---|---|---|---|
| 1 | 第 4 步写"送首年基础技术维护"，与 SOW"上线后 30 天修复 + 维护另购"矛盾 | 13 种语言统一为："上线后 30 天内报告的问题予以修复；年度维护可选、另行报价"。SOW 第 8 项改为"按书面报价约定的修改 + 上线后 30 天内报告问题的修复"（不再写死"两轮"）；维护卡片说明加"可选" | `i18n.ts` `step4b`；`ext-i18n.ts` `i8`、`pkMd` |
| 2 | 币种被页面语言绑定（`ar`→AED、`fa`→AED、`es`→MX、`pt`→BR、`fr`→EU） | 币种跟随**市场（国家）**：`?market=XX` > 访客本次手动选择 > 设备时区所在国家 > 浏览器语言地区（`ar-SA`、`pt-BR`）> 页面语言的中性默认。多国通用语言（en/es/ar/fa/pt/fr）预渲染默认 USD；单一主市场语言保留本国默认（zh/th/vi/id/tr/ur/ru）。手动切换保留。**不做任何网络请求或 IP 查询**，不上传访客数据 | `markets.ts` `resolveMarket`、`StudioPricing.tsx` |
| 2b | "当地传统建站公司报价"与套餐价口径不一致 | 当地区间改为同一参考带（USD 3,000–15,000）按各市场套餐价同一参考汇率（启航价 / USD 699）换算并取两位有效数字；说明文案同步（`pxNote`、`pxLocal`）。这是**示意区间，不是市场调研** | `markets.ts` `localAgencyRange` |
| 3a | 中文把 PEB 译成"预应力钢框架" | 中文 `轻钢门式刚架（PEB 预工程钢结构）`；英文 `Pre-engineered steel (PEB) frames`；其余 11 种语言补全各自的行业说法并保留 PEB | `demo-i18n.ts`、`core.ts` |
| 3b | 残留英文 | zh `scope`；ru/tr/id 的 `precast`；ru `due diligence`、`QC`；credits 页的英文改动说明与许可名；导航/分区 `aria-label`；邮件 CTA 里显示的英文行业名 → 全部本地化 | `i18n.ts`、`demo-i18n.ts`、`credits.ts`、`InfoPages.tsx`、`DemoSite.tsx`、`StudioLanding.tsx`、`StudioEmailCta.tsx` |
| 3c | 阿拉伯语/波斯语把 photo credits 译成"信贷"类词（`ائتمانات`/`اعتبار`） | ar：`حقوق الصور`、`حقوق التصوير ونسب الصور`；fa：`منبع عکس‌ها`、`منبع و حقوق تصاویر` | `i18n.ts` |
| 4 | 绝对化承诺 | 删除"一个工作日内回复"（改为通常 1–2 个工作日、不保证）、"不存储任何数据"（改为：本页无表单，邮件按隐私页面所述保存在邮箱）、预览"有效期 14 天"（改为有时限，默认 14 天仅在隐私页注明）、"仅 Studio 小团队可访问"（去掉"仅"） | `i18n.ts` `mailNote`、`pvUnavailableBody`、`privStore` |
| 5 | 卡片缩略图为英文 Demo 截图 | 非英文页面的"首页""移动版"两类缩略图左下角加本地化标签（如"英文示例截图"）；点击后进入的是该语言的 Demo。照片卡与工具卡不受影响 | `StudioLanding.tsx`、`StudioFeed.tsx`、`studio.css` |

## 待 Owner 确认（商业口径，未擅自决定）

- 本地区间改为统一参考带后，所有市场的"当地报价"均为 USD 3,000–15,000 的换算；如需按国家区别（如 TR、CIS、PK 更低）请提供依据。
- 维护"可选、另行报价"以及"30 天内报告的问题修复"为本次采用的口径，请确认。
- 价格表未新增市场（如埃及、卡塔尔等无专属价格表的地区回落到 USD）。

## 验证

`npm run test:studio`（新增 `test-r15-fixes.mjs`）、`npx tsc --noEmit`、`npx eslint` Studio 相关目录。线上核验见提交回执。
