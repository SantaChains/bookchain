---
title: 18A 数组
section: 数组与字符串
---

# 第 18 章 - 数组

数组是 Jai 的主要工具。每当您需要一组相同类型的项，并且这些项在内存中紧密打包以获得最佳性能时，使用一个 **数组**。  
数组的另一个定义可以是：一个通过索引访问的值列表。  
由于在几乎所有情况下，数组中的所有项都是相同类型，因此数组被称为 _同构_ 类型。但如果您真的想的话，也可以创建一个项类型为 Any 的数组（参见第 9.4 节和第 16.1 节）。这样的数组可以包含非常不同的数据类型，但可能并不太有用。  
数组是一种内置在编译器中的数据类型，以提高性能并避免 C 语言中常见的某些错误（“C 的最大错误是将指针与数组混为一谈”，Jon Blow）。  
Jai 支持静态（固定）数组和动态数组，以及数组视图。  
模块 _Preload_ 将数组类型定义为：

```jai
Array_Type :: enum u32 {
        FIXED     :: 0;
        VIEW      :: 1;
        RESIZABLE :: 2;
    } 
```
## 18.1. 数组字面量
见 *18.1_array_literals.jai*:

```jai
#import "Basic";

Good_Fruit :: enum {
    APPLE      :: 1;
    BANANA     :: 2;
    BANANANA   :: 3;
    KIWI       :: 4;
    GRAPE      :: 5;
    STRAWBERRY :: 6;
}

main :: () {
    numbers := int.[1, 3, 5, 7, 9];  // (1) 数组字面量
    // numbers2 := .[1, 3, 5, 7, 9]; // (1B) => 错误：此声明绑定到一个未指定类型的结构体或数组字面量，因此无法确定其类型。
    print("count is %, and data is %.\n", numbers.count, numbers.data); // (2)
    // => count is 5, and data is f8_01ba_f828.
    print("%\n", type_of(numbers)); // (3) => [5] s64
    print("%\n", type_of([4]int) == type_of([5]int)); // (4) => true 因为两者都是 Type

    // 定义如下时会出错：   
    // numbers2: []int = .[1, 3, 5, 7, 9];   // (4B)
    // numbers2[2] = 42;
    /*
    程序崩溃是因为写入了只读区域 0x7ff69f8aa118 的位置。
    该地址位于程序的只读区域 .rdata 中。
    一个常见错误是向常量字符串或数组写入，
    这些由编译器放置在程序的只读区域中。
    */

    // 空数组字面量：
    emp := string.[]; // (5)
    print("% - %\n", emp.count, emp.data); // => 0 - null
    // arr1 : [4]float = float.[10.0, 20.0, 1.4, 10.0]; // (6)
    // 更短的写法：
    arr1: = float.[10.0, 20.0, 1.4, 10.0];
    print("arr1 is % \n", arr1); // (7) => arr1 is [10, 20, 1.4, 10]
    print("The 3rd item is %\n", arr1[3]); // (8) => The 3rd item is 10
    arr1[3] = 2.71;              // (9)
    print("arr1 is % \n", arr1); // => arr1 is [10, 20, 1.4, 2.71]
    words := string.["The", "number", "is", "odd."];
    print("words is %\n", words); // => words is ["The", "number", "is", "odd."]
    what_i_want :: Good_Fruit.[.APPLE, .GRAPE, .KIWI, .BANANANA, .APPLE]; // (11)

    for numbers print("numbers[%] = %\n", it_index, it); // (11)
    /* =>
    numbers[0] = 1
    numbers[1] = 3
    numbers[2] = 5
    numbers[3] = 7
    numbers[4] = 9
    */
    print("\n");
    for words   print(" %. %\n", it_index, it);
    /*
    0. The
    1. number
    2. is
    3. odd.
    */
}
```

在行 (1) 中我们定义了一个 int 数组字面量，一般语法是：`type.[item1, ..., itemn]`  
行 (1B) 显示了在字面量前指定类型是必要的。
每个数组都有一个 `count` 和 `data` 字段（参见 § 18.4.2 和 18.5）：`count` 表示数组中的元素个数，`data` 是指向第一个元素的指针。  
从行 (3) 可以看出其类型是 `[5] s64`，`[]` 是典型的数组表示法，5 是元素个数（或大小），`s64` 是元素类型，等同于 int。  
这种类型表明数组字面量实际上是一个 **静态数组**。行 (4) 显示 [4]int 和 [5]int 具有相同的类型 Type。空数组字面量的 count 指针不会被设置为 0；其 data 指针保证为 null。  
当尝试像 (4B) 那样定义数组字面量时，需要注意不能更改任何元素，因为它被存储为只读！
在第(6)行我们看到一个类型声明的静态数组，然后初始化为一个数组字面量。定义可以包含完整的类型，但也可以进行推断。在第(7)行我们看到数组可以作为一个整体进行打印。  
第(8)和(9)行告诉我们我们可以读取第i个元素作为`arr[i]`，并使用`arr[i] = new_val`来更改其值。  
在第(10)行使用枚举值创建了一个数组字面量。

