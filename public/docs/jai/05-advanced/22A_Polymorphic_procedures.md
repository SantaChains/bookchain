---
title: 22A 多态过程
section: 进阶特性
---

# 22 多态过程

在 § 17.7 中我们讨论了过程重载，这是用于对几种不同类型使用相同逻辑的一种解决方案。这会导致代码重复（如我们将在下一个示例中看到的），增加代码大小并成为错误的来源。  
但 Jai 提供了一个解决方案，许多重载过程可以被归约为一个 **多态过程**，从而解决代码重复的问题，同时保留相同的优点。  
多态过程类似于 C++ 模板、Java/C# 泛型或其他语言中的参数化函数。 

## 22.1 什么是多态？
### 22.1.2 第一个示例
我们想要一个过程 `convert` 来将给定的参数转换为 bool。
我们的第一个解决方案是过程重载： 

参见 *22.1A_manyproc.jai*:
```jai
#import "Basic";

convert :: (arg: s32) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

convert :: (arg: float) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

convert :: (arg: string) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

convert :: (arg: []int) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

convert :: (arg: []bool) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

main :: () {
    convert(0);             // => 0 of type s32, cast to bool is false
    convert(1);             // => 1 of type s32, cast to bool is true
    convert(cast(s8) -37);  // => -37 of type s32, cast to bool is true

    convert(69105.33);          // (1)
    // => 69105.328125 of type float32, cast to bool is true
    convert("Hello, Sailor!");  // (2)
    // => Hello, Sailor! of type string, cast to bool is true
    arr := int.[1, 2, 3, 4, 5];
    convert(arr);               // (3)
    // => [1, 2, 3, 4, 5] of type [] s64, cast to bool is true
    arr2 := bool.[true, false, true, false];
    convert(arr2);              // (4)
    // => [true, false, true, false] of type [] bool, cast to bool is true
}
```

前三个 `convert` 语句使用的是过程 `convert :: (arg: s32)`。然而第(1)行的 `convert` 不起作用：`Error: Number mismatch. Type wanted: s32; type given: float32`。  
为了处理这种情况，我们必须创建一个重载版本 `convert :: (arg: float)`，使用相同的逻辑。但第(2)行的 `convert` 仍然不起作用：`Error: Procedure call did not match any of the possible overloads`。（注意这个详细的错误信息说明了问题所在。）  
再次创建一个 `convert :: (arg: string)` 版本。
第(3)和(4)行的转换也是如此。每次都需要创建一个新的重载版本。

现在我们有五个版本，它们都执行相同的操作。
如果能将它们减少到一个版本，那不是更好吗？

Jai 的多态过程允许你做到这一点：  

参见 *22.1B_polyproc.jai*:
```jai
#import "Basic";

convert :: (arg: $T) {
    print("% of type %, cast to bool is %\n", arg, type_of(arg), cast(bool) arg);
}

main :: () {
    convert(0);             // => 0 of type s32, cast to bool is false
    convert(1);             // => 1 of type s32, cast to bool is true
    convert(cast(s8) -37);  // => -37 of type s32, cast to bool is true

    convert(69105.33);          // (1)
    // => 69105.328125 of type float32, cast to bool is true
    convert("Hello, Sailor!");  // (2)
    // => Hello, Sailor! of type string, cast to bool is true
    arr := int.[1, 2, 3, 4, 5];
    convert(arr);               // (3)
    // => [1, 2, 3, 4, 5] of type [] s64, cast to bool is true
    arr2 := bool.[true, false, true, false];
    convert(arr2);              // (4)
    // => [true, false, true, false] of type [] bool, cast to bool is true
}
```
我们只需要一个 `convert` 函数版本，它现在是 **多态** 的，arg 的类型是 **泛型** 类型 **$T**。  
美元符号 ($) 表示一个 **类型变量**，它也标识了哪个参数对错误信息具有权威性。  

