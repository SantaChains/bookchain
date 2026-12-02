---
title: 24A Operator Overloading
section: 进阶特性
---

# 24 运算符重载

## 24.1 运算符与运算符重载
运算符是内置的过程，例如 +（数字相加）或索引运算符 []（array[i]）。
在某些情况下，当你需要频繁使用这种操作时，能够定义例如向量的 `+` 和 `*` 操作会很有用。在 § 24.1 中，我们展示了为 Vector3 重载的两个运算符，它们实际上定义在模块 _Math_ 中。
从某种意义上说，这类似于重载一个过程（参见 § 17.7），但现在你重载的是一个运算符。
Jai 甚至有一个专门用于此目的的关键词 **operator**。
它的使用方式如下（注意与过程的相似性）：  
`operator token :: (argument list) ->  (return-type list)`    
其中：token 可以是：     +, -, *, /, +=, -=, *=, ==, !=, <<, >>, &, |, [], %, ^, <<<, >>> 
以下运算符不能被重载： = 和 New。

> 运算符重载允许程序员为像 +、- 这样的基本运算符定义实现，这些运算符可以用于自定义数据类型。

## 24.2 向量运算符
参见 *24.1_overloading_vec.jai*:
```jai
#import "Basic";
#import "Math";

main :: () {
    a := Vector3.{1.0, 2.0, 3.0};
    b := Vector3.{3.0, 4.0, 2.5};
    c := a + b;             // (1)
    c += a;                 // (2)
    print("c = %\n", c);    // => c = {5, 8, 8.5}

    d := Vector3.{3.0, 4.0, 2.5};
    e := Vector3.{1.0, 2.0, 3.0};
    f := d - e;         
    print("f = %\n", f);    // => f = {2, 2, -0.5}
    print("%\n", operator -(d, e));    // (2B) => {2, 2, -0.5}

    a2 := Vector3.{3.0, 4.0, 5.0};  
    c2 := a2 * 3;           // (3)
    print("c2 = %\n", c2);  // => c2 = {9, 12, 15}
    c3 := 3 * a2;           // (4)
    print("c3 = %\n", c3);  // => c3 = {9, 12, 15}
}
```

在这段代码中，我们使用了来自模块 _Math_ 的 Vector3 类型的 + 和 * 重载运算符。

在行 (1)-(2) 中，我们使用 + 运算符并传入两个 Vector3 参数。
`+` 对于 Vector3 的定义如下：    
`operator + :: (a: Vector3, b: Vector3) -> Vector3`  
接着是计算返回的 Vector3 值的方式。
（查看 Math\module.jai）
行 2B 显示你可以显式调用一个运算符重载，例如 `operator-(a, b)` 或 `Basic.operator-(a, b)`。

在行 (3)-(4) 中，我们使用 * 运算符并传入一个 Vector3 和一个浮点数。
`*` 对于 Vector3 和浮点数的定义如下：    
`operator * :: (a: Vector3, k: float) -> Vector3  #symmetric`  
接着是计算返回的 Vector3 值的方式。
（查看 Math\module.jai）  
**#symmetric** 指令告诉我们，Vector3 * 浮点数（如 (3) 中所示）或浮点数 * Vector3（如 (4) 中所示）都会产生相同的结果。
## 24.3 对象运算符
在本节中我们将自己实现几个运算符重载。

查看 *24.2_overloading_object.jai*:
```jai
#import "Basic";

Obj :: struct {     
    array: [10]int;
}

operator [] :: (obj: Obj, i: int) -> int {       // (1)
    return obj.array[i];
}

operator []= :: (obj: *Obj, i: int, item: int) { // (2)
    obj.array[i] = item;
}

operator *[] :: (obj: *Obj, i: int) -> *int {    // (3)
    return *obj.array[i];
}

operator *= :: (obj: *Obj, scalar: int) {        // (4) 
    for obj.array  obj.array[it] *= scalar;
// 替代方式：
//     for *a: obj.array  { <<a *= scalar; }
}

main :: () {
    o : Obj;
    print("o[0] = %\n", o[0]);  // (1B) => o[0] = 0
    o[0] = 10;                  // => o[0] = 10
    print("o[0] = %\n", o[0]);

    p : Obj;
    p.array = .[0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    p *= 100;                  // (4B)
    print("p.array = %\n", p.array);  
    // => p.array = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900]

    ptr := *p[7];              // (3B)
    print("<<ptr is %\n", <<ptr); // => <<ptr is 700
    <<ptr *= 3;
    print("<<ptr is %\n", <<ptr); // => <<ptr is 2100
    print("p[7] is %\n", p[7]);   // => p[7] is 2100
}
```

假设我们有一个对象 obj，它有一个 `array` 字段。我们希望将 `obj.array[i]` 简化为 `obj[i]`。我们可以通过重载 `[]` 运算符来实现，如第 (1) 行所示，该运算符在第 (1B) 行被应用。

在第 (2) 行中，我们重载了 `[]=` 运算符，允许我们设置数组中任意一个成员的值。这不仅使原始的 `=` 运算符可用，还使所有赋值运算符（如 +=, *=, /=, ^= 等）都能正常工作。

在第 (3) 行中，我们重载了 `*[]` 运算符，允许我们获取数组中任意一个成员的指针。这也允许我们修改这些成员，参见第 (3B) 行及之后的内容。

在第 (4) 行中，我们重载了 `*=` 运算符，用于对象和整数，表示数组中的每个元素都乘以该整数。这在第 (4B) 行被使用。

**练习** 
1) 定义一个用于复数的 struct 类型 Complex，以及两个用于 + 和 * 的运算符。测试（参见 complex_overload.jai）。
2) 定义一个多态的 `square` 过程，适用于所有数字类型。然后定义一个 Vector3 类型作为 struct，包含 x, y, z: float。验证 square 对 Vector3 不起作用。现在定义一个 Vector3 的 `*` 运算符，使其起作用！（参见 poly_square.jai）。
## 24.4 #poke_name 指令
该指令不仅用于运算符，但我们将展示的例子使用了运算符，因此在这里讨论它。
以下是其使用的一个例子：
```
using Hash_Table :: #import "Hash_Table";
#poke_name Hash_Table operator==;
```
这里的 **#poke_name** 指令实际上将你的 operator== 引用注入到 Hash_Table 模块中。

以下是一个完整的可运行示例。参见 24.3_poke_name.jai_：
```jai
#import "Basic";
Math :: #import "Math";

Vector4 :: struct { x, y, z, w : float; };

dot_product :: (a: Vector4, b: Vector4) -> float { 
    return a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w; 
}

#poke_name Math dot_product;        // (1)

main :: () {
    v1 := Vector4.{1, 2, 3, 4};
    v2 := Vector4.{6, 7, 8, 9};
    print("dot_product is: %", Math.dot(v1, v2));  // (2)
    // => dot_product is: 80
}
```

模块 _Math_ 被导入，我们定义了一个新的类型 Vector4 和一个用于该类型的 dot_product 过程（我们也可以使用 Math 中的 Quaternion 类型，这里使用 Vector4 是为了举例）。在行 (1) 中，我们使用该指令将我们的 `dot_product` 注入到 _Math_ 中。  
在行 (2) 中，我们对两个 Vector4 实例调用 Math.dot。 
模块 _Math_ 定义 dot 为 dot_product：
`dot :: dot_product;`  
_Math_ 已经有三个 `dot_product` 的重载，分别是用于类型 Vector2、Vector3 和 Quaternion。使用 #poke_name，我们提供了一个第四个选项，可以在我们的程序中用于 Vector4。