**数组字面量的类型**
当传递给或从一个标明数组类型的proc中返回时，数组字面量可以不带类型，如.[1, 2, 3, 4, 5]，否则必须带类型。
要从一个proc中返回一个空数组，使用：`return .[]`
## 18.2. 对数组的 for 循环
使用 for 循环来遍历数组并处理每个元素变得非常简单，这种循环适用于各种类型的数组。从第(11)行我们可以看到，我们仍然有 `it` 变量，它在每次迭代中接收元素的值。但现在我们还有一个 `it_index` 变量，它为每个元素提供其在数组中的索引位置：
`it == array[it_index]`
索引从 0 开始，与所有 C 类语言相同。有关更多示例，请参见 § 18.3.1 和 18.6。
## 18.3. 静态数组
见 *18.2_static_arrays.jai*:

```jai
#import "Basic";

Vector3 :: struct {
    x, y, z : float;
}

Object :: struct { member: int #align 64; }

main :: () {
    a : [4] u32;      // (1) 一个包含 4 个 u32 整数的静态数组。
    b : [30] float64; // 一个包含 30 个 float64 的数组。
    arr1 : [50] int;  // 包含 50 个整数的数组
    i := 5;
    print("%-th item is: %\n", i, arr1[i]); // (2) => 5-th item is: 0
    print("The array a is by default initialized to %\n", a); // (3)
    // => The array a is by default initialized to [0, 0, 0, 0]

    arrf : [4]float;    // (4)
    arrf[0] = 10.0; 
    arrf[1] = 20.0;
    arrf[2] = 1.4;
    arrf[3] = 10.0;
    print("The item type of arrf is: %\n", type_of(arrf[0]));
    // => The item type of arrf is: float32
    arrf2 := float.[10, 20, 1.4, 10]; // (4B)
    print("arrf\n");
    for arrf    print("% - ", it);  // (4C) => 10 - 20 - 1.4 - 10 -
    print("\n");
    for arrf    print("% / % - ", it_index, it);  // => 0 / 10 - 1 / 20 - 2 / 1.4 - 3 / 10 -
    print("\n");
    for f: arrf print("% - ", f);   // => 10 - 20 - 1.4 - 10 -
    print("\n");
    for f, ix: arrf  print("% / % - ", ix, f);   // => 0 / 10 - 1 / 20 - 2 / 1.4 - 3 / 10 -
    print("\n");
    for ix: 0..arrf.count-1  print("% / % - ", ix, arrf[ix]); 
    // => 0 / 10 - 1 / 20 - 2 / 1.4 - 3 / 10 -
    print("\n");
    for 0..arrf.count-1  print("% / % - ", it, arrf[it]); 
    // => 0 / 10 - 1 / 20 - 2 / 1.4 - 3 / 10 -
    print("\n");
 
    N :: 100;
    static_array : [N]int;      // (5) 大小为 N 的静态数组
    print("static_array has the size: %\n", static_array.count);
    // => static_array has the size: 100
    // 填充数组：
    for 0..static_array.count-1 {  // (6)
        static_array[it] = it;
    }
    print("static_array has as data: %\n", static_array);
/* static_array has as data: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 
 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 
 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 
 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 
 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99] */   
    print("It's size is: % bytes\n", size_of(type_of(static_array))); 
    // => It's size is: 800 bytes

    // print("% \n", static_array[100]); // (6B)
    // => Error: 下标超出数组边界。 
    // (尝试的索引是 100，但最大的有效索引是 99。)
    N2 :: 100;
    // print("% \n", static_array[N2]); // (6C)
    // => Error: 下标超出数组边界。 
    n := 100;
    // print("% \n", static_array[n]); // (6D)
    // 运行时 => 数组边界检查失败。 ...

    M :: 4;
    arr2 : [M]Any;      // (7)
    arr2[0] = "Hello";
    arr2[1] = 42;
    arr2[2] = Vector3.{1, 2, 3};
    print("arr2 is %\n", arr2);
    // => arr2 is ["Hello", 42, {1, 2, 3}, (零初始化的 Any)]

    if arr2 {           // (8)
        print("arr2 is NOT empty\n"); // => arr2 is NOT empty
    }

    // 堆分配的静态数组：
    arr_heap := NewArray(4, float); // (9) 将堆分配一个包含 4 个 float 的数组；来自模块 _Basic_
    defer array_free(arr_heap);   // (10)
    print("%\n", arr_heap); // => [0, 0, 0, 0]
    arr_align := NewArray(500, int, alignment=64); // (10B)
    A :: 100;
    object_array := NewArray(A, Object, alignment=64);  // (10C)
    assert(cast(int)(*object_array[0]) % 64 == 0);      // (10D)
    assert(cast(int)(*object_array[1]) % 64 == 0);
    assert(cast(int)(*object_array[10]) % 64 == 0);
 
    // 使用 New 分配：
    arr_heap2 := New([3] int);    // (11)
    print("% \n", arr_heap2);     // => 202_bdf0_8d50
    defer free(arr_heap2);        // (12)
    for 0..arr_heap2.count-1 { (arr_heap2.*)[it] = it * it; }   // (13)
    print("arr_heap2: %\n", arr_heap2.*);  // (14) => arr_heap2: [0, 1, 4]
}
```
数组字面量实际上就是静态（或固定大小或固定）数组。静态数组是大小在编译期已知的数组。它们声明方式如下：`arr_name: [count]type`  
参见第(1)行及后续的具体示例。数组的元素默认初始化为其零值（见第(3)行）。从第(4)行开始的示例显示，元素可以逐个初始化，但如果值是常量，我们可以使用数组字面量更简短地完成初始化。大小（或计数）也可以是常量，如第(5)行所示。  
数组`arr`的索引范围从0到`arr.count - 1`。

