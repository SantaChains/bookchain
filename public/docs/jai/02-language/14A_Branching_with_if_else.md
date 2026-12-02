---
title: 14A 使用 if else 分支
section: 语言基础
---

# 第14章 - 使用 if else 分支

为了使我们的代码更加灵活，我们需要有控制结构，允许我们在条件为真或为假时分支代码或重复代码。这个条件可以是任何布尔值或布尔表达式。  
在 if、while 或其他 for 语句之后的条件不需要用括号 () 包围，这与 C 或许多其他语言不同。  
我们在这里讨论的所有构造在其代码块中定义了自己的作用域，因此可以包含局部变量。   
在本节中我们将了解分支，在下一节中将了解循环功能。Jai 中没有 `goto`。

## 14.1 if-else 语句
参见示例 `14.1_if_else.jai`：

```jai
#import "Basic";

main :: () {
    dead := false;
    health := 48;

    if dead {       // (1)
        print("Game over!");
        exit;
    }
    
    if dead /* then */ {       // (2)
        print("Game over!");
        exit;
    } else {  // 我们仍然活着!
        print("You still have a chance to win!\n");
    }

    a1 := 7;
    b1 := 8;
    if a1 == b1  // (3)
        print("They're equal!\n"); 
    else
        print("They're not equal!\n");

    b1 = 7;
    if a1 == b1 print("They're equal!\n");       // (4)
    // if (a1 == b1) print("They're equal!\n");  
    if dead then exit;                           // (5)
    
    if health >= 50 {                            // (6)
        print("Continue to fight!");
    } else if health >= 20 {
        print("Stop the battle and regain health!\n");
    } else {
        print("Hide and try to recover!");
    }

    grade := 100;                           // (7)
    if grade >= 97 {
        print("Your grade is an A+\n");
    } else if grade >= 90 {
        print("Your grade is an A\n");
    } else if grade >= 80 {
        print("Your grade is a B\n");
    } else if grade >= 70 {
        print("Your grade is a C\n");
    } else if grade >= 60 {
        print("Your grade is a D\n");
    } else {
        print("You grade is a F\n");
    }
}

/*
You still have a chance to win!
They're not equal!
They're equal!
Stop the battle and regain health!
Your grade is an A+
*/
```

在行 (1) 中我们看到一个简单的 if，测试一个布尔值（请注意我们不需要写 `if dead == true`）。在行 (2) 中我们提供了两个分支，一个用于真情况（then 的 if 分支执行，then 是可选的），另一个用于假情况（then 的 else 分支执行）：只有一个分支会执行。  
行 (3) 显示了所有使用 ==、!=、<= 等表达式以及所有布尔运算符都可以用来创建条件。
### 14.1.1 单行语句
第(4)行和第(5)行展示了单行的 if 语句；可以使用 `then` 来增加清晰度，但不是必须的，除非需要使解析无歧义（例如旧前缀解引用写法 `<<` 所处的无括号场景）。当 if 的语句体中只包含一条语句时，可以省略 { }。建议在单行语句中使用 ( ) 来包裹条件以提高可读性。

第(6)行和第(7)行展示了多行或嵌套的 if-else if-else 语句。else if 和 else 是可选的。

### 14.1.2 经典的 C 错误
很容易将数学中的 = 混淆为计算机中的 ==：
使用 = 代替 == 的常见 C 错误，例如
`if a = 5 { … }`
会被编译器报错：Error: 运算符 '=' 只能在语句级别使用（参见第3B行）。
## 14.2 三元运算符 ifx  
有时候你希望根据某个条件初始化一个变量，例如：  
```jai
name: string;
if thing {
    name = thing.name;
} else {
    name = get_default_name();
}
```  
其中 `thing` 是指向一个结构体实例的指针。  
这样写有些繁琐，存在一些冗余。  
Jai 允许你这样写：  
`name := ifx thing then thing.name else get_default_name();`

