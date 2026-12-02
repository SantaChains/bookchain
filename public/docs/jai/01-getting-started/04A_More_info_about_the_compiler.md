---
title: 04A More info about the compiler
section: 上手环境
---

# 第四章 – 关于编译器的更多信息
## 4.1 一般信息

在第一个版本中，Jai 编译为 C 语言，然后使用 gcc 或 LLVM clang C 编译器进行编译。  
现在编译器（用 C++ 编写）首先生成一种 IR（中间表示）_字节码_。然后通过 LLVM 工具链将其转换为 LLVM IR 代码，再转换为机器码，或者由 x64 后端直接生成机器码。  

编译器的规模随着其发展而增长：  
  - 初期阶段：10,000 行代码（LOC）  
	- 添加 LLVM 后端、宏、运算符重载、多返回值、联合体等后，增长到约 50,000 行代码  
	- 添加内联汇编支持后，增长到约 75,000 行代码  
	- 现在约为 87,000 行代码。（？更新？）  
目前编译器源代码是专有的（2026 年 1 月），在不久的将来不会实现自托管（即：不是用 Jai 编写的）。编译器速度非常快：即使是 250,000 行代码的典型调试构建，也能在不到 1 秒内完成处理。

> 为了进一步减少构建时间：
> * 在编译前删除 .pdb 文件
> * 为 x64 后端编译

编译器不像 C++ 那样以单次扫描、按词法顺序处理代码。相反，编译器会进行多次扫描以查找所有定义（如果需要的话）。这意味着_前向声明不是必需的_，并且_定义和声明的顺序无关紧要_。

编译器使用手动编写的_递归下降自顶向下解析器_。它作为作业系统以_多线程_方式运行。  

以下是编译器架构的总体结构图：  
![编译器结构图](/docs/jai/images/compiler_schema.png)

如图所示，Jai 源代码首先被转换为_抽象语法树_（AST），然后再转换为内部的_字节码_。

开发者可以在编译时修改生成的 AST（参见元编程和宏 § 26），并通过_编译器消息循环_访问编译器（参见 § 30.5）。

## 4.2 内部字节码解释器
Jai 可以在编译期间运行其字节码，例如使用 `#run` 命令。这是可能的，因为编译器包含一个_字节码解释器_。  

当在编译期间运行一个过程（函数）或程序时，其字节码由该解释器执行。结果（例如：值的计算、通过元编程构建过程等，参见 § 26）被反馈到源代码中，然后编译器继续正常工作。  

在运行时，Jai 可执行文件（二进制文件）直接运行机器码。

## 4.3 前端
上述结构图中的 AST 和字节码框组成前端，主要由 Jon Blow 编写。  
在编译过程中，该阶段所花费的时间例如报告为：  
_前端时间：0.078980 秒_
## 4.4 后端
后端是将内部字节码转换为可执行机器码的部分。

存在两种编译器后端：_x64_ 后端和 _LLVM_ 后端。

**x64 后端**是由 J. Blow 及其编译器团队从头开始开发的。它将内部字节码转换为 x64 机器码。它生成代码速度快，但没有进行任何代码优化。
它主要用于开发阶段，但由于 x64 和 llvm 总编译时间的差异可以忽略不计，目前并不需要使用它。

在编译过程中，所花费的时间例如报告为：  
_x64 时间: 0.534119 秒。_

**LLVM 后端**是默认的。可以通过 `jai -llvm filename.jai` 显式指定，但作为默认选项，可以省略 `-llvm`。
在这个 LLVM 编译链中，Jai 内部字节码进一步转换为 LLVM IR 代码。

