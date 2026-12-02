---
title: 15A Looping with while and for
section: 语言基础
---

# 第15章 - 使用 while 和 for 循环

我们经常需要重复执行一段代码若干次（for 循环）或只要某个条件为真就持续执行（while 循环）。循环也常被称为 _迭代_，尤其是在遍历数据结构的值时。
## 15.1 While 循环
见 *15.1_while.jai*:

```jai
#import "Basic";

main :: () {
    n := 0;
    while n < 10 {          // (1)
        n += 1;
    }
    print("n is: %\n", n);  // => n is: 10
    // 一行式:
    while n < 10  n += 1;   // (2) => n is: 10
    print("n is: %\n", n);

    count := 10;
    lift_off := 0;
    print("Counting down\n");
    while count > lift_off {
        print("% - ", count);
        count-=1;
    }
    print("Lift off!\n");

    // 在非零值上使用 while:
    str := "Jai";   // (3)
    while str {
        print(str); // => Jai
        str = "";   // 此处停止循环
    }
    n1 := 5;        //  (4)
    while n1 {
        print(" % - ", n1); 
        n1 -=1; // 当 n1 达到 0 时循环停止
    } // => 5 - 4 - 3 - 2 - 1 -

    ptr: *int;      // (5)
    print("%\n", ptr); // => null
    a : int = 42; 
    while !ptr {
        count += 1;
        print("This is a null pointer\n"); // => 此信息打印 3 次
        if count == 3 then ptr = *a; // 此处必须使用 then 或 {}
    }
    print("ptr now is %\n", ptr);

    // 嵌套 while 循环:	
    i, j: int;
    while j < 4 {       // (6)
        i = 0;
        while i < 4 {
            print("(%, %) - ", i, j);
            i += 1; 
        } 
        j += 1;  
        print("\n");
    }

    // 命名的 while 循环:
    count2 := 10;
    lift_off2 := 0;
    print("Counting down 2\n");
    while counting := count2 > lift_off2 { // (7)
        print("% - ", count2);
        if count2 == 5  break counting;
        count2-=1;
    }
    print("Launch aborted!\n");

    // 带 defer 的 while:
    x := 0;
    while x < 10 {
        defer x += 1;        // (8)  // 在 8B 执行前执行
        if x & 1  continue;  // 如果 x 是奇数则不打印
        print("% - ", x); // => 0 - 2 - 4 - 6 - 8 -
    } // (8B)
}

/*
n is: 10
n is: 10
Counting down
10 - 9 - 8 - 7 - 6 - 5 - 4 - 3 - 2 - 1 - Lift off!
Jai 5 -  4 -  3 -  2 -  1 - null
This is a null pointer
This is a null pointer
This is a null pointer
ptr now is 41_b68f_fba0
(0, 0) - (1, 0) - (2, 0) - (3, 0) -
(0, 1) - (1, 1) - (2, 1) - (3, 1) -
(0, 2) - (1, 2) - (2, 2) - (3, 2) -
(0, 3) - (1, 3) - (2, 3) - (3, 3) - 
Counting down 2
10 - 9 - 8 - 7 - 6 - 5 - Launch aborted!
0 - 2 - 4 - 6 - 8 -
*/
```

在行 (1) 中我们看到了典型的 while 条件 { } 循环。行 (2) 中的一行式 while 显示了 ( ) 包裹条件和 { } 是可选的。  
只要条件为真，while 块就会被执行，条件在每次循环开始时检查。

与 if（见 § 14.4）类似，'condition' 可以只是一个变量：只要变量不是零、空或 null，循环就可以继续。我们在行 (3)-(5) 中看到了这一点。  
行 (6) 展示了在 while 中使用 if 来终止循环。  
在行 (8) 中，我们在 defer 之后更改循环变量。这样的 defer 在循环开始时确保即使有 break 或 continue，循环变量也会始终改变。
### 15.1.1 嵌套 while 循环
从第6行开始，我们看到一个对计数器 i 的循环，它被另一个对计数器 j 的循环所包含。在各自循环结束时，我们必须递增计数器。如第8行所示，可以在循环开始处使用 `defer` 来实现这一点。