这个过程可以编译为不同的版本。每次编译器看到该过程被调用时，传入的 T 的具体类型不同（如示例中的 s32、float32、string 或数组），它就会为该类型编译一个机器码版本。  
类型 T 必须由编译器推导得出；原则上它可以是任何可能的类型。当然：过程的代码必须对该类型有意义，否则会生成编译错误。  

在 Jai 的术语中，这被称为：**烘焙** 出一个具有完整已知多态类型的过程副本。例如，当调用为 `convert(0)` 时，会为类型 s32 编译一个版本，在第 (1) 行会为类型 float32 编译一个新版本，在第 (2) 行会为类型 string 编译一个新版本，依此类推。  
这只会为每种类型发生一次：当过程再次使用相同类型调用时，会重用已经编译的该类型版本。  
只要过程内部的代码能为输入类型编译，多态函数就会正常工作。

> 多态函数是在编译期生成的，而不是由解释器或 JIT 编译器在运行时生成，例如 Julia 中的情况。因为 Jai 是一种强类型语言，每次调用多态函数时也会在编译期进行类型检查。
>
> 机制对比：`$T` 是编译期类型变量，由实参类型推断；编译器按已解析的类型把过程副本"烘焙"（bake）出来，等价于为每种类型写一份非多态版本。这与 C++ 模板的单态化（monomorphization）思路一致，没有虚表/动态派发开销。多态只覆盖过程与结构体的参数化类型；Jai 没有面向对象意义上的内式子类型继承，"继承"需用结构体嵌入加多态模拟（见 § 23B）。

多态过程在 Jai 库模块中被广泛使用，例如：
- _Basic_ 模块中的 `min` 和 `max` 函数。
- 动态数组的 `array_add` 方法（§ 18.4），其签名如下：
  `array_add :: (array: *[..] $T, item: T) #no_abc` 来自 _Basic_ 模块（Array.jai）
- _Sort_ 模块 Sort.jai 中的 `bubble_sort` 和 `quick_sort` 代码
### 22.1.2 什么是 $T ?
在程序 *22.1B_polyproc.jai* 的 `convert` 过程中，类型本身是一个变量，我们称之为 T。  
T 只是一个泛型类型的名称，也可以是 S、R、U、V 或 Targ 等，或者任何以大写字母开头的名称。  
在 T 前的 $ 表示这是一个编译期类型变量：它 _定义_ T 为调用时所指定的类型。T 也可以在不带 $ 的情况下使用（参见示例 22.2_polyproc2.jai），但必须始终有一个定义实例 $T。  
一个过程可以有多个不同的多态类型（如 S、T、R 等），这些类型可以出现在参数列表以及返回类型列表中。它们也可以与其他类型混合使用？例如，在 how_to 100_polymorphic_procedures 中的 `repeat` 过程，其签名如下：  
` repeat :: (element: $T, count: s64) -> (output: [] T) {`。  
然而，像 $T 这样的定义只能在多态函数中出现一次，否则会报错 `Error: "is already defined as polymorphic variable"`。

> 此行为可以通过 _Compiler_ 模块中定义的 info_flags POLYMORPH_MATCH 和 POLYMORPH_DEDUPLICATE 来展示。

**关于性能**
多态不会带来性能损耗，因为它不需要像某些语言中那样进行动态类型检查：没有动态调度或运行时开销。  
由多态调用生成的函数与非多态函数一样底层。生成的代码将完全相同，因为在多态解析之后，当我们解决 $T 和其他变量时，下一步就是将该过程的完整副本烘焙出来，类型已知。这可以通过比较普通过程和其多态版本的字节码转储（参见 #dump § 20.2.3）来演示。

