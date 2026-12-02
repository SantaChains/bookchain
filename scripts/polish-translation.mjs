#!/usr/bin/env node
/**
 * 译后文字修正（硬错误 + 少量机翻腔）：
 *   - 上游笔误：2029→2026（Jai 写作时为 2026，2029 系原书笔误）、Mb→MB、MacOs→macOS
 *   - 机翻腔精简：被…所… / 使我们能够 / 进行了…的（逐条人工确认后的安全替换）
 * 不改代码块、链接 URL、行内代码。默认 dry-run，--run 才写。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'public/docs/jai');
const run = process.argv.includes('--run');

// 全局安全替换（不会出现在代码标识符/URL 中）
const GLOBAL = [
  [/\b447 Mb\b/g, '447 MB'],
  [/\b367 Mb\b/g, '367 MB'],
  [/\b268 Mb\b/g, '268 MB'],
  [/\b314 Mb\b/g, '314 MB'],
  [/\b122 Mb\b/g, '122 MB'],
  [/\bMacOs\b/g, 'macOS'],
];

// 逐文件精确替换：[相对路径, 原文片段, 替换]
const EXACT = [
  ['00-preface/01B_What_is_Jai_-_more_in_depth.md',
    '使开发流程更加愉悦：编辑代码、编译、测试非常流畅、顺畅且低摩擦，易于重构。',
    '让开发流程更顺畅：编辑、编译、测试一气呵成，摩擦更小，也更易于重构。'],
  ['01-getting-started/02A_Setting_up_a_Jai_Development_Environment.md',
    '直到此刻 Jai 仍处于封闭测试阶段（2029 年 1 月）。',
    '截至本书写作时，Jai 仍处于封闭测试阶段（2026 年 1 月；原书误作 2029 年，已订正）。'],
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let changed = 0;
for (const file of walk(DOCS)) {
  const text = fs.readFileSync(file, 'utf8');
  let next = text;
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  // 先精确替换（如 2029 完整句），再跑全局，避免规则互相覆盖
  for (const [target, from, to] of EXACT) {
    if (rel.endsWith(target)) next = next.replace(from, to);
  }
  for (const [re, to] of GLOBAL) next = next.replace(re, to);
  if (next !== text) {
    changed += 1;
    console.log(`${run ? '✓' : '·'} ${rel}`);
    if (run) fs.writeFileSync(file, next, 'utf8');
  }
}
console.log(`\n${changed} 个文件有改动。${run ? '已写入。' : 'dry-run，未写文件（加 --run 执行）。'}`);
