# bookchain 本地翻译工作流

单源英文书 → 本地 Qwen3-8B 逐块翻译 → 中文书。全流程离线、断点续跑、可验证。

## 一键流程

```bash
# ① 终端 A：启动本地模型（Ctrl+C 停止）
bash scripts/serve-llama.sh

# ② 终端 B：确认服务活着
curl http://127.0.0.1:8080/health   # => {"status":"ok"}

# ③ 先看翻译计划（默认 dry-run，不写文件）
npm run translate

# ④ 正式翻译（唯一会写文件的开关）
npm run translate:run

# ⑤ 译后结构 QA（标题层级/编号/围栏/幽灵行）
npm run translate:qa

# ⑥ 清理小块幻觉出的幽灵标题行
npm run translate:fix

# ⑦ 内容层质量审查（文风/术语/时效/机翻腔）
npm run translate:scan        # 只读扫描，输出问题清单
npm run translate:polish      # dry-run 看将修什么；确认后 --run
npm run translate:audit       # 代码块指纹对账（防漏码）

# ⑧ 重建 SPA 索引 + mdbook（翻译完成后必做）
npm run index && npm run mdbook
```

## 关键设计（勿改）

| 项 | 值 | 原因 |
|---|---|---|
| 分块 | 3000 字符/块，按标题切 | 尾部保留上下文，避免超上下文 |
| 关闭思考 | `chat_template_kwargs: {enable_thinking: false}` | Qwen3 默认把 token 全烧在 `reasoning_content`，译文为空 |
| 术语表 | 脚本内 `GLOSSARY` 常量锁定 | 保证 Jai 术语前后一致 |
| 原子写 | 整篇译完才写盘 | 中途失败不留半篇；进度文件断点续跑 |
| 空译文保护 | 译文为空直接抛错 | 防止写空文件 |
| 代码块 | 原样保留（含 `#if`/`#include` 等 Jai 指令） | 代码不可翻译 |
| 翻译开关 | 默认 dry-run，`--run` 才写 | 防止误触发覆盖 84 万字符 |

## 三个已知坑（已缓解，仍需 QA 兜底）

1. **小块幻觉**：只有标题/一行的小块，模型偶尔自行编造整节内容或冒出 `# Jai 编程语言教程` 幽灵行。SYSTEM_PROMPT 已加「逐段一一对应」硬规则，`npm run translate:fix` 清理幽灵行。
2. **无语言标记围栏被吞**：原文中裸 ` ``` ` 包裹的英文引用，模型有时当正文翻译并丢掉围栏。`npm run translate:qa` 会报围栏数差异，需人工核对补回。
3. **体积比**：中文字符数约为英文的 30~50%，QA 阈值 0.25~1.6，低于 0.25 才告警。

## 进度与恢复

- `.translate-progress.json`（**不入库**）记录已完成文件与新时间戳。重跑自动跳过。
- 单文件重译：`node scripts/qa-translation.mjs --reset public/docs/jai/<分组>/<文件>.md`，然后 `npm run translate:run`。
- 只翻一个文件：`node scripts/translate-book.mjs --run --only <相对路径>`。

## 环境

- 模型：`D:/Soft/SCOOP/persist/llama.cpp/models/Qwen3-8B-Q4_K_M.gguf`（scoop 管理，约 5GB）
- 端点：`http://127.0.0.1:8080/v1/chat/completions`，OpenAI 兼容
- 可覆盖：`LLAMA_MODEL_PATH` / `LLAMA_PORT` / `LLAMA_CTX` / `LLAMA_NGL`；脚本侧 `LLAMA_API_URL` / `LLAMA_MODEL`
- 实测速度：RTX 4060 8GB，约 47 tok/s，全量 66 文件约 2~3 小时（原文约 84 万字符）
