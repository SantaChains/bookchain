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

// Jai：Prism 无内置语法。以 clike 为骨架，补 Jai 特有的关键字与 # 编译期指令。
Prism.languages.jai = Prism.languages.extend('clike', {
  keyword: /\b(?:using|proc|defer|context|struct|enum|union|scope|module|import|export|return|if|else|for|while|switch|case|break|continue|cast|new|delete|free|null|true|false|operator|macro|constant|no_alias|it|it_index|complete|inline|volatile|soa|aos)\b/,
  directive: {
    pattern: /#\w+/,
    alias: 'keyword'
  },
  builtin: /\b(?:New|Delete|Free|resize|push|push_defaults|copy|length|count|data|allocator|TempAllocator|DefaultAllocator|context)\b/
});

Prism.languages.jai.string.pattern = Prism.languages.clike.string.pattern;

export default Prism;