## 22.2 其他一些示例
### 22.2.1 T 被使用多次，同时也作为返回类型
见 *22.2_polyproc2.jai*:
```jai
#import "Basic";

add :: (p: $T, q: T) -> T {     // (1)
    return p + q;
}

main :: () {
    i1: int = 1;
    i2: int = 2;
    i3 := add(i1, i2);  // (2)
    print("i3 is %\n", i3); // => i3 is 3
    proc :: #procedure_of_call add(i1, i2);  // (6) 
    print("type_of(proc) is %\n", type_of(proc));
    // => type_of(proc) is procedure (s64, s64) -> s64

    f1: float = 1;
    f2: float = 2;
    f3 := add(f1, f2);  // (3)
    print("f3 is %\n", f3); // => f3 is 3
    proc2 :: #procedure_of_call add(f1, f2);  // (7)
    print("type_of(proc2) is %\n", type_of(proc2));
    // => type_of(proc2) is procedure (float32, float32) -> float32

    i4: int = 5;
    f4: float = 7.3;
    // x := add(i4, f4);  // (4) 
/*
    Error: 数字类型不匹配。所需类型: int; 给出类型: float.

    i4: int = 5;
    f4: float = 7.3;
    x := add(i4, f4);  // (4)

d:/Jai/The_Way_to_Jai/examples/22/22.2_polyproc2.jai:3,8: 信息: ... 在检查 add 调用的第 2 个参数。

    add :: (p: $T, q: T) -> T {     // (1)
*/
    
    f5: float = 7.3;
    i5: int = 5;
    // x := add(f5, i5); // (5) 
    // Error: 数字类型不匹配。所需类型: float; 给出类型: int.
}
```

此处我们定义了一个名为 `add` 的过程，在第 (1) 行中，它指定 p 和 q 必须是相同类型（用 T 表示），并且 p 定义了该类型。该过程还返回相同类型的值：  
`add :: (p: $T, q: T) -> T`

在第 (2) 行的调用中，i1 指定了类型 T 是 int。`add` 的签名意味着 i2 也必须是 int 类型。同样的推理适用于第 (3) 行。
`add` 返回的是它们的和，该和的类型（int 或 float）与参数类型相同。

如果 q 的类型与 p 不同，如第 (4) 行所示，我们会得到一个错误（再次注意非常清晰的错误信息）。i4 是 int 类型，所以在调用 add(i4, f4) 时，编译器决定 T 是 int，因此 f4 也必须是 int 类型，导致错误。
第 (5) 行展示了当类型顺序颠倒时也会出现同样的错误。
如果像这里一样多次使用相同的泛型类型，'$' 表示什么值（此处是 p 的值）对于错误信息是决定性的。

另一种展示在特定情况下会调用哪个过程的方法是使用 **#procedure_of_call**，如第 (6)-(7) 行所示。这不会调用过程本身，而是仅获取过程的类型。当我们打印出该类型时，可以看到在这两种情况下被调用的函数都具有具体的类型。这是一种检查在重载中执行了哪个特定过程以及检查多态调用结果的有用方法。
### 22.2.2 T 作为数组元素的类型
见 *22.3_polyproc3.jai*:
```jai
#import "Basic";

arr_sum :: (a: [] $T) -> T {   // (1)
    result: T;
    for a result += it;
    return result;
}

main :: () {
    arr: [4] int;
    arr[0] = 45;
    arr[1] = 42;
    arr[2] = 43;
    arr[3] = 100;
    print("The sum over the array of ints is: %\n", arr_sum(arr)); // (2) 
    // => The sum over the array of ints is: 230

    arr2: [4] float32;
    arr2[0] = 4.5;
    arr2[1] = 4.2;
    arr2[2] = 4.3;
    arr2[3] = 10.0;
    print("The sum over the array of floats is: %\n", arr_sum(arr2)); // (3) 
    // => The sum over the array of floats is: 23
}

```
此示例在第(1)行展示了过程 arr_sum，它接受一个元素类型为 T 的数组，并返回所有元素的总和，该总和的类型也是 T：  
`arr_sum :: (a: [] $T) -> T`  
T 也在过程的主体中被使用。
在第(2)行的调用中，编译了一个 T == int 的过程版本，在第(3)行的调用中，编译了一个 T == float32 的过程版本。
### 22.2.3 指针示例：交换
参见 *22.4_polyproc4.jai*:
```jai
#import "Basic";

my_swap :: (a: *$T, b: *T) {  // (1)
    tmp := a.*;   
    a.* = b.*;
    b.* = tmp;
}

main :: () {
    a, b := 3, 5;
    print("Pre-swap: a is %, b is %\n", a, b);
    my_swap(*a, *b);    // (2)
    print("Post-swap: a is %, b is %\n", a, b);

    a2, b2 := "Hello ", "Sailor!";
    print("Pre-swap: a2 is %, b2 is %\n", a2, b2);
    my_swap(*a2, *b2);  // (3)
    print("Post-swap: a2 is %, b2 is %\n", a2, b2);

    // 使用 _Basic_ 模块中的交换过程:
    n, m := 2, 3;
    Swap(*n, *m);       // (4)
    print("n is % and m is %\n", n, m); 

    n2 := 2; m2 := 3;
    n2, m2 = swap(n2, m2);  // (5)
    print("n2 is % and m2 is %\n", n2, m2);   
}

/*
Pre-swap: a is 3, b is 5
Post-swap: a is 5, b is 3
Pre-swap: a2 is Hello , b2 is Sailor!
Post-swap: a2 is Sailor!, b2 is Hello
n is 3 and m is 2
n2 is 3 and m2 is 2     
*/
```

