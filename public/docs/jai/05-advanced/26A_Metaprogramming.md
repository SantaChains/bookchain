---
title: 26A 元编程
section: 进阶特性
---

# 26 元编程

一个“元程序”是一段可以修改（或“编程”）现有程序（另一段代码）的代码。
在 Jai 中，这仅在编译期发生。编译器会将源代码以 AST 格式（抽象语法树）提供给你进行修改。

> Jai 提供了任意的编译期执行能力，拥有强大的元编程特性，可以按你想要的方式修改代码，但所有的元编程都严格限定在编译期执行。这种能力是该语言的主要支柱之一。
> 有人甚至可以认为 Jai 引入了另一种编程范式：“以元编程为导向的编程”或“以编译器为导向的编程”。
> 简而言之，它就是通过一个良好的工具集在编译期最大化代码生成：宏、类型作为一等值、多态过程和数据结构、内置构建系统、对 AST 的理解等等。

这种功能从语言一开始就被构建在内。元程序可以轻松地以任意复杂的方式修改程序。

为了进行元编程，需要完整的类型信息。Jai 在编译期提供了这种信息（参见 § 5.1.4、§ 9、§ 16），同时也保留了在运行时所有结构的静态类型信息（参见 § 26.1）。
在 § 13.6 和 § 15.4 中我们讨论了一些用于枚举的有用反射方法。在 § 15.5 中我们强调了用于结构体的有用反射方法，这对序列化很有帮助（参见 § 15.6）。

使用类型信息进行元编程在其它语言中也被称为 _反射_ 或 _内省_。

我们早在 § 3.2.4 就已经讨论过在编译期运行代码。Jai 提供了完整的编译期代码执行能力，意味着所有的 Jai 代码也可以在编译时执行。

> 因为所有这些处理都在编译期进行，因此本章与 § 30 有自然的重叠。
## 26.1 类型表
见 *26.1_type_table.jai*:
```jai
#import "Basic";
#import "Compiler";

main :: () {
    x1 := 3.14;

    table := get_type_table();         // (1) 

    print("类型表有 % 个条目: \n", table.count); 
    // => 类型表有 355 个条目:
    for table {
        print("%: ", it_index);
        print("  类型: % ", it.type); 
        print("  大小: %\n", it.runtime_size); 
    }
}

/*
类型表有 355 个条目: 
0:   类型: INTEGER   大小: 8
1:   类型: INTEGER   大小: 2
2:   类型: VARIANT   大小: 2
3:   类型: INTEGER   大小: 1
...
381:   类型: STRUCT   大小: 16
382:   类型: PROCEDURE   大小: 8
383:   类型: PROCEDURE   大小: 8
384:   类型: POINTER   大小: 8
385:   类型: ARRAY   大小: 16
*/
```

所有结构体、函数和枚举在运行时都可获取完整的内省数据。一个名为 **_type_table** 的结构体包含所有变量及其类型；该结构体在编译期被填充。然后这个数据结构被存储在可执行文件的数据段中，使其在运行时可用。  
请求类型信息会返回指向类型表中一个条目的指针，该条目是一个 `Type_Info` 结构体。  
这个结构体不能直接访问，你必须使用来自模块 _Compiler_ 的过程 `get_type_table`，如我们在 (1) 行所做的那样。  
`table` 的类型是 [] *Type_Info。  

（另请参见构建选项：`runtime_storageless_type_info` 在 § 30.4.7）
## 26.2 使用 #run 在编译期执行代码
我们首先在 §3.2.4 中发现了这一点。我们在 §4.2 中讨论了字节码解释器，在 §5.2.2 中看到了如何在编译期计算常量，并在 §20 中了解到如何用于调试目的。  
我们已经知道，我们需要使用 `#run main()` 来在编译期运行整个程序。  
事实上，任何代码（一行代码、一段代码或一个过程）都可以使用 **#run** 在编译期运行。#run 会生成一个常量作为结果。

