---
title: 36A Plugins
section: 模块与生态
---

# 36 插件.

## 36.1 什么是插件以及如何使用它们？
在 § 2B 中我们描述了以下命令行选项：  
`-plug Name` 或 `-plugin Name`  
此选项将模块 'Name' 导入到元程序中，并将其用作插件。

插件是元程序调用以实现某种功能的模块。因此，所有插件都应由元程序使用。

*Default_MetaProgram*（参见 § 30.1）会查找 `-plug` 参数，然后初始化并导入这些插件（它使用模块 *Metaprogram_Plugins*）。

**如何使用插件？**  
在以下行中我们调用插件 `TestRunner`：    
`jai main.jai -plug TestRunner`   


## 36.2 如何创建自己的插件？
模块 *Example_Plugin* 是为了展示你需要什么而创建的。基本上你需要复制 `get_plugin` 过程并根据你的需求进行调整。

*Default_MetaProgram* 通过以下代码与已加载的插件进行通信：
```jai
message_loop :: (w: Workspace) {
    while true {
        message := compiler_wait_for_message();
        // 将消息传递给所有插件。
        for plugins if it.message it.message(it, message);
        
        if message.kind == .COMPLETE break;
    }
}
```
## 36.3 标准发行版中的插件

* *Check* 模块是一个插件，用于执行错误检查，例如检查 `print()` 是否具有正确数量的用户参数。
* *Polymorph_Report* 模块是一个插件，它会生成报告，说明有多少多态体被去重，以及哪些调用位置导致了过程的唯一多态体。使用此选项从 Default Metaprogram 调用它：  
`-plug Polymorph_Report`  
* *Program_Print* 模块是一个插件，它在遇到 TYPE_DEFINITION 时打印类型。使用此选项从 Default Metaprogram 调用它：  
`-plug Program_Print`
* *IProf* 模块是一个插件，它对主程序以及导入的模块进行仪器化。这意味着对程序进行剖析：它收集有关过程调用的信息，并可以报告这些信息。使用此选项从 Default Metaprogram 调用它：    
`-plug IProf`  
* *Autorun* 模块是一个插件，它在编译完成后运行你的程序。使用此选项从 Default Metaprogram 调用它：    
`-plug Autorun`  
例如：`jai test.jai -plug Autorun` 会得到以下结果：
```  
[Autorun] 运行: d:/Jai/testing/test
Hello, Sailor from Jai!
```