import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./utils/lazyWithMinLoadTime', () => ({
  lazyWithMinLoadTime: (importFunc) => importFunc()
}));

// BookPage 的依赖链里有 ESM-only 包（react-markdown v9+），jest 默认不转换
// node_modules。这里只验证路由与 meta 装配，用桩替换页面组件。
jest.mock('./pages/BookPage', () => ({
  __esModule: true,
  default: ({ book }) => <div>{book ? book.title : 'no-book'}</div>
}));

const originalFetch = global.fetch;

const jaiMeta = {
  id: 'jai',
  title: 'Jai 语言学习手册',
  description: 'Jai 编程语言完整学习文档',
  sections: [
    {
      title: '序与概览',
      items: [
        {
          path: '/jai/00-preface/00A_Preface',
          file: 'docs/jai/00-preface/00A_Preface.md',
          title: '序言'
        }
      ]
    }
  ]
};

beforeEach(() => {
  window.history.pushState({}, '', '/');
  // useDocsMeta() fetches each book's metaFile; BookPage fetches the
  // markdown body of the active article.
  global.fetch = jest.fn((input) => {
    const url = String(input);

    if (url.endsWith('/docs/jai/_meta.json')) {
      return Promise.resolve({ ok: true, json: async () => jaiMeta });
    }

    if (url.includes('/docs/jai/')) {
      return Promise.resolve({ ok: true, text: async () => '# 序言\n\n正文。' });
    }

    return Promise.reject(new Error(`Unhandled fetch in test: ${url}`));
  });
});

afterEach(() => {
  global.fetch = originalFetch;
});

test('renders book page directly at home path', async () => {
  window.history.pushState({}, '', '/jai/00-preface/00A_Preface');
  render(<App />);
  // 桩组件渲染 book.title；能出现在 DOM 即说明路由命中了 jai 书
  expect(await screen.findByText('Jai 语言学习手册')).toBeInTheDocument();
});
