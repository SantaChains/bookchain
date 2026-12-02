---
title: 28A Inline Assembly
section: 系统编程
---

# 28 内联汇编

## 28.1 内联汇编：是什么以及为什么
此特性允许通过 **#asm** 指令在 Jai 代码中包含汇编代码。此指令接受一个包含汇编指令的代码块，这些指令在代码的最后编译阶段被编译为机器指令。  
你只会在此代码部分需要极致性能时使用此功能。  
其巨大的优势也是与 Jai 语言的集成，而不是使用未集成的外部汇编器。  

汇编语言主要用于生成自定义 CPU 指令，支持 SIMD（单指令，多数据，详见：[Wikipedia SIMD](https://en.wikipedia.org/wiki/Single_instruction,_multiple_datainstructions)）用于并行化数据转换，或者显式控制代码生成以获得最优化的代码。  
目前仅支持 x86-64 平台。未来将添加其他指令集。  
内联汇编不支持跳转、分支、NOP（无操作指令）或调用函数；请使用 Jai 来实现这些功能。  

**#bytes** 指令将单个字节作为机器代码放入你的程序中。这可以用于编写自己的汇编器。  

内联汇编被用于一些关键性能标准模块中，例如：  
* _Basic_ 中 Apollo Time 的内部实现使用内联汇编。  
* 其他内联汇编示例可以在：_modules/Atomics_（例如 `lock_xchg` 用于 atomic_swap），*modules/Bit_Operations*，*modules/Runtime_Support* 中找到。  
* 模块 *Machine_X64.jai* 包含用于 64 位 Intel x86 机器的有用例程。  

_当前汇编限制_  
当前汇编中没有 goto 语句，也没有跳转指令。没有调用指令，你不能在汇编块中间调用函数。
## 28.2 Jai 与内联汇编如何交互？- 声明变量  
在 Jai 代码中，我们可以这样开始一个内联汇编块：  
```jai
#asm {
    ...
}
```

此块中的所有语句形式为：  
`mnemonic operand, operand, operand, ...`   
其中 mnemonic 是一个操作的名称，如 add 或 move。  
操作数可以是变量名或字面值；这些值存储在 *通用寄存器* 中，简称 **gpr**。任何现代 CPU 都有 8 到 32 个 gpr。

多个 #asm 块可以出现在 Jai 代码中。  
这样的块并不会定义一个新的作用域。在 #asm 块定义的作用域中定义的 Jai 变量在其中是可见的，也可以被修改，如下面的例子所示：

参见 *28.1_jai_asm1.jai*:
```jai
#import "Basic";

main :: () {
    count := 10;          // (1)

    #asm {
        add count, 17;    // (2)
    }

    print("count is %\n", count); // => count is 27
}
```
在 Jai 中，第 (1) 行定义的变量 `count` 存储在栈上，可以在 #asm 块中访问，其中它被存储在 gpr 中。  
在第 (2) 行，17 被加到它上面。在汇编中，`add a,b` 等同于 a += b（或 a = a + b）。  
Jai 会看到这一点并打印出修改后的值 27。在 #asm 块中，count 是一个命名的 gpr。

我们也可以在汇编块中定义变量，并让它们与 Jai 变量交互，如下所示：

参见 *28.2_jai_asm2.jai*:
```jai
#import "Basic";

main :: () {
    count := 10;

    #asm {
        var1: gpr;          // (1) 
        mov.q var1, 17;     // (2) - 将 17 赋值给 var1

        // mov var2: gpr, 10;   // (3A) 
        mov var2:, 10;          // (3B)
    
        add count, var1;    // (4) (10 + 17)

    }
    // print("var1 is now %\n", var1); // (5)
    // => Invalid % index 1 in the format string "var1 is now %
    // " at character 13. (There are only 0 insertable arguments.)  
    // var1 is now

    print("count is now %\n", count);
    // => count is now 27
}
```
在第 (1) 行，显式声明了一个寄存器变量 var1 作为 gpr，第 (2) 行将值 17 存储在其中。该行使用了一个显式的操作数大小 *.q*，这意味着一个 64 位的操作数大小。  
因为我们处于 64 位模式下，使用 #asm 时，默认隐式使用的操作数大小是 64 位。

> #asm 使用自动寄存器映射，因此你可以像在 Jai 编程中一样使用熟悉的高级名称。

了解这一点后，这两条语句可以像第 (3A-B) 行那样组合使用，其中声明了一个 gpr 变量 var2 并将值 10 存储在其中。在第 (3B) 行，我们隐式声明了 var2，而无需指定类型。因此从 (1-2) 到 (3A) 到 (3B) 得到最简形式。  
在第 (4) 行，var1 被加到 `count` 上，Jai 打印出其新的值 27。

> Jai 无法看到 #asm 块中声明的值，正如第 (5) 行的错误所示。此外，在 #asm 块中声明的变量不能在 Jai 中重新声明。

**跨块 #asm 引用**
#asm 块也可以被命名，以便变量可以跨块引用：
```jai
block_1 :: #asm { pxor x:, x; }
block_2 :: #asm { movdqu y:, block_1.x; }
```
跨块 #asm 引用可使您的寄存器在过程中保持存活。LLVM 优化可能会在需要时将它们溢出。

**练习**
声明一个类型为 int 的 `result` 变量。编写一个 #asm 块，将 42 和 13 相加，并将结果存储在 `result` 中。通过打印 `result` 来验证。
(参见 *asm1.jai*)
## 28.3 一些背景信息

### 28.3.1 内联汇编指令概述
#asm 中使用的助记符与 Intel 和 AMD 提供的官方助记符相同。  
在这里可以找到 [指令列表](https://www.felixcloutier.com/x86/index.html)。

### 28.3.2 大小缩写列表
这些指定赋值大小：

* .b 是一个字节（8 位整数）。
* .w 是一个常规字（16 位整数）。
* .d 是双字（32 位整数）。
* .q 是四字（64 位整数）。
* .x 表示 SSE 在特性集中，xmmword（128 位）
* .y 表示 AVX 在特性集中，ymmword（256 位）
* .z 表示 AVX512F 在特性集中，zmmword（512 位）

在传统的汇编中，你通过寄存器名称指定操作数大小（如 ax/eax/rax）。在这里这些名称未被使用，大小是附加在助记符上的。

由于我们处于 64 位模式，64 位操作数大小是默认的隐式大小，用于标量操作。
在处理向量操作时，根据计算机的特性集使用 .x、.y 或 .z。

### 28.3.3 汇编语言数据类型
类型包括：`gpr`、`imm`、`mem`、`str`、`vec` 和 `omr`。
* gpr 表示通用寄存器。
    gpr.a 表示 gpr 必须固定到寄存器 a（例如 EAX: gpr === a），
    pool: 32 位模式下为 8，64 位模式下为 16
* imm8 是一个 8 位立即数
* mem 表示操作必须是内存操作数（例如 lea.q [EAX], rax）
* str 表示栈寄存器，pool: 8（主要用于传统指令，由 FPU 和 MMX 指令使用）。
* vec 表示向量类型。用于处理 SIMD 指令，pool: 32 位模式下为 8，64 位模式下在 AVX512 之前为 16，AVX512 之后为 32
* omr 表示操作掩码寄存器，仅在 AVX512 中可用

### 28.3.4 汇编特性标志
有时一个 #asm 块会被声明如下：
`#asm AVX, AVX2 { }`   
AVX 和 AVX2 被称为汇编特性标志。这些是什么？  
x86 并没有一组单一的指令集。相反，存在特性标志，用于指示 CPU 是否支持特定的指令集。

一些指令集包括：
* AVX（高级向量扩展）
* AVX2（Haswell 新指令）
* AVX-512（扩展到 512 位）
* MMX（MMX 指令）
* SSE3（SSE3 指令）

### 28.3.5 寄存器列表
允许的寄存器包括：   
*a, b, c, d, sp, bp, si, di*
或一个 0 到 15 之间的整数（表示从 xmm0 到 xmm15 的 SIMD 寄存器）。

`===` 运算符用于将值放入寄存器，例如：
`result === a`  // result 表示为寄存器 a
### 28.3.6 Machine_X64 模块
该模块包含用于 64 位 Intel/AMD x86 计算机架构机器的有用例程，例如：

* `prefetch` : 一种通过在内存需要之前开始获取操作来加快速度的方法；例如：`prefetch(array.data, Prefetch_Hint.T0);`
* `mfence` : 内存屏障 - 对在 mfence 指令之前发出的所有内存加载和存储指令执行串行化操作
* `pause`
* `get_cpu_info` : 获取 CPU 信息并检查特定汇编指令是否可用，例如：

该模块还包含一个功能标志列表（参见 § 28.6），可用于例如 `x86_Feature_Flag` 枚举中。

（了解更多详情：请参阅 [Community Wiki](https://jai.community/docs?topic=178)）

## 28.4 立即操作数
使用 § 28.3.2 中的大小，我们可以执行以下 `mov` 指令。我们只需确保值的位数适合所指示的位大小。  
如果不合适，就会出现错误，如（1）所示。

参见 *28.3_immediates.jai*:
```jai
#import "Basic";

main :: () {
    #asm {
        mov.b b1:,  255;
        mov.b b2:, -127;
        // mov.b b3:, 256; // (1) => 错误：未找到匹配的指令形式...

        mov.w w1:,  65535;
        mov.w w2:, -32768;
        mov.d d1:,  4294967295;
        mov.d d2:, -2147483648;
        mov.q q3:,  18446744073709551615;
        mov.q q4:, -9223372036854775808;

        mov.q q1:,  2147483647;
        mov.q q2:, -2147483648;

        mov.d f1:, 133.247;
        mov.q f2:, 133.247;
    }
}
```

这些指令中使用的类型根据大小为 imm8 到 imm64。
## 28.5 分配与固定
编译器实现寄存器分配以将变量替换为寄存器，允许你使用变量名来传达数据流，与高级代码中的方式相同。寄存器分配器会考虑变量的生命周期。  
你也可以直接使用寄存器的名称（参见 § 28.3.5）来在其中分配值：

查看 *28.4_allocation_pinning.jai*:
```jai
#import "Basic";

main :: () {
    // 使用 gpr:
    #asm {
        mov a:, 32; // (1) 
        mov c:, 16; // (2) 
        add a,  c;  // (3) 
    }

    #asm {
        t: gpr === a; // (4) 
        u: gpr === c; // (5)
        v: vec === 9; // (6)
        mov w: gpr === 15, 10; // (7)
    }

    x: u64 = 197589578578;
    y: u64 = 895173299817;
    z: u64 = ---;

    #asm {
        x === a; // (8) 
        z === d; // (9) 
        mul z, x, y;
    }

    print("x * y = % : %\n", z, x);  (10)
    // => x * y = 9588 : 9532886391493626018
}
```
 
在行 (1-2) 中，寄存器 a 和 c 被分配，它们在行 (3) 中被释放。  
在第二块中的行 (4)，我们看到如何使用运算符 `===`：变量 `t` 被固定到 gpr 'a'（0/al/ax/eax/rax）。  
同样地，在 (5) 中，`u` 被固定到 gpr 'c'（1/cl/cx/ecx/rcx），在 (6) 中，'v' 被固定到 vec '9'（xmm9/ymm9/zmm9）。  
运算符 `===` 用于将变量固定到通用寄存器。在这个简化的字节交换示例中，结果被分配到一个寄存器。运算符 `===` 可以用于映射到寄存器 a、b、c、d、sp、bp、si、di 或一个介于 0 到 15 之间的整数。  
在行 (7) 中，这是内联写法。这是我们之前看到的推断操作数的冗长版本，如果你想明确指定整个声明，可以显式地写出。

在第三块中，我们在 asm 中将 x 和 y 相乘，并将结果存入 z。相乘操作需要 d 寄存器和 a 寄存器。行 (8) 将高级变量 `x` 固定到 gpr 'a'，以满足 `mul` 的要求。行 (9) 对变量 `z` 同样固定到 gpr 'd'。  
在行 (10) 中，z 未初始化，因此包含其之前的值。

## 28.6 特性标志
这些特性标志是在 § 28.3.4 中引入的。特性标志可以在全局构建级别或每个 asm 块级别上指定，也可以两者都指定。在两个级别上指定的标志会相加。

### 28.6.1 全局构建级别
要在全局构建级别指定标志，你需要设置所需的标志，并在构建步骤中通过构建选项传递它们。这些标志与 CPUID 指定的特性位二进制兼容。

通过 *Machine_X64.jai* 中的 `enable_feature` 函数在 `build_options.machine_options.x86_features.leaves` 上设置特性位。
### 28.6.2 Asm-block 层级
除了全局构建标志外，你还可以为特定的 #asm 块指定额外的功能以启用。这些名称与 *Machine_X64.jai* 中的 `x86_Feature_Flag` 枚举匹配。  
通过以下方式列出功能标志：
```jai
    #asm AVX, AVX2 {
        ...
    }
```
现在你可以在该块中使用 AVX 和 AVX2 指令，即使我们的全局构建功能集未包含它们。

### 28.6.3 检查功能标志
要使用功能标志，你必须进行运行时检查并根据标志分支。在我们上面的例子中，我们必须检查当前硬件是否支持 AVX 和 AVX2，如果不支持，则分支到一个较旧的功能集。  

你可以使用 *Machine_X64* 模块中的 `get_cpu_info` 过程来测试哪些指令集可用：

参见 *28.5_get_cpu_info_feature_flags.jai*
```jai
#import "Basic";
#import "Machine_X64";

main :: () {
    cpu_info := get_cpu_info();         // (1)
    print("cpu_info: %", cpu_info);
    // => cpu_info: {INTEL, [3219913727, 4294636431, 0, 739248128, 289, 0, 10250153, 0, 3154117632, 0, 15]}
    if check_feature(cpu_info.feature_leaves, x86_Feature_Flag.AVX2) {  // (2)
        print("Yes, we have AVX2!"); // => Yes, we have AVX2!
        #asm AVX2 {
            pxor v1:, v1, v1;
        }
    } else {
         print("AVX2 is not available on this processor, we have to run our fallback path...");
    }   
}
```
我们在第 (1) 行调用该过程，并在第 (2) 行测试它是否具备 AVX2 功能。如果具备，我们将在 #asm 块中添加该标志。  
其中，我们有一个 `pxor` 指令，这是 256 位 .y 版本，因为这是 AVX 的默认操作数大小。在 AVX512 块中，默认操作数大小将是 512 位 .z。

#asm AVX, AVX2 允许进行 SIMD 操作（参见 [Advanced Vector Extensions](https://en.wikipedia.org/wiki/Advanced_Vector_Extensions)。）

## 28.7 使用 AVX 和 AVX2 SIMD 操作
由于 SIMD 涉及数组，我们首先必须了解如何将数组加载到 asm 内存中。
## 28.7.1 汇编内存操作数：将内存加载到寄存器
在 x86 中，存在几种具有格式 `base + index * scale + displacement` 的内存操作数。就像在传统的汇编语言中一样，你可以通过将它用方括号 [] 包裹来表示一个内存操作数。表达式的顺序是固定的，必须按照 base + index * scale + displacement 的顺序排列。你不能将 displacement 放在最前面，或者将 base 放在第二位等。这减少了当字段可能被误认为标识符时的歧义和混淆。scale 仅限于数字字面量 8、4 和 2。
以下是其他规则：  
* base - 必须存在，必须是 gpr  
* index - 可选，通常为 gpr，但在某些指令中也可以是 vec  
* scale - 仅在存在 index 时有效，可以是 1、2、4 或 8，省略时默认为 1  
* disp - 可选，是一个带符号的 8 位或 32 位整数字节偏移量

参见 *28.9_loading_memory*:
```jai
#import "Basic";

main :: () {
    array: [32] u8;
    pointer := array.data;
    #asm {
        mov a:, [pointer];       // (1) 
        mov i:, 10;              // 
        mov a,  [pointer + 8];   // (2)
        mov a,  [pointer + i*1]; // (3)
    }
}
```

第 (1) 行的指令实际上声明寄存器 a 为 array.data 指针。我们在第 (2) 行将指针移动到下一个字节。第 (3) 行展示了如何访问单个位。
## 28.7.2 SIMD 操作
以下是一些基本的 SIMD 向量代码，用于并行处理几个 32 位浮点数（同时进行）。  

查看 *28.6_simd.jai*:
```jai
#import "Basic";

main :: () {
  array := float32.[1, 2, 3, 4];
  ptr := array.data;
  print("array before: %\n", array); // => 1, 2, 3, 4
  #asm {                         // (1)
    v: vec;
    movups.x v, [ptr];
    addps.x v, v;
    movups.x [ptr], v;
  }
  print("array after: %\n", array); // => 2, 4, 6, 8

  array2 := float32.[1, 2, 3, 4, 5, 6, 7, 8];
  ptr2 := array2.data;
  print("array2 before: %\n",array2); // => 1, 2, 3, 4, 5, 6, 7, 8
  #asm AVX {                    // (2)
      v2a: vec;
      movups.y v2a, [ptr2];
      addps.y v2a, v2a, v2a;
      movups.y [ptr2], v2a;
  }
  print("array2 after: %\n", array2); // => 2, 4, 6, 8, 10, 12, 14, 16

  // SIMD:
  a: [16] u8;
  b: [16] u8;
  c: [16] u8;

  // 初始化 
  for i: 0..15 {
    a[i] = xx i;
    b[i] = xx (i+1);
  }

  ptr1 := a.data;
  ptr2b := b.data;
  ptr3 := c.data;

  #asm AVX, AVX2 {            // (3)
    movdqu.x v1:, [ptr1];     // v1 = [a]
    movdqu.x v2:, [ptr2b];    // v2 = [b]
    paddb.x  v3:, v1, v2;     // v3 = v1 + v2
    movdqu.x [ptr3],  v3;     // [c] = v3
  }

  print("a=%\n", a);
  print("b=%\n", b);
  print("c=%\n", c);
}


/*
array before: [1, 2, 3, 4]
array after: [2, 4, 6, 8]
array2 before: [1, 2, 3, 4, 5, 6, 7, 8]
array2 after: [2, 4, 6, 8, 10, 12, 14, 16]
a=[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
b=[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
c=[1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31]
*/
```
 
在行 (1) 中，.x 表示 4 个 32 位浮点数同时进行加法（并行）。
在行 (2) 中，.y 表示 8 个 32 位浮点数同时进行加法。
行 (3) 使用基本的 SIMD 向量代码，用于同时加法 8 位整数：.x 表示一个 128 位向量通道，由于 128/8 是 16，这段代码一次处理 16 个 8 位整数。我们使用 `paddb`，或加法打包整数的汇编指令，通过 SIMD 来对所有整数进行加法。
## 28.8 宏和asm
#asm 也可以在宏内部使用，允许将内联汇编与宏的功能结合起来。  
寄存器不能传递给其他过程，但你可以将内联汇编的寄存器传递给宏参数。  
由于这个原因不会生成额外的 mov 指令或其他指令。编译器只是将名称绑定在一起，使用相同的底层寄存器分配。  

这在下面的例子中使用：  
参见 *28.7_asm_and_macros.jai*:
```jai
add_regs :: (c: __reg, d: __reg) #expand {  // (1)
  #asm {
     add c, d;
  }
}

main :: () {
    #asm {            // (2)
        mov a:, 10;
        mov b:, 7;
    }

    add_regs(a, b);   // (3)

    c: u64 = ---;
    #asm {
        mov c, b;
    }
    print("c: %\n", c); // (4) => c: 17
}
```

在行 (1) 中我们定义了一个名为 `add_regs` 的宏，在行 (3) 中调用它。它接受两个参数 a 和 b，将它们压入两个类型为 `__reg` 的寄存器 c 和 d 中并相加。结果在行 (4) 中被打印出来。  
`add_regs` 或任何 #asm 块都不会返回任何值

## 28.9 编译期执行
#asm 块也可以在编译期运行，就像任何其他代码一样。代码被编译为机器码一次，并以原生速度运行，因此你可以期望它同样快速。

参见 *28.8_compile_time_exec.jai*:
```jai
#import "Basic";

do_some_work :: (a: int, b: int) -> int {
    #asm {
        add a, b;
    }
    return a;
}

A :: #run do_some_work(10, 13);

main :: () {
    print("A: %\n", A); // => A: 23 
}
```

## 28.10 其他有用的示例
## 28.10.1 通过指针操作数组
这个操作使用向量索引对内存操作数进行处理，称为 VSIB，在汇编文档中有所描述。
在以下示例中，我们有一个浮点数数组 `orig_arr`，一个索引掩码 `gather_indices`，以及目标数组 `dest_arr`。
为了更清楚地看到发生了什么，我们稍微打乱了索引。在 #asm 块中，我们按照 `gather_indices` 的顺序从 `orig_arr` 中取出元素，并放入 `dest_arr` 中。

见 *28.10_vsib1.jai*:
```jai
#import "Basic";

main :: () {
    orig_arr := float.[ 1, 2, 3, 4, 5, 6, 7, 8 ];
    gather_indices := u32.[ 0, 6, 5, 2, 3, 4, 1, 7 ];
    dest_arr: [8] float;

    orig_arr_ptr := orig_arr.data;
    gather_indices_ptr := gather_indices.data;
    dest_arr_ptr := dest_arr.data;

    #asm AVX, AVX2 {
        movdqu vindex:, [gather_indices_ptr];       // (1) 
        pcmpeqd gather_mask:, gather_mask, gather_mask; // (2)
        gatherdps gather_dest:, [orig_arr_ptr + vindex*4], gather_mask;
        movdqu [dest_arr_ptr], gather_dest;         // (3)
    }

    print("gather result: %\n", dest_arr);          // (4)
    // => gather result: [1, 7, 6, 3, 4, 5, 2, 8] 
}
```

在第 (1) 行，我们从 `gather_indices` 数组中加载用于索引的寄存器。在第 (2) 行，我们获取所有 1 的 gather 掩码，我们希望让所有通道都通过。
请注意，我们对索引进行了 4 倍缩放。这是因为这些是字节偏移量，我们需要以元素大小（32 位）的倍数进行步进，就像其他内存操作数一样。另外请注意，我们没有使用位移，但它被支持，并且行为与普通内存操作数相同。
在第 (3) 行，目标数组被填充，在 (4) 行，Jai 打印出结果。

## 28.10.2 加载有效地址（LEA）和加载与读取指令
以下是一个基本的加载有效地址示例。请注意，在 rax*4 中，常量必须放在寄存器之后。LEA 的解释 [这里](https://www.felixcloutier.com/x86/lea)。

见 *28.11_load_effective_address.jai*:
```jai
#import "Basic";

main :: () {
    rax := 5;
    rdx := 7;
    #asm {lea.q rax, [rdx];}
    #asm {lea.q rax, [rdx + rax*4];}
    print("rax is % and rdx is %", rax, rdx);
    // => rax is 35 and rdx is 7
}
```
## 28.10.3 获取并增加宏以增加变量
获取并增加指令通过指定的值增加内存位置的内容。这是从 `Godbolt` 转换的 C++ 获取并增加操作。此操作通常用于并发。更多信息请参见：[获取并增加](https://en.wikipedia.org/wiki/Fetch-and-add)

查看 *28.12_fetch_and_add.jai*:
```jai
#import "Basic";

global_variable := 108;

main :: () {
    fetch_and_add :: (val: *int) #expand {
        #asm {
            mov incr: gpr, 1;
            xadd.q [val], incr;     // (1)
        }
    }
    fetch_and_add(*global_variable);
    print("global_variable is %\n", global_variable);
    // => global_variable is 109
}
```
`global_variable` 通过第 (1) 行的 xadd.q 指令进行增加。

## 28.10.4 二进制交换
以下是如何在内联汇编中执行交换操作：

查看 *28.13_binary_swap.jai*:
```jai
#import "Basic";

main :: () {
    foo : u16 = 0xff00;
    print("%\n", formatInt(foo, base=16)); // => ff00
    #asm {
        mov a: gpr === a, foo;
        bswap.w a;
        mov foo, a;
    }
    print("%\n", formatInt(foo, base=16)); // => ff
    #asm {
        mov a, foo;
        bswap.w a;
        mov foo, a;
    }
    print("%\n", formatInt(foo, base=16)); // => ff00
}
```

## 28.10.5 重置最低设置位 (BLSR)
BLSR，或重置最低设置位，是一个将源的所有位复制到目标，并将最低有效位设置为零的指令。这等同于 a &= a-1。您可以在 [这里](https://www.felixcloutier.com/x86/blsr) 查找更多关于 BLSR 的信息。

查看 *28.14_blsr.jai*:
```jai
#import "Basic";

popbit :: (a: u64) -> u64 #expand {
  #asm { blsr.q a, a; }
  return a;
}

main :: () {
    a: u64 = 0xFF;
    print("%\n", formatInt(a, 2));
    a = popbit(a);
    print("%\n", formatInt(a, 2));
    a = popbit(a);
    print("%\n", formatInt(a, 2));
    a = popbit(a);
    print("%\n", formatInt(a, 2));
}

/*
11111111
11111110
11111100
11111000
*/
```
## 28.10.6 反转 64 位整数
这是从 Jai 社区维基中获取的代码，用于反转一个 64 位整数，源自 clang 内在函数的 objdump。movabs 可以被 mov.q 替代。

参见 *28.15_bit_reverse.jai*:
```jai
#import "Basic";

bit_reverse64  :: (x: u64) -> u64 #expand {
  // 修改自 clang objdump
  rdi: u64 = x;
  rax, rcx, rdx: u64;
  #asm {
    bswap.q   rdi;
    mov.q     rax, 1085102592571150095;
    and.q     rax, rdi;
    shl.q     rax, 4;
    mov.q     rcx, -1085102592571150096;
    and.q     rcx, rdi;
    shr.q     rcx, 4;
    or.q      rcx, rax;
    mov.q     rax, 3689348814741910323;
    and.q     rax, rcx;
    mov.q     rdx, -3689348814741910324;
    and.q     rdx, rcx;
    shr.q     rdx, 2;
    lea.q     rax, [rdx + rax*4];
    mov.q     rcx, 6148914691236517205;
    and.q     rcx, rax;
    mov.q     rdx, -6148914691236517206;
    and.q     rdx, rax;
    shr.q     rdx;
    lea.q     rax, [rdx + rcx*2];
  }
  return rax;
}

main :: () {
    x := cast(u64) 0xA;
    y := bit_reverse64(x);
    print("%\n", y); // => 5764607523034234880
    // 二进制转换这个数字:
    // 01010000000000000000000000000000000000000000000000000000000
}
```

0xA == 10 == 1010 二进制，因此反转后变为: 0101000...

## 28.10.7 使用 EVEX 进行广播、舍入和掩码操作
参见 how_to/900_inline_assembly.jai 中的 `advanced_features :: ()` 过程，最后三个示例。
要执行此代码，您的计算机必须支持 AVX512F 指令集。