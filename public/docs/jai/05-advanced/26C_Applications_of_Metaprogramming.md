---
title: 26C Applications of Metaprogramming
section: 进阶特性
---

# 26C 元编程的应用


## 26.10 SOA（数组结构）
SOA 是一种特殊的数据显示设计，它使内存使用更快，从而提升性能。
它通过 `#insert` 在编译期执行。这种机制会自动在 SOA（数组结构）和 AOS（结构数组）之间进行转换，而不会破坏支持代码。这意味着完全不同的内存访问模式，并且允许通过少量代码修改快速更改数据布局。

### 26.10.1 数据导向设计
Jai 提供了对数据导向开发的内置支持：它是一种用于快速内存支持的高级语言。良好的内存布局非常重要，因为如果布局不佳，将导致过多的内存缓存未命中和大量的分配器开销。此外，游戏主机和移动设备通常具有更严格的内存限制。Jai 帮助你以你想要的方式在内存中设置数据，而不会损失效率或高级表达能力。
### 26.10.2 使用 #insert 创建 SOA 结构体
对于某些数组，通过改变数据的顺序可以显著提升缓存性能。C++ 鼓励使用结构体数组（AOS），但大多数 CPU 在数据以结构体数组（SOA）形式排列时运行得更快。面向对象语言倾向于使用 AOS，但一个数据导向语言应该使将数据以 SOA 格式排列变得容易。
在 SOA 中，数组在内存中是连续的，其成员值也是连续的，而不是分散在堆中。

例如：更新一组数组通常按坐标进行，首先所有 x 坐标，然后是 y 坐标等。因为在 SOA 结构中，所有向量坐标在内存中彼此相邻，因此对它们的更新非常快速。这与 AOS 结构形成对比，在 AOS 结构中，更新时需要不断跳转内存。

