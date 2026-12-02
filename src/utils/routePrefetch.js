import { PAGE_IDS } from './pageConfig';
import { HOME_PATH } from './siteRoutes';
import { ROUTE_MODULE_LOADERS } from './routeModuleLoaders';
import {
  getBookByPathname,
  getCollectionByPathname
} from '../content';

const routeModulePreloadCache = new Map();

function getPathname(target) {
  const value = typeof target === 'string' ? target : target?.pathname;
  if (!value) {
    return '';
  }

  if (/^https?:\/\//i.test(value)) {
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';

    try {
      const url = new URL(value);
      return url.origin === currentOrigin ? url.pathname : '';
    } catch (error) {
      return '';
    }
  }

  const [pathWithoutSearch] = value.split(/[?#]/);
  return pathWithoutSearch.startsWith('/') ? pathWithoutSearch : `/${pathWithoutSearch}`;
}

export function getRouteIdForPath(target) {
  const pathname = getPathname(target);
  if (!pathname || pathname === '#') {
    return null;
  }

  // 根路径跟随 site.json 的 homePath 落地（可能指向文章页或合集页）
  if (pathname === '/') {
    return getRouteIdForPath(HOME_PATH);
  }

  if (pathname.startsWith('/tags/')) {
    return PAGE_IDS.tag;
  }

  if (getCollectionByPathname(pathname)) {
    return PAGE_IDS.collectionPage;
  }

  if (getBookByPathname(pathname)) {
    return PAGE_IDS.bookPage;
  }

  return pathname.startsWith('/') ? PAGE_IDS.notFound : null;
}

export function preloadRouteModule(routeId) {
  const loader = ROUTE_MODULE_LOADERS[routeId];
  if (!loader) {
    return Promise.resolve(undefined);
  }

  const cached = routeModulePreloadCache.get(routeId);
  if (cached) {
    return cached;
  }

  const request = Promise.resolve()
    .then(loader)
    .catch(() => {
      routeModulePreloadCache.delete(routeId);
      return undefined;
    });

  routeModulePreloadCache.set(routeId, request);
  return request;
}

export function preloadRouteForPath(target) {
  return preloadRouteModule(getRouteIdForPath(target));
}

export function clearRoutePreloadCache() {
  routeModulePreloadCache.clear();
}
