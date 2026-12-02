---
title: 20A 调试
section: 进阶特性
---

# 第20章 - 调试

有时候你的程序行为与预期不同，其原因并不明显。这（希望）是程序逻辑中的错误，通常比较容易检测。但有时也可能是因为内存管理不佳，或者一些意想不到但有效的编译器行为。最糟糕的情况可能是编译器本身的错误。  
当程序崩溃时，寻找错误原因就更加紧迫。在Jai中，这可能发生在运行时，也可能发生在编译期执行时。  
在所有这些情况下，我们需要一个良好的调试工具，以便快速找到原因。让我们看看Jai及其生态系统在这方面提供了哪些工具。

首先我们关注一个非常明显的情况，  
查看 *20.1_crash.jai*:

```jai
// #run main(); // 取消注释以在编译期进行调试

main :: () {
    a := 0;
    b := 1 / a; // (1) 会导致崩溃
    
    write_string("Done!"); // (2) 将永远不会被打印!
}
```
在行(1)中，我们进行了除以零的操作，这将始终导致崩溃。行(2)中的字符串"Done!"将永远不会被打印。
（尝试运行 b := 1/0 将导致编译器错误：错误：除以零。）
仅仅运行这个程序在Windows上会得到以下输出：
```text
程序崩溃。打印堆栈跟踪：
handle_exception                  c:\jai\modules\Runtime_Support_Crash_Handler.jai:211
... (跳过操作系统内部过程)
main                              d:\Jai\The_Way_to_Jai\examples\20\20.1_crash.jai:5   
```

从中我们可以看到Jai有一个用于运行时支持的崩溃处理模块，并且崩溃发生在行(5)，我们的编辑器告诉我们这确实是行 `b := 1/a;`

## 20.1 一些通用策略
Jai或操作系统在程序崩溃时几乎总是会显示一条消息。为了排除没有输出的崩溃可能性，有一个不错的技巧：在 `main()` 的第一行设置  
`defer print ("Program ended gracefully.\n");`  
这样，如果这个输出没有显示，你就知道程序以无声崩溃的方式结束。  
*如果你看不到这个输出，说明发生了不好的事情。*

### 20.1.1 打印调试
通过在每个可疑的程序过程中插入 `print("Entering proc1");` 和 `defer print("Exiting proc1");` 语句，将错误定位到某个特定的程序过程 `proc1` 中。

```jai
proc1 :: () {  // 可能包含错误？
  print("Entering proc1\n");
  print("var v is %\n", v);
  defer print("Exiting proc1\n");
}
```

当你找到有错误的程序过程后，使用打印语句如 `print("var v is %\n", v);` 显示变量的值。  
或者当它是一个指针时，使用：`print("pointer ptr points to %\n", ptr.*);`  
明显的缺点是这需要大量工作，而且额外的行会弄乱你的代码。  
但你也可以在编译期这样做！只需让编译器打印出某个变量 `var1` 的值或类型，就可以快速检查非常热的代码路径中的变量 `var1` 的值或类型，使用 
`#run print("value: %, type: %", var1, type_of(var1));`  
这不会在你运行程序时显示。
### 20.1.2 断言调试
一种稍好的解决方案是使用断言语句来测试条件（参见 § 6.1.3）。当你知道变量 var 必须具有值 val 时，你可以在适当的位置写下  
`assert(var == val);`  
当断言失败时，你知道在执行该语句的函数中出现了问题。

与 `print` 相比，一个大优势是你可以保留代码中的 `assert` 语句。这是通过编写 `ENABLE_ASSERT=false` 来实现的，例如通过导入 _Basic_ 的方式：`#import "Basic"()(ENABLE_ASSERT=false);`  
（ENABLE_ASSERT 是 _Basic_ 的一个程序参数，默认为 true，参见 § 8.7）。
这样你就可以在代码中保留断言，它们不会被编译。因此不会有性能损失，但你可以通过将此参数改为 true 来快速启用它们，以便在生产代码中查找问题！  
我们已经展示了如何使用断言来捕捉空指针解引用错误（参见 § 10.3）。也请查看 § 20.2.1 中非常类似的 `#assert`。

