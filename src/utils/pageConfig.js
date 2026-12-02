import { SITE_CONFIG } from './siteConfig';

// Books and tutorial collections are registered in src/content/site.json —
// their routes, titles, and URLs come from that registry. PAGE_IDS here is
// the shorter list of misc pages and lazy-loaded chunk identifiers.
export const PAGE_IDS = Object.freeze({
  docs: 'docs',
  aiInsights: 'aiInsights',
  bookPage: 'bookPage',
  collectionPage: 'collectionPage',
  tag: 'tag',
  notFound: 'notFound'
});

export const PAGE_CONFIG = Object.freeze({
  [PAGE_IDS.docs]: {
    id: PAGE_IDS.docs,
    path: '/',
    title: SITE_CONFIG.seo.docsPageTitle,
    description: SITE_CONFIG.seo.docsDescription,
    navLabel: 'Documentation',
    footerLabel: 'Docs',
    ctaLabel: 'Get Started'
  },
  [PAGE_IDS.aiInsights]: {
    id: PAGE_IDS.aiInsights,
    path: SITE_CONFIG.routes.aiInsightsPath,
    categoryId: SITE_CONFIG.routes.aiInsightsCategoryId,
    title: 'AI 前沿学习',
    description: `${SITE_CONFIG.brandName} AI 前沿学习档案，集中浏览 AI 领域最新动态、技术分享与深度解析。`
  },
  [PAGE_IDS.tag]: {
    id: PAGE_IDS.tag,
    path: '/tags/:tagName',
    title: '# 标签',
    description: '浏览所有带有指定标签的文章。'
  },
  [PAGE_IDS.notFound]: {
    id: PAGE_IDS.notFound,
    title: '404',
    description: `${SITE_CONFIG.brandName} 404 页面 - 当前访问路径不存在`
  }
});

export const APP_ROUTE_PATHS = Object.freeze({
  root: '/',
  tags: PAGE_CONFIG[PAGE_IDS.tag].path,
  catchAll: '/*'
});

export function getPageConfig(pageId) {
  return PAGE_CONFIG[pageId];
}

export function getPagePath(pageId) {
  return getPageConfig(pageId)?.path || '/';
}

export function buildTagPath(tag) {
  return `/tags/${encodeURIComponent(tag)}`;
}
