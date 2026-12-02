# bookchain（原 beat-ai 框架的复用骨架）

[![Discussions](https://img.shields.io/github/discussions/SantaChains/bookchain?logo=github&label=Discussions)](https://github.com/SantaChains/bookchain/discussions)
[![License status](https://img.shields.io/badge/license-upstream%20no--license-orange)](NOTICE)

> fork 自 [origin-brain/beat-ai](https://github.com/origin-brain/beat-ai)（[beatai.org](https://beatai.org)），
> 已剥离全部站点内容，保留「markdown 文章 → 按规则自动分组、排序、排版」的最小架构。
> 归属与许可证状态见 [NOTICE](NOTICE)。

一句话：**往 `public/docs/<书目录>/` 里丢 markdown，其余全自动。**

- React 站（SPA）：dev server 与静态构建，文章目录自动生成
- mdbook 静态站：同一份内容、同一套规则，产出 `SUMMARY.md` 并调用 mdbook 构建

## 快速开始

```bash
npm install --legacy-peer-deps   # react-scripts 5 与 TS5 存在 peer 冲突，必须带此参数
npm start                        # prestart 自动生成 _meta.json，然后起 dev server
npm run mdbook:build             # 生成 mdbook/src + SUMMARY.md，并调 mdbook build
```

mdbook CLI 需要单独安装：`scoop install mdbook`。静态产物在 `mdbook/book/`。

## 添加一本书（三步）

1. `src/content/site.json` 的 `books` 里加一项：

   ```json
   {
     "id": "my-book",
     "slug": "my-book",
     "docsDir": "my-book",
     "title": "我的书",
     "description": "描述",
     "metaFile": "/docs/my-book/_meta.json",
     "defaultEntry": "intro",
     "grouping": "tree",
     "rootSectionTitle": "开始"
   }
   ```

2. 在 `public/docs/my-book/` 丢 markdown（可放子目录）。
3. 跑 `npm run index`（dev/build 前也会自动跑）。

挂到合集：把书 id 加进 `collections[].bookIds`，URL 自动变成
`<collection.basePath>/<book.slug>/...`；不挂合集则直接 `/<book.slug>/...`。
根路径落地页由 `site.json` 的 `homePath` 声明（可直接指向一篇文章）。

## 从外部仓库导入（去重合并示例：Jai 双书合一）

`scripts/imports/jai.json` 演示了完整能力——把两个来源不同的仓库合并成
一本书：

| 来源 | 处理方式 |
|---|---|
| [The Way to Jai](https://github.com/Ivo-Balbaert/The_Way_to_Jai) 全部 60 篇 | `dir` 来源：按文件名正则重排进 9 个逻辑小节（`sections`），注入 `section` 中文标题，图片/附件本地化，跨章 `.md` 链接（相对路径与 GitHub URL 两种形式）自动改写为站内路由 |
| [JaiPrimer](https://github.com/BSVino/JaiPrimer) 14 章大文件 | `split` 来源：按 setext 标题切章后**只保留 4 个两书不重叠的独有章节**（数据导向结构 / 反射与 RTTI / 代码重构 / 其他亮点），落 `09-primer/` |
| JaiPrimer 的 Planned / Not planned / Proposed 三章 | `split-merge` 来源：三章合一篇《Jai 语言路线图》，落 `10-roadmap/` |
| 本站撰写的《Jai 语言现状（2026-12）》 | `file` 来源：`scripts/imports/assets/` 下的手写文档 |

**去重判据**：两书主题重叠的 7 章（简介、类型系统、编译期执行、构建流程、
多态过程、内存管理、导语）保留 The Way to Jai 的教程版（更完整、带练习），
剔除 Primer 的概述版；Primer 独有的 4 章全部保留。改 `jai.json` 重跑
`node scripts/import-book.mjs --only jai` 即可调整取舍。

之后接入与 Jai 平级的新语言学习文档：`scripts/imports/` 加一个配置 +
`site.json` 加一本书（或合集），导入器与两个投影自动生效。

## 排版与分组规则

每本书两个旋钮（写在 site.json 的书条目上）：

| 字段 | 取值 | 行为 |
|---|---|---|
| `grouping` | `tree`（默认） | 子目录 = 章节，根目录散篇进「开始」章节并排最前 |
| | `date` | 按月分组（「YYYY 年 M 月」），适合归档/新闻流 |
| `sort` | `filename`（默认） | 章节内按文件名 |
| | `date-desc` | 章节内按日期倒序 |

每篇文章的 frontmatter（全部可选，缺失走兜底）：

| 字段 | 缺失时的兜底 |
|---|---|
| `title` | 首个 H1 → 文件名 |
| `date` | 路径中的 YYYY-MM-DD → 文件 mtime |
| `excerpt` | 正文首个非空段落（自动剥 markdown 语法、跳过标题行） |
| `tags` | `[]` |
| `order` | 不参与排序；给了则数值小的排前面（优先于 sort） |
| `section` | 覆盖所在章节的显示标题（仅 tree 分组） |
| `draft: true` | 从目录中剔除 |

规则引擎只有一个实现（`scripts/lib/content-scan.mjs`），SPA 与 mdbook
两个投影共用，目录结构永远一致。

## 两个投影

| 投影 | 命令 | 输入 | 输出 |
|---|---|---|---|
| SPA | `npm run index`（start/build 自动） | site.json + public/docs | `public/docs/<docsDir>/_meta.json`（运行时 fetch） |
| mdbook | `npm run mdbook` | 同一份输入 | `mdbook/src/SUMMARY.md` + 剥离 frontmatter 的内容拷贝 |

`mdbook/book.toml` 首次生成后是手写文件，脚本不会覆盖；`mdbook/src/`
每次全量重建。

## 待办占位（TODO(SantaChains)）

- [ ] **内容中文化翻译**：上游两书为英文原文；翻译完成后再提交 `.github/workflows/pages.yml`（当前留本地未提交，push main 不会触发部署）触发 Pages 自动部署
- [ ] 首次部署后在仓库 Settings → Pages 将 Source 设为 `gh-pages` 分支 (root)
- [ ] `src/utils/siteConfig.js`：换成正式域名（当前指向 santachains.github.io/bookchain 占位）
- [ ] giscus 评论配置（需在自己仓库安装 giscus App）
- [ ] LICENSE：上游无许可证，公开发布前需取得授权（见 NOTICE）

## 致谢与第三方内容

本站收录的学习文档来自以下项目，感谢原作者：

| 内容 | 来源 | 许可证 |
|---|---|---|
| [The Way to Jai](https://github.com/Ivo-Balbaert/The_Way_to_Jai) | Ivo Balbaert | Apache-2.0 |
| [JaiPrimer](https://github.com/BSVino/JaiPrimer) | BSVino (VinoBS) | 未附带许可证（对接授权中，见 NOTICE） |
| 站点框架 | [origin-brain/beat-ai](https://github.com/origin-brain/beat-ai)（beatai.org） | 未附带许可证（见 NOTICE） |
| 静态站构建 | [mdbook](https://github.com/rust-lang/mdbook) + [catppuccin/mdBook](https://github.com/catppuccin/mdBook) | MPL-2.0 / MIT |

完整归属与许可证状态见 [NOTICE](NOTICE)。内容导入均为格式转换，
未修改正文；新增外部学习文档时在 `scripts/imports/` 加一个配置文件，
`node scripts/import-book.mjs` 即可接入（规则引擎与两个投影自动生效）。

## 架构地图

```
src/content/site.json            ← 唯一的手写注册表（书/合集/导航/首页路径）
public/docs/<docsDir>/*.md       ← 唯一的内容输入（外部文档经 import-book 导入）
scripts/imports/<slug>.json      ← 外部学习文档的导入配置（每仓库一份）
scripts/import-book.mjs          ← 外部仓库 → public/docs（拷贝/切分/图片本地化）
scripts/lib/content-scan.mjs     ← 规则引擎（扫描/frontmatter/分组/兜底）
scripts/build-index.mjs          → SPA 的 _meta.json
scripts/build-mdbook.mjs         → mdbook 的 SUMMARY.md + 内容拷贝
src/components/docs/             ← 文章渲染引擎（布局/侧栏/TOC/分页），无需改动
```
