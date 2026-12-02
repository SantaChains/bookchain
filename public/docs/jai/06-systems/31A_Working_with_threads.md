---
title: 31A 线程操作
section: 系统编程
---

# 31 线程操作

线程是由操作系统提供的功能。每个线程可以运行不同的进程。Jai 暴露了这一功能：程序可以启动多个线程，使得多个进程可以并行运行，也就是说：同时运行。要使用这一功能，你需要 _Thread_ 模块。  
Jai 提供了跨平台的线程函数，以及互斥锁、线程原语、信号量和一个 ThreadGroup 功能。  
Thread 是一个结构体，定义在 _Thread_ 模块中。  
每个线程都有自己的 Context。因为 Temporary_Storage 在 Context 中，所以每个线程都有独立的存储空间，因此不需要在线程之间进行同步，而且速度很快。
## 31.1 线程基础
见 *31.1_basic_threads.jai*:
```jai
#import "Basic";
#import "Thread";

thread_proc :: (thread: *Thread) -> s64 {  // (5)
    print("线程上下文: %\n", context);
    return 0;
}

main :: () {
    print("主上下文: %\n", context);
    thread1 := New(Thread);             // (1)
    thread_init(thread1, thread_proc);  
    defer {                             // (2)
        thread_deinit(thread1);
        free(thread1);         
    }
    thread_start(thread1);                  // (3)
    sleep_milliseconds(1000);               // (4)
    while !thread_is_done(thread1) { }      // (5)
}

/*
主上下文: {{thread_index = 0; allocator = {procedure 0x7ff7_35f4_7c60, null}; 
logger = procedure 0x7ff7_35f4_bcb0; logger_data = null; log_source_identifier = 0; 
log_level = NORMAL; temporary_storage = 7ff7_35f7_f008; dynamic_entries = [{(null), 
...
线程上下文: {{thread_index = 1; allocator = {procedure 0x7ff7_35f4_7c60, null}; 
logger = procedure 0x7ff7_35f4_bcb0; logger_data = null; log_source_identifier = 0; 
log_level = NORMAL; temporary_storage = 21e_caf8_9b90; dynamic_entries = [{(null), 
...
*/
```

通过执行 New 并调用 `thread_init` 过程（见第(1)行），你可以创建一个新的线程。这会使用堆分配创建一个线程。

`thread_init` 过程的签名是：  
`thread_init :: (thread: *Thread, proc: Thread_Proc, temporary_storage_size : s32 = 16384, starting_storage: *Temporary_Storage = null) -> bool`  
这个过程不会启动线程，它只是初始化线程的数据。

新线程必须执行某些操作，因此 `thread_init` 被调用并传入一个过程作为其第二个参数。这个过程必须具有与第(5)行相同的签名：
`thread_proc :: (thread: *Thread) -> s64`  
当线程不再有用时，必须关闭它。我们使用第(2)行的 defer 块，调用 `thread_deinit` 和 `free` 来实现这一点。

为了启动新线程，使用第(3)行的 `thread_start` 过程。该过程的签名是：`thread_start :: (thread: *Thread);`  
第(4)行使用 `sleep_milliseconds(1000)` 过程暂停主线程1秒。这是为了能够看到 `main` 和 `thread1` 的输出。如果没有它，`main` 会在 `thread1` 有机会打印其输出之前关闭。  
第(5)行展示了我们如何使用 `thread_is_done` 过程测试线程是否仍在运行。

从输出中我们可以看到，主线程和新线程 `thread1` 具有不同的 `context`。它们的上下文使用相同的程序，但 `thread_index` 不同，临时存储位置也不同。

## 31.2 线程组
## 31.2.1 概念和基本示例
当你需要一组线程异步响应请求时，可以启动一个所谓的线程组。  
以下的 proc 可供使用：  
* `init :: ()` 初始化一个线程组  
  其签名如下：  
  `init :: (group: *Thread_Group, num_threads: s32, group_proc: Thread_Group_Proc, enable_work_stealing := false);`

  线程组只能执行一个过程，即由 `group_proc` 指定的那个过程。  
  `Thread_Group_Proc` 过程指针定义为：   
  `Thread_Group_Proc :: #type (group: *Thread_Group, thread: *Thread, work: *void) -> Thread_Continue_Status;`

  work 通过 `add_work` 过程传入到线程组中，但实际的工作内容是在 `Thread_Group_Proc` 中指定的。   
  `Thread_Continue_Status` 可以有以下值：   
  .STOP 导致线程终止   
  .CONTINUE 导致线程继续运行  

