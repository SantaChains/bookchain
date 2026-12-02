---
title: 29A Interacting with C
section: 系统编程
---

# 29 与 C 交互
我们曾在 § 1B - 1.1.2 中将 Jai 与 C/C++ 进行了比较。在 § 19.7 中，我们讨论了如何从 Jai 中使用 C 字符串及其差异。
在本节中，我们将有效地让 C 代码和 Jai 代码协同工作。Jai 可以表明它将使用一个 C 函数，或通过其 Foreign Function Interface (FFI) 调用 C 库。

## 29.1 为什么调用 C？
调用 C 并不是出于性能原因，基准测试表明 Jai 的性能与 C 相当（参见 § 1B 1.1.1）。但当然，存在一个完整的现成 C 库宇宙，可以开箱即用（尤其是在游戏开发中，有用于图形显示的库，参见 § 33）。
C 可以用于加速项目的开发，这样你就无需从一开始就全部用 Jai 编写。
此外，它还可以简化现有 C 项目向 Jai 的迁移：项目部分可以逐步转换为 Jai，而 Jai 部分可以调用剩余的 C 模块。

## 29.2 如何调用 C？#foreign 指令
要访问一个 C 函数，请在 Jai 声明的 C 函数之后使用 **#foreign** 指令。在 `#foreign` 之后，必须指定包含该函数的 C 库的名称。编译器随后将在 Jai 代码中导入具有指定名称的 C 函数。你还可以如下面 lz4 示例所示为函数指定一个替代名称。

> #foreign 指定一个外部（C）过程

_一些示例：_
这些语句分别寻找名为 `rand`、`clock`、`strlen`、`array_count` 和 `printf` 的 C 函数，其签名与所示相同，并从 C 标准库 `libc`（在 Linux 上）导入它们。

`rand :: () -> s64                            #foreign libc;`  
`clock :: () -> s64                           #foreign libc;`  
`strlen := (s: string) -> int                 #foreign libc;`  
`array_count := (array: Any [] *) -> int      #foreign libc;`    
`printf := (s: string, args: ..[] Any) -> int #foreign libc;`    

由于这些语句用于 Jai 代码，因此签名必须使用 Jai 语法，并使用与原始 C 类型对应的 Jai 类型。这些示例中的 C 库是 `libc`。

使用 **#system_library** 指令来指定一个操作系统系统文件（库）作为常量，用于外部函数。
例如，声明 `libc` 为：`libc :: #system_library "libc";`

要使用 Windows 版本的 C 运行时，请指定：`crt :: #system_library "msvcrt";`  
要使用 Windows 的 `kernel32` 库，请指定：`kernel32 :: #system_library "kernel32";`  

链接到 DirectX 的 3D 渲染库，版本号为 11 的操作如下：     
`d3d11 :: #system_library "d3d11";`
## 29.3 映射动态库
动态库（.dll 或 .so 文件）中的函数也需要指定两个指令。

**#library** 指令指定一个文件（库）用于用 C、Jai 或其他语言编写的外部函数。  
例如，如果你想在 Jai 代码中使用 `lz4` 快速压缩 C 库，你可以这样指定：  
`lz4 :: #library "liblz4";`

外部库的路径最好相对于程序文件表达，例如：  
`FMOD :: #library "../../lib/fmod";`  

> 在 "" 中你可以写入库的完整路径  
> .dll（或 .so）文件必须复制到 Jai .exe 旁边 

然后你声明从该库中你想要使用的函数（它们的签名），例如：
```
LZ4_compressBound :: (inputSize: s32) -> s32    #foreign lz4;
LZ4_compress_fast :: (source: *u8, dest: *u8, sourceSize: s32, maxDestSize: s32, acceleration: s32)  
 -> s32  #foreign lz4;
LZ4_sizeofState :: () -> s32    #foreign lz4;
```
你也可以给它们在 Jai 代码中使用的新名称，如下所示：
```
compress_bound :: (inputSize: s32) -> s32 #foreign lz4 "LZ4_compressBound";
compress_fast :: (source: *u8, dest: *u8, sourceSize: s32, maxDestSize: s32, acceleration: s32)  
 -> s32 #foreign lz4 "LZ4_compress_fast";
size_of_state :: () -> s32 #foreign lz4 "LZ4_sizeofState";
```

