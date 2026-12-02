---
title: 10A 第十章 – 操作指针
section: 语言基础
---

# 第十章 – 操作指针
**不要害怕指针。**

指针对于高效地访问内存是非常必要的，而不是每次都要在内存中移动大量数据。
为了进行底层操作并获得最佳性能，我们需要直接访问内存位置，就像 C 和其他底层语言一样。这就是指针的用途。Jai 采用了 C 的指针模型，允许在代码中的任何地方使用指针。Jai 没有像 C++ 那样的智能指针。
## 10.1 什么是指针？

取址与解引用：`*var` 取变量地址得到指针；`ptr.*` 解引用读取指针指向的值。历史上曾用前缀 `<<` 解引用（`<< ptr`），从版本 1.0.65（2023 年 6 月 4 日）起，后缀 `.*` 成为推荐写法：括号需求更少，也不会在无括号/无花括号的 `if` 语句中引发解析问题。前缀 `<<` 在过渡期内仍被支持，但计划最终淘汰；二者生成的 Code_Node 等价。新代码应优先使用 `.*`。

示例：

```jai
a := 5;
b := *a;   // b 指向 a
c := b.*;  // c = 5，解引用
```

一个变量的指针包含该变量的内存地址，它 _指向_ 该变量。因此，它是一个内存位置的引用，该位置可以位于栈上或堆上（参见 § 4D）。如果 var 是变量，那么指向 var 的指针 ptr 写法如下：

```jai
ptr = *var
```

* 有时被称为 **地址运算符**。  
你可以将其可视化如下图所示：  
![指针图示](/docs/jai/images/pointers.jpg)  
在这里，你看到蓝色框中的指针 ptr 的值是 0x123。这是绿色框中变量 var 的内存地址。该变量的值是 100。请注意，指针本身也有一个地址，这里为 0x155。

> 通常指针的名称以 ptr 开头以便于阅读，但这绝非强制要求。

指针的大小始终是 **8 字节**（在 64 位机器上是一个 u64），因为它包含一个地址，而 64 位机器上的地址是 8 字节。

你可以有指向任何类型变量的指针。指针可以与原始类型如 int、float 或 bool 一起使用，但它们更常与复合类型如字符串、数组和结构体一起使用（后面会有示例）。

参见 *10.1_pointers.jai*:

```jai
#import "Basic";

main :: () {
    a : int = 42; 
    b : *int;     // (1A) 声明：b 是一个指向整数的指针。
    b = *a;       // (1B) 初始化指针：让 b 指向 a。
    print("Value of a is %, address of a is %\n", a, *a);
    print("Value b points to is %, which is located at address of a: %\n", b.*, b);
    // (2) => Value b points to is 42, which is located at address of a: 54_8d14_fb50
    print("Type of b is %\n", type_of(b)); // (3) => Type of b is *s64

    c := *a; // (4)
    print("Value c points to is %, which is located at address of a: %\n", c.*, c);
    // => Value c points to is 42, which is located at address of a: 54_8d14_fb50
    c.* = 108; // (4B)
    print("Value c points to is now %\n", c.*); // => Value c points to is now 108
 
    // null 指针：
    d: *u32; // (5)
    print("Value of d is %\n", d); // => Value of d is null
    // print("d is %\n", d.*); // => 程序在运行时崩溃!
    print("Type of null is %\n", type_of(null)); // (6) => Type of null is *void
   
    // void 指针：
    ptr: *void; // (7)
    print("ptr contains %\n", ptr); // => ptr contains null
    print("Value ptr is %\n", ptr.*); // => Value ptr is void
   
    // (8) 指针的指针：
    a2: int = 3;
    b2: *int = *a2;
    c2: **int = *b2;
    d2: ***int = *c2;
    print("%\n", d2.*.*.*); // => 3 - 打印出 a2 的值，即 3

    // New:
    n := New(int);      // (9)
    print("%\n", n);    // => 1d3_156b_0080
    print("%\n", type_of(n));    // (10) => *s64
    print("%\n", n.*); // => 0
    free(n);            // (11)
}

/*
Value of a is 42, address of a is 54_8d14_fb50
Value b points to is 42, which is located at address of a: 54_8d14_fb50
Type of b is *s64
Value c points to is 42, which is located at address of a: 54_8d14_fb50
Value c points to is now 108
Value of d is null
Type of null is *void
ptr contains null
Value ptr is void
3
1d3_156b_0080
*s64
0
*/
```
在第(1A-B)行中，我们首先声明然后初始化一个指向int的指针。b包含变量a的内存地址，在这个例子中是9e_02cf_f898（这个值每次执行都会变化）。

