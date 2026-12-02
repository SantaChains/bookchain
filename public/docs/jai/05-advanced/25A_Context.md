---
title: 25A Context
section: 进阶特性
---

# 25 上下文
## 25.1 什么是上下文？
Jai 中的一个核心概念是 **上下文**。  
上下文专门设计用来指导程序的不同部分使用你所希望的任何服务。默认的上下文包含很多默认设置，但你可以根据需要进行更改。它通过建立一些约定来帮助程序和模块协调，以执行各种任务。

上下文包含以下一些功能：
1 - 默认内存分配器
2 - 日志函数和样式
3 - 临时分配器
4 - 跨平台堆栈跟踪
5 - 断言处理程序
6 - 线程索引

`context` 结构体在模块 _Preload_ 中定义为：  
```jai
Context_Base :: struct {
    context_info:  *Type_Info_Struct;
    thread_index   : u32;   // (6)
    allocator      := Allocator.{__default_allocator_proc, null};  // (1)

    logger         := default_logger;       // (2)
    logger_data    :  *void;
    log_source_identifier: u64;     
    log_level      :  Log_Level;    
    temporary_storage: *Temporary_Storage;  // (3)
    dynamic_entries: [16] Dynamic_Context_Entry;
    num_dynamic_entries: s32;
    stack_trace: *Stack_Trace_Node;         // (4)
    assertion_failed := default_assertion_failed; // (5)
    handling_assertion_failure := false;  

    default_logger           :: (message: string, data: *void, info: Log_Info) { runtime_support_default_logger :: (message: string, data: *void, info: Log_Info) #runtime_support; runtime_support_default_logger(message, data, info); }  
    default_assertion_failed :: (loc: Source_Code_Location, message: string) { runtime_support_assertion_failed :: (loc: Source_Code_Location, message: string) #runtime_support; runtime_support_assertion_failed(loc, message); }  default_allocator        :: Allocator.{__default_allocator_proc, null};  // (5B)
}
```

上下文在运行时可用，并且在代码中是全局已知的。在大多数情况下，它完全存储在缓存内存中。
它包含内存分配 ((1))（因此它也是常见的共享内存部分），日志功能 (2)，断言处理程序（在断言失败时调用的程序），线程索引，维护动态数组、哈希表等的索引。
它还包含临时存储 (3)，因此你可以自行向其中添加内容。

在 Jai 中，每个过程都采用基于上下文的内存分配方案，在其中内存分配器会隐式传递给所有过程（除非另有指定使用 **#c_call**）。基本的 `alloc` 过程调用 `context.allocator` 来获取其内存。上下文可以被重载为自定义分配器。这允许编译器和开发者之间协调内存管理。
你通过传递不同的上下文给函数来改变内存分配方式或日志处理方式（例如在调用库时），如我们在下一个示例中将看到的。

> 一些过程和类型带有指令 
>  **#runtime_support**，表示它们在模块 Runtime_Support 中定义。)

参见 *25.1_context.jai*：

