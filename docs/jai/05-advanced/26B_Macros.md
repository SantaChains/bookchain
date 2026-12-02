---
title: 26B 宏
section: 进阶特性
---

# 26B 宏
## 26.5 宏基础
宏也是一种在编译期在调用点插入代码的方式，因此它与内联过程类似。  
与 C/C++ 编程语言中宏可以是任意的有所不同，Jai 的宏更加受控，编译器支持更好，类型检查也更完善。此外，它们也可以使用我们在 § 20 中看到的相同技术进行调试。  

它们使得某些类型的元编程更容易。如果设计得当，它们允许你通过创建特定于问题领域的自定义小型语言来提高代码抽象层次，然后你可以在该小型语言中解决特定问题。  

宏还允许你减少不仅特定操作（过程最适合用于此）的重复，还包括更抽象的构造的重复。然而，如果设计得不好，创建和使用宏会导致难以维护的混乱（难以阅读、理解、调试）。  
因此，你只应在程序上下文中确实有意义时才使用宏：它们是一种“最后手段”的工具。

Jai 的宏被称为 _卫生的_：
- 它们不会导致任何意外捕获环境中的标识符；
- 它们只在显式允许时才修改变量；

从语法上看，宏类似于一个过程：它们通过在过程声明的花括号前添加 **#expand** 指令来定义。

> 宏与过程、内联的区别：
> - **过程**：参数按值/指针传入，函数体在运行时执行；名称是一个代码地址。
> - **内联过程**：编译器把函数体展开到调用点，消除调用开销，但语义仍是普通参数求值，不能操作调用点传入的代码本身。
> - **宏（`#expand`）**：在编译期于调用点展开，参数可以是 `Code`（未求值的代码块）；用反引号 `` ` `` 引用调用处的变量，可对这些变量做读写。宏最适合控制流改写、代码生成、领域专用小语法；普通计算逻辑仍应优先用过程。
让我们在 *26.7A_macros_intro.jai* 中看看这个例子：
```jai
#import "Basic";

// proc1 :: ()         {      // (1)  过程
proc1 :: () #expand {      // (2)  宏
    print("You are in proc1!");
}   

main :: () {
    proc1(); // => You are in proc1!
}
```

这段代码中的 `proc1` 最初是一个过程（行 (1)）。如果你在它的主体前添加 `#expand`（或取消注释），它就变成了一个宏（行 (2)）。调用它们的方式相同，输出也相同。

`#expand` 中的 Expand 表示宏代码被处理，转换为真实代码，然后插入到宏的调用点。

本节中的以下示例旨在展示基本语法，它们并不展示宏的有用应用，其中你更倾向于使用宏而不是过程。

语法在下面的行 (1) 中定义的 `macro0` 中展示，它什么也不做。宏的调用方式与任何过程相同：`macro0()`。

查看 *26.7B_macros_basics.jai*：
```jai
#import "Basic";
#import "Math";

macro0 :: () #expand { }   // (1)

macro1 :: () #expand {
    a := "No backtick";    // (1B) 
    print("a at macro1 start is: %\n", `a); //   (4A) => a at macro1 start is: 0
    `a += 10;              //  (2) 
}

maxm :: (a: int, b: int) -> int #expand {  // (5)
    if a > b then return a;
    return b;
}

macro2 :: () -> int #expand {   // (6)
    if `b < `c {
      return 0;
    }
    defer print("Defer inside macro2\n"); // (6B) // => Defer inside macro2
    // `defer print("`Defer inside macro2\n"); // (6C) // => `Defer inside macro2
    return 1;
}

macro3 :: () #expand {
    nested_macro :: () #expand {
      print("This is a nested macro\n");
    }

    print("This is macro3\n");
    `c = 108;
    nested_macro();
}

factorial :: (n: int) -> int #expand {
    #if n <= 1 return 1;
    else {
      return n * factorial(n-1);
    }
}

macfunc :: () -> string {
    macron :: () -> int #expand {
        defer print("Defer inside macron\n");  // (7)
        if `a < `b {
            `return "Backtick return macron\n"; 
        }
        return 1;
    }

    a := 0;
    b := 100;
    print("In maxfunc just before calling macron\n"); 
    c := macron();
    print("In maxfunc just before returning\n");  // never printed!
    return "none";
}

macroi :: (c: Code) #expand {   // (9)
    #insert c;
    #insert c;
    #insert c; 
}

main :: () {
    a := 0;
    macro1(); // (3)
    print("a is: %\n", a); // (4B) => a is: 10

    b := 7;
    c := 3;
    print("max is %\n", maxm(b, c)); // => max is 7

    print("macro2 returns %\n", macro2()); // => macro2 returns 1

    macro3();
    // => This is macro3
    // => This is a nested macro
    print("c is %\n", c); // => c is 108


    x := factorial(5);
    print("factorial of 5 = %\n", x); // => factorial of 5 = 120

    s := macfunc();  
    // => In maxfunc just before calling macron
    // => Defer inside macron
    print("%\n", s); // (8) => Backtick return macron 

    va := Vector3.{1,2,3};
    code :: #code print("% - ", va);
    macroi(code); // => {1, 2, 3} - {1, 2, 3} - {1, 2, 3} -
}

