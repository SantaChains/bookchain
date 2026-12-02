---
title: 21A Memory Allocators and Temporary Storage
section: 内存管理
---

# 21 – 内存分配器与临时存储

## 21.1 一般说明
默认的分配器是 `rpmalloc`，因此不依赖于操作系统中的 libc `malloc`。

### 21.1.1 分配与释放方法概述
之前（参见 § 11）我们看到了如何使用 alloc / New 和 free 来使用堆内存：  
- alloc(n) 用于分配 n 字节的（默认）堆内存（类似于 C 中的 malloc），free 用于释放它  
- 如果你知道要分配内存的数据类型，可以使用 `New`，例如：New(int)（参见 § 11.2）  
- New 和 free 也用于结构体（参见 § 12.5）（与 C++ 中的 new 相同）  
- NewArray 或 New 和 array_free，free 用于静态数组（参见 § 18.3）  
- array_reserve 和 array_free 或 free 用于动态数组（参见 § 18.4）  
- sprint 和 free 用于动态构建字符串（参见 § 19.1）  
- free_buffers 用于释放字符串构建器的内存（参见 § 19.5）  
- to_c_string() 和 free 用于 C 字符串（参见 § 19.7）

对于这些方法，堆只是一个巨大的存储设施。  
编译器不会检查内存是否被释放，因此这是你作为开发者的责任。  
对堆上每个对象执行 free 可能繁琐且容易被遗忘。  
幸运的是，Jai 还内置了用于数据结构的特殊存储机制，称为 **分配器**，这在这一方面可以提供极大的帮助。此外，还内置了一个 **内存泄漏检测器**！（参见 § 21.5）

### 21.1.2 尽可能使用 defer
每当在堆上分配（alloc、New、NewArray、[..]Type 等），在创建它之后立即使用 `defer free(object)`。但只有在你当前过程内立即使用该对象，之后不再需要它时，这种方法才有效，因为 defer 会在当前过程结束时调用 free。

### 21.1.3 不同类型的内存分配
根据 Jon Blow 的说法，内存的生命周期大致可以分为四类：  
1) 极短生命周期。可以在函数结束时丢弃。  
2) 短生命周期 + 明确的生命周期。内存按帧分配。  
3) 长生命周期 + 明确的所有者。由一个子系统唯一拥有。  
4) 长生命周期 + 不明确的所有者。被大量共享，不知道何时可能被访问或释放。  

大多数程序的内存分配属于第一类。  
第四类分配在良好编写的程序中应很少见。  
第二类和第三类分配最适合使用 arena 分配器，如临时存储（参见 § 21.3）或一个 Pool（参见 § 34.3）。
## 21.2 分配器
在 § 18.4 中我们发现，Resizable_Array 的定义包含一个字段 `allocator : Allocator`。
分配器是你用来为对象分配内存的专门方式。它们的专门之处在于它们能非常高效地存储数据，并且通常有更简单的内存释放机制。

分配器在 _Preload_ 中定义为一个结构体：
```jai
Allocator :: struct {
    proc: Allocator_Proc;
    data: *void;
}
```

类型为 `Allocator_Proc` 的 proc 基本上是一个函数指针，例如它可以作为参数使用，如：                    
`proc = my_allocator_proc,`  
其中 `my_allocator_proc` 是一个分配内存的函数。

这是来自模块 _Preload_ 的 `Allocator_Proc` 签名：
```jai
Allocator_Proc :: #type (mode: Allocator_Mode, size: s64, old_size: s64, old_memory: *void,  
allocator_data: *void) -> *void;
```

例如模块 _Basic_ 定义了一个 proc `alloc_string`，它可以接受一个特定的分配器来存储字符串：  
`alloc_string :: (count: int, allocator: Allocator = .{}) -> string`

默认分配器是 .{}，它用默认值初始化一个 Allocator。

另外，一个动态数组 arrdyn 可以将其数据存储在分配器 Alloc1 中：  
`arrdyn.allocator = Alloc1;`

一个结构体 Node 可以这样分配：  
`New(Node, allocator = Alloc1);`

你也可以编写自己的分配器。

（如需深入了解，请参见 *how_to/800_allocators.jai*。）

