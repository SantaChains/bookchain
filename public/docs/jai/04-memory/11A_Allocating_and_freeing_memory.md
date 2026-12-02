---
title: 11A Allocating and freeing memory
section: 内存管理
---

# 第11章 – 分配和释放内存

我们在 § 1.1.1、§ 1.4 和 § 4D 中已经讨论过内存。
现在我们了解了指针的概念，可以讨论 Jai 中用于创建（也称为 _分配_）和 _释放_（也称为 _解除分配_）内存的基本机制。
由于 Jai 没有垃圾回收，开发者也负责释放这部分内存。一旦变量不再需要，就应该立即释放内存，这很容易被遗忘。这就是为什么 Jai 使用 `defer`（见 § 11.1），以便你可以一次性编写内存分配/释放代码。
如果在堆上分配的内存不再需要时未被释放，就会发生所谓的 _内存泄漏_。这意味着你的程序会持续占用越来越多的内存，降低其执行性能以及其运行所在整个机器的性能。
由于 Jai 是一种手动内存管理语言，因此从一开始就要意识到这一点很重要。
然而，内存管理在 Jai 中并不像 C++ 那样繁琐。稍后（见 § 12、18 和 19）我们将看到 Jai 如何使内存处理变得简单得多。
## 11.1 defer 关键字
变量占用的内存必须在不再需要时被释放。但手动跟踪何时进行释放可能很困难：变量的创建（内存分配）和变量生命周期结束（内存可以被释放）之间可能有大量的代码。  
Jai 的解决方案是 **defer** 关键字（最初由 Go 引入），它允许我们在分配内存后逻辑上立即释放内存，编译器确保这确实会在正确的时间发生。因此，开发者不再需要担心这个问题，只需在代码中创建并立即“释放”即可！  

我们首先看看 defer 是如何工作的：  
查看 *11.1_defer.jai*
```jai
#import "Basic";

main :: () {
    print("step %\n", 1);
    print("step %\n", 2);
    defer print("This prints at the very end instead of between 2 and 3!\n"); // (1)
    print("step %\n", 3);
    print("step %\n", 4);
}

/*
step 1
step 2
step 3
step 4
This prints at the very end instead of between 2 and 3!
*/
```

我们看到，第 (1) 行的 defer 语句只在 main 的闭合 } 之前执行。这正是我们想要的行为。如果你喜欢，可以在 defer 后面的语句外加括号，但这不是必须的。defer 也可以接受一个由 { } 包围的代码块作为参数。  
每个在 defer 关键字之后的语句或代码块的执行都会被延迟，直到当前（当前）作用域的结束。这意味着这些延迟的语句会在代码执行到达结束 } 时被调用，也就是：当我们离开当前作用域时。

现在让我们看一个第二个例子，其中使用了多个 defer 语句，查看 *11.2_defer.jai*：
```jai
#import "Basic";

main :: () {
  print("1, ");
  defer print("5, ");
  print("2, ");
  defer print("4, ");
  print("3, ");
}

// => 1, 2, 3, 4, 5,
```
请注意，多个 defer 语句按照声明的逆序 LIFO 顺序（后进先出）执行。另外请注意，变量在 defer 实际执行前可能会发生变化（参见 *11.3_defer_levels.jai*）。

在循环中（参见 § 15）的 defer 语句会在循环结束时执行，而不是函数结束时，这与 Go 的行为不同。

***练习***
尝试完成以下练习。

1) 按照顺序 "One!", "Three!" 和 "Two!" 打印字符串（参见 exercises/11/defer1.jai）

2) 以下程序的输出是什么？然后运行以验证（参见 *defer2.jai*）：
```jai   
#import "Basic";

main :: () {
    defer print("One!\n");
    defer print("Two!\n");
    defer print("Three!\n");
}
```
这里还有一个例子，演示了在使用代码块和嵌套层级时 defer 的一些微妙之处，参见 *11.3_defer_levels.jai*：

```jai   
#import "Basic";

main :: () {
    x := 123;                   // (1)
    defer print("x is %\n", x); // (2)
    {
        defer x = 4; // 这是与第 (1) 行定义的相同 x
        x = 2;
    } // x 现在是 4!
    print("x is %\n", x);      // => 4
    x = 234;
    // 现在执行第 (2) 行的第一个 defer 语句
}
/*
x is 4
x is 234
*/
```
> 一个使用 defer 的巧妙技巧是，以以下方式开始 main()：
> ´ defer print("Program ended gracefully");´  
> 如果打印出此消息，表示程序正常结束而没有崩溃

