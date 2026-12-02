---
title: 17A 过程基础
section: 语言基础
---

# 第17章 - 过程基础

到目前为止，我们只在自己的代码中使用了 `main :: ()` 过程，但我们已经使用了标准模块库中的许多过程。在本节中，我们将开始定义我们自己的过程，并探索所有相关功能。
我们知道可以创建局部代码块（参见 § 7.1.2），并且可以在 for 循环中重复代码块。但能够通过名称调用代码块也是非常有用的，这正是 **过程** 或 **proc**（在其他语言中更常称为 **函数**）的作用。
另一个定义可能是：过程是一组可调用的语句，它们一起执行一项任务，可选地带有参数和返回值。
## 17.1 声明和调用一个 proc
一个被多次调用的代码块是封装在 proc 中的良好候选。这可以减少代码重复并增强代码可读性。

参见 *17.1_proc_definitions.jai*:

```jai
#import "Basic";

square :: (x: float) -> float { return x * x; };          // (1)
mult :: (x: float, y: float) -> float { return x * y; };  // (2)

sum :: (x: int, y: int, z: int) -> int  {                 // (3)
    return x + y + z;
}

lam :: (a, b) => a + b;   //  (9)

main :: () {
    // 调用 proc
    print("Sum: %\n", sum(1, 2, 3));  // => Sum: 6 
    // sum(1.0, 3.14, 5);                // (4)
    c := 3.0;
    a := square(c);   
    print("a is %\n", a); // => a is 9

    a2 := square(x = c);    // (5) 使用命名参数
    print("a2 is %\n", a2); // => a2 is 9
    
    print("b is %\n", mult(a, a2)); // (6) => 81
    print("% \n", lam(1, 2)); // => 3

    // 'sum' proc 在内存中的地址是:
    print("%\n", sum); // (7) => procedure 0x7ff7_a9c3_e1b0
    print("0x%\n", cast(*void) sum);  // => 0x7ff7_a9c3_e1b0
    print("Its type is: %\n", type_of(sum));  // (8)
    // => Its type is: procedure (s64, s64, s64) -> s64

    p_ptr: (int, int, int) -> int = sum; // (10)
    // p_ptr := sum; // (10B)
    d := p_ptr(1, 2, 3);                 // (11)
    print("d is %\n", d); // => d is 6
}   

```

在行 (1) - (3) 中，我们定义了三个在全局作用域中的 proc：square、mult 和 sum。这些是单行代码，因此可以这样写。proc 不需要在 `main` 之前定义，顺序无关紧要。
   
但是，proc 调用会导致执行流程的变化，因此本质上更慢。除非出于文档/可读性原因，否则应仅在多行代码时使用 proc。如往常一样，Jai 提供了关键字 **inline** 来解决这个问题（见 § 17.7）。

我们看到 proc 的声明看起来像这样：

```jai
proc_name :: (arg1: type1, arg2: type2) -> return_type {
    // proc 体代码
    return …;
}
```

行 (9) 也展示了典型函数式语言语法用于单行 proc 或 **lambda**：`lam :: (a, b) => a + b;`（注意此处没有类型）。  
proc 名的写法与变量名相同。它们后面跟着一个 **::**，表示它们是常量。  
proc 可以使用全局变量，也可以通过其 _参数_ 列表（arg1: type1, arg2: type2）从调用处接收数据。每个参数都需要单独指定类型。
参数可以没有，如 main :: ()，或者一个或多个参数。

proc 可以改变全局变量。它也可以返回值。这通过 `->` 后跟返回值的类型来表示。
在体内，使用关键字 **return** 返回数据，如 `return variable(s)`。
如果 proc 不返回任何值（如 main :: ()），则返回 void。此时可以省略 ->，或者如果你想写成 `-> void` 也可以。  
返回值可以没有（返回 void，如 main），或者一个或多个。
过程不像 Rust 或 Go 那样返回元组对象值，而是将值返回到寄存器中。
### 17.1.1 通过 return 退出 proc
`return` 会跳出所有作用域到调用该 proc 的位置，因此此后的语句不会被执行。
`return` 可以将一个或多个值返回给调用位置，但它也可以单独使用，表示 proc 的结束。

接着，用 { } 包裹的是 proc 的主体。

该 proc 被调用为 `proc_name(par1, par2)`；
此处 par1 和 par2 是按顺序替换到参数 arg1 和 arg2 的参数，它们必须是所指定的类型 type1 和 type2，否则会出现错误，例如：
_Error: 数值类型不匹配。所需类型：int；给出类型：float32._ （参见第 (4) 行，自行编译以查看消息有多清晰：指出调用中参数的位置和参数列表中参数出错的位置）。  
参数和参数的数量必须相同，除非有默认参数，参见 § 17.4。

