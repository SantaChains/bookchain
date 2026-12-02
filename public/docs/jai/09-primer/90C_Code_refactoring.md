---
title: Code Refactoring
section: Primer 专题
---

所有代码在其生命之初都存在于某种代码块中，之后才会被用于更一般的情况。Jai 有一些特殊的语法可以帮助程序员将代码从特定情况提取到一般情况中，以促进代码重用。

举个例子，假设你正在编写如下代码：

```cpp
draw_particles :: () {
    view_left: Vector3 = get_view_left();
    view_up: Vector3 = get_view_up();

    for particles {
        // 在 for 循环中，"it" 对象是当前对象的迭代器。
        particle_left := view_left * it.particle_size;
        particle_up := view_up * it.particle_size;

        // m 是一个全局对象，帮助我们构建要发送给图形 API 的网格
        m.Position3fv(it.origin - particle_left - particle_up);
        m.Position3fv(it.origin + particle_left - particle_up);
        m.Position3fv(it.origin + particle_left + particle_up);
        m.Position3fv(it.origin - particle_left + particle_up);
    }
}
```

这些网格生成调用实际上是某种通用四边形渲染的特例，因此可以提取到另一个函数中，以便在其他地方使用。Jai 使这种重构非常简单。第一步是使用一个新的作用域和特殊的捕获语法将代码封装起来。

```cpp
particle_left := view_left * it.particle_size;
particle_up := view_up * it.particle_size;
origin := it.origin;

[m, origin, particle_left, particle_up] {
    m.Position3fv(origin - particle_left - particle_up);
    m.Position3fv(origin + particle_left - particle_up);
    m.Position3fv(origin + particle_left + particle_up);
    m.Position3fv(origin - particle_left + particle_up);
}
```

(_免责声明:_ 此步骤尚未实现。这是计划中的功能之一。) `[m, origin, particle_left, particle_up]` 表示一个捕获，防止在新括号内的作用域中访问不在捕获列表中的任何对象。请注意，我们不得不将 `it.origin` 改为 `origin`，并将 `origin` 添加到捕获列表中——`it` 没有被捕获，因此在内部作用域中不可用。

捕获有助于我们在此处进行代码重构，但它们在其他方面也能提供帮助。例如，当程序员将代码从单线程迁移到多线程时，捕获可以确保只访问线程局部数据。捕获是一种保险，确保捕获内的代码仅读取或写入捕获中指定的状态。

现在我们已经识别了代码中所有依赖外部事物的部分，因此我们提高了代码的卫生性，并使其易于将这段代码提取到自己的函数中。现在我们希望继续下去，以便在其他地方使用四边形绘制代码。因此，我们将这个块捕获转换为一个函数：

```cpp
particle_left := view_left * it.particle_size;
particle_up := view_up * it.particle_size;
origin := it.origin;

() [m, origin, particle_left, particle_up] {
    m.Position3fv(origin - particle_left - particle_up);
    m.Position3fv(origin + particle_left - particle_up);
    m.Position3fv(origin + particle_left + particle_up);
    m.Position3fv(origin - particle_left + particle_up);
} (); // 调用函数
```
注意我们唯一需要做的改变是添加函数语法 `()`。捕获部分保持不变。因此我们从一个被阻塞的捕获转变为一个函数，几乎没有什么努力。现在如果我们喜欢，可以将向量移动为函数参数：

```cpp
(origin: Vector3, left: Vector3, up: Vector3) [m] {
    m.Position3fv(origin - left - up);
    m.Position3fv(origin + left - up);
    m.Position3fv(origin + left + up);
    m.Position3fv(origin - left + up);
}
```

通过参数名，我们能够将函数作用域内的变量名更改以匹配新的函数名。现在我们可以使用这个函数绘制任何类型的四边形，而不仅仅是粒子。捕获保留 `m`，因为它是一个全局对象，不需要作为参数传递。现在我们有了一个匿名的、局部作用域的函数，可以在我们的绘制代码中使用：

```cpp
draw_particles :: () {
    view_left: Vector3 = get_view_left();
    view_up: Vector3 = get_view_up();

    for particles {
        particle_left := view_left * it.particle_size;
        particle_up := view_up * it.particle_size;

        (origin: Vector3, left: Vector3, up: Vector3) [m] {
            m.Position3fv(origin - left - up);
            m.Position3fv(origin + left - up);
            m.Position3fv(origin + left + up);
            m.Position3fv(origin - left + up);
        } (origin, particle_left, particle_up);  // 使用指定参数调用函数
    }
}
```

匿名函数对于作为其他函数的参数传递很有用，这种语法使它们易于创建和操作。下一步是给我们的函数命名：

```cpp
draw_quad :: (origin: Vector3, left: Vector3, up: Vector3) [m] {
    m.Position3fv(origin - left - up);
    m.Position3fv(origin + left - up);
    m.Position3fv(origin + left + up);
    m.Position3fv(origin - left + up);
}

draw_quad(origin, particle_left, particle_up);
```

现在如果我们喜欢，可以在局部作用域中多次调用它。但我们希望从全局作用域访问我们的四边形绘制函数。将函数移出局部作用域不需要对函数代码做任何更改：

```cpp
draw_quad :: (origin: Vector3, left: Vector3, up: Vector3) [m] {
    m.Position3fv(origin - left - up);
    m.Position3fv(origin + left - up);
    m.Position3fv(origin + left + up);
    m.Position3fv(origin - left + up);
};

draw_particles :: () {
    view_left: Vector3 = get_view_left();
    view_up: Vector3 = get_view_up();

    for particles {
        particle_left:= view_left * it.particle_size;
        particle_up:= view_up * it.particle_size;

        draw_quad(particle_left, particle_up, origin);
    }
}
```

Jai 的函数语法的优势在于，无论函数是匿名函数、局部函数（即位于另一个函数的作用域内）、类的成员函数还是全局函数，其语法都不会改变。这与 C++ 不同，在 C++ 中，局部函数被称为 lambda，其语法与成员函数完全不同，成员函数必须带有类名和 `::` 等，这与全局函数的语法略有不同。结果是，当代码成熟并从局部上下文转移到全局上下文时，重构的工作量可以以最少的修改完成。
以下是 Jai 的代码成熟过程：

```cpp
                                 { ... } // 匿名代码块
                       [capture] { ... } // 捕获代码块
     (i: int) -> float [capture] { ... } // 匿名函数
f :: (i: int) -> float [capture] { ... } // 命名局部函数
f :: (i: int) -> float [capture] { ... } // 命名全局函数
```