查看 *26.2_run.jai*:
```jai
#import "Basic";
#import "Math";

proc1 :: () { print("This is proc1 :: ()\n"); }
proc2 :: () -> int { 
    print("This is proc2 :: ()\n");
    return 42;
}

#run proc1();             // (1) => This is proc1 :: ()
result := #run proc2();   // (2) => This is proc2 :: ()
PIA :: #run compute_pi();  // (3)

compute_pi :: () -> float {
  // 使用莱布尼茨公式计算 pi。
  n := 1.0;
  s := 1.0;
  pi := 0.0;

  for 0..10000 {
    pi +=  1.0 / (s*n);
    n += 2.0;
    s = -s;
  }
  return pi*4.0;
}

globvar := 0;
#run { globvar = 108; } // (7A)

main :: () {
    proc1();        // => This is proc1 :: () - proc1 在运行时被调用

    print("result is %\n", result); // => result is 42   
    print("PIA is %\n", PIA); // => PIA is 3.141699

    // PIA2 :: compute_pi(); // (3B) 错误：声明声称是常量，但使用了非常量表达式。
    PIA2 := compute_pi();

    print("globvar at runtime is: %\n", globvar); 
    // (7B) => globvar at runtime is: 0

    f1 :: ()  => 1000;
    f2 :: (c) => c + 1;

    a :: #run f1();     // (4)
    b :: #run f2(a);    // (5)
    print("a=%, b=%\n", a, b); // => a=1000, b=1001

    #run {              // (6)
        print("I am running this block only at compile-time!");
        n := 108;
    }

    R22 :: 0.7071068; 
    v: Vector3;
    v = .{cast(float) #run sin(R22 * .5), 1, 0};
    TAU :: 6.0;
    // v2 = .{sin(TAU * .5), 1, 0}; // 错误：结构字面量中提供的所有值必须是常量，但参数 1 不是。
}
```

/* 编译时输出：
This is proc1 :: ()
This is proc2 :: ()
I am running this block only at compile-time!
*/

/* 运行时输出：
This is proc1 :: ()
result is 42
PIA is 3.141699
a=1000, b=1001
*/

在行 (1) 中我们看到如何运行一个过程：`#run proc1();`  
行 (2) 运行一个过程并将它的返回值赋给变量 `result`，这样当程序真正开始运行时，`result` 会带有这个赋值。  
这样我们可以在编译期运行一个耗时的过程，使其结果可以在运行时使用。  

一个更具体的例子是在行 (3)，其中计算常量 PI 的值在编译期进行。注意行 (3B) 的错误：一个常量不能由一个过程计算，但当然 `PIA2 := compute_pi();` 是可以的。  
在行 (4)-(5) 中，两个 lambda 在编译期被调用。行 (6) 展示了相同的情况，一个简单的代码块。确保你理解两种输出之间的区别。
#run 可以访问和修改全局变量，默认情况下，当输出可执行文件时，全局变量会重置为原始默认值（见第7A-B行）。如果你不想这样，使用 `#no_reset`（见 § 26.2.2）。

> 总结：编译期执行与运行时执行的区别：
```jai
proc1 :: () { ... }

#run proc1();   // (1) 在编译期运行字节码

main :: () {
    proc1();    // (2) 在运行时运行本地代码
}
```

**它是如何工作的？**  
应该在编译期运行的代码片段首先被转换为字节码，然后在编译器内置的字节码解释器中运行；编译器还会动态加载所需模块（dll/so）并在其中查找符号。这就是为什么编译期执行比原生运行时执行稍慢，但它生成的结果会作为常量或代码烘焙进最终二进制，运行期不再重复计算。

> 编译期执行能做什么、不能做什么：
> - 能：纯计算、读取类型/反射信息、生成或修改代码、填充常量数据表、跑编译期断言与测试。
> - 不能：调用 FFI/C 互操作（见 § 29）；依赖运行时进程状态、线程或外部环境；#run 中产生的全局变量默认在进入运行期前被重置（需要保留时用 `#no_reset`）。

