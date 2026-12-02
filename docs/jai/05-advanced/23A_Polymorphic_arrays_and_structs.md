---
title: 23A 多态数组和结构体
section: 进阶特性
---

# 23 多态数组和结构体

和我们在 § 22 中为函数参数和返回值类型做泛型处理类似，我们也可以对数组和结构体做类似的操作。

## 23.1 多态数组
在 § 22 中我们已经使用了泛型数组类型 [] $T 的参数。
以下示例展示了也可以用类似 [$N] 的方式表示数组的大小：  
`x: [$N] $T`

参见 *23.1_array_polymorph.jai*:
```jai
#import "Basic";

describe_array :: (x: [$N] $T) {                // (1)
    print("An array of % items of type %\n", N, T);
}

main :: () {
    x := int.[1,2,3,4];
    describe_array(x); // => An array of 4 items of type s64
}
```
N 和 T 必须在编译期已知。
当然，$T 可以被替换为像 int 这样的类型，这样参数仅用于表示大小。

> 数组大小变量 `$N` 与类型变量 `$T` 同属编译期参数：`$N` 推断自静态数组字面量或声明长度，`$T` 推断自元素类型；二者都不进运行时栈，参与烘焙后的类型布局。

## 23.2 更通用的 map 过程
我们可以利用这一点来泛化我们之前的 map 示例 22.7_map.jai：  
`map :: (array_a: [$N] $T, f: (T)-> T ) -> [N] T`

参见 *23.2_map2.jai*:
```jai
#import "Basic";

map :: (array_a: [$N] $T, f: (T)-> T ) -> [N] T {
  array_b: [N]T;
  for i: 0..N-1 {
    array_b[i] = f(array_a[i]);
  }
  return array_b;
}

main :: () {
  array_a := int.[1, 2, 3, 4, 5, 6, 7, 8];
  array_b := map(array_a, (x) => x + 100); 
  print("array_b is %\n", array_b);
  // => array_b is [101, 102, 103, 104, 105, 106, 107, 108]
}
```

这样我们就可以将大小作为泛型参数传递。如果应用的 lambda 不改变项目类型 T，我们也可以将 R 替换为 T。
## 23.3 多态结构体
我们也可以使用泛型参数传递给一个结构体。以下是一个例子，我们使用多态来定义一个数组作为结构体字段，传递项类型 T 和项数量 N：

见 *23.10_poly_structs1.jai*:
```jai
#import "Basic";

Vec :: struct($T: Type, $N: s64) {   // (1)
  values : [N]T;
}

main :: () {
    // 一个简单的包含 3 个浮点数的向量
    Vec3 :: Vec(float, 3);          // (2)
    v1 := Vec3.{.[1,2,3]};

    // 一个包含 1024 个整数的大向量 
    BigVec :: Vec(int, 1024);       // (3)
}
```
结构体在第 (1) 行定义。在第 (2) 行创建多态结构体类型 Vec3 时，T 变为 float，N 为 3。在第 (3) 行创建类型 BigVec 时，T 变为 int，N 为 1024。

在以下例子中，我们使用多态来定义一个二维数组作为结构体字段：

见 *23.3_poly_structs2.jai*:
```jai
import "Basic";

TwoD :: struct (M: int, N: int) {           // (1)
  array: [M][N] int;
}

TwoDb :: #bake_arguments TwoD(M = 5);       // (2)

main :: () {
  twod: TwoDb(N = 2);                        // (3)
  print("twod is %\n", twod);                // (4) 
  // => twod is {[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]}
  print("its dimensions are (%, %)\n", twod.M, twod.N);  // (5) 
  // => its dimensions are (5, 2)
}
```

结构体在第 (1) 行定义。在第 (2) 行我们使用 #bake_arguments 来固定其中一个维度。在第 (3) 行声明结构体 twod 时传递另一个维度。
第 (4) 行展示了初始结构体。第 (5) 行展示了我们可以访问结构体变量名称上的传递参数。
多态参数 M 和 N 必须是编译期常量。它们可以有默认值：`TwoD :: struct (M: int = 3, N: int = 3)`

下面是如何更一般地编写第 § 12.6.2 节中的双链表：

```jai
LinkedList :: struct (T: Type) {  
    first: *Node(T); 
    last:  *Node(T);
}

Node :: struct (T: Type) {        
    value: T;
    prev: *Node(T);
    next: *Node(T);
}
```

T 是一个泛型类型，它可以在创建结构体实例时传入任何类型，例如：`lst := New(LinkedList(s64));` 或 `lst := New(LinkedList(string));`
## 23.4 限制多态过程参数的类型
在以下结构体定义（见第(1)行）中：