/* with defer in macro 2:
a at macro1 start is: 0
a is: 10
max is 7
Defer inside macro2
macro2 returns 1
This is macro3
This is a nested macro
c is 108
factorial of 5 = 120
In maxfunc just before calling macron
Defer inside macron
Backtick return macro
{1, 2, 3} - {1, 2, 3} - {1, 2, 3} - 
*/
```
`macro1` 做了新事情：它将外层作用域中第(3)行找到的变量 `a` 的值加 10：在 `a` 前面的反引号表示 `a` 必须存在于外层作用域中。当 `macro1` 在 main() 中被调用时，确实如此。我们在第(4B)行看到 `a` 的值为 10，这是通过执行 `macro1` 实现的。第(1B)行的 `a` 只是一个局部变量（属于宏），不会污染外层作用域。

> 宏可以有上下文，即如果用反引号表示，它们可以看到外层作用域中的变量。

如果 `a` 不存在，在第(2)行我们会得到以下错误：`Error: 未声明的标识符 'a'。`  
在第(3)行得到此消息时：`Info: 在此处展开宏 'macro1' 时...`  
查找外层变量的机制只在上一层作用域有效。

第(5)行显示宏可以有参数，就像任何 proc 一样。这是为了避免使用反引号语法。  
第(6)行定义的 `macro2` 引用了两个外层变量 b 和 c。在这种情况下它返回 1，但在离开宏之前，它通过第(6A)行的 `defer` 关键字打印了一些内容。  
但请注意当我们使用 `defer` 在第(6B)行时：由于反引号的存在，`defer` 现在使用调用者（这里是 main()）的作用域，因此在 main() 结束前打印其消息（请参见两种情况下的完整输出）。

`macro3` 展示了 _内嵌_ 或 _嵌套_ 宏：一个宏可以包含并调用在其内部定义的宏。但内嵌宏必须在调用前定义。在另一个宏中生成的宏调用也有数量限制。  
`factorial` 是一个递归宏的例子；这里必须使用 #if（而不是 if），否则会得到以下错误：`Error: 嵌套宏展开次数过多。(限制为 1000 次。)`

`maxfunc` 是一个过程，它调用嵌套宏 `macron`；此过程从 `maxfunc` 返回 "Backtick return macro" 作为返回值。
### 26.5.1 使用宏与 #insert
第(9)行的 `macroi` 展示了我们可以在宏中使用 #insert（参见 § 26.4）：它接受一个代码参数，并在主代码中插入 3 次。

**练习**   
1) 声明一个值为 42 的变量 n，以及一个类型为 Code 的常量，该常量将此值乘以 3。编写一个宏，插入这行代码 4 次。展示结果（参见 *changer_macro1.jai*）
2) 编写一个宏，接受 2 个整数参数，并可以访问外部变量 x。x 与第一个参数相乘，然后加上第二个参数。（参见 *changer_macro2.jai*）  

### 26.5.2 使用宏与 #insert 展开 for 循环
有时你可能希望展开循环以优化程序的执行速度，使程序减少分支操作。可以通过 #insert 指令和宏的组合来展开循环。在下面的例子中，我们展开了一个从 0 到 10 的基本 for 循环。

参见 *26.14_insert_for_loop.jai*:
```jai
#import "Basic";

unroll_for_loop :: (a: int, b: int, body: Code) #expand {
  #insert -> string {
    builder: String_Builder;
    print_to_builder(*builder, "{\n");
    print_to_builder(*builder, "`it: int;\n");
    for i: a..b {
      print_to_builder(*builder, "it = %;\n", i);
      print_to_builder(*builder, "#insert body;\n");  // (1)
    }
    print_to_builder(*builder, "}\n");
    return builder_to_string(*builder);
  }
}

main ::() {
  unroll_for_loop(0, 10, #code {
    print("% - ", it); // => 0 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - 8 - 9 - 10 - 
  });

}
```

在这个例子中 `unroll_for_loop` 是一个宏，接收一个 Code 参数。它使用了 `#insert -> string` 的快捷方式（参见 § 26.4）。实际上，它使用了多个插入操作，#insert 可以在另一个 #insert 内递归运行，如第(1)行所示。  
编译时，你可以在 `.\build\.added_strings_w2` 中看到插入的内容。

### 26.5.3 使用宏定义内部过程
在 § 17.2 中我们看到，内部过程无法访问外部变量。一种解决方法是将内部过程定义为宏，并使用 `. 以下示例是来自 *17.2_local_procs.jai* 的 inner_proc()，现在被重新定义为宏，以便能够修改外部变量 x。

参见 *26.13_local_procs.jai*:
```jai
#import "Basic";

