#!/usr/bin/env node
// import-book.mjs — 外部仓库 → public/docs 书籍导入器
//
// 每个外部学习文档一个配置文件（scripts/imports/<slug>.json），
// `node scripts/import-book.mjs` 全量重跑（幂等），--only <slug> 单跑。
//
// 模式：
//   dir         — 拷贝一个 markdown 目录树（可选图片本地化、链接改写）
//   split       — 把单个大 md 按 setext 标题（---- 下划线）切成编号章节
//   merge       — 多来源合成一本书：dir 来源按 sections 正则重排进子目录，
//                 split 来源可 include/rename 挑选章节，split-merge 把多节
//                 合成一篇，file 直接拷贝单文件
//
// 导入时统一注入 frontmatter：title（缺 H1 时兜底）与 section（目录分组
// 的显示名，规则引擎 groupIntoSections 优先读它，目录名只做排序键）。
// 跨章 .md 链接（相对路径或 GitHub blob URL）自动改写为站内路由。

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const importsDir = path.join(__dirname, 'imports');
const docsRoot = path.join(repoRoot, 'public', 'docs');

const args = process.argv.slice(2);
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

// ---------- 工具 ----------

function resolveFromRepoRoot(p) {
  return path.isAbsolute(p) ? p : path.join(repoRoot, p);
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[’'".,:;!?()【】（）]/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'section';
}

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const out = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else out.push({ full, name: entry.name });
  }
  return out;
}

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  for (const entry of await fs.readdir(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) await copyDir(s, d);
    else await fs.copyFile(s, d);
  }
}

