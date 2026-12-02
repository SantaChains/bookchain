---
title: 02A 第二章 - 设置 Jai 开发环境
section: 上手环境
---

# 第二章 - 设置 Jai 开发环境

## 2.1 打开 Jai 编译器工具包

截至 2026 年 12 月，Jai 仍处于邀请制封闭测试阶段，未公开下载。
beta 成员可以下载编译器作为“原始”zip 文件（压缩包大小随版本变化，下文 447 MB 为历史快照）。
解压此文件后会显示以下内容：

![Jai 文件夹结构](/docs/jai/images/jai_folder.png)

这些文件夹包含以下内容：

- _bin_: 该文件夹包含 Jai 编译器可执行文件（Windows 为 jai.exe，Linux 为 jai-linux，macOS 为 jai-macos，详见 $ 4.1-4.4）以及 LLVM 链接器 lld（详见章节 § 4.5）。
- *how_to*: 该部分包含一些带有解释性注释的示例。
- _examples_: 该文件夹包含一些更高级的示例程序。
- _modules_: 该文件夹包含 Jai 的标准库，我们将在本书其余部分讨论，特别是 § 6B、19、27、31-34。
我们将稍后讨论 _editor_support_ 的用途（参见 § 20.5 对 natvis 的说明）以及 _redist_（参见 2.2.4）。

## 2.2 设置 Jai 编译器

### 2.2.1 将编译器复制到目标文件夹

你可以直接使用解压后的文件夹结构，无需安装！
使用以下命令在临时文件夹中解压 zip 文件：

    - 在 Windows 上：右键点击文件并选择“全部解压” 
    - 在 Linux/macOS（或 Windows 上的 WSL2）上：在终端中使用 `tar -xvf`

现在将 _jai_ 子文件夹完整复制到目标位置（我们称之为 _Jai 根文件夹_），如下所示：

    - 在 Windows 上：例如复制到 C 驱动器的 c:\jai 
    - 在 Linux/macOS（或 Windows 上的 WSL2）上：例如复制到 /usr/local/bin/jai 或 /opt/jai 或 $HOME/jai 
      （假设 $HOME 是 /home/your_username）
      将 jai-linux 或 jai-macos 重命名为 jai：mv jai-linux jai（同样适用于 Jai-macos）
      你还需要使用以下命令使 jai 和链接程序可执行
      （可能需要 sudo）：
          chmod +x jai
          chmod +x lld-linux（或 chmod +x lld-macos）

现在在你的 Jai 根文件夹中打开终端，并输入命令：  
    - 在 Windows 上：`jai -version`
    - 在 Linux/macOS（或 Windows 上的 WSL2）上：`./jai -version`
它将显示如下输出（根据你的实际版本）：

_Version: beta 0.1.036, built on 17 August 2022._  
[译者注：此为 2022 年教程写作时的编译器输出版本号，属历史快照。当前最新预览版见 92A 现状章。]

但当然你希望能够在任何目录中使用 Jai，让我们看看如何实现这一点。
### 2.2.2 使 jai 命令全局可用

要实现这一点，请执行以下操作：

    - 在 Windows 上：将 jai.exe 所在路径（例如 c:\jai\bin）添加到 PATH 系统环境变量中；以下是具体操作步骤：
        • 打开资源管理器，右键此电脑，选择属性，然后系统信息窗口会出现
        • 点击高级系统设置，然后点击环境变量按钮
        • 选择系统变量，Path，点击新建按钮，添加 c:\jai\bin
        • 点击所有打开窗口的确定按钮 

    - 在 Linux/macOS（或 Windows 上的 WSL2）上：创建一个符号链接如 
         ln -s /path/to/jai/bin/jai /usr/bin/jai
        （例如：ln -s $HOME/jai/bin/jai /usr/bin/jai）

        或者将以下行添加到您的 /etc/profile 或 $HOME/.profile 中：
        export PATH="$HOME/jai/bin/:$PATH"

        创建链接后，您可以在 Linux/macOS 上通过命令 `jai` 来运行 Jai。

通过在终端中切换到 Jai 根文件夹以外的文件夹并输入命令 `jai -version` 来测试，您应该会看到与上一节相同的输出。
    
### 2.2.3 更新 Jai 并切换版本

删除当前的 _jai_ 文件夹（确保您已备份了在此文件夹中添加或更改的任何文件或模块），或者将其重命名为 _jai_old_。
然后只需将最新的 _jai_ 文件夹作为新的 Jai 根文件夹替换，即可完成！
同样地，您也可以在“并行”中拥有多个 jai-versions，只需将最新版本重命名为 *jai_new*，并将要使用的版本重命名为 _jai_。当在旧版本中的工作完成后：将 _jai_ 重命名为 _jai_vnnn_，并将 *jai_new* 重命名为 *jai*。

