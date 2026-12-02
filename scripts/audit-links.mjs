// 文章内链对账：检查 markdown 中的站内路由是否指向 meta 中的有效条目。
// 用法: node scripts/audit-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/docs/jai/_meta.json'), 'utf8'));

const validPaths = new Set();
for (const section of meta.sections) {
  for (const item of section.items) {
    validPaths.add(item.path);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

const broken = [];
let checked = 0;
for (const file of walk(path.join(ROOT, 'public/docs/jai'))) {
  if (!file.endsWith('.md')) continue;
  const text = fs.readFileSync(file, 'utf8');
  // 站内路由链接: ](/jai/...) —— 排除图片/静态资源
  for (const m of text.matchAll(/\]\((\/jai\/[^)#\s]+)(?:#[^)]*)?\)/g)) {
    const href = m[1].replace(/\.md$/, '');
    checked += 1;
    if (!validPaths.has(href)) {
      broken.push({ from: path.relative(ROOT, file), href });
    }
  }
}

console.log(`站内文章内链: ${checked} 条, 有效路径 ${validPaths.size} 个, 失联 ${broken.length}`);
for (const b of broken) console.log(`  ${b.from} -> ${b.href}`);
process.exitCode = broken.length > 0 ? 1 : 0;