查看 *23.4_restrict_type.jai*:
```jai
#import "Basic";

PolyStruct :: struct(T: Type) {     // (1)
    data : T;
}

main :: () {
    ps: PolyStruct(int);            // (2)
    ps.data = 42;
    print("ps type = %\n", ps.T); // => ps type = s64
    print("ps is %\n", ps); // => ps is {42}

    // 比较类型:              // (3)
    assert(type_of(ps) == PolyStruct(int));
    assert(ps.T == int);
    print("%\n", type_of(ps)); // => PolyStruct(T=s64)
    // assert(type_of(ps) == PolyStruct); // 断言失败!
}
```

类型 T 在创建结构体实例时必须声明（在第(2)行中，此处 T 变为 int）。
T 可通过 `ps.T` 访问（见第(3)行）。
在第(3)行及之后的类型比较中，必须指定完整的类型（结构体类型 + 具体泛型类型）。

如果 `PolyStruct` 是具有泛型类型 T 的结构体类型，你可以通过声明为：  
`proc1(x : PolyStruct($T))` 告诉编译器 `proc1` 只能接受 PolyStruct 实例。

## 23.5 $T/Base 语法
然而，这通常过于严格。我们也可以表示 x 必须是 PolyStruct 的“子类”。这可以通过 **/** 符号实现：
`proc1(x : $T/PolyStruct)`  
匹配 $T 将不会起作用，除非目标类型与 PolyStruct 匹配，涉及强类型类型检查。
重要的是 x 不必是 PolyStruct 类型！
它可以通过例如 `using ps: PolyStruct;` 简单地包含一个 PolyStruct。这使得基于组件的系统也得以实现，其中每个结构体通过 `using _c: SomeComponent;` 进行链接。

示例:   
给定以下多态结构体：
```jai
Hash_Table :: struct (K: Type, V: Type, N: int) {
  keys: [N] K;
  values: [N] V;
}
```

以下所有过程声明都是正确的：
```jai
proc1 :: (table: Hash_Table($K, $V, $N), key: K, value: V) { } 
proc2 :: (table: $T/Hash_Table, key: T.K, value: T.V) { }
proc3 :: (table: $T, key: T.K, value: T.V) { }
proc4 :: (table: Hash_Table, key: table.K, value: table.V) { }
```

proc4 被称为 `隐式多态`
## 23.6 $T/interface 对象语法
`$T/interface Object` 表示 $T 必须具有 struct Object 的字段。这类似于其他语言中的 **traits**、**interfaces** 或 **concepts**。
这允许你进行鸭子类型编程。

参见 *23.6_interface.jai*:
（示例来自 how_to/160_type_restrictions）
```jai
#import "Basic";

Color :: enum u8 { RED; YELLOW; GREEN; ORANGE; MAUVE; };  
      
Matchable :: struct {
    name:   string;
    color:  Color;
}

Thing :: struct {
    duration: float64;
    tag:      string;
    name:     string;
    type:     Type;
    color:    Color;
}

discuss :: (x: $T/interface Matchable) {
    print("type_of(x) is %\n", type_of(x));
    print("x has a name '%' and has color %.\n", x.name, x.color);
    print("The entirety of x is %\n", x);
}
    
main :: () {
    match := Matchable.{"Nice", .ORANGE};
    discuss(match);
    // => type_of(x) is Matchable
    // => x has a name 'Nice' and has color ORANGE.

    thing: Thing;
    thing.name  = "Kurt Russell";
    thing.tag   = "Hello";
    thing.type  = void;
    thing.color = .RED;
    discuss(thing);
    // => type_of(x) is Thing
    // => x has a name 'Kurt Russell' and is the color RED.
    // => The entirety of x is {0, "Hello", "Kurt Russell", void, RED}
}
```
在上面的例子中，我们看到过程 `discuss` 可以匹配 Match 结构体，也可以匹配 Thing 结构体，总的来说，任何具有 name 和 type 字段的结构体都可以。

参见模块 _Math/module.jai_ 和 _Math/matrix.jai_ 中的应用。
另参见 § 26.10.2 中使用多态结构体构建 SOA 数据设计的用法。
## 23.7 #bake_constants 指令
我们已经在 § 17.9 中讨论过 #this。在 § 22.5 中我们谈到了 #bake_arguments，你可以在编译期将参数的值烘焙进去。还有一种 **#bake_constants** 指令，你可以用它将多态类型烘焙成具体类型。换句话说：一个多态过程会被预编译为特定类型。  

参见 *23.7_bake_constants.jai*:
```jai
#import "Basic";
#import "Math";

// 示例 1:
display_xy :: (v: $T) {                             // (1)
   print("x coordinate is %\n", v.x); 
   print("y coordinate is %\n", v.y); 
}

baked1 :: #bake_constants display_xy(T = Vector2);  // (2)

// 示例 2:
random :: () -> $T { 
    value := 0xcafe;  
    return cast(T) value;
}

random_s32 :: #bake_constants random(T = s32);   // (5)
random_u8  :: #bake_constants random(T = u8);    // (6)

// 示例 3:
named_bake_test :: (a1: $A, a2: A, b1: $B, b2: B) -> A, B { // (9)
    a_sum := a1 + a2;
    b_product := b1 * b2;
    return a_sum, b_product;
}

nbt :: #bake_constants named_bake_test(A = float, B = int);  // (10)

main :: () {
    v2 := Vector2.{1, 2};
    baked1(v2); // (3)
    // => x coordinate is 1
    // => y coordinate is 2
    v3 := Vector3.{1, 2, 3};
    // baked1(v3); // 错误：类型不匹配：不兼容的结构（期望 'Vector2'，给出 'Vector3'）。

    // random();  // (4) 错误：需要编译期变量 'T' 但未指定。
    print("%\n", random_s32() ); // (7) => 51966
    // print("%\n", random_u8() ); // (8) 转换边界检查失败。数值必须在 [0, 255] 范围内；它为 51966。

    sum, product := nbt(1, 2, 3, 4);  // (11)
    print("Sum is %, product is %\n", sum, product);
    // => Sum is 3, product is 12
}
```

在上面的示例 1 中，我们有一个多态过程 `display_xy` 在行 (1) 中。假设我们决定限制对 `display_xy` 的调用仅限于参数类型 Vector2。我们可以通过使用 #bake_constants 指令如行 (2) 中所示来实现这一点。  
`baked1` 被称为 **烘焙方法**：我们实际上创建了一个具有类似签名（使用 T: Vector2）的过程。现在调用 baked1(v2) 可以正常工作（见 (3)），但 baked1(v3) 将无法编译，因为 v3 是类型不同的 Vector3。  
在示例 2 中，我们有一个过程 `random`，它指定了多态返回类型 $T。像行 (4) 中那样调用它而不指定 T 会报错。但像 (5-6) 中那样烘焙类型则可以正常工作，如行 (7) 所示；(8) 会崩溃，因为值无法放入 u8 中。  
在示例 3 的行 (9-10) 中，我们以命名参数的形式烘焙了多个类型，并在行 (11) 中调用了这个烘焙过程。  

#bake_constants 在编译期固定了参数类型，换句话说：它将通用类型烘焙进一个预编译的过程，消除分支并优化代码路径。它将多态函数转换为非多态函数。
## 23.8 使用 #this 和 #bake_constants 的多态结构体
（示例取自 how_to_/050_this）

查看 *23.5_bake_constants_struct.jai*:
```jai
#import "Basic";

printer :: (x: $T) {                // (1)
    print("PRINTING!!! %\n", x);
}

Polymorphic_Struct :: struct (T: Type, N: int) { // (2)
    values:   [N] T;
    pointer: *#this;

    proc :: #bake_constants printer(T=#this);  // (3)
}

main :: () {
    p0: Polymorphic_Struct(float, 3);    //   (4)
    p1: Polymorphic_Struct(string, 2);   //   (5)

    print("p0 is %\n", p0); // (6) => p0 is {[0, 0, 0], null} 
    print("p1 is %\n", p1); // => p1 is {["", ""], null}

    p0.proc(p0);  // => PRINTING!!! {[0, 0, 0], null}  // (7)
    p1.proc(p1);  // => PRINTING!!! {["", ""], null}   // (8)

    assert(type_of(p0.pointer) == *type_of(p0));
    assert(type_of(p1.pointer) == *type_of(p1));
}
```

第 (1) 行展示了一个非常简单的多态函数 `printer`。第 (2) 行定义了一个带有泛型 T 和 N 的多态结构体。字段 `pointer` 使用 #this 指向自身。新的是，这个结构体包含一个 proc，它将 #this（即 Polymorphic_Struct）烘焙到 printer 中。  
在第 (4) 行，我们声明了一个 Polymorphic_Struct 实例，其中 T == float 且 N == 3；我们在 (5) 行对 T == string 和 N == 2 做同样的事情。我们在第 (6) 行打印这些实例。  
在第 (7) 行，我们使用 p0.proc 并传入 p0 作为参数调用 proc；这意味着 T 变为 #this 的类型，这里是 p0。这个对 printer 的调用会打印出 p0。`p1.proc(p1);` 的情况也是一样的。
## 23.9 实现一个简单的接口
（来自 Jai 社区维基片段：接口/特征）

大多数高级语言都有一个接口（也称为特征）的概念，类可以实现该接口。这意味着类提供了接口函数的实现，然后我们可以将类的对象当作接口对象来使用。
我们可以通过目前已学习的多态概念在 Jai 中实现类似的功能：

参见 *23.8_impl_interface.jai*:
```jai
#import "Basic";

SomeTrait :: struct(                                   // (1)
    type: Type,
    get: (a: type, int) -> int,
    set: (a: *type, int, int) -> ()
){}

get :: inline (a: $A/SomeTrait, i: int) -> int {       // (2)
    return a.get(a, i);
}

set :: inline (a: *$A/SomeTrait, i: int, val: int) {    // (3)
    a.set(a, i, val);
}

ExSomeTrait :: struct {                                         // (4)
    using #as _t: SomeTrait(#this, ex_get, ex_set);
    data: [4]int;
}

ex_get :: (f: ExSomeTrait, i: int) -> int {
    return f.data[i];
}

ex_set :: (f: *ExSomeTrait, i: int, val: int) {
    f.data[i] = val;
}

do_sth :: (x: *$X/SomeTrait) {
    set(x, 0, 12345);
}

main :: () {
    f : ExSomeTrait;
    f.set(*f, 1, 42);
    print("%\n", f);
    print("%\n", f.get(f, 1));
    print("%\n", get(f, 3));

    set(*f, 3, 2021);
    print("%\n", f);
    do_sth(*f);                     // (5)
    print("%\n", f);
}
/*
{[0, 42, 0, 0]}
42
0
{[0, 42, 0, 2021]}
{[12345, 42, 0, 2021]}
*/
```
上述代码在第 (1) 行定义了一个名为 `SomeTrait` 的特征，作为结构体，包含 `get` 和 `set` 函数，在第 (2) 和 (3) 行提供了初始实现。
现在可以通过 ` using #as _t: SomeTrait(#this, ex_get, ex_set);` 如第 (4) 行所示，使具体结构体 `ExSomeTrait` 实现该特征。它必须实现自己的 `get` 和 `set` 版本，即 `ex_get` 和 `ex_set`。
现在我们可以像调用特征的函数一样调用 `ExSomeTrait` 实例 `f` 的 `f.get()` 或 `get(f, )`，`set` 也是如此。第 (5) 行显示我们可以将 `ExSomeTrait` 实例作为参数传递给仅指定 `SomeTrait` 的函数。

