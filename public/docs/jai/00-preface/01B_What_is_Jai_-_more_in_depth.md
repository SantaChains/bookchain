---
title: 01B What is Jai - more in depth
section: 序与概览
---

# **第一章B – Jai 是什么语言？**

## 1.1 Jai 是一种什么类型的语言？
### 1.1.1 优先级

Blow 将他的新语言描述为一种 _更好的现代 C_，同时也被描述为 _正确实现的 C++_，因此它位于 C 和 C++ 之间：**Jai 是 C+**  
它的主要关注点是 **高性能游戏编程**，但它也适用于 **通用用途** 和 **底层系统编程**，像 C/C++、D 或 Rust。Jai 比 Java 或 C# 更底层，因此它不像这些语言那样是带有类和继承的面向对象语言。Jai 还允许程序员根据需要深入到更低的层次。

Jai 是一种 **提前编译（AOT）、命令式、静态** 且 **强类型** 的语言，具有强大的 **元编程和编译期代码执行支持**。此外，它还允许你精细调整执行优化。

以下是 Jai 的 _优先级_，按顺序排列：

**\> 开发者生产力（生活质量、简洁性、表达能力与乐趣）**

**\> 性能**

**\> 安全性**

为了实现这些优先级，Jai 具有以下 _特性_：

1. 编译器是用 C++ 编写的。Jai 没有头文件，也没有前向声明。此外，构建过程可以从语言内部控制，所有平台的构建过程相同（见 §30）；不需要 make 文件或其他外部构建系统。Jai 具有广泛的编译期元编程功能，甚至可以运行编译期程序（见 §3.2.4）。它还支持编译期多态（见 §22-23），并拥有强大的宏系统（见 §26.5）。

目标是将 100 万行代码编译在 \< 1 秒内（从头开始，不使用增量构建）。根据 beta 0.0.045 的 CHANGELOG，使用 x64 后端时，编译器的官方编译速度为每秒 250,000 行代码（以 Sokoban 风格游戏 _Order of the Sinking Star_ 作为基准）。