// setext H2：非空文本行 + 下一行全是 ---- （≥4 个）。跳过围栏代码块。
// fallbackTitle 用于收编文档开头（第一个 ---- 之前）的导语部分。
function splitBySetext(content, fallbackTitle = 'Introduction') {
  const lines = content.split(/\r?\n/);
  const sections = [];
  let current = { title: null, lines: [] };
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;

    const isUnderline = !inFence
      && /^-{4,}\s*$/.test(line)
      && current.lines.length > 0
      && current.lines[current.lines.length - 1].trim() !== '';

    if (isUnderline) {
      const title = current.lines.pop().trim();
      // 关闭当前节（若有内容）；文档开头尚未命名的部分用 fallbackTitle 收编
      if (current.lines.some((l) => l.trim() !== '')) {
        if (current.title === null) current.title = fallbackTitle;
        sections.push(current);
      }
      current = { title, lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.some((l) => l.trim() !== '')) {
    if (current.title === null) current.title = fallbackTitle;
    sections.push(current);
  }

  return sections;
}

// 剥掉节首残留的 setext 主标题行（标题已进 frontmatter，正文不再重复）
function stripSectionTitle(body) {
  return body
    .replace(/^\s*([^\n]+)\n=+\s*\n?/, '')
    .replace(/^\s*\n+/, '')
    .replace(/\s+$/, '');
}

function injectFrontmatter(body, fields) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v}`);

  // 已有 frontmatter：把缺失字段插进现有块
  if (/^---\r?\n/.test(body)) {
    let out = body.replace(/^---\r?\n/, '---\n');
    for (const line of lines) {
      const key = line.split(':')[0];
      if (!new RegExp(`^${key}:`, 'm').test(out)) {
        out = out.replace(/^---\n/, `---\n${line}\n`);
      }
    }
    return out;
  }

  return `---\n${lines.join('\n')}\n---\n\n${body.replace(/^\s*\n/, '')}`;
}

function applyReplacements(text, replacements = []) {
  let out = text;
  for (const rep of replacements) {
    out = out.split(rep.find).join(rep.replace);
  }
  return out;
}

// 跨章 .md 链接改写：](xxx.md) 与 ](https://github.com/.../book/xxx.md)
// → linkMap 里的站内路由。linkMap: { "01A_xxx.md": "/jai/00-preface/01A_xxx" }
// 键同时收原始文件名、URL 解码名与空格→下划线归一化名。
function buildLinkMap(entries) {
  const map = {};
  // 归一化键：空格/连字符折叠成下划线、再剔掉文件名外的杂字符（逗号、# 等），
  // 两端同规则处理，吸收 GitHub URL 与真实文件名的书写差异
  const normalize = (s) => s.replace(/[-_ ]+/g, '_').replace(/[^A-Za-z0-9._]/g, '');
  const addKey = (key, target) => {
    if (!key) return;
    if (!(key in map)) map[key] = target;
    const decoded = (() => { try { return decodeURIComponent(key); } catch { return null; } })();
    if (decoded && !(decoded in map)) map[decoded] = target;
    for (const candidate of [decoded || key, key]) {
      const normalized = normalize(candidate);
      if (normalized && !(normalized in map)) map[normalized] = target;
    }
  };
  for (const { from, to } of entries) {
    addKey(from, to);
    addKey(from.replace(/#/g, ''), to);
  }
  return map;
}

function rewriteChapterLinks(text, linkMap) {
  if (!linkMap || Object.keys(linkMap).length === 0) return text;
  return text.replace(/\]\(([^)\s]+\.md)\)/gi, (match, url) => {
    const gh = url.match(/\/book\/([^/?#]+\.md)$/i);
    if (/^https?:/i.test(url) && !gh) return match; // 其它外链不动
    const key = gh ? gh[1] : url;
    const target = linkMap[key]
      || linkMap[decodeSafe(key)]
      || linkMap[decodeSafe(key).replace(/[-_ ]+/g, '_').replace(/[^A-Za-z0-9._]/g, '')]
      || linkMap[key.replace(/[-_ ]+/g, '_').replace(/[^A-Za-z0-9._]/g, '')];
    return target ? `](${target})` : match;
  });
}

function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

// 文件名清洗：`#` 不适合出现在 URL 路径里（会被当 fragment）
function sanitizeFilename(name) {
  return name.replace(/#/g, '');
}

// ---------- 来源处理（merge 模式的子来源，也供独立模式复用） ----------

// dir 来源：拷贝目录树。sections: [{ match, dir, title }] 按文件名正则
// 决定落点子目录与 section 显示名；未命中的文件落 targetDir 根。
// 返回 linkMap 条目 [{ from, to }]（to = /<slug>/<dir>/<name>）。
async function importDirSource(source, targetDir, slug) {
  const srcDir = resolveFromRepoRoot(source.from);
  const sections = source.sections || [];
  const linkEntries = [];
  let count = 0;

  for (const file of await walk(srcDir)) {
    if (!/\.(md|mdx)$/i.test(file.name)) continue;
    const hit = sections.find((s) => new RegExp(s.match).test(file.name));
    const dir = hit?.dir || '';
    const name = sanitizeFilename(file.name);
    const rel = dir ? `${dir}/${name}` : name;
    const dest = path.join(targetDir, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });

    let text = await fs.readFile(file.full, 'utf8');
    text = applyReplacements(text, source.replacements);
    text = injectFrontmatter(text, {
      title: path.parse(name).name.replace(/_/g, ' '),
      section: hit?.title
    });
    await fs.writeFile(dest, text, 'utf8');
    linkEntries.push({ from: file.name, to: `/${slug}/${rel.replace(/\.mdx?$/i, '')}` });
    count += 1;
  }

  for (const img of source.imageDirs || []) {
    await copyDir(resolveFromRepoRoot(img.from), path.join(targetDir, img.to));
  }

  for (const single of source.copyFiles || []) {
    const dest = path.join(targetDir, single.to);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(resolveFromRepoRoot(single.from), dest);
  }

  // 二次遍历：改写跨章链接（linkMap 齐了再改）
  const linkMap = buildLinkMap(linkEntries);
  for (const file of await walk(targetDir)) {
    if (!/\.(md|mdx)$/i.test(file.name)) continue;
    let text = await fs.readFile(file.full, 'utf8');
    const rewritten = rewriteChapterLinks(text, linkMap);
    if (rewritten !== text) await fs.writeFile(file.full, rewritten, 'utf8');
  }

  return count;
}

