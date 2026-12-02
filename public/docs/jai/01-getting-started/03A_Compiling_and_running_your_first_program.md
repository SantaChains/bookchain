---
title: 03A Compiling and running your first program
section: 上手环境
---

# 第三章 – 编译和运行你的第一个程序

## 3.1 一些初步说明
  * Jai 源代码文件具有扩展名 **.jai**。但这只是一个约定，编译器不会强制你使用这个扩展名。

  * 在代码文件中，如同所有 C 类语言一样，每一行代码都以分号 **;** 结尾  
  你可以在一行中放置多行代码，只要用 ; 分隔即可，但这可读性不高。

   * 为维护代码，注释非常重要。在 Jai 中可以通过 _注释_ 来实现：  
   // 用于单行注释，在行首或行中  
   /*    
   …  
   \*/  
   用于多行注释   
   这些注释可以包含嵌套注释：/* 块 /* 嵌套 */ */  
   注释不会被编译。通常应尽量少用注释，一般变量名应表明其内容，过程名应说明其功能。

   * 就像你很快就会看到的那样，程序员使用空格和缩进使程序文本对人类更易读（编译器并不关心）。通常遵循以下规则：在 _每个缩进层级_，代码向右移动 _4 个空格_。
## 3.2 主入口

首先，创建一个名为 _jai_projects_ 的文件夹。
通过选择文件，打开文件夹来在 VSCode 中打开该文件夹。
现在创建一个新的（空）文本文件，并将其保存为 
*3.1_hello_sailor.jai*。 

现在尝试编译这个空文件：`jai 3.1_hello_sailor.jai`

编译器会报错：  
_In Workspace 2 ("Target Program"):
Error: 没有找到程序入口点。(指定的入口点名称是 'main'.)_

不必担心 Workspace 的问题，我们稍后会解释（参见 § 30.1）。
这表示什么？
这个错误告诉我们以下内容：  
每个 Jai 程序都需要一个名为 **main** 的所谓 _入口点_。 这是代码执行的起点，如同所有 C 类语言一样。  
毕竟，计算机需要知道从哪里开始执行你的程序！

在 Jai 语法中，这看起来像：

```jai
main :: () {
}
```
这只是一个名为 `main` 的 _过程_。
(Jai 将 **过程** 称为大多数其他语言称为 **函数** 的东西。)
main 过程不仅是起点，它还封装了整个程序执行从开始到结束。  
:: 表示 `main` 实际上是一个常量，我们稍后会解释（参见 § 5.2.2）。  
() 是参数列表，对于 main 来说它是空的。我们也不看到 ) 后面有 ->。这意味着 main 没有返回值，与 C 不同。  
然后是花括号 { }，其中包含按行执行的代码。

> 你可能会在初期遇到的错误是写成 main () :: {}。你会得到一个错误：... 这没有意义！ ;-)
> Jai 不需要像 proc、function 或 func 或甚至 fn 这样的特殊关键字来表示函数。

由于没有代码，它不会做任何事情。但这是第一个可以编译的程序！  
`jai 3.1_hello_sailor.jai` 现在输出：

```
运行链接器: "C:\Program Files (x86)\Microsoft Visual Studio\2019\Community\VC\Tools\MSVC\14.29.30133\bin\Hostx64\x64\link.exe" /nologo d:/Jai/jai*projects/.build/hello_sailor_0_w2.obj d:/Jai/jai*projects/.build/hello_sailor_1_w2.obj d:/Jai/jai*projects/.build/hello_sailor_2_w2.obj d:/Jai/jai*projects/.build/hello_sailor_3_w2.obj /OUT:hello_sailor.exe /MACHINE:AMD64 /INCREMENTAL:NO /DEBUG /IMPLIB:d:/Jai/jai*projects/.build/hello_sailor.lib /libpath:"C:\Program Files (x86)\Microsoft Visual Studio\2019\Community\VC\Tools\MSVC\14.29.30133\lib\x64" /libpath:"C:\Program Files (x86)\Windows Kits\10\Lib\10.0.18362.0\um\x64" /libpath:"C:\Program Files (x86)\Windows Kits\10\Lib\10.0.18362.0\ucrt\x64" -nodefaultlib libcmt.lib vcruntime.lib ucrt.lib kernel32.lib msvcrt.lib kernel32.lib
   创建库 d:/Jai/jai*projects/.build/hello_sailor.lib 和对象 d:/Jai/jai*projects/.build/hello_sailor.exp

Workspace 2 ("Target Program") 的统计信息：
Lexer 处理的行数：663 (包括空行和注释的 983 行。)
前端时间：0.043859 秒。  
llvm      时间：0.012493 秒。  

编译器  时间：0.056352 秒。  
链接器  时间：0.273129 秒。  
总计     时间：0.329482 秒。  
```