> 三种数组在内存上的区别：**静态数组** `[N] T` 元素内联存储在变量自身布局中（栈/内联于结构体），大小计入 `size_of`；**动态数组** `[] T` 是一个 `{data: *T, count: s64}` 描述符，元素在堆上按需扩容；**数组视图** `[] T` 指向一块已存在的连续内存但不拥有它。三者都暴露统一的 `count`/`data` 字段与 `[]` 下标，便于互换使用，但只有动态数组支持 `reserve`/`push`/`remove` 等扩容操作。

**练习**
1) 类型为[100_000]void的数组大小是多少？
（见void_array.jai）
2) 给定以下结构体定义：  
```jai
Thing :: struct {
    x: int; @amount
}
```
用一行代码提取字段x的注释。  
（见§ 15.5 - 解答见extract_node.jai）
### 18.3.1 使用 for 循环设置数组
第 (4C) 行及后续行展示了多种使用 for 循环遍历数组的方式，无论是使用它和/或它_index，还是使用自己的变量来表示元素和/或索引。
因此你可以对这个范围进行 for 循环：`for 0..arr.count-1 { ... }`，并使用 `it` 变量来初始化数组，如第 (6) 行所示。（尝试一下 `for arr` 是否在此处有效）。
第 i 个元素的字节大小由 `size_of(arr[i])` 给出。
第 (7) 行表明，如果你想创建一个包含不同类型元素的数组，可以使用 Any 作为数组类型。
（语法 `arr2 = Any.["Hello", 42, Vector3.{1, 2, 3}];` 在此处不起作用，错误：尝试在数组字面量中使用非字面量元素！（在索引 0 处））。

### 18.3.2 编译期和运行期边界检查
如果数组的大小和索引在编译期已知，则会执行编译期边界检查：查看第 (6B) 行，它失败，错误是：
**错误：下标超出数组边界。（尝试的索引是 100，但最高有效索引是 99。）**
这同样适用于常量（6C），但不适用于变量，如（6D）中的情况。此时代码可以编译，但我们会在运行时遇到恐慌：
`数组边界检查失败。（尝试的索引是 100，但最高有效索引是 99）。位置是 d:/Jai/The_Way_to_Jai/examples/18/18.2_static_arrays.jai:46.        
恐慌。
程序崩溃。打印堆栈跟踪：
handle_exception                  c:\jai\modules\Runtime_Support_Crash_Handler.jai:211
 ... （跳过操作系统内部过程）
debug_break                       c:\jai\modules\Runtime_Support.jai:8
my_panic                          c:\jai\modules\Runtime_Support.jai:136
__array_bounds_check_fail         c:\jai\modules\Runtime_Support.jai:185
main                              d:\Jai\The_Way_to_Jai\examples\18\18.2_static_arrays.jai:46_`

**#no_abc**
数组边界检查使你的代码更健壮，但会带来性能损耗。
使用 #no_abc 指令在生产构建的 proc 中禁用数组边界检查：
`proc1 :: () #no_abc { }`   
或者你可以使用 `array_bounds_check` 构建选项（参见 § 30.4）。

### 18.3.3 将数组用作布尔值
第 (8) 行显示我们可以将数组用作布尔值（条件）：非空数组为 true。
### 18.3.4 在堆上分配数组
我们可以使用模块 _Basic_ 中的 **NewArray** 过程强制编译器在堆上分配数组：`arr_heap := NewArray(4, float);`（见第9行）
此过程还为参数如 initialized、allocator 和内存对齐提供了默认值。
在第10B行中，我们看到如何通过第三个参数 `alignment=64` 来实现数组的缓存对齐，这使得数组64位缓存对齐，对于较大的数组尤其有用。第10D行及后续的断言证明了对齐数组 `object_array` 的正确性。

当数组不再使用时，必须由开发者使用 defer `array_free` 来释放内存（见第10行）。
更熟悉且一致的语法使用 `New` 和 `free`，如第11行所示：
`arr_heap2 := New([3] int);`
释放内存时，只需使用 `defer free(arr_heap2);`。
与 NewArray 的不同之处在于，New 返回的是一个指针。要打印数组，现在必须解引用该指针，如第14行所示。
同样，使用解引用 `.*` 来修改数组中的任何元素，如第13行所示：`(arr_heap2.*)[it] = ...`

