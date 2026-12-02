import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-markup-templating';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';

// Jai：Prism 无内置语法。以 clike 为骨架，补 Jai 特有的编译期指令、
// 注解、元编程符号与标准库标识符。
// 顺序敏感：directive / annotation 放在 comment 之后由 Prism 的 tokenizer
// 按 token 优先级处理，#import 这类不会被 clike 的 preprocessor 抢走。
Prism.languages.jai = Prism.languages.extend('clike', {
  comment: [
    { pattern: /\/\/.*/, greedy: true },
    { pattern: /\/\*[\s\S]*?\*\//, greedy: true }
  ],
  // #import / #run / #insert / #if / #modify / #assert …（编译期指令）
  directive: {
    pattern: /#[a-z_][a-z0-9_]*/i,
    alias: 'directive',
    greedy: true
  },
  // @ 注解（@Metadata / @struct 等）与 @@ 元编程标记
  annotation: {
    pattern: /@@?[A-Za-z_][A-Za-z0-9_]*/,
    alias: 'annotation'
  },
  keyword: /\b(?:using|proc|defer|context|struct|enum|union|scope|module|import|export|return|if|else|for|while|switch|case|break|continue|cast|new|delete|free|null|true|false|operator|macro|constant|no_alias|it|it_index|complete|inline|volatile|soa|aos|array|type|alias|forspec|remove|differ|where|requires)\b/,
  // Jai 基础类型 + 常用标准库标识符
  builtin: /\b(?:int|uint|s8|s16|s32|s64|u8|u16|u32|u64|float|float32|float64|bool|string|void|any|New|Delete|Free|resize|push|push_defaults|copy|length|count|data|allocator|TempAllocator|DefaultAllocator|context|malloc|memset|memcpy|printf|assert|now|random)\b/,
  // #if / #run 后常见的编译期函数命名惯例（大写开头且带下划线）
  'class-name': {
    pattern: /\b[A-Z][A-Za-z0-9_]*\b/,
    alias: 'class-name'
  }
});

Prism.languages.jai.string.pattern = Prism.languages.clike.string.pattern;

export default Prism;
