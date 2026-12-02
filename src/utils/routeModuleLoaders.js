import { PAGE_IDS } from './pageConfig';

export const ROUTE_MODULE_LOADERS = Object.freeze({
  [PAGE_IDS.notFound]: () => import('../pages/NotFound'),
  [PAGE_IDS.tag]: () => import('../pages/TagPage'),
  [PAGE_IDS.bookPage]: () => import('../pages/BookPage'),
  [PAGE_IDS.collectionPage]: () => import('../pages/CollectionPage')
});
