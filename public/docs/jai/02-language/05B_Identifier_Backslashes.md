---
title: 05B Identifier Backslashes
section: 语言基础
---

# 5B - 标识符反斜杠

此功能在此处展示（参见 *5B.ident_back.jai* ：）

```jai
#import "Basic";

main :: () {
    current_time: float64;
    last\  _time: float64;    // (1)

    hel\ lo := 5;
    print("%\n", hello);      // => 5
}
```

如你在 (1) 行所见，一个带有多个空格的 \ 可以插入到标识符中，以便在代码中对齐名称（例如：对于结尾相似但开头不同的变量）。  
这提高了代码的可读性，但使按变量名搜索变得困难。