**全局数据**  
这种数据需要保留到程序结束。它没有释放的必要，因为程序退出后，内存会自动被操作系统回收。你可以通过使用以下 proc 让内存调试器（参见 § 21.4）不将全局数据视为泄漏：  
` this_allocation_is_not_a_leak(some_global_data);`
## 21.3 临时存储
临时存储是一种特殊的分配器，更具体地说是一种简单的线性分配器 / 块分配器。  
分配是一个简单的内存块递增操作。对象不能单独释放。

它在 _Preload_ 模块中定义为一个结构体，模块 _Basic_ 包含支持函数，使使用临时存储变得非常容易。其内存位于 Context（见 § 25）中。

以下是结构体的定义：
```jai
Temporary_Storage :: struct {  
    data:     *u8;
    size:     s64;
    current_page_bytes_occupied: s64;
    total_bytes_occupied: s64;
    high_water_mark: s64;
    last_set_mark_location: Source_Code_Location;
    
    overflow_allocator := Allocator.{__default_allocator_proc, null};
    overflow_pages: *Overflow_Page;
    original_data: *u8;  
    original_size: s64;
    
    Overflow_Page :: struct {
        next: *Overflow_Page;
        allocator: Allocator;
        size: s64;
    }
}
```

它是一种线性分配器，是最快的类型，比 malloc 快得多。它帮助你的程序运行得更快，同时提供许多垃圾回收语言的好处。通常 Temporary_Storage 会分配堆内存，但请参见 § 21.4.4  
有一个指针 `data` 指向自由内存的起始位置。如果可用的自由内存足够满足你的请求，这个指针会向前移动并返回结果。如果自由内存不足，我们会向操作系统请求更多的 RAM。  
由于 Temporary_Storage 预期用于小到中等规模的分配，我们不期望这种情况经常发生（如果需要，我们可以预先分配所有内存并锁定它，使得操作系统永远不会被咨询。）

内存何时被释放？  
_一发即弃！_  
当你的程序调用 `Basic.reset_temporary_storage()` 时发生。这时发生吗？  
你想要的时候，但许多程序有一个自然的时间点，此时调用它最为合适。例如，交互式程序如游戏或手机应用通常在一个循环中运行，每个循环迭代绘制一帧。你可以在每帧的开始或结束处调用 `reset_temporary_storage()`。这为你提供了一个清晰的边界，你知道临时分配的内存不能跨越这个边界：在循环结束时，所有内存都已释放。你不能单独释放 Temporary Storage 中的项目。此外，不要保留指向 Temporary Storage 中对象的指针。

> 当 Temporary Storage 被完全占用时会发生什么？
> 在调试构建中，如果 `high_water_mark` 超过了临时存储内存容量，临时存储将默认回到正常的堆分配器以分配更多内存。在发布构建中，你的程序可能会崩溃，或出现内存损坏问题。使用 § 21.4 中讨论的内存泄漏检测器来调查此类情况。

> 当 Temporary_Storage 适用时？当你的内存分配具有（相对）较短的生命周期。
> 当 Temporary_Storage 不适用时？如果你的数据需要存活超过当前帧，或被一个不在此前重新连接的独立线程看到。
一个典型的游戏循环如下：

```jai
while true {
            input();
            simulate();
            render();

            reset_temporary_storage(); // (1)
}
```
在第(1)行，内存被释放并且可以开始新的循环。

`temp` 是 `__temporary_allocator` 的缩写（Temporary Storage 的长变量名）。  
过程 `push_allocator(temp)` 用于将临时存储设置为当前分配器（参见 § 25.3）。
## 21.4 使用临时存储的示例
查看 *21.1_temp_storage.jai*:
```jai
#import "Basic";

make_array :: (x: int) -> [..] int {
    result: [..] int;
    result.allocator = temp;  // (1) 
    for 1..x array_add(*result, it);
    return result;
}

main :: () {
    b := "Resounding ";
    ch := "世界";
    temp_str := tprint("% %!\n", b, ch); // (2)
    print("%\n", temp_str); // => Resounding 世界!

    arrdyn := make_array(5);
    print("%\n", arrdyn); // => [1, 2, 3, 4, 5]
        
    s := talloc_string(256); // (6)

    builder: String_Builder;
    builder.allocator = temp;   // (6B)
    
    print("Temporary_Storage uses % bytes\n", context.temporary_storage.total_bytes_occupied); // (3)
    // => Temporary_Storage uses 344 bytes
    reset_temporary_storage(); // (4)
    print("Temporary_Storage uses % bytes\n", context.temporary_storage.total_bytes_occupied); // (5)
    // => Temporary_Storage uses 0 bytes
}
```

