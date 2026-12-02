---
title: 12A Basics of structs
section: 语言基础
---

# 第12章 - 结构体基础

每种编程语言都需要一种数据结构来定义某种实体，该实体具有若干特性，称为**字段**（也称为成员变量），这些字段可以是不同的类型。解决这个问题的方法是使用**结构体**类型，这种类型在许多其他语言中都很常见，它是类的一种轻量级版本。

此外，由于像数组和字符串这样的复合类型在内部也是以结构体的形式定义的，因此在讨论数组和字符串之前，我们首先需要了解这一概念的基础知识。
## 12.1 结构体声明
见 *12.1_struct_declarations.jai*:

```jai  
#import "Basic";
#import "Math"; // 包含 Vector2 结构体

Entity :: struct {
    serial_number: int;
}

Person :: struct {
    name            : string;
    age             : int;
    location        : Vector2;
}

// 默认值:
Vector2d :: struct {
  x : float = 1;
  y : float = 4;
}

// 未初始化的结构体
Vector2un :: struct {
    x: float = ---;
    y: float = ---;
}

// 未初始化的成员:
Vector3un :: struct {
    x: float = 1;
    y: float = ---; // 未初始化
    z: float = 3;
}

main :: () {
    v : Vector2;
    print("%\n", v); // (0) => {0, 0}
    print("% %\n", v.x, v.y); // (1) => 0 0
    v.x, v.y = 42, 108;       // (2)
    print("% %\n", v.x, v.y); // => 42 108

    v3 : Vector2d;
    print("% %\n", v3.x, v3.y); // (3) => 1 4

    v4 : Vector2un;
    print("% %\n", v4.x, v4.y); // => 0 0
    print("%\n", type_of(v4)); // => Vector2un
    // (4) 未定义行为，可能打印任何内容，大多是 "0 0"

    bob : Person;
    bob.name = "Robert";           // (5)
    bob.age = 42;
    bob.location.x = 64.14;        // (6)
    bob.location.y = -21.92;
    print("% is aged % and is currently at location %\n", bob.name, bob.age, bob.location); // (7)
    print("%\n", bob); // (8) => {"Robert", 42, {64.139999, -21.92}}
    assert(type_of(bob) == Person);

    // 结构体字面量:
    vec2 := Vector2.{2.0, 6.28}; // (9)
    // 同样可以写成:
    vec3 : Vector2;
    vec3 = .{2.0, 6.28};
    vec4:= Vector2.{y = 6.28, x = 2.0}; 
    print("%\n", vec2); // => {2, 6.28}
    bob2 := Person.{"Robert", 42, Vector2.{64.139999, -21.92}}; // (10)
    print("%\n", type_of(bob2)); // => Person
    print("%\n", size_of(Person)); // => 32 // (字节)

    // 结构体格式化输出:
    v3d := Vector3.{1.0, 2.0, 3.0};
    print("v3d = %\n", formatStruct(v3d,    // (10)
        use_long_form_if_more_than_this_many_members = 2, 
        use_newlines_if_long_form = true));
    // =>
    /*
    v3d = {
        x = 1;
        y = 2;
        z = 3;
    }
    */
}

/*
{0, 0}
0 0
42 108
1 4
0 0
Vector2un
Robert is aged 42 and is currently at location {64.139999, -21.92}
{"Robert", 42, {64.139999, -21.92}}
{2, 6.28}
Person
32
v3d = {
    x = 1;
    y = 2;
    z = 3;
}
*/
```

以下是一个表示二维点的结构体声明示例。它被称为 `Vector2`，定义在模块 _Math_ 中（`Vector3` 和 `Vector4` 也定义在该模块中）：

```jai
Vector2 :: struct {
    x: float;
    y: float;
}
```
结构体名称以大写字母开头。使用 _ 分隔多个部分，例如：`Ice_Cream_Info`。  
**struct** 关键字是必须的，其主体包含其 **字段** 的枚举，形式为 `field1: type1;`。

当两个或多个字段具有相同类型时，有更简短的语法：

```jai
Vector3 :: struct {
    x, y, z: float;
}
```