_性能_：
数组被内置到编译器中，因此非常快速。数组元素可以非常高效（连续）地存储，对于小数组，可以打包在栈上。
## 18.4. 动态数组
我们之前看到的静态数组大小是固定的：一旦编译器知道大小，就无法扩大，因此不能添加任何元素。
Jai（不同于 C）也支持**动态**或**可变大小的数组**，其中大小在编译期未知，可以在运行时增长（改变）。数组的元素以及数组的大小都存储在堆内存中，更具体地说，是存储在上下文默认分配器分配的内存中（见 § 21）。

参见 *18.3_dynamic_arrays.jai*：

```jai
#import "Basic";

main :: () {
    arrdyn : [..]int;          // (1) 动态整数数组。
    another_array : [..]int;
    another_array2 : []int;        
    b : [..]string;            // (2) 动态字符串数组。

    // 清理内存
    defer array_free(arrdyn);     // (3)
    defer array_free(another_array);   // (4)
    defer array_free(another_array2);  
    defer array_free(b);   // 
    
    array_add(*arrdyn, 5);  // (5) 将 5 添加到 arrdyn 的末尾
    array_add(*arrdyn, 9);  // 将 9 添加到 arrdyn 的末尾
    array_add(*arrdyn, 13); // 将 13 添加到 arrdyn 的末尾
    print("arrdyn is: %\n", arrdyn); // => arrdyn is: [5, 9, 13]
    
    print("%\n", array_find(arrdyn, 5));  // (6) => true - 在 arrdyn 中查找 5

    for arrdyn {
        if it == 5 remove it;       // (7)
    }
    print("arrdyn is: %\n", arrdyn); // => arrdyn is: [13, 9]

    print("another_array is: %\n", another_array); // => another_array is: []
    array_copy(*another_array, arrdyn); // (8) 将 arrdyn 复制到 another_array
    print("another_array is: %\n", another_array); // => another_array is: [13, 9]
    another_array2 = array_copy(arrdyn); // (8B)
    print("another_array2 is: %\n", another_array2); // => another_array2 is: [13, 9]
 

    array_reset(*arrdyn);  // (9) 重置（清空）arrdyn
    print("arrdyn is: %\n", arrdyn); // => arrdyn is: []

    // 填充数组：
    N :: 100;
    for 0..N-1  array_add(*arrdyn, it);  // (10)
    // for i: 0..N-1  array_add(*arrdyn, i); // (10) 的替代写法

    M :: 50;
    // 更高效的方式：
    array_reserve(*arrdyn, M); // (11) - 预留 50 个元素！
    for 1..M array_add(*arrdyn, it);  // 
}
```

在上面的代码中，行 (1)-(2) 声明了两个动态数组，使用典型的语法：  
`[..]type`  
使用 `array_free` 函数（行 (3)）来释放内存。
要一次添加一个或多个元素（参见 § 18B），使用 `array_add` 函数，传入指向数组的指针和元素（参见行 (5) 及其后的内容）。如果你想让数组只包含唯一元素，使用 `array_add_if_unique` 替代。
你可以使用 `peek` 获取数组的最后一个元素而不改变数组（5B），`pop`（5C）则相同但实际移除了最后一个元素。
### 18.4.1 动态数组有用的函数
要检查一个元素是否存在于数组中，使用 `array_find`（见第(6)行），如果找到该元素则返回 true，否则返回 false。  

从动态数组中移除元素使用 `remove` 函数，如第(7)行所示：我们想要移除值为 5 的元素，因此遍历数组，用它 == 值进行 if 判断，如果为真则移除。此函数用于在遍历数组时安全地移除元素（它只在 for 循环内部起作用），这在其他语言中常常是一个问题。   
注意：
- 此函数不适用于固定大小的数组！  
- 此函数执行的是无序移除，被移除的元素会被最后一个元素替换（实际上：与最后一个元素交换，然后移除最后一个元素）。移除操作的时间复杂度为常数 O(1)。
（如需有序移除，请参见 § 18B。） 

要将一个数组复制到另一个数组中，使用 `array_copy`，如第(8)行或第(8B)行所示。  
要完全清空一个动态数组，使用 `array_reset` 函数，如第(9)行所示。

请注意，每当需要在函数中修改数组时，你需要给它一个指向数组的指针。像 `array_find` 这样的函数不需要，因为它只是读取数组。  
在第(10)行中，我们通过一个简单的 for 循环来填充动态数组，但不是一种高效的方式：每次调用 array_add 时，都需要为新元素获取一个内存位置。更好的做法是使用 `array_reserve`，如第(11)行所示。在这里，你估计数组需要多少个元素，并将这个数值作为参数传递给函数，以便从一开始就完全预分配初始内存。  

### 18.4.2 动态数组的内部定义
这在模块 _Preload_ 中定义；它仍然是一个结构体，占用 40 字节：

```jai
Resizable_Array :: struct {
    count      : s64;        // 有符号类型，以便在 0..count-1 范围内使用
    data       : *void;
    allocated  : s64;        // (1)
    allocator  : Allocator;  // (2)
}
```

(1) 中的 `allocated` 表示当前已预留的字节数。  
(2) 中的 `allocator` 是指向我们用于该数组的内存分配机制的指针（参见 § 21）。
## 18.5. 数组视图
查看 *18.4_array_view.jai*:

```jai
#import "Basic";

main :: () {
    static_array := int.[0,1,2,3,4,5];
    arrv : []int = static_array;    // (1)
    print("%\n", arrv.count); // => 6
    print("%\n", arrv[3]);    // => 3
    arrv[3] = 42;
    print("%\n", static_array); // (1B) => [0, 1, 2, 42, 4, 5]

    arrp: *int = arrv.data;
    arrp += 1; // 增加指针 arrp 1 会将指针增加 8

    arrv2: []int = int.[1,2,3,4,5]; // (2)
    print("arrv2 is %\n", arrv2); // => arrv2 is [1, 2, 3, 4, 5]
    a: [..] int;
    for 1..7 array_add(*a, it);  
    v: [] int = a;                  // (3)
    print("v is %\n", v); // => v is [1, 2, 3, 4, 5, 6, 7]
    // 创建一个数组视图，例如从索引 2 到 4：[3, 4, 5]
    v.data += 2;
    v.count = 3;
    print("v is %\n", v);  // (4) => v is [3, 4, 5]
    // print("%\n", arrv[6]); // (5)
    // => 数组边界检查失败。 (尝试的索引是 6，但最高有效索引是 5)。
}
```

一个**数组视图**就像名字所说，是对内存中基础数组的一个视图；因此它使用该内存。它不会自行分配内存，因此不需要释放。在上面的 (1)-(3) 行中，我们定义了数组视图 arrv、arrv2 和 v（一个动态数组的视图）。它们的类型都是 **[]int**  
_Preload_ 将数组视图定义为：  
```jai
Array_View_64 :: struct {
    count     : s64;  // 带符号，这样当我们执行 for 0..count-1 时会正常工作...
    data      : *u8;
} // 占用 16 字节
```

数组视图也进行边界检查，但是在运行时：见 (5) 行。程序崩溃并打印堆栈跟踪。

### 18.5.1 修改视图和基础数组
在 (1B) 行中，我们展示了如何通过使用正常的索引表示法操作视图来修改基础数组。
`data` 是指向内存中基础数据的指针。因此，通过将该指针加上偏移量，并修改视图的计数，视图就会按照我们想要的方式改变（见 (4) 行）。我们可以对基础数组进行切片。
但这也可能很危险：如果计数超过了数组的边界，你可能会读取并重写相邻的内存部分，这些部分可能未初始化，也可能不属于你的程序！
这是我们在 Jai 中遇到的第一个指针运算示例。 needless to say，你必须非常小心，确保在基础数组的内存限制内操作。
>  增加指针 1 会将指针增加 8，因为一个 64 位整数由 8 个字节组成。指针的增加取决于指针指向的数据的大小。 

为什么数组视图很重要？除了在不消耗内存的情况下获得数组的另一种视角外，它们还允许我们以更通用的方式编写过程：如果数组视图是参数，静态数组和动态数组都会自动转换为数组视图，参见 § 18.8
### 18.5.2 使用动态数组的数组视图错误
参见 *18.8_array_view_misuse.jai*:

```jai
#import "Basic";

main :: () {
        a: [..] int;
        for 1..10 array_add(*a, it);  // 只是用一些值填充 a。
        v: [] int = a;                // 在 a 上创建一个视图。
        for 1..10 array_add(*a, it);  // (3) 向 a 添加更多项。

        for a print("% - ", it);
        // (4) => 1 - 2 - 3 - 4 - 5 - 6 - 7 - 8 - 9 - 10 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - 8 - 9 - 10 - 
        print("\n");
        for v print("% / ", it);       // (5) 
        // => 2487748255840 / 2487748277696 / 3 / 4 / 5 / 6 / 7 / 8 / 9 / 10 /
}
```
仔细查看上面的代码：我们定义并填充了一个动态数组 a，然后在它上面创建了一个视图 v，接着又向 a 添加了更多项。现在如果我们打印 a（在 (4) 中），一切正常，但如果打印 v（在 (5) 中），我们会看到结果是错误的：它只看到了 10 个项，而且前两个还是损坏的数据！  
原因在于每次调用 `array_add` 对 a 进行操作时，它可能会移动其内存。如果你在赋值视图 v 之后这样做，就会出现问题，因为由于 a 可能被移动了，v 指向了错误的内存位置！  
> 因此，只有在动态数组不再调整大小时，才应对其创建数组视图。通常来说，对动态数组中的项创建指针不是一个好主意，因为当数组大小增长时，数组可能会在内存中移动，从而使指针失效！
## 18.6. 对数组的 for 循环：更多示例
（另参见 *18.1_static_arrays.jai* 行 (4B) 及其后的内容，以了解静态数组的示例。）  
参见 *18.5_array_for.jai*：

