---
title: 08B The scope directives
section: 语言基础
---

# 8B – #scope 指令

§ 7 讨论了定义的作用域，在 § 8 中我们看到了文件和模块是如何被加载和导入的：Jai 清理了 C/C++ 中头文件和命名空间的混乱  

## 8B.1 #scope_file 和 #scope_export 指令
源文件的声明会被 _导出_ 到应用程序（全局）作用域。如果你想让某些定义仅在文件本身（在 _文件作用域_）中可见，请将这些声明放在 **#scope_file;** 指令之后，例如在 `file1.jai` 中：  

```
#scope_file;
tango :: "File Scope (in file1)";
```

因此，建议将这些声明放在所有导出定义之后。如果你想再次从文件作用域切换到应用程序（导出）作用域，可以通过编写：  
```
#scope_export;
```
接着是应处于应用程序作用域中的声明来实现。  

## 8B.2 模块中的作用域
每个模块都有自己的作用域，完全隔离：它看不到你项目中的应用程序作用域，也看不到其他模块。
如果你想让某些定义仅在模块内部可见，请在这些定义之前使用 `#scope_module;` 指令。
## 8B.3 使用 #scope 指令的一个示例
参见 *8.2_file_and_global_scopes.jai*（这是 J. Blow 的 how_to 151_file_and_global_scopes 示例的代码）：  

```jai
#import "Basic";

#load "file_alpha.jai";
#load "file_beta.jai";

whiskey :: "Application Scope (from the main file).";
tango   :: "Application Scope (from the main file).";

file_and_application_scope :: () {
    print("From the main file:\n");
    print("Whiskey: %\n", whiskey);
    print("Tango:   %\n", tango);
    print("Foxtrot: %\n", foxtrot);  
    print("\n");

    print("From file alpha:\n");
    file_and_application_scope_in_file_alpha();
    print("\n");
    
    print("From file beta:\n");
    file_and_application_scope_in_file_beta();
    print("\n");
}

main :: () {
    file_and_application_scope();
}
```

*file_alpha.jai*:
```jai
file_and_application_scope_in_file_alpha :: () {
    print("Whiskey: %\n", whiskey);
    print("Tango:   %\n", tango);
    print("Foxtrot: %\n", foxtrot);
}

foxtrot :: "Application Scope (from file alpha).";

#scope_file;
tango :: "File Scope        (in file alpha)";
foxtrot :: "File Scope        (from file alpha).";
```

*file_beta.jai*:
```jai
file_and_application_scope_in_file_beta :: () {
    print("Whiskey: %\n", whiskey);
    print("Tango:   %\n", tango);
    print("Foxtrot: %\n", foxtrot);
}

#scope_file;
tango   :: "File Scope        (in file beta)";
```

编译 `8.2_file_and_global_scopes.jai` 并运行可执行文件，输出结果为：  

```
From the main file:
Whiskey: Application Scope (from the main file).
Tango:   Application Scope (from the main file).
Foxtrot: Application Scope (from file alpha).

From file alpha:
Whiskey: Application Scope (from the main file).
Tango:   File Scope        (in file alpha)
Foxtrot: File Scope      (from file alpha).

From file beta:
Whiskey: Application Scope (from the main file).
Tango:   File Scope        (in file beta)
Foxtrot: Application Scope (from file alpha).
```

总结：  
> #scope_file：之后的所有代码对文件私有；代码不会通过 import/load 暴露  
> #scope_export：恢复公共作用域；代码可通过 import/load 暴露  
> #scope_module：之后的所有代码对模块私有