2. 对优化和性能特性的显式控制：例如内联代码（见 §17.8）和 LLVM 优化（见 §30.4.8）。Jai 也有效使用指针，并具有隐式上下文系统来切换内存分配方案。对于简单的串行代码（标量值的数学运算），Jai 的速度几乎等同于 C。对于 SIMD 处理，生成的代码比 C 慢 4-8%（见 [Benchmarks](https://github.com/Jai-Community/Jai-Community-Library/wiki/Snippets-and--Benchmarks#benchmarks)）。

3. 边界检查（见 §18.3.2）和初始化（见 §5.3.1）。
4. 将 _数据置于设计中心_（见 §26.10）。

为了提高性能，Jai 没有：

- 垃圾回收（GC）
- 自动内存管理
- 异常（过于复杂，对性能影响太大）
- RAII（资源获取即初始化），例如：结构体必须有拷贝构造函数、移动构造函数、迭代器等，这会导致高摩擦

所有这些 _结果_ 是：

1. 提高了开发者的生产力（20 – 50 %），并使编程更加有趣和愉快，让开发流程更顺畅：编辑、编译、测试一气呵成，摩擦更小，也更易于重构。
2. 不同操作系统上不同构建工具的问题不存在。

3. Jai 程序的开发者和用户会感到满意。

4. 减少调试需求。

Jai 的设计目标是作为一门游戏编程语言，其中游戏被定义为一种程序，它：  
- 实时运行。  
- 是交互式的。  
- 渲染某种 3D 场景。  
- 针对现代游戏硬件，如 PC 和游戏主机。

因此，Jai 应该是可用的，并且能够用于 AAA 级别的项目，以替代 C++。

请注意，这门语言是为优秀的程序员设计的；它没有为初学者提供的“训练轮子”。例如：开发者必须手动处理内存管理，内存处理非常重要。  
J Blow 认为现代的“内存安全”技术对于游戏来说过于僵化。另一方面，调试模式下的运行时检查可以检测大多数内存错误。
### 1.1.2 Jai 试图成为更好的 C/C++

Jai 的目标是作为一门 _C/C++ 替代语言_，提供更简单且一致的语法。

C++ 起源于 1980 年代，它积累了许多概念，这些概念使事情变得复杂，有时甚至彼此冲突。语言概念应当是 _正交的_，而不是彼此冲突。

Jai 也有宏，但这些宏不是像 C/C++ 那样的预处理器宏；它们更类似于 Lisp 的宏。

C 代码和 Jai 代码可以并存；C 和 Jai 之间可以无缝互操作。Jai 代码可以在现有的 C 库基础上构建。这使得逐步将 C 项目或应用程序迁移到 Jai 成为可能。

引用自 BSVino - JaiPrimer：
" 不为游戏开发编写全新的语言的一个有力论据是，当前游戏引擎中 C 和 C++ 代码的体量和势头太高，切换到一种新语言所带来的工作量与其带来的好处不成正比。Blow 认为，引擎定期重写其代码库，而由于 Jai 和 C 之间关系非常紧密，C 代码和 Jai 代码可以在重写过程中并存。由于 C 和 Jai 可以无缝互操作，Jai 代码可以在现有的 C 库基础上构建。事实上，Jonathan Blow 在他的 Jai 测试代码中使用了 OpenGL 和 stb_image 库的 C 接口。因此，用 Jai 替代 C 和 C++ 不会增加开发成本。同时，用一种拥有 C 所有优点但缺点更少的语言替代 C，意味着程序员会更快乐，从而更高效。"

Jai 与 C 类似，也是一种 _命令式、静态且强类型_ 的语言，但它具备 C 缺乏的多种现代语言特性，并且拥有更适合游戏开发的另一层语法和技巧，其中性能、稳定性和生产力至关重要。

## 1.2 与其他语言的比较

Jai 显然属于 C 家族的语言，与 C++、Objective C、Java、C# 等语言并列。例如：它使用分号 ; 来标记代码行的结束，并使用大括号 { } 包裹多行代码块。然而，它显然更倾向于提供一种更简单且更愉悦的语法，而不是 C/C++。

另请参阅：[Overview · Jai-Community/Jai-Community-Library Wiki (github.com)](https://github.com/Jai-Community/Jai-Community-Library/wiki/Overview#comparison-with-other-languages)  
用于与 C、C++、Java、Go、Rust、函数式语言（Lisp、Haskell、Scheme）以及脚本语言（PHP、JavaScript、Ruby、Python 等）进行比较  
与 C3：[Comparisons with other languages - C3 Documentation (c3-lang.org)](http://www.c3-lang.org/compare/)
## 1.3 Jai 的性能  
Jai 是基于一些概念构建的，这些概念保证了高性能。  

2022 年 12 月 28 日，Daniel Tan 发布了第一个基准测试，比较了他用纯 Jai 编写的最新国际象棋引擎 Ceij 与 C++ 引擎 Stockfish（https://github.com/Jai-Community/Jai-Community-Library/wiki/Snippets-and--Benchmarks#benchmarks）。他发现 Jai 版本的速度比 C++ 慢大约 20%。当将一些 SIMD 汇编代码替换为纯 C 代码后，Ceij 的速度仅比 Stockfish 慢 5%。  
在手动优化了 #asm 块之后，代码的速度现在与 Stockfish 完全相同。  
结论：编写良好的 Jai 代码可以与 C 代码的速度一样快。
## 1.4 Jai 发展历程中的几个阶段

启动 Jai 开发的视频演讲名为：_关于一种用于游戏的新编程语言的想法_，发布于 2014 年 9 月 17 日 **(**[https://www.youtube.com/watch?v=TH9VCN6UkyQ&index=1&list=PLmV5I2fxaiCKfxMBrNsU1kgKJXD3PkyxO](https://www.youtube.com/watch?v=TH9VCN6UkyQ&index=1&list=PLmV5I2fxaiCKfxMBrNsU1kgKJXD3PkyxO))。  
2017 年 4 月，Blow 在 Reboot Development 2017 上展示了该语言的一个小型演示，名为 ["Making Game Programming Less Terrible"](https://www.youtube.com/watch?v=gWv_vUgbmug)(https://www.youtube.com/watch?v=gWv\_vUgbmug)。  
2018 年 1 月，发布了一段状态更新视频 ([https://www.youtube.com/watch?v=rFaBs-CUX5w](https://www.youtube.com/watch?v=rFaBs-CUX5w))。  
2018 年 3 月，Jai 被提供给 Blow 的几位亲密同事。  
2019 年初，Blow 解散了编译器团队，因为他们不理解 Jon 对 Jai 的意图（他们希望更早地开放它）。

一个 _封闭的 beta 测试计划_（编译器/文档发送给有限数量的人）于 2019 年 12 月 21 日启动：这是第一个有 10 人的 beta 测试。2020 年 4 月：20 人。  
这个测试在 2020 年 10 月 25 日达到版本 0.0.30。2020 年 11 月：40 人。2021 年 1 月 1 日发布 beta 37，有 51 名参与者。  
2021 年 12 月 24 日，发布 beta 100，约有 100 名 beta 用户。  
引入了一种新的 _传递邀请_ 方式来扩大 beta 用户群：2022 年 5 月，beta 达到版本 0.1.025，扩展到约 200 名用户。  
2022 年 8 月，beta 达到版本 0.1.036，扩展到约 250 名用户。  
2023 年 1 月 26 日，beta 达到版本 0.1.054，扩展到约 362 名用户。  
2025 年 12 月，beta 达到版本 0.2.024，约有 800 名开发者。

在 2014-2018 年期间，Jonathan Blow 经常制作关于 Jai 开发的教育视频概述（一系列关于该语言的演讲/演示在此：[Jonathan Blow - YouTube](https://www.youtube.com/user/jblow888/videos)），并通过问答和邮件获取反馈。在封闭 beta 期间，Blow 转而制作关于编译器和游戏开发的视频，并主要通过邮件获取用户反馈，也通过视频问答会。 

Jai 的健壮性和可用性通过正在用 Jai 开发的 Sokoban 游戏进行了广泛测试（约 250,000 行代码），同时也通过 beta 用户完成的许多项目进行了测试。

商业模式基于 Thekla 公司用 Jai 编写的商业游戏的发布，首部游戏是 _Order of the Sinking Star_。  

Jai 将逐步发布，顺序如下：  
- 一个封闭 beta 发布（从 2019 年 12 月持续到 ??）  
- 一个开放二进制分发发布和一个用 Jai 编写的游戏引擎发布。这将在 Sokoban 游戏商业发布之后不久发生。  
- 在 GitHub 上开放源代码发布编译器代码、游戏引擎和（部分）Sokoban 游戏，但初期不接受 pull request 的开源贡献。  
- 完全开源发布。
### 关于授权：

- 编译器目前是专有的，编译器不应分发给任何非测试人员。
- 当发布编译器源代码时，它将采用宽松的软件许可协议（例如 BSD 或 MIT 许可证）
- 将添加防止大型公司使用“拥抱、扩展、扼杀”策略的授权条款。

Jai 的发音是 /dʒɑɪ/，与“chai”押韵，就像茶一样。
名称“Jai”在印地语、印度语言中意为“胜利”（जय），也表示“只是一个标识符”或“另一个想法”，或 j.a.i. - Jonathan 的绝妙想法。Jai 语言也常被称为 Jonathan Blow 的语言，表明名称可能会更改。

## 1.5 Jai 的特定特性

**重大理念：**
- 上下文（见 § 25）
- 指令（见附录 C）
- 运行时类型反射（见 § 15.5, § 16, § 17.14, § 26）
- 完全的编译期代码执行（见 § 26.2）

**中等理念：**
- 多态过程（见 § 22）
- 多态结构体（见 § 23）
- 构建系统（见 § 30）
- 合理的模块系统（见 § 8, 8B, 12.12）

**小理念：**
- 默认初始化（见 § 5.3）
- 不使用 printf 格式化器（见 § 5.7）
- 类型区分（见 § 26.13）
- 统一的声明语法 :: 和 :=
- 不使用引用，只使用值和指针。
- 不使用 Const
- 可能按引用（见 § 17.3）
- 仅数据的伪继承（见 § 12.7-9, 23B）
- 自定义迭代器（见 § 26.6-8）

这些是 Jai 的一些独特、重要、杀手级特性：
- 快速编译时间
- 反射（内省）和运行时类型信息（见 § 15.5, § 16, § 17.14, § 26）
- 低级内存管理工具，用于内存分配和释放（见 § 4D, 11, 19.4.6, 21, ）
- 对优化和性能特性的显式控制（见附录 D - 性能）
- 集成的构建过程（见 § 30）

## 1.6 软件开发中的一些错误理念

1- 实现细节无关紧要，比如内存管理，数据结构的外观，……

2- 脚本语言、解释性（Perl, Python, Ruby, …）、托管性（Java, .NET）使语言更强大，因为计算机速度如此之快，一切都会很顺利！
所有这些都导致了速度慢（重运行时）和缺乏控制的混淆。

3- 软件层次越多越好：
但：更多的层次更难理解、调试、安装和使用。
它们有更多不匹配的耦合，编译时间更长，等等。

4- 你希望使用复杂的、缓慢的 IDE 来介于你和编程之间（Visual Studio, Eclipse, Xcode, …）——同样的情况适用于：一个复杂的“工具生态系统”、包管理器等等。

5- 应该使用 RAII / ARC、GC 等。
程序会慢 100 倍，更难理解，……
## 1.7 Jai 社区和交流渠道

Jonathan Blow 是一家名为 Thekla 的游戏开发公司的首席执行官（[The Witness](http://www.thekla.com/)）。  
Blow 会接收并有时回答关于 Jai 的讨论和问题，可通过 [_language@thekla.com_](mailto:language@thekla.com) 联系。

关于语言的 Reddit 讨论发生在：[Jai Reddit](https://www.reddit.com/r/Jai/)

Jai 社区的维基页面位于：  
[Home · Jai-Community/Jai-Community-Library Wiki (github.com)](https://github.com/Jai-Community/Jai-Community-Library/wiki) 和 [Jai Community - 一个了解 Jai 编程语言的地方](https://jai.community/)

存在一个名为 [SB (Secret Beta)](https://discord.gg/wB52e2ND) 的 Discord 渠道，还有一个用于 [Twitch 流媒体](https://discord.com/invite/vVfYxhU) 的 Discord 渠道。

## 1.8 Jai 的受欢迎程度

Blow 关于 Jai 设计和开发的视频非常受欢迎：观看次数从几千到 55,000，甚至第一段视频达到 229,000。

**Reddit / Discord / Twitter JB / YouTube JB / Jai Community Library Wiki / SB**  
（成员）（关注者）（订阅者）/（观看 - 收藏）  
2022 年 2 月 25 日：**1.4 K /** / 122.4 K / **62.3 K / 40 - 129**  
2022 年 5 月 21 日：**1.4 K / 199 /** 122.3 K / **62.3 K / 42 - 151**  
2022 年 7 月 4 日：**1.5 K / 236 /** 122.6 K / **63.7 K / 46 – 177 / 45**  
2022 年 7 月 27 日：**1.6 K / 255 /** 123 K / **64.3 K / 48 – 186 / 49**  
2022 年 11 月 13 日：Discord 上有 300 人  
2022 年 12 月 12 日：有 328 人加入封闭测试版  
2023 年 1 月 2 日：有 349 人加入封闭测试版  
2023 年 2 月 21 日：Reddit 订阅者：1762  
2023 年 6 月 20 日：有 550 人加入封闭测试版  
2025 年 12 月 12 日：有 800 人加入封闭测试版