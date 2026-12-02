---
title: 30A 集成构建系统
section: 系统编程
---

# 30 集成构建系统

**内置的构建系统**

## 引言：什么是元程序？
C/C++ 编译器没有指定如何构建程序的方法，依赖于语言之外的系统来构建项目，如 Makefile、Ninja 和 CMake。所有这些构建系统都很笨拙，需要为不同的操作系统使用不同的系统，构建大型程序可能会非常混乱。
在 Jai 中，你只需要 Jai 语言和编译器本身就可以编译你的代码，没有任何外部依赖。

> Jai 提供了一个集成的构建流程。本质上，你的源代码就是项目文件，编译选项在代码中指定。你使用编写程序的同一种语言与编译器进行交流。

我们在 §3 中学习了使用 `jai` 命令编译程序，而所有命令行选项在 §2B 中进行了回顾。

本章讨论的是通过运行另一个 Jai 程序来构建（在设置选项的同时编译和链接）Jai 项目：**元程序**，通常称为 `build.jai`（有时也称为 `first.jai`）。
我们大部分需要的程序都在模块 _Compiler_ 中定义，因此我们在本章的程序中会导入这个模块。这些程序中的大多数也可以使用 #run 在编译时运行。
按惯例，使用 `#run build()` 运行一个名为 `build()` 的程序，但你也可以直接运行代码块 `#run {...}`（参见 *30.11_using_notes.jai*）。

你的元程序会获得关于目标程序的大量非常有用的信息，包括：
* 表示每个过程的语法树
* 所有变量和所有表达式的类型
* 每个标识符绑定到哪个声明的信息
你可以利用这些信息做很多事情，并执行在大多数编程语言中无法实现的分析。

当你使用 `jai main.jai` 编译一个普通的 Jai 程序时，编译器在启动时内部运行另一个元程序来编译第一个工作区。这个 **默认元程序** 会执行诸如设置编译器的工作目录、根据命令行参数设置输出可执行文件的默认名称，以及根据命令行参数在调试和发布构建之间切换等操作。它只接受以 `-` 开头的参数。这个元程序的源代码位于 *modules/Default_Metaprogram.jai* 中。

> 任何带有 **#compiler** 指令的程序都是与编译器作为库进行交互的程序；它与编译器内部进行操作。
## 30.1 工作区
你可能已经注意到，每次成功的编译输出（比如说 `jai main.jai`）都会包含这句话：  
`Workspace 2 ("Target Program") 的统计信息：`  
这里的“Target Program”指的是 `main.jai`。对于每个由编译器构建的程序，都会使用不同的 **工作区**。  
一个工作区代表一个完全独立的环境，在其中我们可以编译程序。当编译器启动时，它会为命令行中你指定的第一个文件创建一个工作区。

> 构建流程概览：编译器先在 Workspace 1 跑默认元程序（或你指定的 `build.jai` 元程序）；元程序通过 `Compiler` 模块读取源码 AST、类型与声明信息，设置输出类型、目录、优化开关、链接库等，再创建目标程序所在的 Workspace 2（以及按需的更多工作区）进行编译与链接。元程序只在编译期运行，不进入最终二进制。

查看 *30.1_workspaces.jai*:
```jai
#import "Basic";
#import "Compiler";

build :: () {
  w2 := get_current_workspace();        // (1)
  print("当前工作区是 %\n", w2); // => 当前工作区是 2
 
  w3 := compiler_create_workspace();    // (2)
  if !w3 {                              // (2B)
    print("工作区创建失败。\n");
    return;
  }
  assert(w3 != 0);                      // (2C)
  print("工作区 w3 是 %\n", w3); // => 工作区 w3 是 3

  ws4 := compiler_create_workspace("Workspace 4");
  // 为工作区 4 进行构建...
  ws5 := compiler_create_workspace("Workspace 5");
  // 为工作区 5 进行构建...
}

main :: () { }

#run build();
```