proc :: () {
    inner_proc :: () #expand {
        `x = 42;
    }

    x := 1;
    inner_proc();
    print("x is now %\n", x); // => x is now 42
}

main :: () {
    proc();
}
```

Jai 不支持闭包（也称为变量捕获）。此处展示的技术是一种模拟闭包的方法。

> 使用宏来在 Jai 中实现闭包的功能。

在 § 15.1.3 中我们展示了使用 while 循环遍历链表的代码。  
如果我们能用 for 循环来做这件事，那不是更好吗？
### 26.5.4 使用宏与 #insert,scope()
参见 *26.22_insert_scope.jai*:
```jai
#import "Basic";

bubble_sort :: (arr: [] $T, compare_code: Code) #expand { // (1)
  for 0..arr.count-1 {
    for i: 1..arr.count-1 {
      a := arr[i-1];
      b := arr[i];
      if !(#insert,scope() compare_code) { // (2) arr[i-1] > arr[i], 所以交换它们
        t := arr[i];
        arr[i] = arr[i-1];
        arr[i-1] = t;
      }
    }
  }
}

main :: () {
    arr: [10] int;
    arr = .[23, -89, 54, 108, 42, 7, -2500, 1024, 666, 0];

    bubble_sort(arr, #code (a <= b));
    print("sorted array: %\n", arr);
    // => sorted array: [-2500, -89, 0, 7, 23, 42, 54, 108, 666, 1024]

    for i: 0..9  arr[i] = cast(int) random_get() % 100;
    bubble_sort(arr, #code (a < b));
    print("sorted array: %\n", arr);
    // => sorted array: [-58, -43, -33, -33, -25, 6, 26, 78, 89, 92]
}
```

在行 (1) 中定义的宏 `bubble_sort` 接收一个数组和一段用于比较数组中后续元素对的代码。在 (2) 中的 `#insert,scope()`（以前为 `#insert_internal`）使得可以使用外层宏变量 a 和 b 在 compare_code 中，因此允许代码访问局部作用域中的变量。

它让你可以指定将目标 Code 或字符串插入到哪个作用域中，通过说明 `#insert,scope(target)`。'target' 必须是一个在编译期为常量的 Code。

Code 所在的作用域被用作 #insert 的封闭作用域（这决定了插入代码中标识符的解析方式）。
如果它们的顺序不对，就会被交换。
`#insert,scope() compare_code` 将比较代码 (a <= b) 插入到冒泡排序中。插入的代码起到比较函数的作用，但没有函数指针回调的性能开销。
这个例子也展示了宏可以是多态的。

### 26.5.5 使用宏进行值交换
参见 *26.28_swap_macro.jai*:
```jai
#import "Basic";

swap :: (a: Code, b: Code) #expand {
  t := (#insert a);
  (#insert a) = (#insert b);
  (#insert b) = t;
}

main :: () {
    a, b := 3, 5;
    print("Pre-swap:  a is %, b is %\n", a, b);
    swap(a, b);    // (2)
    print("Post-swap: a is %, b is %\n", a, b);
}

/*
Pre-swap:  a is 3, b is 5
Post-swap: a is 5, b is 3
*/
```

这个宏使用 Code 参数和 #insert 来插入值。它还提供了类型检查：a 和 b 必须是相同类型。
### 26.5.6 使用宏测量性能
记得 § 6B.2 中我们使用 get_time() 来测量一个过程的性能（参见 6B.2_get_time.jai）吗？我们也可以使用一个宏 `perf_measure` 来实现：

参见 *26.33_measure_performance.jai*:
```jai
#import "Basic";

factorial :: (n: int) -> int {
    if n <= 1  return 1;
    return n * factorial(n-1);
}

perf_measure :: (code: Code) #expand {
    start_time := get_time();
    #insert code;   // (1)
    elapsed := get_time() - start_time;
    print("Piece of code took % ms\n", elapsed * 1000);
    // => Factorial 20 took 0.1857 ms
}

main :: () {
    code :: #code print("Factorial 20 is %\n", factorial(20));
    perf_measure(code);
    // Factorial 20 is 2432902008176640000
    // Piece of code took 0.2209 ms
}
```

为什么使用宏？因为你想在编译期插入你想要测量性能的代码片段。这发生在行 (1) 中。
## 26.6 使用 for-expansion 宏定义一个 for 循环
像对数组进行 for 循环一样简单，但这对于其他复合数据结构，如我们在 § 12.6 中讨论的链表来说并未定义。Jai 有一个巧妙的机制，使得为自定义数据容器编写自定义迭代器变得非常容易。
这可以通过一个宏来实现，通过定义一个所谓的 *for_expansion*：

参见 *26.8_linked_list_for_expansion.jai*:
```jai
#import "Basic";

LinkedList :: struct {
    data: s64; 
    next:  *LinkedList;
}

main :: () {
    lst := New(LinkedList); // lst 是 *LinkedList 类型
    lst.data = 0;

    a :=  New(LinkedList); 
    a.data = 12;
    lst.next = a;
    
    b  := New(LinkedList);
    b.data = 24;
    a.next = b;
    
    c  := New(LinkedList);
    c.data = 36;
    b.next = c;

    c.next = null; 

    print("List printed in a for loop: \n");
    print("The list starts with a %\n", lst.data);
    // 版本 (1)
    for_expansion :: (list: *LinkedList, body: Code, flags: For_Flags) #expand {  // (1)
        iter := list;   // (2)
        i := 0;
        while iter != null {    // (3)
            iter = iter.next;
            if !iter break;     // (4)
            `it := iter.data;   // (5)
            `it_index := i;     // (6)
            #insert body;       // (7)
            i += 1;             // (8)
        }
    }

    for lst {                   // (9)
        print("List item % is %\n", it_index, it);  // (10)
    }

    // 版本 (2):
    for_expansion :: (list: *LinkedList, body: Code, flags: For_Flags) #expand {  
        `it := list;        
        `it_index := 0;
        while it {            
            #insert body;       
            it = it.next;
            it_index += 1;   
        }
    }

    for lst {                   
        print("List item % is %\n", it_index, it.data);  // (11)
    }

// List printed in a for loop:
// The lists starts with a 0
// List item 0 is 12
// List item 1 is 24
// List item 2 is 36

    free(a); free(b); free(c); free(lst);
}
```

我们使用了 § 12.6 中的链表示例，相同的 struct ListNode 和 *ListNode 变量 lst。
一个 for-expansion 宏是一种特殊的宏，它使用 `i` 作为计数器，`iter` 作为迭代变量（在第 (2) 行定义）。
该宏在第 (1) 行定义，其签名是：  
`for_expansion :: (list: *ListNode, body: Code, flags: For_Flags) #expand`   
`for_expansion` 接收三个参数：一个指向想要使用 for 循环的数据结构的指针，一个 `Code` 类型的数据，以及一个 `For_Flags` 标志。
它使用了与 § 15.1.3 中相同的 while 循环。第 (4) 行确保如果 iter 得到 null 值，我们会跳出循环：当 iter 为空时 break（如果没有这一行，程序将会崩溃，可以尝试一下）。

因为我们模拟了一个 for 循环，我们必须为变量  
`it_index`  : 显然是计数器 `i`（第 (6) 行）  
和 `it`    : 是 `iter.data`（第 (5) 行）  
它们都需要以反引号开头，因为它们是宏外部的变量。
第(7)行的`#insert body;`负责打印数据。`body`是第二个参数，类型为Code。`body`表示for循环的主体，并被插入到展开的代码中。其内容是第(10)行的`print`语句。  
因此，`#insert`在宏中用于在展开时插入代码。  
（还有一种变体指令**#insert,scope()**，允许你在宏本身中插入代码。  
宏通常接受一个合适命名的参数`body: Code`，然后在展开时使用：`#insert body`。）

`For_Flags`枚举标志位于模块*Preload_.jai*中，定义如下：
```jai
For_Flags :: enum_flags u32 {
  POINTER :: 0x1; // 该for循环通过指针进行。
  REVERSE :: 0x2; // 该for循环是反向for循环。
}
```
第(8)行只是递增我们的计数器变量`i`。  
现在我们可以像处理任何其他数组一样，通过for循环打印链表中的数据（见第(9)行）！

但我们还可以做得更好！（参见for_expansion宏版本2）。只需省略临时变量`iter`和`i`，只使用`it`和`it_index`。请注意，你只需在第一次使用这些变量时加上反引号。注意在我们实际的`for调用中，必须打印`it.data`。

> `for_expansion`可以有其他名称，如`looping`，这样你可以定义不同的for_expansions。它的调用方式如下：
> `for :looping v, n: data_structure`
> 此外，`it`和`it_index`也可以重命名，例如：
> `for :looping v, n: data_structure  print("[%] %\n", n, v);`
> 当你有多个for_expansions，如looping1、looping2等时，可以这样写：
> `for :looping1 v, n: data_structure`
> `for :looping2 v, n: data_structure`
> 此时我们的代码会变成：

参见*26.8B_linked_list_for_expansion.jai*:
```jai
#import "Basic";

LinkedList :: struct {
    data: s64; 
    next:  *LinkedList;
}

main :: () {
    lst := New(LinkedList); // lst 是 *LinkedList 类型
    lst.data = 0;

    a :=  New(LinkedList); 
    a.data = 12;
    lst.next = a;
    
    b  := New(LinkedList);
    b.data = 24;
    a.next = b;
    
    c  := New(LinkedList);
    c.data = 36;
    b.next = c;

    c.next = null; 

    print("List printed in a for loop: \n");
    print("The list starts with a %\n", lst.data);

    looping :: (list: *LinkedList, body: Code, flags: For_Flags) #expand {  
        `it := list;        
        `it_index := 0;
        while it {            
            #insert body;       
            it = it.next;
            it_index += 1;   
        }
    }

    for :looping lst {                   
        print("List item % is %\n", it_index, it.data);  
    }

    print("\n");

    for :looping v, n: lst {                   
        print("List item % is %\n", n, v.data);  
    }

// List printed in a for loop: 
// The list starts with a 0
// List item 0 is 0
// List item 1 is 12
// List item 2 is 24
// List item 3 is 36
//
// List item 0 is 0
// List item 1 is 12
// List item 2 is 24
// List item 3 is 36

    free(a); free(b); free(c); free(lst);
}
```
> 使用 for 遍历数据结构是引入 Jai 中宏的主要原因。

现在让我们为一个双向链表编写相同的 for 循环：
## 26.7 一个双链表的 for-expansion 宏
我们现在定义一个更通用的链表，它包含一个第一个和一个最后一个节点（见第(1)行），其中节点递归定义（见第(2)行）为包含一个值、一个前一个节点和一个后一个节点。另一个优势是值的类型（以及节点）是多态的，写作 T。

见 *26.9_double_linked_list.jai*:
```jai
#import "Basic";
// Debug :: #import "Debug";