* `start :: ()` 启动线程的运行；其签名是：  `start :: (group: *Thread_Group);`
* `shutdown :: ()` 停止线程的运行；在程序退出前调用 shutdown。
* `add_work :: ()` 添加一个工作单元，该单元将被分配给其中一个线程；其签名如下：  
  `add_work :: (group: *Thread_Group, work: *void, logging_name := "");`

让我们通过以下示例来观察其实际运行情况：

参见 *31.3_thread_groups.jai*：  
（示例取自 Jai 社区库维基）
```jai
#import "Basic";
#import "Thread";

thread_test :: (group: *Thread_Group, thread: *Thread, work: *void) -> Thread_Continue_Status {
    print("thread_test :: () from thread.index = %\n", thread.index);
    return .CONTINUE;
}

main :: () {
    thread_group: Thread_Group;
    init(*thread_group, 4, thread_test, true);     // (1)
    thread_group.logging = false;                  // (2) 

    start(*thread_group);                          // (3)
    for i: 0..10                                   // (4)
        add_work(*thread_group, null);

    sleep_milliseconds(5000);                      // (5)

    shutdown(*thread_group);                       // (6)
    print("exit program\n");
}

/*
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 4
thread_test :: () from thread.index = 1
thread_test :: () from thread.index = 3
exit program

// other run:
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 1
thread_test :: () from thread.index = 1
thread_test :: () from thread.index = 3
thread_test :: () from thread.index = 2
thread_test :: () from thread.index = 4
exit program
*/
```
在第(1)行，线程组被初始化为4个线程，proc `thread_test` 是该组要执行的工作。这里仅打印当前活跃线程的索引。第(2)行关闭了线程日志；设置 logging 为 true 可开启调试。  
第(3)行启动了线程组，在第(4)行的循环中添加了工作。线程组在第(6)行被停止。如果没有第(5)行 main 线程的暂停，main 将退出并停止程序，线程组尚未开始工作。  
从两次运行的输出中，我们看到线程被激活的顺序完全是随机的。  
当 logging 设置为 true 时，输出内容更加详细：
```text
'' added     work '' to the available list at time 0.
'' added     work '' to the available list at time 0.000207.
'' added     work '' to the available list at time 0.00033.
'' added     work '' to the available list at time 0.000496.
'' added     work '' to the available list at time 0.000631.
'' added     work '' to the available list at time 0.000728.
'' added     work '' to the available list at time 0.000829.
'' assigned  work ''   to thread 2 at time 0.000733.
'' assigned  work ''   to thread 4 at time 0.000721.
thread_test :: () from thread.index = 4
'' added     work '' to the available list at time 0.000968.
'' added     work '' to the available list at time 0.001455.
'' added     work '' to the available list at time 0.001547.
'' assigned  work ''   to thread 3 at time 0.000848.
thread_test :: () from thread.index = 3
'' assigned  work ''   to thread 1 at time 0.000993.
thread_test :: () from thread.index = 1
'' added     work '' to the available list at time 0.001644.
'' assigned  work ''   to thread 4 at time 0.001338.
thread_test :: () from thread.index = 4
'' stole     work ''  for thread 4 (worker 3) at time 0.002513 from worker 0.       
'' assigned  work ''   to thread 4 at time 0.00266.
thread_test :: () from thread.index = 4
thread_test :: () from thread.index = 2
'' assigned  work ''   to thread 1 at time 0.002228.
thread_test :: () from thread.index = 1
'' stole     work ''  for thread 4 (worker 3) at time 0.002824 from worker 1.       
'' assigned  work ''   to thread 2 at time 0.002904.
thread_test :: () from thread.index = 2
'' stole     work ''  for thread 1 (worker 0) at time 0.003141 from worker 2.       
'' assigned  work ''   to thread 1 at time 0.003531.
thread_test :: () from thread.index = 1
'' assigned  work ''   to thread 4 at time 0.003262.
thread_test :: () from thread.index = 4
'' assigned  work ''   to thread 3 at time 0.001953.
thread_test :: () from thread.index = 3
exit program
```
## 31.2.2 从线程组获取结果
上面的基本示例没有做任何有用的工作。让我们看看一个更实用的例子：