一个工作区在模块 _Preload_ 中被定义为一个常量：`Workspace :: s64;`  
要了解编译器当前正在工作的哪个工作区，可以使用过程 `get_current_workspace :: ()`（见 (1) 行）。该过程在运行时返回 0。   
你可以通过过程 `compiler_create_workspace();` 要求编译器创建一个或多个不同的新工作区，该过程返回一个类型为 Workspace 的变量（见 (2) 行）。它只能在编译期执行。查看 (2B-C) 行中检查工作区是否准备就绪的方法。  
不同的工作区彼此完全独立，一个工作区不会影响另一个工作区。

_为什么命令行中目标程序的工作区被称为 'Workspace 2'？_  
当启动编译器时，默认的构建你的程序的 Metaprogram 在工作区 #1 中启动。
## 30.2 源文件位置指令
查看 *30.2_location.jai*:
```jai
#import "Basic";

add :: (x: int, y: int, loc := #caller_location) -> int {
    print("add was called from line %.\n", loc.line_number); // => add was called from line 18.
    return x + y;
}

main :: () { 
    print("In file % line %\n", #file, #line); // (1)
    // => In file d:/Jai/The_Way_to_Jai/examples/30/30.2_location.jai line 4
    print("Filepath is %\n", #filepath);       // (2)
    // => Filepath is d:/Jai/The_Way_to_Jai/examples/30/
    loc := #location(code);                    // (3)
    print("The code is at location %:%\n", loc.fully_pathed_filename, loc.line_number);
    // => The code is at location d:/Jai/The_Way_to_Jai/examples/30/30.2_location.jai:3
    add(2, 4);
}
```
在运行时以及编译期间提供文件位置信息时，有一些指令可能会很有用：  
  **#file**         包含当前文件的完整路径，包括文件名  
  **#line**         给出该指令使用的代码行号  
  **#filepath**     包含当前文件的路径，不包括文件名；它可以是远程文件路径。  
  **#location**     给定一段代码，可以提取该代码的完整路径以及其行号。  
  **#caller_location**  它给出调用过程的行号。  

在 Jai 中使用或设置文件路径时，始终使用正斜杠 / 作为路径分隔符，即使是在 Windows 上！

**练习**
在 § 17.1.2 练习 (5) 中，我们实现了一个简单的 assert 语句。  
但现在我们可以使用 `#location` 在代码中显示断言失败的位置。  
此外，使用 § 26 中的元编程工具（如 `compiler_get_nodes` 用于 `code_to_string`，见 § 26.15），我们可以在显示断言时区分显示过程调用与其值，如下所示：  
```jai
assert_eq(42, factorial(3));
  left: 42  expr: 42
  right: 6  expr: factorial(3)
  loc: {"d:/Jai/testing/assert_eq.jai", 30, 15}
```
(见 *assert_eq.jai*)

## 30.3 最小构建文件
### 30.3.1 使用 add_build_file 编译
查看 *30.3_build.jai*:
```jai
#import "Basic";
#import "Compiler";

build :: () {
    w := compiler_create_workspace();                     // (1)
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    print("The workspace w is %\n", w);   // => The workspace is 3

    target_options := get_build_options(w);               // (2)
    target_options.output_executable_name = "program";    // (3)
    set_build_options(target_options, w);                 // (4)
    // add_build_file("main.jai", w);
    add_build_file(tprint("%/main.jai", #filepath), w);   // (5)
    set_build_options_dc(.{do_output=false});             // (6)
    }

    main :: () {}

    #run build();
```

以 `jai build.jai` 开始的构建过程在执行 `#run build();` 时在编译期完成。  

构建过程的第一步始终是创建一个新的工作区 w（见行 (1)），它将是工作区 3。因此后续的工作区被创建：
* 工作区 1：保留用于内部编译器操作；
* 工作区 2：保留用于目标程序，此处为 `build.jai`；
* 工作区 3：保留用于构建脚本（我们也可以称之为脚本，尽管它完全用 Jai 编写）；

