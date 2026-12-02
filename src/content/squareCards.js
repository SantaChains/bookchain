// 广场卡片（/square 已砍，当前为空）。数据源 ./site.json。

import site from './site.json';

export const SQUARE_CARDS = Object.freeze(
  site.squareCards.map((card) => Object.freeze({ ...card }))
);