如我们在第 (5) 行所见，总是可以通过参数名传递参数值：`square(x = c)`。
这使得可以以不同于声明的顺序调用参数，同时也提供了更清晰的风格。
第 (6) 行显示参数可以是另一个 proc 调用。

### 17.1.2 获取 proc 的类型和地址
第 (7) 行显示 proc 是一个地址（通常称为 **函数指针**），它指向内存中代码的起始位置。 § 22.4 和 22.6 展示了该函数指针作为另一个过程的参数使用的例子。
第 (8) 行告诉我们 `sum` proc 的 **类型**：
`procedure (s64, s64, s64) -> s64`
因此，proc 的 **头** 或 **签名**（其参数和返回值列表）是其类型。
在第 (10) 行中，我们声明了一个与 sum 具有相同签名的 proc 变量 `p_ptr`，并将 sum 赋值给它。 (10B) 显示这也可以使用类型推断。这允许我们使用这个新名称调用 `sum`（第 (11) 行）。

**练习**  
(1) 编写一个没有参数的 proc，打印 "Hello, world!"  （参见 display.jai）。使该 proc 在编译期执行。  
(2) 编写一个打印新行的 proc （参见 newline.jai）。  
(3) 用 proc square 重写 § 15 中的 ex 15.2_squares.jai （参见 proc_square.jai）并测试它。  
(4) 编写一个 proc，测试一个字符是否为数字 （参见 is_digit.jai）  
(5) Jai 有自己的 assert 内置函数，但让我们编写一个自己的 assert proc，它接受一个条件，如果条件为真则什么也不做，否则打印错误信息 “ASSERTION FAILED” （参见 assert.jai）。
## 17.2 局部过程
在 main 的同一顶层定义的过程称为全局过程。它们可以被 main 调用，也可以互相调用。例如下面代码中的 `proc` 和 `proc2`：

查看 *17.2_local_procs.jai*:

```jai
#import "Basic";

main :: () {
    // 调用一个全局过程:
    proc();
    proc2(); 

    // 局部过程:
    add :: (x: int, y: int) -> int { return x + y; };   // (1)

    display :: (arg1: string, arg2: string) {           // (2)
        print("arg1 is % and arg2 is %\n", arg1, arg2); 
    }

    // 调用这些过程:
    print("%\n", add(1, 2));        // (3) => 3
    display("Jonathan", "Blow");    // (4) => arg1 is Jonathan and arg2 is Blow
}

// 全局过程:
proc :: () {
    inner_proc :: () {
            print("This is an inner proc\n"); // => This is an inner proc
            //  错误: 尝试使用外层栈帧中的变量。(不支持闭包)
            // x = 42; // (5) 这行不工作! 无法访问 inner_proc 作用域中的变量!
    }

    x := 1;
    inner_proc();
    print("x is now %\n", x); // => x is now 1
}

proc2 :: () {
    print("Jonathan Blow\n");  // => Jonathan Blow
    // display("Jonathan", "Blow"); // (6) => 错误: 未声明的标识符 'display'.
}

/*
This is an inner proc
x is now 1
Jonathan Blow
3
arg1 is Jonathan and arg2 is Blow
*/
```

任何过程，特别是 main，都可以包含 _局部_ 过程（也称为 _内部_ 或 _嵌套_ 过程），如 (1) 和 (2) 行中的 add 和 display。它们可以在包含过程内部被调用，如 (3)-(4) 行所示。`proc` 过程内部的 `inner_proc` 也是如此。  
以下是一些限制：   
* 内部过程不能访问外层变量！如果我们取消注释 (5) 行，会得到错误：**错误: 尝试使用外层栈帧中的变量。(不支持闭包)**  
* 此外，一个过程甚至看不到其他过程内部定义的内部过程（参见 (6) 行）。  
* `inner_proc` 必须在调用前定义，你不能在过程体内对常量声明进行前向引用。  
> 一个局部过程只在定义它的过程中已知，它存在于该过程的作用域内。如果你从其作用域之外调用它（如在 proc2 中），会得到错误：错误: 未声明的标识符  
### 局部过程的用途和优势是什么？
使用局部过程来实现类似帮助函数的功能有助于代码整洁：需要关注的全局过程更少。只有在多个地方真正使用时才将过程设为全局。
## 17.3 传递副本与传递指针的区别
见 *17.3_passing.jai*:

```jai
#import "Basic";

passing_copy :: (m: int) {
  m = 108;
}

passing_pointer :: (m: *int) {
  m.* = 108;
}

Person :: struct { name: string; }

change_name :: (pers: *Person) {
    pers.name = "Jon";
}

main :: () {
    n := 42;
    passing_copy(n);      // (1)
    print("n is % after passing by copy \n", n);  // => n is 42 after passing by copy 
    passing_pointer(*n);  // (2)
    print("n is % after passing by pointer \n", n); // => n is 108 after passing by pointer

    bob := Person.{name = "Robert"}; // (3)
    change_name(*bob);
    print("The person is now called %\n", bob.name); 
    // => The person is now called Jon
}
```