**这些是有用的应用：**  
- 在编译前测试条件：  
  `#run assert(condition)` 如果 condition 为 false 将不会编译。
- 插入构建时数据，例如可以在编译期而不是运行时计算的结果：		`srgb_table: [] float = #run generate_linear_srgb();`
有时也称为：_"将数据烘焙进程序二进制文件中"_
- 运行测试用例；
- 进行代码风格检查，运行自动化代码审查（house style）；
- 动态生成代码并插入以编译：这就是元编程的核心；
- 联系构建服务器并获取/发送构建数据
- 下载 OpenGL 规范并构建最新的 gl.h 头文件
但：你不能在 #run 中运行 FFI（见 § 29）。
…

下面的程序将使编译期和运行时的区别更加清晰。
参见 *26.15_comprun.jai*:
```jai
#import "Basic";

comprun :: (x: $T) {  
    #run print("Compiling 'comprun' for T == %.\n", T);  // (1) 
    print("The value of x is %, of type %.\n", x, T);    // (2) 
}
 
main :: () {
    a: u8 = 5;
    b: u8 = 11;    
    comprun(a);   // (3)
    comprun(b);
    comprun(a * 3 + b);

    comprun(1.1);  // (4)
    comprun(3.33); // (5)
    comprun("Hello, Sailor!"); // (6)

    comprun(b - a);  // (7) 
}

/*
Compiling 'comprun' for T == u8.
Compiling 'comprun' for T == string.
Compiling 'comprun' for T == float32.
Linker ...
After compilation...
The value of x is 5, of type u8.
The value of x is 11, of type u8.
The value of x is 26, of type u8.
The value of x is 1.1, of type float32.
The value of x is 3.33, of type float32.
The value of x is Hello, Sailor!, of type string.
The value of x is 6, of type u8.
*/
```

在这里我们有一个 proc `comprun`，其中第 (1) 行会在编译期运行（因为有 #run），而第 (2) 行会在运行时运行。  
接下来的三行 (3) 只激活 #run 一次，因为所有调用它的表达式都是相同类型 u8。它只需要构建一次。但在运行时，该过程被调用并打印三次。在第 (4) 行，comprun 以新类型 'float' 被调用，因此再次编译，我们可以通过 #run 执行第二次来看到这一点。  
第 (5) 行不会触发重新编译，因为参数类型也是 float。但第 (6) 行会重新编译，因为现在传递的是字符串。第 (7) 行不会重新编译，因为已经存在 T == u8 的 comprun 编译形式。
注意 #run 的顺序可能会有所不同，因为编译过程是多线程进行的。

#run 也可以返回基本结构体值或多维数组。由于结构体内部的指针以及编译期和运行期之间值不保留的情况，可能会出现复杂情况。为了使用 #run 修改更复杂的数据结构，#no_reset 指令可能会很有用（参见 § 26.2.2）。
### 26.2.1 #compile_time 指令
有了这些元编程功能，了解自己是在编译期还是在真正运行时就变得很重要了。幸运的是，有一个 **#compile_time** 指令，在编译期为 true，运行时为 false。但它不能作为常量使用。

见 *26.3_ct.jai*:
```jai
#import "Basic";

main :: () {
    print("#compile_time 是 %\n", #compile_time); // => #compile_time 是 false

    if #compile_time {
        #run print("编译期。\n");
    } else {
        print("不是编译期。\n"); // => 不是编译期
    }
}

#run main(); // => #compile_time 是 true
```

#compile_time 在执行 #run 时为 true，注释掉此行以看到它变为 false。
例如，当你希望一个过程在编译期和运行时执行不同的操作时，可以使用此指令。

### 26.2.2 #no_reset 指令
当变量在编译期获得值时，这些值在程序运行前会被重置（初始化为零）。
`#no_reset` 指令告诉编译器变量的值可以从编译期保留到运行期。
以下程序展示了这一点：