这显示了一些有用的编译器和链接器信息。你每次编译 Jai 代码时都会看到这些信息。
在 Linux 上，您将看到如下输出：

```
运行链接器: /home/ivo/jai//bin/lld-linux -flavor Gnu --eh-frame-hdr -export-dynamic -o hello_sailor /home/ivo/jai*projects/.build/hello_sailor_0_w2.obj /home/ivo/jai*projects/.build/hello_sailor_1_w2.obj /home/ivo/jai*projects/.build/hello_sailor_2_w2.obj /home/ivo/jai*projects/.build/hello_sailor_3_w2.obj /lib/x86_64-linux-gnu/crt1.o /lib/x86_64-linux-gnu/crti.o /lib/x86_64-linux-gnu/crtn.o -L /home/ivo/jai*projects --dynamic-linker /lib64/ld-linux-x86-64.so.2 -rpath='$ORIGIN' -L /lib -L /lib64 -L /usr/lib -L /usr/lib64 -L /usr/local/lib/x86_64-linux-gnu -L /lib/x86_64-linux-gnu -L /usr/lib/x86_64-linux-gnu -L /usr/local/lib -L /usr/lib/x86_64-linux-gnu/libfakeroot -L /usr/lib/wsl/lib -L /home/ivo/jai/modules/ --start-group /lib/x86_64-linux-gnu/libpthread.so /lib/x86_64-linux-gnu/libm.so /lib/x86_64-linux-gnu/libc.so /lib/x86_64-linux-gnu/libdl.so /lib/x86_64-linux-gnu/librt.so /home/ivo/jai/modules/stb_sprintf/linux/stb_sprintf.a --end-group

Workspace 2 ("目标程序") 的统计信息：
词法分析处理行数: 7582 (包含空行和注释的总计为 11448 行。)
前端时间: 0.096169 秒。  
llvm      时间: 0.080191 秒。  

编译器  时间: 0.176359 秒。  
链接      时间: 0.000830 秒。  
总计     时间: 0.177189 秒。  
```

我们不会再次显示此输出，除非它包含有趣的内容。
## 3.3 编译我们的第一个程序

### 3.3.1 编译期
你看到在编译阶段，只用了不到一秒的时间，这被称为**编译期执行**，很多事情都会发生。正如我们后面将要看到的（§ 3.3.4 和章节 § 26 和 30），Jai 在编译期间可以执行非常复杂的事情，甚至可以运行整个程序！  
但正如我们很快会看到的，当有实际程序执行某些操作时，Jai 总是编译得非常快。

让我们分析编译输出：
首先它显示完整的 _链接器命令_（这在出现问题时可能很有用）。在这里（在 Windows 上）我们看到 Microsoft 的 `link.exe` 在工作；在 Linux 上使用 `lld-linux` 命令。  
调用编译器会创建一个隐藏的 _.build_ 文件夹，在其中会生成如 _hello_sailor_1_w2.obj_ 这样的 `.obj` 文件，以及一个 `.lib` 和 `.exp` 文件。

链接器随后将所有这些文件和辅助库合并成一个可执行文件，Windows 上名为 _hello_sailor.exe_，Linux 和 macOS 上名为 _hello_sailor_。你还会看到一个扩展名为 `.pdb` 的文件，用于调试。

编译/链接产生一个单一的可执行文件作为输出：Jai 遵循 _单个编译单元模型_。  
你可以通过输入：`hello_sailor`（或者当源文件名为 `3.1_hello_sailor.jai` 时输入 `3`）来执行它。在 Linux 上则是 `./hello_sailor`
但正如预期的那样，仅有一个空的 `main` 过程，没有显示任何内容。

### 3.3.2 输出打印

现在我们想要显示一个问候语给水手，比如说：_Hello, Sailor from Jai!_  
这是一个字符串，必须用双引号 "" 包围，如：_"Hello, Sailor from Jai!"_。  
在 Jai 中产生输出，我们使用 `print` 过程，它可以将这个字符串作为参数，如下所示：