在(1)中传递变量n的副本（按值传递）只会改变局部变量m，它是一个n的副本。当副本改变时，初始变量n不会被改变。  
在(2)中传递n的指针允许过程`passing_pointer`通过解引用指针来改变所指向的值（m 持有 n 的地址，即传入的 `*n`）。在(3)及后续行中，我们看到了同样的机制应用于结构体变量。

> 要在过程中修改变量，你需要将该变量的指针作为参数传递给该过程。

**如果你没有显式地传递指针会发生什么？**  
大小不超过 8 字节的参数（如 s64、u8、Type、任何指针或任何枚举等基本类型）总是按值传递（副本）。  
更大的值，即任何大于 8 字节的类型（包括 Any、字符串、结构体等），很可能按引用传递（指针），但无论如何它们都不能被修改。要修改它们的数据，可以创建一个局部副本并修改该副本。  
（我们说“很可能”，因为是否按值传递或按引用传递取决于编译器，以实现更好的优化。）  
如果你想确保获得一个指针（例如为了修改结构体的内容），可以显式地传递一个指针。

> 与 C/C++ 不同，Jai 没有独立的“引用类型”：可修改的入参一律显式以指针传递。编译器对大结构体可能采用“传指针”作为 ABI 优化，但这属于实现细节，不构成可写引用。
## 17.4 参数的默认值
见 *17.4_default_args.jai*:

```jai
#import "Basic";

proc1 :: (a: int = 0) { // (1)
    print("a is %\n", a); 
}

// hello :: (a: int = 9, b: int = 9) { // (2)
hello :: (a := 9, b := 9) { // (2)
    print("a is %, b is %\n", a, b);
}

main :: () {
    proc1();     // => a is 0
    // (3)
    hello(1, 2); // => a is 1, b is 2
    hello(1);    // => a is 1, b is 9
    hello();     // => a is 9, b is 9
    hello(b = 42); // (3) => a is 9, b is 42 
}
```

通过在参数列表中为一个或多个参数赋值，就可以简单地设置默认值。现在我们可以在参数定义中使用类型推断。  

> 当调用过程时，如果某个具有默认值的参数没有指定参数值，则使用该默认值作为参数值。

在行 (1) 中，我们看到 proc1 的参数 a 获得了默认值 0。在 hello 过程中，参数 a 和 b 都获得了默认值 9：`hello :: (a := 9, b := 9)`。标记 (3) 后的行展示了以零个、一个或两个参数调用 hello() 的效果。  
因此，你可以看到，默认值使得参数的数量可以少于参数的数量。

默认值不能是字面值，它可以是任何符号，如变量甚至另一个过程调用。

## 17.5 命名参数
我们在 *17.1_proc_definitions.jai* 的行 (5) 中已经看到了一个例子：`a2 := square(x = c);`，其中名为 x 的参数通过显式赋值获得了参数值 c。  
命名参数在你有多个参数的过程，尤其是参数类型经常相同的情况下，有助于提高可读性。该特性在 Python 中也存在。

当参数具有默认值时，情况可能更加复杂。在这种情况下，如果传递参数的顺序错误，编译器可能无法区分它们。命名参数允许你以任何顺序指定参数值。如果你想在第一个具有默认值的参数之后传递参数，你必须使用参数名来传递，如行 (3) 所示。

这里还有一个例子来说明它的用处：  
`make_character(name = "Fred", catch_phrase = "Hot damn!", color = BLUE);`  
部分命名参数是允许的，但你必须非常小心，Jai 会仔细检查参数。使用命名参数后，不能切换回未命名参数。

**练习**  
(参见 named_args.jai)
检查过程 `hello`。预测以下调用的结果：  
    hello("fred", "booya");  
    hello("booya", "fred");  
    hello(phrase = "booya", name = "fred");  
    hello("fred", phrase = "booya");  
    hello(name = "fred", "booya");  
    hello("fred", 3.14);  
然后运行程序以验证你的预测是否正确。
## 17.6 多返回值和 #must  
见 *17.5_multiple_return.jai*:

```jai
#import "Basic";

proc1 :: () -> int, int {   // (1)
    return 3, 5;
}

proc2 :: () -> a: int, b: int {  // (1B)
  a := 100;
  b := 200;
  return a, b;
}

proc3 :: (var: bool) -> a: int = 100, b: int = 200 {  // (1C)
  if var == true then
    return; 
  else
    return 1_000_000;
}

mult :: (n1: float, n2: float) -> float #must {  // (2)
    return n1 * n2;
}

main :: () {
    a := proc1();         // (2B)
    print("a is %\n", a); // => a is 3

    b, c := proc3(true);   // (2C)
    print("%, %\n", b, c); // =>  100, 200

    d, e := proc3(false);  // (2D)
    print("%, %\n", d, e); // => 1000000, 200
    // x, y: int;
    // x, y = proc1();
    // shorter:
    x, y := proc1();        // (3)
    print("x is % and y is %\n", x, y); // => x is 3 and y is 5
    n := 3.14;
    m := 5.18;
    print("mult is %\n", mult(n, m)); // => mult is 16.2652
    // mult(n, m); // (4) with #must 
    // => Error: Return value 1 is being ignored, which is disallowed by #must.
    mm := mult(n, m); // (5)
}

```

如我们在 (1) 行所见，一个过程也可以有多个返回值（像 Go 一样）。它们在 -> 后列出，并用 `,` 分隔。如果有助于可读性，它们可以用 () 包围，如 -> (int, int)  
（当一个具有多个返回值的过程作为另一个过程的参数时，这是必需的）。

> 多返回值不是打包成一个元组结构体，而是分别经由返回寄存器/调用约定传回；调用侧用 `x, y := proc()` 逐一接收。带名字的返回值（如 `-> a: int, b: int`）可在过程体内直接赋值，无需 `return` 列出。

返回值被分配给左侧等数量的变量（见 (3) 行）；如果需要，这些变量可以事先声明。  
不需要分配所有返回值，如 (2B) 中我们忽略了第二个返回值。  
最好通过值返回；这避免了像 C 中那样的额外栈拷贝。

**_ 标识符**  
_ 表示你不关心的值。你可以在需要临时变量名时使用它，_ 始终存在且不需要声明。  
如果你想丢弃一个或多个返回值，可以使用 _ 替代变量，像 Go 中一样，例如：  
`result, ok, _ := to_integer(text);`  
在这里我们丢弃了第三个返回值，它是一个 `remainder` 字符串，我们对此不感兴趣。

与 Rust 或 Go 等语言不同，过程不返回元组对象值，而是将值返回到寄存器中。
## 17.6.1 命名和默认返回值
你可以命名返回参数：		
`proc1 :: () -> n: int, m: int { … }` 
你也可以为返回参数设置默认值：
`proc1 :: () -> (n: int = 1, m: int = 2) { … }`
上面的 n 和 m 不是声明的变量，你需要在 proc 内部声明它们并显式返回它们：`return n, m` .
如果 proc 没有为它们提供值，则返回默认值。

(1B) 行中的 `proc2` 展示了命名返回值。 (1C) 行中的 `proc3` 展示了带有命名默认参数的返回值（它们必须被命名）。在简单返回的情况下，所有返回值都会自动默认返回。 (2C-D) 行展示了当调用该 proc 时这种情况如何运作。

### 17.6.2 #must 指令
忽略返回值可能是一个错误，因此 Jai 提供了 **#must** 指令，以强制你分配所有返回值（参见 § 17.6.1） 
当 #must 写在返回值之后，如 (2) 行所示，不允许忽略这些值：见 (4) 行。必须分配值，如 (5) 行所示。这可以防止常见的错误来源。

> 当一个返回值被注解为 #must 时，这表示它必须在调用点被接收为一个变量，不能被忽略。

### 17.6.3 示例 proc：file_open
作为一个带有命名参数、默认值和多个返回值的程序的示例，考虑 `file_open` proc，它定义在 _File_ 模块中（在 windows.jai 和 unix.jai 中存在不同的版本，出于性能原因）。

`file_open :: (name: string, for_writing := false, keep_existing_content := false, log_errors := false) -> File, bool { ... }`

 for_writing 参数，而不是声明为 for_writing: bool，直接接收一个布尔值：for_writing := false。

 这是该 proc 如何被使用的示例代码片段：

 ```jai
file, success :=  file_open("temp_dir/file1.txt",  for_writing=true, keep_existing_content=true);
if !success {      // (1)
    print("Could not open file temp_dir/file1.txt for writing.\n");
    return;
}
```

通过返回一个表示文件打开操作是否成功的布尔值，我们可以像 (1) 行那样测试成功情况，并在出现问题时离开当前程序。

**练习**  
（参见 return_values.jai）
预测当 proc `fun` 分别以参数 x 等于 0、1、2、3 和 4 被调用时的结果。然后编译/运行程序并检查你的答案。


## 17.7 过载程序
通常，同名的变量不能存在，但程序如果具有不同的参数则可以存在。
## 17.7.1 什么是过程重载？
当两个过程具有相同名称但参数列表不同时，它们被称为_重载_。它们唯一不同的是参数的类型。以下是一个包含两个过程 proc1 的示例：

见 *17.6_overloading.jai*：

