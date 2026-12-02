import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HiArrowUp } from 'react-icons/hi';
import './ReadingProgress.css';

// 顶部阅读进度条 + 回到顶部按钮。只在文档路由（含文章路径）显示。
// 进度按整个 window 滚动计算，与文章容器高度无关。
export default function ReadingProgress() {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const frame = useRef(0);
  const isDoc = /^\/jai\//.test(location.pathname);

  useEffect(() => {
    if (!isDoc) {
      setProgress(0);
      setShowTop(false);
      return undefined;
    }

    const update = () => {
      frame.current = 0;
      const el = document.documentElement;
      const scrollable = el.scrollHeight - el.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, el.scrollTop / scrollable)) : 0;
      setProgress(ratio);
      setShowTop(el.scrollTop > 500);
    };
    const onScroll = () => {
      if (!frame.current) frame.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame.current) window.cancelAnimationFrame(frame.current);
    };
  }, [isDoc]);

  if (!isDoc) return null;

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <div className="reading-progress-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <button
        className={`back-to-top${showTop ? ' visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="回到顶部"
        title="回到顶部"
      >
        <HiArrowUp />
      </button>
    </>
  );
}