> 同样，当我们像在 6B.2_get_time.jai 中那样测量性能时，可以在代码中使用 defer 来计算经过的时间，然后在调用 defer 的行之后执行所有需要测量的代码：
> 
See *11.5_get_time*:
```jai
// 使用 defer 的版本：
main :: () { 
    start_time := get_time();
    defer {
        elapsed := get_time() - start_time;
        print("Factorial 20 took % ms\n", elapsed * 1000);
    }
    print("Factorial 20 is %\n", factorial(20)); 
    // => Factorial 20 is 2432902008176640000
    // 调用所有需要测量性能的代码

    // 执行 defer 块：
    // => Factorial 20 took 0.1857 ms
}
```

defer 主要用于释放内存或其他资源（如关闭文件（见 § 27.1），或互斥锁（见 § 31.3）或数据库连接），如我们在接下来的章节中将看到的。
## 11.2 分配和释放原始变量
让我们看一下 *11.4_memory.jai*:

```jai
#import "Basic";

main :: () {
    n0 := 3;                    // (1) - 在栈上

    n1 := cast(*int) alloc(size_of(int));  // (2) - 在堆上
    defer free(n1);             // (3)
    print("The address n1 points at is %\n", n1); // => The address n1 points at is 2ad_131f_5700
    print("The value n1 points at is %\n", << n1); // => The value n1 points at is 0
    print("The type of n1 is %\n", type_of(n1)); // => The type of n1 is *s64
    << n1 = 7;   // (4) 为 n1 指向的值赋值
    print("%\n", << n1); // => 7

    length := 108;
    buffer := cast(*u8) alloc(length); // (4B)

    // 另一种方式:
    n2 := New(int);   // (5)
    defer free(n2);   // (6)
    print("%\n", type_of(n2)); // => *s64
    << n2 = 8;
    print("%\n", << n2); // => 8
    n2 = null;  // (7) 真正地清除该内存位置之前的值
}

/*
The address n1 points at is 264_7bd6_5840
The value n1 points at is 0   
The type of n1 is *s64        
7
*s64
8
 */
```
> 这个例子有些人为：通常你不会在堆上分配一个 int。

在第 (1) 行定义的 int 变量 n0 是在栈上分配的；它会在所在过程（这里是 main）结束时自动被释放。
在第 (2) 行，n1 变量通过 `alloc` 函数在堆上创建，如下所示：

```jai
n1 := cast(*int) alloc(size_of(int));  // (2) - 在堆上
defer free(n1);                        // (3)
```
它返回一个在堆上分配的一系列连续字节的指针，这是未初始化的内存 (`*void`)。需要进行类型转换是因为 `alloc` 本身返回的是 `*void`。

`alloc` 默认在 _堆_ 上分配内存，这也被称为 _动态分配_。`alloc` 的第一个参数是需要分配的内存大小（以字节为单位）；在这里我们分配了 8 字节（这是 int 的大小）。`alloc` 返回一个指向所分配内存第一个字节的 (void) 指针，这形成了一系列连续的字节（我们稍后会讨论 `alloc` 的第二个分配器参数，见 § 21），因此它是一个指向未初始化内存的指针。因为我们知道 n1 会指向一个 int，我们可以使用 `cast(*int)` 进行类型转换，这样编译器也知道这一点。由于分配是在堆上进行的，我们必须自行释放这部分内存。这在第 (3) 行通过 `free(n1)` 完成。
请注意，我们使用了前一节中的 `defer` 函数。结果是，n1 的 8 字节内存会在它所在过程的 } 结束时被释放，这标志着 n1 的作用域或生命周期的结束。
在第 (4) 行，为 `<< n1` 分配了值 7。

`alloc` 和 `free` 函数都在模块 _Basic_（文件 module.jai）中定义。

`alloc :: (size: s64, allocator: Allocator = .{}) -> *void { ...`  
`free :: (memory: *void, allocator: Allocator = .{}) { ...`

`free` 的第一个参数是一个指向要释放的内存的 void 指针。在我们的例子中，n1 是必须作为参数传递给 `free` 的指针。
也存在一个 `realloc` 过程用于调整已分配内存的大小：  
`realloc :: (memory: *void, size: s64, old_size: s64, allocator: Allocator = .{}) -> *void`

第(4B)行展示了一种常见的方法，用于为 `length` 个字节分配缓冲区。

这样使用 `alloc` 有点繁琐。在第(5)行，使用 **New** 完成了完全相同的事情：  
`n2 := New(int);`  
New 总是将内存分配在堆上，返回指向该内存的指针。它必须随后配合 `free` 释放该内存（第(6)行）。New 只是调用 alloc 并随后调用初始化器，将内存设置为其默认的零值。  
New 不是语言内置的关键字，而是一个普通的程序过程，用于堆内存分配。它也在 _Basic_ 模块中定义。  
你也可以非常小心地选择性地在该内存中写入零值（此处为 null），如第(7)行所示，只是为了确保后续使用该内存时更加安全。