LinkedList :: struct (T: Type) {  // (1)
    first: *Node(T); 
    last:  *Node(T);
}

Node :: struct (T: Type) {          // (2)
    value: T;
    prev: *Node(T);
    next: *Node(T);
}

// 版本 1:
for_expansion :: (list: LinkedList, body: Code, flags: For_Flags) #expand {  
    iter := list.first;     
    i := 0;
    // Debug.breakpoint();
    while iter {            
        `it := iter.value;   
        `it_index := i;      
        iter = iter.next;
        #insert body;        
        if !iter break;    
        i += 1;             
    }
}

// 版本 2:
for_expansion :: (list: LinkedList, body: Code, flags: For_Flags) #expand {  
    `it := list.first;     
    `it_index := 0;
    while it {            
        #insert body;        
        it = it.next;
        it_index += 1;             
    }
}

// 版本 3A:
for_expansion :: (list: LinkedList, body: Code, flags: For_Flags) #expand {
    `it := ifx flags == For_Flags.REVERSE   list.last   else    list.first;  // (6)
    `it_index := ifx flags == For_Flags.REVERSE  2  else    0; ;   
    while it {            
        #insert body;
        if flags == For_Flags.REVERSE  { 
            it = it.prev;
            it_index -= 1; 
        } else          {  
            it = it.next;
            it_index += 1;   
        }        
    }
}

