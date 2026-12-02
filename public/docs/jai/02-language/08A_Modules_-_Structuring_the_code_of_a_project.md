---
title: 08A Modules - Structuring the code of a project
section: 语言基础
---

# 第8章 – 模块 - 构建项目的代码结构

一个 Jai 项目由一个启动文件组成，通常称为 `main.jai`，其中包含 `main :: ()` 入口点过程。
在 § 3.2.2 中我们看到了如何通过使用 `#import` 来导入项目中的模块。我们在 § 4C 中遇到了隐式加载的 _Preload_ 模块。

**查找标识符名称**  
当在编译过程中遇到类型、变量或过程的标识符时，编译器首先会在当前源文件中查找。然后它会搜索导入的模块（如果有的话，参见 § 8.1），还会搜索已加载的文件（参见 § 8.2）。

导入的模块每次编译程序时都会从源代码中完整地构建。
## 8.1 使用模块组织代码
模块主要包含常用代码，用于提供基本功能，这在大多数语言中被称为 _标准库_。例如：要使用 `print` 函数，我们必须使用 `#import "Basic";` 导入 _Basic_ 模块。

模块存储在 _jai\modules_ 文件夹中。
它们在机器上全局安装，因此所有 Jai 应用程序都需要使用相同的模块集合。
> 一个系统将被设计为，你使用的模块会被复制到你的应用程序本地。优势是你可以拥有一个稳定的构建，除非你决定更新这些模块，否则不会随机出错（参见 § 8.5）。

一个模块可以是一个源文件，或者一个包含 `module.jai` 和多个源文件的文件夹。
模块名通常首字母大写，但也有一些例外。

当一个模块（例如 TestScope）未找到时，编译器会报错：
`Error: 无法在任何模块搜索目录中找到名为 'TestScope' 的模块。

    #import "Basic";
    #import "TestScope";

Info: ... 搜索路径 'c:/jai/modules/'。`

Jai 在这个搜索路径中查找：
* 一个名为 `TestScope.jai` 的文件
  一个模块确实可以只是一个文件，例如 `Random.jai`，可以通过 `#import "Random";` 导入。
  如果没有找到这个：
* 一个名为 `TestScope` 的子文件夹，其中包含一个 `module.jai` 源文件。
  当一个模块包含多个文件时，你需要为该模块创建一个与模块名相同的文件夹，并在其中包含一个 `module.jai` 文件。`module.jai` 文件通常用于通过 `#load` 指令将该文件夹中的所有源文件组合在一起。
  例如，_Basic_ 模块有自己的文件夹 _/modules/Basic_。在其中，你会发现一个名为 *Print.jai* 的文件，其中包含 `print` 的定义。它还包含其他源文件。

大多数情况下你需要导入多个模块，每个模块都使用自己的 `#import` 导入。
它们通常放置在代码文件的开头，但你也可以将它们放在任何位置，如果这是你的个人偏好，也可以放在文件末尾。
也要注意去除不需要的 `#import`。虽然这不是一个重要的问题，但它会略微增加编译时间和文件大小。

你可以创建自己的模块（或多个模块）在 /jai/modules 中。但这些模块在安装新版本的 Jai 时可能会被删除，因此更好的解决方案是创建一个单独的文件夹存放你自己的模块，并通过 `-import_dir` 告知 Jai（参见 § 8.5）。

当你查看 _Basic_ 模块的 `module.jai` 开头时，可以看到它加载了该文件夹中的其他 .jai 文件：

```jai

#load "Array.jai";
#load "Simple_String.jai";
#load "String_Builder.jai";
#load "Print.jai";
#load "Int128.jai";
#load "Apollo_Time.jai";
#load "string_to_float.jai";
#load "float_to_string.jai";
```

这是一种常见的模块结构方式，或者确实是一个任何大型项目的主文件结构方式。通常 `module.jai` 也会 `#import` 当前模块所需的其他模块。
以下部分详细说明其工作原理。
## 8.2 使用 #load 加载文件
除了使用 #import 来引入一个模块，你通常也希望能够引入一个（或多个）Jai 源代码文件，并将这些添加到你的项目中。我们使用 `#load` 指令来实现这一点，这类似于 C 的 #include。

`#load` 指令实际上会将加载的源文件内容复制到当前文件中。将文件加载视为直接将代码粘贴到调用文件中。在构建当前文件时，所有加载文件中的代码都会自动与它一起构建。
请查看这个例子：

查看 *8.1_main.jai*:
```jai
#import "Basic";

#load "part1.jai";
#load "subfolder/part2.jai";
#load "part3.jai";

main :: () {
  print("Loaded all three part files\n");
  print("a_part1 is: %", a_part1);
}

/* =>
Loaded all three part files
a_part1 is: 42
*/
```
这样，像过程定义或结构体声明等代码可以分散到多个源文件中，每个文件包含特定功能的所有代码。我们的 `main.jai` 就像一个概述或总结，也包含起始的 `main()` 过程。