见 *26.4_no_reset.jai*:
```jai
#import "Basic";

#no_reset globvar := 0;
#run { globvar = 108; } // (1A)

array: [4] int;
#no_reset arraynr: [4] int;  // (2)

#run {                       // (3)
  array[0] = 1;
  array[1] = 2;
  array[2] = 3;
  array[3] = 4;
  arraynr[0] = 1;
  arraynr[1] = 2;
  arraynr[2] = 3;
  arraynr[3] = 4;
}

main :: () {
    print("globvar 在运行时是: %\n", globvar); // (1B) => globvar 在运行时是: 108

    print("%\n", array);   // (4) => [0, 0, 0, 0] 
    print("%\n", arraynr); // (5) => [1, 2, 3, 4]
}
```
与程序 26.2_run.jai 中的情况不同，因为 `globvar` 前有 #no_reset，它在运行时保留了其值（见行 1A-B）。
作为第二个例子，虽然数组 `array` 和 `arraynr` 在行 (3) 中都获得了编译期的值，但 `array` 在运行时的值为 0（见行 (4)）。为了抵消这种行为（见行 (5)），在定义数组时前缀 **#no_reset** 指令，如我们在行 (2) 中对 `arraynr` 所做的那样。
### 26.2.3 在编译期计算结构体并在运行时获取
以下代码展示了如何在编译期计算一个结构体，然后将其内存表示（存储为[]u8），并在运行时获取它：
（示例来自 Jai 社区 - Wiki）

参见 *26.30_stash_struct.jai*:
```jai
#import "Basic";
 
Stock :: struct {
    x : int;
}
 
st : Stock;
st_data :: #run store_as_u8(make_struct());   // (1) 
 
make_struct :: () -> Stock {
    // 计算一个结构体
    return Stock.{12};
}

store_as_u8 :: (value : $T) -> [] u8 {
    array : [size_of(T)] u8;
    memcpy(*array, *value, size_of(T));
    return array;
}
 
restore_from_u8 :: (dest: *$T, data: [] u8) {
    value : T;
    memcpy(dest, data.data, size_of(T));
}
 
init :: () {
    restore_from_u8(*st, st_data);
}
 
main :: () {
    print("% % % - % % \n", st, st.x, type_of(st), st_data, type_of(st_data)); 
    // (2) => {0} 0 Stock - [12, 0, 0, 0, 0, 0, 0, 0] [8] u8
    init();  // (3) 
    print("% % %\n", st, st.x, type_of(st)); // => {12} 12 Stock
}
```

在行 (1) 中，结构体的数据在编译期被计算并以 []u8 的形式存储，使用 #run。在运行时，我们在行 (2) 中看到结构体被初始化为零值。但我们可以从 []u8 st_data 中恢复其数据，如行 (3) 所示。这个过程有时被称为“烘焙结构体”。
## 26.3 使用 #if 条件编译
if 以及其所有运行时变体在 § 14 中讨论过。if 后面的代码总是被编译进可执行文件中，这是我们想要的：在大多数情况下，条件依赖于一个或多个变量，因此有时为真，有时为假。
但有时我们希望仅在某个条件为真时编译一段代码。这与 #assert（见 20.2.1）有点相似。
例如：
- 当我们在开发或测试环境中运行时，某些代码可能与生产环境不同；
- 根据我们运行的操作系统，可能需要其他代码；

这正是 **#if** 的作用：