此示例中，第(1)行展示了一个名为 my_swap 的过程，它接受两个指向类型 T 变量的指针，并交换它们的值（a 获取 b 的值，b 获取 a 的值）：  
`my_swap :: (a: *$T, b: *T)`  
在第(2)行调用时，会为 T == *int 编译该过程的一个版本，在第(3)行调用时，会为 T == *string 编译该过程的一个版本。

交换是一个常见的操作，因此模块 _Basic_ 提供了一个多态版本：  
```jai
swap :: inline (a: *$T, b: *T) {
    // 这是当只想提及每个表达式一次而不是两次时的写法，因为名称较长...
    a.*, b.* = b.*, a.*;
}
```
调用方式为：`swap(*n2, *m2);`。  
这是一个内联过程，用于提升性能。

**练习**  
1) 给出这两个过程：  
```jai
array_add1 :: (arr: [..]$T, value: T)  {}
array_add2 :: (arr: [..]T, value: $T)  {}
```
以及这个变量：`nums: [..] int;`  
预测以下调用将显示什么：  
```jai
array_add1(nums, "not an int");
array_add2(nums, "not an int"); 
```
（参见 *poly_errors.jai*）

2) 给出两个 Vector3 {1, 4, 9} 和 {2, 4, 6}，使用 _Basic_ 中的 Swap 来交换它们的值（参见 *swap_vectors.jai*）
### 22.2.4 使用结构体的例子
参见 *22.9_polyproc5.jai*:
```jai
#import "Basic";

Ice_Cream_Info :: struct {
    temperature   := -10.0;
    flavor        := "vanilla";
    num_scoops    := 2;
    cone_style    := "waffle";
    add_sprinkles := false;
}

check_temperature :: (s: $T) { 
    if s.temperature < -20  print("Too cold!!!\n");
    else                    print("Temperature okay!\n");
}

main :: () {
    check_temperature(Ice_Cream_Info.{num_scoops=4, add_sprinkles=true}); // (1)
    // => Temperature okay!
    // check_temperature(.{num_scoops=4, add_sprinkles=true}); // (2)
    // => Error: 尝试将没有类型指定的字面量匹配到多态变量。这不会定义结构体字面量的类型，因此没有意义。
}
```
`check_temperature` 是一个需要匹配类型 T 的多态过程。T 的唯一要求是它是一个包含名为 'temperature' 成员的结构体。在 (1) 中，调用告诉编译器 T 可以是 `Ice_Cream_Info`。在 (2) 中，没有为 T 提供任何类型信息，因此会报错。

### 22.2.5 使用多个多态类型的例子
过程可以有多个多态变量，例如：
`proc :: (a: $A, b: $B, c: $C) -> B, C {...}`
其中 A、B 和 C 中的一些可以是相同的类型。
Jai 保证对于任何给定的类型变量组合，它只会编译特定的过程一次。