参见 *31.4_thread_group_response.jai*：  
（示例来自 Jai 社区库维基）
```jai

#import "Basic";
#import "Thread";

Work :: struct {
  count: int;
  result: int;
}

thread_test :: (group: *Thread_Group, thread: *Thread, work: *void) -> Thread_Continue_Status {
  w := cast(*Work) work;
  print("thread_test :: () from thread.index = %, work.count = %\n", thread.index, w.count);

  sum := 0;
  for i: 0..w.count {
    sum += i;
  }

  w.result = sum;               // (1)
  return .CONTINUE;
}


main :: () {
  secs := get_time();
  thread_group: Thread_Group;
  init(*thread_group, 4, thread_test, true);
  thread_group.logging = false;

  start(*thread_group);
  arr: [10] Work;                      // (2)
  for i: 0..9 {
    arr[i].count = 10000;       
    add_work(*thread_group, *arr[i]);  // (2B)
  }

  sleep_milliseconds(1);               // (2C) 

  work_list := get_completed_work(*thread_group);  // (3)
  total := 0;                          // (4)
  for work: work_list {
    val := cast(*Work) work;
    print("%\n", val.result);
    total += val.result;
  }
  print("Total = %\n", total);
  secs = get_time() - secs;   // (1)
  print("The thread group took % seconds\n", secs);
  shutdown(*thread_group);
  print("exit program\n");
}

/*
thread_test :: () from thread.index = 1, work.count = 10000
thread_test :: () from thread.index = 3, work.count = 10000
thread_test :: () from thread.index = 1, work.count = 10000
thread_test :: () from thread.index = 4, work.count = 10000
thread_test :: () from thread.index = 4, work.count = 10000
thread_test :: () from thread.index = 2, work.count = 10000
thread_test :: () from thread.index = 1, work.count = 10000
thread_test :: () from thread.index = 3, work.count = 10000
thread_test :: () from thread.index = 4, work.count = 10000
thread_test :: () from thread.index = 2, work.count = 10000
50005000
50005000
50005000
50005000
50005000
50005000
50005000
50005000
50005000
50005000
Total = 500050000
The thread group took 0.015675 seconds
exit program
*/
```

这个示例遵循与前一个示例相同的模式。  
但现在 `thread_test` 做了一些更多的工作：它计算了一个总和，该总和在第 (1) 行通过设置 `Work` 结构体的 `result` 字段返回。  
工作在第 (2) 行及之后设置（通过定义 10 个 `Work` 结构体），并在第 (2B) 行发送到线程组。  
在第 (3) 行，`get_completed_work` 函数获取结果。  
在主线程中，这些结果被汇总并打印出来。我们还看到，通过暂停主线程 1 毫秒就足以给线程组机会完成其工作。  
使用 § 6B.2 中的技术测量所花的时间为：`The thread group took 0.015675 seconds`。
## 31.2.3 确定使用多少线程  
什么是合适的线程数量？  
线程数量 `num_threads` 应该小于或等于 CPU 的数量。超过这个数量会让我们的计算机做大量的上下文切换工作，这是浪费的。你可以在启动 init 之前使用以下程序来确定 `num_threads`：  

见 _31.5_num_threads.jai_:
```jai
#import "Basic";
#import "System";

main :: () {
    num_cpus := get_number_of_processors();   // (1)
    assert(num_cpus >= 1);
    if num_cpus > 200  num_cpus = 200;
    #if (OS == .WINDOWS) || (OS == .LINUX) {  // (2) 
        num_cpus /= 2;
    }
    num_threads := max(num_cpus - 1, 2);      // (3)
    log("This machine reports % CPUs; starting % threads.\n", num_cpus, num_threads);
    // => This machine reports 6 CPUs; starting 5 threads.
    // init(*thread_group, num_threads, work_proc);
}
```
`get_number_of_processors()` 来自模块 _System_ 报告的是处理器数量，但实际上这些是超线程，因此在行 (2) 中我们需要除以 2。此外我们保留一个线程给主线程（见 (3)），并且至少启动 2 个线程。