有关如何从 Jai 源代码构建动态库并在另一个 Jai 文件中调用它的示例，请参见 § 30.13。

## 29.4 转换 C 头文件（.h）文件
Jai 不使用头文件，但 C 头文件包含 C 函数的签名。以下信息在转换此类代码时可能有所帮助：  

转换步骤如下：  
- 放入 `::`  
- 将返回类型移到最后  
- 添加 `#foreign` 库声明  
- 交换参数类型和名称。 

请注意以下几点：  
- C 中的 char 指针变为 `*u8`  
- 删除多余的前缀（即参数前的 const、宏等）  
- C 引用变为指针（即 & 变为 `*`）  
- 几乎总是为枚举指定 32 位大小，例如：  
   `IL_Result :: enum s32`，或 `D3DCOMPILE_FLAGS :: enum_flags u32`。  
- int 和 float 的大小可能难以确定；如果你无法从代码、注释或文档中推断出来，就使用 32 位版本；如果数据出现错误，尝试使用不同大小的类型。  
- 重命名任何与 Jai 关键字相同的 C 参数/变量：例如：context -> ctx。  
- 当代码编译并运行时，检查传递给库的数据：错误的值很可能表明结构体成员、变量、常量或参数的大小不正确。
## 29.5 Linux 示例 
参见 *29.1_call_c_linux.jai*:
```jai
// 该程序仅在 Linux 上运行！
#import "Basic";

libc :: #system_library "libc";                 // (1)

// C 函数:                                 // (2)
rand :: () -> s64                                #foreign libc;
clock :: () -> s64                               #foreign libc;
strlen :: (s: string) -> int                     #foreign libc;
printf :: (s: string, args: ..[] Any) -> int     #foreign libc;

main :: () {
   print("%\n", rand());  // => 1804289383      // (3)
   print("%\n", clock()); // => 2446
}
```

在行 (1) 中我们声明了 Linux C 标准库 `libc`，行 (2) 及其后的内容声明了该库中的某些 C 函数。在行 (3) 及其后的内容中，我们从 Jai 调用了这些 C 函数中的部分。

## 29.6 Windows 示例 
### 29.6.1 调用系统库函数
参见 *29.2_call_c_windows.jai*:
```jai
// 该程序仅在 Windows 上运行！
#import "Basic";

// C 库:
crt      :: #system_library "msvcrt";            // (1)
kernel32 :: #system_library "kernel32";

// C 函数:                                  // (2)
rand :: () -> s64              #foreign crt;
clock :: () -> s64             #foreign crt;
strlen :: (s: string) -> int   #foreign crt;

main :: () {
    print("%\n", rand());  // => 41               // (3)
    print("%\n", rand());  // => 18467
    print("%\n", rand());  // => 6334 
    print("%\n", clock()); // => 4 
    
    str :: "hello";
    print("Length of str is %\n", strlen(str)); // => Length of str is 1 
}
```

在行 (1) 中我们声明了 Windows C 标准库 `crt`，行 (2) 及其后的内容声明了该库中的某些 C 函数。在行 (3) 及其后的内容中，我们从 Jai 调用了这些 C 函数中的部分。str 的长度为 1，因为 C 只看到指向第一个字节的指针。
### 29.6.2 调用用户定义的库函数
（此示例的源代码位于 _examples/29/mylib_，显示在 Windows 上，但步骤在 Linux 上相同。）

**步骤**  
_1) 编写你的 C 源代码_   
假设我们有一些有用的 C 函数（此处它们并不特别有用，但故意保持简单）存放在名为 *my.c* 的文件中：

```jai
int add_int(int a, int b) {                 // (1)
    return a + b;
}

double add_double(double a, double b) {     // (2)
    return a + b;
}
```

我们希望在 Jai 代码中调用这些函数。

_2) 编写你的 Jai 源代码_  

参见 *29.5_callc.jai*:
```jai
#import "Basic";

add_int    :: (a: s32, b: s32) -> s32                #foreign my;   // (3A)
add_double :: (a: float64, b: float64) -> float64    #foreign my;   // (3B)
my         :: #library "libmy";                                     // (4)

main :: () {
    print("%\n", add_int(3, 8));            // (5A) => 11
    print("%\n", add_double(38.3, 83.5));   // (5B )=> 121.8
}
```

