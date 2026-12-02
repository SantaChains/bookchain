---
title: 09A More about types
section: 语言基础
---

# 第9章 – 关于类型更多内容
## 9.1 第一类类型
类型在 Jai 中是第一类值。这意味着你可以像处理其他任何值一样处理类型。这让你第一次感受到该语言的灵活性。  
Jai 中的所有类型都有类型 **Type**，Type 的类型也是 Type。
**Code** 也是一种类型（参见 § 26.4.5）。

除了 §5 和 §6 中提到的基本类型外，Jai 还有其他基本类型，例如：字符串、指针、proc（过程）、结构体、数组和枚举。

如果一个类型是常量（换句话说，编译期已知），
你可以声明该类型的其他变量。

编译器在编译期对所有类型有完全的了解，其中一些信息在运行时仍然可访问（称为运行时类型信息或 RTTI）。我们将在后面（§26）看到如何使用这些信息。  
以下是一些类型操作，将在下一小节中解释：

参见 *9.1_types.jai*:

```jai
#import "Basic";

Thread_Index :: s64;  // (0A)

main :: () {
    // 类型别名：
    t_index : Thread_Index = 100;
    TI :: s32; // (0B) TI 现在是一个常量，类型为 Type，值为 s32。
    s: TI = 7;
    t: TI = 9;
    print("s * t = %\n", s * t); // => 63
    print("size_of(TI) is %\n", size_of(TI)); // => 4 (字节)    
    
    // 类型 Type
    a: Type = float64;  // (1)
    b := int;           // (2)
    print("b is %\n", b); // => s64  (int 是 s64 的别名)
    c := type_of(42);   // (3)
    print("c is of type %, value %\n", type_of(c), c); // => c is of type Type, value s64
    d := type_of(b);    // (4)
    print("d is of type %, value %\n", type_of(d), d); // => d is of type Type, value Type
    var := Type;
    print("Type of Type is: %\n", type_of(var)); // => Type of Type is: Type
 
    // (5) size_of:
    print("the size of c is %\n", size_of(type_of(c))); // => 8
    t1 := 3.14; 
    print("the type of t1 is %\n", type_of(t1)); // => float32
    print("the size of t1 is %\n", size_of(type_of(t1))); // => 4
    print("the size of u16 is: % bytes\n", size_of(u16)); // => The size of u16 is: 2 bytes
    t2 := "Hello!";
    print("the type of t2 is %\n", type_of(t2)); // => string
    print("the size of t2 is %\n", size_of(type_of(t2))); // (6) => 16
    t3 := "世界!"; // (7) 中文 Hello World!
    print("the size of t3 is %\n", size_of(type_of(t3))); // => 16
    print("the size of Type is % bytes\n", size_of(Type)); // => 8 bytes
    
    // Any:
    x: Any = 3.0;  // (9)
    x = 3;         // (10)
    x = "Hello";
    x = 2.345;
    x = main;      // (11)
    print("the type of x is %\n", type_of(x)); // => the type of x is Any
    print("The type of main is %\n", type_of(main));  // (11B)
    // => The type of main is procedure ()

    a5 : s32 = 5;
    x2: Any = a5;
    print("the size of Any is %\n", size_of(Any));       // => 16

    // (12) 类型比较:
    y : float64 = 0.1;
    assert(type_of(y) == float64);
    n := 42;
    assert(type_of(n) == int);
    assert(type_of(n) != string);
    print("is b a float? %\n", b == float); // => false
}
```
## 9.2 类型常量：类型别名
一个现有类型可以被赋予一个新的名称（一个**类型别名**），定义为常量，参见线（0A）和（0B）中的 Thread_index 和 TI。然后你可以定义新类型的变量，并在针对基本类型的其他操作中使用这些变量。  
另请参见类型变体：§ 26.13。

## 9.3 类型为 Type 的变量
在线（1）到（4）中，我们有四个变量 a 到 d，它们的类型都是 Type；d 甚至具有值 Type！

## 9.4 size_of
**size_of** 是一个过程，它会告诉你变量在内存中占据的字节数。
要使用它，首先对变量应用 type_of()：**size_of(type_of(variable))**
参见从线（5）开始的例子：
t2 的类型是字符串，线（6）中我们看到字符串的大小是 16 字节，无论它包含多少个字符；这同样适用于 Unicode 字符串（参见线（7））。这是因为字符串被定义为一个结构体（参见 § 19.1）。  
我们看到 Type 本身的大小是 8 字节。

## 9.5 Any 类型
（参见线（9）及之后）  
**Any** 类型（在模块 _Preload_ 中定义，参见 § 16.1），是最宽泛的类型。它涵盖了并匹配所有其他类型。所有类型的值都可以转换为 Any。
这允许你使用一个变量来赋值不同类型的值（参见线 10-11，甚至是一个过程类型，如线（11）所示），就像在动态类型编程语言中所做的那样。线（11B）告诉我们 main 的类型是 `procedure ()`。

Any 类型的大小是 16 字节（如果你想了解原因，请参见 § 16.1）。实际上，它是 C 中 void 指针的一个更信息丰富且类型安全的版本，包括一个指向类型的指针和一个指向值的 void 指针。
在处理不同类型的指针的异构数组时，它非常有用。

## 9.6 Any 与 print 过程
`print` 在模块 _Basic_ 中定义为：

```jai
print :: (format_string: string, args: .. Any, to_standard_error := false) -> bytes_printed: s64 {
//..
}
```

print 函数接受一个格式字符串（也可以是变量），以及在编译期任意数量的类型为 Any 的参数。这就是为什么它可以打印出任何类型的变量。这种类型信息在运行时也是可用的。

## 9.7 类型比较
类型可以用 == 和 != 进行相等性比较：参见线（12）及之后。