要获取指针指向的值（通常称为_解引用_指针），在指针上使用后缀 `.*`（见第(2)行）；旧写法前缀 `<< ptr` 仍兼容，但新代码请用 `ptr.*`：

```jai
val = ptr.*;    // 等价于旧写法 val = << ptr;
```
在某些情况下，使用指针本身时会自动进行解引用，以简化语法。
从第(3)行可以看出，b的类型是`*s64`。
在第(4)行可以看出，这种类型可以用更短的:=符号推断出来。我们还看到在第(4B)行中，可以通过使用解引用运算符作为左操作数来更改值：

```jai
ptr.* = new_val;   // 旧写法：<< ptr = new_val;
```
指针指向的地址值被更改，但指针所包含的地址保持不变。

未初始化的指针的值是什么（换句话说：一个尚未被分配内存地址的指针）？让我们来找出答案。
在第(5)行中，我们看到未初始化的指针d（类型为*u32）的值是**null**。null意味着：d没有指向的地址。
因此，指针的默认（零）值是null：在第(1A)行之后，b的值是null。然而在第(1B)行之后，b不再是null，它现在包含变量a的地址。

null是一个值，那么null的类型是什么？这在第(6)行中得到了回答，它是`*void`，确实表示它是指向无（void）的指针。
_只能将null赋给指针类型；_不能将null赋给int、结构体、数组、字符串或其他任何类型。
> 只有指针可以为null。

你甚至可以像第(7)行那样声明一个变量ptr为void指针。这意味着此时ptr甚至不知道它指向的变量的类型是什么！void指针没有关联的数据类型。它可以保存任何类型的地址，并可以转换为任何类型。void指针的功能与C中的相同。

在第(9)行，我们创建了一个New(int)。New是模块_Basic_中定义的一个过程，它可以接受任何类型，构造该类型的实例，并返回指向它的指针（见第(10)行）。
New在堆上分配内存，因此你必须自己释放它，如第(11)行所示。

> 一个指向未知类型数据的指针的类型是*void。

*void可以转换为任何类型，其功能与C中相同。

取一个指针然后解引用会相互抵消：
```jai
a : int = 5;
b := (*a).*; // b也具有值5
```

一些语言（如Java）使用_引用_而不是指针。引用用于用另一个名称引用一个已存在的变量，而指针用于存储变量的地址。Jai没有引用，只有值和指针。
## 10.2 指针的指针  
我们已经看到指针本身也有一个地址，因此没有任何东西阻止你拥有一个指向指针的指针。这甚至可以是多层的 _间接_，如第(8)行及后续所示。  
要获取一个三级指针的值，你需要解引用三次：  

```jai
    d2: ***int = *c2;
    print("%\n", d2.*.*.*); // => 3，a2的值
```
## 10.3 解引用空指针
**危险区域：尝试解引用空指针会导致程序在运行时崩溃。**  
当这种情况发生在程序中时，显然存在一个错误，因为指针没有指向任何值。因此，Jai 的行为是停止程序并打印出问题发生时的堆栈跟踪。

参见 *10.2_dereference_a_null_pointer.jai*:

```jai
#import "Basic";

main :: () {
    // 显式的空指针赋值不是必需的，因为 null 是指针的零值  
    // c : *int = null;
    c : *int;
    // ... 大量代码
    // print("%\n", c);    // (1) => null
    // assert(c != null);  // (2) => 断言失败!

    print("%\n", c.*);    // (3) 程序可以编译但运行时崩溃并打印堆栈跟踪
}

// #run main();             // (4)
```

在 Windows 上运行上述程序会得到以下输出：

