---
title: 37A Testing
section: 模块与生态
---

# 37 测试.

软件需要自动化测试。从视频中我们了解到 Jon Blow 已经建立了一个自动测试系统，例如用来测试 Sokoban 游戏。
不幸的是直到现在，这还没有被纳入标准库中的 Test 模块。

## 37.1 基本测试
Assert 可以用来测试变量或条件是否为真。如果不是，程序会中止并显示 "Assertion Failed" 消息和堆栈跟踪。  
我们使用：
* `assert` 在运行时（参见 § 6.1.3 和 § 20.1.2）
  测试完成后，如果导入 Basic 模块为：  
  `#import "Basic"()(ENABLE_ASSERT=false);`，则 assert 语句可以保留在代码中而不会产生编译或性能开销。
* `#assert` 在编译时（参见 § 20.2.1）  
两种形式的 assert 可以一起使用。

## 37.2 Jai 中的测试设计
一种常见的方式是创建带有断言函数的独立过程。这些过程随后会被标记为 `@Test` 或 `@TestProcedure` 等注释。
在项目构建过程中，一个元编程插件会收集所有这些过程并放入一个数组中，然后依次运行它们。这可能也是 Jai 自身内部测试所采用的方式。

这正是下面代码所做的事情，该代码由 Jai 开发者 Sl3dge 编写。在第（1）行调用 `get_test_procedures` 过程后每条 `.TYPECHECKED` 消息，都会收集所有测试过程到一个动态数组 `all_tests` 中。
在 `.TYPECHECKED_ALL_WE_CAN` 消息之后，`get_test_call` 过程中会生成一个构建字符串来执行每个测试过程（第（3）行）而在编译时运行。

## 37.3 一个单元测试模块：Stubborn
Raphael Luba 编写了一个 [单元测试模块](https://github.com/rluba/stubborn)。