参见示例 *14.2_ifx.jai*:
```jai
#import "Basic";

Thing :: struct {
    name:  string;
    value: int;
}

get_default_name :: () -> string { return "Alice"; }

factorial :: (x: int) -> int {
    return ifx x <= 1 then 1 else x*factorial(x-1);   // (1)
}

is_even :: (value: int) -> bool {
    return !cast(bool)(value & 1);
}

main :: () {
    a := 0;
    b := 100;
    c := ifx a > b 10 else 1000;  // (2)    
    print("c is %\n", c);         // => c is 1000
    
    thing := *Thing.{"Liz", 42};
    // name: string;
    // if thing {
    //     name = thing.name;
    // } else {
    //     name = get_default_name();
    // }
    
    // 一行代码使用 ifx:
    name := ifx thing then thing.name else get_default_name(); // (3)

    // 使用代码块:
    // name := ifx thing {                                     // (4)
    //     print("This is the true block.\n");
    //     factorial(5);
    //     thing.name;
    // } else {
    //     print("We are about to get the default name.\n");
    //     x := 3;
    //     print("Really, it is going to happen.\n");
    //     get_default_name();
    // }
    // => This is the true block.
    print("Your name is %\n", name); // => Your name is Liz

    x := 7;
    y := ifx x then x else 1;
    // 可以简化为:
    y2 := ifx x else 1;     // (5)
    print("y2 is %\n", y2); // => y2 is 7
    y3 := ifx x > 5 else 0; // (6)
    print("y3 is %\n", y3); // => y3 is 7
    y4 := ifx is_even(x);
    print("y4 is %\n", y4); // => y4 is 0
    y5 := ifx !is_even(x);
    print("y5 is %\n", y5); // => y4 is 7
}
```  
第(2)行展示了三元运算符 **ifx**（"表达式 if" 的缩写）的用法：`ifx cond stat1 else stat2;`  
这相当于其他语言中的 `cond ? stat1 : stat2`。  
ifx 返回一个值，可以用于赋值给变量或作为表达式的一部分。编译器会检查两个分支的类型是否一致。该类型必须在编译期已知。  
stat1 和 stat2 也可以是语句块。在这种情况下，最后一个语句也必须返回一个值。这可以是一个变量，也可以是一个返回变量的函数调用。与 if 语句类似，then 和 else 是可选的。  
第(1)行展示了如何使用 ifx 从一个过程返回一个值。  
第(3-4)行展示了起始示例，第(4)行展示了如何通过代码块返回一个值。  
当 then 块不需要时，Jai 允许一些简写，如第(5)行及后续所示。
## 14.3 情况分支
如果你需要将一个变量与多个值进行比较，你将不得不编写一个很长的 if-else-if 序列。Jai 提供了更简便的方式，即 if-case。
## 14.3.1 什么是 if-case 构造？
查看示例 `14.3_if_case.jai`:

```jai
#import "Basic";

main :: () {
    a3 := 0;
    if a3 == 0 {                 // (0)
        print("case 0\n");       // => case 0
    }
    else if a3 == 1 {
        print("case 1\n");       // 因为 a 是 0，这部分将被忽略
        print("This is also in case 1!"); 
    } 
    else {
        print("default case\n"); // 因为 a 是 0，这部分将被忽略.
    }

    if a3 == {                       // (1)
        case 0; print("case 0\n");       // => case 0
        case 1; 
            print("case 1\n");       // 因为 a 是 0，这部分将被忽略
            print("This is also in case 1!"); 
        case;   print("default case\n"); // 因为 a 是 0，这部分将被忽略.
    }

    a4 := 0;
    if a4 == {                      // (2)
        case 0;
            print("case 0\n"); // => case 0
        #through;
        case 1;
    // 因为有 #through 语句，这个 if-case 语句将同时打印出 "case 1" 和 "case 0" 
            print("case 1\n"); // => case 1
            print("This is also in case 1!"); 
        case;
            print("default case\n"); // 因为没有 #through 语句，这部分将被忽略
    }

    // 使用枚举的 if-case，#complete:
    Val :: enum { A; B; C; }        // (3)
    a5 := Val.A;
    if #complete a5 == {
        case Val.A;
            print("This is Val.A case\n"); // => This is Val.A case
        case Val.B;
            print("This is Val.B case\n");
        case Val.C;
            print("This is Val.C case\n");
    }

    // 使用枚举命名空间:
    using Val;
    e := A;
    if e == {       // (4)
        case A; print("e is A\n"); // => e is A
        case B; print("e is B\n");
        case C; print("e is C\n");
    }
}

/*
case 0
case 0
case 1
This is Val.A case
*/
```

