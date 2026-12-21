# 待补图草稿：EU Battery Passport 2027

- **状态**：BLOCKED / 未注册、未上线
- **计划日期**：2026-12-17
- **计划 slug**：`eu-battery-passport-2027-industrial-sourcing-checklist`
- **标题**：EU Battery Passport 2027: A Pre-Shipment Sourcing and Inspection Checklist for Industrial Buyers
- **建议分类**：`Quality & Inspection`
- **建议作者**：`SourceRating Editorial`
- **建议等级**：A 档
- **建议主图**：`hero-eu-battery-passport-qr-inspection.jpg`（2720×1530）
- **建议正文图**：`inline-pre-shipment-bom-audit.jpg`（2720×1530）

## 暂缓原因

本机 Downloads、Desktop、Documents、Pictures、OneDrive、WPSDrive、临时目录及用户目录均未找到上述两张原图。按发布规范，未使用替代图片，也未将该文章加入 `src/data/blog.ts` 或 `src/content/blog/insights-phase1.json`；当前生产列表仍保持 54 篇索引文章。

## 补图后上线步骤

1. 将两张真实原图放入本目录，校验 JPEG 尺寸均为 2720×1530。
2. 生成桌面/手机 WebP 资源并放入 `public/images/blog/`，保留真实 `alt`/`caption` 与版权说明。
3. 新建 `src/content/blog/eu-battery-passport-2027-industrial-sourcing-checklist.ts`，在 `src/data/blog.ts` 注册，并添加：
   - `insights: { topic: "Quality & Inspection", tier: "A", author: "SourceRating Editorial" }`
4. 运行 `npm run migrate:insights`，生成第 64 篇记录，再执行 `npm run check:insights`、`npm run check:publication`、`npm run test:publication`、`npm run prod:site:build`。
5. 提交并部署 `sr-home-prod`，只读验证 `/blog`（55 篇）、新文章 200、两张图 200、CTA、390px 无溢出与 sitemap（55 篇且不含 9 篇 C 档旧文）。