在行 (3A-B) 中，我们把 C 函数的头文件转换为 Jai，并说明它们定义在一个名为 `my` 的 #foreign 库中。在行 (4) 中，我们告诉 Jai 实际的库名为 `libmy`。然后我们就可以像行 (5A-B) 中那样调用这些 C 函数。

此时当然还不能运行。使用 `jai 29.5_callc.jai` 编译这个程序会得到：  
`Error: D:/Jai/The_Way_to_Jai/examples/29/mylib/libmy.dll: 动态库加载失败。错误代码 126，信息：找不到指定的模块，行 (4)。`  
我们看到 Jai 正在寻找一个动态库文件 _libmy.dll_，但该文件还不存在！

_3) 编译你的 C 源代码_  
在终端窗口运行以下命令（我们使用 [gcc](https://winlibs.com/)）：  
`gcc -c my.c`  
这会创建一个对象文件 `my.o`，包含机器码。

_4) 创建 C 动态库 (.dll 或 .so)_  
使用 -shared 选项，并使用 -o 设置输出文件为 `libmy.dll`：  
`gcc -shared -o libmy.dll my.c`
这会创建一个动态库 `libmy.dll`（大小：89.650 字节）

如果我们现在编译我们的 Jai 程序，就不会再出现编译错误了。  
但会出现链接错误：  
`运行链接器: ... D:/Jai/The_Way_to_Jai/examples/29/mylib/libmy.lib ...
LINK : fatal error LNK1181: 无法打开输入文件 'D:\Jai\The_Way_to_Jai\examples\29\mylib\libmy.lib'`

看起来链接器需要一个导入库 `libmy.lib`，确实我们在巨大的链接命令中省略了这个文件名...

_5) 创建 C 导入库 (.lib)_  
这可以通过 gcc 工具链中的 `ar` 工具完成，我们需要使用步骤 3 的结果。执行命令：  
`ar rcs libmy.lib my.o`  
这会创建一个导入库 `libmy.lib`（大小：976 字节）

Windows 上的 dll 需要一个导入库（.lib）来进行链接。这个导入库只包含链接时使用的内容；它是一个更小的文件，因为它不包含实际的代码。包含完整库代码的普通静态库（也是 .lib）要大得多，链接时并不需要它。
6) 编译第2步的 Jai 代码  
运行命令：`jai 29.5_callc.jai`  
编译和链接现在工作正常。生成了一个可执行文件（此处为 `29.exe`）。

7) 运行前一步生成的可执行文件  
在终端中输入 `29`。这会显示：
```
11
121.8
```
非常棒！
## 29.7 回调与 #c_call 指令  
**#c_call** 指令用于指示一个过程遵循 C ABI 规范：它使该过程使用 C 调用约定。它用于与用 C 语言编写的库进行交互。

**#type** 指令让我们可以指定回调的预期参数，而不仅仅是使用 *void。  
`IL_Logger_Callback` 是一个具有这两个指令的回调函数示例。

参见 *29.3_c_call.jai*:
```jai
#import "Basic";

IL_LoggingLevel :: u16;
IL_Logger_Callback :: #type(level: IL_LoggingLevel, text: *u8, ctx: *void) -> void #c_call; // (1)

logger_callback :: (level: IL_LoggingLevel, text: *u8, ctx: *void) #c_call {  // (2)
    new_context: Context;  
    // print("I am in logger callback"); // (2B)
    // => 错误: 不能在 #c_call 过程中调用原生过程，除非使用 push_context。

    push_context new_context {
        log("%", to_string(text));
        print("I am in logger callback");
    }
}

main :: () {
    logger_callback(4, "You have been logged!", null);
    // => I am in logger callback
    // => You have been logged!
}
```

在行 (1) 中，我们声明一个名为 `IL_Logger_Callback` 的过程，其类型签名遵循并遵循 #c_call 规范。如果它不返回任何值，必须指定 `void`。  
这是 Jai 对来自头文件的 C 签名的实现：
`typedef void(*IL_Logger_Callback)(IL_LoggingLevel level, const char* text, void* context);`