> 如果 while 循环使用计数器，请通过在计数器前加上 defer 来改变计数器。

### 15.1.2 命名的 while 循环
在第7行中，你看到与倒计时用的相同 while 循环，但现在条件被赋予了一个名称（`counting`）。这个名称必须在有嵌套 while 循环时用来跳出循环（参见 § 15.3）。

### 15.1.3 打印递归列表
在 § 12.6 中，我们构建了一个使用递归结构体的链表。现在，我们可以通过循环机制来打印其数据，参见 *15.2_while_looping_through_a_linked_list.jai*。这个文件中的 LinkedList 定义和变量 lst 与示例 13.3_linked_list.jai 中的定义相同，因此此处省略该代码；以下代码位于 c.next = null 和 free 语句之间：

```jai
    print("List printed in a while loop: \n");
    print("% -> ", lst.data);
    r := lst.next;              //   (1)
    while r {                   //   (2) 
        print("% -> ", r.data);
        r = r.next;             //   (3) 
    }
    print("\n");
    // => List printed in a while loop:
    // => 0 -> 12 -> 24 -> 36 ->
```
我们在第(1)行声明了一个类型为 *LinkedList 的变量 r。只要 r 不是空指针，第(2)行的 while 循环就会继续执行（第(2)行是简写形式：`while r != null`）。  
我们在第(3)行打印出循环的数据，并指向下一个节点。在我们的示例中，r 对于 c 来说变为 null，从而停止循环。在 § 26.6 中，我们将看到如何通过 for 循环来打印这个列表，这将在下一部分讨论。
## 15.2 for 循环
当你想要遍历一系列元素时，`for` 是你最好的工具。

查看 *15.3_for.jai*:

```jai
#import "Basic";

main :: () {
// for 循环遍历一个范围：
    for 1..5 print("Number % - ", it);              // (1)
    print("\n");
    for number: 1..5 print("Number % - ", number);  // (2)
    print("\n");
    
    count := 5;           // (3)
    for n: 1..count {
        print("Number % - ", n);
    }
    print("\n");

// 反向 for 循环: 
    for < i: 5..0 { // (4) => 5 4 3 2 1 0
        print("% - ", i); 
    }
    print("\n");

// 嵌套 for 循环:
    for i: 1..5 {   // (5)
        for j: 10..15 {
            print("%, % / ", i, j);
        }
        print("\n");
    }
// 转换索引:
    for i: 0..cast(u8)255 { // (6) // 将 i 转换为 u8 类型。
       print("% - ", i);
    }
    // => 0 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - ...
}

/*
Number 1 - Number 2 - Number 3 - Number 4 - Number 5 - 
Number 1 - Number 2 - Number 3 - Number 4 - Number 5 -
Number 1 - Number 2 - Number 3 - Number 4 - Number 5 -
5 - 4 - 3 - 2 - 1 - 0 -
1, 10 / 1, 11 / 1, 12 / 1, 13 / 1, 14 / 1, 15 /
2, 10 / 2, 11 / 2, 12 / 2, 13 / 2, 14 / 2, 15 /
3, 10 / 3, 11 / 3, 12 / 3, 13 / 3, 14 / 3, 15 /
4, 10 / 4, 11 / 4, 12 / 4, 13 / 4, 14 / 4, 15 /
5, 10 / 5, 11 / 5, 12 / 5, 13 / 5, 14 / 5, 15 /
0 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - ...
*/
```