## 31.2.4 定期检查已完成的工作部分  
在模块 _Thread_ 中的 _thread_group_ 示例中我们也看到了一种实现方式。其大致流程如下：
```jai
   work_remaining := NUM_WORK_ITEMS;
   while work_remaining > 0 {
      sleep_milliseconds(10);
      results := get_completed_work(*thread_group);
      for results {
            // 处理结果
      }
      work_remaining -= results.count;
      reset_temporary_storage();
    }
```
## 31.3 互斥锁
一个 **互斥锁**（互斥对象）是一个程序对象，用于让多个程序线程轮流共享同一个资源，例如对文件的访问。它们通常通过_锁定_一段关键代码，使得只有拥有锁的线程才能访问该段代码。完成工作后，解锁该关键段，以便其他线程（同时排队的线程）也可以访问该段。

Jai 在模块 _Thread_ 中内置了一个 _Mutex_ 结构体。以下示例展示了如何使用互斥锁：

见 _31.6_mutex1.jai_:
```jai
#import "Basic";
#import "Thread";

mutex1: Mutex;

main :: () {
    init(*mutex1, "Critical");
    { // (1) 开始关键段
        lock(*mutex1);             //  (2)
        defer unlock(*mutex1);     //  (3)
        print("Doing critical stuff!\n");  //  (4)
        // => Doing critical stuff!
        print("Mutex1 is %\n", mutex1);
        // 更多关键代码
    } // 结束关键段
}

/*
Mutex1 is {{DebugInfo = ffff_ffff_ffff_ffff; LockCount = 4294967294;  
RecursionCount = 1; OwningThread = 797c; LockSemaphore = null;   SpinCount = 33556432; }}
*/
```
第(1)行标记了关键段的开始。首先在第(2)行设置锁。为了避免忘记在段末解锁，可以使用 defer 如第(3)行所示。之后，开始执行该段的原子代码。

在 Jai 中，互斥锁在定义时也可以指定一个顺序号，例如：`init(*mutex1, "Critical", 1);`  
现在可以定义多个具有顺序号的互斥锁，如 1、2、3。如果将 _Thread_ 模块的 DEBUG 参数设置为 true，Jai 会在运行时检查它们是否只按照该降序进行锁定，例如 3、2、1。如果互斥锁的第三个参数没有定义顺序号，则其值为 -1，不会被检查。顺序错误的解锁也会被检测到。

[DEBUG 参数从版本 beta 0.1.055b 开始暂时禁用，因此错误检查目前不起作用。]  
[译者注：beta 0.1.055b 为 2022 年教程写作时的版本线，属历史快照。]

以下程序展示了这一点：

见 _31.7_mutex_order.jai_:
```jai
#import "Basic";
#import "Thread";   // (1)
// #import "Thread"()(DEBUG=true);   // (1)

mutex_A: Mutex;
mutex_B: Mutex;
mutex_C: Mutex;

main :: () {
    init(*mutex_A, "A", 1);      // (2)
    init(*mutex_B, "B", 2);
    init(*mutex_C, "C", 3);

    // 正确的锁定顺序：
    {
        lock(*mutex_C);
        defer unlock(*mutex_C);
        print("Doing C stuff!\n");
        {
            lock(*mutex_B);
            defer unlock(*mutex_B);
            print("Doing B stuff!\n");
            {
                lock(*mutex_A);
                defer unlock(*mutex_A);
                print("Doing A stuff!\n");
            }
        }
    }
    
    // 锁定顺序错误：
    { // (4)
        lock(*mutex_B);
        defer unlock(*mutex_B);
        print("Doing B stuff!\n");
        {
            lock(*mutex_C);
            defer unlock(*mutex_C);
            print("Doing C stuff!\n");
        }
    }
}

/*
Doing C stuff!
Doing B stuff!
Doing A stuff!

// 如果取消注释 // (4) 部分：
Doing B stuff!
Attempt to lock mutexes out of order.
While we had already locked 'B' at order 2 
(d:/Jai/The_Way_to_Jai/examples/31/31.7_mutex_order.jai:32)...
We tried to lock 'C' at order 3 (d:/Jai/The_Way_to_Jai/examples/31/31.7_mutex_order.jai:36).
Lock order must strictly decrease, so this is invalid.
c:/jai/modules/Thread/primitives.jai:552,21: Assertion failed!

Stack trace:
c:/jai/modules/Preload.jai:341: default_assertion_failed
c:/jai/modules/Basic/module.jai:75: assert
c:/jai/modules/Thread/primitives.jai:552: lock
d:/Jai/The_Way_to_Jai/examples/31/31.7_mutex_order.jai:36: main
*/
```
在第(1)行中我们定义 DEBUG 模块参数为 true。第(2)行及之后的代码初始化了三个互斥锁，其顺序通过它们的第3个参数定义。在接下来的部分，它们被正确地加锁和解锁。在第(4)行之后的部分，互斥锁的顺序是错误的。当取消注释该部分时，会给出以下错误：  
```text
尝试以错误的顺序加锁互斥锁。
虽然我们已经在顺序 2 处加锁了 'B' (d:/Jai/The_Way_to_Jai/examples/31/31.7_mutex_order.jai:32)...
我们却在顺序 3 处尝试加锁 'C' (d:/Jai/The_Way_to_Jai/examples/31/31.7_mutex_order.jai:36)。
锁顺序必须严格递减，因此这是无效的。
c:/jai/modules/Thread/primitives.jai:552,21: 断言失败！ 
```