```jai
#import "Basic";

proc1 :: (n: u8) -> u8 {
    print("在 proc1 - u8 行 (1)\n");
    return n * 2; 
}       // (1)

proc1 :: (n: u16) -> u16 {
    print("在 proc1 - u16 行 (2)\n");
    return n * 2; 
}     // (2)

proc2 :: (n: u8) { print("在 proc2 - u8 行 (3)\n"); }            // (3)

proc2 :: (str: string) { print("在 proc2 - 字符串 行 (4)\n"); }  // (4)

main :: () {
    a := proc1(12);   // => 在 proc1 - u8 版本 (1)
    b := proc1(256);  // => 在 proc1 - u16 版本 (2)
    print("结果是 % 和 %\n", a, b); 
    // => 结果是 24 和 512

    {
        proc2 :: (n: u16) { print("在 proc2 - u16 行 (5)\n"); }         // (5)
        // proc2 :: (n: u8)  { print("在 proc2 - u8 行 (5B)\n"); }         // (5B)
        proc2 :: (n: u64) { print("在 proc2 - u64 行 (6)\n"); }         // (6)  
        m: u8 = 8;
        proc2(m);                 // (7) 
        // 在 (5B) 注释掉时 => 在 proc2 - u8 行 (3)
        // 在 (5B) 未注释时 => 在 proc2 - u8 行 (5B)
        proc2("Hello, JAI!");     // (8)
        // => 在 proc2 - 字符串 行 (4)
        n: u16 = 12500;
        proc2(n);                 // (9) 
        // => 在 proc2 - u16 行 (5))
    }
}
```

重载会尝试找到最匹配且最接近的重载过程，因此第一个对 proc1 的调用会调用版本 (1)，第二个调用会调用版本 (2)，如打印输出所示。
另一个示例见 § 22.1

当代码在同一作用域级别中存在两个名称和参数列表完全相同的程序时，会给出以下错误：
**错误：同一过程的两个重载定义不能具有相同的参数列表。**

**练习**
在 *overloading.jai* 中，预测程序将显示什么内容。然后运行程序以验证你的预测是否正确。

### 17.7.2 全局和局部作用域中的重载
假设我们在全局和局部作用域中都有重载过程。重载机制在这种情况下会如何工作？查看前面代码中的四个 proc2 版本。
解析机制的工作方式是：  
它会查看所有重载版本，无论其作用域如何，并选择参数类型最匹配的重载。当存在一个局部过程重载且匹配时，它将被选择。

**问题？**
你可能已经注意到了问题：几乎每个过程都可能有（多个）重载，它们仅在过程头中不同，而代码通常保持不变。这会导致代码膨胀，逻辑更改意味着需要更改多个过程。许多编程语言都有解决此问题的方法，称为泛型、模板或参数化。Jai 的解决方案称为 **多态过程**，我们将在 § 22 中讨论。
## 17.8 内联过程
见 *17.7_inlining.jai*:

```jai
test_local :: (x: int) { /*...*/ }
test_local_inline :: inline (x:int) { /*...*/ }

main :: () {
  test_local(1);        // (1) test_local 作为函数调用
  inline test_local(1); // (2) test_local 的代码被内联

  test_local_inline(2); // (3) test_local_inline 的代码被内联
  no_inline test_local_inline(2); // (4) 不被内联
}
```

当你明确告诉编译器要 **内联** 一个过程调用时，意味着该过程的代码会被插入到调用处（调用点）。过程调用会被替换为函数的实际代码体，并在适当的位置插入参数值。因此，实际上过程调用被消除，从而节省了调用的开销，提高了程序的性能。  
编译器通常会在没有开发者知晓的情况下隐式地执行此操作。但在 Jai 中，开发者可以显式地指定在哪里内联（或不内联）一个过程。这是通过：  
`:: inline` 或 `:: no_inline` 在过程声明处  
或者：  
`inline proc_call()` 或 `no_inline proc_call()` 在调用点  
内联强制编译器尝试内联一个过程，它不是一种提示。

在上面的代码片段中，你找到了每个情况的具体示例。一个被声明为 `:: inline` 的过程默认会被内联。  
（在某些情况下，内联可能是不可能的，例如在递归过程中）。

> 因此，有 2 种方式来指定内联：  
>   1) 在过程定义处：在参数列表前使用关键字 inline；  
>   2) 在调用点：在过程调用前使用关键字 inline  

**练习**  
在 *inlining_ex.jai* 中，对于每一行 (1) - (7)，判断该过程调用是否被内联。
## 17.9 递归过程和#this
见 *17.8_recursive.jai*:

