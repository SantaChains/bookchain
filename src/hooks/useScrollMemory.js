import { useEffect, useRef } from 'react';

// 按文章路径记忆阅读位置（sessionStorage：同标签页内刷新/返回保留，
// 关闭标签页自动清除，不污染长期状态）。
// - ready 变 true（内容渲染完成）时恢复该路径上次的位置
// - 滚动时节流保存当前位置
// - 路径切换时先把旧路径的位置落盘
export function useScrollMemory(pathname, ready) {
  const lastPath = useRef(pathname);
  const ticking = useRef(false);

  const keyOf = (p) => `hf:scroll:${p}`;

  // 路径变化：保存旧位置
  useEffect(() => {
    const prev = lastPath.current;
    if (prev !== pathname) {
      try {
        const y = window.scrollY;
        if (y > 0) sessionStorage.setItem(keyOf(prev), String(y));
      } catch { /* sessionStorage 不可用时静默降级 */ }
      lastPath.current = pathname;
    }
  }, [pathname]);

  // 内容就绪后恢复
  useEffect(() => {
    if (!ready) return undefined;

    let saved = null;
    try {
      saved = sessionStorage.getItem(keyOf(pathname));
    } catch { /* 忽略 */ }

    if (saved !== null) {
      const y = Number(saved);
      if (Number.isFinite(y) && y > 0) {
        // 双 rAF：等内容布局（含图片占位）稳定后再滚，避免高度不足回滚
        const id1 = window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: y, behavior: 'auto' });
          });
        });
        return () => window.cancelAnimationFrame(id1);
      }
    }
    return undefined;
  }, [pathname, ready]);

  // 滚动节流保存（始终开启，确保任何时刻离开都能记住当前位置）
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(() => {
        ticking.current = false;
        try {
          sessionStorage.setItem(keyOf(lastPath.current), String(window.scrollY));
        } catch { /* 忽略 */ }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}

export function clearScrollMemory(pathname) {
  try {
    sessionStorage.removeItem(`hf:scroll:${pathname}`);
  } catch { /* 忽略 */ }
}