然后我们想要配置构建选项。我们首先通过过程 `get_build_options(w)` 从工作区获取当前的构建选项，该过程返回一个 `Build_Options` 结构体实例。该结构体定义在 _Compiler_ 模块中，包含一些 45 个可以调整的选项，用于控制编译方式！  

在这个第一个示例中，我们只设置了字段 `output_executable_name`（行 (3)）。  
在配置完所有必要的构建选项后，我们通过过程 `set_build_options` 将其写回工作区（见行 (4)）。  

然后我们添加一个需要编译的文件，通过过程 `add_build_file`（见行 (5)）。它接受一个包含完整源文件路径的字符串和工作区。你可以以任何你喜欢的形式传递完整路径，此处使用 tprint 构造文件路径，使用当前路径 `#filepath` 和文件名 `main.jai`。  

在这种简单情况下，`add_build_file("main.jai", w);` 也能正常工作。如果你有其他文件需要编译，可以依次使用 `add_build_file("file.jai", w);` 添加。编译器会自动构建任何通过 `#load` 指令包含的文件。

如果没有行 (6)，构建程序 `30.3_build.jai` 的编译会生成指定的 `program.exe`，同时也会生成构建程序本身的可执行文件（在我们的情况下名为 `30.exe`）。通常你并不关心构建过程本身的可执行文件。要禁用其生成，使用行 (6)：
`set_build_options_dc(.{do_output=false});`
_dc 表示在编译期间，我们指定不需要任何输出。

如果你也不希望在 .build 中看到生成的字符串，可以添加：`set_build_options_dc(.{write_added_strings=false});`
这意味着不会生成构建程序本身的可执行文件，也不会显示其编译的统计信息（工作区 2）。
### 30.3.2 使用 add_build_string 编译
在之前的示例中，我们使用了 `add_build_file()` 函数将源文件添加到编译过程中。另一种方法是将代码作为多行字符串使用 `add_build_string()`，如下所示的最小示例：

查看 *30.3B_build_add_build_string.jai*：
```jai
#import "Basic";
#import "Compiler";
// (1)
TARGET_PROGRAM_TEXT :: #string DONE                
#import "Basic";

main :: () {
    print("This program was built with meta-program 30.3B_build_add_build_string.jai\n");
}
DONE

build :: () {
    w := compiler_create_workspace();                     
    target_options := get_build_options(w);             
    target_options.output_executable_name = "build_string";    
    set_build_options(target_options, w);                 
    add_build_string(TARGET_PROGRAM_TEXT, w);       // (2)
    set_build_options_dc(.{do_output=false});        
}

main :: () {
}

#run build();
```

在这种情况下，我们在行 (1) 后将整个程序作为一大字符串传递，并在行 (2) 中将其添加到编译过程中。没有任何限制阻止你将程序文本分成几个（有意义的）部分字符串，并为每个字符串调用 `add_build_string`。  
现在使用命令 `jai 30.3B_build_add_build_string.jai` 来构建它，并运行生成的二进制文件 `build_string.exe`，它会输出：  
`This program was built with meta-program 30.3B_build_add_build_string.jai`

为什么这有用？因为以这种方式工作，代码字符串可以通过元编程在编译期生成，而不是硬编码在源文件中！

> 元程序 `build.jai` 具有一个空的 main 入口：main :: () {}，以避免出现 'No entry point' 编译器错误。

当你运行可执行文件 `program.exe` 时，会从 `main.jai` 得到输出：  
`This program was built with a meta-program build.jai`

一个构建文件可以实例化多个工作区，以构建各种不同类型的二进制文件（可执行文件、静态/动态库）。每个构建过程与其他构建过程完全独立。

