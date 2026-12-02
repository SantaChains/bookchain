---
title: Reflection and Run-Time Type Information
section: Primer 专题
---

Jai 将所有类型信息存储在每个编译程序的数据段中。可以像这样查看：

```cpp
for _type_table {
    // 它是一个迭代器，正在检查的类型。it_index 是迭代索引，it 是一个整数
    print("%:\n", it_index);
    print("  name: %\n", it.name);
    print("  type: %\n", it.type); // type 是一个枚举，如 INTEGER, FLOAT, BOOL, STRUCT 等
}
```

所有结构体、函数和枚举都提供了完整的内省数据。例如，一个过程可能看起来像这样：

```cpp
print("% (", info_procedure.name);
for info_procedure.argument_types {
    print_type(it);
    if it_index != info_procedure.argument_types.count-1 then print(", ");
}
print(") ->");
print_type(info_procedure.return_type);
```

前面的代码可能打印出类似 `get_name(id : uint32) -> string` 的内容。一个枚举可以像这样查看：

```cpp
Hello :: enum u16 {
    FIRST,
    SECOND,
    THIRD = 80,
    FOURTH,
}

for Hello.names {
    print("Name: % value: %\n", Hello.names[it_index], Hello.values[it_index]);
}
```

此类反射数据可用于编写序列化过程，例如在网络实体复制和存档数据中常用。目前 C/C++ 的实现方法涉及大量运算符重载和预处理器指令。