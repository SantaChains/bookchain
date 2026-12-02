#!/usr/bin/env node
/**
 * translate-book.mjs — 用本地 llama.cpp 服务翻译文章正文（中文）。
 *
 * 前置：llama-server 已启动（OpenAI 兼容 API）：
 *   llama-server -m D:/Soft/SCOOP/persist/llama.cpp/models/Qwen3-8B-Q4_K_M.gguf \
 *     -ngl 99 -c 12288 --port 8080
 *
 * 用法：
 *   node scripts/translate-book.mjs --dry-run          # 只打印计划
 *   node scripts/translate-book.mjs --only 02A_xxx.md  # 指定文件
 *   node scripts/translate-book.mjs                    # 全量（断点续跑）
 *
 * 设计：
 * - 原地翻译（英文原文可随时由 scripts/import-book.mjs 从上游仓库再生）。
 * - 代码块/frontmatter 键/URL/内联代码一律不动；标题与正文分段送翻。
 * - 术语表锁定，保证全书一致。
 * - 进度记录在 .translate-progress.json，中断后重跑自动跳过已完成文件。
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT, 'public', 'docs', 'jai');
const PROGRESS_FILE = path.join(ROOT, '.translate-progress.json');
const API_URL = process.env.LLAMA_API_URL || 'http://127.0.0.1:8080/v1/chat/completions';
const MODEL = process.env.LLAMA_MODEL || 'local';

const GLOSSARY = `术语表（翻译时严格使用）：
- Jai / Odin / C / LLVM 等语言名不翻译
- proc / struct / enum / module / import / using / defer / context / soa / aos / New / Delete / free 等代码标识符不翻译
- compile-time execution → 编译期执行
- data-oriented design (DOD) → 数据导向设计
- memory management → 内存管理
- allocator → 分配器；TempAllocator → TempAllocator
- polymorphism → 多态；metaprogramming → 元编程
- module → 模块；build → 构建；debug → 调试
- array → 数组；string → 字符串；struct → 结构体`;

const SYSTEM_PROMPT = `你是资深技术文档译者，负责把 Jai 编程语言教程从英文译为简体中文。
规则：
1. 只输出译文，不要解释、不要前言、不要 markdown 代码围栏包裹。
2. 输出必须与输入逐段一一对应：禁止添加、改写、总结、扩写或补充任何原文没有的内容；哪怕输入只有一个标题，也只译该标题。
3. 保留所有 markdown 结构：标题层级、列表、表格、引用、链接 [文本](URL)（URL 不变）、行内代码。
4. 代码块、行内代码、命令、文件名、代码标识符一律原样保留不翻译；代码块内的注释可译为中文。
5. 译文用简洁、专业、面向程序员的中文，专有名词遵循术语表。
6. ${GLOSSARY}`;

const CHUNK_CHARS = 3000; // 每段送翻上限（按字符），避免超出上下文

function parseArgs() {
  const args = { dryRun: true, run: false, only: null };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dry-run') args.dryRun = true;
    if (argv[i] === '--run') { args.run = true; args.dryRun = false; } // 显式确认才写文件
    if (argv[i] === '--only' && argv[i + 1]) { args.only = argv[i + 1]; i += 1; }
  }
  return args;
}

async function listMarkdownFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await listMarkdownFiles(p));
    else if (e.name.endsWith('.md') && e.name !== '_meta.json') out.push(p);
  }
  return out.sort();
}

/** 拆分文件为可独立送翻的块：frontmatter 单独处理，正文按标题分节，超长节再细分段落组。 */
function splitIntoChunks(content) {
  const chunks = [];
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  let rest = content;
  if (fmMatch) {
    chunks.push({ type: 'frontmatter', text: fmMatch[0] });
    rest = content.slice(fmMatch[0].length);
  }
  // 按标题行分节
  const lines = rest.split(/\r?\n/);
  let cur = [];
  let inFence = false;
  const sections = [];
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const isHeading = !inFence && /^#{1,6}\s/.test(line);
    if (isHeading && cur.length) { sections.push(cur); cur = []; }
    cur.push(line);
  }
  if (cur.length) sections.push(cur);

  // 合并过短节、切分过长节
  let buf = [];
  let bufLen = 0;
  for (const sec of sections) {
    const secText = sec.join('\n');
    if (secText.length <= CHUNK_CHARS) {
      if (bufLen + secText.length > CHUNK_CHARS && buf.length) {
        chunks.push({ type: 'body', text: buf.join('\n') });
        buf = []; bufLen = 0;
      }
      buf.push(secText); bufLen += secText.length;
    } else {
      if (buf.length) { chunks.push({ type: 'body', text: buf.join('\n') }); buf = []; bufLen = 0; }
      // 超长节按段落组切
      let sub = []; let subLen = 0;
      for (const line of sec) {
        sub.push(line); subLen += line.length + 1;
        if (subLen >= CHUNK_CHARS && !isInsideFence(sub)) {
          chunks.push({ type: 'body', text: sub.join('\n') });
          sub = []; subLen = 0;
        }
      }
      if (sub.length) chunks.push({ type: 'body', text: sub.join('\n') });
    }
  }
  if (buf.length) chunks.push({ type: 'body', text: buf.join('\n') });
  return chunks;
}