从 (0) 开始的 if-else-if 序列可以被更短的 (1) 版本替代。
这个示例展示了 Jai 的 switch 语句等价形式，使用 if-case（而不是像 C 中的 switch-case），参见行 (1)：
```jai
 if var == {
        case valA;
            ..;
        case valB;
            ..;
        case; // 默认情况
            ..;
}
```
如果你一开始使用的是 if var == value { }，然后意识到想要测试 var 的多个值，那么构建你的 'switch' 语句非常简单。只需复制在 `case` 后的 { 内的值，并添加更多的 case！

在行 (2) 中，**#through** 指令用于 if-case 语句中。该指令确保发生 'fall_through' 到下一个 case，使得该分支也被执行。因此，这与 C 中的行为正好相反，因为在 C 中你需要写 `break` 来防止 fall-through。一个常见的使用场景是当你希望对多个 case 执行相同的代码。
一个 case 分支可以包含多个语句，但不需要 { }。

没有值的 case 分支是默认情况，当没有其他值匹配时。只执行一个 case 分支。
如果-情况语句适用于整数、字符串、枚举、布尔值、数组和浮点数（但使用浮点数时要非常小心，因为浮点数是近似值）。
## 14.3.2 使用 if-case 与枚举和 #complete
从第(3)行开始，我们看到使用 if-case 来根据枚举值进行选择。在这种情况下，你很可能希望测试所有可能的枚举值。这可以通过在 if 后使用 **#complete** 指令来实现：  
`if #complete var ==`  
如果在指定 #complete 时缺少某个可能的枚举情况，你会得到编译器错误：  
`错误：这个 'if' 被标记为 #complete...
... 但以下枚举值缺失：`

第(4)行展示了 using 如何甚至可以缩短枚举的 if-case。

如果你想在某个 case 中执行多行代码，只需依次编写（参见 case 1）。为了可读性，你可以用 {} 包裹代码块，并且通常将 if-case 语句缩进，如代码示例所示。

## 14.4 测试空变量
值 `var` 的真值性，定义在 § 6.2.5.2 中，将决定 `if var` 是执行 if 分支还是 else 分支。

> `var` 在广义上为真，当它包含一个真实值时，if 执行 if 分支
> `var` 为假，当它是零、假、空、空值时，if 执行 else 分支

测试零或空变量可以非常有用！
因为零值为假，任何非零值为真，你可以使用 if 语句轻松测试变量是否为空（零值）：

```jai
if var {
	// var 不是零、空、空值
}

if !var {
	// var 是零、空、空值
}
```

参见示例 *14.4_test_empty.jai*:

```jai
#import "Basic";

main :: () {
  // 检查值 var 是否不为 0：
    var := 3.14;
    print("%\n", !var); // => false
    if var {
        print("var is not 0\n"); // => var is not 0
    }

    count := 7;
	if !count exit;    // 如果 count 为 0，停止

  // 测试空字符串：
    str := "Jai";
    if str  print("str is not empty\n");  // => str is not empty
    str = "";   // 空字符串
    if !str  print("str is empty\n");     // => str is empty

  // 指针：
    ptr: *int;
    print("%\n", ptr); // => null
    if !ptr print("This is a null pointer\n"); // => This is a null pointer
}
```

如你所见，这使得对数值为 0、空字符串和空指针的测试变得非常简单：   
`if !ptr`  return; // ptr 是空指针，所以返回


## 14.5 其他有用的 if 测试
参见 *14.5_if_tests.jai*:

```jai
#import "Basic";

main :: () {
    // 测试 n 是否是偶数或奇数：
    n := 108;
    if n % 2 == 0 print("% 是一个偶数\n", n); // (1) // => 108 是一个偶数
    // => 108 是一个偶数
    if (n & 1) == 0 print ("even\n"); // (2) => even
    n = 109;
    if n & 1  print("odd\n"); // => odd
    if n % 2  print("odd\n"); // (3) => odd
    if !(n % 2) print("even\n"); 
}
```

- 测试 n 是否是偶数或奇数： 
    参见第(1)行和第(2)行，因此如果 n % 2 或 n & 1，n 是奇数。