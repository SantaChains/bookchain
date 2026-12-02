---
title: 13A Unions and enums
section: 语言基础
---

# 第13章 - 联合体和枚举

联合体是一种特殊的节省内存的结构体。  
另一方面，枚举是变量可以取的可能值的列举；它是一种包含常量列表的结构体类型。  
枚举和联合体都是类型。 'using' 关键字用于打开命名空间（参见 § 12.7）也适用于枚举和联合体。

## 13.1 使用联合体
联合体有点像结构体，因为它用可能不同大小的不同字段定义，像C语言的联合体。巨大的区别是任何时候只有一个字段是活跃的（被填充数据）。

那么它的用途是什么？使用联合体是数据灵活且节省存储空间：它只占用其所包含的最大类型的空间。

参见 *13.1_unions.jai*:

```jai
#import "Basic";

T :: union {                // (1)
  a: u16 = 0; 
  b: float64 = 5.0; 
  c: Type; 
}

// 等价于:
Ts :: struct {              // (2)
  a: u16; 
  #place a;
  b: float64;
  #place a;
  c: Type;
}

// void 作为联合体成员 // (2B)
Object :: struct {
  member: void; 
  #place member;
  x: float;
  #place member;
  y: float;
  #place member;
  z: float;
}

// 使用匿名联合体的示例
variable := union {                 // (7A)
  x: int;
  y: int;
  z: int;
}

// 使用匿名结构体和联合体的 Vector3 示例
Vector3 :: struct {                  // (7B)
  union {
    struct { x, y, z: float; }
    struct { r, g, b: float; }
    struct { s, t   : float; }
  }
}

main :: () {
  t: T;             // (3)
  t.a = 100;        // (4)
  print("t.a = %\n", t.a); // => 100
  t.b = 3.0;        // (5)
  print("t.b = %\n", t.b); // => 3.0
  print("t.a = %\n", t.a); // (6) 输出乱码，因为 b 被赋值了
  t.c = s64;
  print("t.c = %\n", t.c); // => s64
  print("t.a = %\n", t.a); // => 与 (6) 相同
  print("联合体 T 的大小是 %\n", size_of(T)); // => 8
}

/*
t.a = 100
t.b = 3
t.a = 4613937818241073152
t.c = s64
t.a = 140701717295104
联合体 T 的大小是 8
*/
```

一个 **联合体* 是像结构体一样定义的，但将 `struct` 替换为 `union`，参见行 (1)。可能的字段随后被列举，但记住：任何时候只有一个字段是活跃的。  
另一种定义方式是像结构体一样使用 **#place** 指令，如行 (2) 所示；可以将其读作：“在 a 的位置，你可以有以下字段”。联合体字段可以是 void 类型（参见行 (2B)。

联合体类型的变量在行 (3) 中声明，并在行 (4) 中给一个字段赋值。当另一个字段被赋值时，之前字段的值会被丢失并变为未定义：参见行 (6)。

匿名联合体可以像行 (7A-B) 中那样定义或使用。
## 13.2 使用枚举
枚举（枚举数）在属性只能取有限个命名值的情况下非常有用，例如指南针方向的北、西、东和南。  
为什么？因为对于开发者来说，使用名称比使用数字更容易。  
结合 `if #complete`（见 § 14.3.1）可以检查枚举的所有可能值是否都被使用。  
所有名称都是常量，内部如果不指定则为 64 位整数。它们默认从 0 开始，第一个值为 0，然后自动递增 1，但也可以初始化为任意值。

*13.2_enums.jai* 展示了一些示例：

```jai
#import "Basic";

Compass_Direction :: enum {
    NORTH;      // 0
    SOUTH;      // 1
    EAST;       // 2 
    WEST;       // 3   
}

Key_Code :: enum u32 {    // (1)
    UNKNOWN;
    ARROW_LEFT;
    ARROW_RIGHT;
    ARROW_UP;
    ARROW_DOWN;
    SHIFT;
    ESCAPE;
}

Log_Mode :: enum {
    NONE;           
    MINIMAL;        
    EVERYDAY;       
    VERBOSE;         
}

Log_Mode2 :: enum {
    NONE;            // 0
    MINIMAL;         // 1
    EVERYDAY :: 300; // (3) 300
    VERBOSE;         // 301
}

MIDDLE_VALUE :: 8; // 这可以在使用它的枚举之后定义

Log_Mode3 :: enum {
    NONE;                      // 0
    MINIMAL :: NONE;           // 0
    EVERYDAY:: MIDDLE_VALUE;   // (4) 8
    VERBOSE;                   // 9
}

Values :: enum {        // (4B)
    ONE :: 1;
    TWO :: 2;
    FIVE :: 5;
}

main :: () {
    dir1: Compass_Direction = .EAST;
    print("dir1 is %\n", Compass_Direction.EAST);
    dir1 = .SOUTH;
    // dir2 := .WEST; // 错误：此声明绑定到一个未解析的单目 '.' 解引用，因此无法确定其类型。
    // dir3: Compass_Direction = .SOUTH_WEST; // (5) - 错误：'SOUTH_WEST' 不是 Compass_Direction 的成员。

    print("MINIMAL 是 %.\n", Log_Mode.MINIMAL);
    logv := Log_Mode.VERBOSE;
    log1 := Log_Mode3.MINIMAL;  
    log1 = 10;   
   
    // 命名空间：
    print("第一个方向是 %\n", Compass_Direction.NORTH);
    using Compass_Direction; // (6)
    // 如果不使用：下一行错误：未声明的标识符 'NORTH'。
    print("第一个方向是 %\n", NORTH);
}

/*
dir1 是 EAST
MINIMAL 是 MINIMAL。
第一个方向是 NORTH
第一个方向是 NORTH
*/

```

