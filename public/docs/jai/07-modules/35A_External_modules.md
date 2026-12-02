---
title: 35A External modules
section: 模块与生态
---

# 35 外部图形模块.

## 35.1 Raylib
[raylib](https://www.raylib.com/) 是一个简单且易于使用的视频游戏编程库。它支持多种目标平台。任何支持 C 语言和 OpenGL 图形（或类似图形）的平台都可以运行 raylib，或者可以非常容易地移植到该平台。

Jai 社区为绑定到 raylib 创建了几个模块版本：  
* [Raylib-Jai](https://github.com/shiMusa/Raylib-Jai) - 为 Raylib 4 自动生成的绑定  
* [Raylib-Jai 示例](https://github.com/kujukuju/raylib-jai) - 包含直接 Jai 实现的 [raylib 示例](https://www.raylib.com/examples.html)。  
* [jai_raylib_module](https://git.koikoder.com/shared/jai_raylib_module) - 为 Jai 生成 Raylib 模块  
（在 § 30.17 中讨论）。

我们在这里使用 kujukuju 模块。
为了使用 Raylib，我们需要 `raylib.dll`。  
可以从 Jai 模块中的 lib 文件夹获取，或者从以下 [发行版](https://github.com/raysan5/raylib/releases/download/2.6.0/raylib-2.6.0-Win64-msvc15.zip) 获取。  
将 raylib.dll 复制到游戏可执行文件旁边。

查看 *35.1_raylib_sample.jai*：
```jai
#import,dir "raylib";
#import "Math";

main :: () {
    InitWindow(800, 450, "JAI Raylib Sample");
    defer CloseWindow();

    SetTargetFPS(60);

    while !WindowShouldClose() {
		BeginDrawing();
		defer EndDrawing();

		ClearBackground(RAYWHITE);

		DrawText("Congrats! You created your first window!", 190, 200, 20, LIGHTGRAY);
    }
}
```
使用 `jai 35.1_raylib_sample.jai` 编译此代码并运行可执行文件。会出现一个简单的窗口，窗口中央显示以下文字："Congrats! You created your first window!"。