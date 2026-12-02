# Jai 中文手册 · Pi Agent 上下文

生成时间：2026-12-02。给 Pi Agent 当 Phase 1（时效更新）/ Phase 2（LLM 润色）的工作前导文档。

---

## 0. 环境速查（重要）

| 项 | 值 |
|---|---|
| llama.cpp | scoop build 12918，RTX 4060 8GB，端口 8080 |
| 模型 | Qwen3-8B-Q4_K_M，`--reasoning off`（只输出 content） |
| 端点 | `http://127.0.0.1:8080/v1/chat/completions` |
| auth | 无（之前 `LLAMA_API_KEY=no-key` 环境变量已清除） |
| 项目根 | `d:\Users\JliuPureey\Downloads\gitmine\heartflow\archive\beat-ai` |
| 译文目录 | `public/docs/jai/`（66 篇中文 md，成品） |
| 投影 | `npm run index` → SPA，`npm run mdbook` → mdbook |

**⚠️ 绝对不要跑 `node scripts/import-book.mjs --only jai`**
archive 下的 `The_Way_to_Jai` 和 `JaiPrimer` 源仓库已经被清理，jai.json 里的相对路径 `../../archive/The_Way_to_Jai/book` 指向不存在的目录。
跑 import 会直接失败。译文已经导入好，后续所有改动只在 `public/docs/jai/` 下的 md 文件上。

---

## 1. 搜索发现（2026-12-02 核对）

### 1.1 《Order of the Sinking Star》—— 10 月已发售

| 事实 | 来源 |
|---|---|
| Steam 10/8-9 发售，PC（Steam / Steam Deck） | Steam 商店 `https://store.steampowered.com/app/499170/`，PLAYISM 10/29 新闻确认 |
| Switch 2 / PS5 10/29 发售 | PLAYISM 日本发行、Order of the Sinking Star 官网 10/5 global release schedule |
| 标价 $30，无微交易 | GamesBeat 10/13 Blow 专访 |
| 开发超 10 年，团队 ~10 人，1500+ 解谜 | GamesBeat 10/13 |

### 1.2 Jai 引擎开源—— **未兑现**

- Thekla 2025/12 发行公告：「**not too long after game releases, we will give out the engine for free as an open-source project**」
- 游戏 10 月已发，截至 2026-12-02 搜索不到任何 Jai 引擎开源仓库/公告
- Jai 编译器仍封闭 beta，无公开下载（CodeArchaeology Nov 2026 记录）

### 1.3 Jai 编译器版本

- 上一个已知公开版本：**0.2.026（Beta），2026-02-21**（CodeArchaeology / 社区 Wiki）
- 2026 年无更新版本号公开
- 封闭 beta 用户通过 Discord / 邀请码访问（mrphilgames 2026-03）

### 1.4 The Way to Jai upstream 活跃度

- Ivo Balbaert 仓库最近 8 天有 commit（RepositoryStats：518 commits total）
- **注意**：本地 archive/The_Way_to_Jai 已丢失，无法 git pull 对比 upstream 新增
- 如需对比，克隆 `https://github.com/Ivo-Balbaert/The_Way_to_Jai` 到临时目录

---

## 2. Phase 1 任务清单：更新 92A 现状章

文件：`public/docs/jai/10-roadmap/92A_Status_2026-12.md`

**需要改的条目：**

| 原文 | 改 |
|---|---|
| 「《Order of the Sinking Star》计划 **2026 年内在 Windows 平台发售**」 | 「《沉星之序》已于 **2026 年 10 月 8-9 日**在 Steam / Steam Deck 发售，10 月 29 日 Switch 2 / PS5 发售（PLAYISM 日本发行）。标价 $30，无微交易。」 |
| 「游戏发售后「不久」将以开源项目形式免费放出 Jai 引擎」 | 加：「截至 2026 年 12 月，开源承诺尚未兑现，无公开仓库。需持续关注 Thekla / Jonathan Blow 后续公告。」 |
| 「版本：beta 0.2.026」保持，加一句：「2026 年无公开新版本号发布。」 |