以下是一个描述 Person 实体的结构体：

```jai
Person :: struct {
    name            : string;
    age             : int;
    location        : Vector2;
}
```
所有结构体字段都是_公开_的：它们可以在任何地方被读取甚至修改！这意味着任何函数都可以修改和改变结构体的成员字段。有一种惯例是用下划线_前缀来标记应该私有的字段，但编译器并不强制执行这一点：没有内置功能可以让成员字段私有。结构体字段可以是void类型，例如用来在结构体成员上添加注释，这些成员不占用空间（参见*13.1_unions.jai*）。

结构体定义必须出现在数据作用域中（参见 § 7）。

声明一个结构体不会分配内存，它只是定义一种在命令式作用域中定义数据结构的模板或蓝图。一个**实例**或对象可以通过例如：  
`bob: Person;`  
来创建。这里实例是`bob`，结构体是`Person`。当这段代码执行时，会分配内存。如果没有其他说明，所有成员都会被赋予默认的零值。

> 结构体不能被转换为布尔值。
## 12.2 创建结构体变量  
当定义一个结构体时并没有定义变量，因此此时还没有分配内存。  
你需要定义一个结构体变量，例如：`v: Vector2;`  
这个变量 v **是在栈上定义的**，在 § 12.5 中我们将看到如何使用 New 在堆上创建结构体。  
所有数据值在内存中都是连续的，也就是说：它们按照定义的顺序依次打包在一起。

如何访问结构体字段中的数据？  
只需使用点号（.）表示法，如在第（1）行所示的 `v.x`。  
> . 默认进行解引用，这与 C/C++ 不同  
在这里我们看到字段会获得默认的零值。  
在第（2）和（5）行中我们看到如何更改字段数据，字段作为赋值的左操作数被写入：  
`bob.name = Robert;`  
（注意不需要使用 a :=，因为字段的类型已经声明！）

如果你不想使用默认的零值怎么办？  
1) 你可以提供其他默认值，如在 `Vector2d` 中所示（见第（3）行）。  
（如果字段有默认值，可以使用 := 符号推断其类型。）  
2) 你可以使用 --- 留空字段，如在 `Vector2un` 中所示（见第（4）行）。  
3) 或者你可以混合使用默认值和未初始化值，如在 `Vector3un` 中所示。

## 12.3 嵌套结构体  
Person 中的 location 字段本身是一个 Vector2 结构体，这就是为什么它被称为 **嵌套结构体**：一个包含在另一个结构体中的结构体。请注意如何通过使用 . 表示法“深入”访问和更改嵌套结构体的字段，例如：`bob.location.x`  
（但也可以参见 § 12.7 了解如何缩短这种表示法。）

以下是两个嵌套结构体的例子：

```jai
Node :: struct {           
    value: int = 0;
}

Super_Node :: struct {      
    node_a: Node;
    node_b: Node;
}

Broadcaster :: struct {
    subscriptions: [..]Subscription;
    
    Subscription :: struct {
        subscriber: *void;
        callback: (*void, *Event) -> ();
    }
}
```
## 12.4 结构体字面量
查看行 (0)、(7) 和 (8)：print 知道如何打印结构体，结果形式为：`{field_value1, ..., field_valuen}`，例如 {"Robert", 42, {64.139999, -21.92}}。打印结构体可以正常工作，即使对于嵌套结构体也是如此。

`print` 还可以使用 `formatStruct` 过程，这为打印结构体提供了额外的功能（见行 (10)）。

这表明有一种更简单的方式来创建名为 **结构体字面量** 的结构体变量。而不是先声明它，再为每个字段赋值，你可以直接这样做：  
```jai
vec2 := Vector2.{2.0, 6.28}; 
bob2 := Person.{"Robert", 42, Vector2.{64.139999, -21.92}}; 
```
`Struct_Name.` 前缀用于告知编译器此处定义的是哪种结构体类型。请注意，在结构体字面量中提供的所有值必须是常量，不能使用变量。结构体字面量只能使用编译期常量值。

在结构体字面量中，你也可以命名字段，如 `field = value`。这允许你以不同的顺序提供值，并且具有默认值的字段不需要特别指定。