```jai
#import "Basic";

#add_context this_is_the_way := true;   // (1)

my_allocator_proc :: (mode: Allocator_Mode, size: s64, old_size: s64, old_memory_pointer: *void, proc_data: *void) -> *void {
    // 分配器特定代码
    result := context.default_allocator.proc(mode, size, old_size, old_memory_pointer, proc_data);
    return result;
}                                                                   
main :: () {
    str := "Hello, Sailor!";
    print("The context is %\n", context); // => 详见下方 /* */

    // 如果 this_is_the_way  print("This is the way to do it!");
    // => 错误：未声明的标识符 'this_is_the_way'.
    if context.this_is_the_way  print("This is the way to do it!\n");
    // => This is the way to do it!
    
    new_context: Context;                           // (2)
    new_context.allocator.proc = my_allocator_proc; // (2B)
    // new_context.allocator = my_arena_allocator;  // (2C) 
    new_context.allocator.data = null; 

    // 修改日志器：
    // new_context.logger = my_cool_logger;         // (2D)
    // new_context.logger_data = my_logger_data; 

    push_context new_context {          // (3)
        // 在这个新上下文中执行操作，该上下文可以拥有
        // 自己的分配器和日志器
        push_allocator(temp);           // (4)
        // call_subroutine();
    } // (4B)

    log(str);   // (5) => Hello, Sailor!

    print("Temp storage is %\n", context.temporary_storage); 
    // => Temp storage is 7ff7_b9b3_b000
    print("Temp storage is %\n", <<context.temporary_storage);  // (6)
    /* Temp storage is {data = 7ff6_5ef1_c080; size = 32768; occupied = 88; 
    high_water_mark = 88; overflow_allocator = {procedure 0x7ff6_5eee_8a50, null}; 
    overflow_pages = null; original_data = 7ff6_5ef1_c080; original_size = 32768; }
    */    

}
/*
The context is {{thread_index = 0; allocator = {procedure 0x7ff7_cb40_6420, null}; 
logger = procedure 0x7ff7_cb40_bbb0; logger_data = null; log_source_identifier = 0; 
log_level = NORMAL; temporary_storage = 7ff7_cb43_b000; 
dynamic_entries = [{(null), null}, {(null), null}, {(null), null}, {(null), null}, 
{(null), null}, {(null), null}, {(null), null}, {(null), null}, {(null), null}, 
{(null), null}, {(null), null}, {(null), null}, {(null), null}, {(null), null}, 
{(null), null}, {(null), null}]; num_dynamic_entries = 0; 
stack_trace = af_21af_cf40; assertion_failed = procedure 0x7ff7_cb41_2ea0; 
handling_assertion_failure = false; }, 
{default_format_int = {formatter = {(zero-initialized Any)}; base = 10; 
minimum_digits = 1; padding = 48; digits_per_comma = 0; comma_string = ""; }; 
default_format_float = {{(zero-initialized Any)}, -1, -1, YES, DECIMAL}; 
default_format_struct = {formatter = {(zero-initialized Any)}; 
draw_type_name = false; use_long_form_if_more_than_this_many_members = 5; 
separator_between_name_and_value = " = "; short_form_separator_between_fields = ", "; 
long_form_separator_between_fields = "; "; begin_string = "{"; end_string = "}"; 
indentation_width = 4; use_newlines_if_long_form = false; }; 
default_format_array = {formatter = {(zero-initialized Any)}; separator = ", "; 
begin_string = "["; end_string = "]"; printing_stopped_early_string = "..."; 
draw_separator_after_last_element = false; stop_printing_after_this_many_elements = 100; }; 
default_format_absolute_pointer = {formatter = {(zero-initialized Any)}; 
base = 16; minimum_digits = 1; padding = 48; digits_per_comma = 4; comma_string = "_"; }; 
indentation_depth = 2; log_runtime_errors = true; }, true}
*/
```

同样，你可以插入自己的 assertion_handler 和 logger（参见 modules/Basic/examples/basic.jai）

指令 **#add_context** 向一个上下文中添加一个声明。
## 25.2 push_context
当前上下文可以像（2）中那样赋值给一个变量。如果你想，也可以像（2B）中那样更改用于内存分配的程序。  
在（2C）行中，我们将其更改为一个arena分配器（此处未给出实现）。同样地，在（2D）行中，我们也可以更改日志记录器。  
然后我们可以像（3）中那样使用`push_context`过程，在这个新的上下文中执行某些操作。`push_context`允许你推送一个全新的Context，改变代码块（从（3）开始）期间的操作上下文。

例如，你可以声明一个内存arena（例如参见第34.3节讨论的Pool），并使用`push_context`来使用它。`push_context`块中的所有代码（包括任何被调用的子程序）现在都使用该arena进行分配，你可以在任何时候释放arena内存。  
新的上下文在闭合的}（（4B）行）之后停止，并恢复初始上下文。