类型为 Compass_Direction 的变量只能取 NORTH、SOUTH、EAST 和 WEST（见第 (5) 行），这些是它的 **成员**。可能的值用点 (.) 符号书写，如 `Compass_Direction.WEST` 或在已知枚举类型时直接写成 `.WEST`。  
成员类型默认为 s64，但你可以指定更短的整数类型，如第 (1) 行的 `Key_Code :: enum u32` 示例。  
你可以将其中一个值赋给另一个整数值，随后的值从此值开始递增（见第 (3) 和 (4) 行）。  
如第 (4B) 行所示，每个成员都可以赋予自己的常量整数值。  
这些枚举是在全局数据作用域中定义的。
**匿名枚举**可以这样定义：
```jai
enum {
    NONE;           // 0
    MINIMAL;        // 1
    EVERYDAY;       // 2    
    VERBOSE;        // 3
}
```

这里是一个匿名枚举的例子：
参见 *13.5_anonymous_enum*:
```jai
#import "Basic";

state: enum {
    A;
    B;
};

main :: () {
    some_function :: () {
        state = .B;
    }

    some_function();
    print("state is: %", state); // => state is: B
}
```
`state` 没有被定义为一个真正的枚举，因为这需要 ::  
这对于只有一个实例的枚举可能很有用。


Jai 标准库大量使用了枚举，例如在模块 _Preload_ 中：  
Operating_System_Tag, Log_Level, Type_Info_Tag 等等。
## 13.3 枚举作为命名空间
和结构体一样，我们也可以使用 `using` Enum_Type（参见示例代码中的第(6)行），然后就可以在不加 `.` 的情况下使用枚举的不同成员  

## 13.4 枚举作为#specified
向枚举中添加的新成员值会自动递增。但如果删除了某个成员名称，那么后续的成员会获得新的整数值！如果我们的代码依赖于这些值，这可能会成为产生错误的来源。  
为了避免这种情况，我们可以使用 **#specified** 指令来注释枚举。枚举的作者使用 #specified 来声明维护枚举值兼容性的意图。这要求显式声明每个整数：被声明为 #specified 的枚举将不再接受自动递增。

以下是一个示例： 
```jai
Operating_Systems :: enum u16 #specified {
        VMS      :: 1;
        ATT_UNIX :: 2;
        WINDOWS  :: 3;
        GNU_SLASH_LINUX :: 4;
}
```

如果一个结构体包含一个被标记为 #specified 的枚举，那么你知道可以安全地将该枚举成员序列化为整数，甚至可以将整个结构体序列化为二进制。

## 13.5 enum_flags 和掩码标志
一种特殊的枚举是 **enum_flags**。在这里，成员名称背后的整数值是连续的 2 的幂次方，如示例 *13.3_enum_flags.jai* 中所示：

```jai
#import "Basic";

Direction :: enum_flags u8 {
    EAST;  // == 1 == 0b00_01
    NORTH; // == 2 == 0b00_10
    WEST;  // == 4 == 0b01_00
    SOUTH; // == 8 == 0b10_00
}

main :: () {
    d: Direction;
    using Direction;
    d = WEST;            
    print("d is %, of type %.\n", d, type_of(d)); // => d is WEST, of type Direction.
    d = EAST | WEST;
    print("d is %\n", d); // => d is EAST | WEST
    d = EAST | WEST | NORTH | SOUTH;
    print("d is %\n", d); // => d is EAST | NORTH | WEST | SOUTH
    d &= ~SOUTH;   // (1) 掩码 SOUTH 标志
    print("d is %\n", d); // => d is EAST | NORTH | WEST

    e: Direction = .WEST | .EAST;   // (1)
    f: Direction = .WEST;
    g: Direction = 1; 
    h: Direction = Direction.WEST + 1;
    print("e: % - f: % - g: % - h: %\n", e, f, g, h);
    // => e: EAST | WEST - f: WEST - g: EAST - h: EAST | WEST
}

/* 解释：
0001
0010
0100
1000
| --> 1111
~ .SOUTH = ~ 1000 = 0111

  1111
& 0111
  0111 <--> EAST | NORTH | WEST
  */
```
在上面的程序中，| 是位或操作。在第(1)行中，你可以看到如何通过 `d &= ~SOUTH;` 来掩码掉一个标志（参见上方注释中的位解释）。

第(1)行及后续行展示了如何将枚举标志赋值给变量。
## 13.6 一些有用的枚举方法
*13.4_enum_methods.jai* 展示了一些有用的枚举方法：

```jai
#import "Basic";

Direction :: enum {
    EAST;  
    NORTH; 
    WEST;  
    SOUTH; 
}

main :: () {
    low, high := enum_range(Direction);
    print("The values range from % to %\n", low, high); 
    // => The values range from 0 to 3

    print("Values:\n");
    values :=  enum_values_as_s64(Direction);
    print("%\n", values); // => Values: [0, 1, 2, 3]

    names := enum_names(Direction);
    print("\nThe values as strings are: %\n", names);
    // => The values as strings are: ["EAST", "NORTH", "WEST", "SOUTH"]

    x: Direction;
    y: Direction.loose;
    log("%", type_of(x)); // => Direction
    log("%", type_of(y)); // => s64
}
```

**enum_range** 给你一个整数范围，从低到高。
**enum_values_as_s64** 给你一个数组形式的值
**enum_names** 给你一个数组形式的成员名称。

Enum 的 **loose** 属性使得查找底层类型成为可能。

## 13.7 关于枚举的说明
枚举声明也可以包含说明，就像结构体一样直接写在枚举上。

示例：

```jai
An_Enum :: enum_flags @Hi @There {
    x :: 1;
}
```