## 20.2 编译期执行调试
原则上（尽管很少见）程序可能在编译期执行时崩溃。但由于我们可以在编译期运行任何正常程序，因此可以检查崩溃并查看是否更容易在此时找到错误。
> 一个备注：编译期和运行期代码执行之间有一些微妙的差异。因此可能出现运行期错误在编译期不会出现的情况，例如：字符串字面量可以在编译期更改，但不能在运行期！

### 20.2.1 #assert 调试
你也可以使用 **#assert** 指令进行编译期断言。
这些指令的形式为：`#assert condition message`  
这仅在编译期运行。

参见 *20.2_assert.jai*:
```jai
#assert true "This will never be shown\n";
#assert false "I just wanted you to fail\n";

// => 在编译期：
// 错误：编译期断言失败。"I just wanted you to fail"

//     #assert true "This will never show\n";
//     #assert false "I just wanted you to fail\n";

// 信息：在工作区 2（"目标程序"）中，构建目标 'assert'。
```

如果条件为 false，编译会停止并显示：
	错误：编译期断言失败
	message。  
这可用于在编译和运行之前检查关键条件是否满足。

编译期和运行期断言可以结合使用（这里我们想检查 y 是否不等于 0）：
```jai
#if is_constant(y) {  
    #assert(y != 0);      // 编译期断言
} else {
    assert(y != 0);       // 运行期断言
}
```
### 20.2.2 编译期交互式 Jai 调试器
如何在编译期运行时进行调试？只需在程序 20.1 的源代码开头或结尾添加 `#run main();`。当你现在编译时，会得到以下输出：
```text
>jai 20.1_crash.jai
错误：Jai 在运行程序时遇到了异常并终止。

命令行参数：
  jai  20.1_crash.jai

此崩溃发生在编译期执行工作区 #2 期间，因此可能是用户程序中的错误，而不是编译器的错误。

以下是用户程序的堆栈跟踪：

                    main (D:/Jai/The_Way_to_Jai/examples/20/20.1_crash.jai:5,10)
            body of #run (D:/Jai/The_Way_to_Jai/examples/20/20.1_crash.jai:1,6)

如果你想在编译期执行时交互式调试崩溃，请使用 -debugger 命令行选项运行编译器。
```

输出再次显示问题发生在第 5 行。最后一行也告诉我们如何启动 Jai 的 **内置交互式调试器**。通过以下命令在崩溃点进入交互式调试器：

`jai -debugger 20.1_crash.jai`

我们现在得到与之前相同的输出，接着是：
```jai
    b := 1 / a; // (1) 引发崩溃

   3|        binop   v2, v3 / v1
v3 = 1, v1 = 0
>
```

显示了崩溃行，以及导致错误的 Jai 字节码行，以及变量的值！这足以解决我们这个简单的错误，但还有一个交互式 **调试器提示符 >**  
在 > 提示符处输入 **?** 可以查看此调试器中的可用命令：
```text
------------------------- 命令帮助 -------------------------
c, cont, continue: 继续运行，不为每条指令暂停调试器。

n, next: 执行下一条指令。

q, quit: 退出编译器（关闭所有工作区）。

r, return, finish: 运行直到从当前过程返回。

v(number): 打印该值编号。例如：v5。

w, where: 显示当前调用栈。

?, h, help: 打印此帮助文本。
----------------------------------------------------------------
>
```

你可以使用 w 查看当前调用栈，使用 vn 显示所有变量值，并使用 n 继续执行：
```text
> v3
v3 = 1
> v1
v1 = 0
> w
            main (D:/Jai/The_Way_to_Jai/examples/20/20.1_crash.jai:5,10)
            body of #run (D:/Jai/The_Way_to_Jai/examples/20/20.1_crash.jai:1,6)
>
```