> 使用 `build()` 函数不是必须的：你的构建文件可以只是一个 `#run { ... }`，如 30.7_generate_llvm_bitcode 中所示。
### 30.3.3 #placeholder 指令
参见 *30.12_placeholder.jai*:
```jai
#import "Basic";

#placeholder TRUTH;                     // (1)

#run {
   #import "Compiler";
   options := get_build_options();
   add_build_string("TRUTH :: true;", -1);  // (2)
}

main :: () {
   print("TRUTH is %, is it a constant? %\n", TRUTH, is_constant(TRUTH));
   // => TRUTH is true, is a constant? true
}
```
**#placeholder** 指令告诉编译器某个符号将会由编译期元程序定义/生成。  
在程序代码中，常量 TRUTH 在行 (1) 中被“宣布”，它只在行 (2) 的 #run 块中通过 `add_build_string` 过程声明。行 (2) 中的第二个参数是工作区，-1 是表示当前工作区的值。注意 `#import "Compiler";` 也可以在 #run 块中完成。  
`add_build_string` 将一个字符串作为代码片段添加到程序中。  

第一个参数是一个字符串，第二个参数是你要添加到的工作区（参见 §30.1）。你可以进行各种复杂的字符串操作来创建复杂的元编程代码，然后以字符串格式将其添加到构建中。
## 30.4 构建选项
查看 *30.4_build_options.jai*:
```jai
#import "Basic";
#import "Compiler";

build :: () {
    w := compiler_create_workspace();
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    target_options := get_build_options(w);

    target_options.backend = .LLVM;  
    set_optimization(*target_options, Optimization_Type.DEBUG, true);   // (0A)
    // set_optimization(*target_options, Optimization_Type.OPTIMIZED);  // (0B)

    target_options.output_type = .EXECUTABLE;      
    target_options.output_executable_name = "my_program";
    target_options.output_path = "./.build";

    import_path: [..] string;
    array_add(*import_path, ..target_options.import_path);
    array_add(*import_path, "d:\\jai\\my_modules");
    target_options.import_path = import_path;
    
    target_options.stack_trace = false;
    target_options.backtrace_on_crash = .OFF;

    target_options.array_bounds_check = .ON; // 取值: .OFF / .ON / .ALWAYS
    target_options.cast_bounds_check  = .FATAL; 
    target_options.null_pointer_check = .ON;
    target_options.relative_pointer_bounds_check = .ON
    target_options.enable_bytecode_inliner = true; 
    
    target_options.runtime_storageless_type_info = true;
    target_options.dead_code_elimination = .NONE;

    format := *context.print_style.default_format_struct;  // (1)
    format.use_newlines_if_long_form = true;
    format.indentation_width = 4;  
    print("Build_Options for Workspace % are: %\n", w, target_options);
    set_build_options_dc(.{do_output=false});              

    set_build_options(target_options, w);
    add_build_file("main.jai", w);
}

main :: () {}

#run build();
```

指定应用程序的构建选项比编写程序要容易得多。在 Jai 中，所有的构建脚本都是在语言本身中完成的，并且与其余代码处于相同的环境中。这避免了使用外部构建工具（如 make 或 Visual Studio 项目文件，它们会带来自身的复杂性），并使构建过程 **跨平台** 且 **一致**。

`set_build_file_path` 函数让你指定输出可执行文件的路径：
`set_build_file_path("./");`  
此设置将输出可执行文件放在当前文件夹中；这是默认值。

程序中展示了几个最重要的构建选项，并在下面进行了讨论。你可以像代码中第 (1) 行及之后那样简单地打印出 Building_Struct 选项以供检查，运行命令 `jai 30.4_build_options.jai` 时会产生如下输出（详见程序代码以获取完整输出）：

