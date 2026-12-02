---
title: 04C The Preload module
section: 上手环境
---

# 4C - 预加载模块
我们已经讨论过基础模块，它对于打印和许多其他功能是必需的。但还有一个 _预加载_ 模块，它更加基础，并且每当 Jai 编译器启动时都会隐式加载，因此不需要显式导入。
它包含编译器编译用户源代码所需的最小定义。

它包含 _操作系统_ 的枚举、_类型信息_ 的定义、_分配器、日志器、堆栈跟踪、上下文、临时存储、源代码位置、数组视图和可变数组_ 的定义。
它还包含非常底层的函数或 **内建函数**，这些函数非常类似于对应的 C 函数，例如以下所示。

  memcpy :: (dest: *void, source: *void, count: s64) #intrinsic;
	memcmp :: (a: *void, b: *void, count: s64) -> s16  #intrinsic;
	memset :: (dest: *void, value: u8, count: s64)     #intrinsic;
   
**memcpy** 将 source 中的 count 字节复制到 dest 中。
**memcmp** 比较 a 和 b 的前 count 字节，其返回值小于 0 表示 a 小于 b，大于 0 表示 a 大于 b，等于 0 表示 a 等于 b。
**memset** 将 dest 中的 count 字节设置为 value。

> 注意这些函数通过 #intrinsic 指令进行标记。

有关示例代码，请参见 *4.2_intrinsics.jai*:
```jai
#import "Basic";

main :: () {
    x: int = 42;
    y: type_of(x);

    memcpy(*y, *x, size_of(type_of(x)));    // (1)
    print("y is %\n", y);  // => y is 42; 
}
```