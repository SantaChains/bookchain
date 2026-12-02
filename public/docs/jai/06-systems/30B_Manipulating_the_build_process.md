---
title: 30B 操控构建过程
section: 系统编程
---

# 30B 操控构建过程
## 30.6 拦截编译器消息循环
作为开发者，你可以通过编译器消息循环来访问编译器的工作过程。

> 消息循环机制：`compiler_begin_intercept` 挂接当前工作区；随后 `compiler_wait_for_message` 在编译期逐条取回编译器事件（文件加载、导入、阶段推进、类型检查完成、可执行写出等），元程序按 `message.kind` 分支处理，最后 `compiler_end_intercept` 解除挂接。这是在不改动编译器源码的前提下观察/干预构建流程的入口。

参见 *30.5_compiler_intercept.jai*:
```jai
#import "Basic";
#import "Compiler";

build :: () {
    w := compiler_create_workspace();                     
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    print("The current workspace is %\n", w); // => The current workspace is 3

    target_options := get_build_options(w);               
    target_options.output_executable_name = "program"; 
    set_build_options(target_options, w);                 

    compiler_begin_intercept(w);     // (1)
    add_build_file(tprint("%/main.jai", #filepath), w);
    message_loop();  
    compiler_end_intercept(w);       // (1B)
}

message_loop :: () {
    while true {                     // (2)          
        message := compiler_wait_for_message();  // (3)
//        print(" >> %\n", message.*); // (4) => see output below
        if !message break; 
        if message.kind == {
            case .COMPLETE;          // (5)
                print(" >> %\n", message.*);
                break;
            case .FILE; {            
                message_file := cast(*Message_File) message;    // (6)
//                print("Loading file '%'.\n", message_file.fully_pathed_filename); // (7)
            }
            case .IMPORT; {            
                message_import := cast(*Message_Import) message;          // (8)
//               print("Imported '%', module_type %, with path '%'.\n", m.module_name, m.module_type, 
// m.fully_pathed_filename); // (9)
            }
            case .PHASE; {            
                message_phase := cast(*Message_Phase) message;     // (10)
//              print("Entering phase %\n", message_phase.phase);  // (11)
                if message_phase.phase == .TYPECHECKED_ALL_WE_CAN  {  // (11B)
//                    print("Typechecking done - stop compilation");
//                    exit(0);
                }
                if message_phase.phase == .POST_WRITE_EXECUTABLE {
                    print("\n");
                    if message_phase.executable_write_failed {
                        print("FAILED writing '%'! Linker exit code was %.\n",  
                        message_phase.executable_name, message_phase.linker_exit_code);
                    } else {
                        print("Success writing '%'! Linker exit code was %.\n",  
                        message_phase.executable_name, message_phase.linker_exit_code);
                    }
                }
            }
            case .TYPECHECKED; {            
                 message_typechecked := cast(*Message_Typechecked) message; // (12)
                 for message_typechecked.declarations {  // (13)
//                    print("Code declaration: %\n", it);
                }
                n := message_typechecked.all.count;
                if n == 1 {
                    print("  1 thing has been typechecked.\n");
                } else {
                    print("  % things have been typechecked.\n", n);
                }
            }
            case .DEBUG_DUMP; {            
                dump_message := cast(*Message_Debug_Dump) message;   // (14)
                print("Here is the dump text: %\n", dump_message.dump_text); // (15)
            }
            case .ERROR; {            
                // handle error
            }
            case;
                compiler_report(tprint("Unhandled message type %!\n", message.kind));
        }
    }
}

main :: () {}

#run build();

/*
>> {IMPORT, 3}
 >> {FILE, 3}
 ...
 >> {PHASE, 3}
 >> {TYPECHECKED, 3}
 ...
 >> {PHASE, 3}
Running linker: 
 >> {PHASE, 3}

Stats for Workspace 3 (unnamed):
 >> {COMPLETE, 3}
 */
 ```
你通过使用 `compiler_begin_intercept(w);`（第(1)行）来获取编译器循环的钩子；这会让我们从这个工作区中获取编译器消息。  
钩子在编译器访问结束后通过 `compiler_end_intercept(w);`（第(1B)行）移除。

我们通过 `message_loop();` 过程处理所有编译器消息。这是一个 while true 循环。在第(3)行，我们执行 `message := compiler_wait_for_message();` 并打印出消息。由于这是一个无限循环，我们需要在编译器通过 COMPLETE 消息表示其工作结束时停止；这在第(5)行完成。

在输出中，相同类型的消息会重复出现（如 IMPORT、FILE、PHASE、TYPECHECKED 等，这是消息的 `kind`），最后我们得到 {COMPLETE, 3}（3 始终指的是工作区 3）。

我们可以用这个功能做什么？  
首先，我们可以查看代码编译过程中到底发生了什么：  
（注释掉第(4)行以专注于特定消息。）  
对于其他有用的示例，请参见 § 30.6 - 30.8。

1) `.FILE` 每次加载一个源代码文件时触发一次。你可以看到加载了哪些文件：查看第(6)-(7)行。  
这会输出：  
```text
Loading file 'c:/jai/modules/Preload.jai'.
Loading file 'D:/Jai/The_Way_to_Jai/examples/30/main.jai'.
Loading file 'c:/jai/modules/Runtime_Support.jai'.
Loading file 'c:/jai/modules/Basic/module.jai'.
Loading file 'c:/jai/modules/Basic/Array.jai'.
Loading file 'c:/jai/modules/Basic/Simple_String.jai'.
Loading file 'c:/jai/modules/Basic/String_Builder.jai'.
Loading file 'c:/jai/modules/Basic/string_to_float.jai'.
Loading file 'c:/jai/modules/Basic/Apollo_Time.jai'.
Loading file 'c:/jai/modules/Basic/Print.jai'.
Loading file 'c:/jai/modules/Basic/windows.jai'.
Loading file 'c:/jai/modules/Windows_Utf8.jai'.
Loading file 'c:/jai/modules/Windows.jai'.
Loading file 'c:/jai/modules/Runtime_Support_Crash_Handler.jai'.
Loading file 'c:/jai/modules/stb_sprintf/module.jai'.
```

