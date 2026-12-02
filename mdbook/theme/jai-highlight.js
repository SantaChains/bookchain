/* mdBook 侧 Jai 语法高亮。
 * mdBook 用 hljs 10，不认识 jai 语言（代码块标 language-jai 会退化为纯文本）。
 * 这里注册一个基于 clike 的 jai 语法，与 SPA 侧 Prism 定义保持一致：
 *   #import/#run/#insert/#if/#modify/#assert → 编译期指令
 *   @注解、Jai 基础类型、标准库标识符
 * 通过 book.toml 的 additional-js 注入，在 hljs 之后执行。
 */
(function () {
  function register() {
    if (typeof hljs === 'undefined') return false;

    // 幂等：避免重复注册
    if (hljs.getLanguage && hljs.getLanguage('jai')) return true;

    hljs.registerLanguage('jai', function (hl) {
      return {
        name: 'Jai',
        aliases: ['jai'],
        case_insensitive: false,
        keywords: {
          keyword: 'using proc defer context struct enum union scope module import export ' +
            'return if else for while switch case break continue cast new delete free ' +
            'null true false operator macro constant no_alias it it_index complete ' +
            'inline volatile soa aos array type alias remove differ where requires',
          built_in: 'New Delete Free resize push push_defaults copy length count data ' +
            'allocator TempAllocator DefaultAllocator malloc memset memcpy printf assert now random',
          type: 'int uint s8 s16 s32 s64 u8 u16 u32 u64 float float32 float64 bool string void any'
        },
        contains: [
          hl.C_LINE_COMMENT_MODE,
          hl.C_BLOCK_COMMENT_MODE,
          {
            className: 'meta',
            begin: /#[a-z_][a-z0-9_]*/i,
            relevance: 10
          },
          {
            className: 'symbol',
            begin: /@@?[A-Za-z_][A-Za-z0-9_]*/
          },
          hl.C_NUMBER_MODE,
          hl.QUOTE_STRING_MODE
        ]
      };
    });
    return true;
  }

  // additional-js 加载顺序不保证，等 hljs 出现再注册
  if (!register()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (register() || tries > 50) clearInterval(timer);
    }, 50);
  }

  // 注册后重新高亮页面上已渲染的 jai 代码块
  function rehighlight() {
    if (typeof hljs === 'undefined' || !hljs.getLanguage || !hljs.getLanguage('jai')) return;
    document.querySelectorAll('pre code.language-jai').forEach(function (block) {
      if (block.dataset.jaiHighlighted) return;
      try {
        hljs.highlightBlock(block);
        block.dataset.jaiHighlighted = '1';
      } catch (e) { /* 忽略单个块失败 */ }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(rehighlight, 100); });
  } else {
    setTimeout(rehighlight, 100);
  }
})();