main :: () {
    // Debug.init();
    // Debug.attach_to_debugger();
    a : Node(int);      // (3)
    b : Node(int);
    c : Node(int);
    a.value = 10;
    b.value = 20;
    c.value = 30;
    a.next = *b;
    b.prev = *a;
    b.next = *c;
    c.prev = *b;

    list: LinkedList(int);
    list.first = *a;
    list.last = *c;

    print("List printed in a for loop: \n");
   
    for list {                     // (4) 
        print("List item % is %\n", it_index, it.*);      
    }
    print("\n");
    
    for < list {                   // (5) 
        print("List item % is %\n", it_index, it.*);      
    }

    // 不需要释放变量 a,b 和 c，如下面的行所示， 
    // 因为它们是在栈上分配的：
    // free(*a); free(*b); free(*c); free(*list);
    // 如果它们是用 New() 创建的，那么上面的行是必要的

}

/* 版本 1:
List printed in a for loop: 
List item 0 is 10
List item 1 is 20
List item 2 is 30
*/

/* 版本 2:
List printed in a for loop: 
List item 0 is {10, null, 9c_e92f_f990}
List item 1 is {20, 9c_e92f_f9a8, 9c_e92f_f978}
List item 2 is {30, 9c_e92f_f990, null}
*/

/* 版本 3A:
List item 2 is {30, d5_6fd4_fcb0, null}
List item 1 is {20, d5_6fd4_fcc8, d5_6fd4_fc98}
List item 0 is {10, null, d5_6fd4_fcb0}
*/
```
在第(3)行及之后，我们定义了三个节点 a、b 和 c，给它们赋值，将它们连接在一起，然后将一个 LinkedList lst 连接到它们。我们没有使用 New，因此这些节点是栈分配的。

现在我们希望能够像(9)中的那样编写一个 for 循环，打印出节点的位置和其值。如果我们编译这段代码，会得到错误 `Error: Undeclared identifier 'for_expansion'`。因此 Jai 告诉我们需要编写一个 for_expansion 宏来实现这个功能。

这可以通过与示例 26.8 几乎完全相同的代码来实现（由于结构不同，我们需要移动我们的 break 语句）。从第(4)行开始的循环遍历所有节点。

这个示例也表明 for_expansion 宏可以位于 main() 之外。事实上，你可以为它创建一个模块并导入它！
如果你想体验如何轻松地调试宏，只需取消注释以 // 开头的行，并调试直到到达 `iter` 变成指向 null 的指针时的 break（在这里，这是对于 c.next 的情况）。

但我们还可以做得更好！（参见 for_expansion 宏的版本 2）。只需省略临时变量 `iter` 和 `i`，只使用它和它_index。  
另外请注意，你只需在第一次使用这些变量时加上反引号。版本 2 还会打印出指针，因此我们可以看到 a 的 prev 是 null，而 c 的 next 也是 null。

假设我们想像第(5)行那样打印列表的逆序，即 `for < list`。那么我们需要 `For_flags`，这是在模块 _Preload_ 中定义的一个枚举，有两个可能的值：POINTER（1）和 REVERSE（2）。
这在版本 3A 中实现：
我们通过测试 For_Flags.REVERSE 来决定从 list.first 或 list.last 开始。使用 ifx，我们可以将 if 或 else 的值赋给 \`it。（但我们不知道节点的数量，因此我们硬编码了最后一个位置为 2）。
我们在 while 循环中也做了同样的事情，向 next 或 prev 移动，并递增或递减 `it_index`。使用版本 3A，正常 for 和 for < 有一个编译版本。

**练习**  
使用 #if 代替 ifx（参见 for_expansion_version3B.jai），这样你将得到两个不同的编译版本，一个用于 for，一个用于逆序 for（<）。
使用 if 代替 #ifx 时，你会有多少个编译版本？

另请参见 [Named Custom for Expansion](https://jai.community/docs?topic=176)，了解一个用于树结构的 for_expansion 示例。
## 26.8 一个用于数组的 for-expansion 宏
这似乎完全没必要，因为数组已经有了内置的 for 循环！但是当 for 循环需要做额外的事情时，这可能会很有用，此时将它定义为一个 for_expansion 宏在一处定义，而不是在每个数组的 for 循环中重复编写额外操作会更有益。

参见 *26.34_abstracting_loop.jai*:
```jai
#import "Basic";