Jai 理解像 1..100 这样的 **范围** 概念，这意味着从 1 开始到 100（包括 100）的所有连续整数（类似于数学中的 [1, 100]）。
更一般地，`for start..end { }`；如果要表示一个不包含结束值的范围，写 end–1。start 和 end 可以是变量、表达式，甚至是过程调用。
如果没有为循环变量命名，Jai 有一个自己的隐式迭代变量叫做 `it`，见 (1) 行。在 (2) 行我们给循环变量命名，如 `number`。这与在 while 中命名条件变量是一样的。
在这种情况下 `it` 就不再定义了。

(1) 和 (2) 是单行 for 循环。 (3) 展示了如何用 `{ }` 来写一个代码块，这是必要的，如果你需要在 for 循环中使用多行代码。
在 (4) 行我们看到一个反向 for 循环，用 **<** 表示。请注意你仍然需要将范围写成 end..start，或者以另一种方式表示，如：`for < i: max..0 { ... }`。
你也可以添加一个布尔值来表示是否要反向循环：`for <= bool_var arr print("%\n", it);`
当 bool_var 为 false 时，循环不会反向。

和 while 一样，我们也可以嵌套 for 循环，如 (5) 行所示。 (6) 行展示了我们可以将索引（通常类型为 s64）转换为较小的整数类型（但转换边界会被检查！）。
对字符串进行 for 循环是不工作的。

下面是一个使用反向 for 循环的阶乘过程版本（参见 § 6B.2）：

查看 *15.8_for_reverse.jai*:

```jai
#import "Basic";

factorial :: (f: int) -> int {
    if f <= 1  return 1;
    n := 1;
    for < f..2  n *= it;
    return n;
}

main :: () {

    print("f(%) = %\n", 20, factorial(20));
    // => f(20) = 2432902008176640000
}
```

**练习**
1) 尝试使用如下形式的 for 循环：
		for < x..y { } 
其中 x < y 时循环完全不执行（参见 exercises/reversed_for.jai）。

2) 使用带和不带循环计数器的方式，打印 10 到 20 所有整数的平方（参见 squares.jai）。

3) 编写一个程序生成典型的 FizzBuzz 输出：参见 [FizzBuzz 解释](https://imranontech.com/2007/01/24/using-fizzbuzz-to-find-developers-who-grok-coding/)。使用 for 循环，if-else if 语句，以及取模运算符 %（参见 fizzbuzz.jai）。
## 15.3 退出或继续循环
使用 `while true { }` 可以创建一个无限循环，可能会导致你的机器崩溃。`while 1 { }` 与之等价，因为 1 会被转换为 `true`。
有时这样的循环是有用的，但你需要一种机制来退出这样的循环！在无限循环以及正常的 while 或 for 循环中，你可以：

i) 在特定条件下退出循环（即：离开循环并继续执行循环后的语句）：使用 **break** 关键字。

ii) 在特定条件下退出当前循环迭代，并继续下一次循环迭代：使用 **continue** 关键字。

以下是这些情况的例子：
参见 *15.4_break.jai*：

```jai
#import "Basic";

main :: () {
    for i: 0..5 {  // 这个循环打印出 0, 1, 2 然后退出循环
        if i == 3 break; // (1)
        print("%, ", i);
    }
    print("\n");  // => 0, 1, 2,

  // 等效的 while 循环：
    i := 0;
    while i <= 5 {  // (2) 这个循环打印出 0, 1, 2 然后退出循环
        if i == 3 break; // 
        print("%, ", i);
        i += 1;
    }
    print("\n"); // => 0, 1, 2,

    for i: 0..5 {    // (3)
        for j: 0..5 {
            if i == 3 break i; // 退出外层循环 for i:
            print("(%, %) - ", i, j);
        }
    }
    print("\n");

    x := 0;
    while cond := x < 6 {   // (4)
        defer x += 1;
        if x == 3 break cond;
        print("%, ", x);
    } // => 0, 1, 2,
}

/*
0, 1, 2,
0, 1, 2,
(0, 0) - (0, 1) - (0, 2) - (0, 3) - (0, 4) - (0, 5) - 
(1, 0) - (1, 1) - (1, 2) - (1, 3) - (1, 4) - (1, 5) - 
(2, 0) - (2, 1) - (2, 2) - (2, 3) - (2, 4) - (2, 5) - 
0, 1, 2,
*/
```
在第(1)行，当 i 变为 3 时我们跳出 for 循环。注意变量 i 只在 for 循环内部可见。  
在第(2)行，我们看到用 while 循环写出的相同逻辑。第(3)行的嵌套循环使用了 `break i`，当 i 变为 3 时停止循环。  
在第(4)行，我们看到如何用条件变量跳出 while 循环。  
通常 `break` 会立即终止当前最内层循环，而 `break var` 会跳出以 `var` 作为迭代变量或条件变量的那个循环。因此你可以用它跳出嵌套循环的外层循环。

