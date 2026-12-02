// 把译文 H1 的中文标题同步到 frontmatter.title，保留编号前缀。
// 翻译脚本只动了正文没动 frontmatter，导致侧边栏仍是英文。
// 用法: node scripts/sync-sidebar-titles.mjs [--run]   (默认 dry-run)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'public', 'docs', 'jai');
const RUN = process.argv.includes('--run');

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

const CJK = /[\u4e00-\u9fa5]/;
let changed = 0;
let skipped = 0;

for (const file of walk(DOCS)) {
  if (!file.endsWith('.md')) continue;
  const text = fs.readFileSync(file, 'utf8');
  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) { skipped += 1; continue; }

  const titleLine = fmMatch[1].split(/\r?\n/).find((l) => /^title:/.test(l));
  if (!titleLine) { skipped += 1; continue; }
  const oldTitle = titleLine.replace(/^title:\s*/, '').trim();

  // 编号前缀: 00A / 01B / 92A 等
  const codeMatch = oldTitle.match(/^(\d{2}[A-Z])\b/);
  const code = codeMatch ? `${codeMatch[1]} ` : '';

  // 找正文第一个 H1（frontmatter 之后）
  const body = text.slice(fmMatch[0].length);
  const h1Line = body.split(/\r?\n/).find((l) => /^#\s+/.test(l));
  if (!h1Line) { skipped += 1; continue; }
  let h1 = h1Line.replace(/^#\s+/, '').trim();

  // 清洗 H1：剥 Markdown 加粗/行内代码、剥各种残余编号，避免双重编号
  h1 = h1.replace(/\*\*/g, '').replace(/`/g, '')
          .replace(/^第\s*\d+\s*章\s*[A-Za-z]?\s*[–—-]?\s*/i, '')
          .replace(/^\d+\s*[A-Za-z]?\s*[–—-]?\s*/, '')
          .trim();

  if (!CJK.test(h1)) { skipped += 1; continue; }

  const newTitle = `${code}${h1}`;
  if (newTitle === oldTitle) { skipped += 1; continue; }

  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  console.log(`${rel}\n  - ${oldTitle}\n  + ${newTitle}`);
  changed += 1;

  if (RUN) {
    const next = text.replace(titleLine, `title: ${newTitle}`);
    fs.writeFileSync(file, next, 'utf8');
  }
}

console.log(`\n${RUN ? '已更新' : '待更新'}: ${changed} 篇, 跳过 ${skipped} 篇`);
if (!RUN && changed > 0) console.log('加 --run 实际写入');