**可以加的新内容：**
- 社区资源汇总（mrphilgames 推荐 + 自搜索补充）：
  - Jai Community Library Wiki：`https://github.com/Jai-Community/Jai-Community-Library/wiki`
  - awesome-jai：`https://github.com/Jai-Community/awesome-jai`
  - r/Jai：`https://www.reddit.com/r/Jai/`
  - Jonathan Blow Twitch / YouTube：`https://www.twitch.tv/j_blow` / `https://www.youtube.com/@jblow888`
  - Smari McCarthy 《Four Years of Jai》2024-12 社区好评文

---

## 3. Phase 2 任务清单：LLM 译后润色

### 3.1 调用配置

```python
import requests
url = "http://127.0.0.1:8080/v1/chat/completions"
headers = {"Content-Type": "application/json"}
body = {
    "model": "local",
    "messages": [...],   # system + user，messages 只能 role ∈ {system, user, assistant, tool}
    "max_tokens": 2048,
    "temperature": 0
}
```

**必须加** `--reasoning off` 启动参数（已验证生效）——否则 content 为空全进 reasoning_content。

### 3.2 工作原则

1. **保留原文结构**：标题层级、列表、表格、引用、行内代码、链接 URL
2. **保护不可译片段**：代码块（``` ... ```）、URL、`#import` / `proc` / `struct` 等标识符、文件名、命令行参数
3. **术语表锁定**（与 translate-book.mjs 同一份）：
   - compile-time execution → 编译期执行
   - data-oriented design (DOD) → 数据导向设计
   - allocator → 分配器
   - polymorphism → 多态；metaprogramming → 元编程
   - Jai / Odin / C / LLVM / proc / struct / enum / module / context / soa / aos / New / Delete / free → 不译
4. **历史快照标注**：正文中的 beta 0.1.x（2022）等版本号属教程写作时快照，保留原文不动
5. **文件范围**：全部 66 个 md，但优先**非译者注文件**；已经 Phase 0 加了译者注的 02A/31A 先跳过

### 3.3 需要优先扫描的文件

| 文件 | 已知问题 |
|---|---|
| 92A_Status_2026-12.md | Phase 1 改完再润色 |
| 02A_Setting_up_a_Jai_Development_Environment.md | Phase 0 加译者注后再扫一遍整体 |
| 31A_Working_with_threads.md | 同上 |
| 00-preface/ 三篇 | 机翻腔概率最高（长文） |
| 05-advanced/ 九篇 | 元编程/多态/上下文等术语密集，需核对 |

### 3.4 输出格式

润色后的 md 必须保持原始 frontmatter + markdown 结构。直接覆盖 `public/docs/jai/<relpath>.md`。

---

## 4. 已完成改动（Phase 0）

不要重复改这些：
- 4 个 frontmatter title 去掉末尾句号（34A/35A/36A/37A）
- 3 处 beta 版本号加译者注（02A 两处 + 31A 一处）
- 7 个文件 frontmatter/H1 修复（01B/19C/19D/90A-90D）
- qa-translation.mjs 加 ALLOWED_ENHANCE 白名单
- scan-translation-quality.mjs 删 4 条假报规则
- serve-llama.sh 加 `--reasoning off`

审计链：links 0 失联 / assets 0 缺失 / QA 0 fail / scan 只剩时效提醒。

---

## 5. 安全边界总结

✅ 可以改：`public/docs/jai/**/*.md`、`scripts/*.mjs`（译后脚本）
❌ 不要跑：`node scripts/import-book.mjs`（源仓库丢失）
❌ 不要碰：`archive/The_Way_to_Jai`、`archive/JaiPrimer`（已丢失，不要克隆到 archive/ 下除非明确需要）
❌ 不要设置：`LLAMA_API_KEY` User 环境变量（会导致 llama-server 开 key 验证）
