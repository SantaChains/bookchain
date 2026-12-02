---
title: 19B Get command-line arguments
section: 数组与字符串
---

# 19B - 获取命令行参数

经常需要在命令行启动程序时传入一些参数以改变程序的行为，例如：

        `prog1 arg1 arg2 arg3`
或:     
        `./prog1 arg1 arg2 arg3`

这是通过模块 _Basic_ 中的 `get_command_line_arguments` 函数实现的，该函数返回一个类型为 []string 的数组。

查看 *19B.1_command_line_args.jai*:
```jai
#import "Basic";

main :: () {
    args := get_command_line_arguments(); 
    defer  array_reset(*args);

    print("Number of command line arguments: %\n", args.count);
    print("The command-line arguments are:\n");
    for args {  // (1)
        print("Position: % - Value: %\n", it_index, it);
    }
}

/* 启动程序方式为: '19B.exe 42 "hello" 3.14'
Number of command line arguments: 4
The command-line arguments are:
Position: 0 - Value: 19B.exe
Position: 1 - Value: 42
Position: 2 - Value: hello
Position: 3 - Value: 3.14
*/
```

第(1)行打印出所有参数及其位置。从输出中我们可以看到，可执行文件的名称位于位置 0，真正的参数从位置 1 开始。
你可以使用 args[1]、args[2] 等方式访问这些参数。

下面是一个将所有命令行参数添加到字符串构建器中的示例程序：

查看 *19B.2_clargs_string_builder.jai*:
```jai
#import "Basic";
#import "String";

main :: () {
    args := get_command_line_arguments();

    builder : String_Builder;
    init_string_builder(*builder);

    if args.count > 1 {
        append(*builder, args[1]);
        for index: 2..args.count - 1 {
            append(*builder, " ");
            append(*builder, args[index]);
        }
    }

    append(*builder, "\n");
    print(builder_to_string(*builder));
}

/* 启动程序方式为: '19B.exe 42 "hello" 3.14'
42 hello 3.14
*/
```

模块 _Command_Line_ 提供了更复杂的命令行选项处理功能。