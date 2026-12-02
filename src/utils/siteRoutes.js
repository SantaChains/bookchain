import site from '../content/site.json';

// 首页落地路径由 site.json 声明（默认指向第一个合集）。
export const HOME_PATH = site.homePath;

// ai-insights 是历史遗留的「日期归档布局」标记 id，docsDomain 的
// isAiInsightsArticle 分支仍引用。砍掉 beat-ai 内容后该分支永不命中，
// 保留常量仅为避免连锁改动。
export const AI_INSIGHTS_CATEGORY_ID = 'ai-insights';
export const AI_INSIGHTS_PATH = `/${AI_INSIGHTS_CATEGORY_ID}`;
