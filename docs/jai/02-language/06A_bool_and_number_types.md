---
title: 06A 第六章 – 布尔和数字类型
section: 语言基础
---

# 第六章 – 布尔和数字类型
参见 *6.1_bools.jai*:

```jai
#import "Basic";

main :: () {
    b1 := true;
    print("b1 是类型 %\n", type_of(b1)); // => b1 是类型 bool

    // 等于：
    print("1 和 1.0 相等吗？ %\n", 1 == 1.0); // => 1 和 1.0 相等吗？ true
    print("Jai 和 Java 不同吗？ %\n", "Jai" != "Java"); // => Jai 和 Java 不同吗？ true

    n := 7;
    m := 42;
    print("%\n", n != m); // => true

    // 运算符：
    print("! 变为 %\n", !b1); // => ! 变为 false
    b2 := !b1;

    print("b1 和 b2 是 %\n", b1 && b2); // => b1 和 b2 是 false
    print("b1 或 b2 是 %\n", b1 || b2);  // => b1 或 b2 是 true
}
```

## 6.1 - 布尔值
布尔值 `true` 和 `false` 在 § 5.1 中讨论过

### 6.1.1 相等值和布尔表达式
两个值 a 和 b 可以使用相等运算符 **==** 进行比较：`a == b`。
这是一个 _布尔表达式_ 或 _条件_，结果是一个布尔值：  
  - 当 a 和 b 的值相同时为 true  
  - 其他情况为 false。

例如：true == true 和 1 == 1.0 都为 true。  
不等运算符 **!=** 会反转这个结果，当值不同时返回 true：`"Jai" != "Java"` 返回 true。

在 Jai 中，你不能比较不同类型的值，例如：  
`0 == false: // => 错误：类型不匹配。期望类型：s64；给出类型：bool。`  
数字类型是这个规则的例外，例如 `1 == 2.0` 是允许的，返回 false。

_问题_ `"3" == 3` 的值是什么，为什么？  
_答案_ 这会报错！错误：类型不匹配。期望类型：字符串；给出类型：s64。

### 6.1.2 布尔运算符
否定运算符（布尔非）**!** 会将 true 值变为 false，反之亦然。  
**&&**（布尔与）运算符只有在两个操作数都为 true 时才为 true。  
**||**（布尔或）运算符只有在两个操作数都为 false 时才为 false。  
它们以“短路”方式运作，意味着：  
* 对于 &&，当第一个操作数为 false 时，不会评估第二个操作数，因为我们知道结果是 false。  
* 对于 ||，当第一个操作数为 true 时，不会评估第二个操作数，因为我们知道结果是 false。