2) `.IMPORT` 每次加载一个新模块时触发。每个模块只导入一次；即使你有多个 `#import "Basic"`，_Basic_ 的导入也只发生一次。你可以看到导入了哪些模块：查看第(8)-(9)行。  

```text
Import module 'Preload'
Import module ''
Import module 'Runtime_Support'
Import module 'Basic'
Import module 'Runtime_Support'
Import module 'Windows'
Import module 'Windows_Utf8'
Import module 'Runtime_Support_Crash_Handler'
Import module 'stb_sprintf'
```

3) `.PHASE` 每次进入编译的新阶段时触发（在枚举 Message_Phase 中定义）。你可以看到连续的编译阶段：查看第(10)-(11)行。  
```text
Entering phase ALL_SOURCE_CODE_PARSED
Entering phase ALL_SOURCE_CODE_PARSED
Entering phase ALL_SOURCE_CODE_PARSED
Entering phase ALL_SOURCE_CODE_PARSED
Entering phase TYPECHECKED_ALL_WE_CAN
Entering phase ALL_TARGET_CODE_BUILT
Entering phase PRE_WRITE_EXECUTABLE
```

以下是所有可能的编译阶段：  
```jai
phase: enum u32 {
  ALL_SOURCE_CODE_PARSED        :: 0;
  TYPECHECKED_ALL_WE_CAN        :: 1;
  ALL_TARGET_CODE_BUILT         :: 2;
  PRE_WRITE_EXECUTABLE          :: 3;
  POST_WRITE_EXECUTABLE         :: 4;
  READY_FOR_CUSTOM_LINK_COMMAND :: 5;
}
```
如果你想让 Jai 只做类型检查而不进行编译，元程序（build.jai）应在编译器消息 `TYPECHECKED_ALL_WE_CAN`（参见第 11B 行及之后）后退出。另一方面，如果你想生成代码，可以在该消息之后进行（参见 30.11_using_notes.jai 和 how_to 460）。

如果你想输出编译过程中收集的信息，使用阶段 `PRE_WRITE_EXECUTABLE`，该阶段在我们接收到所有类型检查数据后，但在 `COMPLETE` 之前发生（否则会与编译器自身打印的任何诊断输出重叠，参见 how_to 490）。

4) `.TYPECHECKED` 每次代码通过类型检查时都会触发，这会产生大量输出：参见第（12）-（13）行。

```text
代码声明：{adb_1168, [adb_11f0, adb_1168]}
代码声明：{adb_22f0, [adb_2378, adb_22f0]}
代码声明：{adb_23d8, [adb_2460, adb_23d8]}
代码声明：{adb_24a8, [adb_2530, adb_24a8]}
...
```

在此阶段可以检查代码、搜索内容并进行修改。你可以通过  
`for message_typechecked.structs`  
来遍历类型检查的结构体。这在 how_to 460 中用于搜索所有 "Entity" 的子类（参见 § 16.2）。

5) `.DEBUG_DUMP` 当编译过程中发生崩溃时，可以查看类似第（14）-（15）行的 dump 信息。

6) `.ERROR`：当编译过程本身发生错误时，你可以在该阶段处理错误。

7) `.COMPLETE`：当编译完成时触发。在这里你会 `break` 出 `while true` 编译器消息循环。

所有这些枚举选项包含大量有用的信息（参见模块 _Compile_）。
你也可以在成功完成之后运行任何其他程序。

另一个用例是在编译成功后运行程序，或者运行任何其他程序。
## 30.7 构建和在成功编译后运行
如果我们想要构建我们的项目，并在成功完成后运行它？

参见 *30.6_build_and_run.jai*:
```jai
#import "Basic";
#import "Compiler";
#import "Process";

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

    compiler_begin_intercept(w);     
    add_build_file("main2.jai", w);   
    
    while true {                     
        message := compiler_wait_for_message();  
        if !message break; 
        if message.kind == {
            case .COMPLETE;          // (1)
                print(" >> %\n", message.*);
                message_complete := cast(*Message_Complete) message;  // (2)
                success = message_complete.error_code == 0;           // (3)
                break;
        }
    }
    compiler_end_intercept(w);   

    if success {            
        print("[SUCCESS!]\n");
        run_command(target_options.output_executable_name);  // (4)
    }    
}

main :: () {}

#run build();

/*
...
>> {COMPLETE, 3}
[SUCCESS!]
This program was built with meta-program 30.8_build_and_run.jai
...
*/
```

这很容易实现：当收到 .COMPLETE 消息时，我们检查该消息的 error_code 是否为 0。如果是，我们将全局变量 `success` 设置为 true（见行 (2) 和 (3))。然后在构建程序的末尾，我们打印一个 "SUCCESS" 消息，并使用模块 _Process_ 中的 `run_command` 过程运行我们编译后的程序。  
在输出中我们看到：
```text
...
>> {COMPLETE, 3}
[SUCCESS!]
This program was built with meta-program 30.8_build_and_run.jai
...
```
## 30.8 从命令行获取要编译的文件并在内联中使用
（示例来自 Jai 社区维基）

有时候，从命令行指定要编译的文件比在构建程序中硬编码更方便。以下示例展示了如何实现这一点：

