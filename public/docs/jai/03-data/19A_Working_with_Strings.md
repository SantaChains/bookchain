---
title: 19A Working with Strings
section: 数组与字符串
---

# 19 处理字符串

我们首次在 § 5.1 中遇到字符串，并且从那时起一直在使用它们。在这里我们将深入了解：  
- 什么是字符串？  
- 如何使用字符串构建器以获得最佳性能  
- 字符串有哪些常见操作？  
但你可以放心，Jai 中的字符串是简单且高性能的，不像 C++ 中那样复杂。
## 19.1 什么是字符串？
(参见 *19.1_strings.jai*)

```jai
#import "Basic";

main :: ()  {
    str: string = "Hello."; // (0) 等同于: str := "Hello.";
    a := "Happy";
    print("a's length is %\n", a.count); // (1) => a's length is 5
    print("a's data starts at % with value %\n", a.data, << a.data); // (2)
    // => a's data starts at 7ff7_d2ed_2007 with value 72
    
    ch := "世界"; // (3)
    print("ch's length is %\n", ch.count); // => ch's length is 6
    print("ch's data starts at % with value %\n", ch.data, << ch.data); //
    // (4) => ch's data starts at 7ff7_fceb_6409 with value 228

    print(str); // => Hello.
    print("The 5th character of str is: % \n", str[5]); // (5)
    // => The 5th character of str is: 46
    // str[5] = #char "!"; // (6) 程序运行时崩溃
    /*
     程序崩溃。打印堆栈跟踪：
     handle_exception      c:\jai\modules\Runtime_Support_Crash_Handler.jai:211
     ... (跳过操作系统内部过程)
     main                  d:\Jai\The_Way_to_Jai\examples\19\19.1_strings.jai:18  
    */
    // str[5] = "!"; // 错误：类型不匹配。所需类型：u8；给出类型：string。
    // str[5] = '!'; // 错误：无法解析此二元运算符右侧的表达式。

    // 越界检查：
    // print("The 99th character of str is: % \n", str[99]); // (7) => 
    /*
    异常。
    程序崩溃。打印堆栈跟踪：
    handle_exception                  c:\jai\modules\Runtime_Support_Crash_Handler.jai:211
    ... (跳过操作系统内部过程)
    debug_break                       c:\jai\modules\Runtime_Support.jai:8
    my_panic                          c:\jai\modules\Runtime_Support.jai:136
    __array_bounds_check_fail         c:\jai\modules\Runtime_Support.jai:185
    main                              d:\Jai\The_Way_to_Jai\examples\19\19.1_strings.jai:23
    */

    // 字符串到布尔值的隐式转换：
    if str {            // (8)
        print("string is not empty!"); // => string is not empty!
    } else {
        print("string is empty!");
    }

    // (9)
    multi_line_string := #string END
    This
        is
      a
            multi-line
    string.
    END;

    print(multi_line_string);
    /*
    This
        is
      a
            multi-line
    string.
    */

    // 遍历字符串中的字符：
    for i: 0..str.count-1 {             // (10)
            print("% -", str[i]);
    } // => 72 -101 -108 -108 -111 -46 -
    print("\n");
    for i: 0..ch.count-1 {
            print("% -", ch[i]);
    } // => 228 -184 -150 -231 -149 -140
    print("\n");
    for cast([] u8) str {             // (10B)
        print("% -", it);
    } // => 72 -101 -108 -108 -111 -46 -
    
    // sprint:
    b := "Resounding ";
    newstr := sprint("% %!\n", b, ch); // (11)
    print("%\n", newstr); // => Resounding 世界!
    free(newstr);  // (12)

    // 修改字符串数据：
    // 使用 sprint:
    chg_str := sprint("%", str);      // (12B)
    print("chg_str is %\n", chg_str); // => chg_str is Hello.
    for i: 0..chg_str.count - 1 {
       if chg_str[i] == #char "."  chg_str[i] = #char "?";
    }
    print("chg_str after for is %\n", chg_str); // => chg_str is Hello?
    free(chg_str);
    // 在栈内存中：
    SIZE :: "Hello.".count;
    mem : [SIZE]u8;
    memcpy (mem.data, str.data, str.count);  // (12C)
    chg_str2 := to_string (mem.data, mem.count);
    print("chg_str2 is %\n", chg_str2); // => chg_str2 is Hello.
    for i: 0..chg_str2.count - 1 {
       if chg_str2[i] == #char "."  chg_str2[i] = #char "?";
    }
    print("chg_str2 after for is %\n", chg_str2); // => chg_str2 is Hello?
    // 在堆内存中：
    chg_str3 := copy_string (str);          // (12D)
    defer(free(chg_str3));
    print("chg_str3 is %\n", chg_str3); // => chg_str3 is Hello.
    for i: 0..chg_str3.count - 1 {
       if chg_str3[i] == #char "."  chg_str3[i] = #char "?";
    }
    print("chg_str3 after for is %\n", chg_str3); // => chg_str3 is Hello?

    // 字符串是数组视图：
    x := "Sailor";  // (13)
    x.count = 4;
    print("x is: '%'\n", x);    // => x is: 'Sail'
    x.count -= 1;
    x.data += 1; // <-- 指针前进 1 字节，现在指向 'a'
    print("x is: '%'\n", x);    // => x is: 'ail'

    buffer := cast(*u8) alloc(length);     // (14)
    // 以某种方式填充 buffer，
    data2: string;           
    data2.data = buffer;
    data2.count = length;

}
```
在第(1)行和第(2)行中，我们看到一个简单的字符串 a 具有字段 count 和 data，这与所有数组类型一样！