## 25.3 push_allocator
`push_allocator`宏在当前作用域内更改当前上下文的分配器。
当前作用域退出后，之前的分配器会被恢复。
例如：要临时切换到临时存储，可以执行：
`push_allocator(temp);` 如（4）行所示。这在`push_context`块中尤其有用，但也可以随时使用。

## 25.4 **#no_context**是什么意思？
很多像`write_string()`和`debug_break()`这样的过程在_Preload_中被标记有这个指令：它告诉编译器该过程不使用上下文。

## 25.5 日志记录
在（5）行中使用的来自模块_Basic_的`log()`过程会格式化一条消息，然后发送到`context.logger`（它会自动换行）。
你可以传递标志、源标识符，数据从上下文中复制。
以下是它的签名：
`log :: (format_string: string, args: .. Any, loc := #caller_location, flags := Log_Flags.NONE, user_flags : u32 = 0)`
`Log_Flags`是在模块_Preload_中定义的枚举。

定义和使用自定义日志记录器的完整示例可以在how_to/350_logging中找到。

## 25.6 临时存储
回到第21.3.3节，我们看到临时存储的特性存储在上下文中，即在`context.temporary_storage`中  
在（6）行中，我们打印出它的若干属性：其大小为32 Kb，
## 25.7 调用栈
在 `Context_Base` 的代码第 (4) 行中，我们看到一个名为 `stack_trace` 的字段。它的作用是什么？  
调用栈也被称为程序的 **函数调用栈**，这是一个更准确的描述，即：它是在程序执行过程中某个时间点的活动栈帧报告。它跨平台工作，并记录了所有函数调用及其在程序中的发生位置。你经常会在程序崩溃的输出中看到调用栈，它们用于调试目的。

查看 *25.2_stack_trace.jai*:
```jai
#import "Basic";

my_print_stack_trace :: (node: *Stack_Trace_Node) {     // (1)
    while node {
        if node.info {
        print("[%] at %:%. call depth %  hash 0x%\n", 
                        node.info.name, 
                        node.info.location.fully_pathed_filename, 
                        node.line_number, 
                        node.call_depth,
                        formatInt(node.hash, base=16));
        }
        node = node.next;
    }
}

proc1 :: (x: int) {         // (2)
    print("x is %\n", x);
    if x < 1 { 
        my_print_stack_trace(context.stack_trace);   // (2B)  
        // print_stack_trace(context.stack_trace);         // (2C)  
    }  
    else     {  proc1(x - 1); }
}

main :: () {
    proc1(3);               // (3)
}

/*
/* 调用第 2B 行: */
x is 3
x is 2
x is 1
x is 0
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:21. call depth 4
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:21. call depth 3
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:21. call depth 2
[main] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:25. call depth 1

/* 调用第 2C 行: */
x is 3
x is 2
x is 1
x is 0
'proc1' at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:22
'proc1' at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:22
'proc1' at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:22
'main' at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:26

/* 使用 my_print_stack_trace: */
x is 3
x is 2
x is 1
x is 0
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:23. call depth 4  hash 0xb15659a3b1256905
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:23. call depth 3  hash 0x7f4c4427a7efb165
[proc1] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:23. call depth 2  hash 0xda2a148d41461045
[main] at d:/Jai/The_Way_to_Jai/examples/25/25.2_stack_trace.jai:27. call depth 1  hash 0xc1d0f3c6d9994ba5
*/
```

*25.2_stack_trace.jai* 是一个递归过程 `proc1` 的示例（见第 (2) 行），它从第 (3) 行开始调用自身 3 次。当 x 的值变为 0 时，会调用第 (1) 行的 `my_print_stack_trace` 过程，其参数是当前的 `context.stack_trace`。该过程遍历调用栈的节点，直到 node 变为 `null`。如果有信息，我们会打印过程的名称、调用时的源文件和行号，以及调用深度，即递归的深度。
此信息非常有用，事实上在模块 _Basic_ 中有一个名为 `print_stack_trace` 的 proc，它几乎完全相同，我们在第 (2C) 行调用它。

