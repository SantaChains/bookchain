---
title: 19C Get console input
section: 数组与字符串
---

## 19C - 获取控制台输入
（本节中的代码来自 Jai 社区维基。）  
在 Linux 平台上，从控制台（终端）窗口获取字符串输入非常简单：  

查看 *19.7_linux_input.jai*:
```jai
#import "Basic";
#import "POSIX";

main :: () {
  buffer: [4096] u8;
  bytes_read := read(STDIN_FILENO, buffer.data, buffer.count-1);  // (1)
  // <= 这是我的输入!
  str := to_string(buffer.data, bytes_read);                      // (2)
  print("这里是从控制台输入的字符串: %\n", str);
  // => 这里是从控制台输入的字符串: This is my input!
}
```

在行 (1) 中，来自 _POSIX_ 模块的 `read` 函数等待用户输入。用户按下 ENTER 键前输入的字符会被存储在 `buffer` 数组中。行 (2) 中的 `to_string` 函数（在 § 19.7 中讨论）将这些字符转换为字符串 `str`。实际上，`read` 是 libc 中的 C 函数。  
（参见 § 50 中另一个使用 `read` 的示例。）


在 Windows 平台上，我们可以直接使用 Windows API（即 Windows 内核32 系统库中的 `ReadConsoleA` 函数），这使我们的代码稍微复杂一些： 

查看 *19.8_windows_input.jai*.
```jai
#import "Basic";
#import "Windows";

kernel32 :: #system_library "kernel32";

stdin, stdout: HANDLE;

ReadConsoleA  :: (
    hConsoleHandle: HANDLE, 
    buff : *u8, 
    chars_to_read : s32,  
    chars_read : *s32, 
    lpInputControl := *void 
) -> bool #foreign kernel32;

input :: () -> string {
    MAX_BYTES_TO_READ :: 1024;
    temp : [MAX_BYTES_TO_READ] u8;
    result: string = ---;
    bytes_read : s32;
    
    if !ReadConsoleA( stdin, temp.data, xx temp.count, *bytes_read )
        return "";

    result.data  = alloc(bytes_read);
    result.count = bytes_read;
    memcpy(result.data, temp.data, bytes_read);
    return result;
}

main :: () {
    stdin = GetStdHandle( STD_INPUT_HANDLE );
    str := input();   // (1) <= 这是我的输入!
    print("你输入的是: %\n", str);
    // => 你输入的是: This is my input!
}
```

同样，输入被读取到 []u8 缓冲区 `temp` 中，然后通过 `memcpy` 复制到 `result` 字符串中。