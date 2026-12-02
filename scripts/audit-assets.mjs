// 静态资源对账：检查 SPA 与 mdbook 两侧的图片引用是否都有对应文件。
// 用法: node scripts/audit-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'public', 'docs', 'jai');
const MDBOOK_SRC = path.join(ROOT, 'mdbook', 'src', 'jai');
const IMG_DIR = path.join(ROOT, 'public', 'docs', 'jai', 'images');

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

let failures = 0;
let checked = 0;

// SPA 侧：/docs/jai/images/xxx → public/docs/jai/images/xxx
const spaRefs = new Set();
for (const file of walk(DOCS)) {
  if (!file.endsWith('.md')) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/\]\((\/docs\/jai\/images\/[^)#]+)/g)) {
    spaRefs.add(m[1]);
  }
}
for (const ref of spaRefs) {
  checked += 1;
  const target = path.join(ROOT, 'public', ref);
  if (!fs.existsSync(target)) {
    console.log(`SPA MISSING: ${ref}  (referenced in ${path.relative(ROOT, file) || '?'})`);
    failures += 1;
  }
}

// mdbook 侧：../images/xxx → mdbook/src/images/xxx（构建脚本拷贝）
const mdRefs = new Set();
for (const file of walk(MDBOOK_SRC)) {
  if (!file.endsWith('.md')) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/\]\((\.\.\/images\/[^)#]+)/g)) {
    mdRefs.add({ ref: m[1], from: file });
  }
}
for (const { ref, from } of mdRefs) {
  checked += 1;
  const target = path.resolve(path.dirname(from), ref);
  if (!fs.existsSync(target)) {
    console.log(`MDBOOK MISSING: ${ref} (from ${path.relative(ROOT, from)})`);
    failures += 1;
  }
}

// 反向：images 目录里存在但没有任何文章引用的孤儿资源
const assets = walk(IMG_DIR).map((f) => path.basename(f));
const referenced = new Set([
  ...[...spaRefs].map((r) => path.basename(r)),
  ...[...mdRefs].map((r) => path.basename(r.ref))
]);
const orphans = assets.filter((a) => !referenced.has(a));

console.log(`\n引用检查: ${checked} 条, 缺失 ${failures}`);
console.log(`images 目录: ${assets.length} 个文件, 孤儿 ${orphans.length}`);
if (orphans.length) console.log('孤儿资源:', orphans.join(', '));
process.exitCode = failures > 0 ? 1 : 0;