```text
程序崩溃。打印堆栈跟踪：
handle_exception                  c:\jai\modules\Runtime_Support_Crash_Handler.jai:211
... (跳过操作系统内部过程)
get_s64_from_void_pointer         c:\jai\modules\Basic\Print.jai:152
print_integer                     c:\jai\modules\Basic\Print.jai:358
print_item_to_builder             c:\jai\modules\Basic\Print.jai:757
print_to_builder                  c:\jai\modules\Basic\Print.jai:1126
print                             c:\jai\modules\Basic\Print.jai:390
main                              d:\Jai\The_Way_to_Jai\examples\10\10.2_dereference_a_null_pointer.jai:7
```

调用 `get_s64_from_void_pointer` 告诉你问题出在哪里。

在 Linux 上你会得到以下输出：
```text
段错误。错误地址是 0x0，来自 0x234f01。
./10(get_s64_from_void_pointer_700001078+0xf1) [0x234f01]
./10(print_integer_700001391+0x271) [0x225d21]
./10(print_item_to_builder_70000199d+0x7e4) [0x221d64]
./10(print_to_builder_700001d9a+0xdc5) [0x22ee65]
./10(print_700001426+0x13b) [0x227e4b]
./10(__program_main+0xf7) [0x22c6c7]
./10(main+0xb2) [0x227232]
/lib/x86_64-linux-gnu/libc.so.6(+0x29d90) [0x7f2db7d13d90]
/lib/x86_64-linux-gnu/libc.so.6(__libc_start_main+0x80) [0x7f2db7d13e40]
./10(_start+0x25) [0x236155]
```
同样，前两行已经足够说明问题。

当客户端使用程序时，程序在运行时崩溃是开发者的噩梦。因此，除了进行广泛的测试来发现此类错误外，我们还能做些什么来避免或追踪这些错误？

如果你能将错误追踪到代码的某个部分，可以尝试打印指针以查看它是否等于 null，如第 (1) 行所示：  
`print("%\n", c); // (1) => null`
或者更好的方法是使用 `assert`，如第 (2) 行所示：
这会输出：  

```text
d:/Jai/The_Way_to_Jai/examples/10/10.2_dereference_a_null_pointer.jai:9,3: 断言失败!

堆栈跟踪：
c:/jai/modules/Preload.jai:333: default_assertion_failed    
c:/jai/modules/Basic/module.jai:74: assert
d:/Jai/The_Way_to_Jai/examples/10/10.2_dereference_a_null_pointer.jai:9: main
```

程序在第 (3) 行崩溃。
更聪明的方法是使用 #run main() 在编译时运行程序，如第 (4) 行所示。
这给了你几乎与运行时崩溃时相同的输出，但现在只有你能看到它 ;-），并且你也能得到相同的信息：

```text
此崩溃发生在编译期执行 Workspace #2 期间，因此可能是用户级程序中的错误，而不是编译器的错误。

以下是用户级程序的堆栈跟踪：

get_s64_from_void_pointer (c:/jai/modules/Basic/Print.jai:152,23)
....
```

在后续关于调试的章节（见 § 20）中，我们将看到如何更精确地定位这个错误。
## 10.4 悬浮指针
见 *10.4_dangling_pointers.jai*:

```jai
#import "Basic";

main :: () {
  a := New(int);
  print("%\n", a);    // => 14a_f407_6710
  print("%\n", a.*); // => 0
  a.* = 5;
  print("%\n", a.*); // => 5

  free(a);            // (1)
  print("%\n", a.*); // => 5
  print("%\n", a);    // => 14a_f407_6710
  a = null;           // (2)
  print("%\n", a);    // => null
}
```

上述代码片段中的变量 a 类型为 *s64，默认初始化为 0。然后我们给它赋值 5。在行 (1) 中其内存被释放，此时它被称为 _悬浮指针_：它不应再指向一个值的内存位置。然而在 Jai 中它仍然知道其地址和包含的值。如果你想确保值已被清除，可以像行 (2) 那样将 `null` 值赋给指针。

## 10.5 指针类型转换
因为指针类型与其他类型一样，你可以将一个指针变量转换为指针类型，如下所示：
```jai
ptr1 := cast(*int) ptr;
```

然而当 ptr 并不指向一个 int 变量时，这将导致意外的结果，或使你的程序崩溃。