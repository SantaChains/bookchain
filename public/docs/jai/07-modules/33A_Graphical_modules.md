---
title: 33A 图形（GUI）模块
section: 模块与生态
---

# 33 图形（GUI）模块

在 § 31 中我们使用 OpenGL（通过 _SDL_ 和 _GL_ 模块）绘制了一个简单的屏幕并更改了其标题。在这里我们将讨论编译器发行版中用于图形显示的其他模块。

OpenGL 是跨平台的，因此我们首先需要一个库来执行所有操作系统特定的工作，并为我们提供一个窗口和一个 OpenGL 上下文以进行渲染。一些较为流行的实现这一功能的库包括 GLUT、SDL、SFML 和 GLFW。

目前，Jai 在发行版中提供了对 ImGui、nvt、stb_image 和其他 stb_ 库、D3D12、OpenGL 和 Vulcan（OpenGL 的继任者）的绑定，并有一个未经测试的 Metal 模块。
## 33.1 _GLFW_ 模块
[GLFW](https://www.glfw.org/) 是一个开源的、跨平台的库，用于在桌面环境中进行 OpenGL、OpenGL ES 和 Vulkan 开发。它提供了一个简单的 API 来创建 OpenGL 上下文、创建窗口、上下文和表面，并接收用户输入和事件。
我们从基本的设置代码开始，以打开一个窗口：

查看 *33.1_glfw_window.jai*:
```jai
#import "GL";
#import "glfw";

main :: () {
  if !glfwInit() then return;           // (1)
  defer glfwTerminate();                // (1B)

  glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 2); // (2)
  glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 0);
  window := glfwCreateWindow(640, 480, "GLFW Window", null, null);  // (3)
  if !window then return;
  defer glfwDestroyWindow(window);

  glfwMakeContextCurrent(window);   // (4)
  while !glfwWindowShouldClose(window) {    // (5) 渲染循环
    processInput(window);            // (6)

    glfwSwapBuffers(window);
    glfwPollEvents();
  }
}

processInput :: (window: *GLFWwindow ) {  // (6B)
    if(glfwGetKey(window, GLFW_KEY_ESCAPE) == GLFW_PRESS) {
        glfwSetWindowShouldClose(window, 1);
    }
}
```
我们首先使用 glfwInit（行 (1)）初始化 GLFW，之后我们可以使用 glfwWindowHint（行 (2)）配置 GLFW。glfwWindowHint 的第一个参数告诉我们想要配置的选项，我们可以从以 GLFW_ 前缀开头的大量枚举选项中选择该选项。第二个参数是一个整数，用于设置我们所选选项的值。所有可能的选项及其对应值的列表可以在 GLFW 的窗口处理文档中找到。

接下来我们需要创建一个窗口对象。这个窗口对象保存了所有窗口数据，并且是 GLFW 其他大多数函数所必需的。glfwCreateWindow（见行 (3)）函数需要窗口宽度和高度作为其前两个参数。第三个参数允许我们为窗口创建一个名称。我们可以忽略最后两个参数。该函数返回一个 GLFWwindow 对象，我们之后需要它来进行其他 GLFW 操作。之后我们在行 (4) 告诉 GLFW 将我们的窗口上下文设置为当前线程的主要上下文。

我们不希望应用程序绘制一张图像后立即退出并关闭窗口。我们希望应用程序持续绘制图像并处理用户输入，直到程序被明确告知停止。为此我们必须创建一个 while 循环，我们现在称之为渲染循环，它将持续运行直到我们告诉 GLFW 停止。从行 (5) 开始的代码展示了一个非常简单的渲染循环。

它已经包含了一个处理输入的 proc 原型 `processInput`。目前它只处理 ESC 键，该键会关闭窗口。

glfwWindowShouldClose 函数在每次循环迭代开始时检查 GLFW 是否被指示关闭。如果是，该函数返回 true，渲染循环停止运行，之后我们可以关闭应用程序。
glfwPollEvents 函数检查是否有任何事件被触发（如键盘输入或鼠标移动事件），更新窗口状态，并调用相应的函数（我们可以通过回调方法注册这些函数）。glfwSwapBuffers 会交换颜色缓冲区（一个包含 GLFW 窗口中每个像素颜色值的大型 2D 缓冲区），用于本次渲染迭代的渲染并将其显示为屏幕输出。这是必要的，因为显示使用双缓冲技术，以防止闪烁。
退出渲染循环后，我们希望正确清理/删除所有 GLFW 分配的资源。我们可以通过在 main 函数末尾使用 defer 调用 glfwTerminate 函数来实现这一点（见 (1B) 行）。

运行此程序时会出现一个黑色窗口（在 (1) 行创建），标题栏显示文本 "GLFW Window"。

> 模块 _glfw_ 从版本 1-027 开始从分发中移除，我们从 1-025 版本复制了一份并放入 examples/33 文件夹中。现在使用 `jai 33.1_glfw_window.jai -import_dir "."` 编译程序。
> glfw3.dll 和 glfw3.lib（或其他操作系统对应的类似文件）必须复制到程序 33.1 可执行文件的同一文件夹中。
## 33.2 _SDL_ 模块
SDL 是 [Simple DirectMedia Layer](https://www.libsdl.org/)。它是一个跨平台开发库，旨在通过 OpenGL 和 Direct3D 提供对音频、键盘、鼠标、操纵杆和图形硬件的底层访问。
我们在 § 31.2 中看到了它的第一个使用示例。

Jai 的 _SDL_ 模块包含 SDL2 绑定。它包含以下测试示例：
参见 _33.4_sdl_test.jai_：
```jai
#import "Basic";
#import "SDL";
#import "String";

main :: () {

    SDL_Init(SDL_INIT_VIDEO);

    // 创建一个具有以下设置的应用程序窗口：
    window := SDL_CreateWindow("An SDL2 window",
        SDL_WINDOWPOS_UNDEFINED, SDL_WINDOWPOS_UNDEFINED, 640, 480,
        SDL_WINDOW_OPENGL|SDL_WINDOW_SHOWN);

    // 检查窗口是否成功创建
    if window == null {
        // 在窗口无法创建的情况下...
        print("Could not create window: %\n", to_string(SDL_GetError()));
        return;
    }

    exit := false;
    while !exit {
        event : SDL_Event;
        while SDL_PollEvent(*event) {
            if event.type == {
                case SDL_QUIT;
                    exit = true;
                case SDL_KEYUP;
                    if event.key.keysym.sym == SDLK_ESCAPE  exit = true;
            }
        }

        SDL_Delay(1);
    }

    // 关闭并销毁窗口
    SDL_DestroyWindow(window);

    // 清理
    SDL_Quit();
}
```

这个示例使用仅 SDL 打开一个标题为 "An SDL2 window" 的窗口：`\modules\SDL\examples\sdl_test.jai`。
（将 SDL2.dll 和 SDL2.lib 从 SDL/win 文件夹复制到 exe 旁边）
## 33.3 _GL_ 模块
GL 是 [OpenGL - Open Graphics Library](https://en.wikipedia.org/wiki/OpenGL)。它是一个跨语言、跨平台的应用程序编程接口（API），用于渲染 2D 和 3D 向量图形。该 API 通常用于与图形处理单元（GPU）进行交互，以实现硬件加速的渲染。

Jai 发行版包含一个简单的示例，使用 GL 和 SDL 打开标题为 txt "An SDL2 window" 的窗口（参见 § 33.5）：`\modules\GL\examples\gl_sdl.jai`。
（将 SDL2.dll 和 SDL2.lib 从 SDL/win 文件夹复制到 exe 旁边）

查看 *33.5_gl_sdl.jai*：
```jai
#import "Basic";
#import "GL";
#import "SDL";
#import "String";

main :: () {

    SDL_Init(SDL_INIT_VIDEO);

    w := 640;
    h := 480;
    window := SDL_CreateWindow("An GL_SDL window", SDL_WINDOWPOS_UNDEFINED, SDL_WINDOWPOS_UNDEFINED,  
    xx w, xx h, SDL_WINDOW_OPENGL|SDL_WINDOW_RESIZABLE);

    // 检查窗口是否成功创建
    if window == null {
        // 如果窗口无法创建...
        print("Could not create window: %\n", to_string(SDL_GetError()));
        return;
    }

    SDL_GL_SetAttribute(SDL_GL_CONTEXT_PROFILE_MASK, xx SDL_GL_CONTEXT_PROFILE_CORE);

    gl_context := SDL_GL_CreateContext(window);
    if !gl_context {
        print( "Could not create OpenGL context: %\n", to_string(SDL_GetError()));
        return;
    }  

    gl_load(*gl, SDL_GL_GetProcAddress);
    using gl;

    print ("GL Vendor = %\n", to_string(glGetString(GL_VENDOR)));
    print ("GL Version = %\n", to_string(glGetString(GL_VERSION)));


    exit := false;
    while !exit {
        event : SDL_Event;
        while SDL_PollEvent(*event) {
            if event.type == {
                case SDL_QUIT;
                    exit = true;
                case SDL_KEYUP;
                    if event.key.keysym.sym == SDLK_ESCAPE exit = true;
                case SDL_WINDOWEVENT;
                    if event.window.event == SDL_WINDOWEVENT_SIZE_CHANGED {
                        w = event.window.data1;
                        h = event.window.data2;
                    }
            }
        }

        glViewport(0, 0, xx w, xx h);
        glClear(GL_COLOR_BUFFER_BIT);

        SDL_GL_SwapWindow(window);
    }

    SDL_DestroyWindow(window);
    SDL_Quit();
}
```

当窗口关闭时，它会将 GL Vendor 和 Version 打印到终端（可能在你的机器上有所不同）：
```text
GL Vendor = NVIDIA Corporation
GL Version = 4.6.0 NVIDIA 456.71
```
## 33.4 Direct3D
Direct3D 是一个图形应用程序编程接口（API），用于 Microsoft Windows。作为 DirectX 的一部分，Direct3D 用于在性能重要的应用程序中渲染三维图形，例如游戏。如果显卡支持硬件加速，Direct3D 会使用硬件加速来执行整个 3D 渲染管线，甚至仅部分加速。
模块 *d3d_compiler* , _d3d11_ 和 _d3d12_ 包含用于 Direct3D 的接口代码。
d3d12 包含一个最小示例 `example.jai`，以及 jai\examples\d3d11_example。

## 33.5 _Simp_ 模块
Simp 是一个简单的 2D API 框架，使用 OpenGL 作为后端，完全用 Jai 编写。它是一个高级且易于使用的框架，基于现代 API。
在本节中，展示了一些简单的示例。它们来自 [Tsoding](https://github.com/tsoding) 的许多图形 Jai 实验。

### 33.5.1 一个简单的窗口
以下是 Simp 打开和关闭窗口的最小代码：

参见 *33.2A_simp_window.jai*:
```jai
#import "Basic";
#import "Input";
Simp :: #import "Simp";
#import "System";
#import "Window_Creation";


main :: () {
  window_width  : s32 = 1920;
  window_height : s32 = 1080;
  render_width  : s32 = 1920;
  render_height : s32 = 1080;

  win := create_window(window_width, window_height, "Simp_Window");   // (1)
  Simp.set_render_target(win);
  quit := false;
  while !quit {                 // (2)
    update_window_events();
    for get_window_resizes() {
        if it.window == win {
            window_width  = it.width;
            window_height = it.height;
            render_width  = window_width;
            render_height = window_height;
            Simp.update_window(win);
        }
    }

    Simp.clear_render_target(0.15555, 0.15555, 0.15555, 1.0);
    for events_this_frame {
        if it.type == .QUIT then 
          quit = true;
    }

    sleep_milliseconds(10);
    Simp.swap_buffers(win);         // (2B)
    reset_temporary_storage();      // (3)
  }
}
```

在行 (1) 中创建了窗口。行 (2) 开始事件循环：程序等待窗口上的事件并作出响应。此循环的每次迭代在行 (2B) 中绘制一个 **帧**。行 (3) 清除临时存储，因此在循环中你希望将所有数据存储在 temp 中。
要使 Simp 绘制具有透明度的对象，使用：`Simp.set_shader_for_color(true);`
### 33.5.2 一个彩色三角形
让我们看看如何绘制一个具有漂亮颜色效果的三角形。

查看 *33.11_colored_triangle.jai*:
```jai
#import "Basic";
#import "Input";
#import "Math";
Simp :: #import "Simp";
#import "Window_Creation";

RED   :: Vector4.{1, 0, 0, 1};   // (1)
GREEN :: Vector4.{0, 1, 0, 1};
BLUE  :: Vector4.{0, 0, 1, 1};

main :: () {
    window_width  := 800;   
    window_height := 600;

    p0 := make_vector3(0, 0, 0);
    p1 := make_vector3(xx window_width, 0, 0);
    p2 := make_vector3(cast(float) window_width/2, xx window_height, 0);
    
    win := create_window(window_width, window_height, "Triangle");   
    Simp.set_render_target(win);
    Simp.set_shader_for_color(true);                           // (2)

    quit := false;
    while !quit {                          
        Simp.clear_render_target(0.2, 0.3, 0.3, 1);
        update_window_events();

        for events_this_frame {
            if it.type == .QUIT    quit = true;
        }

        Simp.immediate_triangle(p0, p1, p2, RED, GREEN, BLUE);  // (1)

        Simp.swap_buffers(win);
        sleep_milliseconds(10);
        reset_temporary_storage();   
    }
}
```

Simp 的坐标系如下所示：  

     y  ^
        |
        |
        |----------->  x

(z 垂直于这个平面，我们在这里不使用这个坐标，将其任意设置为 1)
第(1)行绘制我们的三角形。这需要三个 Vector3 实例，它们是三角形顶点（用 o 表示的点）的坐标：

       (window_width/2, window_height)
                  o

           o              o
        (0, 0)       (window_width, 0)

它还需要三个颜色 Vector4 实例，其形式为：  
        `(red, green, blue, opacity)`    
red 等于 0 表示没有红色，等于 1 表示完全红色，依此类推。

第(2)行用于绘制颜色，创建漂亮的渐变效果，如 ![使用 Simp 的彩色三角形](/docs/jai/images/colored_triangle.png) 所示。
### 33.5.3 使用三角形绘制圆形
可以通过绘制多个顶点位于圆心的三角形来近似绘制一个圆形，其他顶点位于圆周上。三角形越多，圆形看起来越准确。
以下是实现方式：

见 *33.12_drawing_circle.jai*:
```jai
#import "Basic";
#import "Input";
#import "Math";
Simp :: #import "Simp";
#import "Window_Creation";

RED   :: Vector4.{1, 0, 0, 1};   
CIRCLE_RESOLUTION :: 30;         // 用于绘制圆形的三角形数量

immediate_circle :: (center: Vector2, radius: float, color: Vector4) {  // (1)
    STEP_ANGLE :: 2*PI/CIRCLE_RESOLUTION;  // (2)
    for 0..CIRCLE_RESOLUTION-1 {           // (3) 
        p0 := center;
        p1 := center + make_vector2(cos(STEP_ANGLE*it), sin(STEP_ANGLE*it))*radius;
        p2 := center + make_vector2(cos(STEP_ANGLE*(it + 1)), sin(STEP_ANGLE*(it + 1)))*radius;
        Simp.immediate_triangle(
            make_vector3(p0, 0), make_vector3(p1, 0), make_vector3(p2, 0),
            color, color, color);
    }
}

main :: () {
    window_width  := 800;   
    window_height := 600;

    win := create_window(window_width, window_height, "Circle");   
    Simp.set_render_target(win);
    Simp.set_shader_for_color(true);   // (2)

    quit := false;
    while !quit {                          
        Simp.clear_render_target(0.2, 0.3, 0.3, 1);
        update_window_events();

        for events_this_frame {
            if it.type == .QUIT    quit = true;
        }

       immediate_circle(make_vector2(cast(float) window_width/2, cast(float) window_height/2), 100, RED);  

        x, y, success := get_mouse_pointer_position();   // (3)
        immediate_circle(make_vector2(xx x, xx (window_height - y)), 15, RED);

        Simp.swap_buffers(win);
        sleep_milliseconds(10);
        reset_temporary_storage();   
    }
}
```

类似于 Simp 中的 `immediate_triangle` 和 `immediate_quad`，我们定义了自己的 `immediate_circle` 过程（见第 (1) 行）。在其中，我们根据所用圆形的数量（分辨率）计算角度。然后在 for 循环（第 (2) 行）中，我们从 Vector2 计算三角形的三个顶点，然后绘制三角形。尝试将分辨率从 5 改为 100，观察效果。
通过在 (3) 处添加两行代码，我们可以在鼠标指针位置绘制一个跟随鼠标移动的圆形。这是通过使用 *Window_Creation* 模块中的 `get_mouse_pointer_position` 过程实现的。

**练习：**
查看使用三种颜色绘制圆形时产生的颜色效果，如 § 33.5.2 所述。
### 33.5.4 一个弹跳的正方形
通过在之前的示例中仅添加约10行代码，我们就可以绘制一个移动的红色正方形，它会在窗口的边框上弹跳：

查看 *33.2B_bouncing_square.jai*:
```jai
#import "Basic";
#import "Input";
#import "Math";
Simp :: #import "Simp";
#import "System";
#import "Window_Creation";

main :: () {
    window_width  := 800;
    window_height := 600;
    render_width  := 800;
    render_height := 600;

    win := create_window(window_width, window_height, "Bouncing Square");    
    Simp.set_render_target(win);
    Simp.set_shader_for_color(true);

    x := 0.0;                               // (1)
    y := 0.0;
    dx := 1.0;
    dy := 1.0;
    quad_size := 50.0;
    velocity :: 5.0;

    quit := false;
    while !quit {                         
        Simp.clear_render_target(0.2, 0.3, 0.3, 1);
        update_window_events();

        for get_window_resizes() {
            if it.window == win {
                window_width  = it.width;
                window_height = it.height;
                render_width  = window_width;
                render_height = window_height;
                Simp.update_window(win);
            }
        }

        for event : events_this_frame {
            if event.type == {
                case .QUIT; { quit = true; break; }

                case .KEYBOARD; if event.key_pressed {
                    if event.key_code == {
                        case .ESCAPE;    quit = true; break;
                    }
                }
            }
        }

        // (2)
        if x + dx < 0.0 || x + dx + quad_size > cast(float) window_width     dx = -dx;
        if y + dy < 0.0 || y + dy + quad_size > cast(float) window_height    dy = -dy;

        x += dx * velocity;         // (3)
        y += dy * velocity;       

        // (4)
        Simp.immediate_quad(x, y, x + quad_size, y + quad_size, make_vector4(1.0, 0.5, 0.5, 1.0));
        // 最后一个参数是颜色：Vector4，此处为粉色

        sleep_milliseconds(10);
        Simp.swap_buffers(win);
        reset_temporary_storage();    
    }
}
```
在行 (1) 中，我们定义了正方形左下角点的起始坐标 x 和 y。dx 和 dy 是增量，用于每帧更新 x 和 y 的值。为了控制其速度，我们定义了一个 velocity 参数，在将其加到 x 和 y 之前乘以 dx 和 dy，见行 (3)。  
正方形通过 Simp 的 `immediate_quad` 绘制，见行 (4)。

> 注意：
> 在图形编程中，一个 quad 是一个四边形，可以用来表示表面或纹理。quad 通常比三角形更受欢迎，因为它们可以被细分为更小的 quad 来获得更多的细节。quad 还可以组织成 quadtree，这是一种将二维空间递归地划分为四个区域的数据结构。quadtree 可以帮助进行碰撞检测、图像压缩和渲染效率。 

为了使正方形弹跳出窗口边界，我们在边界被超过时反转 dx 和 dy 的符号（行 (2)）。
模块 Simp 还包含一些示例（_modules/Simp/examples_）：
- _example.jai_：此示例展示了一个带有纹理背景的窗口，并在中心显示一个彩色旋转的正方形；
- _multiple_windows.jai_：此示例展示了两个并排的窗口，第一个窗口是前一个示例中的窗口，第二个窗口则显示了一段带有颜色变化背景的文本；
### 33.5.5 一个棋盘
以下是绘制棋盘的代码：  

参见 *33.13_drawing_board.jai*:
```jai
#import "Basic";
#import "Input";
#import "Math";
Simp :: #import "Simp";
#import "Window_Creation";

window_width  :: 800;
window_height :: 600;

background_color :: Vector4.{x=1, y=.0, z=.0, w=1};
grid_color       :: Vector4.{x=.2, y=.2, z=.2, w=1};

grid_cols        :: 8;
grid_rows        :: 8;
grid_cell_width  :: grid_width / grid_cols;
grid_cell_height :: grid_height / grid_rows;
grid_percent     :: 0.5;

grid_width    :: window_width;
grid_height   :: window_width;
grid_x        : float : 0.0;
grid_y        : float : window_height*grid_percent - grid_height*grid_percent;

immediate_cell_quad :: (col: s64, row: s64, color: Vector4) {
    x : float = grid_x + xx (col*grid_cell_width);
    y : float = grid_y + xx (row*grid_cell_height);
    w : float = grid_cell_width;
    h : float = grid_cell_height;
    Simp.immediate_quad(x, y, x + w, y + h, color);
}
main :: () {
    win := create_window(window_width, window_height, "Chess Board");    
    Simp.set_render_target(win);
    Simp.set_shader_for_color(true);

    quit := false;
    while !quit {                         
        Simp.clear_render_target(0.2, 0.3, 0.3, 1);
        update_window_events();

        for event : events_this_frame {
            if event.type == {
                case .QUIT; { quit = true; break; }

                case .KEYBOARD; if event.key_pressed {
                    if event.key_code == {
                        case .ESCAPE;    quit = true; break;
                    }
                }
            }
        }

        for col: 0..grid_cols-1 {           // (1)
            for row: 0..grid_rows-1 {
                color := ifx (col + row)%2 == 0 then background_color else grid_color; // (2)
                immediate_cell_quad(col, row, color);
            }
        }

        sleep_milliseconds(10);
        Simp.swap_buffers(win);
        reset_temporary_storage();    
    }
}
```

实际的绘制发生在从 (1) 开始的 for 循环中。在这里我们：  
- 遍历所有列和行  
- 根据是否是棋盘格或背景选择颜色（第 (2) 行）  
- 绘制棋盘格
### 33.5.6 一个移动的形状
从上一节的代码开始，我们将颜色更改，使棋盘看起来更像背景。  
要绘制一个形状，我们更改几个相邻的单元格为另一种颜色（shape_color），并调用 `immediate_cell_quad` 四次（见第(1)行）。
```jai
immediate_cell_quad(0, 1, shape_color);
immediate_cell_quad(1, 1, shape_color);
immediate_cell_quad(2, 1, shape_color);
immediate_cell_quad(2, 2, shape_color);
```
为了显示下落的运动，y 坐标被设置为一个变量 row，它从顶部（grid_rows - 2）开始，并随时间推移而减少（在片段(2A-B)中实现）。  
实现左右移动是在事件处理程序中完成的（见第(3)行，我们检查箭头左和箭头右键）：   
```jai
case .ARROW_LEFT;  col -= 1;      // (3)
case .ARROW_RIGHT; col += 1;
```  
因此，我们现在必须将 x 坐标替换为 col。

见 *33.14_moving_shape.jai*:
```jai
#import "Basic";
#import "Input";
#import "Math";
Simp :: #import "Simp";
#import "Window_Creation";

window_width  :: 800;
window_height :: 600;

shape_color      :: Vector4.{x=.2, y=.8, z=.2, w=1};
background_color :: Vector4.{x=.1, y=.1, z=.1, w=1};
grid_color       :: Vector4.{x=.2, y=.2, z=.2, w=1};

grid_cols        :: 8;
grid_rows        :: 8;
grid_cell_width  :: grid_width / grid_cols;
grid_cell_height :: grid_height / grid_rows;
grid_percent     :: 0.5;

grid_width    :: window_width;
grid_height   :: window_width;
grid_x        : float : 0.0;
grid_y        : float : window_height*grid_percent - grid_height*grid_percent;

step_interval    :: 1.5;
DT_MAX : float : 0.15;

immediate_cell_quad :: (col: s64, row: s64, color: Vector4) {
    x : float = grid_x + xx (col*grid_cell_width);
    y : float = grid_y + xx (row*grid_cell_height);
    w : float = grid_cell_width;
    h : float = grid_cell_height;
    Simp.immediate_quad(x, y, x + w, y + h, color);
}

main :: () {
    last_time := get_time();
    step_timeout := step_interval;

    win := create_window(window_width, window_height, "Moving Shape");    
    Simp.set_render_target(win);
    Simp.set_shader_for_color(true);

    col := 0;
    row := grid_rows - 2;
    quit := false;

    while !quit {      
        now := get_time();  // (2A)
        delta: float64 = now - last_time;
        current_dt := cast(float) delta;
        if current_dt > DT_MAX  current_dt = DT_MAX;
        last_time = now;

        step_timeout -= current_dt;  // (2B)
        if step_timeout < 0 {
            step_timeout = step_interval;
            row -= 1;                // <-- 这里形状下落
        }

        Simp.clear_render_target(0.2, 0.3, 0.3, 1);
        update_window_events();

        for event : events_this_frame {
            if event.type == {
                case .QUIT; { quit = true; break; }

                case .KEYBOARD; if event.key_pressed {
                    if event.key_code == {
                        case .ESCAPE;    quit = true; break;
                        case .ARROW_LEFT;  col -= 1;      // (3)
                        case .ARROW_RIGHT; col += 1;
                    }
                }
            }
        }

        step_timeout -= current_dt;  // (2B)
        if step_timeout < 0 {
            step_timeout = step_interval;
            row -= 1;
        }

        // 背景网格:
        for col: 0..grid_cols-1 {          
            for row: 0..grid_rows-1 {
                color := ifx (col + row)%2 == 0 then background_color else grid_color; 
                immediate_cell_quad(col, row, color);
            }
        }

        // (1) 绘制一个 L 形状
        immediate_cell_quad(col, row, shape_color);
        immediate_cell_quad(col + 1, row, shape_color);
        immediate_cell_quad(col + 2, row, shape_color);
        immediate_cell_quad(col + 2, row + 1, shape_color);

        sleep_milliseconds(10);
        Simp.swap_buffers(win);
        reset_temporary_storage();    
    }
}
```
## 33.6 _Getrect_ 模块
这是一个简单的 UI 模块，与 Simp 协同工作。
以下程序在取消注释 render1 宏调用时绘制两个按钮：Button 0 和 Button 1。点击它们时会打印按钮文本。
当调用 render2 时，会显示一个下拉列表。

参见 _33.3_getrect_buttons.jai_:
```jai
#import "Basic";
#import "GetRect";
Input :: #import "Input";
#import "Simp";
#import "Window_Creation";

main :: () {
  win := create_window(800, 600, "Buttons");
  window_width, window_height := get_render_dimensions(win);
  set_render_target(win);
  ui_init();
  while eventloop := true {
    Input.update_window_events();
    for Input.get_window_resizes() {
      update_window(it.window);
      if it.window == win {
        window_width  = it.width;
        window_height = it.height;
      }
    }

    mouse_pressed := false;
    for event: Input.events_this_frame {
      if event.type == .QUIT then {
        break eventloop;
      }
      getrect_handle_event(event);
    }

    current_time := get_time();
    render1(win, current_time);
    // render2(win, current_time);
    sleep_milliseconds(10);
    reset_temporary_storage();
  }
}

render1 :: (win: Window_Type, current_time: float64) #expand {
  // 背景。
  clear_render_target(.35, .35, .35, 1);
  defer swap_buffers(win);

  // 更新 UI
  width, height := get_render_dimensions(win);
  ui_per_frame_update(win, width, height, current_time);

  // 在左上角创建一个按钮。
  k := height * 0.10;
  r := get_rect(5.0, (xx height) - 5.0 - k, 8.5*k, k);
  if button(r, "Button 0") {    // (1)
    print("Button 0\n");
  }

  r.y -= k + 5.0;

  if button(r, "Button 1") {
    print("Button 1\n");

  }
}

// render 2:
render2 :: (win: Window_Type, current_time: float64) #expand {
  // 背景。
  clear_render_target(.35, .35, .35, 1);
  defer swap_buffers(win);

  // 更新 UI
  width, height := get_render_dimensions(win);
  ui_per_frame_update(win, width, height, current_time);

  // 在左上角创建一个按钮。
  k := height * 0.10;
  r := get_rect(5.0, (xx height) - 5.0 - k, 8.5*k, k);

  ARRAY :: string.["Item 0", "Item 1", "Item 2"];

  dropdown(r, ARRAY, *val); // val 是全局变量

  defer draw_popups();
}
```

当 `if button(r, "Button 0")` 为真时，表示按钮被点击（第 (1) 行）。因此，if 语句体实际上就是点击事件处理程序。

该模块还包含一个示例（_modules/Simp/examples_）：
- _example.jai_: 这展示了一个窗口，包含除上述之外的所有可用 GUI 控件。它还显示了一个文本字段、滑块、复选框等。
## 33.7 *Window_Creation* 模块
该模块包含跨平台的窗口创建函数。
显示一个窗口就像下面这段代码一样简单：

```jai
#import "Input";
#import "Windows";
#import "Window_Creation";

main :: () {
    handle_window := create_window(window_name="Example", width=200, height=200);

    while true {
        update_window_events();
    }
}
```

添加处理 QUIT 事件：

参见 *33.6_window_creation_events.jai*:
```jai
#import "Input";
#import "Windows";
#import "Window_Creation";

WINDOW_WIDTH  :: 1280;
WINDOW_HEIGHT :: 720;
the_window: Window_Type;

main :: () {
    the_window = create_window(WINDOW_WIDTH, WINDOW_HEIGHT, "Window Creation");

    quit := false;
    while !quit {
        update_window_events();

        for events_this_frame {
            if it.type == .QUIT then quit = true;

            if it.type == .KEYBOARD {
                if it.key_pressed == 0       continue;
                if it.key_code == .ESCAPE    quit = true;
            }
        }
    }
}
```

## 33.8 *Input* 模块
该模块提供跨平台的输入处理函数，用于键盘和鼠标输入。
分发包中包含一个示例（*Input/examples/input_test.jai*），展示哪些键被按下或保持按下，以及鼠标的坐标。

## 33.9 如何使用 Simp 加载字体
字体定义在一个扩展名为 `.ttf` 的文件中。
处理字体的功能包含在模块 *Simp* 的文件 `font.jai` 中。

参见 *33.8_load_font.jai*:
```jai
#import "Basic";
#import "Simp";

window_height: s32 = 720;
my_font: *Dynamic_Font;    // (1)

main :: () {
    pixel_height := window_height / 24;
    my_font = get_font_at_size("assets/fonts/", "Anonymous Pro.ttf", pixel_height); // (2)
    assert(my_font != null);
}
```

`my_font` 是一个指向 `Dynamic_Font` 结构体的指针，该结构体定义在 `font.jai` 中。
字体 "Anonymous Pro" 通过 `get_font_at_size` 过程从子文件夹 *assets/fonts/* 中的 .ttf 文件加载到 `my_font` 中。

一旦你拥有了字体，就可以用它来初始化并绘制一些 `text`（即字符串）到屏幕上：  
```jai
text := sprint("Score: %", num_invaders_destroyed);
text_w := prepare_text(my_font, text);
draw_prepared_text(my_font, window_width/30, window_height-my_font.character_height, .{.5, .8, .2, 1});
```
## 33.10 如何使用 Simp 加载纹理
一个图像 `texture` 可以应用到一个表面上，使该表面的颜色在不同点上发生变化，就像在表面上绘制一幅图像的副本一样。  

纹理是在一个图像文件中定义的，例如扩展名为 `.png`。
与纹理相关的功能包含在模块 *Simp* 的文件 `texture.jai` 中。例如：`Texture` 结构体的定义、`texture_load_from_file` 过程等。  
以下是加载纹理的最小代码：

查看 *33.9_load_texture.jai*:
```jai
#import "Basic";
#import "Simp";

ship_map: Texture;

load_texture :: (filename: string) -> Texture {
    result: Texture;
    success := texture_load_from_file(*result, filename);
    assert(success);
    return result;
}

main :: () {
    ship_map = load_texture("assets/textures/ship.png");
}
```

加载纹理需要位图功能，该功能在 `bitmap.jai` 中定义。

让我们扩展之前的例子，使得飞船纹理在整个窗口中以瓷砖形式显示：  

查看 *33.15_drawing_texture.jai*:
```jai
#import "Basic";
#import "Math";
#import "Window_Creation";
#import "System";
#import "File";
#import "Input";
#import "GL";
#import "Simp";
#import "Random";

WINDOW_SCALE :: 0.5;
WINDOW_WIDTH :: 1920;
WINDOW_HEIGHT :: 1080;

TILE_SIZE :: 32;

ARENA_WIDTH :: 40;
ARENA_HEIGHT :: 30;

Sprite :: struct {
    texture: *Texture;
    offset := Vector2.{0, 0};
    centered := true;
}

Entity :: struct {
    using position: Vector2;
    using sprite: Sprite;
}

Tile :: struct {
    #as using entity: Entity;
}

tiles: [..]Tile;
tile_texture: Texture;

init_textures :: () {
    tile_texture = load_texture("assets/textures/ship.png");
}

load_texture :: (filename: string) -> Texture {
    result: Texture;
    success := texture_load_from_file(*result, filename);
    assert(success);

    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
    
    return result;
}

spawn_tile :: (id: int, x: int, y: int) {
    tile := Tile.{ x = xx x, y = xx y, 
                   sprite = .{ texture = *tile_texture, }
                 };
    array_add(*tiles, tile);
}

render_sprite :: (position: Vector2, using sprite: Sprite) {
    size := Vector2.{xx texture.width, xx texture.height};
    center_offset := ifx centered then size / 2 else Vector2.{0, 0};
    pos := position - center_offset + offset;
    
    set_shader_for_images(texture);
    immediate_begin();

    v0 := Vector2.{pos.x, pos.y};
    v1 := Vector2.{pos.x + size.x, pos.y};
    v2 := Vector2.{pos.x + size.x, pos.y + size.y};
    v3 := Vector2.{pos.x, pos.y + size.y};

    uv0 := Vector2.{0,0};
    uv1 := Vector2.{1,0};
    uv2 := Vector2.{1,1};
    uv3 := Vector2.{0,1};

    immediate_quad(v0, v1, v2, v3, uv0 = uv0, uv1 = uv1, uv2 = uv2, uv3 = uv3);
    immediate_flush();
}

main :: () {
    width := cast(int) (WINDOW_WIDTH * WINDOW_SCALE);
    height := cast(int) (WINDOW_HEIGHT * WINDOW_SCALE);

    window := create_window(window_name = "Load a texture", width = width, height = height);
    set_render_target(window);
    window_width, window_height := get_render_dimensions(window);

    init_textures();

    for y: 0..ARENA_HEIGHT-1 {
        for x: 0..ARENA_WIDTH-1 {
            spawn_tile(xx random_get_within_range(0, 5), x * TILE_SIZE, y * TILE_SIZE);
        }
    }

    quit := false;
    while (!quit) {
        update_window_events();
        // 渲染 
        clear_render_target(0.15, 0.08, 0.08, 1.0);
        // 精灵
        for tiles render_sprite(it.position, it.sprite);

        for events_this_frame {
            if it.type == {
                case .QUIT; quit = true;
            }
        }
        swap_buffers(window);
    }
}
```
窗口显示在 ![一张带有瓷砖的屏幕](/docs/jai/images/tiles.png)。
## 33.11 如何使用 *Sound_Player* 模块播放声音
以下示例展示了如何实现这一点：
（只有在显示窗口时才能播放声音，但此处省略了事件处理代码（用 CTRL+C 停止程序）。）

参见 *33.10_play_sound.jai*:
```jai
#import "Basic";
#import "File";
#import "Input";
#import "Random";
#import "Simp";
#import "Sound_Player";
#import "Wav_File";
#import "Window_Creation";

OGG :: "ogg";
WAV :: "wav";
sound_alien_dies:          *Mixer_Sound_Data;
sound_player :             *Sound_Player;
last_time    : float64;

load_sound :: (basename: string) -> *Mixer_Sound_Data {
    name := tprint("assets/sounds/%", basename);
    data := load_audio_file(name);

    if !data {
        print("Error: Could not load sound file: %\n", name);
        exit(1);
    }

    return data;
}

load_audio_file :: (name : string) -> *Mixer_Sound_Data {
    data : *Mixer_Sound_Data = null;

    file_data, success := read_entire_file(name);
    if !success return data;

    has_extension :: (name: string, extension: string) -> bool {
        if name.count < extension.count  return false;
        test := name;
        advance(*test, name.count - extension.count);
        return test == extension;
    }

    if has_extension(name, WAV) {
        data = New(Mixer_Sound_Data);
        data.name = copy_string(name);
        data.buffer = file_data;

        format, samples, success2, extra := get_wav_header(data.buffer);
        if !success2 {
            log_error("Unable to parse '%' as wav.\n", data.full_path);
            return data;
        }

        if format.wFormatTag == WAVE_FORMAT_PCM {
            data.type                     = .LINEAR_SAMPLE_ARRAY;
            data.nchannels                = cast(u16) format.nChannels;
            data.nsamples_times_nchannels = samples.count/2;
        } else if format.wFormatTag == WAVE_FORMAT_DVI_ADPCM {
            data.type             = .ADPCM_COMPRESSED;
            data.wSamplesPerBlock = extra.wSamplesPerBlock;
            data.nBlockAlign      = format.nBlockAlign;
            data.nchannels = cast(u16) format.nChannels;
            data.nsamples_times_nchannels = extra.wSamplesAccordingToFactChunk * data.nchannels;
        } else {
            assert(false);
        }

        data.samples       = cast(*s16) samples.data;
        data.sampling_rate = cast(u32) format.nSamplesPerSec;
    } else if has_extension(name, OGG) {
        data = New(Mixer_Sound_Data);
        data.name   = copy_string(name);
        data.buffer = file_data;
        data.type   = .OGG_COMPRESSED;
    } else { // 不支持的格式。 
    }

    return data;
}

play_sound :: (data: *Mixer_Sound_Data, perturb: bool = true) -> *Sound_Stream {
    stream := make_stream(sound_player, data);

    if stream {
        stream.sound_data = data;
    }

    if perturb && stream {
        stream.user_volume_scale = random_get_within_range(0.7, 1);
        stream.desired_rate = random_get_within_range(0.7, 1.22);
    }

    stream.repeat_end_position = cast(int)(data.sampling_rate * 234.475); 
    return stream;
}

main :: () {
    window := create_window(250, 250, "Sound");  

    sound_player = New(Sound_Player);    // (1)
    sound_player.update_history = true;
    // sound_alien_dies          = load_sound("alien_dies.wav");  // (2A)
    sound_alien_dies       = load_sound("lux_aeterna.ogg"); // (2B)     

    stream := play_sound(sound_alien_dies, false);  // (3)
    if stream {
        stream.flags |= .REPEATING;
        stream.repeat_end_position = cast(int)(sound_alien_dies.sampling_rate * 234.475);  
        stream.category = .MUSIC;
    }

    success := init(sound_player, xx window, true, true);
    assert(success);    

    while true {              // (4)             
        dt : float;
        now := get_time();
        if last_time == 0 { dt = 0; } 
        else { dt = cast(float)(now - last_time); }
        last_time = now;
 
        pre_entity_update(sound_player);
        for sound_player.streams  it.marked = true;
        post_entity_update(sound_player, dt);
    }
}
```
在第(1)行我们创建了一个`Sound_Player`结构体实例。(2A-B)分别从.wav或.ogg文件加载声音。第(3)行在新线程中开始播放声音。我们需要一个循环(第(4)行)，否则程序会立即停止。
## 33.12 如何禁用 Windows 应用打开控制台
在本章之前的所有的示例中，当我们启动 Windows 可执行文件时，会显示一个窗口以及一个（黑色）控制台窗口。但当你希望在生产环境中运行你的应用时，你并不希望出现控制台！  
有一种简单的方法可以做到这一点，只需在你的应用中添加以下几行代码：  
```jai
#run {
    Windows_Resources :: #import "Windows_Resources";
    Windows_Resources.disable_runtime_console();
};
```  

只需在 main :: () 之上添加这些代码，例如在 `33.2A_simp_window.jai` 中。编译后，只会显示窗口界面（参见 *33.2C_simp_window.jai*）。

## 33.13 如何为 Windows 可执行文件添加图标
如果你想让你的程序可执行文件在资源管理器中显示为特定的图像或图标，而不是默认的图标，可以在构建文件中添加以下内容：  

（我们假设以下内容：  
- `exe_name` 包含可执行文件的名称  
- 图标存储在 assets 文件夹中的 icon.png 文件中） 

1) 导入以下模块：
```jai
#import "Windows_Resources";
#import "Ico_File";
```

2) 在 `build` 过程中编译完成后，添加以下代码：

```jai
ico_data := create_ico_file_from_bitmap_filename("assets\\icon.png");
defer free(ico_data);
if !ico_data then 
    print("无法加载图标所用的图像: assets/icon.png\n");
else set_icon_by_data(exe_name, ico_data);

manifest_options: Manifest_Options;
manifest_options.dpi_aware = false;
add_manifest_to_executable(exe_name, manifest_options);
```

由于这个功能是特定于 Windows 的，你可能希望将这段代码放在一个 `#if OS == .WINDOWS { }` 块中。