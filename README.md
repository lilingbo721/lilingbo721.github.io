# lilingbo 的个人空间

## 站点简介

纯静态个人技术博客，托管于 GitHub Pages（https://lilingbo721.github.io/）。文章以 Markdown 存放在 `content/posts/`，运行 `node build.js` 生成 `dist/`，push 到 `main` 后由 GitHub Actions 自动构建并部署 `dist/`。无服务器、无数据库、无第三方脚本，小工具全部在浏览器本地计算。

## 目录结构

```text
.
├── build.js                    # 零依赖构建脚本，生成 dist/ 并同步根页面
├── content/posts/              # 文章唯一事实来源（*.md）
├── src/                        # 静态页面body片段与工具页模板
│   ├── about-body.html
│   └── tools/*.html
├── assets/
│   ├── style.css               # 全站样式与设计令牌
│   └── app.js                  # 筛选、复制与 6 个本地计算工具
├── .github/workflows/deploy.yml # push main 自动构建部署
├── dist/                       # 构建产物（禁止手改，部署目标）
├── index.html / posts.html / archive.html / tools.html / about.html
├── posts/*.html                # 文章独立页
├── tools/*.html                # 工具独立页
├── rss.xml / sitemap.xml / robots.txt / favicon.svg
└── blog-standalone.html        # 历史单文件备份，不纳入构建
```

## front matter 规范（v1.1）

每篇文章开头必须包含 `---` 包裹的 front matter。必填字段：`title`、`date`、`category`、`section`、`tags`、`excerpt`；可选字段：`series`、`draft`（默认 false）。

| 字段 | 必填 | 格式与约束 |
| --- | --- | --- |
| `title` | 是 | 8–24 字，站内唯一 |
| `date` | 是 | `YYYY-MM-DD` |
| `category` | 是 | 仅「专业技术」/「业余爱好」 |
| `section` | 是 | 须属于对应大类下的固定栏目 |
| `tags` | 是 | 数组形式，2–4 个受控词表标签 |
| `excerpt` | 是 | 40–60 字陈述句，用于摘要与 RSS |
| `series` | 否 | 可留空 |
| `draft` | 否 | `true` 时不进入任何产物 |

一级分类与固定栏目：

- **专业技术**：电子技术、单片机与嵌入式、仿真与计算、编程语言、建站与网页
- **业余爱好**：旅行游记、摄影与近摄、读书与观影、科技史与历史

构建脚本兼容 PRD v1.0 的别名 `subcategory → section`、`summary → excerpt`，并在校验时归一；`category` 或 `section` 非法时报错并以非零码退出。

标准示例（与 `about.html`、构建脚本校验一致）：

```yaml
---
title: 电阻色环识读：五环读数与误差速查
date: 2026-12-26
category: 专业技术
section: 电子技术
series:
tags: [电阻, 色环, 误差]
excerpt: 从色环位置判定四环与五环，逐环换算有效数字、倍率与误差档，附标准色码表与三组手算核对示例。
draft: false
---

正文用 Markdown 写。
```

## 新增一篇文章

1. 在 `content/posts/` 新建 `YYYY-MM-DD-英文短名.md`，例如 `2026-12-27-rc-step-response.md`；文件名日期之后的英文短名即文章页 URL（`posts/{英文短名}.html`）。
2. 填写 front matter 与正文，正文支持标题、段落、表格、列表、行内代码、代码块、粗体、斜体、链接、引用、水平线以及 `<sub>` / `<sup>`；构建脚本会转义 HTML，不执行 Markdown 中的任意代码。
3. 本地构建与校验：运行 `node build.js`，打开 `dist/index.html`、`dist/posts.html` 与 `dist/posts/{英文短名}.html` 检查；连续运行两次结果应完全一致。
4. 提交并推送：`git add . && git commit -m "新增文章：标题" && git push origin main`。
5. 在 GitHub 仓库 Actions 页查看构建与部署状态，约数分钟后线上文章列表、归档、RSS 与 sitemap 同步更新。

## 本地预览与校验

需要 Node.js 20 或更高版本，无需安装任何依赖：

```bash
node build.js
```

产物全部在 `dist/`。可直接双击 `dist/index.html` 预览，或用任意静态文件服务器打开 `dist/`。校验要点：

- `dist/rss.xml` 的 `<item>` 数量等于已发布文章数；
- `dist/sitemap.xml` 中每个 URL 均对应 `dist/` 下的真实文件；
- 5 个既有页面的 `description` 互不相同，页面 title 与品牌名统一为「lilingbo 的个人空间」；
- 6 个工具页手算用例与页面显示一致，非法输入不出现 NaN。

## 常见问题与排错

- **报错「非法 category」或「非法 section」**：字段取值必须落在上面的两级分类枚举内，大小写与全角符号需完全一致。
- **新文章没有出现在列表里**：检查 `draft: true` 是否未改回 `false`，或文件名是否为 `YYYY-MM-DD-英文短名.md`。
- **push 后 10 分钟仍未更新**：到仓库 Actions 页查看部署工作流是否成功；`deploy-pages` 需要仓库 Pages 设置使用 GitHub Actions 作为来源。
- **RSS 或 sitemap 与文章不一致**：先本地重跑 `node build.js`，再提交生成的产物；不要手工编辑生成文件。
- **工具页样式异常**：确认 `assets/style.css` 与 `assets/app.js` 已随构建复制到 `dist/assets/`。

## 产物与订阅

`dist/` 由构建脚本生成，禁止手工修改；文章的唯一事实来源是 `content/posts/*.md`，元数据唯一来源是 front matter，列表、归档、首页、RSS 与 sitemap 同源生成。

RSS 订阅地址：https://lilingbo721.github.io/rss.xml