Player :: struct {
    name: string;
    score: u8;
}

players: [..]Player;

for_expansion :: (_: *type_of(players), body: Code,   // (1)
                  flags: For_Flags) #expand {
    for `it, `it_index: players {
        print("inside macro! \n");
        if it_index >= players.count  break;
        #insert body;
    }
}

player_loop :: (_: *type_of(players), body: Code,      // (2)
                  flags: For_Flags) #expand {
    for `it, `it_index: players {
        print("inside macro player_loop! \n");
        if it_index >= players.count  break;
        #insert body;
    }
}

main :: () {
    p1 := Player.{"Jane", 82};
    p2 := Player.{"John", 75};
    array_add(*players, p1);
    array_add(*players, p2);
    for players     print("Player no % is %\n", it_index, it);   // (3)
    /*
    Player no 0 is {"Jane", 82}
    Player no 1 is {"John", 75}
    */

    for player: players {                                        // (4)
        print("Player is %\n", player);
    }
    /*
    Player is {"Jane", 82}
    Player is {"John", 75}
    */

    // 这使用了 for_expansion 宏
    for :for_expansion   player: players {                         // (5)
         print("Player is %\n", player);
    }
    /*
    inside macro!
    Player is {"Jane", 82}
    inside macro!
    Player is {"John", 75}
    */

     // 这使用了 player_loop 宏
    for :player_loop   player, ix: players {                       // (6)
         print("Player % is %\n", ix, player);
    }
    /*
    inside macro player_loop!
    Player 0 is {"Jane", 82}
    inside macro player_loop!
    Player 1 is {"John", 75}
    */
}

```

在上面的代码中我们有一个类型为 `Player` 的数组 `players`。在第 (3) 和 (4) 行中我们对这个数组调用了熟悉的 for 循环。在第 (1) 行中我们定义了一个 for_expansion 宏，它会做一些额外的操作（如打印、日志记录、检查等）。要调用它，我们必须编写：  
` for :for_expansion {}`  
如第 (5) 行所示。  
我们当然可以给它起另一个名字，比如 `player_loop`，并/或使用索引和值，以及/或创建不同的 for_expansion 过程。这可以像第 (6) 行那样编写：  
` for :player_loop   player, ix: players {}`

**练习**
这里是一个多态结构体的定义：  
```jai
FixedVector :: struct($T: Type, N: int) {
  values : [N]T;
  count : int; // 已存储在 values 中的项目数量
}
```

为 int 类型的项目和 N == 10 创建这个结构体的一个实例。
编写一个 `push` 过程，将新值添加到该结构体中。然后编写一个 `for_expansion` 宏来遍历它并打印出这些值。
编写一个第二版本，跳过值等于 5 的值。
（参见 *for_expansion_fixed_vector.jai*）
## 26.9 使用步长迭代范围
这也可以通过 for_expansion 宏轻松实现，如下例所示：

参见 *26.40_step_iterator.jai*:
```jai
#import "Basic";

Step_Iterator :: struct {
    min:  int;
    max:  int;
    step: int;
}

step_iterator :: (min: int, max: int, step: int) -> Step_Iterator {
    return .{ min, max, step };
}

for_expansion :: (iterator: Step_Iterator, body: Code, flags: For_Flags) #expand {
    iteration_count := -1;
    for i: iterator.min..iterator.max {
        iteration_count += 1;
        if iteration_count % iterator.step != 0 continue;

        `it       := i;
        `it_index := void;

        #insert body;
    }
}

