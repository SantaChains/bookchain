// 顶部导航。数据源 ./site.json。每项是一个引用：
//   { kind: 'book', id }          → 标签/链接从 BOOKS 查
//   { kind: 'collection', id }    → 标签/链接从 COLLECTIONS 查
//   { kind: 'route', label, href} → 静态标签 + 链接
// 数组顺序即展示顺序。

import site from './site.json';

export const TOP_NAV = Object.freeze(site.topNav.map((entry) => Object.freeze({ ...entry })));
