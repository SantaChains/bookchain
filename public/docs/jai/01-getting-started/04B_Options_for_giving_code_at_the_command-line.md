---
title: 04B Options for giving code at the command-line
section: 上手环境
---

# 4B - 命令行中提供代码的选项
备注：为了本节的目的，请在 4.1_hello_sailor.jai 源代码中删除或注释掉 `n := 42;` 这一行。我们在这里通过命令行提供 n 的值。

使用 `-run arg`，你可以启动一个 #run 指令，该指令解析并运行 'arg' 作为代码。  
      示例：`jai -run write_string(\"Hello!\n\") 4.1_hello_sailor.jai`   
然后字符串 Hello! 会在编译输出的开始显示，之后编译给定的程序。
备注：在 Windows 中，这仅在 cmd 窗口中有效，而不是在终端中。

使用 `-add arg`，你可以将字符串 'arg' 添加到目标程序中作为代码。  
       示例：`jai -add "n := 42" 4.1_hello_sailor.jai`  
现在程序中知道变量 n，我们可以用例如：`print("%", n);` 来打印它。

查看 *4.1_hello_sailor.jai*
```jai
#import "Basic";

main :: () {
    print("Hello, Sailor from Jai!\n");
    print("n is %\n", n);
}
```

运行时输出如下：
```
Hello, Sailor from Jai!
n is 42
```

`-verbose` 选项会提供一些关于元程序正在做什么的额外信息，例如：  
	`jai -run write_string(\"Hello!\n\") -add "n := 42" -verbose 4.1_hello_sailor.jai`  
在编译输出的开始显示以下内容：
            
```jai
4.1_hello_sailor.jai
options.output_path = "D:/Jai/The_Way_to_Jai/examples/4/";
options.output_executable_name = "4.1_hello_sailor";
Changing working directory to 'D:/Jai/The_Way_to_Jai/examples/4/'.
Input files: ["D:\Jai\The_Way_to_Jai\examples\4\4.1_hello_sailor.jai"]
Add strings: ["n := 42"]
Run strings: ["write_string("Hello!\n")"]
Plugins:     [2ee_65e8]
Hello!
Running linker: … (abbreviated)_
```