你也可以通过 `context.stack_trace.info.procedure_address` 获取当前 proc 的地址。  
还有一个名为 `pack_stack_trace()` 的 proc，它可以复制一个栈跟踪，你可以将其存储在数据结构中以便进一步检查或处理。

在 § 30.4.5 中我们将看到，还有一个名为 `build_options.stack_trace` 的编译选项，默认值为 true，用于在程序错误/崩溃时检查栈跟踪。启用此选项后，每次调用一个 proc 时，都会生成代码在栈上输出一个 Stack_Trace_Node 并将其链接起来，在 proc 返回时将其解除链接。如有必要，可以将其用作调试的辅助工具。

栈跟踪对于编写诸如性能分析器或内存调试器之类的 instrumentation 代码非常有用。`Stack_Trace_Node` 及相关代码定义在模块 _Preload_ 中。
## 25.8 输出样式
参见 *25.3_print_style.jai*:
```jai
#import "Basic";

main :: () {
    NUMBERS :: u32.[1, 69105, 1491625];
    
    new_context := context;
    push_context new_context {  
        format_int := *context.print_style.default_format_int;  // (1)
        // 默认值为: format_int.base = 10;
        for NUMBERS print("% / ", it); // => 1 / 69105 / 1491625 / 
        print("\n");
        format_int.base = 16;          // (2)
        for NUMBERS print("% / ", it); // => 1 / 10df1 / 16c2a9 /
        print("\n");
        format_int.base = 2;
        for NUMBERS print("% /", it); // => 1 /10000110111110001 /101101100001010101001 /
    }
    print("\n");
    for NUMBERS print("% /", it); // (3) => 1 / 69105 / 1491625 / 
}
```

Context 还包含一个名为 `print_style` 的成员，它包含默认的格式化器（参见 § 6.2.8），这些格式化器与 `print` 一起使用。Print_Style 是在 _Basic/Print.jai_ 中定义的结构体，并且在 Context 中添加了一个指向它的变量 `print_style`。  
在行 (1) 中，我们从 Context 中获取 `default_format_int`。在行 (2) 及后续行中，我们更改数字的进制，并在新的上下文中使用 `push_context` 块打印这些数字。如我们在行 (3) 中所见，一旦离开该块，我们就会回到正常的默认值。  
类似的操作也可以用于特定上下文中格式化浮点数、结构体和数组。
## 25.9 判断一个变量是否在栈上
（示例取自 Jai 社区维基）

这是一个巧妙的方法，利用栈中后续变量地址递减的特性，来判断一个变量是分配在栈上还是堆上。

查看 *25.4_check_stack.jai*:
```jai
#import "Basic";

#add_context stack_base: *void;     // (1)

init_stack_checker :: () #expand {
    stack_value: u8;
    context.stack_base = *stack_value;
}

is_in_stack :: (pointer: *void) -> bool {
    assert(context.stack_base != null);
    stack_value: u8;
    return pointer > *stack_value && pointer < context.stack_base;
}

main :: () {
    init_stack_checker();       // (2)

    value: int;
    print("value: %\n", is_in_stack(*value));      // => value: true

    external := New(int);       // (3)
    defer free(external);
    print("external: %\n", is_in_stack(external)); // => external: false
}
```

我们首先向 context 中添加一个指针变量 `stack_base`。我们在第 (2) 行中通过创建一个 `stack_value` 变量，并将其存储在 `context.stack_base` 中来初始化它：这作为地址比较的下界。  
然后我们声明 `value`。我们将它的地址（即 *value）与局部变量 `stack_value` 和 `context.stack_base` 进行比较。如果它处于这两个值的区间内，我们得出结论：变量 `value` 是分配在栈上的。  
第 (3) 行中的变量 `external` 是使用 New 声明的，因此是分配在堆上的。确实，`is_in_stack` 函数返回 false。  
如果你启动一个新线程，你需要在该线程上调用 `init_stack_checker()`，因为每个线程都有自己的栈。