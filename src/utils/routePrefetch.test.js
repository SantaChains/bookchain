const mockLoaders = {
  bookPage: jest.fn(),
  tag: jest.fn(),
  notFound: jest.fn()
};

jest.mock('./routeModuleLoaders', () => ({
  ROUTE_MODULE_LOADERS: mockLoaders
}));

const {
  clearRoutePreloadCache,
  getRouteIdForPath,
  preloadRouteForPath
} = require('./routePrefetch');

beforeEach(() => {
  clearRoutePreloadCache();
  Object.values(mockLoaders).forEach((loader) => {
    loader.mockReset();
    loader.mockResolvedValue({ default: () => null });
  });
});

test('resolves route ids from internal paths', () => {
  // 根路径跟随 site.json 的 homePath（当前指向 Jai 手册的文章页）
  expect(getRouteIdForPath('/')).toBe('bookPage');
  expect(getRouteIdForPath('/jai/00-preface/00A_Preface')).toBe('bookPage');
  expect(getRouteIdForPath('/tags/Artificial%20Intelligence')).toBe('tag');
  expect(getRouteIdForPath('/no-such-book/page')).toBe('notFound');
  expect(getRouteIdForPath('https://example.com/jai/intro')).toBeNull();
});

test('deduplicates route module preloads by resolved route id', async () => {
  await Promise.all([
    preloadRouteForPath('/jai/00-preface/00A_Preface'),
    preloadRouteForPath('/jai/02-language/18A_Arrays')
  ]);

  expect(mockLoaders.bookPage).toHaveBeenCalledTimes(1);
});

test('swallows failed preloads and allows retrying the same route later', async () => {
  mockLoaders.tag.mockRejectedValueOnce(new Error('chunk load failed'));

  await expect(preloadRouteForPath('/tags/AI')).resolves.toBeUndefined();
  expect(mockLoaders.tag).toHaveBeenCalledTimes(1);

  await expect(preloadRouteForPath('/tags/AI')).resolves.toEqual({ default: expect.any(Function) });
  expect(mockLoaders.tag).toHaveBeenCalledTimes(2);
});