这里有一种简单的方法将结构体（包括匿名结构体）重置为其默认值：`john_doe := Person.{};`

**练习：**
创建一个 Super_Node 结构体变量，其值为 42 和 108；使用长格式和字面量表示法（参见 *making_struct.jai*）
## 12.5 在堆上创建结构体
查看代码示例 *12.2_struct_heap.jai*:

```jai
#import "Basic";

Person :: struct {
    name            : string;
    age             : int;
}

main :: () {
    bob := New(Person);            // (1)
    print("%\n", type_of(bob));    // (2) => *Person
    defer free(bob);               // (5A)

    bob.name = "Robert";           
    bob.age = 42;
    print("%\n", bob);             // (3) => 2d1_e8d2_c100
    print("%\n", << bob);          // (4) => {"Robert", 42}

    ps := New(Person);
    defer free(ps);                // (5B)
    << ps = .{"Jim", 67};          // (5C)
    print("%\n", << ps);           // => {"Jim", 67}
}
```
在行 (1) 中我们使用 New 来在堆上创建我们的结构体变量。行 (2) 表示变量现在是一个指向堆中某个位置的指针，类型为 *Person。这就是为什么在行 (3) 中打印的是地址。要打印出值，现在必须解引用 << 变量，见行 (4)。  
此外，由于分配是在堆上进行的，记得使用 `free` 来释放内存，如行 (5A) 和 (5B) 所示，Jai 在你忘记时不会发出警告！结构体字面量记法可以像 (5C) 那样使用，但我们必须解引用因为它是一个指针。

为什么要在堆上使用结构体？  
栈的大小是有限的。如果你的程序需要大量结构体，最好使用堆。但为了更快的内存管理：尽可能将结构体按值存储（即在栈上）。

> 模块 _Basic_ 还包含一个过程 `Dynamic_New`，它类似于 New，但可以在编译期不知道类型时使用：
```
z := Dynamic_New(T);  
defer free(z);
```

## 12.6 递归结构体
递归结构体是指其一个（或多个）字段是自身类型的结构体。这必须是一个指向该类型的指针，见 § 12.6.4。递归结构体可用于构建更复杂的 数据结构，如链表和树。

### 12.6.1 链表
在代码示例 *12.3_linked_list.jai* 中，我们看到了如何构建一个简单的链表，其中每个节点有一个 'payload' 字段 `data`，以及一个 `next` 字段指向下一个节点：

```jai
#import "Basic";

LinkedList :: struct {
    data: s64; 
    next:  *LinkedList;
}

main :: () {
    lst := New(LinkedList); // lst 是类型 *LinkedList
    lst.data = 0;

    a :=  New(LinkedList);  // a 是类型 *LinkedList
    a.data = 12;
    lst.next = a;
    
    b  := New(LinkedList);
    b.data = 24;
    a.next = b;
    
    c  := New(LinkedList);
    c.data = 36;
    b.next = c;

    c.next = null; // 当前链表结束于此

    print("Our list is: %\n", lst); // => Our list is: 1e0_7637_0080        
    print("Our << list is: %\n", << lst); 
    // => Our << list is: {0, 1e0_7637_0090}

    print("List data is % -> % -> % -> % \n", lst.data, a.data, b.data, c.data); 
    // => List data is 0 -> 12 -> 24 -> 36

    // 释放内存:
    free(a); free(b); free(c); free(lst);
}
```
### 12.6.2 双向链表
这可以定义为：

```jai
LinkedList :: struct {  
    first: *Node; 
    last:  *Node;
}

Node :: struct {        
    value:  s64;
    prev: *Node;
    next: *Node;
}
```

### 12.6.3 树
我们可以定义一个树数据结构如下：

```jai
Tree :: struct {
  data: int;
  left: *Tree;
  right: *Tree;
}
```

之后我们会看到（§ 26.6-7）如何逐个节点地读取/打印/处理此类结构体。

### 12.6.4 循环依赖
包含以下结构体定义的程序：
```jai
Node :: struct {
    owned_a: Node;
    owned_b: Node;
    value: int = 0;
}
```

