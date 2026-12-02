#!/usr/bin/env node
/**
 * 代码块对账（精确版）：只检查带语言标记的围栏块（```jai / ```c / ```cpp ...），
 * 裸围栏是英文引用，会被正常翻译，不参与对账。
 * 指纹 = 块内代码行（排除注释/纯英文散文），取最长 2 行；译文含任一行即视为保留。
 * 用法：node scripts/audit-code-blocks.mjs [文件名片段 ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function blocks(text) {
  const lines = text.split(/\r?\n/);
  const out = [];
  let cur = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!cur) {
      const m = line.match(/^```(\S.*)$/); // 开围栏：```jai / ```c
      if (m) cur = { lang: m[1].trim(), start: i + 1, lines: [] };
    } else if (/^```\s*$/.test(line)) { // 闭围栏：裸 ```
      out.push(cur);
      cur = null;
    } else if (cur) {
      cur.lines.push(line);
    }
  }
  return out;
}

function fingerprint(block) {
  return block.lines.map((l) => {
    // 注释按规则可译，剥离 // 与 /* */ 后再比对代码本体
    let s = l.trim();
    const idx = s.indexOf('//');
    if (idx >= 0) s = s.slice(0, idx).trim();
    if (/^\/\*/.test(s)) s = '';
    return s;
  })
    .filter((l) => {
      if (l.length < 8) return false;
      if (/^(#import|#include|#define)/.test(l)) return false;
      // 代码特征：:: / := / ; / { / } / 括号调用 / 数字常量
      return /::|:=|[;{}()]|\d/.test(l) && !/^[A-Za-z][A-Za-z ]{20,}$/.test(l);
    })
    .sort((a, b) => b.length - a.length)
    .slice(0, 2);
}

const progress = JSON.parse(fs.readFileSync(path.join(ROOT, '.translate-progress.json'), 'utf8'));
let files = Object.keys(progress.done).map((k) => k.split('\\').join('/'));
const args = process.argv.slice(2);
if (args.length) files = files.filter((f) => args.some((a) => f.includes(a)));

let totalMissing = 0;
for (const rel of files) {
  const original = execFileSync('git', ['show', `HEAD:${rel}`], { cwd: ROOT, encoding: 'utf8' });
  const translated = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const all = blocks(original);
  const missing = [];
  for (const [i, b] of all.entries()) {
    const fp = fingerprint(b);
    if (!fp.length) continue;
    if (!fp.some((line) => translated.includes(line))) {
      missing.push({ i, start: b.start, fp: fp[0].slice(0, 80) });
    }
  }
  if (missing.length) {
    totalMissing += missing.length;
    console.log(`✗ ${rel} — 带语言标记块 ${all.length}，疑似缺失 ${missing.length}`);
    for (const m of missing) console.log(`    块${m.i + 1} 原行${m.start}: ${m.fp}`);
  }
}
console.log(`\n合计疑似缺失 ${totalMissing} 个代码块。`);