然后我们定义一个具体的过程 `logger_callback`，其类型与 `IL_Logger_Callback` 完全相同。该过程创建了一个名为 `new_context` 的临时新 Context，并在此上下文中调用 `log` 过程来记录字符串 `text`。此类型为 `*u8`，因此它可能是一个 C 字符串。  
当我们编写一个实际的回调过程以与我们的定义一起使用时，我们需要在其中推送一个新的上下文。在行 (2B) 中，我们看到在 #c_call 过程中不能调用 `print`，但在 `push_context` 部分可以调用。  
（参见 https://jai.community/docs?topic=137 以更深入地讨论此情况。）
## 29.8 获取计算机名称：使用 #if、OS 和 C 交互
（示例改编自 */how_to/095_static_if.jai*）

查看 *29.4_get_computer_name.jai*:
```jai
#import "Basic";

alloc_string :: (data: *u8, bytes_excluding_zero: s64) -> string { 
    count := bytes_excluding_zero;
    assert(count >= 0);
    
    s: string;
    s.count = count;
    s.data  = alloc(count);
    memcpy(s.data, data, count);

    return s;
}

#if OS == .WINDOWS {                    // (1)
    kernel32 :: #system_library "kernel32";
    GetComputerNameA :: (lpBuffer: *u8, nSize: *u32) -> s32 #foreign kernel32; // (1B)

    get_computer_name :: () -> string {
        buffer: [500] u8;
        size: u32 = buffer.count;
        
        success := GetComputerNameA(buffer.data, *size); 
        if success return alloc_string(buffer.data, size);
        return copy_string("unknown");
    }
} else #if OS == .LINUX {               // (2)
    libc   :: #system_library "libc";
    size_t :: u64;
    gethostname :: (name: *s8, namelen: size_t) -> s32 #foreign libc; // (2B)

    get_computer_name :: () -> string {
        buffer: [500] u8;

        result := gethostname(cast(*s8) buffer.data, buffer.count); 
        if result != 0 return copy_string("unknown");
        return alloc_string(buffer.data, c_style_strlen(buffer.data));
    }
} else {
    // 回退到其他默认处理
    get_computer_name :: () -> string {
        return copy_string("unknown");
    }
}
    
main :: () {
    print("OS is %\n", OS);
    name := get_computer_name();                // (3)
    defer free(name);   
    print("The computer name is: '%'\n", name); // (4)
    // 在 Windows 上：
    // => OS is Windows
    // => The computer name is: 'DESKTOP-KN14QQK'
    // 在 Ubuntu 21 上：
    // OS is Linux
    // => The computer name is: 'ivo-B460MDS3H'
}
```

由于获取该信息的方式依赖于操作系统，我们需要编写（至少）两个不同的 `get_computer_name` 函数。这可以通过 #if 轻松管理（参见行 (1) 和 (2))。我们还需要一个平台无关的字符串分配函数；`alloc_string`。  
在 Windows 上，我们使用来自 kernel32 系统库的 `GetComputerNameA` 函数 (1B)。  
在 Linux 上，我们使用来自 libc 系统库的 `gethostname` 函数 (2B)。

由于 #if 的作用，只有当前操作系统指定的代码会被编译：在行 (3)，调用了操作系统特定的 `get_computer_name` 函数。在行 (4)，我们看到了不同计算机名称，恰好是我的 Windows 和 Ubuntu 机器的名称。
## 29.9 Bindings_Generator 模块  
当你希望在 Jai 项目中使用 C/C++ 库时，让 Jai 与之配合工作意味着为 C++ .h 头文件中的所有定义编写 Jai 签名。如果你需要手动完成这项工作，这通常是一项巨大且繁琐的任务。  
幸运的是，标准发行版附带了一个 *Bindings_Generator* 模块，它通过从 C/C++ 源文件生成 Jai 包装器（FFI 绑定）来自动化这项工作。这或许无法生成你所需的所有内容。考虑到大多数语言甚至都没有绑定生成器，使用它会让你感到相当满意。  
为了理解它是如何工作的，我们首先必须了解如何创建构建文件（参见 § 30）。然后我们将在 § 30B - 30.16 中以一个简单的 Cpp 库为例应用这一过程。