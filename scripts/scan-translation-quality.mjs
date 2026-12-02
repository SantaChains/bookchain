#!/usr/bin/env node
/**
 * 译文质量扫描（内容层）：文风、术语、时效性、重复、残留。
 * 只读，不修改文件。输出问题清单供人工判断。
 * 用法：node scripts/scan-translation-quality.mjs [文件名片段 ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'public/docs/jai');

// 每条规则：[名称, 正则, 说明]
const RULES = [
  ['时效-2029', /2029\s*年|Jan 2029|2029/gi, '上游笔误（写作时 2026），应加译者注或改 2026'],
  ['时效-旧beta', /beta\s*0\.0\.|beta\s*0\.1\.|beta\s*0\.2\.0[0-2]\d/gi, '旧版本号，需与 92A 现状章交叉核对'],
  ['单位-Mb', /\b\d+\s*Mb\b/g, 'Mb 应为 MB（兆字节）'],
  ['大小写-MacOs', /MacOs/g, '应为 macOS'],
  ['大小写-Window', /\bWindow\b(?!\s*s)/g, 'Windows 漏 s'],
  ['机翻-被字句', /被[^。；\n]{1,20}所[^。；\n]{1,20}/g, '中文冗长「被…所…」', 2],
  ['机翻-使其能够', /(使|让)[^。；\n]{1,15}能够/g, '可简化为「使…能」', 2],
  ['机翻-进行了一个', /进行了[^。；\n]{0,10}的/g, '名词化冗余', 2],
  ['重复-流畅顺畅', /流畅、顺畅|愉悦.{0,6}愉悦/g, '同义重复', 2],
  ['重复-该该', /该[^。；\n]{0,8}该/g, '连续「该」指代不清', 2],
  ['标点-半角括号', /[\u4e00-\u9fa5]\([^)]{1,30}\)[\u4e00-\u9fa5]/g, '中文夹半角括号', 3],
  ['标点-空格逗号', /[\u4e00-\u9fa5]\s,\s[\u4e00-\u9fa5]/g, '中文语境半角逗号', 3],
  ['残留-英文段落', /^[A-Za-z][A-Za-z ,.'\-]{60,}$/gm, '整行英文未译', 2],
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md') && e.name !== '_meta.json') out.push(p);
  }
  return out;
}

let files = walk(DOCS);
const args = process.argv.slice(2);
if (args.length) files = files.filter((f) => args.some((a) => f.includes(a)));

const counts = new Map();
const samples = new Map();
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const [name, re, note, minHits = 1] of RULES) {
    const hits = text.match(re) || [];
    if (hits.length < minHits) continue;
    counts.set(name, (counts.get(name) || 0) + hits.length);
    if (!samples.has(name)) samples.set(name, []);
    const rel = path.relative(ROOT, file).split(path.sep).join('/');
    samples.get(name).push({ rel, hits: hits.slice(0, 3).map((h) => h.replace(/\n/g, ' ')) });
  }
}

console.log('=== 译文质量扫描（只读） ===\n');
for (const [name, re, note] of RULES) {
  const n = counts.get(name) || 0;
  if (!n) continue;
  console.log(`${name}: ${n} 处 — ${note}`);
  for (const s of (samples.get(name) || []).slice(0, 4)) {
    console.log(`   ${s.rel}: ${s.hits.join(' | ')}`);
  }
}
console.log(`\n扫描 ${files.length} 个文件。`);