参见 *26.5_if.jai*：
```jai
#import "Basic";
#import "Math";

CONSTANT :: 3;

ENABLE_EXTRA_MODES :: true;

Log_Mode :: enum {
    NONE;           
    MINIMAL;        
    EVERYDAY;       
    VERBOSE;

    #if ENABLE_EXTRA_MODES {           // (5)
            VERY_VERBOSE;
            SECRET;
            TOP_SECRET;
    }       
}

IS_PATIENT :: true;

Person :: struct {
    name            : string;
    age             : int;
    location        : Vector2;

    #if IS_PATIENT  disease := "common cold"; // (6)
}

main :: () {
    print("The operating system is %\n", OS); // (1) => The operating system is WINDOWS
    #if OS == .WINDOWS {                      // (2)
        print("I'm on Windows!\n");           // (3) => I'm on Windows!
    }   

    #if OS == .LINUX {
        print("I'm on Linux!\n");
    }

    #if CONSTANT == 0 {                       // (4)
    }   else #if CONSTANT == 1 {
    }   else #if CONSTANT == 2 {
    }   else {  
        print("CONSTANT is %\n", CONSTANT); // => CONSTANT is 3
    }

    name := #ifx OS == .WINDOWS then "Microsoft Windows"; else "Linux"; // (7)
    print("name is %\n", name); // => name is Microsoft Windows

}
```

在程序编译开始时，操作系统信息被存储在全局编译常量 OS 中（见第 (1) 行）。我们在第 (2) 行检查该值是否为 ".WINDOWS"。只有在该条件成立时，第 (3) 行才会被编译进可执行文件。换句话说：当我们在其他操作系统上编译时，第二个 #if 构造用于 .LINUX 的代码不会被编译进可执行文件！
在第 (4) 行及之后，我们使用它来测试我们程序自身定义的常量。
第 (5) 行显示 #if 也可以在枚举中使用，以有条件地定义新的枚举值。
结构体字段也是如此，见第 (6) 行。

请注意，#if 后的条件必须是一个编译期常量（可以用 `is_constant` 检查，见 § 5.2.2）。这包括任何通过 #run 计算得到的内容。此外，所有 #if / else 分支之后的代码必须语法正确，且 #if / else 后的代码块不构成自己的作用域（与 if / else 块不同）。
#if 也可以嵌套。

> #if 在编译期进行测试。当其条件返回 true 时，该代码块会被编译，否则不会被编译。

总结：
> 如果后续的条件为假：
> if 不会执行该代码块
> #if 不会编译该代码块

注意：没有 #else，只需使用 else。  
对于单行语句，有 #ifx（见第7行）。

使用此功能，代码可以根据目标环境（开发、测试、发布）或目标平台（不同的操作系统）进行条件编译，并包含在最终的可执行文件中。

以下是在调试时打印你想要检查的信息的一种方式；在生产环境中，这段代码不会被编译，只会执行 else 分支：
```jai
// 定义一个常量 DEBUG :: true; // 生产环境改为 false
#if DEBUG {
    print(debug_info);
} else {
    // 执行正常处理
}
```
这种技术在 _Basic_ 模块中用于根据操作系统加载特定代码：
```jai
#if OS == .WINDOWS {
    #load "windows.jai";
}

#if OS == .LINUX {
    #load "linux.jai";
}

#if OS == .MACOS {
    #load "osx.jai";
}
```
在示例 § 29.8 中有对此的详细说明。

同样的思路也适用于导入模块，例如：  
```jai
#import "Basic";
#import "Compiler";
#import "String";
#import "Process";
#import "File_Utilities";
#import "File";

#if OS == .WINDOWS {
    Windows_Resources :: #import "Windows_Resources";
    Ico_File :: #import "Ico_File";
}

#if OS == .MACOS {
    Bundler :: #import "MacOS_Bundler";
}
```

另请参见 jai\examples\system_info，了解如何显示你所运行的操作系统及其硬件信息。
## 26.4 使用 #insert 插入代码
**#insert** 指令允许你插入代码。它将一段编译期生成的代码（以字符串形式表示，或以其他方式表示为数据）插入到一个过程或结构体中。