确实，字符串在模块 _Preload_ 中定义为：

```jai
Newstring    :: struct {
    count     : s64;  
    data      : *u8;
}
```

count 表示字符串的长度（字节数），data 是一个指向 u8（字节）的指针，即指向字符串的第一个字节。当我们解引用这个指针（<<a.data）时，我们得到 72，这是 ASCII 'H' 的十进制值。一个类型为 string 的变量始终是 16 字节大小。实际的字符存储在别处，例如常量字符串和字符串字面量存储在二进制可执行文件的只读段中。  
空字符串 `""` 是默认值，其 count 为 0，data 为 0x0。

当我们声明一个 Unicode 字符串如第(3)行的 ch 时，我们看到字节数为 6，这与字符数（2）不一致。查阅第一个字符 ['世'](https://www.compart.com/en/unicode/U+4E16#:~:text=Unicode%20Character%20%E2%80%9C,%E4%B8%96%20%E2%80%9D%20%28U%2B4E16%29) 告诉我们，在 **UTF-8 编码** 中它由 3 个字节组成，顺序为：0xE4 0xB8 0x96。第一个字节 0xE4 是十六进制的 228，是第一个指针解引用后的数据（见第(4)行）。因此，Jai 字符串是 UTF-8 编码的。

另外请注意，`Newstring` 的定义与 `Array_View_64` 完全相同。  
一个类型为 string 的变量实际上是一个 _数组视图_，其中 data 是一个 u8 数组（写作 []u8），它不是以 '0' 结尾的。字符串可以始终转换为 []u8（见(10B)）。

当你有一个长度为 length 的缓冲区并想创建一个字符串 strdata 时，第(14)行及后续展示了另一种方法：
```
strdata: string;
strdata.count = length;
strdata.data = buffer;
```
字符串常量是零终止的，可以隐式转换为 *u8 或 *s8，但 `y := "Hello"` 不能隐式转换为 *u8。
## 19.2 字节的一些基本操作
如我们所知，Jai 中没有 char 类型；字符串是 []u8。
以下在 _Basic_ 中定义的字节操作有时可能会有用：

查看 *19.2_bytes.jai*:

```jai
#import "Basic";
#import "String"; // 用于 is_any

main :: () {
    print("%\n", to_upper(#char "a")); // => 65 - 'A' 的 ASCII 值
    print("%\n", to_lower(#char "A")); // => 97 - 'a' 的 ASCII 值
    print("%\n", is_digit(#char "7")); // => true
    print("%\n", is_digit(#char "X")); // => false
    print("%\n", is_alpha(#char "i")); // => true
    print("%\n", is_alnum(#char "9")); // => true
    print("%\n", is_space(#char " ")); // => true
    print("%\n", is_space(#char "\t")); // => true
    print("%\n", is_any(#char "l", "Hello!")); // => true
}
```

`is_any :: (c: u8, chars: string) -> bool` 可以检查字符串 chars 是否包含字节 c。

## 19.3 反斜杠代码，转义字符和 Unicode 字符
反斜杠字符（也称为转义序列）使用反斜杠来表示特殊字符：

```jai
    \e    转义
    \n     换行    
    \r     回车
    \t     制表符

    \"     字符 "
    \\     字符 \
    \0     值为 0 的字节。

    \xAB   值由十六进制数字 AB 指定的字节（这些可以是 0-9 或 A-F 的任意数字，大小写均可。）

    \d123  值为十进制数字 123 的字节（这些可以是 0-9 的任意数字）。       （由于是字节，最大有效值为 255。）

    \uABCD 16 位 Unicode 字符 U+ABCD（其中 ABCD 是任意十六进制数），以 UTF-8 编码。
			示例：print("\u03C0");  // => π  （参见 5.9_printing_unicode.jai）

    \UABCDEF12 32 位 Unicode 字符 U+ABCDEF12，以 UTF-8 编码。
```

要写一个反斜杠，使用 "\\"
使用反斜杠会使代码变得难以阅读。

## 19.4 一些字符串特性
（参见 _19.1_strings.jai_）
### 19.4.1 字符串字面量是不可变的并进行边界检查
字符串字面量如 str, a 或 ch 可以（因为它们是数组视图）通过索引访问，如第(5)行所示：`str[5]`（46 是 '.' 的 ASCII 值）
但是字符串字面量是**不可变的**（它们存储在只读内存中）：你可以通过索引[]访问字符串字节，但不能更改它。例如第(6)行会使程序崩溃，请参见代码片段中的输出。
（也尝试 str[5] = "!" 或 str[5] = '!' 并解释编译器错误信息）
**更改字符串字面量数据的方法**
要能够修改字符串，你必须将其数据复制到堆栈或堆上的分配内存中。
你可以使用 sprint 来实现这一更改，如第(12B)行所示：从原始字符串创建一个 `sprint` 字符串。因为该字符串位于内存中，你可以像此处所示的循环一样对其进行更改。
(12C) 展示了如何将字符串复制到堆栈内存数组中，使用 to_string 创建一个新的字符串。
(12D) 展示了如何使用 copy_string 在堆上创建一个副本，之后你可以对其进行更改。

字符串字面量在运行时也进行**边界检查**，请参见第(7)行和代码片段中的输出。我们通过 *array_bounds_check_fail* 得到了明确的错误原因。

### 19.4.2 字符串作为布尔值
所有非空字符串在条件语句中使用时都会被隐式转换为 true（请参见第(8)行）；空字符串转换为 false。

### 19.4.3 多行字符串
多行字符串（也称为此处或文档字符串）如第(9)行所示，通过 **#string** 指令前缀界定字符串的标记（开始-结束）。在我们的例子中，这个标记是 `END`，这是一个自由选择的标记。开始标记 END 和字符串本身之间不能有字符，除了换行符。请注意所有空格字符（制表符、换行符等）也会被保留。
第(9B)行之后的行展示了多行字符串可以包含 % 标记，这些标记可以使用 sprint 或字符串构建器后来进行替换。

### 19.4.4 使用 for 循环遍历字符串 str 中的字符
第(10)行展示了如何操作：` for i: 0..str.count-1`  
你可以打印或处理每个字节，但不能更改字符串本身中的字节。
( `for str   print("% -", str[it]);` 是不工作的。 )
另一种遍历字符串的方法如第(10B)行所示：`for cast([] u8) str  { }`
只需将字符串转换为字节数组，然后就可以在循环中使用 `it`。

### 19.4.5 sprint 过程
`sprint` 与 `print` 类似，但会分配并返回结果为字符串，而不是直接打印出来。它的签名如下：
`sprint :: (format_string: string, args: .. Any) -> string;`
它可以用于动态构建字符串，如第(11)行所示。
### 19.4.6 释放字符串的内存
动态构建的字符串需要被释放。这可以通过 `free()` 来实现，如第(12)行所示。一种更优雅的方法是使用 `sprint` 的双胞胎函数 `tprint`（参见 § 21.4.1）。

### 19.4.7 在字符串中存储代码
在 § 26.4.5 中我们将看到 _Code_ 是一个独立的类型。Jai 的一个优势是元编程，即：在编译期操作代码。  
代码可以存储在字符串中，但由于代码中可能包含大量反斜杠和引号，这会使阅读变得非常困难。  
更好的解决方案是将代码存储为常量字符串 (::) 或对于多行代码存储为多行字符串（参见 § 19.4.3）。

### 19.4.8 字符串作为数组视图
由于字符串本质上是数组视图，你可以像操作数组视图一样操作 .count 和 .data，如第(13)行及后续所示。
## 19.5 字符串构建器
见 *19.3_string_builder.jai*:

```jai
#import "Basic";

main :: () {
  builder: String_Builder;       // (1)
  defer free_buffers(*builder);  // (2) 
  init_string_builder(*builder); // (3)

  append(*builder, "One!");      // (4)
  append(*builder, "Two!");
  append(*builder, "Three!");

  n := 69105;
  exclamation := "For sure!!";
  print_to_builder(*builder, " ... number %, exclamation %.", n, exclamation); // (5)

  print("The length of the builder buffer is %\n", builder_string_length(*builder)); // (6)
  // => The length of the builder buffer is 56

  s := builder_to_string(*builder); // (7)
  print("The result string that came out of the builder is % bytes long.\n", s.count);
  // => The result string that came out of the builder is 56 bytes long.
  print("It is: '%'.\n", s);
  // => It is: 'One!Two!Three! ... number 69105, exclamation For sure!!.'.
}
```

构建较大字符串最有效的方式是使用一个 **String_Builder**（定义在模块 _Basic_ 中）。字符串构建器以增量、缓冲的方式工作。

在第(1)行声明一个类型为 builder 的变量后，调用第(3)行的 `init_string_builder(*builder)`。
然后使用 `append(*builder, str)` 每次想要向构建器的缓冲区添加字符串 str 时，如第(4)行及之后所示。此外，`print_to_builder` 可用于向字符串构建器添加格式化的字符串（见第(5)行）。
其签名如下：

`print_to_builder :: (builder : *String_Builder, format_string : string, args: .. Any) -> bool;`

其他可用的 `append` 过程有：
```
append(*builder, s: *u8, length: s64)
append(*builder, byte: u8)
```

你可以随时使用 `builder_string_length(*builder)` 检查构建器的长度（见第(6)行）。

当构建器完成时，使用 `builder_to_string(*builder)`（如第(7)行所示）将其缓冲区转换为普通字符串。该过程的签名如下：

`builder_to_string :: (builder: *String_Builder, allocator := context.allocator, allocator_data := context.allocator_data, extra_bytes_to_prepend := 0) -> string;`

要释放字符串构建器使用的内存，请使用 `free_buffers(*builder);`，通常在字符串构建器声明后使用 `defer`，如下面所示（见第(2)行）：`defer free_buffers(*builder);`
## 19.6 字符串操作
这些操作在 _Basic_ 和 _String_ 模块中定义。这里我们给出一些最常用过程的例子。

见 *19.4_string_operations.jai*:

```jai
#import "Basic";
#import "String";

main :: ()  {
    str1 := "London";
    str2 := "Antwerp";

    copy := copy_string(str1);
    print("copy is: %\n", copy); // => copy is: London

    // 转换为和从数字：
    // 字符串到数字
    i, ok := string_to_int("42");     // (1)
    if ok print("the integer is %\n", i); // => the integer is 42
    j, ok2 := string_to_int("abc");
    if ok2 print("the integer is %\n", j); 
    else print("this is not an integer!\n"); // => this is not an integer!
    f, ok3 := string_to_float("3.1415"); // (2)
    if ok3 print("the float is %\n", f); // => the float is 3.1415

    str3 := "108";
    i, ok = parse_int(*str3);
    print("i is % and ok is %\n", i, ok); // => i is 108 and ok is true

    str3 = "108";  // parse_int 清空 str3
    i, ok = to_integer(str3);             // (2B)  
    print("i is % and ok is %\n", i, ok); // => i is 108 and ok is true
    if !ok {
        print("Expected to read an integer, but got '%'!\n", i);
        // 对于 str3 == "abc"
        // => Expected to read an integer, but got '0'!
        exit(-1);
    }

    a := 4;
    str := sprint("%", a);                  // (2C)
    print("a is %, str is -%-\n", a, str);  // => a is 4, str is -4-
    print("str is type %\n", type_of(str)); // => str is type string
    
    // 比较函数：
    n := compare(str1, str2); // (3) 
    print("n is %\n", n);       // => 1
    if n > 0  print("str1 comes after str2\n"); // => str1 comes after str2
    who := "Ant";
    if contains(str2, who)  print("%s are living in %\n", who, str2); // => Ants are living in Antwerp
    if begins_with(str2, who) {
        print("Antwerp is a city of ants!\n"); // => Antwerp is a city of ants!
    }

    // (4) 连接字符串和拆分字符串：
    print(join("a","b","c","d")); // => abcd
    print("\n");
    print(join(.. .["One", "Two", "Three"], separator = "::")); // => One::Two::Three
    print("\n");
    print(join(.. .["One", "Two", "Three"], separator = "::", before_first = true, after_last = false)); 
    // => ::One::Two::Three
    print("\n");
    print(join(.. .["One", "Two", "Three"], separator = "::", before_first = true, after_last = true)); 
    // => ::One::Two::Three::
    print("\n");
    s := join(.. .["foo", "bar", "puf"], ", ");
    print("s is '%'\n", s); // => s is 'foo, bar, puf'
    s2 := "Hello, Sailor! How are you?";
    print("s2 splitted: %\n", split(s2, " ")); // => s2 splitted: ["Hello,", "Sailor!", "How", "are", "you?"]

    // 搜索：
    print("'on' is found at position % in %\n",find_index_from_left(str1, "on"), str1); // (5)
    // => 'on' is found at position 1 in London
    print("'on' is found at position % in %\n",find_index_from_right(str1, "on"), str1);
    // => 'on' is found at position 4 in London

    // (6) 修改：
    print("+"); print(trim("\t   Hello, Sailor!          \t")); print("+"); // => +Hello, Sailor!+
    print("\n");
    print(replace("Antwerpen", "n", "m")); // => Amtwerpem
    print("\n");
    print(slice("London", 2, 3)); // => ndo
    print("\n");
}
```
### 19.6.1 数字之间的转换

#### 19.6.1.1 字符串到数字
`string_to_int :: (str: string) -> int, bool;`
> 这是一个多返回值的函数，当 str 可以转换为 int 时，返回该值和 true；如果不能转换，则返回 0 和 false（见行 (1)）。
`string_to_float :: (str: string) -> float, bool;`（见行 (2)）。

具有签名的 `to_integer` 函数  
`to_integer :: (s: string) -> result: int, success: bool, remainder: string` 
在行 (2B) 中展示；它还展示了对 `success` 值的检查。  
使用 `string_to_int` 进行转换。

`parse_int` 和 `parse_float` 函数使用 `parse_token`，比字符串转换版本更健壮。

#### 19.6.1.2 数字到字符串
要实现这一点，可以使用 `sprint` 或 `tprint`（见行 2C），或在更复杂的情况下使用字符串构建器。

### 19.6.2 字符串比较
以下是最重要的几个函数的签名：
```jai
equal :: (a: string, b: string) -> bool #must; // 比较是区分大小写的
equal_nocase :: (a: string, b: string) -> bool #must;
compare :: (a: string, b: string) -> int #must;   // 与 C 中的 strcmp 类似
compare_nocase :: (a: string, b: string) -> int #must;
contains :: (str: string, substring: string) -> bool #must;
contains :: (s: string, char: u8) -> bool;
begins_with :: (str: string, prefix: string) -> bool #must;
ends_with :: (str: string, suffix: string) -> bool #must;
```
在行 (3) 及其后的内容中可以看到这些函数的使用示例。

### 19.6.3 连接和拆分
以下是最重要的几个函数的签名：
```jai
join :: (inputs: .. string, separator := "", before_first := false, after_last := false) -> string;
split :: (str: string, separator: string) -> [] string;
split_from_left  :: (s: string, byte: u8) -> (found: bool, left: string, right: string);
```

`join` 接受任意数量的字符串，并将它们连接成一个字符串，如果需要的话用分隔符隔开。
`split` 则相反：它接受一个字符串和一个分隔符，并将字符串拆分成字符串数组。
在行 (4) 及其后的内容中可以看到这些函数的使用示例。

#### 19.6.3.1 遍历拆分结果
因为 split 总是返回一个 [] string，所以可以使用 for 循环遍历它，并处理每个拆分结果，如行 (4B) 所示。仅仅拆分/遍历/打印就可以用一行代码完成！

还存在一些路径函数（如 path_decomp、path_filename、path_extension 等），在处理文件名时非常有用。

### 19.6.4 搜索
以下是几个重要的函数签名：
```jai
find_index_from_left  :: (s: string, byte: u8) -> s64;
find_index_from_left  :: (s: string, substring: string) -> s64;
+ _from_right 版本
```
### 19.6.5 修改
一些重要的函数包括：
```jai
trim_left, trim_right, trim
replace_chars :: (s: string, chars: string, replacement: u8);
replace :: (s: string, old: string, new: string) -> (result: string, occurrences: int);
to_lower_in_place :: (s: string);
to_upper_in_place :: (s: string);
slice :: inline (s: string, index: s64, count: s64) -> string;
```

## 19.7 C 字符串
Jai 字符串不以零字节 \0 结尾。这与以 '0' 结尾的 C 字符串不同，C 字符串在 Jai 中的类型是 *u8。
Jai 字符串比 C 字符串更安全，因为它们存储了字符串的长度（count），因此可以对字符串进行边界检查（参见 § 19.4.1）。

另一方面，Jai 程序需要与 C 程序/库协同工作，因此 Jai 必须能够良好地与 C 字符串交互。
为了更方便地与 C 通信，像 `greeting :: "Hello"` 这样的常量 Jai 字符串由编译器构造为以 '0' 结尾。

以下是最重要的 C 字符串操作函数：
```jai
to_c_string :: (str: string) -> *u8; // 注意：此函数在堆上分配内存
to_string :: 接受一个 *u8（一个 C 字符串）或一个 []u8 并返回一个 Jai 字符串
c_style_strlen :: (ptr: *u8) -> int; 
```

以下是一些使用示例：

参见 *19.5_cstrings.jai*：

```jai
#import "Basic";
#import "String";

main :: ()  {
    str1 := "London";
    c_string := to_c_string(str1); // c_string 是以 0 结尾的
    defer free(c_string); // (1)
    print("the C string is %\n", c_string); // => the C string is 1ad_d867_56f0
    print("the C string is %\n", << c_string); // => the C string is 76 // 'L' 的 ASCII 值
    print("Its length is %\n", c_style_strlen(c_string)); // => Its length is 6
    // 另一种方式：
    len := 0;
    while << c_string {
        len += 1;
        c_string += 1; // (2) 指针运算
    }
    print("The length of c_string is %\n", len); // => The length of c_string is 6
    print("the original string is %\n", to_string(c_string)); 
    // => the original string is London
}
```
C 字符串的内存需要被释放，如 (1) 行所示使用 `free`。
围绕 (2) 行的 while 循环展示了如何通过解引用和递增指针来获取 C 字符串的长度。当 c_string 指向结尾的 0 值时，其值会被评估为 false，while 循环终止。


[19B - 获取命令行参数](/jai/03-data/19B_Get_command-line_arguments)  
[19C - 获取控制台输入](/jai/03-data/19C_Get_console_input)   
[19D - 比较结构体的字段名](/jai/03-data/19D_Comparing_field_names_of_structs)