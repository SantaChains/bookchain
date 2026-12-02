const AI_INSIGHTS_CATEGORY_ID = 'ai-insights';
const AI_INSIGHTS_PATH = `/${AI_INSIGHTS_CATEGORY_ID}`;

export const SITE_CONFIG = {
  // SEO：标题以「Jai」为关键词主体（搜索意图来自语言本身），品牌署名放后缀。
  brandName: 'Jai 语言学习手册',
  origin: 'https://santachains.github.io/bookchain',
  defaultDescription: 'Jai 编程语言中文学习手册：环境搭建、语言基础、内存管理、元编程到实战项目。Learn Jai in Chinese.',
  routes: {
    aiInsightsCategoryId: AI_INSIGHTS_CATEGORY_ID,
    aiInsightsPath: AI_INSIGHTS_PATH
  },
  seo: {
    titleSuffix: 'Jai 中文教程',
    docsTitleSuffix: 'Jai 中文文档',
    docsPageTitle: 'Jai 语言学习手册 · Learn Jai 中文教程',
    docsDescription: 'Jai 语言中文文档：Jonathan Blow（Thekla）的高性能游戏编程语言，编译期执行、数据导向设计、元编程。覆盖环境搭建、语言基础、内存管理、实战项目，含 Jai 现状与路线图。'
  },
  links: {
    // TODO(SantaChains): 换成你的组织与仓库地址。
    githubOrgUrl: 'https://github.com/SantaChains',
    githubRepoUrl: 'https://github.com/SantaChains/bookchain',
    githubDiscussionsUrl: '',
    giscusOrigin: 'https://giscus.app'
  },
  labels: {
    github: 'GitHub',
    githubDiscussions: 'GitHub Discussions',
    selectBook: '选择书籍',
    terminalPrompt: 'santachains@web'
  },
  giscus: {
    // 评论组件：repo 留空则不加载 giscus 脚本（无控制台报错）。
    // TODO(SantaChains): 需要评论时，在你自己的仓库安装 giscus App，
    // 再填入 repo / repoId / category / categoryId（giscus.app 生成）。
    default: {
      repo: process.env.REACT_APP_GISCUS_REPO || '',
      repoId: process.env.REACT_APP_GISCUS_REPO_ID || '',
      category: process.env.REACT_APP_GISCUS_CATEGORY || '',
      categoryId: process.env.REACT_APP_GISCUS_CATEGORY_ID || '',
      discussionsUrl: process.env.REACT_APP_GISCUS_DISCUCTIONS_URL || ''
    },
    // 历史遗留的按书评论配置键（/rust-course 路径已砍，永不命中）。
    // GiscusComments.getGiscusConfig 仍引用此键，保留空占位。
    rustCourse: {
      repo: process.env.REACT_APP_RUST_COURSE_GISCUS_REPO || '',
      repoId: process.env.REACT_APP_RUST_COURSE_GISCUS_REPO_ID || '',
      category: process.env.REACT_APP_RUST_COURSE_GISCUS_CATEGORY || '',
      categoryId: process.env.REACT_APP_RUST_COURSE_GISCUS_CATEGORY_ID || '',
      discussionsUrl: process.env.REACT_APP_RUST_COURSE_GISCUS_DISCUSSIONS_URL || ''
    }
  }
};

export function buildSiteTitle(title, suffix = SITE_CONFIG.seo.titleSuffix) {
  return title ? `${title} | ${suffix}` : suffix;
}

export function buildDocsTitle(title) {
  return buildSiteTitle(title, SITE_CONFIG.seo.docsTitleSuffix);
}

export function buildAbsoluteSiteUrl(pathname = '/') {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_CONFIG.origin}${normalizedPath}`;
}