查看 *30.14_build_inlining.jai*：
```jai
#import "Basic";
#import "Compiler";

#run build();

build :: () {
    w := compiler_create_workspace("Target Program");
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    
    options := get_build_options(w);

    args := options.compile_time_command_line;     // (1)
    print("\nargs: %\n", args);
    filename := args[2];

    options.output_executable_name = filename;
    options.enable_bytecode_inliner = true;        // (2)
    
    set_build_options(options, w);

    compiler_begin_intercept(w);
    add_build_file(sprint("%.jai", filename), w);  // (3)
    message_loop();
    compiler_end_intercept(w);

    set_build_options_dc(.{do_output=false});
}

message_loop :: () {
    while true {
        message := compiler_wait_for_message();

        if message.kind == {
            case .COMPLETE;
                break;
        }
    }
}
```

内联在行 (2) 中被激活。

在行 (1) 中，我们从 []string args 中读取编译期命令行参数。在这种情况下，它会像这样：`jai 30.14_build_inlining.jai - main8`。 
args 会被打印为：`args: ["30.14_build_inlining.jai", "-", "main8"]`
args[0] 是程序名（30.14_...jai），args[1] 是分隔符 '-'，main8 将是 args[2]，存储在变量 `filename` 中。然后在行 (3) 中，使用 `add_build_file` 将该文件添加到编译列表中。

> - 和 run 之间的空格是必需的！否则会报错：
> 命令行：-run 缺少参数。

main8.jai 的内容如下：
```jai
#import "Basic";

main :: () {
  print("This program was built with a meta-program 30.14_build_inlining.jai\n");
}
```

当我们运行 `main8` 时，会得到输出：`This program was built with meta-program 30.14_build_inlining.jai`。
## 30.9 使用编译器命令行参数构建和运行  
在 § 2B 中我们告诉您，`jai` 命令末尾以 `- ` 提供的参数是元程序的参数。这些参数称为 _编译器命令行参数_。  
现在我们将展示如何使用它们，增强我们之前的程序。

查看 *30.7_build_and_run2.jai*:
```jai
#import "Basic";
#import "Compiler";
#import "Process";

success := false;           // 编译成功
run_on_success := false;    // 编译器命令行参数 - run

build :: () {
    w := compiler_create_workspace();                     
    if !w {
        print("工作区创建失败。\n");
        return;
    }

    target_options := get_build_options(w);               
    
    args := target_options.compile_time_command_line;  // (1)
    for args {                                         // (2)
        print ("% / ", it);
        if it == {
            case "run";
                run_on_success = true;
        }
    }
   
    target_options.output_executable_name = "brun";    
    set_build_options(target_options, w);                 

    compiler_begin_intercept(w);     
    add_build_file("main2.jai", w);   
    
    while true {                     
        message := compiler_wait_for_message();  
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

    if success && run_on_success {         // (3)   
        print("[SUCCESS!]\n");
        run_command(target_options.output_executable_name);  
    }    
}

main :: () {}

#run build();
```

我们定义了一个新的全局变量 `run_on_success`，当提供元程序参数 `- run` 时，它将变为 true。  
在第 (1) 行，我们从属性 `Build_Options.compile_time_command_line` 获取这些参数。  

从第 (2) 行开始，我们遍历这些参数，并在找到 `- run` 时设置 `run_on_success`。在第 (3) 行，我们现在在运行可执行文件前测试两个成功参数。  

要获得与上一节相同的输出，现在您必须使用：`jai 30.7_build_and_run2.jai - run`
## 30.10 使用编译器命令行参数选择调试 / 发布构建
与前一节相同的方式，我们可以根据给定的命令行参数决定进行调试构建还是发布构建。以下代码展示了这一点，它是第 30.4.8 节代码的进一步发展：

参见 *30.8_debug_release_build.jai*:
```jai

#import "Basic";
#import "Compiler";

#run {
    w := compiler_create_workspace("workspace");
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    target_options := get_build_options(w);
    args := target_options.compile_time_command_line;
    for arg: args {       // (1)
        if arg == {
            case "debug";
                build_debug(w);
            case "release";
                build_release(w);
        }
    }
    add_build_file("main3.jai", w);
}

build_debug :: (w: Workspace) {
    print("Choosing debug options...\n");
    target_options := get_build_options(w);
    target_options.backend =.X64; 
    set_optimization(*target_options, Optimization_Type.DEBUG, true);
    set_build_options(target_options, w);
}

build_release :: (w: Workspace) {
    print("Choosing release options...\n");
    target_options := get_build_options(w);
    target_options.backend = .LLVM;
    set_optimization(*target_options, Optimization_Type.VERY_OPTIMIZED);   
    set_build_options(target_options, w);
}

main :: () {}
```

再次，我们从第 (1) 行开始循环遍历元编程参数。
调用程序为 `jai 30.8_debug_release_build.jai - debug` 会提供元编程参数 `- debug`，这会分支到 `case "debug";`，并调用 `build_debug(w);` 
它在编译期间打印出 `Choosing debug options...`。
（`- release` 的逻辑也是一样的。）

调用 `main3` 现在显示：main3
`This program was built with meta-program 30.8_debug_release_build.jai`

`build_debug` 显示推荐的调试选项：  
*     target_options.backend =.X64; 
*     set_optimization(*target_options, Optimization_Type.DEBUG, true);

X64 后端比 LLVM 后端更快，但对于大多数程序来说，两者的差异可以忽略不计。

这种构建方式在尽可能多的调试信息下编译得更快，但为了帮助调试，会有一些开销。在调试模式下构建的可执行文件，例如，会告诉程序员程序在哪一行代码崩溃了，并检查数组越界错误。正如预期的那样，调试构建的代码不如发布构建优化。

`build_release` 显示推荐的发布选项：  
*     target_options.backend = .LLVM;
*     set_optimization(*target_options, Optimization_Type.VERY_OPTIMIZED);   