这也意味着你的程序**不能出现死锁**！原因在于死锁只能发生在两个互斥锁以相反顺序被获取时，而如果你只允许一种顺序，这种情况是不可能发生的。
## 31.4 使用 OpenGL、宏和线程构建程序
> 该示例由 Nuno Afonso 制作，并在他的 YouTube 视频系列 "The Joy of Programming in Jai" 的第 11 部分 "Advanced Compilation" 中讨论。

在这个示例中，我们从 *30.6_build_and_run.jai* 开始，只添加了 4 行代码。在编译过程中，我们显示一个 SDL 窗口，标题为 "Compiling..."，背景为灰色。  
当编译器发出 COMPLETE 消息时，我们将窗口标题改为 "Success!"，背景变为绿色。  
为了实现这一点，使用 OpenGL 在一个独立的（GUI）线程中显示窗口，同时使用宏。在下面的示例中查看其运行情况，使用 `jai 31.2_build_threads.jai` 启动。

查看 *31.2_build_threads.jai*:
```jai
#import "Basic";
#import "Compiler";
#import "Process";

#load "build_gui.jai";      // (1)

success := false;          

build :: () {
    w := compiler_create_workspace();                     
    if !w {
        print("Workspace creation failed.\n");
        return;
    }

    target_options := get_build_options(w);               
    target_options.output_executable_name = "brun";    
    set_build_options(target_options, w);  

    show_gui();             // (2)           

    compiler_begin_intercept(w);     
    add_build_file("main.jai", w);   
    
    while true {                     
        message := compiler_wait_for_message();  

        sleep_milliseconds(100);  // (3)  
        
        if !message break; 
        if message.kind == {
            case .COMPLETE;         
                print(" >> %\n", message.*);
                message_complete := cast(*Message_Complete) message;  
                success = message_complete.error_code == 0;           
                break;
        }
    }
    compiler_end_intercept(w);  

    wait_gui();     // (4)  

    if success {            
        print("[SUCCESS!]\n");
        run_command(target_options.output_executable_name);  
    }    
}

main :: () {}

#run build();
```

在第 (1) 行我们加载了文件 `build_gui.jai`，其中包含了所有图形和线程的魔法。在第 (2) 行显示 SDL 窗口。在第 (3) 行我们通过在每次编译消息之间等待 10 毫秒来减慢编译过程。第 (4) 行使 GUI 线程等待更久。所以不要想，为什么编译器现在如此缓慢？这种效果完全是人为的，以便我们可以清楚地看到我们的窗口。

以下是窗口的截图：  
![编译](/docs/jai/images/compiling.png)  
![成功](/docs/jai/images/success.png)

加载的文件 `build_gui.jai` 包含以下代码：
查看 *build_gui.jai*:
```jai
#import "Basic";
#import "SDL";      // (1)
#import "GL";
#import "Thread";

show_gui :: () #expand {        // (2)
    gl_load(*gl, SDL_GL_GetProcAddress);
    `gui_thread := New( Thread );  // (3)
    thread_init(`gui_thread, show_gui);
    thread_start( gui_thread );
    `defer {
        thread_deinit(`gui_thread);
        free(`gui_thread);
    }
}