`#load` 为我们提供了一种在项目中组织代码的方式：属于同一类的代码可以放在一个文件中。这样，项目的主文件可以被组织成所有这些组件源文件的集合。
在更复杂的项目中，这一原则也可以应用于更低的层级：`part1.jai` 也可以包含 #load（s），依此类推：这是一个分层的过程。

为了说明这一点，`part1.jai` 包含变量 a_part1 的声明：`a_part1 := 42;`，该变量在 `main()` 中被打印出来。从 `part2.jai` 中你可以看到，你可以从任意路径加载文件；路径相对于调用文件。

想知道 #load 和 #import 的区别吗？
> 从 #load 加载的文件中的代码可以访问全局作用域。而从 #import 引入的模块中的代码则不能！  

## 8.3 命名导入
给导入命名有几个重要的原因，而不是仅仅执行 `#import "Math";`。
### 8.3.1 定义
有时候你想要用模块名来限定一个过程名（也许是因为这个名字已经被使用，所以是重复的），你可以使用带名称的导入，如下所示：  
`Math :: #import "Math";`

你给出的名字不必与模块名相同，但它是一个常量（因为使用了 ::）。然后你必须用模块名来限定对该模块的所有过程调用（换句话说：你给过程一个 _命名空间_），如下所示：

```jai
	y := Math.sqrt(2.0);
```

这提高了可读性：它清楚地表明了一个函数来自哪里。  
或者，你可以使用 `using`，这样就不需要提及模块名：
```jai
    using Math;
    y := sqrt(2.0);
```

这个名字也可以是缩写：

```jai
    Long :: #import "Long_Name_Library";
```

或者仅仅用于区分两个同名的模块，就像我们在下一节中看到的那样。

### 8.3.2 处理命名冲突
假设你在两个不同的文件/库中有两个结构体，名字相同，导致了命名冲突。你可以通过前缀其中一个或两个导入来防止命名冲突。  
假设两个模块 Lib1 和 Lib2 都包含一个过程 `proc1`，那么你可以命名这两个导入：

```jai
Lib1 :: #import "Lib1";
Lib2 :: #import "Lib2";

a := Lib1.proc1(); // 调用来自 Lib1 的过程 "proc1()"
b := Lib2.proc1(); // 调用来自 Lib2 的过程 "proc1()"
```

如果你更喜欢，也可以只使用一个带名称的导入：
```jai
#import "Lib1";
Lib2 :: #import "Lib2";

a: proc1();      // 调用来自 Lib1 的过程 "proc1()"
b: Lib2.proc1(); // 调用来自 Lib2 的过程 "proc1()"
```

或者你可以排除从 `Lib1` 导入时 `proc1` 的可见性，如下所示：  
```jai
Lib1 :: #import "Lib1";
using,except(proc1) Lib1;
```

同样的机制也适用于 Lib1 和 Lib2 中同名的结构体。

## 8.4 导入一个文件、一个目录或一个字符串
如果你只想从一个模块导入特定的文件，可以使用 `#import, file`，如下所示：  
`module :: #import, file "module1/module.jai";`
这可以用来避免命名冲突。

要从一个模块加载一个目录，使用 `#import, dir`：  
`module :: #import, dir "files/directory";`  
例如：`raylib :: #import,dir "../raylib/raylib";`  
这等同于执行：`jai program.jai -import_dir "../raylib/raylib"`

你甚至可以使用 `#import, string` 将一个特定的字符串导入到你的程序中，例如：  
`#import, string "factorial :: (x: int) -> int { if x <= 1 return 1; return x * factorial(x-1); }";`
然后在 .build 文件夹中，会创建一个名为 .added_strings_w2.jai 的文件，其中包含这个添加的字符串。

## 8.5 项目结构
一个项目可以包含许多源文件和模块，但只能有一个主源文件。这个文件包含 `main()` 过程，并通过 #imports 和 #loads 来组织项目。按照惯例，这个文件被称为 `main.jai`。
## 8.5.1 文件夹结构
对于快速测试或一个包含几百行代码的简单程序，一个 `main.jai`（或者你称之为其他名称）可能就足够了。这个源文件可以简单地使用 jai 工具及其命令行参数进行编译（参见 § 2B 和 3）。

对于中小型项目，通常使用以下文件夹结构：

```
\project_name
    \run
        \data
        project_name.exe
    \src
        main.jai
        other .jai files
    build.jai
```

`main.jai` #loads 其他位于 \src 中的源文件，可能也加载 \run\data 中的数据文件。
`build.jai`（以前称为 `first.jai`）是一个 Jai 源文件，它用 Jai 描述项目的编译过程。在这种情况下，你可以通过 `jai build.jai` 开始编译。这在 § 30 中有详细说明。
通过 build.jai 编译生成的可执行文件通常放置在 \run 文件夹（以前称为 `\run_tree`）中。它可以以项目名称命名，但并非必须。这是在 build.jai 中这样编写的（参见 § 30）：
`set_build_options_dc(.{output_path="run", output_executable_name="project_name"});`
\run\data 可以包含字体、图像、声音文件等数据文件。

## 8.5.2 源代码结构
Jai 源文件中语句的顺序并非强制（除非需要限制作用域，参见 §8B）。然而，为了可读性，遵循一些约定可能是有益的，特别是在大型代码库中。