（如需完整的发布选项概述，请参见附录 D：性能。）

LLVM 编译器后端比 X64 后端更慢，因为它进行了更多的优化。优化构建不包含调试信息，编译时间也更长。这种构建方式让编译器生成最佳的优化代码。
## 30.11 强制编码规范
另一个用例是强制执行编码规范，例如在 30.9_house_rules.jai 中所示，它展示了如何执行编译期代码检查，例如 MISRA 标准（在此情况下：检查多级指针间接访问，以防止执行如 `a: ***int = b;` 这样的操作）。

MISRA 编码规范是一套 C 和 C++ 编码规范，由汽车工业软件可靠性协会（MISRA）开发。这些规范是针对汽车行业的。

查看 *30.9_house_rules.jai*:
```jai
#import "Basic";
#import "Compiler";

#run build();

build :: () {
    w := compiler_create_workspace("Target Program");
    if !w {
        print("Workspace creation failed.\n");
        return;
    }

    target_options := get_build_options(w);
    target_options.output_executable_name = "checks";
    set_build_options(target_options, w);

    compiler_begin_intercept(w);
    add_build_file("main.jai", w);

    while true {
        message := compiler_wait_for_message();
        if !message break;
        misra_checks(message);  // (1)

        if message.kind == .COMPLETE  break;
    }

    compiler_end_intercept(w);
    set_build_options_dc(.{do_output=false});   // (2)
}

misra_checks :: (message: *Message) {
    check_pointer_level_misra_17_5 :: (decl: *Code_Declaration) {
        type := decl.type;
        pointer_level := 0;
    
        while type.type == .POINTER {
            pointer_level += 1;
            p := cast(*Type_Info_Pointer) type;
            type = p.pointer_to;
        }
        if pointer_level > 2 {
            location := make_location(decl);
            compiler_report("Too many levels of pointer indirection.\n", location);
        }
    }

    if message.kind != .TYPECHECKED return;
    code := cast(*Message_Typechecked) message;
    for code.declarations {
        decl := it.expression;
        check_pointer_level_misra_17_5(decl);
    }

    for tc: code.all {
        expr := tc.expression;
        if expr.enclosing_load {
            if expr.enclosing_load.enclosing_import.module_type != .MAIN_PROGRAM  continue;
        }
        
        for tc.subexpressions {
            // 检查规则 17.5。我们已经对全局声明进行了指针级别的检查
            // 但是，局部声明不会在单独的消息中出现；相反，我们在这里检查它们。
            if it.kind == .DECLARATION {
                sub_decl := cast(*Code_Declaration) it;
                check_pointer_level_misra_17_5(sub_decl); 
            }
        }
    }
}
```

在第 (1) 行的编译器消息循环中，我们注入了一个 `misra_checks()` 函数，该函数对每条消息进行特定代码规则的测试，此处是 `check_pointer_level_misra_17_5` 规则，该规则禁止超过 2 级的指针间接访问。第 (2) 行确保此元程序不会生成任何输出可执行文件。

运行检查命令：`jai 30.9_house_rules.jai`。如果程序遵守规则，则不会有任何输出，但如果你将 main5.jai（其指针间接访问层级过多）替换为 main.jai，则会得到以下输出：

```text
在工作区 2 ("目标程序")：
D:/Jai/The_Way_to_Jai/examples/30/main5.jai:4,3: 错误：指针间接层级过多。


    a: *int;
    b := *a;
    c := *b; // 指针间接层级过多！c 的类型为 (***int)
```

(参见 how_to/480 中实现的其他 MISRA 检查。)
how_to/490 展示了如何在编译期获取已加载文件和导入模块的信息。
## 30.12 生成优化的 LLVM 比特码
参见 *30.10_generate_llvm_bitcode.jai*:
```jai
#import "Basic";
#import "Compiler";

#run {
    w := compiler_create_workspace();
    if !w {
        print("Workspace creation failed.\n");
        return;
    }
    target_options := get_build_options(w);
    target_options.output_executable_name = "exec";
    target_options.intermediate_path = #filepath;
    set_optimization(*target_options, Optimization_Type.OPTIMIZED);  // (1)
    target_options.llvm_options.output_bitcode = true;               // (2)
    set_build_options(target_options, w);

    compiler_begin_intercept(w);
    add_build_file("main.jai", w);  

    while true {
        message := compiler_wait_for_message();
        if !message break;
        if message.kind == {
        case .COMPLETE;
        break;
        }
    }
    compiler_end_intercept(w);
    set_build_options_dc(.{do_output=false});  
}
```

上述程序展示了如何构建一个优化的 LLVM 可执行文件；优化指令位于第 (1) 和 (2) 行。  
默认情况下，比特码输出到 `.build` 文件夹。但是，你可以通过更改编译器的中间路径来改变比特码的写入位置，如下所示：
`target_options.intermediate_path = #filepath;`  
以将比特码写入源文件旁边，或在右边手边给出另一个文件夹路径。

输入类型并按 ENTER：`jai 30.10_generate_llvm_bitcode.jai`  
现在不再生成 .build 文件夹，且 exec.exe、exec.exp、exec.pdb、exec.lib、exec_0_w3.bc 和 exec_0_w3.obj 现在写入与源文件相同的文件夹中。.bc 文件包含 LLVM 比特码。exec 运行 main.jai 中的 Jai 代码
你可能会注意到现在编译时间稍长一些。如果你不使用编译器循环，可以将其删除或注释掉。

如果你的系统上安装了 LLVM，可以使用 `llc` 将比特码转换为汇编代码：  
`llc < your_bitcode.bc > output.asm`  
然后使用以下命令运行汇编代码：
`as output.asm`
## 30.13 使用注释进行特殊元编程
在 §15.7 中已经描述了结构体或函数上的注释，§15.5 中展示了如何显示这些注释。注释标签也会出现在元编程中，你可以使用它们进行特殊的元编程，例如自定义程序类型检查以及根据元编程修改可执行文件。

