---
title: 02B Compiler command line options
section: 上手环境
---

# 2B - 编译器命令行选项
输入 `jai -help` 或 `jai -?` 可查看所有可用选项。

一个最小的 jai 命令结构如下：  
`jai -option1 -option2 program.jai`  
它可以包含 0 个或多个选项。

**示例：**  
`jai program.jai`  : 不带选项，默认使用 LLVM 后端。  
`jai -x64 -release program.jai`  : 使用 x64 后端并生成一个优化的发布版本二进制文件。

也可以在源文件名之后添加选项，如下所示：  
 `jai program.jai -x64`

一个使用所有可能参数的完整 jai 命令如下：  
`jai <options> program.jai - <用户元编程参数> -- meta <自定义元编程> +Plugin -plugin 选项` 

`<用户元编程参数>` 也称为编译器命令行参数（参见 § 30.8）。  
每个以 `-` 开头的参数都会被编译器忽略，并传递给用户级元程序以供其使用。  
任何不以 `-` 开头且在 `- ` 之前的参数，都是要编译的文件名。

**示例：**  
`jai 30.7_build_and_run2.jai - run`  : 参见 § 30.9  
`jai program.jai -- import_dir "d:/Jai/my_modules" meta Build` : 参见 § 30.5  
`jai -x64 program.jai - info for compile_time 执行`  
`jai example.jai -plug My_Plugin --- import_dir ../../` : 参见 § 36

jai 命令的帮助文本可在模块 *Default_Metaprogram* 中找到。此模块还将选项转换为编译器使用的构建选项（参见 § 30.4）。

以下是可能的选项：

**后端：**  
 `-x64`              默认使用 x64 后端（除非被元程序覆盖）。

 `-llvm`             默认使用 LLVM 后端（除非被元程序覆盖）。LLVM 是默认的后端。

**命令行参数：**  
 `-add arg`          将字符串 'arg' 添加到目标程序中作为代码。  
                     示例：`-add "MY_VARIABLE :: 42"`；

 `-run arg`          启动一个 #run 指令，解析并运行 'arg' 作为代码。  
                     示例：`-run write_string(\"Hello!\n\")` 或 `-run procedure()`

**调试：**  
 `-debugger`         如果编译期执行时发生崩溃，进入交互式调试器。  
 `-debug_for`        启用对 for_expansion 宏的调试。（否则调试器永远不会进入这些宏，以更方便地逐步执行 for 循环。）  
 `-very_debug`      构建一个非常详细的调试版本，即添加比通常更多的调试功能，这会导致运行速度变慢但能发现更多问题。

`-msvc_format`      使用 Visual Studio 的错误信息格式。

 `-natvis`           在调试信息中使用与 natvis 兼容的类型名称（如 array\<T\> 而不是 [] T 等）。

 `-verbose`          输出一些关于此元程序正在执行什么的额外信息。

**输出：**  
 `-output_path`      设置输出文件（如可执行文件）的路径。  
 `-exe name`         设置目标工作区的输出可执行文件名为 'name'。  
 `-no_color`         禁用输出消息中的 ANSI 终端着色。
-quiet            减少编译器的（统计）输出 

**模块**:  
 -import_dir arg   将此目录（arg 是 path/to/dir）添加到 #import 搜索的目录列表中。可以多次使用。（参见 § 12.12）。 
 -- import_dir arg  当导入元程序的模块时，使用 -- 来使用相同选项（参见 § 30.5）

**性能**:  
 -release          构建发布版本，即告诉默认元程序禁用堆栈跟踪并启用优化。此编译使用 LLVM 后端 -O2 优化

 -release_debug   构建一个优化程度稍低的发布版本，并保留用户级别的堆栈跟踪（这会消耗 CPU 周期，但有助于调试）。

 -no_dce     关闭死代码消除。这是一个临时选项，提供是因为死代码消除是一个新且可能不稳定的功能。这将最终被移除；关闭死代码消除的首选方式是通过构建选项。

 -no_check   不导入模块/检查并运行在代码上。结果是你不会得到诸如 `print()` 调用之类的增强错误检查。如果你想要替换你自己的错误检查插件，或用于已知良好的构建的更高速度，请使用此选项。

 -no_check_bindings   在运行模块/检查时禁用模块绑定检查。如果由于 -no_check 而未运行模块/检查，此选项不起作用。

 -no_split    在使用 LLVM 后端编译时禁用拆分模块。

 no_inline    禁用整个程序中的内联（在调试时很有用）。

 -no_backtrace_on_crash    不捕获操作系统级别的异常并在程序崩溃时打印堆栈跟踪。这会减少启动时导入的代码量。根据你的操作系统（例如在 Windows 上），崩溃可能看起来像静默退出。

 -context_size n  设置 #Context 的大小，以字节为单位（你只有在程序有非常大的上下文时才需要此选项）。示例：-context_size 2048


**元程序**  
 -- meta MetaProgram  用 MetaProgram 替换默认的元程序。
 -- 命令行参数不是用于编译器本身的；
 它们是从默认元程序传递给你的编译期执行环境的。 

**其他**:  
 -no_cwd  关闭编译器初始更改工作目录的功能。这是一个临时选项，提供是因为工作目录的政策是新的，仍在完善中。

 -version      打印编译器的版本。

 -report_poly  编译完成后打印多态报告。  

其他 _硬编码的编译器前端选项_:
要查看这些，请输入：`jai -- help`

其输出以下附加选项：  
开发者选项：`import_dir name, meta metaprogram_name, -no_jobs, -randomize, -seed some_number, -extra, -chaos`

==== 插件 ====
 -plug name  或 -plugin name  将模块 'name' 导入元程序并用作插件。  

在单个短横线之前的部分，但在上述所有其他此类参数之后，
你可以使用参数来调用插件。这些参数以 + 开头，然后是你要调用的插件模块名称。

示例：`jai -x64 program.jai -verbose **+Icon** -icon icon_filename.ico **+Autorun**`

每个 + 调用一个新的插件，且该 + 和下一个 + 之间的所有参数都会发送给该插件。在上面的示例中，-icon 是仅由 Icon 插件处理的命令行选项（名称 "-icon" 当前有些混淆，我们之后会更改！）

下面是一个同时使用单独短横线和插件调用的示例：

示例：`jai -x64 program.jai +Icon -icon icon_filename.ico +Autorun - 调用元程序的参数放在这里`

这些选项与其他编程语言相比故意保持简洁。正如我们之后将看到的，Jai 提供了一个非常复杂的系统来构建你的应用程序，并且可以从 Jai 代码本身设置这些选项（参见 § 30）。它倾向于使用 _代码配置_，这在所有平台上都是一致的，并让你使用你熟悉的 Jai 编程语言。这与许多其他编程语言环境形成了鲜明对比，那些环境中通常有复杂的构建系统，往往使用另一种语言，而且根据你所处的平台还会有所不同。

> 注意：这与获取程序本身的命令行参数不同（参见 § 19B）。