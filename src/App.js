import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { HistoryProvider } from './contexts/HistoryContext';
import PageTransitionLoader from './components/PageTransitionLoader';
import ReadingProgress from './components/ReadingProgress';
import { lazyWithMinLoadTime } from './utils/lazyWithMinLoadTime';
import { ROUTE_MODULE_LOADERS } from './utils/routeModuleLoaders';
import { APP_ROUTE_PATHS, PAGE_IDS } from './utils/pageConfig';
import { HOME_PATH } from './utils/siteRoutes';
import {
  BOOKS,
  COLLECTIONS,
  getBookBasePath
} from './content';

// Lazy-load route components; avoid adding artificial delay to navigation.
const TagPage = lazy(() => lazyWithMinLoadTime(ROUTE_MODULE_LOADERS[PAGE_IDS.tag]));
const CollectionPage = lazy(() => lazyWithMinLoadTime(ROUTE_MODULE_LOADERS[PAGE_IDS.collectionPage]));
const BookPage = lazy(() => lazyWithMinLoadTime(ROUTE_MODULE_LOADERS[PAGE_IDS.bookPage]));
const NotFound = lazy(() => lazyWithMinLoadTime(ROUTE_MODULE_LOADERS[PAGE_IDS.notFound]));

const ROUTER_FUTURE_FLAGS = Object.freeze({
  v7_startTransition: true,
  v7_relativeSplatPath: true
});

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <HistoryProvider>
            <BrowserRouter
              future={ROUTER_FUTURE_FLAGS}
              basename={process.env.PUBLIC_URL || '/'}
            >
              <div className="App dynamic-background">
                <ReadingProgress />
                <Suspense fallback={<PageTransitionLoader />}>
                  <Routes>
                    {/* 根目录跳转到 homePath（site.json 声明，默认第一个合集） */}
                    <Route path={APP_ROUTE_PATHS.root} element={<Navigate to={HOME_PATH} replace />} />
                    {/* Collection hub pages — one route per collection */}
                    {COLLECTIONS.map((collection) => (
                      <Route key={`collection:${collection.id}`}
                             path={collection.basePath}
                             element={<CollectionPage collection={collection} />} />
                    ))}
                    {/* Book pages — one route per book, URL derived from collection membership */}
                    {BOOKS.map((book) => (
                      <Route key={`book:${book.id}`}
                             path={`${getBookBasePath(book)}/*`}
                             element={<BookPage book={book} />} />
                    ))}
                    <Route path={APP_ROUTE_PATHS.tags} element={<TagPage />} />
                    <Route path={APP_ROUTE_PATHS.catchAll} element={<NotFound />} />
                  </Routes>
                </Suspense>
              </div>
            </BrowserRouter>
          </HistoryProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