下面是一个更实用的 `break condition` 例子：在游戏事件循环中检测 QUIT 信号。

```jai
 while eventloop := true {
    Input.update_window_events();
    ...
    for event: Input.events_this_frame {
      if event.type == .QUIT then 
        break eventloop;
    ...
```

参见 *15.5_continue.jai*：

```jai
#import "Basic";

main :: () {
    for i: 0..5 {  // This for loop prints out 0, 1, 2, 4, 5
        if i == 3 continue;  // (1)
        print("%, ", i);
    }
    print("\n");

    x := 0;
  	while cond := x < 6 {   // (2)
        defer x += 1;
        if x == 3 continue cond;
        print("%, ", x);
  	}

    for i: 0..5 {  
        for j: 0..5 {
            if i == 3 continue i; // (3) continues with the outer loop for 4 and 5
            print("(%, %) - ", i, j);
         }
    }
    print("\n");

    for i: 1..4 {     // (4)
        if i == 2  continue;
        for j: 11..14 {
            print("(%, %) - ", i, j);
            // Stop on unlucky number 13.
            if (i == 3) && (j == 13)  break i;  // Break from the outer loop, so we are done, last printing 13, 3.
        }
    }
}

/*
0, 1, 2, 4, 5,
0, 1, 2, 4, 5,
(0, 0) - (0, 1) - (0, 2) - (0, 3) - (0, 4) - (0, 5) - 
(1, 0) - (1, 1) - (1, 2) - (1, 3) - (1, 4) - (1, 5) - 
(2, 0) - (2, 1) - (2, 2) - (2, 3) - (2, 4) - (2, 5) - 
(4, 0) - (4, 1) - (4, 2) - (4, 3) - (4, 4) - (4, 5) - 
(5, 0) - (5, 1) - (5, 2) - (5, 3) - (5, 4) - (5, 5) -
(1, 11) - (1, 12) - (1, 13) - (1, 14) - 
(3, 11) - (3, 12) - (3, 13) -
*/

```

`continue` 开始最近的循环并使用下一个迭代值重新开始。
在第(1)行我们看到值3没有被打印出来是因为使用了continue。
在第(2)行我们看到在while循环中使用条件名`cond`作为continue `cond`产生了相同的效果。
第(3)行显示当i等于3时内部循环未被处理，但`continue i`继续使用i的下一个值4。
对于break和continue我们看到迭代变量在这里可以作为标签使用。

第(4)行及之后展示了break和continue的组合使用。有很多灵活性，但很容易产生错误，因此要仔细检查！

## 15.4 遍历枚举的值：
见 *15.6_for_enum.jai*：

```jai
#import "Basic";

Direction :: enum {
    EAST;  
    NORTH; 
    WEST;  
    SOUTH; 
}

main :: () {
    print("% 包含以下值:\n", Direction);
    for enum_values_as_s64(Direction) {         // (1)
        print("\t%: %\n", it, cast(Direction) it);
    }
}
/*
Direction 包含以下值:
        0: EAST
        1: NORTH
        2: WEST
        3: SOUTH
*/
```