### 26.4.1 使用 #insert 插入代码字符串
参见 *26.6_insert.jai*：
```jai
#import "Basic";

my_code :: #string END_STRING
  a += 100;
  b += 100;
  c += 1000;
END_STRING;

main :: () {
    add :: (n: int, m: int) -> int { return n + m; };

    a := 1;
    b := 2;
    #insert "c := a + b;";   // (1)
    print("c is %\n", c);    // => c is 3

    d :: "add(42, 8);";      // (2)
    x := 1 - #insert d;
    print("x = %\n", x);     // => x = -49

    #insert my_code;         // (3) 
    print("a, b, c are % % % \n", a, b, c);    // => a, b, c are 101 102 1003
}
```

这在第(1)行中有所体现：此时 `#insert` 接收一个包含一行代码的字符串，并在源代码的该位置插入该代码。第(2)行展示了它也可以在表达式层面使用。第(3)行展示了如何将一个多行字符串作为代码插入。  
当然，你通过 `#insert` 插入的字符串在编译时会被检查是否为有效的 Jai 代码。

### 26.4.2 使用 #insert 插入编译期生成的字符串
现在我们将 `#insert` 与 `#run` 结合使用：

参见 *26.35_insert_string_from_proc.jai*：
```jai
#import "Basic";

// 帮助过程生成表示代码的字符串
gen_code :: (v: int) -> string {
  // 编译期字符串分配和格式化!
  return tprint("x *= %;", v);
}

factorial :: (x: int) -> int {
  if x <= 1 return 1;
  return x * factorial(x-1);
}

main :: () {
    x := 3;
    #insert "x *= 3;";          // (1)
    print("%\n", x); // => 9

    // 生成并插入 x *= 3;
    #insert #run gen_code(3);   // (2)
    print("%\n", x); // 输出 27

    // 在编译期运行 factorial(3) 以生成 6
    // 插入代码 x *= 6
    #insert #run gen_code(factorial(3));
    print("%\n", x); // 输出 54
}
```

在第(1)行中，我们直接插入语句 `x *= 3;`。
在第(2)行中，我们同样进行插入，但此时 `#insert` 使用的字符串由帮助过程 `gen_code` 生成。
然后我们让对 `factorial(3)` 的调用为 `gen_code` 提供参数。
因此，在编译期我们可以执行任意的 Jai 代码，以生成并插入字符串!
### 26.4.3 使用 #insert 与多行字符串
下面是一个更有用的例子，其中使用 #insert 与多行字符串：  
参见 *26.24_insert_multi.jai*:
```jai
#import "Basic";

report :: ($header: string, $body: string, $footer: string, n: int) {
    #insert header;
    for 1..n {
        #insert body;
    }
    #insert footer;
}

header :: #string DONE
    count := 0;
    print("Start of the report:\n");
DONE

body :: #string DONE
    print("    ... one iteration! Incrementing!\n");
    count += 1;
DONE

footer :: #string DONE
    print("End of the report - count is: %.\n", count);
DONE

main :: () {
    report(header, body, footer, 5);
}

/*
Start of the report:
    ... one iteration! Incrementing!
    ... one iteration! Incrementing!
    ... one iteration! Incrementing!
    ... one iteration! Incrementing!
    ... one iteration! Incrementing!
End of the report - count is: 5.
*/
```

你可以看到这是真实代码，因为变量 `count` 被递增了。由于使用了 $ 符号，header、body 和 footer 在编译期已知，因此可以 #insert 它们。这为你构造代码提供了一些灵活性。
### 26.4.4 使用 #insert -> string
甚至结构体的全部内容也可以通过 `#insert -> string` 构造来实现。其形式为：
```jai
A_Type :: struct( ... ) {
    #insert -> string { ... }
}
``` 
实际上 `#insert -> string` 是一种简写（lambda）形式，等价于：
`#insert #run () -> string {  ...  }();`
`() -> string` 是 lambda 的声明，{ ... } 是其代码，最后的 () 对是这样调用的：`{  ...  }()`
除了匿名过程，这种形式也可以使用命名过程，例如：`#insert #run set_diagonals_to_1(N)`。  
以下是一个使用该方式生成单位矩阵的例子（例子取自 how_to/600）：

