#!/usr/bin/env node
// build-mdbook.mjs — mdbook 投影（SUMMARY.md + 内容拷贝 + book.toml）
//
// 与 build-index.mjs 共用 scripts/lib/content-scan.mjs 的扫描/分组规则，
// 从同一份 site.json + public/docs 产出静态站：
//
//   npm run mdbook          # 生成 mdbook/ 目录
//   mdbook build mdbook     # 需要 mdbook CLI（scoop install mdbook）
//
// 产物在 mdbook/book/，可直接托管 GitHub Pages。
// 章节嵌套规则：根章节首篇 = 书的入口；目录章节以 draft 章节（不可点）
// 作为分组标题；date 分组同理（「YYYY 年 M 月」）。

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  collectArticles,
  groupIntoSections,
  stripFrontmatter
} from './lib/content-scan.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const siteJsonPath = path.join(repoRoot, 'src', 'content', 'site.json');
const docsRoot = path.join(repoRoot, 'public', 'docs');
const mdbookRoot = path.join(repoRoot, 'mdbook');
const mdbookSrc = path.join(mdbookRoot, 'src');

function escapeLink(text) {
  return String(text).replace(/[\[\]]/g, '\\$&').trim();
}

function summaryLines(sections, bookSlug, entryRelNoExt) {
  const lines = [];

  for (const section of sections) {
    const isRoot = section.items.some((item) => item.relNoExt === entryRelNoExt);

    if (isRoot) {
      // 根章节的文章已经提到书入口层，这里只补根章节的其余散篇
      for (const item of section.items) {
        if (item.relNoExt === entryRelNoExt) continue;
        lines.push(`  - [${escapeLink(item.title)}](${bookSlug}/${item.relNoExt}.md)`);
      }
      continue;
    }

    lines.push(`  - [${escapeLink(section.title)}]()`); // draft 章节标题，不可点击
    for (const item of section.items) {
      lines.push(`    - [${escapeLink(item.title)}](${bookSlug}/${item.relNoExt}.md)`);
    }
  }

  return lines;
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

async function writeBook(site, book) {
  const bookDocsDir = path.join(docsRoot, book.docsDir || book.id);
  const articles = await collectArticles(bookDocsDir);
  const sections = groupIntoSections(articles, book);

  const entry = sections[0]?.items[0];
  if (!entry) {
    console.warn(`⚠ ${book.id}: 没有可收录的文章，跳过`);
    return { sections: 0, articles: 0 };
  }

  // 1) 内容拷贝（剥离 frontmatter，mdbook 不识别 YAML 头）
  //    图片链接从 SPA 的 /docs/<slug>/images/… 改写为 mdbook 的相对路径
  for (const item of articles) {
    const target = path.join(mdbookSrc, book.slug, `${item.relNoExt}.md`);
    await fs.mkdir(path.dirname(target), { recursive: true });
    const depth = item.relNoExt.split('/').length - 1;
    const imgPrefix = '../'.repeat(depth) + 'images/';
    const body = stripFrontmatter(item.content)
      .split(`/docs/${book.slug}/images/`).join(imgPrefix);
    await fs.writeFile(target, body, 'utf8');
  }

  // 图片目录原样拷贝（导入器放在书目录根的 images/）
  const imagesDir = path.join(bookDocsDir, 'images');
  try {
    await copyDir(imagesDir, path.join(mdbookSrc, book.slug, 'images'));
  } catch {
    // 无图片目录则跳过
  }

  // 2) SUMMARY.md：书入口 + draft 章节标题 + 文章
  const bookLines = [`- [${escapeLink(book.title)}](${book.slug}/${entry.relNoExt}.md)`];
  bookLines.push(...summaryLines(sections, book.slug, entry.relNoExt));

  return { sections: sections.length, articles: articles.length, lines: bookLines };
}

async function main() {
  const site = JSON.parse(await fs.readFile(siteJsonPath, 'utf8'));

  // 清空生成区，保留 book.toml（手写配置不覆盖）
  await fs.rm(mdbookSrc, { recursive: true, force: true });
  await fs.mkdir(mdbookSrc, { recursive: true });

  const bookTomlPath = path.join(mdbookRoot, 'book.toml');
  try {
    await fs.access(bookTomlPath);
  } catch {
    const bookToml = `# 由 build-mdbook.mjs 首次生成的手写配置，改动后不会被脚本覆盖。
[book]
title = "${site.siteTitle || 'SantaChains Docs'}"
authors = ["${site.author || 'SantaChains'}"]
src = "src"
language = "zh-CN"

[build]
build-dir = "book"
create-missing = false
`;
    await fs.writeFile(bookTomlPath, bookToml, 'utf8');
    console.log(`✓ 生成 ${path.relative(repoRoot, bookTomlPath)}`);
  }

  // SUMMARY.md：每个 collection 一个 Part，顶层书直接列
  const summaryParts = ['# Summary', ''];
  const collectioned = new Set();

  for (const collection of site.collections) {
    const books = site.books.filter((b) => collection.bookIds.includes(b.id));
    if (books.length === 0) continue;
    summaryParts.push(`# ${collection.title}`, '');
    for (const book of books) {
      collectioned.add(book.id);
      const result = await writeBook(site, book);
      summaryParts.push(...(result.lines || [`- [${escapeLink(book.title)}]()`]));
      summaryParts.push('');
      if (result.articles) {
        console.log(`✓ ${book.id}: ${result.sections} 章节 / ${result.articles} 篇 → mdbook/src/${book.slug}/`);
      }
    }
  }

  for (const book of site.books) {
    if (collectioned.has(book.id)) continue;
    const result = await writeBook(site, book);
    summaryParts.push(...(result.lines || [`- [${escapeLink(book.title)}]()`]));
    summaryParts.push('');
    if (result.articles) {
      console.log(`✓ ${book.id}: ${result.sections} 章节 / ${result.articles} 篇 → mdbook/src/${book.slug}/`);
    }
  }

  await fs.writeFile(
    path.join(mdbookSrc, 'SUMMARY.md'),
    `${summaryParts.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`,
    'utf8'
  );
  console.log(`✓ mdbook/src/SUMMARY.md`);
  console.log(`\n下一步：mdbook build mdbook → 静态站在 mdbook/book/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