除了我们在 § 13.6 中发现的提供范围和成员名的枚举方法，我们还可以使用如 (1) 所示的 for 循环，通过 `enum_values_as_s64` 函数获取枚举的值。

## 15.5 运行时反射 - 使用 type_info() 遍历结构体的字段
Type_Info 提供的信息使我们能够进行运行时反射，在下面的例子中，我们从结构体中提取各种有用的信息：

见 *15.7_struct_members.jai*：

```jai
#import "Basic";
#import "Math";

Person :: struct @Version9 {                  // (1)
    name            : string;
    age             : int;
    location        : Vector2;  @NoSerialize  // (2)
}

main :: ()  {
    pinfo := type_info(Person); // type 是 Type_Info_Struct
    print("该结构体名称为: %\n", pinfo.name);
    // => 该结构体名称为: Person
    print("Person 注释: %\n", type_info(Person).notes); // (2B)
    // => Person 注释: ["Version9"]

    for pinfo.members {       // (3)
        print("% - ", it.name);  
        print("% - ", << it.type);
        print("% - ", (<< it.type).type);   
        print("% - ", type_to_string(it.type));   
        print("% - ", (<< it.type).runtime_size);  
        print("% - ", it.offset_in_bytes);
        print("% - ", it.notes);  // (4)
        print("% - \n", it.flags);  
    }
    print("\n");
    member, offset := get_field(pinfo, "age");  // (5)
    print("info age 字段: % 和偏移量 %\n", << member, offset);
    print("\n");
}
/*
name - {STRING, 16} - STRING - string - 16 - 0 - [] - 0 -
age - {INTEGER, 8} - INTEGER - s64 - 8 - 16 - [] - 0 -
location - {STRUCT, 8} - STRUCT - Vector2 - 8 - 24 - ["NoSerialize"] - 0 - 

info age 字段: {name = "age"; type = 7ff6_5021_4000; offset_in_bytes = 16; 
flags = 0; notes = []; offset_into_constant_storage = 0; } 和偏移量 16

*/    
```

我们可以对结构体定义使用 `type_info()`，然后获取结构体注释（见 (2B)）。此外，还可以遍历其成员（如 (3) 所示），以获取它们的名称、类型，以及如果存在的话，标志和附加注释。
`get_field` 方法（行 (5)）也提供了详细信息。

这是一个极其强大的工具。它直接内置在语言中，对所有类型都有完整支持——包括基本类型、枚举、结构体、过程等。
## 15.6 序列化
前面各节讨论的方法提供了类型信息，可用于将结构体序列化为字符串，反之亦可将字符串反序列化为结构体。它们使我们能够编写序列化过程，常用于例如实体网络复制和存档游戏数据，参见 § 26.10.2

## 15.7 注释或说明
也可以向结构体、结构体字段或过程添加一个声明性说明（注释），在声明后添加一个@符号。例如：要指示某个字段不应被序列化，添加一个 **@NoSerialize** 说明，参见第（2）行。
该说明标签表示为字符串，与 Java 或 C# 不同，它不是结构化的。其信息存储在 Type_Info_Struct_Member 结构体的 `notes` 字符串数组中，使其在编译期和运行期都可用。每个字段可以有多个说明（参见第（4）行）。
这可以通过内省获取，并据此采取适当的措施（参见 § 30.13）。
你也可以向结构体本身添加注释，例如：指示使用的是结构体定义的哪个版本（参见第（1）行）。
以下是一个带有说明的过程示例：  
`generate_code :: () { ... } @RunWhenReady`

注释也广泛用于代码注释中，以添加有助于重构的有用信息。
例如：@TestProcedure, @test, @Incomplete, @Refactor, @Cleanup, @Simplify, @Temporary, @pure ...  
使用示例：当你想进一步改进代码时，在代码编辑器中查找所有 @Cleanup 的出现位置。
你可以发明自己的注释类型，它们没有限制。