function isInsideFence(lines) {
  let f = false;
  for (const l of lines) if (/^\s*(```|~~~)/.test(l)) f = !f;
  return f;
}

async function callLlm(userContent) {
  const body = {
    model: MODEL,
    stream: false,
    temperature: 0.25,
    // Qwen3 等思考模型：模板级关闭思考，避免 token 烧在 reasoning_content 上
    chat_template_kwargs: { enable_thinking: false },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `把下面的 markdown 译为简体中文（遵守术语表）。直接输出译文：\n\n${userContent}` }
    ]
  };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`LLM API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return json.choices?.[0]?.message?.content?.trim() || '';
}

async function loadProgress() {
  try { return JSON.parse(await fs.readFile(PROGRESS_FILE, 'utf8')); }
  catch { return { done: {} }; }
}

async function main() {
  const args = parseArgs();
  let files = await listMarkdownFiles(DOCS_DIR);
  if (args.only) files = files.filter((f) => f.endsWith(args.only));
  const progress = await loadProgress();

  console.log(`待翻译 ${files.length} 个文件`);
  if (args.dryRun) {
    console.log('（dry-run 模式：只打印计划，不写文件。确认无误后加 --run 开始翻译）');
    for (const f of files) {
      const content = await fs.readFile(f, 'utf8');
      const n = splitIntoChunks(content).filter((c) => c.type === 'body').length;
      console.log(`  ${path.relative(DOCS_DIR, f)} — ${n} 块`);
    }
    return;
  }

  for (const file of files) {
    const rel = path.relative(ROOT, file);
    if (progress.done[rel]) { console.log(`跳过（已完成）：${rel}`); continue; }
    const content = await fs.readFile(file, 'utf8');
    const chunks = splitIntoChunks(content);
    const outParts = [];
    let done = 0;

    for (const chunk of chunks) {
      if (chunk.type === 'frontmatter') {
        // frontmatter：只翻译 title / description / excerpt 的值
        const fm = chunk.text.replace(/^(title|description|excerpt):\s*"(.+)"\s*$/gm, (m, key, val) => {
          if (!/[A-Za-z]/.test(val)) return m; // 已是中文/纯符号
          return `${key}: "${val}"`; // 值的翻译与正文首块一起处理成本高，先原样保留，标题由 _meta 兜底
        });
        outParts.push(fm);
        continue;
      }
      const translated = await callLlm(chunk.text);
      if (!translated) throw new Error(`译文为空（可能 reasoning 抢占 token 或 API 异常），中止以免写入空文件：${rel} 第 ${done + 1} 块`);
      outParts.push(translated);
      done += 1;
      process.stdout.write(`  [${done}/${chunks.length}] ${Math.round(chunk.text.length / 100) / 10}k chars → ok\n`);
    }

    await fs.writeFile(file, outParts.join('\n'), 'utf8');
    progress.done[rel] = { chunks: chunks.length, at: new Date().toISOString() };
    await fs.writeFile(PROGRESS_FILE, JSON.stringify(progress, null, 2));
    console.log(`✓ ${rel}`);
  }
  console.log('全部完成。重建索引：node scripts/build-index.mjs && node scripts/build-mdbook.mjs');
}

main().catch((err) => { console.error(err); process.exit(1); });