```jai
#import "Basic";

main :: () {
    N :: 4;
    static_array: [N]int = .[0, 1, 2, 3]; 
    dynamic_array : [..]int;
    array_view : []int = static_array;
    defer array_free(dynamic_array);

    for static_array   static_array[it_index] = it;
    // for 0..static_array.count-1  static_array[it_index] = it; // (1) => 错误：未声明的标识符 'it_index'.
    for static_array print("SA item[%] = % - ",  it_index, it);
    // => SA item[0] = 0 - SA item[1] = 1 - SA item[2] = 2 - SA item[3] = 3 - 
    print("\n");
   
    array_add(*dynamic_array, 4);
    array_add(*dynamic_array, 5);
    array_add(*dynamic_array, 6);
    array_add(*dynamic_array, 7);
    for dynamic_array   dynamic_array[it_index] = it;  // (2)
    for dynamic_array print("DA item[%] = % - ", it_index, it);  
    // => DA item[0] = 4 - DA item[1] = 5 - DA item[2] = 6 - DA item[3] = 7 -
    print("\n");

    for array_view   array_view[it_index] = it;   
    for array_view print("AV item[%] = % - ", it_index, it);
    // => AV item[0] = 0 - AV item[1] = 1 - AV item[2] = 2 - AV item[3] = 3 -
    print("\n");
    
    for n: static_array     print("% - ", n); // (2) => 0 - 1 - 2 - 3 
    // for n: static_array     print("% - ", it); // => 错误：未声明的标识符 'it'.
    print("\n");

    for value, index: dynamic_array {         // (3)
        print("DynArray[%] = % - ", index, value);
    }
    // => DynArray[0] = 4 - DynArray[1] = 5 - DynArray[2] = 6 - DynArray[3] = 7 -
    print("\n");

    // 修改数组：
    arr := int.[1, 2, 3, 4, 5];
    // 取出数组中的所有值并平方每个元素
    for *elem: arr {            // (4)
        val := elem.*;
        elem.* = val * val; 
    }
    print("arr is: %\n", arr); // => arr is: [1, 4, 9, 16, 25]

    // 反向迭代：
    static_array2 := int.[1, 2, 3, 4, 5];
    for < static_array2  print(" % ", it);  // (5)
    // => 5  4  3  2  1
} 
```

我们在 § 18.2 中看到，编写数组的 for 循环非常简单，并且我们现在可以使用 `it_index` 来表示位置，使用 `it` 来表示元素的值。
在上面的代码中，我们展示了数组的 for 循环适用于所有三种数组类型。然而，如第 (1) 行所示，当使用 0..arr.count-1 作为范围的 for 循环时，`it_index` 并不已知，而 `it` 是已知的。
第 (2) 行的动态数组 for 循环如果没有前面的 `array_add` 语句创建动态数组元素，就不会输出任何内容。
你可以像第 (2) 行那样替换内置的迭代变量 `it` 为自己的变量：  
`for n: static_array`   
但这样 `it` 就不再可用。

### 18.6.1 命名的索引和值
你也可以像第 (3) 行那样替换 `it` 和 `it_index` 为自己的变量：  
`for value, index: array_view`      // 按此顺序！
### 18.6.2 用指针迭代数组来修改数组
it 变量是只读的，不能用来修改数组的元素（试试看！）。查看从第（4）行开始的代码：  
- `for *elem: arr {}` 我们现在使用一个指针作为迭代变量来遍历数组  
- `elem.* = val * val` 在循环内部，我们解引用该指针并为其赋新值。  
这甚至可以更简洁地如第（4B）行所示完成。  

因此，可以通过指针或值来迭代；通过值无法修改正在迭代的对象，但通过指针可以。迭代在底层是内置的：编译器深入理解数组，调试器也是如此。  

**练习**  
(1) 在 for 循环中将数组的值加倍。然后在 while 循环中做同样的事情，并看看哪种更简单（参见 array_double.jai）。  
(2) 使用模块 _Random_ 用随机整数填充一个静态数组的 16 个元素（参见 random_array.jai）。  

### 18.6.3 使用 < 反转 for 循环  
在第（5）行中，我们看到只需写 `for <` 就可以反转迭代顺序。
## 18.7. 多维数组
我们之前遇到的所有数组都是 1 维的，索引从 0 到 array.count-1
但例如在编写 2D 或 3D 游戏时，我们需要具有这些维度的数组。那么我们如何在 Jai 中定义这些数组呢？

参见 *18.6_multidim.jai*:

```jai
#import "Basic";

main :: () {
    a2 : [4][4] float;    // (1) - 2D 静态数组
    print("a2 is: %\n", a2); // =>
//  a2 is: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
    b2 : [4][4][4] float; // 3D - 静态数组
    print("b2 is: %\n", b2); // =>
// b2 is: [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
//         [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 
//         [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 
//         [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]]  
    array3: [2][2] int = .[int.[1,0], int.[0,3]];
    print("array3 is: %\n", array3); // => array3 is: [[1, 0], [0, 3]]
    array4 := [2] int.[int.[1,0], int.[0,3]];

    luminance_color_ramp := ([3] float).[.[0,0,0],  // 黑色
                                         .[0,0,1],  // 蓝色
                                         .[0,1,1],  // 青色
                                         .[0,1,0],  // 绿色
                                         .[1,1,0],  // 黄色
                                         .[1,0,0],  // 红色
                                         .[1,0,1],  // 紫色
                                         .[1,1,1]]; // 白色
    print("type_of(luminance_color_ramp) is %\n", type_of(luminance_color_ramp));
    // => type_of(luminance_color_ramp) is [8] [3] float32

    for luminance_color_ramp    print("% % % / ", it[0], it[1], it[2]); // (2)
    // => 0 0 0 / 0 0 1 / 0 1 1 / 0 1 0 / 1 1 0 / 1 0 0 / 1 0 1 / 1 1 1 /
}
```
(1) 及后续行展示了一些声明和初始化的例子。第 (2) 行在 for 循环中打印出一个 2D 数组。
## 18.8. 向过程传递数组
参见 *18.7_array_proc.jai*:

```jai
#import "Basic";

print_int_array :: (arr: [] int) {
    print("Array has size % - ", arr.count);
    for arr print("arr[%] = % / ", it_index, it);
    // for i: 0..arr.count-1 {
    //     print("arr[%] = % / ", i, arr[i]);
    // }
    print("\n");
}

add_numbers :: (numbers: [] int) -> int {   
    sum := 0;
    for numbers sum += it;
    return sum;
}

main :: () {
    N :: 4;
    static_array: [N]int = .[0, 1, 2, 3]; 
    // 打印数组：
    print_int_array(static_array); // (1)
    // => Array has size 4 - arr[0] = 0 / arr[1] = 1 / arr[2] = 2 / arr[3] = 3 / 

    dynamic_array : [..]int;
    defer array_free(dynamic_array);
    array_add(*dynamic_array, 4);
    array_add(*dynamic_array, 5);
    array_add(*dynamic_array, 6);
    print_int_array(dynamic_array); // (2)
    // => Array has size 3 - arr[0] = 4 / arr[1] = 5 / arr[2] = 6 /

    sum := add_numbers(.[1, 2, 3, 4, 5]); // (3)
    print("sum is %\n", sum); // => sum is 15
    sum = add_numbers(static_array);
    print("sum is %\n", sum); // => sum is 6
    sum = add_numbers(dynamic_array);
    print("sum is %\n", sum); // => sum is 15
}
```

一个函数可以接受一个数组（或多个）作为参数。  
参数数组的类型类似于数组视图：`arr: []int`  
一个指向数组的指针以及其大小会被传递给函数。  
第一个例子是过程 _print_int_array_。在行 (1) 中，它以静态数组作为参数被调用，在行 (2) 中，它以动态数组作为参数被调用。  
静态数组和动态数组在传递给具有此类参数的过程时会自动转换为数组视图。  
这非常有用：数组视图允许我们对不同大小的数组调用相同的过程，如前一个例子所示。  
另一个例子是 _add_numbers_ 过程（在行 (3) 及后续调用），它接受一个数组视图作为参数，并返回其元素的总和。

**C 的最大错误**
C 的最大错误是：将数组当作指针处理。在 C 中传递数组到函数时，只传递了指针，因此丢失了大小信息。这导致了许多 bug，参见 Walter Bright 的文章：["C’s biggest mistake" (2009 年 12 月)](www.drdobbs.com/architecture-and-design/cs-biggest-mistake/228701625)。  
在 Jai 中，数组不会像 C 那样自动转换为指针。相反，它们类似于宽指针，包含指向数组起始位置的指针以及数组的大小。内部来说，它们是一个结构体（指针 + 大小）。  
这防止了由于 C 处理方式而导致的许多可能的 bug。在 Jai 中，过程可以测试它是否不会越界地修改数组，因为它通过 *arr.count* 知道数组的大小。
## 18.9. 一个指针数组
见 *18.9_array_pointers.jai*:

```jai
#import "Basic";

Dragon :: struct {
    serial_no: int;
    name: string;
    strength: u8;
}

NR_DRAGONS :: 10;

main :: () {
    e1 := New(Dragon);
    e1.serial_no = 123;
    e1.name =  "Dragon1";
    e1.strength =  42;
    e2 := New(Dragon);
    e2.serial_no = 124;
    e2.name =  "Dragon2";
    e2.strength =  78;
    
    arr_dragons: [NR_DRAGONS] *Dragon; 
    defer { for arr_dragons  free(it); };
    arr_dragons[1] = e1;
    arr_dragons[2] = e2;
    arr_dragons[3] = New(Dragon);
    arr_dragons[3].serial_no = 666;
    print("the dragon array is: %\n", arr_dragons);
    // => the dragon array is: [null, 22a_1f40_4b20, 22a_1f40_4be0, 
    // 22a_1f40_4cd0, null, null, null, null, null, null]
}
```

游戏实体（对象）通常被定义为结构体。每种类型的实体在任何时候都可以有多个实例。因为我们可能有成千上万的对象，我们需要使用 New 在堆上分配它们。  
一种方便的方式来处理它们是创建一个数组，其中每个元素都是指向实体实例的指针。  
在我们的示例中，arr_dragons 是一个大小为 NR_DRAGONS 的指针数组，指向 Dragon 实例，数组包含 Dragon 实例的地址。
## 18.10 可变数量的参数 .. 用于一个过程
这样的过程有时被称为 `variadic`。

参见 *18.10_var_args.jai*:

```jai
#import "Basic";

var_args :: (args: ..int) {  // (1)
  print("args = %\n", args); // (1B) => args = [1, 2, 3, 4, 5, 6, 7]
  print("The type of args is %\n", type_of(args));  // (1C) 
  // => The type of args is [] s64
  print("The number of variable arguments is %\n", args.count);  // (2)
  // => The number of variable arguments is 7
}

proc1 :: (s: string, args: ..Any) {  // (3)
    print(" s is %\n", s);           // => s is "Hello"
    for args {                       // (4)
        print("% - ", it);
    }
}

main :: () {
    var_args(1, 2, 3, 4, 5, 6, 7); // (5)
    proc1("Hello", "John", "Gertrude", "Olaf", 42);
    // => John - Gertrude - Olaf - 42 -

    arr := int.[1, 2, 3, 4, 5, 6, 7]; // (6A) 
    var_args(..arr);        // (6B) 
    var_args(args = ..arr); // same as line above
}
```

一个过程的可变数量参数可以在过程头的参数列表中使用 `..` 来指定，如第(1)行所示。  
一般形式为：`(arg1 = type1, arg2 = type2, ..., args: ..type )`  
使用正常的参数列表传递参数给一个可变参数函数，如第(5)行所示。
在第(1B)行打印出 args 参数，我们看到它实际上是一个数组：所有的可变参数都存储在一个数组中，这里类型为 [] s64。

上面的定义似乎暗示所有可变参数必须是相同类型。你可以指定这种类型，但你也可以使用 Any 类型，如第(3)行所示：`args: ..Any`  
这样实际上允许任何类型。

为了避免歧义，可变数量参数必须是参数列表中的最后一个。

因为 args 是一个数组，参数的确切数量由 `args.count`（第(2)行）给出，你可以使用 `for args`（第(4)行）来遍历它们。

### 18.10.1 将数组作为可变参数传递
在第(6B)行，我们将第(6A)行定义的数组 arr 传递给过程 var_args，方式如下：  
`var_args(..arr);` 或 `var_args(args = ..arr);`  
这实际上等同于调用 `var_args(1,2,3,4,5,6,7);`。我们说数组的项被 _展开_ 到 args 中。

### 18.10.2 带有命名的可变参数过程
一个带有命名的可变参数和（一些）默认参数的过程定义如下：  
`varargs_proc :: (s:= "Fred", f:= 2.5, v: ..string) { }`

例如在第(7A)行这样调用：  
`varargs_proc(f = 3.14, s = "How", v = "are", "you", "tonight?");`

在使用可变参数名称 v 之后，所有参数都会进入可变参数中。
你也可以像第(7B)行那样展开带名称的参数：  
`varargs_proc(f = 5, 3.14 = "How", v = ..array);`
## 18.11 print 过程
`print` 过程是可变参数的：  

参见 *18.11_print_proc.jai*:
```jai
#import "Basic";

main :: () {
    x, y, z, w := 1, 2, 3, 4;
    print("Hello!\n"); // (1) => Hello!
    print("x=%\n", x); // => x=1
    print("x=%, y=%, z=%, w=%\n", x, y, z, w); // => x=1, y=2, z=3, w=4
}
```

在上面的例子中以及 § 5.7 中，我们看到 `print` 可以接受任意数量的参数。
这是因为 `print` 在模块 _Basic_，文件 *Print.jai* 中定义为：  
`print :: (format_string: string, args: .. Any, to_standard_error := false) -> bytes_printed: s64 {...}` 

我们看到它有一个可变参数 `args`，这使得这一功能成为可能。

## 18.12 结构体数组
参见 18.11_array_of_structs.jai:

```jai
#import "Basic";

Vec2 :: struct {
    x: float = 1;
    y: float = 4;
}

Subscription :: struct {
    subscriber: string;
    no_payments: u32;
}

main :: () {
    va: [10] Vec2;                      // (1)
    print("% %\n", va[7].x, va[7].y); // => 1 4
    // 遍历数组：
    for va print("% % - ", it.x, it.y);  // (2)
    // => 1 4 - 1 4 - 1 4 - 1 4 - 1 4 - 1 4 - 1 4 - 1 4 - 1 4 - 1 4 -
    print("\n"); 
    va2 : [10]Vec2 = ---;                // (3)
    print("% %\n", va2[7].x, va2[7].y);  // => 0 0 // 未定义行为通常打印为 0 0

    subscriptions: [..]Subscription;
    sub1 := array_add(*subscriptions);    // (4)
    sub1.subscriber = "John";
    sub1.no_payments = 15;
    sub2 := array_add(*subscriptions);    
    sub2.subscriber = "Vera";
    sub2.no_payments = 8;
    print("Subscriptions: %\n", subscriptions);
    // => Subscriptions: [{"John", 15}, {"Vera", 8}]
}
```

在行 (1) 中我们声明了一个包含 10 个 Vec2 结构体的数组，这是一种常用的 数据结构，有时简称为 _AOS_。在行 (2) 中可以看到，在 for 循环中 it 变量可以访问结构体的字段。行 (3) 展示了如何覆盖字段的默认值，使其未初始化。

在行 (4) 中，使用了另一个版本的 `array_add`，它允许向动态数组中添加元素并返回指向该元素的指针，该指针必须赋值给一个变量。这通常用于结构体，之后可以填充结构体的数据。