> 一个好的约定是将 #import 和 #load 指令放在主文件的顶部，首先列出 #import（s），然后是 #load（s）。这样你可以立即知道当前文件加载了哪些模块，以及哪些源代码被复制进来。当导入/加载的模块和文件很多时，甚至可以按字母顺序排列它们。

在导入/加载之后，是常量、变量、类型等的全局声明。然后列出所有的过程代码。

你总是希望能够快速找到 `main()` 过程，以了解程序在做什么。因此：
> 将 `main()` 过程放在主文件的底部。
## 8.6 -import_dir
一个导入的模块会在_jai\modules_文件夹中搜索。可以通过`-import_dir "Path/To/Module"`标志从其他目录导入额外的模块。编译器在搜索模块时所查看的路径称为_import_path_。
示例：
- 要加载与program.jai在同一文件夹中的`module.jai`：  
    `jai program.jai -import_dir "./"`
- 要从文件夹/path/to/mod1加载一个模块：  
    `jai program.jai -import_dir "/path/to/mod1"`
  或如果arg1 == "/path/to/mod1"  
    `jai program.jai -import_dir arg1`
- 可以同时指定多个模块目录路径参数：
    `jai program.jai -import_dir arg1, arg2, arg3`

有关其使用示例，请参见§ 12.12

**练习**  
查看§ 26.7中程序26.9_doubly_linked_list.jai*的代码  
将LinkedList、Node和for_expansion宏的定义隔离到一个名为Linked_List的模块（该模块只是一个文件Linked_List.jai）。
将此文件放在当前文件夹中，并测试使用#load时程序仍能正常运行。
然后将其作为模块从当前文件夹导入并测试。
然后将该文件放在一个模块文件夹中，如*D:\Jai\The_Way_to_Jai\my_modules*，并进行测试。

## 8.7 模块和程序参数
### 8.7.1 定义和使用
在 § 6.1.3 中我们学习了如何使用 `assert` 在代码中测试条件。  
这对于开发/测试阶段来说是很好的。但当我们把代码部署到生产环境时，我们希望跳过 `assert` 语句。这可以通过一个所谓的特殊参数来实现，这类参数分为两种：**程序或模块参数**。  
这些参数由模块定义并设置，例如在 _Basic_ 中的 `ENABLE_ASSERT := true`。以下是 _Basic/module.jai_ 开始处的定义：  
`#module_parameters () (ENABLE_ASSERT := true);`  
将此参数设置为 true 会启用断言调试（参见 § 20.1.2）。  
这默认情况下是成立的，因为导入此参数的代码会自动带有该值。  
但我们也可以决定更改其值。这在导入行中完成，例如：  
`#import "Basic"()(ENABLE_ASSERT=false);`    

如果你查阅一下，模块 _Basic_ 有多个参数：  
`#module_parameters () (MEMORY_DEBUGGER := false, ENABLE_ASSERT := true, REPLACEMENT_INTERFACE: $I/interface Memory_Debugger_Interface = Memory_Debugger_Interface, VISUALIZE_MEMORY_DEBUGGER := true);`  
第一个列表 () 包含模块参数：它们仅在模块范围内有效，因此只在导入的模块内生效。_Basic_ 没有模块参数，因此这个列表为空：()  
第二个列表（例如 ENABLE_ASSERT 属于该列表）是整个程序有效的程序参数：所有程序代码都使用这些参数的值。  
（关于 MEMORY_DEBUGGER 参数的使用，请参见 § 21.4）。

> 因此，模块参数可用于声明代码在导入模块时可以设置的参数。如果在导入时没有显式设置，将使用模块中的默认值。
### 8.7.2 创建自己的模块参数
让我们在 d:\my_modules\TestModule_Params\module.jai（或其他平台上的类似路径）中创建自己的模块 `TestModule_Params`，其内容如下：

```jai
#import "Basic";
#module_parameters(VERBOSE := false);            // (1)

#run {                                           // (2)
  if VERBOSE {
    print("The module is in VERBOSE mode\n");
  } else {
    print("The module is in NON_VERBOSE mode\n");
  }
}
```

在行 (1) 中我们定义了一个模块参数 `VERBOSE`，默认值为 false。行 (2) 在编译期执行一段代码并根据 `VERBOSE` 的值打印一条消息。  
在我们的主文件 `8.2_main.jai` 中有以下代码：

```jai
#import "TestModule_Params" (VERBOSE=true); // (1)

main :: () {}
```

此代码块在行 (1) 导入模块 `TestModule_Params` 时执行。  
为了测试，使用以下命令编译主文件：  
`jai 8.2_main.jai -import_dir "d:\jai\The_Way_To_Jai\my_modules"` 或在你的系统上使用类似命令。  
编译期输出的消息为：  
`The module is in VERBOSE mode`  
验证当在 `8.2_main.jai` 中将 `VERBOSE` 设置为 false 时，是否显示另一条消息。

  
[8B - The #scope directives](/jai/02-language/08B_The_scope_directives)