在 _main4.jai_ 中，我们对多个函数添加了注释 `@fruit`。

查看 *main4.jai*:
```jai
#import "Basic";

dog :: () {
  print("dog\n");
} @fruit

banana :: () {
  print("banana\n");
} @fruit

apple :: () {
  print("apple\n");
} @fruit

cherry :: () {
  print("cherry\n");
} @fruit

elephant :: () {
  print("elephant\n");
} @fruit
```

该程序中没有 `main` 函数；这将由元编程创建！

元编程会查找所有带有 @note 注释的函数，并将它们添加到名为 `procs` 的字符串数组中，该数组在第 (1) 行声明。然后它按字母顺序排序这些函数，并生成一个 `main` 函数，按字母顺序调用所有带有 @fruit 注释的函数。

查看 *30.11_using_notes.jai*:
```jai
#import "Compiler";
#import "String";
#import "Basic";
#import "Sort";

#run {
  generate_code :: () -> string #expand {       // (6)
    bubble_sort(procs, compare);                // (7)
    builder: String_Builder;
    append(*builder, "main :: () {\n");
    for proc: procs {
      print_to_builder(*builder, "  %1();\n", proc);
    }
    append(*builder, "}\n");
    return builder_to_string(*builder);
  }

  w := compiler_create_workspace();

  options := get_build_options(w);
  options.output_executable_name = "notes";
  set_build_options(options, w);

  compiler_begin_intercept(w);
  add_build_file("main4.jai", w);  

  procs: [..] string;                           // (1)
  gen_code := false;
  while true {
    message := compiler_wait_for_message();
    if !message break;
    if message.kind == {
    case .TYPECHECKED;
      typechecked := cast(*Message_Typechecked) message;
      for decl: typechecked.declarations {
        if equal(decl.expression.name , "main") {
          continue;
        }
        for note: decl.expression.notes {       // (2)
          if equal(note.text, "fruit") {
            array_add(*procs, copy_string(decl.expression.name));
          }
        }
    }
    case .PHASE;                                // (3)
      phase := cast(*Message_Phase) message;
      if gen_code == false && phase.phase == .TYPECHECKED_ALL_WE_CAN {
        code := generate_code();                // (4)
        add_build_string(code, w);              // (5)
        gen_code = true;
    }
    case .COMPLETE;
      break;
    }
  }
  compiler_end_intercept(w);
  set_build_options_dc(.{do_output=false});
}
```