你可以在这里找到完整的真值表 [here](https://en.wikipedia.org/wiki/Truth_table)。
### 6.1.3 断言语句
见 *6.2_assert.jai*:

```jai
#import "Basic";

main :: () {
    assert(5 == 5.0);
    // assert(4 == 5, "4 does not equal 5"); // (1)
    // print("This is not printed when previous assert is false"); // (2)

    n := 42;
    assert(type_of(n) == int);
}

// => 当行 (1) 被取消注释时：
/*
d:/Jai/The_Way_to_Jai/6_Bool_and_number types/examples/6.3_assert.jai:5,3: 断言失败: 4 does not equal 5

堆栈跟踪：
c:/jai/modules/Runtime_Support.jai:103: runtime_support_assertion_failed
c:/jai/modules/Basic/module.jai:87: assert_helper
D:/Jai/The_Way_to_Jai/examples/06/6.2_assert.jai:5: main
一个断点被命中，但未连接调试器。
*/
```

而不是总是打印布尔表达式是否为真或假，**assert** 过程提供了一个方便的快捷方式，它定义在 _Basic_ 模块中。

`assert` 接受一个表达式，当该表达式为真时，不会有任何操作。当表达式为假时，`assert` 会停止程序执行，显示 **Assertion failed** 和发生错误的行号，并打印出堆栈跟踪。表达式之后的消息参数是可选的，但如果有该参数，它也会被打印出来（参见行 (1) 的示例）。
因此，`assert` 的作用类似于：“在程序的某个点验证这个条件仍然为真，如果不是，就停止程序，因为这不正常”。

`assert` 也适用于复杂的表达式、过程调用等。它是确保程序始终处于正确状态的非常有用的工具。它在调试过程中也非常方便。
你还可以在生产代码中保留重要的断言语句，并按照 § 20.1.2 中所述的方式禁用它们。这样，当出现问题时，你可以快速在开发/测试环境中启用它们以尝试找到原因。
## 6.2 - 数字类型
见 *6.3_numbers.jai*:

```jai
#import "Basic";

main :: () {
    // 6.2.2 - 算术运算:
    score1 := 42;
    score2 := 13;
    total_score := score1 + score2;
    print("total_score is %\n", total_score); // => total_score is 55

    print("8 / 3 is %\n", 8 / 3); // => 8 / 3 is 2
    print("8.0 / 3 is %\n", 8.0 / 3); // => 8.0 / 3 is 2.666667
    print("8 \% 3 is %\n", 8 % 3); // => 8 % 3 is 2
    
    // (1) 除以零
    // print("8 / 0 is %\n", 8 / 0); // => 错误: 除以零。
    // print("8.0 / 0 is %\n", 8.0 / 0); // => 错误: 除以零。
    z := 0;
    // print("8 / z is %\n", 8 / z); // => 运行时错误，程序在该行后停止
    /*
    程序崩溃。打印堆栈跟踪:
handle_exception                  c:\jai\modules\Runtime_Support_Crash_Handler.jai:211    
... (跳过操作系统内部过程)
main                              d:\Jai\The_Way_to_Jai\examples\6\6.3_numbers.jai:18 
    */

    // 不同类型的混合:
    a: s32 = -5_069_105;
    b: u8  = 10;
    c: u16 = 50;
    d := a + b; 
    print("d is %\n", d); // => d is -5068898
    print("total_score has type %\n", type_of(total_score));
    // => total_score has type s64
    // total_score *= 3.14; // (2) => 错误: 数字类型不匹配。所需类型: s64; 给出类型: float32.
    message := "YOU WON!";
    // score3 := total_score + message; 
    // (3) => 错误: 二元运算符 + 的参数类型不匹配 (左类型: s64; 右类型: 字符串).

    // (4) 整数的大小:
    // 这个数字无法放入 16 位
    // i: s16 = 80000;  // => 错误: 信息丢失 (尝试将 64 位放入 16 位)。没有显式转换不能这样做。所需类型: s16; 给出类型: s64。
    // -1 是有符号的，所以它超出 u32 可存储的范围。 
    // j: u32 = -1; // => 错误: 数字符号不匹配。所需类型: u32; 给出类型: s64.    
    // b = c; // 错误: 信息丢失 (尝试将 16 位放入 8 位)。没有显式转换不能这样做。所需类型: u8; 给出类型: u16.

    // (5) 转换:
    b = cast(u8) c;
    b = xx c;
    // ifx 是条件表达式（类似三元运算符，详见 § 14.2）：取 '.' 或 '#' 的字符码，再由 xx 自动转为 u8
    foo: u8 = xx ifx true then #char "." else #char "#";
    // 将 u8 转换为 float 是可行的:
    f: float;
    g: u8 = 74;
    f = cast(float) g;
    print("%\n", f); // => 74
    // 运行时转换错误:
    // b = cast(u8) a;
    // (6) => 转换边界检查失败。数字必须在 [0, 255] 范围内；它为 -5069105。位置是示例源文件的相应行。恐慌。
    // b = xx a; // => 相同错误
    b = cast, no_check(u8) a;
    print("a is % and b is %\n", a, b); // => a is -5069105 and b is 207
    a, b += 1;
    print("a is % and b is %\n", a, b); // => a is -5069104 and b is 208
 
    // 将浮点数转换为整数类型会截断:
    pi := 3.14; 
    e: u8;
    e = cast(u8) pi;
    e = xx pi; // 自动转换，等同于上面的转换
    print("e is %\n", e); // (7) => e is 3

    // 将布尔值转换为整数:
    e = xx true;
    print("e is %\n", e); // (8A) => e is 1
    e = xx false;
    print("e is %\n", e); // (8B) => e is 0
    // 将整数转换为布尔值:
    b1: bool = cast(bool) 0;
    print("%\n", b1);       // (8C) => false
    b1 = cast(bool) -50;  // 非零整数同样为 true
    print("%\n", b1);       // (8D) => true
    
    // (9) 运算符优先级
    count := 10;
    print("%\n", count/2 - 1);   // => 4
    print("%\n", (count/2) - 1); // => 4
    print("%\n", count/(2 - 1)); // => 10
}
```
我们在 § 5.1.2 中讨论了不同的数字类型  
xx 在 §6.2.5 中解释。ifx 在 § 14.2 中解释。  
true 转换为整数结果为 1，false 结果为 0。  
当转换为 bool 时，只有 0 结果为 false。
### 6.2.1 - 比较运算符
我们在 § 6.1.1 中遇到了 == 和 !=。
数字有自然的顺序，因此也可以使用 <, <=, > 和 >= 进行比较。
使用这些运算符形成的表达式也会产生一个 bool 值：
`-1 < 42;  // 等于 true`
模块 _Basic_ 包含 `min` 和 `max` 函数。

### 6.2.2 - 算术运算符
对于数字，定义了常用的 +, -, * 和 /, % 运算符，且有 +=, -=, *= 和 /= 的简写形式：`a *= 5;` 等同于 `a = a * 5;`。
整数除法会截断。取模运算符 % 对浮点数不适用。
没有递增（++）或递减（--）运算符。

如果编译器能检测到除以零的情况，会报编译期错误，但使用变量时会导致运行时 panic 并带有堆栈跟踪；参见行 (1) 及其后的内容。

### 6.2.3 - 不同类型的混合
不同 int 类型可以混合，但 int 和 float 类型不能：参见行 (2)。
加法（+）仅对数字定义，不适用于字符串，如我们在行 (3) 中所见。
行 (4) 及其后：任何数字字面量或变量可以赋值给一个变量，如果该变量的类型比字面量“更大”（所谓的 _ widening _），也就是说：如果它能容纳（有足够的内存空间）该字面量；这是 _ 隐式转换 _。
例如，s8, s16, u32 会自动转换为 s64。
但在许多情况下，Jai 会阻止转换，当接收类型太小，或者你想要将有符号整数放入无符号类型时。

转换在 C/C++ 中会导致大量错误，因此 Jai 仅允许有意义的隐式类型转换。

### 6.2.4 - 值的转换
行 (5) 及其后：在编译器表明赋值不可行的情况下（例如：将较大类型放入较小类型），你可以尝试使用 : **n = cast(Type) m;** 进行强制显式转换（转换）。
将 m 转换为类型 Type 并赋值给 n。

转换不一定总是有效，如你在行 (6) 中所见。转换操作会检查值的范围；如果信息丢失，这是错误，但属于运行时错误。

显式将浮点数转换为整数是可行的，但值会被截断，如你在行 (7) 中所见：

如果你确定自己在做什么，可以在运行时关闭检查：**cast, no_check(type)**
`b = cast, no_check(u8) a;`
这会带来额外的性能优势。

如果发生信息丢失，当你非常确定不会出错时，可以_截断_你不在意的位：
**cast, trunc(type)** 

> 注：数学边界检查在早期 beta 中尚未完全实现；转换溢出检查仅在编译器能用常量值判断时生效。有关溢出的示例，参见 26.19_modify4；使用多态过程处理此问题的一种方法是编写 `#modify` 来检查类型，参见 § 26.10。具体行为以当前 beta 内置模块与编译器报错为准。
### 6.2.5 - 使用 xx 进行自动类型转换
当编译器能够推断在某个时刻需要进行哪种类型转换时，可以使用自动类型转换，这通过 **xx** 表示：  
xx variable;   	// 自动类型转换变量到所需类型  
示例:   
`b = xx c;`     // 将 c 自动转换为 b 的类型

但使用 xx 时，运行时的类型转换检查仍然有效。  
`b = xx a;`    
会与执行 cast(u8) a 时出现相同的错误。

在浮点数到整数的示例中，这可以工作但会截断：  
`e = xx pi;`

使用 xx 进行快速类型转换，你总可以在审查代码时写出完整的 cast() 表达式。

#### 6.2.5.1 - bool 到 int 的转换
bool 值可以通过 xx 进行自动类型转换到 int（参见第 (8A-B) 行）：
```jai    
xx true 返回 1  
xx false 返回 0
```
#### 6.2.5.2 - int 到 bool 的转换 - 真值性
xx 在这里不起作用，但将 0 进行 cast(bool) 会返回 false，而将任何其他整数进行 cast(bool) 会返回 true（参见第 (8C 和 8D) 行）。

```jai 
 // int 到 bool 的转换：
    b1: bool = cast(bool) 0;
    print("%", b1);       // (8C) => false
    b1 = cast(bool) -50;  // 正整数也适用
    print("%", b1);       // (8D) => true
```

一般来说：
* 如果变量的值为零、空或 null，则 cast(bool) 会返回 false。* 如果变量包含真实值，则 cast(bool) 会返回 true。  
这被称为值的 _真值性_。这在分支和循环条件中非常有用，参见 § 14 和 § 15。

### 6.2.6 复杂表达式和运算符优先级
遵循与 C 相同的 [运算符优先级规则](https://www.tutorialspoint.com/cprogramming/c_operators_precedence.htm)，例如：*, /, 和 % 运算符具有更高的优先级，默认情况下会先于 + 和 - 运算符进行计算。  
但你可以通过使用括号 ( ) 包围需要优先计算的表达式来覆盖这些规则。  
可以使用布尔和其他运算符构建任意复杂的表达式，这可能会迅速变得难以阅读。使用括号使表达式更易读。

### 6.2.7 位运算符
#### 6.2.7.1 使用位运算符
见 *6.4_bitwise.jai*:

```jai
#import "Basic";

main :: () {
    // 位运算符:
    ab := 0b00_01;
    al := ab << 1;
    print("al is: %\n", al); // => al is: 2
    ar := al >> 1;
    print("ar is the same as ab: %\n", ar == ab); // => ar is the same as ab: true
    alr := ab <<< 1;
    print("alr is: %\n", alr); // => alr is: 2

    print("11001100 & 10001000 is %\n", 0b11001100 & 0b10001000); // => 136
    print("11001100 | 10000011 is %\n", 0b11001100 | 0b10000011); // => 207
    n := 8;
    print("%\n", n % 2 == 0); // => true
    print("%\n", n & 1 == 0); // => true
}

/*
al is: 2
ar is the same as ab: true
alr is: 2
11001100 & 10001000 is 136
11001100 | 10000011 is 207
true
*/
```

这些是 Jai 的位运算符（它们的行为与 C 语言相同）：

```jai
| - 位或
& - 位与
^ - 位异或
<< - 左移
<<< - 左旋转
>> - 右移
>>> - 右旋转
~ - 位取反（一元运算符）
```

代码展示了这些运算符的一些使用示例。位运算符执行算术移位，遵循 C 的规则。

#### 6.2.7.2 数字测试
使用 % 或 & 运算符，当 n 是偶数时，以下表达式返回 true：

```jai
n % 2 == 0   
n & 1 == 0 
```

此表达式检查 n 是否是 2 的幂：

```jai
n & (n - 1) == 0
```

### 6.2.8 格式化过程
见 *6.5_formatting.jai*:

```jai
#import "Basic";

main :: () {
    // 格式化:
    i := 108;
    print("% ", formatInt(i, minimum_digits=2)); // => 108
    print("% ", formatInt(i, base=16, minimum_digits=2)); // => 6c
    j := 7;
    print("% ", formatInt(j, minimum_digits=2)); // => 07
    
    f1 := 2.25193;
    f2 := 3.1400;
    LEADING_WIDTH :: 4;
    print("% \n", formatFloat(f1, width=LEADING_WIDTH, trailing_width=3, zero_removal=.NO)); 
    // => 2.252
    print("% \n", formatFloat(f2, width=1, trailing_width=3, zero_removal=.NO)); // => 3.140
    print("% \n", formatFloat(f2, width=1, trailing_width=3, zero_removal=.YES)); // => 3.14
    print("Scientific-notation-formatted float: %, Decimal value: %\n",  
        formatFloat(12342345234.0, mode=.SCIENTIFIC), 12342345234.0);
}

/*
108 6c
07 2.252
3.140
3.14
Scientific-notation-formatted float: 1.234235e+10, Decimal value: 12342345234
*/
```

这些 `format` 过程为整数和浮点数的格式化提供了额外的功能。它们在 _Print.jai_ 模块的 _Basic_ 中定义，并返回一个 `Formatter` 数据结构。print 函数知道如何使用 Formatter 作为控制结构。

**formatInt** :: (value : Any, base := 10, minimum_digits := 1, digits_per_comma : u16 = 0, comma_string := "") -> FormatInt 

**formatFloat** :: (value : Any, width := -1, trailing_width := -1, mode := FormatFloat.Mode.DECIMAL, zero_removal := FormatFloat.Zero_Removal.YES) -> FormatFloat

此外，你还可以从上下文中使用 `print_style.default_format_int` 和 `print_style.default_format_float`，其中包含默认的 Formatter（参见 § 25.8）。
### 6.2.9 随机数
参见 *6.6_random.jai*:

```jai
#import "Basic";
#import "Random";

main :: () {
    // 随机数: 
    print("一个随机整数: %\n", random_get()); // => 1137526400306752306
    print("一个0到1之间的随机浮点数: %\n", random_get_zero_to_one()); // => 0.709799
    print("一个0到100之间的随机浮点数: %\n", random_get_within_range(0, 100)); // => 75.796494

    r := random_seed(current_time_monotonic().low); 
    
    print("\n一个随机整数: %\n", random_get()); // => 15685560710023859762
    print("一个0到1之间的随机浮点数: %\n", random_get_zero_to_one()); // => 0.571844
    print("一个0到100之间的随机浮点数: %\n", random_get_within_range(0, 100)); // =>  29.475393

}

/*
一个随机整数: 1137526400306752306
一个0到1之间的随机浮点数: 0.709799
一个0到100之间的随机浮点数: 75.796501

一个随机整数: 15685560710023859762
一个0到1之间的随机浮点数: 0.571844
一个0到100之间的随机浮点数: 29.475393
*/
```

以下过程定义在 _Random_ 模块中（这只是 _modules_ 文件夹中的一个文件 *Random.jai*），用于处理随机数生成。    
```jai
// 将全局随机种子设置为传入的参数值
random_seed :: (new_seed: u32)

// 返回一个 64 位无符号整数，取值在 0 到 2^64-1 之间
random_get :: () -> u64

// 返回一个 32 位浮点数，在 0.0 和 1.0 之间，如 .1358701
random_get_zero_to_one :: () -> float
// 返回一个 32 位浮点数，在 min 和 max 之间
random_get_within_range :: (min: float, max: float) -> float
```

> 注：以上签名以 beta `Random.jai` 模块为准；若当前 beta 的位宽或返回类型有调整，以编译器内置模块声明为准。

这通常与一个Apollo时间值（在§ 6B中讨论）一起使用，如下所示：  
`r := random_seed(current_time_monotonic().low);`  
这样，`random_get` 函数会以一个新的种子开始（它们从Context中获取，见§ 25）。

如果你想更复杂一些，可以使用 _PCG_ 模块，它包含相同的过程。

### 6.2.10 数学模块
_数学_ 模块处理数学运算，特别强调与游戏编程相关的数学，如乘以2x2、3x3和4x4矩阵。

它包含但不限于：
* 一系列常量，如PI、TAU、FLOAT64_MIN、FLOAT64_MAX、FLOAT64_INFINITY、FLOAT64_NAN
* 一组常见的数学函数，如abs、log2等
* 颜色实用过程
* 一组常见的数学对象，如Vector2、Vector3、Vector4、Quaternion、Matrix2、Matrix3和Matrix4、Plane，它们都是结构体


[6B - 时间和日期](/jai/02-language/06B_Times_and_dates)