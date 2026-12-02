---
title: Jai 语言路线图（Planned / Not planned / Proposed）
section: 现状与路线图
---

# Jai 语言路线图（计划 / 不计划 / 提议）

## 计划

以下是计划添加到 Jai 中的一些功能。

- 自动构建管理——程序指定如何构建它
- 捕获
- LLVM 集成
- 自动版本控制（见下文）
- 更好的并发模型
- 命名参数传递
- 宽松的许可证

## 不计划

Jai 不会包含以下功能：

- 智能指针
- 垃圾回收
- 任何形式的自动内存管理
- 模板或模板元编程
- RAII
- 子类型多态
- 异常
- 引用
- 虚拟机（至少不是通常意义上的——见下文）
- 预处理器（至少不是类似 C 的——见下文）
- 头文件

如果你觉得 Jai 是一种现代高级语言却缺少上述某些功能听起来有些奇怪，那么请考虑 Jai 并不是像 Java 或 C# 那样高级。它更倾向于成为一种更好的 C。它希望允许程序员根据自己的需求达到尽可能低的级别。像垃圾回收和异常这样的功能会阻碍低级编程。

进一步说明
=============

**采用**

不为游戏开发编写一种全新的语言的一个有力论点是，当前游戏引擎中 C 和 C++ 代码的动量和数量太高，而切换到一种新语言所带来的好处却太少。Blow 认为引擎会定期重写其代码库，而由于 Jai 和 C 非常相似，因此 C 代码和 Jai 代码可以在重写过程中并存。由于 C 和 Jai 可以无缝互操作，因此可以基于现有的 C 库构建 Jai 代码。事实上，Blow 使用 OpenGL 和 [stb_image](https://github.com/nothings/stb/blob/master/stb_image.h) 库的 C 接口来编写他的 Jai 测试代码。因此，用 Jai 替代 C 和 C++ 不会增加开发成本。同时，用一种拥有 C 所有优点但缺点更少的语言替代 C，意味着程序员会更快乐，从而更高效。

**为什么不使用 C++/Rust/Go/D/SWIFT/HASKELL/LISP 等？**

这些是强大的语言，但它们都不包含游戏程序员需要的（或缺乏的）功能组合。对于需要直接控制内存布局的游戏程序员来说，自动内存管理是不可行的。任何解释型语言都会太慢。仅函数式语言是无谓的限制。仅面向对象语言则过于复杂。

Jai 的理念是开发一种具有游戏程序员所需特性的新语言，同时不包含他们不需要的特性。
## 建议特性

这些是尚未实现的一些建议特性。据我所知，它们目前尚未包含在语言中。语法是初步的，可能会发生变化。

- 联合分配：

```cpp
Mesh :: struct {
    name: string;
    filename: string;
    flags: uint;

    positions: [] Vector3;
    indices: [] int;        @joint positions
    uvs: [] Vector2;        @joint positions
}

example_mesh: Mesh;
example_mesh.positions.reserve(positions: num_positions,
                               indices: num_indices,
                               uvs: num_uvs);
```

在这里我们希望避免多次内存分配，因此让编译器在 positions、indices 和 uvs 之间进行联合分配，并相应地划分内存。目前在 C 中这是手动完成的，容易出错。

- 可选类型：

```cpp
do_something :: (a: Entity?) {
    a.x = 0; // 错误!
    if (a) {
        a.x = 0; // 正确
    }
}
```

这里的目的是防止导致崩溃的最常见原因之一，即空指针解引用。上面代码中的 ? 表示我们不知道指针是否为空。在未检查指针是否为空的情况下尝试解引用变量会导致编译期错误。

- 自动版本控制：

```cpp
Entity_Substance :: struct { @version 37
    flags: int;
    scale_color: Vector4;   @15
    spike_flags: int;       @[10, 36]
}
```

在这里我们为数据结构提供标记，指示编译器每个成员在哪个版本的结构体中存在。这些版本控制方案将作为自动序列化/内省接口的一部分使用，但除此之外没有更多细节，除了语言应具备一定的内省能力。