import React, { useState, useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import DocArticleHeader from './DocArticleHeader';
import PaginationNav from './PaginationNav';
import ArticleTags from './ArticleTags';
import ArticleSourceCard from './ArticleSourceCard';
import DocArticleLayout from './DocArticleLayout';
import DocMarkdownRenderer from './DocMarkdownRenderer';
import MdxRenderer from './MdxRenderer';
import GiscusComments from '../comments/GiscusComments';
import PageSeo from '../seo/PageSeo';
import { formatDocErrorMessage } from './docContentUtils';
import { useDocArticleModel } from './useDocArticleModel';
import { useDocArticleNavigation } from './useDocArticleNavigation';
import { usePageTitle } from '../../contexts/PageTitleContext';
import { useMeta } from '../../contexts/MetaContext';
import { useHistory } from '../../contexts/HistoryContext';
import { useTag } from '../../contexts/TagContext';
import { useDocShortcuts } from '../../hooks/useDocShortcuts';
import { useScrollMemory, clearScrollMemory } from '../../hooks/useScrollMemory';
import { useRenderedHeadings } from '../../hooks/useRenderedHeadings';
import { hasMarkdownMath } from '../../utils/markdownMath';
import { buildDocsTitle } from '../../utils/siteConfig';

const DocImageLightbox = React.lazy(() => import('./DocImageLightbox'));

const DocContent = ({ book = null }) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { setPageTitle, findTitleByPath } = usePageTitle();
  const { meta } = useMeta();
  const { recordVisit } = useHistory();
  const { findArticleTags } = useTag();
  const articleRef = React.useRef(null);
  const commentsRef = React.useRef(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSlides, setLightboxSlides] = useState([]);
  const {
    content,
    docMetaEntry,
    docPath,
    error,
    formattedContributors,
    formattedPublishedDate,
    frontmatter,
    historyRecord,
    isAiInsightsArticle,
    isTranslatedArticle,
    loading,
    markdownContent,
    markdownUrl,
    pageDescription,
    pageTitle,
    rawDoc
  } = useDocArticleModel({
    meta,
    pathname: location.pathname,
    findTitleByPath
  });

  const docReady = Boolean(!error && rawDoc);

  // PUSH（点击新文章）从头开始并清掉旧记忆；POP（后退/刷新）由
  // useScrollMemory 恢复到该文上次阅读位置。
  useEffect(() => {
    if (!docReady) return;
    setPageTitle(pageTitle);
    if (navigationType !== 'POP') {
      clearScrollMemory(location.pathname);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [docReady, location.pathname, navigationType, pageTitle, setPageTitle]);

  useScrollMemory(location.pathname, docReady && navigationType === 'POP');

  // 仅记录真正的文章页（meta 中的叶子条目），并带上所属上级分类。
  useEffect(() => {
    if (!historyRecord) {
      return;
    }

    recordVisit(historyRecord);
  }, [historyRecord, recordVisit]);

  // 代码块指针跟随浮光：事件委托把光标坐标写进 .doc-code-block-shell 的
  // --mx/--my（CSS 侧用 radial-gradient 消费）。委托到 article 上，避免了
  // 给每个代码块挂监听器，文章重渲染也不用重新绑定。
  useEffect(() => {
    const root = articleRef.current;
    if (!root || typeof PointerEvent === 'undefined') {
      return undefined;
    }
    const handlePointerMove = (event) => {
      const shell = event.target instanceof Element
        ? event.target.closest('.doc-code-block-shell')
        : null;
      if (!shell) {
        return;
      }
      const rect = shell.getBoundingClientRect();
      shell.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      shell.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    root.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => root.removeEventListener('pointermove', handlePointerMove);
  }, [docPath, content]);

  const headings = useRenderedHeadings(articleRef, content, {
    enabled: Boolean(content)
  });
  const markdownHasMath = React.useMemo(
    () => hasMarkdownMath(markdownContent),
    [markdownContent]
  );

  const { adjacentChapters, articleTags } = useDocArticleNavigation({
    meta,
    pathname: location.pathname,
    docMetaEntry,
    findArticleTags
  });

  useDocShortcuts({
    articleRef,
    commentsRef,
    prev: adjacentChapters.prev,
    next: adjacentChapters.next,
    enabled: Boolean(rawDoc)
  });

  const openImageLightbox = ({ src, alt }) => {
    if (!src) {
      return;
    }

    setLightboxSlides([{ src, alt: alt || '' }]);
    setLightboxOpen(true);
  };

  if (error) {
    return (
      <div className="doc-error">
        <div className="doc-error-code">404</div>
        <h1>文档加载失败</h1>
        <p>{formatDocErrorMessage(error)}</p>
        <div className="doc-error-actions">
          <button className="doc-error-btn primary" onClick={() => window.location.reload()}>
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageSeo
        title={pageTitle}
        description={pageDescription}
        titleBuilder={buildDocsTitle}
        openGraphTitle={pageTitle}
        openGraphDescription={pageDescription}
      />

      <DocArticleLayout
        articleRef={articleRef}
        articleClassName="doc-content"
        articleKey={docPath}
        headings={headings}
        afterArticle={(
          <>
            <PaginationNav prev={adjacentChapters.prev} next={adjacentChapters.next} />
            {!isAiInsightsArticle && (
              <GiscusComments pageTitle={pageTitle} containerRef={commentsRef} />
            )}
          </>
        )}
      >
        {isAiInsightsArticle && (
          <DocArticleHeader
            title={pageTitle}
            meta={formattedPublishedDate || formattedContributors.length ? (
              <div className="doc-article-meta" aria-label="文章发布时间和署名">
                {formattedPublishedDate ? (
                  <time className="doc-article-meta-value" dateTime={docMetaEntry?.item?.publishedAt}>
                    {formattedPublishedDate}
                  </time>
                ) : null}
                {formattedContributors.map((contributor, index) => (
                  <React.Fragment key={contributor.key}>
                    <span className="doc-article-meta-separator" aria-hidden="true">
                      {formattedPublishedDate || index > 0 ? '·' : ''}
                    </span>
                    <span className="doc-article-meta-credit">
                      <span className="doc-article-meta-credit-label">{contributor.label}</span>
                      {' '}
                      <span className="doc-article-meta-credit-from">By</span>
                      {' '}
                      {contributor.link ? (
                        <a
                          className="doc-article-meta-credit-name"
                          href={contributor.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {contributor.name}
                        </a>
                      ) : (
                        <span className="doc-article-meta-credit-name">{contributor.name}</span>
                      )}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ) : null}
          />
        )}
        {loading && !rawDoc ? (
          <div className="doc-loading" aria-live="polite">正在加载文章...</div>
        ) : docMetaEntry?.item?.file?.endsWith('.mdx') ? (
          <MdxRenderer
            source={markdownContent}
            book={book}
            markdownUrl={markdownUrl}
            onImageClick={openImageLightbox}
            enablePlayground
          />
        ) : (
          <DocMarkdownRenderer
            enableMath={markdownHasMath}
            enablePlayground
            markdownUrl={markdownUrl}
            onImageClick={openImageLightbox}
          >
            {markdownContent}
          </DocMarkdownRenderer>
        )}
        {isTranslatedArticle && (
          <ArticleSourceCard url={frontmatter.url} />
        )}
        <ArticleTags tags={articleTags} />
      </DocArticleLayout>
      {lightboxOpen ? (
        <React.Suspense fallback={null}>
          <DocImageLightbox
            open={lightboxOpen}
            close={() => setLightboxOpen(false)}
            slides={lightboxSlides}
          />
        </React.Suspense>
      ) : null}
    </>
  );
};

export default DocContent;