LLVM 是一个外部编译器 [工具链](https://en.wikipedia.org/wiki/LLVM)，它能够进行更复杂的代码优化，但代价是编译速度更慢。你可以免费获得所有 LLVM 优化，以及 LLVM 支持的所有架构和平台。它更慢，但使用 LLVM 编译发布版本仅在最终发布或特定平台和目标时需要。
它主要用于生产环境，当部署应用程序时使用。

在编译过程中，所花费的时间例如报告为：  
_llvm 时间: 0.062771 秒。_

前端时间与后端时间的总和则报告为：    
_编译时间: 0.587162 秒。_    
_前端时间 + x64 时间 = 编译时间（对于 x64 后端）_  
_前端时间 + llvm 时间 = 编译时间（对于 llvm 后端）_
## 4.5 链接
后端编译器在隐藏的 _.build_ 文件夹中生成多个编译产物（在 Windows 上为 .obj、.exp 和 .lib 文件）。链接器（在 Windows 上为 _link.exe_ 从 MSVC，在 Linux 上为 _lld-linux_，在 macOS 上为 _lld-macos_）的任务是将这些目标文件和（有时）操作系统特定的静态库合并为一个输出可执行文件（在 Windows 上为 .exe）。  
链接所花费的时间例如报告为：  
_Link      time: 0.328986 seconds._

在 Windows 上使用 llvm 后端的链接阶段可能比编译阶段慢 3-30 倍。  
最后，编译和链接时间的总和报告为 _Total time:    0.425573 seconds._  
	编译时间 + 链接时间 = 总时间 

这里再次给出一个完整的输出示例：

```jai
Stats for Workspace 2 ("Target Program"):
Lexer lines processed: 6481 (11075 including blank lines, comments.)
Front-end time: 0.054479 seconds.
llvm      time: 0.042108 seconds.

Compiler  time: 0.096587 seconds.
Link      time: 0.328986 seconds.
Total     time: 0.425573 seconds.
```
- 实验： 
   使用 llvm 和 x64 后端编译程序 _4.1_hello_sailor.jai_（我们稍后将讨论该程序），并比较不同的时间：

**llvm**:
Lexer lines processed: 9915 (15691 including blank lines, comments.)
Front-end time: 0.024913 seconds.
llvm      time: 0.041086 seconds.
Compiler  time: 0.065999 seconds.

Link      time: 0.248504 seconds.
Total     time: 0.314503 seconds.

**x64**:
Lexer lines processed: 9915 (15695 including blank lines, comments.)
Front-end time: 0.024845 seconds.
x64       time: 0.042985 seconds.
Compiler  time: 0.067830 seconds.

Link      time: 0.255121 seconds.
Total     time: 0.322952 seconds.

## 4.6 架构  
LLVM 的一大优势是它具有 _平台无关性_：它可以为多种平台生成可执行的二进制代码，其中包括游戏主机。  
目前，Jai 支持：  
    •  仅支持 x86 架构（以及有限的 Nintendo Switch 支持）。  
    •  操作系统 / 平台：Windows、Linux（Ubuntu）、macOS 支持，至少一个游戏主机
## 4.7 调试与发布构建  
在开发过程中，你将使用正常的 _调试构建_，这是默认选项，因为当你遇到问题时希望获得尽可能多的信息。例如，会生成包含调试信息的 .pdb 文件，显示堆栈跟踪信息，并且必须禁用可能隐藏错误行为的优化。  

在经过充分的测试后，当你决定应用程序已准备好发布时，你将希望部署一个 _发布版本_，该版本针对速度进行了优化。此时你不需要任何调试或堆栈跟踪信息，并且需要启用所有优化。在这一阶段，你将希望使用 llvm 后端和 -release 选项，如：`jai -release program.jai`  

另一种更可取的方式（因为你可以更精细地调整该过程）是在 Jai 构建系统本身中定义这些设置（参见 § 30.4）。  

实验：  
比较使用 llvm 和 x64 构建生成的可执行文件大小，在调试和发布模式下：  
**可执行文件大小：**  
```
调试构建：              命令：
x64:  367 MB test(async)   jai -x64 .\4.1_hello_sailor.jai
llvm: 268 MB               jai .\4.1_hello_sailor.jai
发布构建：
x64: 314 MB                jai -release -x64 .\4.1_hello_sailor.jai
llvm: 122 MB               jai -release .\4.1_hello_sailor.jai
```  

[4B - 命令行中提供代码的选项](/jai/01-getting-started/04B_Options_for_giving_code_at_the_command-line)    
[4C - 预加载模块](/jai/01-getting-started/04C_The_Preload_module)    
[4D - 内存管理](/jai/04-memory/04D_Memory_management)    
[4E - Jai 启动时发生了什么？](/jai/01-getting-started/04E_What_happens_when_Jai_starts_up)