### 2.2.4 Windows 的前提条件 

> （来自发行版 README.txt）为了在 Windows 上编译，您需要在您的机器上安装至少一个 Windows SDK（这是我们链接到诸如 kernel32、user32 等内容的方式），以及一个 Visual C++ 
> 可再发行组件（它包含各种 C 相关的库）。如果您在电脑上编译 C++ 程序，您可能已经具备这些条件。
> 如果您没有，运行 vs_BuildTools.exe，并选择安装 C++ 构建工具的选项。
> （它是左上角的复选框）。

### 2.2.5 Windows 作为开发平台

Windows 是 Jai 的主要开发平台，因为大多数游戏首先都是为 Windows 编写的。Jonathan Blow 也使用 Visual Studio 作为编译器的 IDE。
### 2.2.6 在 Linux 发行版上安装问题的解决方案
在许多 64 位 Linux 平台（Mint、Ubuntu 等）上启动 Jai 编译器时会出现以下错误信息：

```text
在工作区 1 ("First Workspace")：
/etc/jai/modules/POSIX/libc_bindings.jai:243,20: 错误：/lib/i386-linux-gnu/libdl.so.2：动态库加载失败。错误代码 2，信息：没有这样的文件或目录

    // @header dlfcn.h
    dynamic_linker :: #system_library "libdl";

/etc/jai/modules/Basic/posix.jai:1,2: 信息：此错误发生在导入的模块中。

    #import "POSIX";

/etc/jai/modules/Default_Metaprogram.jai:435,2: 信息：... 此模块是通过此处导入的。

    }
    #import "Basic";

/home/sl3dge/.build/.added_strings_w1.jai:2,2: 信息：... 此模块是通过此处导入的。

    #import "Default_Metaprogram";

    dlerror says: /lib/i386-linux-gnu/libdl.so.2: 错误的 ELF 类：ELFCLASS32
```

这里的主要问题是：**libdl.so.2: 错误的 ELF 类：ELFCLASS32**  
其他类似的错误也可能出现，例如：    
**librt.so.1: 错误的 ELF 类：ELFCLASS32**  
**libpthread.so.0: 错误的 ELF 类：ELFCLASS32**

由于某种原因，当你请求 `libdl` 或 `librt` 或 `libpthread` 时，操作系统会指向 32 位版本而不是 64 位版本。

根据社区建议，这类 32/64 位 ELF 类错误通常是缺少 64 位 C 开发库导致。在 Debian/Ubuntu 上可尝试安装 `libc6-dev-amd64`（包名随发行版版本可能调整，请以实际报错与发行版文档为准）：  
```text
1) sudo apt-get update -y
2) sudo apt-get install -y libc6-dev-amd64
```

使用 `jai -version` 检查：  
版本：beta 0.1.039，构建于 2022 年 9 月 17 日。  
[译者注：此为 2022 年教程写作时的编译输出版本号，属历史快照。]

> 对于 Simp 或其他 OpenGL 模块，你需要安装 libgl-dev。

### 2.2.7 在 Windows 上的 WSL 中工作
在 Windows 上使用 Ubuntu 的 WSL 不会在 64 位机器上出现此问题。

确保 Jai 编译器位于 WSL 文件系统中。如果不在，编译速度可能会慢 10 倍！