> 这里有两种不同的数据存储方式：
> 结构体数组（AOS）：一个对象列表（如海军），对象依次存储。
> 数组结构（SOA）：一个包含字段列表的对象，因此相似的字段被一起存储。
> 
此文章在以下文章中得到了精彩解释 [SOA vs AOS](https://www.shamusyoung.com/twentysidedtale/?p=48683)，这是关于游戏编程的一系列精彩文章的一部分。

假设我们的程序使用 `Vec3 :: { x: float, y: float, z: float }`（定义在模块 _Math_ 中）。
一个使用 Vec3 的 AOS 会是 `[vec31, vec32, vec33, vec34, vec35]`，其中 vec31: Vec3，依此类推，所以基本上是：`[{x1, y1, z1}, {x2, y2, z2}, {x3, y3, z3}, {x4, y4, z4}, {x5, y5, z5}]`  

一个 SOA 的 Vec3 结构体会是：  
```jai
    SOA_Vec3 :: struct {
       x: [5] float;
       y: [5] float;
       z: [5] float;
     }
```
在 SOA 配置中，访问所有 x 值等会更快得多。

现在我们讨论 Jai 中如何通过 #insert 实现 SOA 的一个示例，作为多态结构体。

参见 *26.10_soa.jai*:
```jai
#import "Basic";

Person :: struct {                      // (1)
  name: string;
  age: int;
  is_cool: bool;
}

SOA :: struct(T: Type, count: int) {    // (2)
  #insert -> string {                   // (3)
    builder: String_Builder;            // (4)
    defer free_buffers(*builder);
    t_info := type_info(T);             // (5)
    for fields: t_info.members {        // (6)
      print_to_builder(*builder, "  %1: [%2] type_of(T.%1);\n", fields.name, count);  // (7)
    }
    result := builder_to_string(*builder);  // (8)
    return result;
  }
}

main :: () {
  soa_person: SOA(Person, 5);       // (9)
  print("soa_person is: %\n", soa_person);
  for i: 0..soa_person.count-1 {    // (10)
    print("Person[%]: name= %, age= %, is_cool= %\n", i, soa_person.name[i], 
    soa_person.age[i], soa_person.is_cool[i]);
  } // => see in /* */ after program
  print("soa_person is: %\n", soa_person);
  // => soa_person is: {["", "", "", "", ""], [0, 0, 0, 0, 0], [false, false, false, false, false]}

  // an aos example:
  // if you do: arrp := Person.[p1, p2, p3, p4, p5] , with for example: p1 := Person.{"Ivo", 66, true};
  // => Error: Attempt to use a non-literal element inside an array literal! (At index 4.)
  arrp := Person.[Person.{"Ivo", 66, true}, Person.{"Dolf", 42, false}, Person.{"Laura", 28, true}, 
                Person.{"Gabriel", 30, true}, Person.{"Denise", 63, false}];   // (11)
  // how to transform aos to soa: arrp --> soa_person
  for arrp {       // (12)
    soa_person.name[it_index] = it.name;
    soa_person.age[it_index] = it.age;
    soa_person.is_cool[it_index] = it.is_cool;
  }
  print("soa_person is: %", soa_person);  
  // => soa_person is: {["Ivo", "Dolf", "Laura", "Gabriel", "Denise"], [66, 42, 28, 30, 63], 
  //                    [true, false, true, true, false]}
}

/*
Person[0]: name= , age= 0, is_cool= false
Person[1]: name= , age= 0, is_cool= false
Person[2]: name= , age= 0, is_cool= false
Person[3]: name= , age= 0, is_cool= false
Person[4]: name= , age= 0, is_cool= false
*/
```
在第(1)行我们有一个 Person 结构体定义，在第(2)行我们有**SOA结构体**的定义。它接受一个多态类型 T，以及一个整数 count，表示对象的数量。  
第(3)行的 #insert 开始构建一个字符串：`#insert -> string { // building string }`  
第(4)行我们定义了一个字符串构建器，用于构建我们的字符串（我们立即处理其内存释放）。  
第(5)行我们从类型 T 中提取 type_info（参见 § 15.5）。然后我们遍历其所有成员字段（第(6)行），并使用 print_to_builder（参见 § 19.5）将信息序列化为结构体定义。  
在第(8)行我们从构建器中获取字符串，并将其作为 SOA 结构体返回。

这在第(9)行被调用：`soa_person: SOA(Person, 5);`  
其中新的 SOA 类型以 T 等于类型 Person，count 等于 5 构造，并如通过 for 循环打印所示进行零初始化。  
`soa_person` 内部看起来像这样：
```
    soa_person {
        name[5];
        age[5];
        is_cool[5];
    }
```
**如何将 AOS 转换为 SOA？**  
第(11)行我们定义了一个 Person 对象数组。第(12)行显示只需要对 AOS 进行简单的 for 循环即可将数据转移到 SOA。

在 § 27.2 中我们将这个例子扩展为从 .csv 文件读取 Person 数据。

> 其他参考资料（YouTube 视频）：  
    • Noel Llopis: 数据导向设计  
    • Chandler Carruth: 算法效率，数据结构性能  
    • Mike Acton: C++ 中的数据导向设计
## 26.11 如何在元编程步骤后获取生成的源文件？
通过 #insert 生成的源代码可以从隐藏的 _.build_ 文件夹中获取。例如：程序 26.10_soa.jai 在 .build 中生成一个名为 `.added_strings_w2.jai` 的额外源文件，其内容如下：
```jai
// 工作区: 目标程序
//
// #insert 文本。生成自 d:/Jai/The_Way_to_Jai/examples/26/26.10_soa.jai:10.
//
  name: [5] type_of(T.name);
  age: [5] type_of(T.age);
  is_cool: [5] type_of(T.is_cool);
```

此处提到的第(10)行是这行：#insert -> string。

## 26.12 如何获取一段代码的节点树信息？
在 § 26.4.5 中我们看到 #code 可以将一段代码转换为类型为 Code 的对象。另一种方法是调用 `code_of` 过程对一段代码进行处理。有关 code_of 的一些示例，可以查看 jai/examples/here_string_detector.jai 和 self_inspect.jai
### 26.12.1 compiler_get_nodes 过程
辅助过程 `compiler_get_nodes` 可以接收 `#code` 或 `code_of` 的结果，并从中获取 AST 节点：
```
compiler_get_nodes :: (code: Code) -> (root: *Code_Node, expressions: [] *Code_Node) #compiler;
```

(`Code_Node` 是在模块 _Compiler_ 中定义的结构体)  
在下面的程序中，我们分析语句 `code :: #code a := Vector3.{1,2,3};` 的节点：

查看 *26.11_code_nodes.jai*:
```jai
# import "Basic";
# import "Compiler";
# import "Program_Print";                   // (1)

code :: #code a := Vector3.{1,2,3};

#run {
    builder: String_Builder;
    root, exprs := compiler_get_nodes(code);  // (2)
    print_expression(*builder, root);         // (3)
    s := builder_to_string(*builder);
    print("The code is: %\n", s);
    print("Here are the types of all expressions in this syntax tree:\n");
    for expr, i: exprs {                      // (4)
        print("[%] % %\n", i, expr.kind, expr.node_flags);
    }
}

main :: () {}

/* => 在编译期
The code is: a := Vector3.{1, 2, 3}
Here are the types of all expressions in this syntax tree:
[0] IDENT 0
[1] TYPE_INSTANTIATION 0
[2] LITERAL 0
[3] LITERAL 0
[4] LITERAL 0
[5] LITERAL 0
[6] DECLARATION ALLOWED_BY_CONTEXT
*/
```

要打印出节点，我们需要导入模块 _Program_Print_（第 (1) 行）。我们在第 (2) 行上对我们的代码语句调用 `compiler_get_nodes`，以获取根节点和 exprs。`print_expression` 将代码打印到 String Builder 中（第 (3) 行）。  
在第 (4) 行中，我们现在可以遍历 `exprs` 来显示每个子表达式的 `kind` 以及它们的 `node_flags`（如果有）。

`compiler_get_nodes` 将 Code 转换为语法树（AST）。正如我们在第 (2) 行中看到的，它返回两个值：  
- 第一个是 Code 的根表达式，你可以递归地进行导航。  
- 第二个是一个包含所有层级上所有表达式的扁平数组，就像你在 Code_Type_Checked 消息中的元编程中得到的一样。这使得无需进行递归树导航，即可轻松遍历所有表达式以查找所需内容。
### 26.12.2 在编译期修改代码的 AST
这个例子来自 forrestthewoods 的文章：[Learning Jai via Advent of Code](https://www.forrestthewoods.com/blog/learning-jai-via-advent-of-code/)。它进一步基于练习 'changer_macro1.jai'，因此你可能想先尝试那个练习。

我们在 § 26.12.1 中看到，在编译期，代码可以被转换为抽象语法树节点，进行操作，然后再转换回来。
与其仅仅在编译期插入代码，不如也修改它！

查看 *26.36_changing_ast.jai*:
```jai
#import "Basic";
#import "Compiler";

factorial :: (x: int) -> int {
  if x <= 1 return 1;
  return x * factorial(x-1);
}
    
comptime_modify :: (code: Code) -> Code {
  root, expressions := compiler_get_nodes(code);  // (1)
  
  for expr : expressions {                        // (2)
    if expr.kind == .LITERAL {                    // (3)
      literal := cast(*Code_Literal) expr;
      if literal.value_type == .NUMBER {
        fac := factorial(literal._s64); // 计算阶乘
        literal._s64 *= fac;                      // (4)
      }
    }
  }
  modified : Code = compiler_get_code(root);      // (5)
  return modified;
}

// 修改并复制代码
do_stuff :: (code: Code) #expand {
  new_code :: #run comptime_modify(code);
  
  #insert new_code;
  #insert new_code;
  #insert new_code;
  #insert new_code;
}

x := 3;

main :: () {
    c :: #code { x *= 3; };
    do_stuff(c);

    // 输出 3*18*18*18*18 = 314,928
    print("%\n", x); // => 314928
}
```

我们再次将代码 `x *= 3` 作为参数提交给 `do_stuff` 宏，该宏会插入四次。但现在我们在插入前修改了 `code` 为 `new_code`：  
`new_code :: #run comptime_modify(code);`  
`comptime_modify` 是我们要在编译期 #run 的过程，它接受 Code 并返回 Code。

在第 (1) 行，我们对 `code` 调用 `compiler_get_nodes`。  
我们知道它会将代码转换为 AST 节点。然后在第 (2) 行，我们将遍历这个 AST 树。我们在第 (3) 行只查找字面值，并将其限定为数字。

我们将数字字面值乘以它们的阶乘（在我们的示例中，这只是一个字面值 3）。  
我们在第 (4) 行执行此操作：  
3 变为 3*factorial(3)，即 3*6 = 18，  
从而有效地修改了节点本身。  
这已经改变了 AST `root` 的数据。现在我们必须将修改后的 AST 节点转换回 Code，这通过 `compiler_get_code` 过程完成。

总结一下，在这个例子中我们：
* 声明了代码 x *= 3；
* 在编译期修改了编译器解析的 AST 为 x *= 18；
* 插入了四次 x *= 18；
所有这些都仅使用纯 Jai 代码完成！

以下是一个搜索代码中的字符串字面值、（可能）修改它们，并使用 `compiler_get_code` 过程将更改写回的代码片段：
```jai
root, expressions := compiler_get_nodes(code);
for expressions {
    if it.kind != .LITERAL continue;  
    literal := cast(*Code_Literal) it;
    if literal.value_type != .STRING continue;  
    // 对 literal._string 进行操作
    // literal._string = ...
}
modified := compiler_get_code(root);
```
（一个例子可以在 how_to/630，第二个例子中找到）
## 26.13 #type 指令和类型变体
该指令告诉编译器接下来的语法是一个类型字面量，用于定义过程类型和变体类型。变体类型类似于别名类型（见 § 9.1），但在类型转换行为上有所不同。

下面是一个简单的例子：  
参见 *26.38_proc_type_pointer.jai*:
```jai
#import "Basic";

main :: () {
    my_proc :: (v: int) -> int { return v + 5; }
    my_proc_type :: #type (int) -> int;        // (1)
    assert(type_of(my_proc) == my_proc_type);  // (1B)

    an_int : int = 42;
    a_proc_ptr : my_proc_type = my_proc;       // (2)
    another_int := a_proc_ptr(an_int);         // (3)
    print("%", another_int); // => 47
}
```
`my_proc_type` 是 `my_proc` 的类型，如 (1) 所示，并由 (1B) 中的断言确认。有了这个类型，我们可以定义一个过程指针（(2)），它可以用来调用该过程（(3)）。

下面是一个更复杂的例子，用于与 C 代码交互：  
```jai
IL_LoggingLevel :: u16;
IL_Logger_Callback :: #type (level: IL_LoggingLevel, text: *u8, ctx: *void) -> void #c_call;
```
上面的代码将过程 `IL_Logger_Callback` 定义为具有给定签名的类型的过程。

#type 对于解决歧义的类型语法很有用，例如下面的声明无法编译：`proctest: Type : (s32) -> s32;`  
但添加 #type 后就可以编译：     
`proctest: Type : #type (s32) -> s32;`
  
它还可以用于定义 **类型变体**，如下面的例子所示，语法为 `#type,distinct` 或 `#type,isa`：

参见 *26.21_type_variants.jai*:
```jai
#import "Basic";
#import "Math";

Handle       :: #type,distinct u32;     // (1)
Filename     :: #type,isa string;       // (2A)
Velocity3    :: #type,isa Vector3;      // (2B)

main :: () {
    a: Handle = 5;      // (3)
    print("Math on a yields: %\n", 3 * a + 2);  // => Math on a yields: 17
    b: u32 = 42;
    // a = b;           // (3B) 错误：类型不匹配。所需类型：Handle；给出类型：u32。
    a = cast(Handle) b; // (3C) 
    a = xx (b + 1);     // (3D) 

    hi := type_info(Handle);
    print("%\n", hi);                    // (4) => Type
    ti := cast(*Type_Info) Handle;
    print("%\n", ti.type);               // (5) => VARIANT
    print("hi is %\n", <<hi.variant_of); // (5B) => hi is {INTEGER, 4}

    fn: Filename = "/home/var/usr/etc/dev/cake";
    f := type_info(Filename);
    print("f is %\n", <<f.variant_of); // (6) => f is {STRING, 16}

    va: Velocity3 = .{1,2,3};
    print("va has type %\n", type_of(va));  // => va has type Velocity3
    g := type_info(Velocity3);
    print("g is %\n", <<g.variant_of); // (7) => g is {STRUCT, 12}
}
```

(1) 定义了一个 distinct 类型变体 Handle，它是一个 u32，但与它不同。你可以在类型为 Handle 的变量上进行数值运算。  
尝试将 u32 变量隐式转换为 Handle 变量会失败（见 (3B)）：这是类型安全性的体现，这也是为什么它是 distinct 类型。然而，显式转换或自动转换如 (3C-D) 中所示是可行的。
Handle 的类型是 Type（见（4）），但如果我们在第（5）行深入查看，会发现它是一个 VARIANT 类型，即 Type_Info_Tag 枚举中值为 18 的项（见 § 16.2）。

isa 类型的另一种变体在第（2A-B）行中展示。这些类型会隐式转换为其 isa 类型，但具有相同 isa 类型的变体之间不会相互隐式转换。
调用 type_info()，并解引用 `variant_of` 字段可以显示底层类型和大小（第 5B、6 和 7 行）。

不同的可能性和限制在以下示例中得到了很好的说明：

参见 *26.37_type_distinction.jai*:
```jai
#import "Basic";

// cpp: using HandleA = u32;
// rust: type HandleA = u32;
HandleA :: u32;

// cpp: no equivalent
// rust: no equivalent
HandleB :: #type,distinct u32;

// 函数
do_stuff_u :: (h: u32) { /* ... */ }
do_stuff_a :: (h: HandleA) { /* ... */ }
do_stuff_b :: (h: HandleB) { /* ... */ }

main :: () {
    // 变量
    u : u32 = 7;
    a : HandleA = 42;
    b : HandleB = 1776;

    // HandleA 转换为 u32，HandleB 不转换
    // 赋值
    u = a;
    a = u;
    // a = b; // 编译错误
    // b = a; // 编译错误
    // u = b; // 编译错误
    // b = u; // 编译错误

    // 过程接受 u32，但也可接受 HandleA
    do_stuff_u(u);
    do_stuff_u(a);
    //do_stuff_u(b); // 编译错误

    // 过程接受 HandleA，但也可接受 u32
    do_stuff_a(u);
    do_stuff_a(a);
    // do_stuff_a(b); // 编译错误

    // 过程仅接受 HandleB
    // do_stuff_b(u); // 编译错误
    // do_stuff_b(a); // 编译错误
    do_stuff_b(b);
}
```
## 26.14 在编译期获取变量名
参见 *26.23_get_variable_name.jai*:
```jai
#import "Compiler";
#import "Program_Print";
#import "Basic";

get_variable_name :: (thing: int, call := #caller_code) -> string #expand {
    node := cast(*Code_Procedure_Call) compiler_get_nodes(call);
    builder: String_Builder;
    print_expression(*builder, node.arguments_unsorted[0].expression);
    return builder_to_string(*builder);
}

main :: () {
    a_constant :: 10;
    #run print("%", get_variable_name(a_constant)); // => a_constant
}
```

当 **#caller_code** 用作宏参数的默认值时，它将被设置为调用宏的程序调用的代码。  
然后可以从模块 _Compiler_ 调用 `compiler_get_nodes()` 来检查和操作此代码。`print_expression` 来自模块 _Program_Print_ 将第二个参数以字符串格式打印到字符串构建器中。  
通过这些技术，你可以在程序内部从宏中操作代码（参见 how_to/497）。  
还有 `print_type_to_builder` 过程用于将类型信息打印到字符串构建器中（参见 how_to/935）。

## 26.15 将代码转换为字符串
参见 *26.27_convert_code_string.jai*:
```jai
#import "Basic";

code_to_string :: (code: Code) -> string #expand {
  PP       :: #import "Program_Print";
  Compiler :: #import "Compiler";
  code_node := Compiler.compiler_get_nodes(code);
  builder: String_Builder;
  PP.print_expression(*builder, code_node);
  return builder_to_string(*builder, allocator=temp);
}

#run {
    code1 := #code a_constant :: 10;
    str := code_to_string(code1);
    print("This is the code: % of type: %\n", str, type_of(str) );
    // => This is the code:  a_constant :: 10 of type: string
}

main ::() {}
```

我们再次使用 compiler_get_nodes 获取 AST，然后将其打印到字符串构建器中，最后转换为字符串。
## 26.16 为结构体中的每个成员生成代码
以下示例是一个快速（非递归）的辅助函数，用于为结构体中的每个成员生成一些代码（它源自 Jai 社区维基中的 Snippets 示例并稍作修改）： 

参见 *26.29_code_struct_member.jai*:
```jai
#import "Basic";

for_each_member :: ($T: Type, format: string) -> string
{
    builder: String_Builder;
    defer free_buffers(*builder);

    struct_info := cast(*Type_Info_Struct) T;
    assert(struct_info.type == Type_Info_Tag.STRUCT);

    for struct_info.members 
    {
        if it.flags & .CONSTANT continue;
        print_to_builder(*builder, format, it.name);
    }

    return builder_to_string(*builder);
}

serialize_structure :: (s: $T, builder: *String_Builder) -> success: bool
{
    #insert #run for_each_member(T, "if !serialize(s.%1, builder) return false;\n" );  // (1)
    // %1          = 成员名称;  type_of(%1) = 成员类型
    // 以下代码将在编译前插入（参见 .build/.added_strings_w2.jai）
    // if !serialize(s.status, builder) return false;
    // if !serialize(s.health, builder) return false;
    return true;
}

serialize  :: (to_serialize: $T, builder: *String_Builder) -> success: bool { 
    print_to_builder(builder, "%-", to_serialize);
    return true; 
} 

main :: ()
{
    Player :: struct
    {
        status: u16;
        health: int;
    }
    p := Player.{7, 75};
    
    builder: String_Builder;
    defer free_buffers(*builder);

    success := serialize_structure(p, *builder);
    if !success { 
        print("Serializing error");
        exit(-1);
    }
    str := builder_to_string(*builder);
    print("The result of serializing is: '%'.\n", str);
    // => The result of serializing is: '7-75-'.
}

// .build/.added_strings_w2.jai 包含：
// Workspace: Target Program
//
// #insert text. 生成自 d:/Jai/testing/test2.jai:25.
//
/*
if !serialize(s.status, builder) return false;
if !serialize(s.health, builder) return false;
*/
```

我们希望将 (Player) 结构体的字段值存储在一个字符串中，以后可能将其写入文件。 
本例中的所有过程都是多态的。在 `serialize_structure` 中，T 变为 Player。在行 (1) 中，`for_each_member` 在编译前被调用，这会插入 2 行代码（如 .build/.added_strings_w2.jai 中所示）：
```
if !serialize(s.status, builder) return false;
if !serialize(s.health, builder) return false;
```

`for_each_member` 会检查我们是否有一个结构体，然后将字段名称替换到我们的格式字符串中，该字符串进入字符串构建器。
要编译此代码，必须存在一个名为 `serialize` 的过程，它在我们的示例中也是多态的，并将字段值写入字符串构建器。
## 26.17 类型标记联合
我们在第13.2节讨论过联合，其中我们看到联合只有一个字段，但可以存储不同类型的值。有时知道联合值当前的类型会很有用。这可以通过将联合封装在一个结构体中实现，其中包含一个字段来存储类型。

参见 *26.31_tagged_union.jai*:
```jai
#import "Basic";

Tag_Union :: struct(fields: [] string, types: []Type) {
  tag: Type;
  #insert -> string {
    builder: String_Builder;
    defer free_buffers(*builder);
    count := fields.count - 1;
    print_to_builder(*builder, "union {\n");
    for i: 0..count {
      print_to_builder(*builder, "  %1: %2;\n", fields[i], types[i]);
 
    }
    print_to_builder(*builder, "}\n");
    result := builder_to_string(*builder);
    return result;
  }
}

set :: (u: *$Tag/Tag_Union, value: $T) {        
  #insert -> string {
    count := u.fields.count - 1;
    for i: 0..count {
      if T == Tag.types[i] {
        code :: #string END
           u.tag = type_of(value);
           u.% = value;
        END
        return sprint(code, Tag.fields[i]);
      }
    }
    assert(false, "无效值: %\n", T);
    return "";
  }
}

main :: () {
    fields :: string.["int_a", "float_b", "string_c"];
    types  :: Type.[int, float, string];

    tag_union: Tag_Union(fields, types); // (1)
    print("tag_union = %\n", tag_union); // => tag_union = {(null), (union)}
    set(*tag_union, 10);                 // (2A)
    print("tag_union = %\n", tag_union); // => tag_union = {s64, (union)}
    print("tag_union.int_a = % tag_union.tag = %\n", tag_union.int_a, tag_union.tag);

    set(*tag_union, 3.14);               // (2B)
    print("tag_union = %\n", tag_union); // => tag_union = {float32, (union)}
    print("tag_union.float_b = % tag_union.tag = %\n", tag_union.float_b, tag_union.tag);

    set(*tag_union, "James Bond");       // (2C)
    print("tag_union = %\n", tag_union); // => tag_union = {string, (union)}
    print("tag_union.string_c = % tag_union.tag = %\n", tag_union.string_c, tag_union.tag);

    // set(*tag_union, true);               // (2D)
    // => 断言失败: 无效值: bool
}

/*
tag_union = {s64, (union)}
tag_union.int_a = 10 tag_union.tag = s64
tag_union = {float32, (union)}
tag_union.float_b = 3.14 tag_union.tag = float32
tag_union = {string, (union)}
tag_union.string_c = James Bond tag_union.tag = string
*/
```

在上面的代码中，结构体 `Tag_Union` 包含一个字段 `tag`，用于存储当前类型，结构体参数 `fields` 的类型为 [] string，`types` 的类型为 []Type。`fields` 是可能的联合字段名称，`types` 是它们对应的类型。

结构体代码使用 `#insert -> string` 动态构建，根据结构体参数生成。你可以在 .build/.added_strings_w2.jai 中找到该代码：
```
union {
  int_a: s64;
  float_b: float32;
  string_c: string;
}
```

`tag_union` 是结构体的一个实例。在第(1)行声明时，传递了参数并构建了结构体定义。`set :: (u: *$Tag/Tag_Union, value: $T)` 过程通过提供一个值来改变实例。
其代码还使用了一个 `#insert -> string`，它会遍历联合体的字段。如果提供的值的类型与联合体类型之一匹配，该类型会被写入 `tag` 字段，值会被写入联合体的字段。集合声明中的 `/Tag_Union` 检查 $Tag 是否具有 Tag_Union 的字段（参见 § 23.6）。

在行 (2A) 中，`set` 函数被调用，传入值 10，因此 tag 变为 s64，int_a 字段变为 10；行 (2B-C) 的情况也是如此。
如果提供的值的类型不在类型数组中，我们会得到一个编译期错误，如：`Assertion failed: Invalid value: bool`（参见行 (2D)）。
## 26.18 为类型列表生成代码
以下程序结合了多态、宏、#insert -> string 和 #code，对类型列表中的每个类型执行某些操作：

参见 *26.39_creating_types.jai*:
```jai
#import "Basic";

create_code_for_each_type :: (code: Code, $types: ..Type) #expand {
  #insert -> string {
    builder: String_Builder;
    for types {
      print_to_builder(*builder, "{\n");
      print_to_builder(*builder, "  T :: %1;\n", it);
      print_to_builder(*builder, "  #insert, scope() code;\n");
      print_to_builder(*builder, "}\n");
    }
    return builder_to_string(*builder);
  }
}

main :: () {
  // 该代码片段创建一个类型 T 的变量，并打印其（默认）值
  snippet :: #code {
    t: T;
    print("value: '%'\n", t);
  };

  create_code_for_each_type(snippet, float32, bool, int, string);
}

/*
value: '0'
value: 'false'
value: '0'
value: ''
*/
```