```text
Build_Options for Workspace 3 are: {
    output_type = EXECUTABLE;
    output_flags = 0;
    Commonly_Propagated = {
        write_added_strings = true;
        runtime_storageless_type_info = true;
        shorten_filenames_in_error_messages = false;
        use_visual_studio_message_format = false;
...
```
### 30.4.1 优化等级
通过调用 `set_optimization` 过程来设置，例如：  
`set_optimization(*target_options, Optimization_Type.DEBUG, true);`     
用于调试，或：  
`set_optimization(*target_options, Optimization_Type.OPTIMIZED);`   
用于发布版本。
在模块 `Compiler` 中定义的 `Optimization_Type` 枚举值为：  
```jai
    DEBUG                :: 0;
    VERY_DEBUG           :: 1;
    OPTIMIZED            :: 2;
    VERY_OPTIMIZED       :: 3;
    OPTIMIZED_SMALL      :: 4;
    OPTIMIZED_VERY_SMALL :: 5; 
```

优化构建的编译时间比调试构建长得多（约 10 倍），但比未优化构建快约 2 倍。
这会自动关闭所有运行时检查，并指定 LLVM 代码生成的若干优化选项。

**备注**
`30.4_build_options.jai` 中包含的大多数（如果不是全部）优化设置，通过使用 `set_optimization` 并传入适当的 `Optimization_Type` 枚举值，会自动开启或关闭。它们在这里仅用于讨论。在正常程序中，`set_optimization` 即可，无需添加额外的优化设置。

要启用字节码内联，使用：`target_options.enable_bytecode_inliner = true;`   
要停止生成 .pdb 文件，使用：`target_options.emit_debug_info=.NONE;`

### 30.4.2 输出类型
可能的值为：.NO_OUTPUT; .DYNAMIC_LIBRARY; .STATIC_LIBRARY; .OBJECT_FILE; 默认为 .EXECUTABLE;
（使用示例请参见 how_to/400_workspaces.jai 和 Jai\examples\output_types）

### 30.4.3 输出可执行文件名
这只是可执行文件的文件名，不包含扩展名。

### 30.4.3B 输出路径
这是可执行文件（以及其他编译器生成的文件，如 .pdb）将被写入的路径。

### 30.4.3C 导入路径
如果你需要从不同于标准 *jai\modules* 的文件夹导入模块，请使用 `options.import_path` 如此处所示。

### 30.4.4 后端选项
当前选项为 `.LLVM` 和 `.X64`。`.X64` 直接生成机器码、编译最快但不做优化，适合开发迭代；`.LLVM` 走 LLVM 代码生成，带优化、可移植到更多架构，适合发布版本。

### 30.4.5 运行时错误和崩溃信息
`stack_trace` 选项默认为 true。对于发布版本，设置 `target_options.stack_trace = false;`  
`backtrace_on_crash` 选项默认为 .ON

### 30.4.6 运行时检查
数组边界操作、类型转换和空指针检查可以在运行时开启或设置为 FATAL/NONFATAL（针对类型转换检查），以提高程序的健壮性，默认情况下这些检查是开启的。如果你非常确定，可以关闭它们以提高性能。
### 30.4.7 runtime_storageless_type_info
示例：`target_options.runtime_storageless_type_info = true;`      
通过此选项，您可以指定类型表信息在运行时是否可用（参见 § 26.1）。默认值为 _false_，但如果您将其设置为 _true_，则运行时将不可用类型表信息，这会减少可执行文件的大小。您基本上是在说“我不需要所有这些数据”，但您仍然可以使用 Type_Info 和 `type_info` 函数
这在编写嵌入式系统代码时可能很有用。

### 30.4.7B 死代码消除
`target_options.dead_code_elimination = .ALL;`
通常，未在运行时调用的代码（所谓的死代码）不会被编译：死代码会被消除。  
例如，一个在调用时会引发编译错误的函数，如果未被调用则不会产生任何错误。  
您可以通过在构建文件中添加以下行来停止此死代码消除：     
`target_options.dead_code_elimination = .NONE;`  
或者，可以使用编译器命令行选项 `-no_dce`（参见 § 2B）。

### 30.4.8 优化 LLVM 或 X64 构建
为此目的存在 Llvm_options 或 X64_Options，但要使用这些选项，您必须对后端有更深入的了解。

