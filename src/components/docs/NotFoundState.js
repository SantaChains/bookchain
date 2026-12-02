import React from 'react';
import { Link } from 'react-router-dom';
import { HOME_PATH } from '../../utils/siteRoutes';

// 书内失联状态：URL 指向的篇目不在 _meta.json 里时显示。
// 给出明确原因 + 恢复路径，避免只甩一句英文。
export function NotFoundState({ label, book }) {
  const fallback = book?.defaultEntry ? `/jai/${book.defaultEntry}` : HOME_PATH;

  return (
    <div className="doc-error">
      <div className="doc-error-code">404</div>
      <h1>这篇内容找不到了</h1>
      <p className="doc-error-hint">
        地址 <code>{label}</code> 不在当前手册的目录里。
        可能是篇目已重命名、链接来自旧版本，或地址有笔误。
      </p>
      <div className="doc-error-actions">
        <Link to={HOME_PATH} className="doc-error-btn primary">回到手册首页</Link>
        <Link to={fallback} className="doc-error-btn">从目录开始浏览</Link>
      </div>
    </div>
  );
}