main :: () {
    for step_iterator(0, 10, 2) {
        print("% - ", it); // => 0 - 2 - 4 - 6 - 8 - 10 - 
    }
}
```
## 26.10 #modify 指令
**#modify** 指令可用于在过程或结构体的头部和主体之间插入一些代码，以改变多态变量的值，或拒绝某些类型或多变量组合的多态。#modify 允许检查泛型参数类型。它是一段在每次调用该过程时在编译期执行的代码块。

> `#modify` 与多态过程的关系：多态参数 `$T` 在调用点按实参类型推断；`#modify` 主体在函数体编译前于编译期运行，可读取/改写 `T`、按类型返回 `true`/`false` 接受或拒绝该实例。因此它是"编译期类型约束 + 类型重写"机制，而不是运行时分支。

它按照以下步骤执行：  
1) 多态类型（T 等）通过匹配来解析。  
2) 然后执行 #modify 的主体。在其中，T 的值不是常量；它可以被更改为你想要的任何值。  
3) 然后 #modify 返回一个布尔值：
> true: 表示 $T 是一个在编译期被接受的类型：过程将使用该类型编译，或结构体被定义。  
> false: 会生成编译期错误：过程无法编译，或结构体未被定义。

以下是一些示例：
（部分示例来自 how_to/170_modify）

(1) 假设我们想强制一个多态类型为某个具体类型：  
查看 *26.16_modify1.jai*:
```jai
#import "Basic";

proc1 :: (a : $T)    // (1)
#modify {
    T = s64;         // (3)
    return true;
}
{
    print("a is %, of type %\n", a, T);
}

main :: () {
    var_s8  : s8  = 1;
    var_s16 : s16 = 2;
    var_u32 : u32 = 3;
    var_s64 : s64 = 4;

    proc1(var_s8);   // (2) => a is 1, of type s64
    proc1(var_s16);  // => a is 2, of type s64
    proc1(var_u32);  // => a is 3, of type s64
    proc1(var_s64);  // => a is 4, of type s64

    var_bool: bool = true;
    // proc1(var_bool);  // (4) 错误：类型不匹配。所需类型：int；给出类型：bool。
    proc1(xx var_bool);  // (5) => a is 1, of type s64
}
```

在第 (1) 行定义的 `proc1` 具有一个泛型类型 T。当它被调用时，例如在第 (2) 行及之后，T 分别被解析为 s8、s16、u32 和 s64。但在 `proc1` 的主体被编译之前，会先执行 #modify 的主体。在其中（第 (3) 行），我们看到 T 被设置为 s64，并返回 true，因此 `proc1` 可以用 T == s64 编译。当它运行时，我们看到类型是 s64。  
将这些类型转换为 s64 是隐式的。但如果无法转换，比如第 (4) 行的 bool 类型，我们会得到一个编译错误。然而，你可以在参数上放置一个自动转换 xx 使其工作（见 (5)）。

(2) 以下是一个具有多个泛型类型的示例，展示了它们如何被比较和更改：
```jai
proc2 :: (a: $A, b: $B, c: $C) 
#modify {
    if B == A then B = C;
    return true;
}
{ proc body }
```

(3) 以下示例展示了 #modify 如何调用一个过程，该过程必须具有此签名：接受多态类型（s）作为参数并返回一个布尔值。它检查解析后的类型 T 是否为整数、枚举或指针。只有在这种情况下，`proc` 才能完全编译。

查看 *26.17_modify2.jai*:
```jai
#import "Basic";

do_something :: (T: Type) -> bool {
    t := cast(*Type_Info) T;  
    if t.type == .INTEGER  return true;
    if t.type == .ENUM     return true;
    if t.type == .POINTER  return true;
    return false;
}

proc :: (dest: *$T, value: T)
#modify { return do_something(T); }
{     
    dest := value;
    print("dest is %", dest); // => dest is 42
}

main :: () {
    a : *int;
    proc(a, 42);   
}
```
(3B) 下一个示例展示了如何要求一个多态过程（同时也是宏）接受特定类型的参数。

参见 *26.32_modify_require.jai*:
```jai
#import "Basic";

ModifyRequire :: (t: Type, kind: Type_Info_Tag) #expand {   // (1)
    `return (cast(*Type_Info)t).type == kind, tprint("T must be %", kind);
}

poly_proc :: (t: $T) #modify ModifyRequire(T, .ENUM) {}     // (2)

SomeEnum :: enum {
    ASD;
    DEF;
}

main :: () {
    poly_proc(SomeEnum.ASD);  // (3)
    // poly_proc(123); // (4)  编译错误: #modify 返回 false: T 必须是 ENUM
}
```

`poly_proc` 在第 (2) 行中调用 #modify 的 `ModifyRequire` 过程。这是一个宏，定义在第 (1) 行。第一个返回的参数是布尔条件，第二个是当 #modify 返回 false 时显示的消息，如第 (4) 行所示。第 (3) 行传递了一个枚举，这是可以的。

(4) 在这个示例中，我们定义了一个名为 `Holder` 的结构体，其参数保存了一个大小为 N 的 T 类型数组。但我们不希望 N 小于 8，可以在 #modify 中控制：

参见 *26.18_modify3.jai*:
```jai
#import "Basic";