会给出编译错误：  
`错误：程序中包含循环依赖。  

循环：
  [0] 'owned_a' 的声明 (d:/Jai/testing/test.jai:4)
      依赖于 [1]
  [1] Node (d:/Jai/testing/test.jai:3)
      依赖于 [0]
`
使用指针来消除该错误：
```jai
Node :: struct {
    owned_a: *Node;
    owned_b: *Node;
    value: int = 0;
}
```
## 12.7 结构体命名空间
如果能够不用加上结构体变量名就使用结构体的字段，那会很方便吗？这是可能的！一个结构体定义了一个**命名空间**，你可以使用**using**关键字在局部创建该命名空间，以实现内存智能的组合。这样你就不再需要使用变量名了。

参见*12.4_using.jai*:
```jai
#import "Basic";

Person :: struct {
    name: string;
}

Patient :: struct {
    using pe: Person;      // (1)
    disease: string;   
}

main :: () {
    pat1 : Patient;        // (1B)
    // pat1.pe.name = "Johnson"; // 可以简写为:
    pat1.name = "Johnson"; // (2)
    pat1.disease = "Bronchitis";
    print("Patient is: %\n", pat1); // => Patient is: {{"Johnson"}, "Bronchitis"}

    using pat1;            // (3)
    // using pat1: Patient;  // (4)
    print("Patient has name: %\n", name); // => Patient has name: Johnson
}
```
第(1)行告诉我们Patient可以使用Person的命名空间。这就是为什么在第(2)行（我们通常会写pat1.pe.name）不需要使用Person就可以访问`name`字段的原因。第(3)行显示我们甚至可以将`pat1`用作一个命名空间。  
**using**关键字允许你导入命名空间，就像我们导入枚举一样。这里的`pe`不是关键字，可以替换为任何其他词，例如`using person: Person`。
而不是声明(1B)，我们也可以写第(4)行，这样就可以在不写pat1.field的情况下使用pat1的字段，只需写field。
**using**允许我们引用一个包含结构体的成员，而无需引用该结构体。它允许你将一个结构体的成员变量引入另一个结构体（如同子类但没有方法/重写）或一个过程（如同方法，参见§ 12.16）的范围中。  
这模拟了一种_继承_：Patient就像一个Person的子类型。  
Jai使用_组合_而不是继承，并可以直接引用'父'结构体的字段。Jai没有类和继承，但正如我们在这里看到的：一等公民的组合就像继承一样！
**优先使用组合而非继承。**

（参见§ 23B以获得更完整的示例）