例如，请参见 § 22.4。

**练习**  
(1) 使用模块 _Basic_ 中的第一个 Swap 版本来反转字符串（参见 reverse_string.jai）。  
(2) 使用模块 _Basic_ 中的 swap 来交换两个人员实例（参见 swap_persons.jai）。  
(3) 编写一个多态的 `find` 函数，用于在数组中搜索值并报告其位置，如果未找到则返回 -1。  
(4) 编写一个全局过程 `mult_and_add_with_constants`，它接受两个 float64 类型的 a 和 b，并返回结果 (1.5 * a + 4.6 * b)。然后从 main 中的嵌套过程 `do_math_things` 调用此过程（参见 do_math_things1.jai）。现在编写一个多态版本，其中 a 的类型为 $Ta，b 的类型为 $Tb，返回值的类型为 Ta。观察它是否像之前的版本一样工作。现在将 a 的类型改为 float32。解释当你编译时会发生什么（参见 do_math_things2.jai）  
(5) 编写一个多态过程 display_xy，用于显示 Vector2、Vector3 和 Vector4 实例的 x 和 y 坐标；从模块 _Math_ 中获取 Vector 的定义（参见 display_xy.jai）。  
(6) 尝试理解编译 polymorph_err.jai 时出现的错误  
(7) 编写一个多态的 `repeat` 过程，它接受类型 T 的一个项目和一个计数。它将该项目添加计数次。对几种类型进行测试（参见 repeat.jai）

以下两个章节并不专门讨论多态性，但它们为 § 22.7 中的 `map` 多态示例做好了准备。
## 22.3 lambda 表示法 =>
参见 *22.5_lambdas.jai*:
```jai
#import "Basic";

add100 :: (a: []int, proc: (int) -> int) -> []int {  // (1)
    result: [..]int;
    for a   array_add(*result, proc(a[it_index]));   // (2)
    return result;
}

main :: () {
  array_a := int.[1, 2, 3, 4, 5, 6, 7, 8];
  array_b := add100(array_a, (x) => x + 100);        // (3)
  // lam :: (x) => x + 100;                          // (4)
  // array_b := add100(array_a, lam);                // (5)
  print("%\n", array_b); // => [101, 102, 103, 104, 105, 106, 107, 108]
  defer array_free(array_b);
}
```

在第(3)行中，我们看到 proc `add100，它构造并返回一个动态数组，被调用时第二个参数是以下表达式：
`(x) => x + 100`  
这是一个 lambda：对于每个 x，它返回 x + 100。  
proc `add100 的签名（见第(1)行）为：
`add100 :: (a: []int, proc: (int) -> int) -> []int`  
它将第二个参数定义为一个具有以下签名的 proc：
`proc: (int) -> int`  
这是一个接受 int 参数并返回 int 的 proc。
我们上面的 lambda 符合该签名。
在第(2)行中，我们遍历 a（此处为 array_a），将我们的 lambda 作为 proc 应用于每个元素，并将这些元素添加到动态数组 result 中，循环结束后返回该数组。

为了使代码更易读，我们可以将 lambda 定义为常量：
`lam :: (x) => x + 100;`    （见第(4)行），
然后这样调用 add100：
`add100(array_a, lam)`      （见第(5)行）

匿名函数对于作为其他函数的参数传递，或从函数返回非常有用。像 `add100` 这样的函数有时被称为 **高阶函数**。

一个 proc 也是一种类型（参见 § 17.1.2），因此它也是一个值（参见 § 9）。这意味着 proc 可以从另一个 proc 返回，也可以作为参数使用，如我们在第(3)行中看到的那样，lambda 作为参数使用。