LLVM 后端选项包含许多用于优化代码、开启或关闭 LLVM 功能的编译器选项。以下是 LLVM 选项中的一些标志，给定 `target_options.llvm_options` 结构：

```text
.enable_tail_calls = false; 
.enable_loop_unrolling = false;
.enable_slp_vectorization = false; 
.enable_loop_vectorization = false; 
// .reroll_loop = false;  // 自 LLVM 15 起禁用 (??)
.verify_input = false; 
.verify_output = false;
.merge_functions = false;
// .disable_inlining = true;    // 自 LLVM 15 起禁用 (??)
// .disable_mem2reg = false;    // 自 LLVM 15 起禁用 (??)
```

通过将 `code_gen_optimization_level` 字段设置为 3、2、1 分别对应 -O3、-O2、-O1 的优化级别，可以更改 LLVM 的 -O3、-O2、-O1 优化级别。例如：  
`target_options.llvm_options.code_gen_optimization_level = 2`  
将设置 LLVM 选项为 -O2。

### 30.4.8B 设置机器级汇编选项
参见 28.6.1

所有可能的选项都可以在模块 _Compiler_ 中找到。
您可以使用选项 `.import_path` 设置额外的模块导入路径，它是一个字符串数组。

### 30.4.9 调试和发布构建
您可以创建一个包含调试和发布选项的构建文件，如下所示：

参见 *build_debug_release.jai*：
```jai
#import "Basic";
#import "Compiler";

build_debug :: () {
  // 在此处插入调试编译选项...
}

build_release :: () {
  // 在此处插入发布编译选项...
}

main :: () {}

#run build_debug();  
// #run build_release();
```

有关合适的调试 / 发布选项，请参见 § 30.8
要为生产（发布）构建，您只需执行 `#run build_release();`，或在执行  
`jai build_debug_release.jai` 时使用命令行选项 `-run build_release()`
### 30.4.10 防止编译器消息输出
如果你想让输出更干净，可以将以下代码行添加到构建中：
```jai
target_options.text_output_flags = 0; 
```
这一行会禁用编译器的大部分文本输出。

## 30.5 更改默认的元程序
以下是替换默认元程序为自定义元程序的方法：  
你的自定义元程序应该是一个模块（我们可以称之为 Build，但任何名称都可以）。这个 Build 模块必须位于一个名为 Build 的文件夹中（要么在默认的 `jai/modules` 文件夹中，要么在一个专用的 `modules_folder` 中），该文件夹包含一个名为 module.jai 的文件。该文件必须包含一个 `build()` 函数和一个 `#run build()`（它不应该包含一个 `main` 函数）。  
你可以从 30.3_build.jai 或 _modules/Minimal_Metaprogram.jai_ 开始创建你的 Build() 模块。然后你可以按照以下方式使用你的元程序： 
`jai main.jai -- meta Build`  
如果 Build 在默认的 jai/modules 文件夹中，或者  
`jai main.jai -- import_dir "d:/Jai/my_modules" meta Build`  
如果 Build 在一个专用的 _d:/Jai/my_modules_ 中。

如果你想使用其他插件，请查看 *Default_Metaprogram* 模块，其中调用了插件回调函数，并在你的自定义元程序中同时调用它们。


（编译器接受 -- 或 --- 作为硬编码编译参数的分隔符。）

> 总结：  
1) 你可以使用 Default_Metaprogram：  
`jai main.jai -optional_flags`  
Default_Metaprogram 会将选项标志转换为构建选项（参见 § 30.4）  
2) 或者你可以编写自己的构建程序 `build.jai`（这是一个元程序，它添加了需要编译的文件 `main.jai`），因此在这种情况下你不需要使用 Default_Metaprogram：    
`jai build.jai`   
3) 或者（如 § 30.5 所述），你也可以通过以下方式用自定义的 Build 模块替换 Default_Metaprogram：  
`jai main.jai -- meta Build`