参见此[关于面向对象编程的讨论](https://en.wikipedia.org/wiki/Entity%E2%80%93component%E2%80%93system)

> 在包含许多结构体的大程序中，`using`可能会导致字段名冲突。为了避免这种情况，可以使用`except`修饰符来避免这些字段名：  
> `using,except(length) position: Vector3_With_Length;`   
> 作为完全相反的情况，`only`修饰符只导入其列表中的名称：`using,only(w, y) orientation: Quaternion;`  
> `using,map(proc)`可用于将重复的名称映射到其他名称。
> （参见how_to/044）
## 12.8 #as 指令
如果我们想要使用 §12.7 中的 `using` 的功能，并且能够将结构体子类型变量隐式转换为结构体父类型变量，这可以通过 **#as** 指令实现：

参见 *12.6_#using_as.jai*：

```jai
#import "Basic";

Person :: struct {
    name: string;
}

Patient :: struct {     // (1)
    using as: Person;
    disease: string;   
}

Employee :: struct {    // (2)
    using #as p: Person;
    profession: string;
}

// 示例 2:
Number :: struct {      // (5)
  #as i: int;
  f: float = 3.14;
}

function :: (i: int) {
  print("i is %\n", i);
}

main :: () {
    pat1 : Patient;  
    pat1.name = "Johnson"; 
   
    emp1: Employee;
    emp1.name = "Gates";
    emp1.profession = "software engineer";
    print("%\n", emp1); // => {{"Gates"}, "software engineer"}

    p1: Person;
    // p1 = pat1;     // (3) 错误：类型不匹配：不兼容的结构体（期望 'Person'，给出 'Patient'）。
    p1 = emp1;
    print("%\n", p1); // (4) => {"Gates"}

    // 示例 2:
    num := Number.{42, 3.1415};
    print("num is %\n", num); // => num is {42, 3.1415}
    function(num); // (6 )=> i is 42
}
```

在这个例子中我们有之前定义的 Patient 子类型，但在第 (1) 行中定义了一个使用 #as 的 Employee 子类型：`using #as p: Person;`  
我们在比较第 (3) 行和第 (4) 行时可以看到区别：
- 在 (3) 中我们尝试将 Patient 赋值给 Person 变量，这会报错！
- 在 (4) 中我们将 Employee 赋值给 Person 变量，这可以工作，但显然只保留了 p1 中的 `name`。

所以 #as 表示我们可以将子类型隐式转换为父类型！  
这意味着 Employee 实际上是一个 **子类**，而 Patient 不是！
(`using #as p: Person;` 也可以写成：`#as using p: Person;` )

示例 2 展示了 #as 的另一种使用方式。在这里，#as 表示结构体可以隐式转换为其成员 `i`，并在第 (6) 行中，`num` 被作为 int 传递给函数。
多个字段可以前缀 #as。

以下是一个如何开始构建游戏实体系统的示例：  
参见 *12.12_#as_using_entities.jai*：
```jai
#import "Basic";

Entity :: struct {
    type: Type;
    x, y: float;
}

Player :: struct {
    using #as base: Entity;
    player_index: int;
}

main :: () {
    entities: [..] *Entity;
    p := New(Player);
    p.type = Player;
    p.player_index = 1;
    array_add(*entities, p);

    for entities {
        if it.type == Player {
            player := cast(*Player) it;
            print("%\n", p.player_index); // => 1
        }
    }   
}
```

#as 也在 §16.2 讨论的 Type_Info_ 类型中使用。

**练习**  
声明一个 Point3D 结构体，包含 3 个 float 坐标 x、y 和 z。
创建一个类型为 Point2D 的 pnt 变量，将其初始化为结构字面量。然后在不写 pnt.x 等的情况下输出坐标（参见 exercises/12/using.jai）。
## 12.9 使用结构体命名空间实现更好的存储管理
假设我们的应用程序使用了一个名为 Entity 的结构体，其中一些字段被频繁使用，而其余字段则使用得较少。我们可以将那些经常需要的字段放在一个名为 Entity_Hot 的结构体中，并将其存储在栈上。而较少使用的字段则可以放在一个名为 Entity_Cold 的结构体中，并在堆上分配。  
我们的 Entity 结构体现在可以由指向这两个部分的指针组成，如下所示：

```jai
Entity_Hot :: struct {
    // 最常用的字段，存储在栈上
}

Entity_Cold :: struct {
    // 使用较少的字段，存储在堆上
}

Entity :: struct {
    using hot:  *Entity_Hot;
    using cold: *Entity_Cold;
}
```

现在字段甚至可以根据目标平台在 Hot 和 Cold 之间切换，而无需更改代码！

## 12.10 指向结构体的指针
参见 *12.5_pointer_to_struct.jai*:

```jai
#import "Basic";
#import "Math";

Person :: struct {
    name            : string;
    age             : int;
    location        : Vector2;
}

main :: () {
    bob := Person.{"Robert", 42, Vector2.{64.139999, -21.92}};
    rob := *bob;        // (1)
    print("rob is %\n", rob);   // => rob is 8d_425b_fe20
    print("The type of rob is %\n", type_of(rob)); // => The type of rob is *Person
    print("The value rob points to is %\n", << rob); 
    // => The value rob points to is {"Robert", 42, {64.139999, -21.92}}

    // 第二个示例：
    Entity :: struct {
        serial_number: int;
    }

    e: Entity;              // e 是类型为 Entity 的变量
    e.serial_number = 0349825645;
//    ptr: *Entity;           // (3) ptr 是指向 Entity 结构体的指针 - 声明
//    ptr = *e;               // (4) ptr 是指向 e 的指针 - 初始化
    // 更短的写法：
    ptr := *e;                // (5)
    print("e's value is: %\n", << ptr); // => e's value is: {349825645}
}
```

在 (1) 行中，我们看到如何创建一个指向结构体变量的指针变量 rob。它的类型是 *Person。  
在第二个示例中，我们注意到结构体也可以在局部作用域中声明。  
指向结构体的指针的简短定义：`ptr := *e;`  
可以分为：    
    `ptr: *Entity;`  // 声明  
    `ptr = *e;`      // 赋值
## 12.11 结构体对齐
通过将结构体的某些成员字段对齐到 64 字节，可以在 64 位系统上实现内存分配的缓存对齐。这也可以用于全局变量。  
**#align** 指令负责将结构体成员字段相对于结构体起始位置进行对齐。如果起始位置是 64 字节对齐的，并且一个成员字段有 #align 64，则该字段也将是 64 字节对齐的。#align 32 和 #align 16 也是如此。它同样适用于栈上的声明。  
结构体的起始位置必须正确地进行 #align 对齐，否则无法正常工作。  
这可以提高内存效率，并减少对缓存敏感的数据结构的缓存缺失。当你想要进行 SIMD（见 § 28）或需要更大对齐的结构时使用它。  
它在以下示例中使用：

见 *12.7_struct_align.jai*:
```jai
#import "Basic";

Accumulator :: struct {
  accumulation: [2][256] s16 #align 64;         // (1)
  computedAccumulation: s32;
} #no_padding                                   // (1C)

Object :: struct {member: int #align 64; }      // (1B)
global_var: [100] int #align 64;                // (2) 

main :: () {
    assert(cast(int)(*global_var) % 64 == 0);   // (3)
    object := New(Object);                      // (4)
    assert(cast(int)(object) % 64 == 0);        // (4B)
    free(object);

    big : [16] u8 #align 64;
    big[0] = 10;
    big[1] = 20;
    print("size = %, value = %\n", size_of(type_of(big)), formatInt(big[0], base = 2));
    // => size = 16, value = 1010
}
```

在第 (1) 和 (2) 行中，`Accumulator.accumulation` 字段和 `global_var` 是 64 字节缓存对齐的。第 (3) 行显示了 `global_var` 的地址确实能被 64 整除。像 (1B) 中定义的结构体实例也是 64 字节对齐的，见 (4B)。  
`#align` 通常与 **#no_padding** 指令一起使用，如 (1C) 所示，表示不添加额外的空字节以对齐到字大小（这似乎只有在每个成员都添加了 **#align 1** 时才有效）。  
（关于填充的详细解释，请参见 [C 中的结构体填充](https://www.javatpoint.com/structure-padding-in-c)）
## 12.12 使用 using 使内模块中的定义可见
创建一个名为 TestInside 的模块，内容如下：
```
Struct1 :: struct {
    number: int;
}
```
（你可以通过在 c:\jai\modules 或 d:\jai\The_Way_To_Jai\my_modules 中创建 TestInside.jai 文件，并使用 -import_dir "d:\jai\The_Way_To_Jai\my_modules" 编译来实现此操作。）

同时创建一个名为 TestScope 的模块，内容如下：
```
#import "TestInside";
```

现在创建一个名为 `12.8_inner_module_test.jai` 的文件，内容如下：
```jai
#import "Basic";
#import "TestScope";

main :: () {
    s1 := Struct1.{number = 42}; 
    print("%", s1);     // => {42}
}
```

使用以下命令编译 `12.8_inner_module_test.jai`：  
`jai 12.8_inner_module_test.jai -import_dir d:\jai\The_Way_To_Jai\my_modules"`  
这会得到错误 `Error: Undeclared identifier 'Str'`。原因是 Struct1 的定义进入了模块 TestScope 的 #scope_module 中，并且在我们的程序中不可见。  

如果你想让 `Struct1` 在程序中可见，将 TestScope 的内容更改为：  
```
using TestInside :: #import "TestInside"; 
```

这样我们就可以创建 Struct1 的实例 s1，并打印其值 {42}。

## 12.13 结构体参数
参见 *12.9_struct_parameters.jai*
```jai
#import "Basic";

OUTER_VALUE :: 5;
    
A_Struct :: struct (param := "Hello") {  // (1)
    x := OUTER_VALUE;
    y := param;
}               

main :: () {
    a: A_Struct;
    print("a is: %\n", a); // => a is: {5, "Hello"}
    print("a.x is: %\n", a.x); // => a.x is: 5
    print("a.param is: %\n", a.param); // => a.param is: "Hello"
    // print("a.OUTER_VALUE is: %\n", a.OUTER_VALUE);  
    // Error: 'OUTER_VALUE' is not a member of A_Struct.

    b: A_Struct(param = "Sailor!");  // (2)
    print("b is: %\n", b); // => b is: {5, "Sailor!"}
}
```

如你在行 (1) 中所见，结构体可以接受一个或多个参数，甚至带有默认值。它们用于设置某些成员字段。
行 (2) 显示了我们可以在实例化结构体时为参数提供另一个值。
结构体还可以使用外部常量值。

如果我们传递 Type 作为参数会怎样？
### 12.13.1 类型为 Type 的结构体参数
（示例取自 how_to/160_type_restrictions）  

参见 *12.10_struct_parameters_type.jai*
```jai
#import "Basic";

Entity :: struct (Payload: Type) {           // (1)
    payload: Payload;
}

proc :: (x: Entity) {                        // (3) 
    print("type_of(x) is %\n", type_of(x));  // (4)
    // => type_of(x) is Entity(Payload=(匿名结构体))
    print("x is %\n", x);
    // => x is {{"Volodimir", false}}
}
    
main :: () {
    thing: Entity(struct {name := "Volodimir"; typos := false;});  // (2) 
    proc(thing);
}
```

在行 (1) 中我们定义了一个带有 Type 参数的结构体：  
`Entity :: struct (Payload: Type)`
在行 (2) 中，我们创建了一个 Payload 为匿名结构体的 Entity 实例。这在 `proc` 中打印 x 的类型时得到确认。  
`proc` 也可以接受多种类型的参数，这是一个多态的早期示例，我们将在 § 22 中深入探讨。

## 12.15 匿名结构体
一个 **匿名结构体** 可以如下定义：
```jai
struct {
     x: int;
     y: int;
     z: int;
}
```
（参见 § 12.13.1 中的使用示例）

以下是使用匿名结构体的一个示例：  
参见 *12.13_anonymous struct.jai*:
```jai
#import "Basic";

state: struct {             // (1)
    a, b: int;
};

variable := struct {
  x: int;
  y: int;
  z: int;
}

Vector3 :: struct {             // (2)
  union {
    struct { x, y, z: float; }
    struct { r, g, b: float; }
    struct { s, t   : float; }
  }
}

main :: () {
    some_function :: () {
        state.a = 4;
    }

    some_function();
    print("state is: % - %", state.a, state.b); // => state is: 4 - 0
    print("variable is: %", variable); // => variable is: u64
}
```
行 (1) 中定义的 `state` 不是一个真正的结构体，因为它没有使用 :: 定义为常量。
这在只有一份数据拷贝或创建混合匿名联合体和结构体的复杂数据结构时可能很有用（参见行 (2)）。

## 12.16 成员过程
与 C++、Java 或任何其他面向对象语言中的类不同，Jai 中的结构体没有与之关联的成员函数。不存在函数“属于”某个特定结构体对象或其他数据类型的概念。函数可以在结构体中声明，但这些函数只是将结构体用作命名空间。因此，其使用并不推荐。

以下示例展示了可能实现的内容：   
参见 *12.14_member_procs.jai*:
```jai
#import "Basic";

Obj :: struct {
  x: int;
  set_x :: (obj: *Obj, x: int) {
    obj.x = x;
  }
}

main :: () {
    o: Obj;
    // o.set_x(100); // 不允许：错误：参数不足：需要 2 个，但只提供了 1 个
    Obj.set_x(*o, 100);
    print("o is %", o); // => o is {100}
    set_x(*o, 42);
    print("o is %\n", o); // => o is {42}
}
```