在第 (2) 行，每次 TYPECHECKING 阶段后都会检查所有可能的注释：  
`for note: decl.expression.notes { }`  
如果注释包含 "fruit"，则将该函数的名称添加到数组 `procs` 中。  
从第 (3) 行开始的代码展示了如何在 TYPECHECKED_ALL_WE_CAN 阶段之后生成新的代码（在这种情况下是一个 `main` 函数）。`generate_code()`（在第 (4) 行调用，并在第 (6) 行定义）是一个宏，它生成一个字符串，该字符串包含 `main` 函数的代码，按字母顺序打印出所有带有 @fruit 注释的函数名称。
排序是通过首先调用模块 _Sort_ 中的 `bubblesort` 函数，该函数也调用模块 _String_ 中的 `compare` 过程来实现的。  
使用一个 bool 标志变量 gen_code，使得此生成过程仅执行一次。  
让我们看看结果。首先运行元程序：  
`jai 30.11_using_notes.jai`  
然后运行生成的可执行文件 `notes.exe`：   
其输出结果为：  
```text
apple
banana
cherry
dog
elephant
```
（另见 how_to/470，first.jai 中的代码用于检查一个过程是否有特定的注释，以及 [Jai Cookbook](https://github.com/onelivesleft/jai-cookbook) 模块和工具文件夹。）
## 30.14 编写和加载动态库和#program_export
（示例来自 Jai 社区维基；另见 examples/dll）

以下代码在 Windows 上构建一个动态库 *dynlib.dll*，在 Linux 上构建 *dynlib.so*。

参见 *30.13_dynamic_libraries.jai*:
```jai
#import "Basic";
#import "Compiler";

build :: ()
{
    // 构建 dll
    {
        w := compiler_create_workspace();
        options := get_build_options(w);
        options.output_type = .DYNAMIC_LIBRARY;   // (1)
        options.output_executable_name = "dynlib";
        set_build_options(options, w);

        compiler_begin_intercept(w);
        add_build_file("dynlib.jai", w);
        while true {                // 是必需的!
            message := compiler_wait_for_message();
            if !message break;
            if message.kind == .COMPLETE {
                mc := cast(*Message_Complete) message;
                if mc.error_code != .NONE {
                    print("DLL 编译失败；退出而不编译主程序。\n");
                    return;
                }
                break;
            }
        }
        compiler_end_intercept(w);
    }

    // 构建 exe
    {
        w := compiler_create_workspace();
        options := get_build_options(w);
        options.output_executable_name = "main7";
        set_build_options(options, w);
        add_build_file("main7.jai", w);
    }

    set_build_options_dc(.{do_output=false});
}

#run build();
```

行 (1) 是构建动态库所必需的，它使用以下代码：

参见 *dynlib.jai*:
```jai
#program_export 
dll_func :: () #no_context {
    write_string("Hello Sailor!\n");
}
```

请注意 **#program_export** 指令，用于指示函数被导出到动态库中。
如果你计划从其他语言调用此函数，还需要添加 #c_call 并在此处推入一个全新的上下文。

在动态库 `dynlib` 和一个单独的工作空间 `main7` 中，30.13_dynamic_libraries.jai 从以下代码构建了一个可执行文件 *main7*：

参见 *main7.jai*:
```jai
dynlib :: #library,no_static_library "dynlib";
dll_func :: () #no_context #elsewhere dynlib;

main :: () {
    dll_func();
}
```

该可执行文件调用动态库中的过程 `dll_func`。
构建两者使用:   
` jai 30.13_dynamic_libraries.jai`
并查看结果:  `main7`  
其输出为:  `Hello Sailor!`
## 30.15 向可执行文件中添加二进制数据
编译器会将类型信息数据烘焙到可执行文件中（参见 § 16.4.3）。但你也可以使用 `add_global_data` 过程向其中添加自己的数据。  
以下代码正是如此操作。

查看 *30.15_global_data.jai*:
```jai
#import "Basic";
#import "Compiler";
#import "File";
#import "String";

main :: () {
    data1 :: #run add_global_data(                  // (1)
        xx join(
            "GIF89a\x01\x00\x01\x00\x80\x01\x00\xff\xff\xff\x00",
            "\x00\x00!\xf9\x04\x01\n\x00\x01\x00,\x00\x00\x00",
            "\x00\x01\x00\x01\x00\x00\x02\x02L\x01\x00;",
        ),
        .READ_ONLY,
    );
    print("%\n", data1.count); // => 43
    
    data2 :: #run add_global_data(xx read_entire_file("pixel.png"), .READ_ONLY); // (2)
    print("%\n", data2.count); // => 43
}
```

在行 (1) 中，我们连接了一系列十六进制字节字符串（参见 § 19.3），并将此自动转换为 []u8 类型。然后通过 #run 在编译期将其添加到全局数据中。

因此，这些数据将被烘焙进最终的可执行文件中。  
同样的字节也存储在文件 `pixel.png` 中。在行 (2) 中，我们读取该文件，自动转换后，也将其添加到全局数据中，以便烘焙进可执行文件中。

.READ_ONLY 是第二个参数，它是一个 Data_Segment_Index。
如果需要，也可以在不同的数据段中进行此烘焙操作。

为什么要将数据烘焙进你的主程序中？也许你希望分发一个不需要任何数据文件的独立可执行文件，并且不在乎它在文件系统中的位置。  
也许你希望在启动时快速访问部分数据，并在之后再加载其余部分。
## 30.16 使用 Bindings_Generator 模块的简单示例
此模块包含一个简单的示例，位于 */jai/modules/Bindings_Generator/examples*。  
我们的输入是一个名为 `cpp_library.cpp` 的 C++ 程序及其头文件 `cpp_library.h`。

绑定是通过编译构建文件 *first.jai* 生成的：`jai modules/Bindings_Generator/examples/first.jai`。  
此文件导入了 *Bindings_Generator* 模块和 *BuildCpp* 模块，后者是一个辅助模块，用于使用 Jai 构建 C++ 项目。  
*first.jai* 开始使用该模块并运行 `build_cpp_dynamic_lib` 过程，该过程创建库 `cpp_library.lib` 和对象 `cpp_library.exp`，以及动态库 `cpp_library.dll`。  
然后执行 `generate_bindings` 过程，生成适用于你所使用的操作系统的适当输出文件（例如：Windows 上的 *windows.jai*），显示如下：
```text
生成 31 个全局作用域成员...
    25 个函数
    4 个结构体
    0 个枚举

OK! 生成 'windows.jai'
```

`windows.jai` 仅包含 C++ 结构体定义和函数签名的 Jai 版本。  
例如：`cpp_library.cpp` 包含以下 `VirtualCppSub::normal_method()` 函数的定义，其中包含一个 printf 语句。
```jai
void VirtualCppSub::normal_method() {
    printf("VirtualCppSub::normal_method\n");
}
``` 
头文件 `cpp_library.h` 包含以下签名：
```jai  
struct VirtualCppSub : public VirtualCppBase {
    DLL_API VirtualCppSub();

    DLL_API void normal_method();
    DLL_API virtual void virtual_method();
    DLL_API ~VirtualCppSub();
    DLL_API virtual void virtual_method2();
};
```

这被翻译为 `windows.jai` 中的以下定义（从第 5 行开始，以 `normal_method` 开始）：
```jai  
VirtualCppSub :: struct {
    #as using virtualcppbase: VirtualCppBase;
    Constructor :: (this: *VirtualCppSub) -> void #cpp_method #foreign cpp_library "??0VirtualCppSub@@QEAA@XZ";

    normal_method :: (this: *VirtualCppSub) -> void #cpp_method  #foreign cpp_library "?normal_method@VirtualCppSub@@QEAAXXZ";

    // 虚函数：
    // 通常你应该通过 vtable 调用它们。
    // 但这些绑定在你需要调用子结构体重写方法中的父类实现或需要自己创建 vtable 时可能会很有用。
    virtual_virtual_method :: (this: *VirtualCppSub) -> void #cpp_method #foreign cpp_library "?virtual_method@VirtualCppSub@@UEAAXXZ";
    virtual_Destructor :: (this: *VirtualCppSub, flags: Msvc_Destructor_Flags = .NONE) -> void #cpp_method #foreign cpp_library "??1VirtualCppSub@@UEAA@XZ";
    virtual_virtual_method2 :: (this: *VirtualCppSub) -> void #cpp_method #foreign cpp_library "?virtual_method2@VirtualCppSub@@UEAAXXZ";
}
#run {
    assert(size_of(VirtualCppSub) == 8, "VirtualCppSub 的大小为 % 而不是 8", size_of(VirtualCppSub));
}
```
请注意，生成的 Jai 绑定不包含 printf 语句。绑定生成与从 C++ 转换为 Jai 不同。相反，通过绑定，Jai 可以通过 `#foreign` 指令（参见 § 29.2）使用 FFI 接口调用 `cpp_library.dll` 中该函数的编译后的 C++ 代码。
`windows.jai` 是一个自动生成的文件，因此你对它的任何修改在下次编译 `first.jai` 时都会被覆盖！如果你确实需要进行一些修改，请不要忘记备份一份副本。

这里是 *first.jai* 的代码：  
```jai
#run build();

build :: () {
    set_build_options_dc(.{do_output=false});

	options := get_build_options();
    set_optimization(*options, Optimization_Type.DEBUG, true);
    success := build_cpp_dynamic_lib("cpp_library", "cpp_library.cpp", debug=true);
    if !success {
        compiler_set_workspace_status(.FAILED);
        return;
    }

    if !generate_bindings() {
        compiler_set_workspace_status(.FAILED);
        return;
    }

    w := compiler_create_workspace("Main program");
    
    options.output_type     = .EXECUTABLE;
    options.output_executable_name = "example";
    set_build_options(options, w);
    
    compiler_begin_intercept(w);
    add_build_file("main.jai", w);

    while true {
        message := compiler_wait_for_message();
        if message.kind == {
          case .TYPECHECKED;
            do_error_checking(null, message);
            
          case .COMPLETE;
            break;
        }
    }

    compiler_end_intercept(w);
}

generate_bindings :: () -> bool {
    output_filename: string;
    opts: Generate_Bindings_Options;
    {
        using opts;

        #if OS == .WINDOWS {
            output_filename          = "windows.jai";
            strip_flags = 0;
        } else #if OS == .LINUX {
            output_filename          = "linux.jai";
            strip_flags = .INLINED_FUNCTIONS; // Inlined constructor doesn't exist in the library
        } else #if OS == .MACOS {
            // @ToDo: Determine dynamically? Customize?
            array_add(*system_include_paths, "/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX.sdk/usr/include");
            output_filename          = "macos.jai";
            strip_flags = .INLINED_FUNCTIONS; // Inlined constructor doesn't exist in the library
        } else {
            assert(false);
        }

        array_add(*libpaths,       ".");
        array_add(*libnames,      "cpp_library");
        array_add(*system_include_paths, GENERATOR_DEFAULT_SYSTEM_INCLUDE_PATH);
        array_add(*source_files,  "cpp_library.h");
        array_add(*extra_clang_arguments, "-x", "c++", "-DWIN32_LEAN_AND_MEAN");

        // strip_flags &= ~(Strip_Flags.CONSTRUCTORS | .DESTRUCTORS);
    }

    return generate_bindings(opts, output_filename);
}

#scope_file

#import "Basic";
#import "Compiler";
#import "BuildCpp";
#import "Check";
#import "Bindings_Generator";
#import "File";
```

最后，*main.jai* 被编译成一个可执行文件 *example*。它调用了一些 cpp_library.cpp 中的 C++ 函数并将其输出，证明了我们使用的是原始的 C++ 库。  
下面是它的源码：

```jai
main :: () {
    #if OS == .WINDOWS {
        log("CppBase:");
        base: CppBase = ---;
        CppBase.Constructor(*base);
        defer CppBase.Destructor(*base);

        CppBase_virtual_method(*base);
    }
    {
        log("CppSub:");
        sub: CppSub = ---;
        CppSub.Constructor(*sub);
        defer CppSub.Destructor(*sub);

        CppBase_virtual_method(*sub);
    }
    {
        log("VirtualCppBase:");
        base: VirtualCppBase = ---;
        VirtualCppBase.Constructor(*base);
        defer VirtualCppBase_Destructor(*base);

        VirtualCppBase_virtual_method(*base);
        VirtualCppBase_virtual_method2(*base);
    }
    {
        log("VirtualCppSub:");
        sub: VirtualCppSub = ---;
        VirtualCppSub.Constructor(*sub);
        defer VirtualCppBase_Destructor(*sub);

        VirtualCppBase_virtual_method(*sub);
        VirtualCppBase_virtual_method2(*sub);
    }
}

#if OS == .WINDOWS {
    #load "windows.jai";
    #import "Windows";
} else #if OS == .LINUX {
    #load "linux.jai";
} else #if OS == .MACOS {
    #load "macos.jai";
} else {
    #assert(false);
}

#import "Basic";
```
运行此可执行文件会输出：
```text
CppBase:
CppBase
CppBase::virtual_method
CppSub:
CppBase
CppSub
CppSub::virtual_method
~CppSub
~CppBase
VirtualCppBase:
VirtualCppBase
VirtualCppBase::virtual_method
VirtualCppBase::virtual_method2
~VirtualCppBase
VirtualCppSub:
VirtualCppBase
VirtualCppSub
VirtualCppSub::virtual_method
VirtualCppSub::virtual_method2
~VirtualCppSub
~VirtualCppBase
~CppBase
```

此 cpp_library 示例的所有文件都包含在子文件夹 *cpp_library* 中（可执行文件和 pdb 文件因安全原因被压缩）。

当为更复杂的 C++ 库（如 ImGui）生成 FFI 绑定时，构建文件通常被称为 *generate.jai*，因此绑定生成是通过命令 `jai generate.jai` 完成的。

以下是一个来自更复杂项目的构建文件示例：[Jai-Plot first.jai](https://github.com/shiMusa/Jai-Plot/blob/main/first.jai)
## 30.17 为 Raylib C 库生成绑定  
这里是一个生成绑定的示例，针对 C++ raylib 库：[jai_raylib_module](https://git.koikoder.com/shared/jai_raylib_module)

我们将逐步进行。

*步骤 1* 创建一个名为 *jai_raylib* 的文件夹，用于存放整个项目。

*步骤 2 - 下载并解压 C 库*  
下载适用于你机器的 [Raylib C 库](https://github.com/raysan5/raylib/releases)。
将其解压到步骤 1 中创建的文件夹下的一个子文件夹 *vendor* 中。  
（这包括 /include 目录中的头文件和 /lib 目录中的编译 C 文件，即 raylib.dll 和 .lib 文件。）

*步骤 3 - 创建构建并生成绑定的文件*  
该文件在 *jai_raylib* 文件夹中名为 *build.jai*。

查看 *The_Way_to_Jai\examples\30\jai_raylib\build.jai*:
```jai
#import "Basic";
#import "Compiler";
#import "File_Utilities";
#import "File";
#import "Bindings_Generator";

PROJECT_NAME :: "raylib_module_example";


// 构建入口点:
#run {
	set_build_options_dc(.{do_output=false, write_added_strings=false});

	// (1) - 如果不存在则生成 `Raylib` 模块:
	if !file_exists("local_modules/raylib_win64") {
		generate_raylib_module("raylib_win64", "vendor/raylib_4.2.0_win64_msvc16");
	}

	workspace := compiler_create_workspace(PROJECT_NAME);
	if !workspace {
		print("[build] 为: % 创建工作区失败!\n", PROJECT_NAME);
		return;
	}

	// 调试配置:
	options := get_build_options(workspace);
	options.output_executable_name = PROJECT_NAME;
	options.backend = .X64;
	options.intermediate_path = ".build/";
	options.output_path = ".build/";
	options.output_type = .EXECUTABLE;
	options.write_added_strings = false;

	// (6) 将 `local_modules` 添加到导入路径:
	new_import_path: [..]string;
	array_add(*new_import_path, ..options.import_path);
	array_add(*new_import_path, "local_modules");
	options.import_path = new_import_path;

	set_build_options(options, workspace);

	// 添加入口点:
	add_build_file("src/main.jai", workspace);
}


// 用于从给定的 `Raylib` 发布版生成模块:
generate_raylib_module :: (module_name: string, raylib_path: string) {
	using options: Generate_Bindings_Options;
	strip_flags = 0;

	// 添加缺失项的定义:
	header = #string MODULE_HEADER
	// 来自: <stdarg.h> 用于 TraceLogCallback
	va_list :: *void;
	MODULE_HEADER

	// (2) 将 Raylib 文件添加到生成器中:
	raylib_library_directory := tprint("%/lib", raylib_path);
	raylib_include_directory := tprint("%/include", raylib_path);

	array_add(*libpaths, raylib_library_directory);
	array_add(*libnames, "raylib");
	array_add(*include_paths, raylib_include_directory);
	array_add(*source_files, ..string.["raylib.h", "raymath.h", "rlgl.h"]);
	array_add(*system_include_paths, GENERATOR_DEFAULT_SYSTEM_INCLUDE_PATH);

	// (3) 生成模块目录:
	raylib_module_directory := tprint("local_modules/%", module_name);
	raylib_module_lib_directory := tprint("%/%/lib", raylib_module_directory, raylib_path);
	raylib_module_file := tprint("%/module.jai", raylib_module_directory);

	make_directory_if_it_does_not_exist(raylib_module_directory, true);

	// (4) 生成绑定并将它们保存为 module.jai:
	generate_bindings(options, raylib_module_file);

	// (5) 将库文件复制到模块目录:
	make_directory_if_it_does_not_exist(raylib_module_lib_directory, true);

	for string.["raylib.lib", "raylib.dll", "raylibdll.lib"] {
		file_src := tprint("%/%", raylib_library_directory, it);
		file_dest := tprint("%/%", raylib_module_lib_directory, it);
		copy_file(file_src, file_dest);
	}
}
```
在第(1)行中，我们看到它将生成 Raylib 模块（在我们的情况下是 raylib_win64）到另一个子文件夹 *local_modules* 中。  
`generate_raylib_module` 首先将构建过程指向 Raylib 的库和包含文件夹（见第(2)行）。它还会创建生成绑定文件的文件夹：*local_modules/raylib_win64*（见第(3)行，绑定文件将被命名为 *module.jai*）  
在第(4)行中，生成并保存绑定文件为 *module.jai*。第(5)行及后续行将 C 库文件复制到模块目录 *local_modules* 中。  
然后我们为一个（此处为调试）构建创建一个工作空间。在(6)中，我们将 *local_modules* 文件夹添加到模块的 *import_path* 中。  
最后，我们添加一个文件 *main.jai*（位于子文件夹 *src* 中）进行编译，该文件将测试我们新创建的绑定。  
以下是 *main.jai* 的源代码：  
```jai
#import "Basic";
rl :: #import "raylib_win64";

main :: () {
	rl.InitWindow(800, 600, "Raylib Module");

	while !rl.WindowShouldClose() {
		rl.BeginDrawing();
		rl.ClearBackground(.{50, 100, 150, 255});
		rl.EndDrawing();
	}
}
```

此代码导入了我们的 C 库和绑定，并调用了一些 Raylib 函数以创建窗口。

*步骤 4 - 编译构建文件*  
这是通过命令 `jai build.jai` 完成的，输出如下：  
```text
生成 990 个全局作用域成员...
    755 个函数
    39 个结构体
    31 个枚举

OK! 生成 'local_modules/raylib_win64/module.jai'
```
这还会从 main.jai 在 *.build* 文件夹（包含在 zip 文件中）内生成可执行文件 *raylib_module_example*。

*步骤 5 - 测试绑定*  
当我们运行 *raylib_module_example* 时，我们会看到使用 Raylib 创建了一个窗口：

为了在构建时重新生成绑定（例如用于另一个 Raylib 版本），首先删除 Raylib 模块。

一些其他有用的元编程构建示例可以在 [Jai Cookbook](https://github.com/onelivesleft/jai-cookbook) 中找到。