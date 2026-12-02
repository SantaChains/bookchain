---
title: 32A Working with processes
section: 系统编程
---

# 32 与进程交互

在这里我们讨论模块 _Process_，它处理启动、结束、向进程写入和从进程读取。显然如果你想使用这个功能，需要一个 `#import "Process";`。


## 32.1 在程序中运行一个进程
从程序中启动一个进程的程序名为 `run_command`。参数通过 args 参数传递给该函数。

```
run_command :: (args: .. string, working_directory := "", capture_and_return_output := false,  
print_captured_output := false, timeout_ms := -1,  
arg_quoting := Process_Argument_Quoting.QUOTE_IF_NEEDED) ->  
(process_result: Process_Result, output_string := "", error_string := "", timeout_reached := false);
```

一个复杂的签名，但除了第一个参数外，所有参数都有默认值，不需要提供，你也不需要捕获返回值。

我们之前使用过这个程序作为  
`run_command(target_options.output_executable_name);`  
其中只提供了第一个 ..string 参数。
( 参见程序 `30.6_build_and_run.jai` 的 § 30.7 / 程序 `30.7_build_and_run2.jai` 的 § 30.8 / 程序 `31.2_build_threads.jai` 的 §31.2)


## 32.2 创建一个进程
这是通过以下程序完成的：  
```
create_process :: (process: *Process, args: .. string, working_directory := "",  
capture_and_return_output := false, arg_quoting := Process_Argument_Quoting.QUOTE_IF_NEEDED,  
kill_process_if_parent_exits := true) -> success: bool;
```

由于返回了 bool 值，你可以这样使用它：
```jai
if create_process(process1) {
    // 进一步处理
} else {
    print("创建进程出错，退出...");
    exit(-1);
}
```

## 32.3 向进程写入
这是通过以下程序完成的，该程序将字节数组写入进程：

```
write_to_process :: (process: *Process, data: [] u8) -> success: bool, bytes_written: int;
```

## 32.4 从进程读取
这是通过以下程序完成的，该程序从进程读取字节数组：
  
```
read_from_process :: (process: *Process, output_buffer: [] u8, error_buffer: [] u8, timeout_ms := -1)
-> success: bool, output_bytes: int, error_bytes: int;
```