使用此工具可以调试每一个 Jai 程序。
要使用字节码调试器调试整个程序，你可以执行 `#run main()`。
### 20.2.3 #dump 指令
有时在追踪问题时，查看由一个过程生成的字节码可能会很有用。这个字节码可以通过 **#dump** 指令在编译期显示出来：

参见 *20.6_dump.jai*
```jai
#import "Basic";

add :: (n: int, m: int) -> int #dump {      // (1)
    return n + m;
}
    
main :: () {
    print("Adding 2 and 3 gives %\n", add(2, 3)); // => Adding 2 and 3 gives 5
}

/*
'add' 的反汇编代码位于 d:/Jai/testing/test.jai:3
- 栈大小 0

-------- 基本块 0 -------- 定义 v4-20 --------

           (无支配)

   0|        binop   v4, v1 + v2
   1| return_value   v4 -> 1
   2|       return
   */
```

我们将指令放在函数体开始之前（见行 (1)）。这样生成的字节码会在编译器输出中，链接器输出之前显示出来。
## 20.3 使用 Visual Studio 的外部调试器调试运行时崩溃
在 Windows 上，我们希望使用 **Visual Studio**（VS）的外部调试器（要跟随本教程，您必须安装至少 Microsoft Visual Studio Community Edition 2019）。  
为此，我们需要 _Debug_ 模块。程序 20.3_crash.jai 与 20.1 相同，只是添加了使用 Debug 的代码：

查看 *20.3_crash.jai*:
```jai
Debug :: #import "Debug";   // (1)
#import "Basic";

main :: () {
    Debug.init();           // (2)

    a := 0;
    b := 1 / a;         // 引发崩溃

    print("Done!");     // 将永远不会到达!
}
```
这包括第 (1) 行用于导入 Debug 模块，并给它命名为 `Debug`，以便我们可以使用这个名字调用其过程。在第 (2) 行，程序开始时初始化了该模块。
现在编译 Jai 程序，以生成 .exe 和 .pdb 文件（名为 20.exe 和 20.pdb）：`jai 20.3_crash.jai`
然后运行此程序时，会弹出一个调试器窗口（在 Windows 上选择即时调试器），显示文本：“选择一个调试器附加到 20.exe”。
点击 OK：这将启动 VS 2019 调试器。  
然后 Visual Studio 开始加载许多 dll 的符号文件，这可能需要几分钟（这仅在第一次发生）。然后您会看到一个窗口：
`异常抛出：20.exe 触发了断点。`  

关闭此窗口，然后在 Runtime_Support.jai 中击中了一个断点，显示了反汇编屏幕。
多次按 F10（或 F11），然后显示以下窗口：
`未处理的异常在 0x00007FF654CE074B 处的 20.exe：0xC0000094：整数除以零。`  
在反汇编窗口中，显示了语句 `b := 1 / a;`，在左侧的局部变量窗口中可以看到 a 和 b 的值。
停止调试会话（SHIFT+F5）  
关闭时，当 VS 询问您保存 20.sln 解决方案文件时，请点击 OK。

现在再次打开 sln 文件（双击）使用 VS。从菜单中选择“以调试方式启动”（F5），VS 会显示 .jai 源文件在崩溃发生的行：`未处理的异常在 0x00007FF6A973BFBB 处的 20.exe：0xC0000094：整数除以零`。停止调试会话。  
现在您可以在 .jai 文件中设置断点（点击代码行旁边的灰色边距）。开始调试，VS 调试器会在该位置停止。变量的值在 Debug / 窗口 / 局部变量屏幕上显示。使用 F11 或 F10，或使用调试菜单项继续执行。

![VS 调试](/docs/jai/images/VSdebug1.png)
## 20.4 调试通用代码
如果你已经定位到错误发生的位置，可以在 Jai 代码中某个位置附加到调试器。