```jai
# import "Basic";

factorial :: (n: int) -> int {
    if n <= 1 return 1;           // (1)
    return n * factorial(n - 1);  // (2)
}

factorial2 :: (n: int) -> int {
    if n <= 1 return 1;           
    return n * #this(n - 1);       // (3)
}

main :: () {
    for i: 1..20 {  // 正确直到i == 20
        print("The factorial of % is %\n", i, factorial(i));
    }

    for i: 1..10 {  // 正确直到i == 20
        print("The factorial of % is %\n", i, factorial2(i));
    }

    print("#this is %\n", #this); //(4) => #this is procedure 0x7ff7_3ce5_13c0
    print("#this is constant? %\n", is_constant(#this));
    // (5) => #this is constant? true
    THIS :: #this;    // (6) 
}

/*
The factorial of 1 is 1
The factorial of 2 is 2
The factorial of 3 is 6
The factorial of 4 is 24
The factorial of 5 is 120
The factorial of 6 is 720
The factorial of 7 is 5040
The factorial of 8 is 40320
The factorial of 9 is 362880
The factorial of 10 is 3628800
The factorial of 11 is 39916800
The factorial of 12 is 479001600
The factorial of 13 is 6227020800
The factorial of 14 is 87178291200
The factorial of 15 is 1307674368000
The factorial of 16 is 20922789888000
The factorial of 17 is 355687428096000
The factorial of 18 is 6402373705728000
The factorial of 19 is 121645100408832000
The factorial of 20 is 2432902008176640000
*/
```

递归过程是一个在自身体内调用自身的过程。
在上面的例子中，我们有一个过程 `factorial`，它打印出前20个整数的阶乘（对于i > 20，计算结果会导致int类型的溢出）。它使用一个for循环在第(2)行调用自身。

每个递归迭代都会被压入栈中，同时n也会递减，最终我们到达第(1)行的基准情况。然后栈按照后进先出的顺序被展开，所有调用都被计算。
一旦栈内存耗尽（这种情况称为**栈溢出**），程序就会崩溃：`The program crashed`。（尝试通过将for循环的结束值改为10_000来测试，我们的案例中崩溃发生在大约递归9200次时）。因此必须有一个基准情况（此处为n <= 1），在该情况下递归调用停止，栈开始展开。以下代码片段由于没有停止递归的基准情况而无限递归：
```jai
fibonacci :: () {
  fibonacci();
}

fibonacci();
```
它结束时会显示：
`The program crashed because of a stack overflow.
Printing the stack trace (this may fail when a stack overflow occurred):`

递归解决方案可能在逻辑上是最简单的，但其性能可能不是最优的，尽管其行为有时不正确且总是受栈限制。
### 17.9.1 #this 指令
**#this** 指向包含它的当前过程、结构体类型或数据作用域，作为编译期常量。一个简单的用例是通过 #this 替换递归函数体中的过程名，如在 `factorial2` 中所做的那样。  
第(4)行中的 #this 指向 `main` 的地址。第(5)和(6)行显示 #this 实际上是一个编译期常量（is_constant 返回 true 并且 :: 只适用于常量）。

### 17.9.2 递归结构体和 #this
#this 也可以用于声明递归结构体，参见 *17.16_recursive_this.jai*:

```jai

```
高度递归的结构体 Self_Referential（第1行）可以使用 #this 重写为第(2)行。开始时，两个指针都是空，见第(3)行。当我们把两个字段都指向自身时，第(4)行显示它们具有相同的地址。
## 17.10 交换值
参见 *17.9_swap.jai*:

```jai
#import "Basic";

swap :: (x: int, y: int) -> (int, int) {    // (1)
    return y, x;
}

swap_all :: (x: Any, y: Any) -> (Any, Any) {  // (2)
    return y, x;
}

main :: () {
    a, b := swap(1, 2); 
    print("% %\n",a, b); // => 2 1
    c, d := swap_all(1, 2);
    print("% %\n", c, d); // => 2 1
}
```

通过过程交换两个值意味着返回值的顺序颠倒。第(1)行展示了一个用于整数的版本，第(2)行展示了一个用于 Any 类型的版本。
在 § 22.2.3 中我们将讨论 swap 的内置多态版本。

## 17.11 一个 println 过程
参见 *17.10_println.jai*:

```jai
#import "Basic";

main :: () {
    n := 7;
    m := 42;
    println("Hello, world!"); // => Hello, world!
    println(1);               // => 1
    println("% %", n, m);     // => 7 42
    println("The end.");      // => The end
}

println :: inline (arg: Any) {                 // (1)
    print("%\n", arg); // print 知道 arg 的类型
}

println :: inline (msg: string, args: ..Any) {  // (2)
    print(msg, ..args);
    print("\n");
}
// =>
// Hello, world!
// 1
// 7 42
// The end.
```

为了避免输入换行符 \n，你可以自定义一个 `println` 过程。  
代码展示了两个重载版本。两者都有 **inline** 关键字，以避免调用 `println` 过程，提高性能。
- (1) 只接受一个 Any 类型的参数，并调用 _Basic_ 中的标准 print 过程，添加换行符，因此 `println` 也可以打印任何类型的变量，与 `print` 不同！  
- (2) 接受一个格式字符串 msg，并接受一个可变数量的 Any 类型参数，它调用 `print` 与相同参数，然后打印一个 \n。
## 17.12 使用 xx 自动转换参数
参见 *17.11_autocast.jai*:

