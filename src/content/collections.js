// 合集注册表。唯一数据源是 ./site.json —— 合集把若干书挂到共享 URL 前缀
// 下并渲染一个卡片墙 hub 页。一本书至多属于一个合集；没有合集的书
// 直接挂在顶层（URL = /<book.slug>/...）。

import site from './site.json';

export const COLLECTIONS = Object.freeze(
  site.collections.map((collection) => Object.freeze({ ...collection }))
);
