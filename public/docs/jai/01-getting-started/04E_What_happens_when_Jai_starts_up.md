---
title: 04E What happens when Jai starts up
section: 上手环境
---

# 4E - Jai 启动时发生了什么？
任何 Jai 程序的实际入口点称为 `__system_entry_point`，位于 _modules/Runtime_Support.jai_ 中：

```jai
#program_export
__jai_runtime_init :: (argc: s32, argv: **u8) -> *Context #c_call {
    __command_line_arguments.count = argc;
    __command_line_arguments.data  = argv;

    ts := *first_thread_temporary_storage;
    ts.data = first_thread_temporary_storage_data.data;
    ts.size = TEMPORARY_STORAGE_SIZE;

    ts.original_data = first_thread_temporary_storage_data.data;
    ts.original_size = TEMPORARY_STORAGE_SIZE;
    
    first_thread_context.temporary_storage = ts;

    return *first_thread_context;
}

#program_export
__jai_runtime_fini :: (_context: *void) #c_call {
    // 当前没有内容!
}

#program_export "main"           // <= 执行的起点
__system_entry_point :: (argc: s32, argv: **u8) -> s32 #c_call {
    __jai_runtime_init(argc, argv);      // (1)

    push_context first_thread_context {  // (2)
        __program_main :: () #runtime_support;   
        __program_main();                // (3)
    }
    
    return 0;
}
```

首先在第 (1) 行启动了一个 `__jai_runtime_init(argc, argv)` 过程。该过程也定义在 _Runtime_Support_ 模块中。它的作用是接收命令行参数 argc 和 argv，并将它们存储在数组 `__command_line_arguments` 中。它还初始化了主上下文并定义了一个临时存储 ts。
然后回到 `__system_entry_point`，创建的上下文 `first_thread_context` 被压入（见第 (2) 行），并启动了你的程序的 `main`（见第 (3) 行）。(另见 https://jai.community/docs?topic=131)