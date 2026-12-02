#!/usr/bin/env node
// build-index.mjs — SPA 索引生成（_meta.json）
//
// 扫描每本书的 markdown 目录，解析 frontmatter，按规则分组/排序/兜底，
// 生成运行时 fetch 的 _meta.json。分组/兜底规则与 mdbook 投影共用
// scripts/lib/content-scan.mjs，两个目录结构永远一致。
//
// 书的声明在 src/content/site.json。每本书可配置：
//   grouping: "tree"（默认，目录=章节）| "date"（按月分组，日期归档）
//   sort:     "filename"（默认）| "date-desc"

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  collectArticles,
  groupIntoSections
} from './lib/content-scan.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const siteJsonPath = path.join(repoRoot, 'src', 'content', 'site.json');
const docsRoot = path.join(repoRoot, 'public', 'docs');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const bookFilterIdx = args.indexOf('--book');
const bookFilter = bookFilterIdx >= 0 ? args[bookFilterIdx + 1] : null;

async function buildBook(site, book) {
  const bookDocsDir = path.join(docsRoot, book.docsDir || book.id);
  const collection = site.collections.find((c) => c.bookIds.includes(book.id));
  const urlBase = collection ? `${collection.basePath}/${book.slug}` : `/${book.slug}`;

  const articles = await collectArticles(bookDocsDir);
  const sections = groupIntoSections(articles, book);

  // SEO：收集本文全部文章的站内路由，供 main 里产出 sitemap.txt
  book._sitemapPaths = sections.flatMap((s) => s.items.map((item) => `${urlBase}/${item.relNoExt}`));

  const meta = {
    id: urlBase.replace(/^\//, ''),
    title: book.title,
    description: book.description,
    entryPath: urlBase,
    sections: sections.map((section) => ({
      title: section.title,
      path: `${urlBase}/${section.items[0]?.relNoExt || ''}`,
      items: section.items.map((item) => ({
        title: item.title,
        path: `${urlBase}/${item.relNoExt}`,
        file: `${book.metaFile.replace(/\/_meta\.json$/, '')}/${item.relNoExt}.md`,
        ...(item.publishedAt ? { publishedAt: item.publishedAt } : {}),
        ...(item.tags.length ? { tags: item.tags } : {}),
        ...(item.cover ? { cover: item.cover } : {}),
        ...(item.excerpt ? { excerpt: item.excerpt } : {})
      }))
    }))
  };

  const target = path.join(bookDocsDir, '_meta.json');
  const json = `${JSON.stringify(meta, null, 2)}\n`;

  if (dryRun) {
    const count = sections.reduce((sum, s) => sum + s.items.length, 0);
    console.log(`[dry-run] ${book.id}: ${sections.length} sections, ${count} articles → ${path.relative(repoRoot, target)}`);
    return;
  }

  await fs.writeFile(target, json, 'utf8');
  const count = sections.reduce((sum, s) => sum + s.items.length, 0);
  console.log(`✓ ${book.id}: ${sections.length} 个章节 / ${count} 篇文章 → ${path.relative(repoRoot, target)}`);
}

async function main() {
  const site = JSON.parse(await fs.readFile(siteJsonPath, 'utf8'));
  const books = bookFilter ? site.books.filter((b) => b.id === bookFilter) : site.books;

  if (books.length === 0) {
    console.error(`未找到书：${bookFilter || '(空)'}`);
    process.exit(1);
  }

  for (const book of books) {
    await buildBook(site, book);
  }

  // sitemap.txt：全部文章 URL（origin 来自 site.json，需含部署子路径）。
  // 生成文件不入库（.gitignore），随 Pages 部署发布。
  if (!dryRun && site.origin) {
    const urls = site.books
      .flatMap((book) => book._sitemapPaths || [])
      .map((p) => `${site.origin}${p}`);
    await fs.writeFile(
      path.join(repoRoot, 'public', 'sitemap.txt'),
      `${urls.join('\n')}\n`,
      'utf8'
    );
    console.log(`✓ sitemap.txt: ${urls.length} 条 URL`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