```jai
#import "Basic";

test_xx :: (f: float) {
  print("f is %\n", f); 
}

main :: () {
    n: int = 5;
    // (1) test_xx(n);  // 错误：数值类型不匹配。所需类型：float；给出类型：int。 
    test_xx(xx n);   // (2) => f is 5
}
```

在第(1)行的调用中会出现类型不匹配错误。可以通过在参数前加上 xx 来解决，如第(2)行所示：这样参数会被转换为参数类型。

**练习**
定义你自己的二维向量版本，并编写一个名为 make_vec2D 的函数，该函数接收两个浮点数并返回一个二维向量。
结构体字面量表示法比类似构造函数的函数要简短得多，但它有一个限制：
为什么这行代码不起作用？`v := Vec2D.{x, y};`
（参见 *make_vector2.jai*）


## 17.13 结构体和函数
与任何其他类型一样，我们可以将结构体变量或指向它们的指针传递给一个过程。

## 17.13.1 在过程中使用结构体的命名空间
参见 *17.11_using_structs_procs.jai*:

```jai
#import "Basic";

Vector2 :: struct {
    x: float = 1;
    y: float = 4;
}

Entity :: struct {
  position: Vector2;
}

print_position_a :: (entity: *Entity) {
  print("print_position_a: (%, %)\n", entity.position.x, entity.position.y);
}

print_position_b :: (entity: *Entity) {
  using entity;
  print("print_position_b: (%, %)\n", position.x, position.y);
}

print_position_c :: (using entity: *Entity) {
  print("print_position_c: (%, %)\n", position.x, position.y);
}

print_position_d :: (entity: *Entity) {
  using entity.position;
  print("print_position_d: (%, %)\n", x, y);
}

main :: () {
    e: Entity;

    print_position_a(*e); // => print_position_a: (1, 4)
    print_position_b(*e); // => print_position_b: (1, 4)
    print_position_c(*e); // => print_position_c: (1, 4)
    print_position_d(*e); // => print_position_d: (1, 4)
}
```

在上面的代码中，我们有四个 `print_position_` 函数版本，它们接收类型为 *Entity 的参数：
- 版本 a：这里使用了完整的路径来打印位置：`entity.position.x`
- 版本 b：由于使用了 `using entity`，即有效地使用了结构体的命名空间，我们现在可以使用 `position.x` 来调用位置
- 版本 c：与版本 b 相同，但可以直接在参数上调用 using
- 版本 d：如果执行 `using entity.position;`，则 x 和 y 可以无需任何限定符直接访问。
## 17.13.2 proc 参数中的 #as 指令
参见 *17.13_using_as_structs.jai*:

```jai
#import "Basic";

A :: struct {
  data: int = 108;
}

B :: struct {
  using #as a: A;  // (1) 
}

proc1 :: (a: A) {
  print("Calling proc :: (a: A)\n");
}

proc2 :: (using a: A) {
  print("a.data = %\n", data);
}

main :: () {
  a: A;
  b: B;
 
  proc1(b);   // (2) => Calling proc :: (a: A)
  proc2(a);   // => a.data = 108
  proc2(b);   // (3) => a.data = 108
}
```

在 § 12.8 中我们讨论了 #as 指令的使用，用于隐式地将子类型转换为父类型。在上面的例子中，第 (1) 行声明了 B 是 A 的子类型。  
第 (2) 行展示了 B 的实例如何无缝地作为 A 的实例传递。第 (3) 行显示了在使用命名空间时同样的情况也成立。

## 17.13.3 结构体参数是不可变的
你不能更改传递给过程的结构体参数。这在下面的例子第 (2) 行中有所展示：

参见 *17.19_parameter_reference.jai*:
```jai
#import "Basic";
#import "Math";

perlin :: (p: Vector2) -> Vector2 {
    p_ := p;                                                           // (1) 
    // p *= 2.;  // => Error: Can't assign to an immutable argument.   // (2)
    p_ *= 2;
    return p_;
}

main :: () {
   v1 := Vector2.{1.2, 3.14};  
   v2 := perlin(v1);
   print("v2 is %", v2); // => v2 is {2.4, 6.28}
}
```

相反，你可以使用临时副本，如 (1) 中所示，这些副本可以被修改然后返回。

**练习**  
(1) 使用 § 17.3 中的 struct Person。添加字段 name 和 location，其中 location 是从 _Math_ 模块中使用的 Vector2。定义一个 proc `move_person`，它可以更改一个人的位置。测试一下！
(见 structs_and_procs.jai)