wait_gui :: () #expand {        // (4)
    while !thread_is_done(`gui_thread) { 
        // wait 
    }
}

// #scope_file   // not needed

show_gui :: (thread: *Thread) -> s64 {  // (5)
    window_width :: 300;
    window_height :: 200;
    quit := false;

    // (6):
    window := SDL_CreateWindow("Compiling...", SDL_WINDOWPOS_CENTERED_DISPLAY(1), 
       SDL_WINDOWPOS_UNDEFINED, window_width, window_height, SDL_WINDOW_OPENGL|SDL_WINDOW_RESIZABLE);

    gl_context := SDL_GL_CreateContext(window);
    glViewport(0, 0, window_width, window_height);
    glClearColor(0.5, 0.5, 0.5, 1.0);  // color gray  // (7)
    
    while !quit {       // (8)
        if success {    // (9)
            SDL_SetWindowTitle(window, to_c_string("Success!"));
            glClearColor(0.0, 1.0, 0.0, 0.0); // color green  (10)
            quit = true;
        }

        render();
        SDL_GL_SwapWindow(window);
    }

    sleep_milliseconds(2000);
    SDL_DestroyWindow(window);
    SDL_Quit();
    return  0;
}

render :: () {
    glClear(GL_COLOR_BUFFER_BIT);
}
```
行 (1) 及后续导入了必要的模块 _SDL_, _GL_ 和 _Thread_。  
在行 (2)，我们看到一个宏 `show_gui`，它首先激活 OpenGL。然后在它被调用的父作用域（因为 of `）中，创建并启动了一个 `show_gui` 线程。在父作用域结束时，使用 `defer` 来关闭该线程。  

在编译时，这个宏会变成一个 proc `show_gui()`，它在行 (2) 的主程序 31.2_build_threads.jai 中被调用。  
（`show_gui()` 的两个版本不会造成问题，它们是重载的 proc。）

在单独的 GUI 线程中执行的 `show_gui` proc 中，行 (6) 创建了一个 SDL 窗口，颜色为灰色（行 (7)）。  

在行 (8) 的一个无限循环中，我们测试直到成功，成功是一个在父作用域中的全局变量，变为 true。这种情况发生在编译器发送 COMPLETE 消息时。在这种情况下，窗口标题发生变化，颜色变为绿色（行 (10)），并停止循环。2 秒后，窗口关闭。
## 31.5 Go风格通道的最小实现  
以下示例展示了一个非常简化的单线程版本的Go风格通道：  
优点：通道是有界的，同步的，阻塞的，并且可选缓冲。  
缺点：未实现锁（在多线程情况下需要锁）。  
（要关闭缓冲，设置n=1）。

参见 *31.8_channels.jai*:
```jai
#import "Basic";

Channel :: struct(T: Type, n: u64) {
    buffer      : [n]T;
    writeidx    : u64 = 0;
    readidx     : u64 = 0;
    unread      : u64 = 0;
}

channel_reset :: (c: *Channel($T, $n)) {
    c.unread = 0;
}

channel_write :: (using c: *Channel($T, $n), data: T) {
    while unread == buffer.count sleep_milliseconds(50);

    buffer[writeidx] = data;
    writeidx = (writeidx + 1) % buffer.count;
    unread += 1;
}

channel_read :: (using c: *Channel($T, $n)) -> T {
    while unread == 0 sleep_milliseconds(50);

    val := buffer[readidx];
    readidx = (readidx + 1) % buffer.count;
    unread -= 1;
    return val;
}

channel_write_array :: (c: *Channel($T, $n), data: []T) {
    // 注意：如果通道缓冲区已满，此操作将阻塞。
    for data channel_write(c, it);
}

channel_read_all :: (c: *Channel($T, $n)) -> [..]T {
    // 注意：此操作将读取通道中当前所有的数据。
    out : [..]T;

    while c.unread > 0 array_add(*out, channel_read(c));
    return out;
}

main :: () {
    d : Channel(int, 20);
    print("channel d has buffer of %\n", d.buffer.count);

    channel_write(*d, 1);
    print("Read from d: %\n", channel_read(*d));
    channel_write(*d, 2);
    print("Read from d: %\n", channel_read(*d));
    channel_write(*d, 3);
    channel_write(*d, 4);
    print("Read from d: %\n", channel_read(*d));
    channel_write(*d, 5);
    print("Read from d: %\n", channel_read_all(*d));

    channel_write_array(*d, int.[10, 20, 30]);
    print("Read from d: %\n", channel_read(*d));
    channel_reset(*d);
    print("Read from d: %\n", channel_read_all(*d));
}

/*
channel d has buffer of 20
Read from d: 1
Read from d: 2
Read from d: 3
Read from d: [4, 5]
Read from d: 10
Read from d: []
*/
```