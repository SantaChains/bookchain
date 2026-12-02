// content-scan.mjs — 内容扫描共享库
//
// build-index.mjs（SPA 的 _meta.json）与 build-mdbook.mjs（mdbook 的
// SUMMARY.md）共用同一套扫描/frontmatter/分组逻辑，保证两个投影的
// 目录结构永远一致。修改分组或兜底规则只改这里。

import fs from 'node:fs/promises';
import path from 'node:path';

// ---------- frontmatter 解析（无依赖，YAML 子集） ----------

export function parseScalar(value) {
  const trimmed = String(value).trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (/^".*"$/.test(trimmed) || /^'.*'$/.test(trimmed)) return trimmed.slice(1, -1);
  return trimmed;
}

export function parseInlineArray(value) {
  const inner = value.trim().replace(/^\[/, '').replace(/\]$/, '');
  if (!inner.trim()) return [];
  return inner.split(',').map((item) => parseScalar(item));
}

export function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: content };

  const data = {};
  let currentListKey = null;
  const lines = match[1].split(/\r?\n/);

  for (const line of lines) {
    if (/^\s*-\s+/.test(line) && currentListKey) {
      data[currentListKey].push(parseScalar(line.replace(/^\s*-\s+/, '')));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    currentListKey = null;
    if (raw.trim() === '') {
      data[key] = [];
      currentListKey = key;
    } else if (raw.trim().startsWith('[')) {
      data[key] = parseInlineArray(raw);
    } else {
      data[key] = parseScalar(raw);
    }
  }

  return { data, body: content.slice(match[0].length) };
}

export function stripFrontmatter(content) {
  return parseFrontmatter(content).body;
}

// ---------- 兜底推导 ----------

export function extractH1(body) {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

export function stripMarkdown(text) {
  return String(text)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`~_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractExcerpt(body, frontmatter) {
  if (frontmatter.excerpt) return String(frontmatter.excerpt);
  const paragraphs = body.split(/\r?\n\s*\r?\n/);
  for (const para of paragraphs) {
    if (/^#{1,6}\s/.test(para.trim())) continue; // 跳过标题行，别把 H1 当摘要
    const text = stripMarkdown(para);
    if (text.length > 0 && !text.startsWith('|') && !/^[-\s|:]+$/.test(text)) {
      return text.length > 100 ? `${text.slice(0, 100)}…` : text;
    }
  }
  return '';
}

export function extractDate(relPath, frontmatter, mtime) {
  if (frontmatter.date) return String(frontmatter.date);
  const inPath = relPath.match(/(\d{4}-\d{2}-\d{2})/);
  if (inPath) return inPath[1];
  return mtime.toISOString().slice(0, 10);
}

export function slugFromFilename(filename) {
  return filename.replace(/\.(md|mdx)$/i, '');
}

// ---------- 扫描 ----------

export async function walkMarkdown(dir, baseDir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walkMarkdown(full, baseDir));
    } else if (/\.(md|mdx)$/i.test(entry.name) && entry.name !== '_meta.json') {
      const relPath = path.relative(baseDir, full).split(path.sep).join('/');
      const stat = await fs.stat(full);
      const content = await fs.readFile(full, 'utf8');
      files.push({ relPath, full, mtime: stat.mtime, content });
    }
  }
  return files;
}

// 读取一本书的全部文章，应用 frontmatter 兜底规则，跳过 draft。
// 返回排序前的扁平列表（含分组所需的全部字段）。
export async function collectArticles(bookDocsDir) {
  const files = await walkMarkdown(bookDocsDir, bookDocsDir);

  return files.map((file) => {
    const { data, body } = parseFrontmatter(file.content);
    if (data.draft === true) return null;
    const relNoExt = file.relPath.replace(/\.(md|mdx)$/i, '');
    const date = extractDate(file.relPath, data, file.mtime);
    return {
      relNoExt,
      relPath: file.relPath,
      full: file.full,
      content: file.content,
      title: data.title || extractH1(body) || slugFromFilename(path.basename(file.full)),
      publishedAt: date,
      date,
      tags: Array.isArray(data.tags) ? data.tags : [],
      cover: data.cover || undefined,
      order: Number.isFinite(data.order) ? data.order : Number.POSITIVE_INFINITY,
      excerpt: extractExcerpt(body, data),
      frontmatterSection: data.section || null
    };
  }).filter(Boolean);
}

export function compareArticles(a, b, sortRule) {
  const ao = Number.isFinite(a.order) ? a.order : Number.POSITIVE_INFINITY;
  const bo = Number.isFinite(b.order) ? b.order : Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao - bo;
  if (sortRule === 'date-desc') {
    if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1;
  }
  return a.relPath.localeCompare(b.relPath);
}

// 分组：tree = 目录即章节（根章节排最前）；date = 按月分组（归档）。
// 返回 [{ title, items }]，items 是排序后的文章对象。
export function groupIntoSections(articles, book) {
  const sortRule = book.grouping === 'date'
    ? (book.sort || 'date-desc')
    : (book.sort || 'filename');

  const sorted = [...articles].sort((a, b) => compareArticles(a, b, sortRule));
  const sections = [];
  const byKey = new Map();

  const ensureSection = (key, title) => {
    if (byKey.has(key)) return byKey.get(key);
    const section = { title, items: [] };
    byKey.set(key, section);
    sections.push(section);
    return section;
  };

  if (book.grouping === 'date') {
    for (const item of sorted) {
      const month = item.date.slice(0, 7);
      const [y, m] = month.split('-');
      ensureSection(month, `${y} 年 ${Number(m)} 月`).items.push(item);
    }
    return sections;
  }

  for (const item of sorted) {
    const dir = item.relNoExt.includes('/') ? item.relNoExt.split('/')[0] : '';
    const section = ensureSection(dir || '__root__', item.frontmatterSection || dir || book.rootSectionTitle || '开始');
    section.items.push(item);
  }

  const rootIdx = sections.findIndex((s) => s === byKey.get('__root__'));
  if (rootIdx > 0) {
    const [rootSection] = sections.splice(rootIdx, 1);
    sections.unshift(rootSection);
  }

  return sections;
}