在解决方案的第 (1) 行中，你看到使用简单的 . 符号就足以访问字段（不同于 C/C++），即使变量实际上是指向结构体的指针。

(2) 将决定变量是否为 Complex 类型的代码封装到一个 is_complex_number 过程中（见 is_complex_number.jai）

## 17.14 对过程的反射
正如我们在 § 16 中对结构体和枚举所做的那样，我们也可以获取对过程的反射信息，主要是其参数类型和返回类型：
## 17.14.1 获取参数和返回类型

参见 *17.14_reflection_procedure.jai*:

```jai
#import "Basic";

add :: (x: int, y: int) -> int {
    return x + y;
}

main :: () {
    info_procedure := cast(*Type_Info_Procedure) type_info(type_of(add)); // (1)
    print("% (", info_procedure.info.type); // => PROCEDURE  // (2)
    for info_procedure.argument_types { // (3)
        print("% - ", it.*); 
        if it_index != info_procedure.argument_types.count-1 then print(", ");
    } // => ({INTEGER, 8} - , {INTEGER, 8} -
    print(") -> ");
    for info_procedure.return_types { // (4)
        print("% - ", it.*); 
        if it_index != info_procedure.return_types.count-1 then print(", ");
    } // => ) -> {INTEGER, 8}
}
```

在行 (1) 中，我们获取 `add` 过程的 `type_of`。从该类型中我们获取 `type_info` 并将其转换为 *Type_Info_Procedure。从这里我们可以看到 `info.type` 是一个 PROCEDURE（行 (2)）。我们可以在行 (3) 和 (4) 中遍历参数类型和返回类型的数组。因为这些是指针，我们必须对其进行解引用。
完整的输出显示了通过反射获得的 `add` 过程的签名：
`PROCEDURE ({INTEGER, 8} - , {INTEGER, 8} - ) -> {INTEGER, 8} - `

## 17.14.2 #procedure_name 指令
此指令返回在编译时静态已知的过程名称。参见 *17.15_procedure_name.jai*:

```jai
#import "Basic";

add :: (x: int, y: int) -> int {
    print("The proc name is: %", #procedure_name());
    return x + y;
}
main :: () {
    print("The main name is: %\n", #procedure_name());
    // => The main name is: main
    add(2, 3); // => The proc name is: add
}
```

## 17.15 #deprecated 指令
你可以使用 **#deprecated** 指令标记一个函数为已弃用。调用一个已弃用的函数会导致编译器警告。
你可以在弃用的过程后添加字符串消息作为警告，以告诉某人使用不同的过程或不同的指令集来实现你想要的功能。

参见 *17.18_deprecated.jai*:
```jai
#import "Basic";

old_function :: () #deprecated "please use new_function :: () instead" {}

new_function :: () {}


main :: ()  {
    old_function(); 
    // => Warning: This procedure is deprecated. Note: "please use new_function :: () instead"
}
```

目的是向使用你代码的开发者（或你自己）表明：
看，这是这个函数的旧版本，不久之后这个函数将不再存在。你现在可以继续使用这个函数，但你应该用这个 new_function 替换它。
## 17.16 匿名过程
我们之前遇到的所有过程都有名字，它们被称为命名过程。但在某些情况下，使用无名过程，也就是所谓的**匿名函数**或**lambda**会很有用。

查看 *17.17_anonymous_procs.jai*:
```jai
#import "Basic";

main :: () {
    () {                            // (1)
      if 2 == {
         case 2;    print("one\n");
         case 3;    print("two");
         case 4;    print("four");
      }
    }();                            // (1B) => one

    anproc := () {                  // (1C)
      if 2 == {
         case 2;    print("one in anproc\n");
         case 3;    print("two");
         case 4;    print("four");
      }
    };  
    anproc();                       // (1D) => one in anproc

    a := () -> int {                // (2)
      if 2 == {
         case 2; return 1;
         case 3; return 2;
         case 4; {
            // do some stuff
         }
      }
    }();                            // (2B)
    print("a is %\n", a);  // => a is 1

    s := 3; 
    b := (s : int) -> int {         // (3)
       if s == {
            case 2; return 1;
            case 3; return 2;
            case 4; {
                // do some stuff
            }
        }
   }(s);                            // (3B)
   print("b is %\n", b);  // => b is 2
}
```

在(1)行中定义了一个无参且无返回值的匿名过程。由于它没有名字，可以像(1B)那样在定义后立即用()调用。或者，我们也可以像(1C)那样给它一个名字，并像(1D)那样用这个名字调用。  
我们还可以将返回值赋给变量，如(2)行所示，这是一个有返回值的匿名过程，同样如(2B)那样调用。第(3)行的工作方式相同，但接收一个int类型的参数s。

在§ 22.3中讨论的lambda符号（ => ）对于编写匿名函数特别优雅。