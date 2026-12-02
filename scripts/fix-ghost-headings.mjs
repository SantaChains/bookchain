#!/usr/bin/env node
/**
 * 译后修复：删除模型在小块翻译时幻觉出的「# Jai 编程语言教程」幽灵标题行。
 * 只删精确匹配且原文没有该行的情况，其余一律不动。
 * 用法：node scripts/fix-ghost-headings.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GHOST = /^# Jai 编程语言教程\r?\n?/gm;
const checkOnly = process.argv.includes('--check');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

let fixed = 0;
for (const file of walk(path.join(ROOT, 'public/docs/jai'))) {
  const text = fs.readFileSync(file, 'utf8');
  if (!GHOST.test(text)) continue;
  GHOST.lastIndex = 0;
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  let original = '';
  try { original = execFileSync('git', ['show', `HEAD:${rel}`], { cwd: ROOT, encoding: 'utf8' }); } catch { /* 新文件无原文 */ }
  if (GHOST.test(original)) continue;
  GHOST.lastIndex = 0;
  const count = (text.match(GHOST) || []).length;
  if (checkOnly) console.log(`! ${rel} — ${count} 处幽灵行`);
  else {
    fs.writeFileSync(file, text.replace(GHOST, ''), 'utf8');
    console.log(`✓ ${rel} — 删除 ${count} 处幽灵行`);
    fixed += count;
  }
}
if (!checkOnly) console.log(`共清理 ${fixed} 处。`);