_Basic_ 定义了一个函数 `temporary_alloc`，它与 `alloc` 类似，但使用 Temporary_Storage。 

## 21.4.1 使用 tprint 将字符串存储在 temp 中
`talloc_string :: (count: int) -> string` 是 `alloc_string` 的等价物，它使用 Temporary Storage，见行 (6) 中的使用。  
但更简单的是使用 `tprint` 过程，它与 `sprint`（见 § 19.4.5）等价，但使用 Temporary Storage。
它定义为: 
`tprint :: (format_string: string, args: .. Any) -> string;`  
它在行 (2) 中被使用。

> 使用 tprint 创建字符串，而无需考虑释放内存。

## 21.4.2 将数组和字符串构建器存储在 temp 中
行 (1) 展示了如何使用临时分配器创建动态数组。当此数组调整大小时，它将使用 Temporary_Storage 获取内存。如果你经常需要这样做，可以编写自己的 `make_array` 过程。
行 (6B) 展示了如何将字符串构建器存储在临时存储中；这使得调用 `free_buffers` 不必要。

## 21.4.3 使用 New 与 temp
正如我们在 § 21.2 中看到的，New 可以接受任何定义的 Allocator，因此也可以使用 `temp`。可以通过以下代码实现：

```jai
Node :: struct {
  value: int;
  name: string;
}

node  := New(Node, allocator = temp);

// 静态数组:
array := NewArray(10, int, temp);

// 动态数组:
arrdyn: [..] int;
arrdyn.allocator = temp;
```

## 21.4.4 在栈上使用临时存储
可以通过使用 `auto_release_temp` 宏（在模块 _Basic_ 中定义）来设置标记。然后你可以临时分配任何你需要的内容，当栈展开时，通过将标记设置回原始位置调用 `auto_release_temp()` 来一次性释放所有内存。

## 21.4.5 临时存储分配了多少内存？
这由字段 `context.temporary_storage.total_bytes_occupied` 给出。  
我们在行 (5) 中看到，在 (4) 中重置临时内存后，它会回到 0。
## 21.5 内存泄漏检测器
为了解决可能的内存泄漏问题，Jai 语言内置了一个内存泄漏检测器。它可以通过导入 _Basic_ 来激活，如下所示：
`#import "Basic"()(MEMORY_DEBUGGER=true);`  
这会将 alloc()、free() 和 realloc() 函数与记录分配和释放的程序挂钩。启用 MEMORY_DEBUGGER 会使程序变慢，因此只在解决内存问题时使用。

参见 *21.2_leak_detect.jai*:
```jai
#import "Basic"()(MEMORY_DEBUGGER=true);

main :: () {
    x := alloc(100);                // (1)
    // ....
    free(x);                        // (2)

    report := make_leak_report();   // (3)
    for report.sorted_summaries print("** Summary %: **\n%\n", it_index, <<it); // (3B)

    log_leak_report(report);        // (4)
}

/* 当内存未释放时：
** Summary 0: **
{count = 1; bytes = 100; allocations_since_last_visualizer_update = 1; bytes_allocated_since_last_visualizer_update = 100;  
alloc_site_trace = 1ca_ada2_85e8; allocator_proc = procedure 0x7ff6_5518_14f0; group_info = null; }

----- 100 bytes in 1 allocation -----
alloc  c:/jai/modules/Basic/module.jai:87
main   d:/Jai/The_Way_to_Jai/examples/21/21.2_leak_detect.jai:4

Total: 100 bytes in 1 allocation.

Marked as non-leaks: 0 bytes in 0 allocations.
*/

/* 当释放时：
Total: 0 bytes in 0 allocations.

Marked as non-leaks: 0 bytes in 0 allocations.
*/
```

