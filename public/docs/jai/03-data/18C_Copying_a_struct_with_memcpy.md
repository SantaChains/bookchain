---
title: 18C Copying a struct with memcpy
section: 数组与字符串
---

# 第18章C - 使用 memcpy 复制结构体
（示例取自 how_to\006_structs）

在 § 4C 中，我们看到了底层的 memcpy 函数。现在我们将使用它，通过一个静态数组作为中介，将一个结构体的内容复制到另一个结构体中。

查看 *18C_memcpy_struct.jai*:
```jai
#import "Basic";

Rectangle :: struct {  
    x0: float;   // 左下角的 X 坐标。
    y0: float;   // 左下角的 Y 坐标。
    x1: float;   // 右上角的 X 坐标。
    y1: float;   // 右上角的 Y 坐标。
    color_name: string;   
}

main :: () {
    r := Rectangle.{10, 5, 50, 55, "chartreuse"};   
    t: Rectangle;
    print("复制前，t 是: %\n", t);

    S :: size_of(Rectangle);
    temporary: [S] u8;     // (1)
    memcpy(temporary.data, *r, S); // (2) 
    print("temporary 的内容，以字节表示: ");
    for temporary print("% ", formatInt(it, base=16, minimum_digits=2)); // (3) 
    print("\n");
    memcpy(*t, temporary.data, S);   // (4) 
    print("复制后，t 是: %\n", t);
}

/*
复制前，t 是: {0, 0, 0, 0, ""}
temporary 的内容，以字节表示: 00 00 20 41 00 00 a0 40 00 00 48 42 00 00 5c 42 0a 00 00 00 00 00 00 00 b8 51 4d b7 f7 7f 00 00
复制后，t 是: {10, 5, 50, 55, "chartreuse"}
*/
```

在行 (1) 中，我们定义了一个静态的字节数组 `temporary`，其数量等于结构体的大小。  
在行 (2) 中，我们使用 `memcpy` 将 r 的数据复制到 `temporary` 中。行 (3) 通过一个 for 循环打印出字节。行 (4) 然后将数据从 `temporary` 复制到一个新的 Rectangle t 中。