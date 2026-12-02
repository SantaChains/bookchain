#!/usr/bin/env node
/**
 * 译后 QA：对比 git HEAD 原文与工作区译文的结构一致性。
 * 中文译文无法逐字比对，用可判定的结构信号抓「漏译/编造/截断」：
 *   - 标题层级序列（H1/H2/H3）与编号前缀（1.1、1.2.1）
 *   - 代码块围栏数量
 *   - 文件体积比（中文通常比英文小 5–25%，差异过大告警）
 *
 * 用法：
 *   node scripts/qa-translation.mjs              # 检查全部已翻译文件
 *   node scripts/qa-translation.mjs --reset <相对路径>  # 还原单个文件并清除进度（重译用）
 * 相对路径形如 public/docs/jai/00-preface/00A_Preface.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROGRESS_FILE = path.join(ROOT, '.translate-progress.json');

// 译后允许的结构性增强：英文原文无 H1/H2 的片段式章节，翻译后补 H1 以利导航。
// 这些文件的标题层级序列与英文不同是有意为之，不是翻译错误。
const ALLOWED_ENHANCE = new Set([
  'public/docs/jai/03-data/19C_Get_console_input.md',
  'public/docs/jai/09-primer/90A_Data-oriented_structures.md',
  'public/docs/jai/09-primer/90B_Reflection_and_RTTI.md',
  'public/docs/jai/09-primer/90C_Code_refactoring.md',
  'public/docs/jai/09-primer/90D_Other_cool_stuff.md',
  'public/docs/jai/10-roadmap/92A_Status_2026-12.md',  // 手写现状章，按 2026-12 搜索更新，结构与原始 English 不符属有意增强
]);

function originalText(rel) {
  try { return execFileSync('git', ['show', `HEAD:${rel}`], { cwd: ROOT, encoding: 'utf8' }); }
  catch { return null; }
}

function structure(text) {
  const lines = text.split(/\r?\n/);
  const headings = [];
  for (const line of lines) {
    const m = line.match(/^(#{1,3})\s+(.+)$/);
    if (!m) continue;
    const label = m[2].replace(/\*+/g, '').trim();
    const numbered = label.match(/^\d+(?:\.\d+)*/)?.[0] ?? '';
    headings.push({ level: m[1].length, numbered });
  }
  const fences = lines.filter((l) => /^```/.test(l)).length;
  return { headings, fences };
}

function loadProgress() {
  try { return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8')); }
  catch { return { done: {} }; }
}

function resetOne(rel) {
  execFileSync('git', ['checkout', '--', rel], { cwd: ROOT, stdio: 'inherit' });
  const p = loadProgress();
  delete p.done[rel.split('/').join('\\')];
  delete p.done[rel];
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(p, null, 2));
  console.log(`已还原并清除进度：${rel}`);
}

function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === '--reset' && argv[1]) { resetOne(argv[1]); return; }
  if (argv[0] && argv[0] !== '--reset') {
    console.error(`未知参数：${argv[0]}`);
    process.exit(2);
  }

  const progress = loadProgress();
  const files = Object.keys(progress.done).map((k) => k.split('\\').join('/'));
  if (!files.length) { console.log('进度文件为空，没有可检查的译文。'); return; }

  let fail = 0;
  let warn = 0;
  for (const rel of files) {
    const original = originalText(rel);
    if (original === null) { console.log(`? ${rel} — 原文不在 git HEAD，跳过`); continue; }
    const translated = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const a = structure(original);
    const b = structure(translated);
    const levelA = a.headings.map((h) => h.level).join(',');
    const levelB = b.headings.map((h) => h.level).join(',');
    const numA = a.headings.map((h) => h.numbered).filter(Boolean).join(',');
    const numB = b.headings.map((h) => h.numbered).filter(Boolean).join(',');
    const ratio = original.length ? translated.length / original.length : 1;
    const ghost = /^# Jai 编程语言教程$/m.test(translated) && !/^# Jai 编程语言教程$/m.test(original);
    const issues = [];
    if (ghost) issues.push('含幽灵标题「# Jai 编程语言教程」（小块幻觉，需删除）');
    if (!ALLOWED_ENHANCE.has(rel)) {
      if (levelA !== levelB) issues.push(`标题层级 ${a.headings.length}→${b.headings.length}（序列不符）`);
      if (numA !== numB) issues.push(`编号前缀 ${numA || '无'}→${numB || '无'}`);
    }
    if (a.fences !== b.fences) issues.push(`代码围栏 ${a.fences}→${b.fences}（无语言标记围栏易被吞）`);
    // 中文比英文字符少很多，0.25~1.6 才是合理区间；0.3 左右属正常
    if (ratio < 0.25 || ratio > 1.6) issues.push(`体积比 ${ratio.toFixed(2)}（疑似漏译/扩写）`);
    if (issues.length) {
      const hard = ghost || levelA !== levelB || numA !== numB || a.fences !== b.fences;
      hard ? fail++ : warn++;
      console.log(`${hard ? '✗' : '!'} ${rel}\n    ${issues.join('；')}`);
    }
  }
  console.log(`\n检查 ${files.length} 个文件：${fail} 个结构不符，${warn} 个体积告警。`);
  if (fail) process.exitCode = 1;
}

main();