> 与 C++ 或 Rust 不同，不支持闭包和捕获块。
## 22.4 一个过程作为另一个过程的参数
参见 *22.8_proc_argument.jai*:
```jai
#import "Basic";
#import "Math";

square_and_print :: (v: *Vector3) {     
    v.x *= v.x;
    v.y *= v.y;
    v.z *= v.z;
    print("v is %, %, %\n", v.x, v.y, v.z);
} 

do_three_times :: (proc: (*Vector3), arr: *Vector3) {  // (1)
    for 1..3 proc(arr);
}

main :: () {
    v := Vector3.{1.1, 10, 0.5};
    do_three_times(square_and_print, *v);   // (2)
}

/*
v is 1.21, 100, 0.25
v is 1.4641, 10000, 0.0625
v is 2.143589, 100000000, 0.003906
*/
```

`do_three_times` 在第 (1) 行定义，其签名是：
`do_three_times :: (proc: (*Vector3), arr: *Vector3)`
它是一个高阶函数，第一个参数是另一个具有签名 `proc: (*Vector3)` 的过程。`square_and_print` 过程符合这个签名。`do_three_times` 的作用是将 `square_and_print` 在 Vector3 上调用 3 次。因为这是以指针形式传递的，其值会被改变。

作为参数传递的过程也可以是多态的，  
参见 *22.11_polyproc_argument.jai*:
```jai
#import "Basic";

apply_int :: (f: (x: int) -> int, x: int, count: int) -> int {
        for 1..count x = f(x);
        return x;
}

square :: (x: $T) -> T {
        return x * x;
}

main :: () {
    b := apply_int(square, 4, 4);  // (1)
    print("b is %, of type %\n", b, type_of(b)); // => b is 4294967296, of type s64
}
```

`apply_int` 将过程 f 应用于 x count 次。在第 (1) 行，我们使用一个名为 `square` 的多态过程调用 `apply_int`。通过将 `square` 与过程 f 匹配，T 被赋值为 int 类型。

## 22.5 一个递归 lambda 作为多态过程的参数
参见 *22.10_poly_lambda.jai*:
```jai
#import "Basic";

main :: () {
    call_with :: (arg: $T, f: (T)) {      // (1)
        f(arg);
    }
    call_with(5, x => { print("x is %\n", x); if x > 0 then #this(x-1); }); // (2)
}
/* 
x is 5
x is 4
x is 3
x is 2
x is 1
x is 0
*/
```
`call_with`（参见第 (1) 行）是一个多态过程，它将第二个函数参数应用到第一个类型为 T 的参数上。  
然后在第 (2) 行，它被调用，参数为 5 和一个 lambda `x => { ... #this(x-1); }`，该 lambda 通过 `#this` 递归地调用自身。

**练习**  
(1) 编写一个返回输入参数的 count 字段的多态过程。然后将此过程改写为 lambda。检查其在静态数组、动态数组和字符串上的表现（参见 poly_count.jai）。
## 22.6 #bake_arguments, $ 和 $$
指令 **#bake_arguments** 让我们为过程的参数指定值（可能有些参数未指定）。结果是一个预编译的过程，具有特定（更少）的参数值。让我们看一个例子：

查看 *22.6_baked_args.jai*：
```jai
#import "Basic";

add :: (a, b) => a + b;                 // (1)
add10 :: #bake_arguments add(a=10);     // (2)

mult :: (a: float, b: float) -> float {
    return a * b;
}

mult1 :: #bake_arguments mult(b = -9);  // (3)

proc :: ($a: int) -> int  { return a + 100; } // (6)

proc2 :: ($$a: int) -> int {    // (7)
    #if is_constant(a) {
        print("a is constant / ");
        return a + 100;
    } else {
        print("a is not constant / ");
        return a * 2;
    }
}

main :: () {
    b := 20;
    c := add10(b);                      // (4)
    print("c is %\n", c);               // => c is 30
    print("mult1(2) is %\n", mult1(2));  // (5) => mult1(2) is -18
    print("proc(42) is %\n", proc(42));  // => proc(42) is 142
    print("proc2(42) is %\n", proc2(42));  
    // => a is constant / proc2(42) is 142
    // print("proc(b) is %\n", proc(b));  
    // => Error: The declaration of argument 1 requires a value bake 
    // (it is declared with a $ before the identifier), 
    // but this expression is not a bake-able literal (its type is s64).
    print("proc2(b) is %\n", proc2(b));
    // => a is not constant / proc2(b) is 40
}
```

