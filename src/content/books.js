// 书的注册表。唯一数据源是 ./site.json —— 书的 URL、metaFile、默认入口
// 都在那里声明；每本书的章节/文章目录由 scripts/build-index.mjs 按
// frontmatter 规则生成到 public/docs/<docsDir>/_meta.json，运行时按 URL
// fetch，不进 bundle。
//
// 新增一本书：在 site.json 的 books 里加一项，在 public/docs/<docsDir>/
// 丢 markdown 文件，跑 node scripts/build-index.mjs 即可。

import site from './site.json';

export const BOOKS = Object.freeze(
  site.books.map((book) => Object.freeze({ ...book }))
);