Jai 中已经实现了更完整的特征，但这需要完整的元编程（参见 § 26）。
## 23.10 广播器设计模式
`Broadcaster` 是一种典型的模式，允许通过调用其订阅者的回调函数来发送 `Events`。

参见 *23.9_broadcaster.jai*:
```jai
// Broadcaster 是一种典型的模式，允许通过调用其订阅者的回调函数来发送 Events
#import "Basic";

Event :: struct {
    msg: string;
}

event :: (msg: string) -> *Event {
    res := New(Event);
    res.msg = msg;
    return res;
}

Broadcaster :: struct {
    subscriptions: [..]Subscription;
    
    Subscription :: struct {
        subscriber: *void;
        callback: (*void, *Event) -> ();
    }
}

subscribe :: (bus: Broadcaster, sub: *$T, callback: (*T, *Event)) {
    subscription := array_add(*bus.subscriptions);
    subscription.subscriber = sub;
    subscription.callback   = cast((*void, *Event)->())callback;
}

unsubscribe :: (bus: Broadcaster, sub: *$T) {
    for bus.subscriptions {
        if it.subscriber == sub {
            remove it;
        }
    }
}

broadcast :: (bus: Broadcaster, event: *Event, consume_event: bool = true) {
    for bus.subscriptions {
        it.callback(it.subscriber, event);
    }
    if consume_event then free(event);
}

Subscriber :: struct {}

subscr_hello :: (f: *Subscriber, e: *Event) {
    print("Hello from a Subscriber: \"%\"\n", e.msg);
}

main :: () {
    bus : Broadcaster;

    f := New(Subscriber);
    g := New(Subscriber);

    subscribe(bus, f, subscr_hello);
    subscribe(bus, g, subscr_hello);

    broadcast(bus, event("what's up?"));
    unsubscribe(bus, f);
    broadcast(bus, event("nothing"));
}

/*
Hello from a Subscriber: "what's up?"
Hello from a Subscriber: "what's up?"
Hello from a Subscriber: "nothing"
*/
```

**Jonathan Blow 关于多态的一些智慧话语**
" 如果你的程序中有很多多态过程，你将在编译期为此付出代价，也可能在程序的理解性上付出代价。多态是强大的，但历史上，当人们开始编写过于通用的代码时，它会变得难以理解和修改。一般来说，不要为了不需要多态而过度使用多态。"

[23B - 继承的展示](/jai/05-advanced/23B_A_showcase_of_inheritance_using_structs_as_and_polymorphism)