参见 *26.25_insert_ident_matrix.jai*:
```jai
#import "Basic";

Matrix :: struct (N: int) {
    items: [N*N] float;                  // (1)
    #insert #run set_diagonals_to_1(N);  // (2) 
}

set_diagonals_to_1 :: (N: int) -> string {
    builder: String_Builder;
    for 0..N-1 {
        print_to_builder(*builder, "items[%] = 1;\n", it*N + it);
    }
    return builder_to_string(*builder);
}

main :: () {
    m: Matrix(5);
    print("The matrix contains:\n");
    for j: 0..4 {
        for i: 0..4 {
            print("%  ", m.items[j*5 + i]);
        }
        print("\n");
    }
}

/*
The matrix contains:
1  0  0  0  0
0  1  0  0  0
0  0  1  0  0  
0  0  0  1  0
0  0  0  0  1
*/
```

`Matrix` 是一个带有参数 N 的结构体，它定义了 `items` 数组的大小，该数组在第 (1) 行初始化为全零（0）。在第 (2) 行，使用 `#insert #run proc()` 将矩阵转换为单位矩阵，其中具体的过程返回一个字符串。请记住，你可以查看生成的字符串内容，路径为 .build/.added_strings_w2.jai 文件。

（此机制也应用于 § 26.5.2 中的展开循环，以及 § 26.10.2 中的 SOA 结构体构造。）

我们在字符串中编写的代码可能无效
### 26.4.5 类型代码和 #code
而不是使用 #insert 与字符串，我们也可以让它直接与 Code 工作，这在类型安全方面更好。  
一个类型为 Code 的变量可以通过使用 **#code** 指令来构造：  
`#code { // 一个代码块 }`，例如 `#code { x += 7 }`   
这也可以是一行，如下所示：  
`code :: #code a := Vector3.{1,2,3};`  
或：  
`#code (a < b)`  
所有这些表达式都有类型 Code。
参见 § 26.5.2 中的使用示例

你可以在编译期执行期间将 #code 转换为 Compiler 中定义的语法树结构（AST），也可以将 Code 转换为树，对树进行操作，然后重新提交修改后的树。

以下是一些使用场景：
参见 *26.26_insert_code.jai*:
```jai
#import "Basic";

what_type :: ($c: Code) {                   // (2)
    T :: c.type;
    print("T 是 %\n", T);
}

main :: () {
    x := 3;

    x *= x; 
    x *= x; 
    x *= x; 
    #insert -> Code {                       // (1)
        return #code x = (x * 10) + 3495;
    }
    print("x 是 %\n", x); // => x 是 69105
    assert(x == 69105);

    what_type(2 + 3 + 4);           // (3A) => T 是 s64
    what_type("Hello, Sailor!");    // (3B) => T 是 string
}
```
在行 (0) 我们创建了一个类型为 Code 的变量 c，其代码相同。  
与你可以在 #insert -> string（参见前一节）中做的方式相同，你也可以创建一个 `#insert -> Code {  return #code  ...   }`（参见行 (1)）。  
`#insert` 也可以接受一个类型为 Code 的变量 c，例如：`#insert(c: Code);`。  

它也经常用于宏的主体中，如下所示：  
```jai 
some_macro :: (body: Code) #expand {
    ...
    #insert body;
    ...
}
```

在行 (3A-B) 中，我们调用一个名为 `what_type` 的过程（在行 (1) 中定义），并传入一个常量 Code 参数。$c 确保其为常量（参见 § 22.6）  
将 `what_type` 定义为宏也可以确保 c 是常量。  
对于非常量的代码参数，你可以使用 _Compiler_ 模块中的 `get_root_type` 过程（参见 examples/code_type.jai）。

（参见 § 26.5 宏，特别是第一个示例中的 `macroi`）

**一些明智的话**
过多的编译期代码更加复杂且难以理解。权责相配。