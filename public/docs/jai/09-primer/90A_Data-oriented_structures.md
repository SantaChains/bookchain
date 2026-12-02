---
title: 数据导向结构（SOA / AoS）
section: Primer 专题
---

# 数据导向结构（SOA / AoS）

## SOA 和 AOS

现代处理器和内存模型在遵循空间局部性时速度会显著提升。这意味着将同时被修改的数据组合在一起对性能是有利的。因此，将结构体从数组的结构（AoS）风格：

```cpp
struct Entity {
    Vector3 position;
    Quaternion orientation;
    // ... many other members here
};

Entity all_entities[1024]; // 一个结构体数组

for (int k = 0; k < 1024; k++)
    update_position(&all_entities[k].position);

for (int k = 0; k < 1024; k++)
    update_orientation(&all_entities[k].orientation);
```

转换为结构体数组（SoA）风格（以下为 C 语言对照）：

```cpp
struct Entity {
    Vector3 positions[1024];
    Quaternion orientations[1024];
    // ... many other members here
};

Entity all_entities; // 一个结构体数组

for (int k = 0; k < 1024; k++)
    update_position(&all_entities.positions[k]);

for (int k = 0; k < 1024; k++)
    update_orientation(&all_entities.orientations[k]);
```

可以显著提升性能，因为缓存缺失会减少。

然而，随着程序规模变大，重新组织数据变得越来越困难。测试一个简单更改是否对性能有影响可能需要开发者花费很长时间，因为一旦数据结构发生变化，所有操作该数据结构的代码都会出错。因此，Jai 提供了机制，可以在不破坏支持代码的情况下自动在 SoA 和 AoS 之间切换。例如：

```jai
Vector3 :: struct {
    x: float = 1;
    y: float = 4;
    z: float = 9;
}

v1 : [4] Vector3;     // 内存将包含：1 4 9 1 4 9 1 4 9 1 4 9

Vector3SOA :: struct SOA {
    x: float = 1;
    y: float = 4;
    z: float = 9;
}

v2 : [4] Vector3SOA;  // 内存将包含：1 1 1 1 4 4 4 4 9 9 9 9
```

回到我们之前的例子，在 Jai 中：

```jai
Entity :: struct SOA {
    position : Vector3;
    orientation : Quaternion
    // .. many other members here
}

all_entities : [4] Entity;

for k : 0..all_entities.count-1
    update_position(&all_entities[k].position);

for k : 0..all_entities.count-1
    update_orientation(&all_entities[k].orientation);
```

现在，只需在结构体定义处插入或删除 `SOA` 关键字，就可以在 SoA 和 AoS 之间进行转换，Jai 会在后台自动处理其余部分，使其按预期工作。