在行 (1) 中我们有一个 lambda `add`，在行 (2) 中我们为参数 a 'bake' 值 10，从而得到一个名为 `add10` 的新过程，它只需要一个参数 b。
这个函数在行 (4) 中被调用；它实际上将给定的数字加上 10，因此它通过 bake 参数对原始过程进行了特化。  
类似地，在行 (3) 中，通过为过程 `mult` 的参数 b 提供值，构造了一个新过程 `mult1`，并在行 (5) 中调用它。  
在参数前的 `$` 是一个 **自动 bake**：它在调用时自动将该参数 bake 到该函数中，这在行 (6) 中有所体现。这意味着 $argument 在编译时已知。如果参数是变量，你会得到一个错误。  
在参数前的 `$$` 会在该参数是常量时将其值 bake 到函数中；如果不是，则会像普通函数一样行为（见行 (7)）。因此可以说，$$ 在参数前表示该参数是可选常量。  
自动 bake 可以与 $T 类型变量一起使用。

`#bake_arguments` 过程是预编译的函数，它们不是闭包。
这与默认值（见 § 17.4）不同，因为使用 `#bake_arguments` 创建的过程与原始过程是不同的过程，而使用默认值时只有一个过程。

> 因此，Jai 通过 #bake_arguments 实现了函数柯里化，但这种情况仅在编译时发生。Jai 中没有运行时函数柯里化。
## 22.7 一个 map 函数
使用多态参数，我们可以构建类似函数式编程的 map 函数，例如接受一个数组和一个函数作为参数。

见 *22.7_map.jai*:
```jai
#import "Basic";

map :: (array: [] $T, f: (T) -> $R) -> [] R {   // (1)
    result: [] R;
    result.count = array.count;
    result.data = alloc(result.count * size_of(R)); 
    for array result[it_index] = f(it);
    return result;
}

square :: (n: int) -> int { return n*n; }       // (2)

main :: () {
    N :: 5;
    a: [N] int;
    for 0..N-1 a[it] = it + 1;
    print("a is %\n", a); // => a is [1, 2, 3, 4, 5]

    b := map(a, square);                        // (3)
    print("b is %\n", b); // => b is [1, 4, 9, 16, 25]

    c := map(a, x => x * x);                    // (4)
    print("c is %\n", c); // => c is [1, 4, 9, 16, 25]

    d := map(a, x => -x);                    
    print("d is %\n", d); // => d is [-1, -2, -3, -4, -5]

    e := map(a, x => x + 100);                    
    print("e is %\n", e); // => e is [101, 102, 103, 104, 105]
}
```

上述代码展示了一个多态过程 `map` 的示例，其中包含几种多态类型（称为 T 和 R）：`map :: (array: [] $T, f: (T) -> $R) -> [] R`
这也是一个**高阶函数**的例子，因为 `map` 的第二个参数本身是一个 proc：`f: (T) -> $R`。  
第 (2) 行中的 proc `square` 满足该签名。在第 (3) 行中，`map` 以 `square` 作为第二个参数被调用。该 proc 被应用于数组的每个元素，返回一个新的数组作为结果。  
如果你更喜欢较短的 lambda 风格，请参见第 (4) 行及之后的内容。

> `map` 构建并返回一个静态数组。
> 在 § 23.2 中我们将看到另一个版本的 map。

## 22.8 创建一个动态数组
这里是一个用于创建一个指定项类型、内存分配器和容量的空动态数组的程序：

见 *22.12_make_dynamic_array.jai*:
```jai
#import "Basic";

make_dynamic_array :: ($T: Type, allocator: Allocator, capacity := 8) -> [..]T {
    arr: [..]T;
    arr.allocator = allocator;
    array_reserve(*arr, capacity);
    return arr;
}

main :: () {
    arrdyn := make_dynamic_array(int, temp);
    print("%\n", arrdyn); // => []
}
```