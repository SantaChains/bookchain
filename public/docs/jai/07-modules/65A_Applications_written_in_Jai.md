---
title: 65A 用 Jai 编写的程序
section: 模块与生态
---

# 65 用 Jai 编写的程序  
[Jai wiki 的参考部分](https://github.com/Jai-Community/Jai-Community-Library/wiki/References) 包含了许多有用的实用程序，例如：  
- 所有类型 C 库的绑定  
- 网络协议和网络服务器的实现  
- 用于处理文件格式和数据库的驱动程序  
以及许多其他程序。  

在这里，我们特别列出那些真正的 Jai 展示程序，这意味着它们是成熟且不简单的，完整且独立有用，有特定用途，与 Jai 的发展保持同步，并（除非另有说明）完全用 Jai 编写。

## 65.1 棋盘游戏引擎和用户界面  
这个棋盘程序由 Daniel Tan（2022 年至今）编写。  
它可以在 [这里](https://github.com/danieltan1517/chess-jai) 找到。  
它应用了人工智能和机器学习，是一个带有神经网络和懒惰 SMP 并行搜索的国际象棋引擎，并带有用户界面。  
它可以在 Windows 和 Linux 上运行。

通过左上角的设置按钮，您首先选择一个 AI 棋盘引擎（例如 ceij），然后开始一局新游戏，其中白方或黑方由 AI 棋盘引擎进行游戏。

查看截图 ![这里](/docs/jai/images/chess_game.png)。  

还有一个中国象棋游戏版本 [Xiangqi](https://github.com/danieltan1517/xiangqi-jai)。

## 65.2 Jaibreak  
对于简单的游戏，选择相当随意，但很多示例游戏没有更新，因此不能开箱即用。  
我选择这个经典游戏是因为它运行良好，并且有一个 WASM 版本，可以在浏览器中运行。它由 Tsoding 编写，源代码在这里 [源代码](https://github.com/tsoding/jaibreak)。  
它是在 2022 年夏天编写的。您可以在 [这里](https://tsoding.github.io/jaibreak/) 看到它的运行情况。

## 65.3 Sokoban 小游戏：Piotr Pushowski 和箱子  
这个游戏由 dafu 编写，并于 2023 年 3 月 17 日发布在 [这里](https://badcastle.itch.io/piotr-pushowski)。  
它可以在 Windows 和 Linux 上运行。源代码可在 GitHub 上找到 [这里](https://github.com/daafu/sokoban)。  
这里有一个 ![截图](/docs/jai/images/piotr_sokoban.png)。

## 65.4 Ark-VCS  
Ark 是一个面向游戏的新版本控制系统，是 perforce 和 git 的替代品，由 Nuno Afonso（nafonso）编写。  
它有自己的 [网站](https://ark-vcs.com/)。

> 说明：以上项目多为 2022–2023 年的社区作品，仓库存活状态与可编译性需以各仓库当前情况为准。2024 年以后的一手实践（如《Four Years of Jai》、Advent of Code 25 天 Jai 实战、开源编辑器 Focus 等）见末章 [92A](/jai/10-roadmap/92A_Status_2026-12.md) 的社区资源。