```jai
print("Hello, Sailor from Jai!");
```
这是一个完整的代码语句，因此必须以分号 **;** 结尾  
我们现在有以下代码：

```jai
main :: () {
   print("Hello, Sailor from Jai!");
}
```

让我们再次编译它：`jai 3.1_hello_sailor.jai`   
但有一个问题，我们得到了以下输出：

```jai
在工作区 2 ("目标程序")：
d:/Jai/The Way to Jai/3-Compiling_and_running_your_first_program/code/hello_sailor.jai:2,4:  
错误：未声明的标识符 'print'。

    main :: () {
       print("Hello, Sailor from Jai!");
...
``` 
错误  
**错误：未声明的标识符 'print'。**  
意味着编译器找不到 `print` 过程。这是因为这个过程在其他地方定义，位于一个名为 _Basic_ 的 **模块** 中。

为了让编译器清楚这一点，我们必须 **导入** 该模块，使用以下语句：`#import "Basic";`
在代码开头添加这个语句，使我们的代码文件看起来像这样：

```jai
#import "Basic";

main :: () {
   print("Hello, Sailor from Jai!");
}
```

现在编译成功，并生成了一个可执行文件！
### 3.3.3 运行时

当我们现在如上所示运行 _hello_sailor_ 可执行文件时，我们看到了预期的输出：  
_Hello, Sailor from Jai!_

恭喜：你已经编写出了第一个可以正常运行的 Jai 程序！

以下是一张截图，展示了在 VSCode 中编辑、编译和运行程序的过程：

![程序在 VSCode 中](/docs/jai/images/program_vscode.png)


Jai 程序二进制文件执行的阶段称为 **运行时**。  
编译期和运行时是非常不同的：
 1. 首先你使用命令 `jai program.jai`（省略可能的选项）在 **编译期** 或 **构建期** 编译程序。
 2. 然后你执行或运行可执行文件 `./program`，这发生在 **运行时**。
 注意：`jai` 命令只负责编译程序，不会执行它。
   
在编译期，你的代码会被仔细检查，如果需要会显示一个 _编译错误_ 并停止编译，不会生成可执行文件。如果你得到一个 _警告_（这种情况很少见），编译不会停止。只有当编译器和链接器能够顺利完成且没有错误时，才会生成可执行的二进制文件。

在运行时，程序仍可能因为遇到某些异常情况而停止执行（例如崩溃或恐慌），产生一个 _运行时错误_，例如在数组或字符串的边界检查过程中（当使用超出数组或字符串大小的索引时）或除以零的情况。

由于其强大的元编程能力，Jai 还可以  
在 **编译期** 运行程序！让我们看看实际效果。
### 3.3.4 编译期执行代码

创建一个名为例如 *3.2_hello_sailor_comptime.jai* 的新源文件，并在 main 之后（或之前）添加以下行：`#run main();`，这样我们就能得到：

```jai
#import "Basic";

main :: () {
   print("Hello, Sailor from Jai!");
}

#run main();
```

现在像以前一样编译程序，并仔细查看输出：
```jai
   Hello, Sailor from Jai!
   
   运行链接器: ...

   Hello, Sailor from Jai!
```

你看到以 _Running linker_ 开始的相同详细输出，如前所述。
但 **在** 链接开始之前（运行链接器，这属于 **_编译期_** !），你看到了我们的打印输出。
这表示 `main()` 已经在编译期执行了！
这是因为 **#run** 命令。这个所谓的 **指令** 告诉编译器在编译期执行 `#run` 后面的程序。所有指令都以 `#` 开头。
现在你意识到 `#import` 也是一个指令。

在 `#run main()` 的情况下，你可以在编译期运行整个程序（有关 `#run` 的更多信息，请参见 § 26.2）。
备注：当在 VSCode 中使用 §2.3.3 中定义的预定义设置运行程序时，你会看到相同的输出打印第二次。这是因为在这个命令 (`jai $fileName -exe a; ./a`) 中，程序也在运行时被执行 `./a`。