## 2.3 编写 Jai 代码的编辑器帮助
在代码编辑器中拥有语法高亮等支持可以更轻松地编写程序的源代码。支持存在与 vim、emacs、Sublime Text 3、Notepad++、Kakoune 和 VSCode。还存在一个完全用 Jai 编写的编辑器，名为 Focus。
 see: [Tooling Ecosystem](https://github.com/Jai-Community/Jai-Community-Library/wiki/References#tooling-ecosystem)。

备注：在 Windows 上我们始终使用一个终端窗口，该窗口集成了最新的 Powershell 命令。
### 2.3.1 不同编辑器概述

1) **vim**: [Jai.vim](https://github.com/rluba/jai.vim): 为 Jai 编程语言提供 Vim 语法高亮。  
     
2) **Emacs**:  [Jai-mode.el](https://github.com/krig/jai-mode/blob/master/jai-mode.el)

3) **Notepad++**: [jai_npp](https://github.com/cookednick/jai_npp) 语法高亮  

4) **Sublime Text 3**:  
从 [这里](https://www.sublimetext.com/) 下载 Sublime Text 3 并安装。

安装 [JaiTools 插件](https://packagecontrol.io/packages/JaiTools) 提供了一个简单的构建系统。  
激活构建系统的方法如下：
- 从菜单选择：工具 / 构建系统 / 新建构建系统。在构建文件中复制以下内容，并保存为 *jai.sublime-build*：  
```json
{
	"cmd": ["jai", "$file"],
	"selector" : "source.jai",
	"file_regex" : "^(.*):(\\d+)\\,(\\d+)\\: Error\\: (.*)$"
}
```
现在你可以使用 ctrl-B 构建当前文件，并通过 F4 导航到编译错误。

另外，通过菜单 / 项目 / 将 Jai 文件夹添加到项目中，将 Jai 文件夹添加到你的项目中。

此插件的源代码如下：[RobinWragg/JaiTools](https://github.com/RobinWragg/JaiTools)。它为 Jai 语言提供语法高亮、自动补全和跳转到符号/任意位置功能。 

5) **Visual Studio Code**: (参见 § 2.3.2)
Iain King: [The Language - Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=onelivesleft.the-language) – 


6) **语言服务器**:	
[Pyromuffin/jai-lsp](https://github.com/Pyromuffin/jai-lsp) 或 
[Sl3dge78/jai-lsp](https://github.com/Sl3dge78/jai_lsp) 或
[Jai LSP by Patrik Smělý](https://github.com/SogoCZE/Jails)

与 Vim、Emacs、VSCode 兼容，并应与实现 lsp 客户端的其他编辑器一起工作。 
jai_lsp 版本与 [此](https://github.com/Sl3dge78/jai-lsp-vscode) VS Code 插件配合使用，该插件需通过 .vsix 文件安装。
两个 GitHub 文件夹都包含设置客户端和服务器的说明。  

7) **Visual Studio**: [Jai Revolution](https://inductive.no/jai/jai-revolution/) 是 Inductive AS 为 Visual Studio 2013 / 2015 开发的旧插件（2015 年发布），仅提供语法高亮，无法在 VS 2017 及更高版本中安装，已基本废弃。

此外存在一个完全用 Jai 编写的编辑器 **Focus**（开源、活跃维护，支持 Windows/macOS/Linux），见 [focus-editor.dev](https://focus-editor.dev/)。

目前推荐优先使用 VSCode 插件或 Focus 编辑器；Sublime Text 插件也可用。各插件的成熟度随 beta 版本变化，以仓库当前状态为准。
### 2.3.2 使用 Visual Studio Code 插件

Visual Studio Code（VSCode）是当今最流行的程序员编辑器之一，可以从 [VSCode](https://code.visualstudio.com/) 安装，它提供了大量基础功能（代码折叠、括号匹配、行号显示等）以及众多扩展。
有一个名为 _The Language_ 的 VS Code 插件用于 Jai，提供了基本的 IDE 功能：[The Language](https://marketplace.visualstudio.com/items?itemName=onelivesleft.the-language)。

VSCode 对编辑源代码非常有帮助。编译通常是从命令行（Windows 上的 cmd 或 Linux/MacOS 上的终端）进行的，但你也可以在 VSCode 内部通过打开一个新终端来完成编译。

> 提示：当你想要在 Jai _模块_ 中搜索一个过程（例如 parse_int）时，打开 VSCode 到该 _模块_ 文件夹，选择 编辑 / 在文件中查找（或你代码编辑器中的等效功能），并在搜索框中输入 `parse_int ::`。这只会找到 parse_int 的定义，而不是所有调用的情况。在 Linux/MacOS 终端中，你也可以使用 `grep -rn 'parse_int ::'`。

### 2.3.3 如何通过 CodeRunner 在 VS-Code 中编辑、构建和运行 Jai 程序

安装 [CodeRunner](https://marketplace.visualstudio.com/items?itemName=formulahendry.code-runner) 扩展。
然后在 文件 > 首选项 > 设置 中：
  编辑 Jai 设置，搜索：Jai
    如有必要，设置 Jai 可执行文件的路径。
    搜索：运行代码配置：
		自定义命令：  
      在终端中：`jai $fileName -exe a; ./a`
	
这与在 settings.json 中编辑是相同的：
		 `"code-runner.executorMap": { "jai": "jai $fileName -exe a; ./a",` 
	
确保在 首选项 > 设置 中检查：代码运行器：在终端中运行
现在你可以右键点击代码窗口，选择第一个命令：`运行代码`，它将执行此命令，该命令会编译并运行生成的可执行文件 a.exe。
或者，你可以使用快捷键 CTRL+ALT+N。
我们在第 3 章中将展示这一过程的图像。

### 2.4 编译器命令

现在打开一个终端，输入 `jai` 并按 ENTER。你会得到以下信息：

_你需要提供一个参数告诉编译器要编译什么！抱歉。请输入 -help 获取帮助。_

`jai` 是一个编译器，因此至少需要一个源代码（文件）路径来编译！
在下一章中，我们将编译我们的第一个 Jai 程序，并了解更多关于编译器的信息。

如果你对编译器的其他命令行选项感兴趣，请参见第 2B 节。

[2B - 编译器命令行选项](/jai/01-getting-started/02B_Compiler_command_line_options)