// split 来源：大 md 切节后可 include 挑选 + rename。返回篇数。
async function importSplitSource(source, targetDir) {
  const srcFile = resolveFromRepoRoot(source.from);
  const content = await fs.readFile(srcFile, 'utf8');
  const sections = splitBySetext(content, source.fallbackTitle || 'Introduction');
  const renames = source.renames || {};
  const include = source.include
    ? new Set(source.include)
    : null;

  let index = 0;
  for (const section of sections) {
    const slugKey = slugify(section.title || source.fallbackTitle || 'intro');
    if (include && !include.has(slugKey)) continue;
    index += 1;
    const name = renames[slugKey]
      ? `${renames[slugKey]}.md`
      : `${String(index).padStart(2, '0')}-${slugKey}.md`;
    const title = section.title || source.fallbackTitle || 'Introduction';
    const body = injectFrontmatter(stripSectionTitle(section.lines.join('\n')), {
      title,
      section: source.section
    });
    const dest = path.join(targetDir, source.dir || '', name);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, `${body}\n`, 'utf8');
  }
  return index;
}

// split-merge 来源：把多个切节合成一篇，每节标题降为 ## 小节
async function importSplitMergeSource(source, targetDir) {
  const srcFile = resolveFromRepoRoot(source.from);
  const content = await fs.readFile(srcFile, 'utf8');
  const sections = splitBySetext(content, source.fallbackTitle || 'Introduction');
  const include = new Set(source.include || []);

  const parts = [`# ${source.title}`, ''];
  for (const section of sections) {
    const slugKey = slugify(section.title || '');
    if (include.size > 0 && !include.has(slugKey)) continue;
    parts.push(`## ${section.title}`, '', stripSectionTitle(section.lines.join('\n')), '');
  }

  const body = injectFrontmatter(parts.join('\n').replace(/\n{3,}/g, '\n\n'), {
    title: source.title,
    section: source.section
  });
  const dest = path.join(targetDir, source.output);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, `${body}\n`, 'utf8');
  return 1;
}

// file 来源：拷贝单文件（已带 frontmatter）
async function importFileSource(source, targetDir) {
  const src = resolveFromRepoRoot(source.from);
  let text = await fs.readFile(src, 'utf8');
  text = applyReplacements(text, source.replacements);
  const dest = path.join(targetDir, source.output);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, text, 'utf8');
  return 1;
}

// ---------- 独立模式（单来源便捷入口） ----------

async function importDir(cfg, targetDir) {
  return importDirSource(cfg, targetDir, cfg.slug);
}

// ---------- 主流程 ----------

async function runConfig(file) {
  const cfg = JSON.parse(await fs.readFile(file, 'utf8'));
  const targetDir = path.join(docsRoot, cfg.slug);

  await fs.rm(targetDir, { recursive: true, force: true });
  await fs.mkdir(targetDir, { recursive: true });

  let count = 0;
  if (cfg.mode === 'split') {
    count = await importSplitSource(cfg, targetDir);
  } else if (cfg.mode === 'merge') {
    for (const source of cfg.sources || []) {
      if (source.type === 'dir') {
        count += await importDirSource(source, targetDir, cfg.slug);
      } else if (source.type === 'split') {
        count += await importSplitSource(source, targetDir);
      } else if (source.type === 'split-merge') {
        count += await importSplitMergeSource(source, targetDir);
      } else if (source.type === 'file') {
        count += await importFileSource(source, targetDir);
      } else {
        throw new Error(`未知来源类型：${source.type}`);
      }
    }
  } else {
    await importDir(cfg, targetDir);
    count = (await walk(targetDir)).filter((f) => /\.(md|mdx)$/i.test(f.name)).length;
  }

  console.log(`✓ ${cfg.slug}: ${count} 篇 → public/docs/${cfg.slug}/`);
}

async function main() {
  const configs = (await fs.readdir(importsDir))
    .filter((name) => name.endsWith('.json'))
    .filter((name) => !only || name === `${only}.json`);

  if (configs.length === 0) {
    console.error(`未找到导入配置：${only || '(空)'}`);
    process.exit(1);
  }

  for (const name of configs) {
    await runConfig(path.join(importsDir, name));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