Holder :: struct (N: int, T: Type)
#modify { if N < 8    N = 8;    return true; }
{
    values: [N] T;
}

main :: () {
    a: Holder(9, float);
    b: Holder(3, float);
    print("b is %\n", b); // => b is {[0, 0, 0, 0, 0, 0, 0, 0]}
    assert(b.N >= 8); 
}
```

(5) 在这个示例中，我们将添加所有数值类型数组的项，使用 `sum` 过程，定义在第 (1) 行。

参见 *26.19_modify4.jai*:
```jai
#import "Basic";

sum :: (array: [] $T) -> T {        // (1)
    result: T;
    for array  result += it;
    return result;
}

sum2 :: (a : [] $T) -> $R           // (4)
#modify {
    R = T;                          // (5)
    ti := cast(*Type_Info) T;       // (6)
    if ti.type == .INTEGER {        // (7)
        info := cast(*Type_Info_Integer) T; // (8)
        if info.runtime_size < 4 {  // (9)
            if info.signed R = s32; // (10) 
            else           R = u32;
        }
    }
    return true;
}
{ 
    result : R = 0;
    for a result += it;
    return result;
}

main :: () {
    floats := float.[1, 4, 9, 16, 25, 36, 49, 64, 81];  // (2)
    ints   := int  .[1, 4, 9, 16, 25, 36, 49, 64, 81];
    u8s    := u8   .[1, 4, 9, 16, 25, 36, 49, 64, 81];

    print("sum of floats is %\n", sum(floats)); // => sum of floats is 285
    print("sum of ints   is %\n", sum(ints));   // => sum of ints is 285
    print("sum of u8s    is %\n", sum(u8s));       // (3) => sum of u8s is 29

    print("sum2 of u8s %\n", sum2(u8s));    // (11) => sum2 of u8s 285
}
```

我们在第 (3) 行看到 u8 数组存在溢出问题（285 无法放入 u8 中）。  
这个问题可以通过使用 #modify 来解决，当输入类型较小时，生成一个合理大小的返回类型，否则保持返回类型与输入类型相同。

这在 `sum2` 中实现：  
返回类型现在是 R，默认返回 T（第 (5) 行），但也可以不同。为了检查 T，我们在 (6) 中进行了 cast(*Type_Info)。然后在 (7) 中获取其类型并查看是否为整数。如果是，则在 (8) 中进行 cast(*Type_Info_Integer) 以获取更多信息，这里查看了 runtime_size（第 (9) 行）。
如果这个值小于4字节（例如这里的u8），我们在线(10)将R设置为一个4字节的类型s32或u32，具体取决于它是否是带符号的。  
现在我们得到了正确的结果：见线(11)。我们需要在这里使用#modify来给R赋值。

(6) 这里是一个#modify，其中每个数值类型都会被转换为64位类型：

```jai
#modify {
if T == {
    case s8;  T = s64;
    case s16; T = s64;
    case s32; T = s64;
    case s64; // 没有变化!
    
    case u8;  T = u64;
    case u16; T = u64;
    case u32; T = u64;
    case u64; // 没有变化!
    
    case float32; T = float64;
    case float64; // 没有变化!
    
    case; return false, "Unsupported argument type to multiply_add.";
    }
return true;
}
```
请注意，你可以在返回false的情况下附加一个错误信息字符串。它会显示为：`Error: #modify returned false: Unsupported argument type to multiply_add.`

(7) 这是一个例子，其中多态结构体根据多个变量之间的约束被拒绝：

参见*26.20_modify5.jai*:
```jai
#import "Basic";

Bitmap :: struct (Width: s16, Height: s16)
#modify { return Width >= Height, "Width of a Bitmap must be >= Height."; }
{
    pixels: [Width*Height] u32;
}

main :: () {
    monster: Bitmap(128, 64); // 有效的Bitmap
    // gateway: Bitmap(512, 1024); // 错误: #modify returned false: Width of a Bitmap must be >= Height.
}
```

一个Bitmap结构体实例只有在Width >= Height时才是有效的。

**使用#modify的练习**  
(1) 在_23.7_bake_constants.jai_的示例2中，通过指定T为s32使调用random()有效（参见random_return_type.jai）  
(2) 编写一个proc `square`，它对数值类型的变量进行平方运算，但拒绝任何其他类型（参见square_modify.jai）  
(3) 编写一个proc `struct_work`，它仅在结构体T的名称以"XYZ"开头时才接受（参见struct_work.jai）      
(4) 我们有两个proc ``submit_data`的重载：  
submit_data :: (data: $T)   
submit_data :: (data: [] $T)  
然而因为这些是多态的，编译器在你有数组参数时无法决定必须使用第二个版本。  
你会得到错误（请验证）：
错误: 过程调用匹配多个可能的重载：  
在第一个版本上编写一个#modify，以便编译器可以区分接受T的submit_data版本和接受[] T的版本。
（参见choose_array_overload.jai）