在 _Linux_ 上，我们可以使用 **#!** 机制，以便在编译期将 Jai 源文件作为脚本运行。在 *3.2_hello_sailor_comptime.jai* 的开头添加以下行：  
`#! /path/to/jai/bin/jai`  
这必须是你机器上 `jai` 可执行文件的完整路径，例如 /home/username/jai/bin/jai（默认可执行文件名为 jai-linux，我们在 § 2.2 中将其重命名为 jai）。
现在使用以下命令使脚本可执行：  
`chmod u+x ./3.2_hello_sailor_comptime.jai`
现在你可以通过输入以下命令执行你的 jai 脚本（在编译期运行）：  
`./3.2_hello_sailor_comptime.jai`

这会显示：  
**Hello, sailor from Jai!**
运行链接器: /home/ivo/jai//bin/lld-linux ...  
...  
这只是个漂亮的小技巧，并不是常用的做法。

> Jai 使用了很多指令，我们将在接下来的几章中讨论它们。你可以将它们视为对编译器的特殊指令。它们都以 **#** 字符开头。
### 3.3.5 一些备注

  1) 源代码文件名通常使用小写字母书写，如果需要的话用下划线分隔，例如 *hello_sailor.jai* 或 *struct_literals.jai*。绝不要在 Jai 文件名中使用空格字符！  
  > 注意：
  > 如果你确实需要处理包含空格的源文件（例如 *space invaders.jai*），可以在 Windows 上使用 "" 来编译源文件，如下所示：`jai "space invaders.jai"`  
  在包含多个代码文件的章节中，我们会将它们编号为 *3.1_hello_sailor.jai*。

  2) 你可能已经注意到显示的字符串后面紧接着操作系统（OS）提示符。你可以通过在字符串中添加一个换行符 _\n_ 来用空行分隔它们，如下所示：`print("Hello, Sailor from Jai!\n");`  
  编译并检查它。

### 3.3.6 错误

让我们看看一些其他的编译期错误。  
移除 print 语句末尾的 ; 并再次编译。编译器会给出以下错误信息：

```
d:/Jai/The Way to Jai/3-Compiling_and_running_your_first_program/code/hello_sailor.jai:4,37:  
错误：表达式后预期分号。

    main :: () {
       print("Hello, Sailor from Jai!\n")
```
这非常清晰：它会告诉你错误发生的行号（4）以及精确的列号（37）！  
你会发现 Jai 具有强大的编译检查和有用的错误信息，遵循着“在编译期解决错误比在运行时处理错误更好”的座右铭。  
此外，Jai 编译器会在遇到第一个错误时停止，并仅报告该错误，不会生成可执行文件。这意味着在修正错误后，下一次编译可能会提示新的错误！你必须继续修正这些错误，直到编译成功。

有时编译器会发出一个 _警告_ 而不是 _错误_；警告表示在代码中检测到了一些异常情况，但仍然会生成可执行文件。
### 3.3.7 退出程序
通常情况下，一个 Jai 程序会在执行完 `main()` 中的最后一个语句后停止。
在特殊情况下，程序可能会遇到运行时错误并崩溃，这意味着操作系统已经终止了程序。
Jai 还提供了 `exit` 过程来停止程序。这可以始终使用，但更具体地说，当遇到异常情况时使用，例如以下程序（参见 3.3_exit.jai）：

```jai
#import "Basic";

main :: () {
  print("Before exiting\n"); // => Before exiting
  exit(0); // 退出程序
  print("After exiting\n"); // <= 这行永远不会打印!
}
```
`exit` 之后编写的代码将永远不会被执行。
`exit` 必须向操作系统传递一个整数，以便调用我们 Jai 程序的脚本能够根据返回值采取相应操作。
典型情况是：  
   0: 所有内容都正常  
   < 0: 程序遇到了错误条件。

*练习：*   
尝试理解错误信息。
1- 删除 `main` 的闭合 }  
2- 删除 `main` 中的 () 参数列表  
3- 尝试改变 #import、main 过程和 #run 语句的顺序。

你将会注意到，在 Jai 源文件中定义和过程出现的顺序并不重要：`#import` 可以放在最后，`main :: () { }` 可以放在最前、最后或中间，等等。这是因为编译器会进行多次遍历（参见 § 4.1）。
*提示：* 通常来说，找到 `main` 是有用的，因此按照惯例，`main` 通常放在源文件的末尾（底部）。

4- 编写一个 Jai 程序，依次打印 "One" 和 "Two!"，然后在同一行打印 "Three!"（参见 *mini.jai*）。  
5- 调查编译器是否真的需要源文件具有 .jai 扩展名（参见 *mini.txt_）。