查看 *20.4_debugging.jai*:
```jai
#import "Basic";
Debug :: #import "Debug";

ac := "Budapest";

main :: () {
    print("ac: %\n", ac);
    ac = "Tokyo";
    print("ac: %\n", ac);
    n := 3;
    m := 7;
    Debug.attach_to_debugger();     // (1)
    Debug.breakpoint();             // (2)
    for 1..4 {
        n += 1;
        m += n * 2;
        if m == 37      Debug.breakpoint();             // (3)
        print("\n% after % times", m, it);
    }
    print("\n\n");
    print("%\n", n);  // => 7
    print("%\n", m);  // => 51
}

/* 
ac: Budapest
ac: Tokyo
15 after 1 times
25 after 2 times
37 after 3 times
51 after 4 times

7
51
*/
```

将此代码插入到你希望开始调试会话的程序行中：
```jai
Debug.attach_to_debugger();
Debug.breakpoint();
```

现在编译并执行程序。当到达断点时，会弹出一个对话框询问将 VS 调试器附加到正在运行的程序。然后进入调试会话，你可以使用 F11 和 F10 进行导航，等等。你可能会看到汇编代码，以及来自 Runtime_support.jai 的代码。最终，你会进入 Jai 程序。你也可以在 Jai 代码中设置新的断点。

![VS 调试通用代码](/docs/jai/images/VSdebug2.png)

**练习**  
在嵌套循环中 i 得到值 3 时调试 *debugging2.jai* 的代码。

## 20.5 使用 natvis 调试
通过使用 natvis 文件，可以使得调试更加方便（特别是对于复合数据结构如数组、结构体、Type_Infos 和一些 Math 模块类型）。

natvis 支持文件可以在发行版的 editor_support\msvc\jai.natvis 和 jai.natstepfilter 中找到。安装方法如下：

1. 将 jai.natvis 和 jai.natstepfilter 复制到 "%USERPROFILE%\Documents\Visual Studio 2022\Visualizers" 或 "C:\Program Files (x86)\Microsoft Visual Studio\2019\Community\Common7\Packages\Debugger\Visualizers"（适用于 Visual Studio 19）。
2. 在编译项目时，将 -natvis 作为参数传递给 jai 编译器。例如，"jai first.jai -natvis"

`jai 20.5_array_of_structs.jai -natvis`

然后按照前一节所述的调试指令运行可执行文件。

有关如何安装或自定义 natvis 文件的说明，请参见 [此处](https://docs.microsoft.com/en-us/visualstudio/debugger/create-custom-views-of-native-objects)。
如需更多信息，请参见 [这篇文章](https://simoncoenen.com/blog/programming/Natvis)。
## 20.6 WinDbg 调试工具
在 Windows 平台上进行调试，一个新的工具是 WinDbg 预览应用，它可在 Microsoft Store 中免费获取（处于预览阶段）。它可以用于调试内核模式和用户模式代码，分析崩溃转储，并在代码执行时检查 CPU 寄存器。  
你可以从 [Microsoft Store](https://apps.microsoft.com/store/detail/windbg-preview/9PGJGD53TN86) 免费下载它，无需安装 Visual Studio 即可获得良好的调试体验。

编译你的源文件并启动可执行文件。
从菜单栏中选择“文件” -> “开始调试” -> “启动可执行文件”。  
打开源文件以打开 .jai 源文件，在其中你可以设置断点并逐步执行代码。使用“局部变量”和“监视”窗口来监控变量：  

![WinDbg 窗口](/docs/jai/images/WinDbg.png)

如需更多关于 Windows 调试的信息，请参阅 [Microsoft 调试器下载文档](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/debugger-download-tools)。

## 20.7 一些通用信息
_Basic_ 模块提供了一个内置的内存调试器，详见 § 21.4 中的使用方法。

对于 Linux 和 macOS，正在构建一个名为 **Smash** 的用 Jai 编写的调试器：[Smash](https://github.com/rluba/smash)。

Jonathan Blow 使用 Visual Studio 来调试编译器（C++），并使用 [RemedyBG](https://remedybg.itch.io/remedybg) 来调试 Sokoban 游戏。