在第(1)行我们分配了100字节的内存，但从未释放。在第(3)行启动泄漏检测器，并通过第(4)行显示其日志报告，表明这些在第(1)行分配的100字节内存从未被释放。第(3B)行还提供了关于未释放分配的原始数据，可用于报告或图形的过滤。
如果我们释放它们，就会得到第二个输出。  
你可以在程序的任何时间请求内存泄漏报告。
如果输出过于冗长，有办法减轻这种情况（参见 modules/Basic/examples/memory_debugger.jai）

模块 _Basic_ 中的可视化内存调试工具可以将收集到的内存分配信息传递给外部可视化客户端，如 `examples/codex_view`。

**练习**  
尝试在程序 18.5_array_for.jai 上进行测试，不释放和释放（参见 leak_array_for.jai）。

`push_allocator` 可与 temp 一起使用，参见 § 25.2。
## 21.6 检查哪个分配器拥有某个分配
以下程序正是如此，这在调试时可能很有用。
(// v 0.1.072: 第52行的断言对于 rpmalloc 不再起作用 ?? )

参见 *21.3_allocators_check.jai*:
```jai
// 使用多个不同分配器的一个示例，然后询问它们谁拥有哪块内存。
//
// 注意，这可能不是在稳定状态下运行时想要做的事情，因为它可能不是很高效，但可以成为一个非常有用的调试工具。
//

#import "Basic";
#import "Pool";
#import "Flat_Pool";
#import "rpmalloc";

main :: () {
    pool: Pool;
    flat: Flat_Pool;

    a := context.default_allocator;
    b := Allocator.{pool_allocator_proc, *pool};
    c := Allocator.{flat_pool_allocator_proc, *flat};
    d := Allocator.{rpmalloc_allocator_proc, null};

    // rpmalloc 需要显式初始化，但其他分配器不需要。
    d.proc(.STARTUP, 0, 0, null, null);  
    
    ma := alloc(1000, allocator=a);
    mb := alloc(1000, allocator=b);
    mc := alloc(1000, allocator=c);
    md := alloc(1000, allocator=d);

    report_who_owns(ma, a, b, c, d);
    report_who_owns(mb, a, b, c, d);
    report_who_owns(mc, a, b, c, d);
    report_who_owns(md, a, b, c, d);
}

report_who_owns :: (memory: *void, allocators: .. Allocator) {
    someone_owns_this := false;
    
    print("Querying all allocators for address: %\n", memory);
    
    for allocators {
        caps, name := get_capabilities(it);
        assert((caps & .IS_THIS_YOURS) != 0);  
        
        yours := cast(bool) it.proc(.IS_THIS_YOURS, 0, 0, memory, it.data);
        print("[%] says \"%\"\n", yours, name);

        someone_owns_this ||= yours;
    }

    assert(someone_owns_this);
}

/*
Querying all allocators for address: 217_186a_0080
[true] says "stripped-down rpmalloc 1.4.4 intended as Default_Allocator"
[false] says "modules/Pool"
[false] says "modules/Flat_Pool"
[false] says "rpmalloc 1.4.4"
Querying all allocators for address: 217_186b_0088
[true] says "stripped-down rpmalloc 1.4.4 intended as Default_Allocator"
[true] says "modules/Pool"
[false] says "modules/Flat_Pool"
[false] says "rpmalloc 1.4.4"
Querying all allocators for address: 217_18aa_0000
[false] says "stripped-down rpmalloc 1.4.4 intended as Default_Allocator"
[false] says "modules/Pool"
[true] says "modules/Flat_Pool"
[false] says "rpmalloc 1.4.4"
Querying all allocators for address: 217_28aa_0080
[false] says "stripped-down rpmalloc 1.4.4 intended as Default_Allocator"
[false] says "modules/Pool"
[false] says "modules/Flat_Pool"
[true] says "rpmalloc 1.4.4"
*/
```

该程序使用四个不同的分配器 a-d。它使用每个分配器分配 1000 字节（ma-md）。然后对于每个分配，它查询所有分配器以检查哪个分配器拥有该分配。

以下是如何编写一个简单的 [scratch 分配器](https://github.com/onelivesleft/jai-string/tree/main/Scratch) 的示例，由 Iain King 编写，该分配器只分配两个内存块：我们从中读取的缓冲区和我们写入的缓冲区。这在你想要依次执行一系列字符串操作时可能很有用；例如：将 HTML 字符标记替换为实际字符。