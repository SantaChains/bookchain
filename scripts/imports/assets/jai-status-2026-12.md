---
title: Jai 语言现状（2026 年 12 月）
section: 现状与路线图
excerpt: 截至本文写作时的 Jai 语言公开状态速览：封闭测试、版本节奏、《Order of the Sinking Star》与开源计划。
---

# Jai 语言现状（2026 年 12 月）

> 本章内容整理自公开网络资料（写作时点：2026 年 12 月），与上游两本书的
> 静态描述互补。Jai 仍处于快速演进中，以官方渠道为准。

## 获取方式：仍是邀请制封闭测试

Jai 至今没有公开下载。编译器处于**邀请制封闭 beta**（自 2019 年末 / 2020
年初开始），需要现有 beta 用户邀请或通过 Jai Secret Beta Discord 等渠道
申请。因此本文档中的代码示例目前只能由 beta 用户实际运行。

## 版本节奏

- 最新公开可查的预览版本：**0.2.026（Beta），2026 年 2 月 21 日**。
- 编译器持续快速迭代，beta 用户报告数万行级游戏代码库可在约 1 秒内完成
  编译（项目目标为每秒百万行量级；此数字来自项目目标与社区非正式报告，
  非标准化基准）。

## 最大的下游项目：《Order of the Sinking Star》

Jonathan Blow 的新作《Order of the Sinking Star》（与 Arc Games 合作）
计划 **2026 年内在 Windows 平台发售**。他称其为「有史以来最大的单人解谜
游戏」——普通节奏约 250 小时，全收集 500 小时以上。这款游戏与 Jai 编译
器、Jai 引擎三位一体开发：语言的设计决策一直在真实生产代码上验证。

## 开源计划

Thekla 在 2025 年 12 月的发行公告中明确表示：**游戏发售后「不久」将以
开源项目形式免费放出 Jai 引擎**。编译器的开源也在 Jonathan Blow 的长期
计划中（Wikipedia 等资料将其许可证状态标注为「Proprietary（计划开源）」）。
在正式开源前，本仓库对 Jai 内容的收录仍属学习性引用。

## 对生态的影响

尽管未公开发布，Jai 的设计已经影响了同期语言——**Odin** 明确受其启发
（数据导向设计、显式分配器、编译期执行等思路同源）。社区生态（Jai
Secret Beta Discord、Advent of Code 全 25 天 Jai 实战记录等）持续产出一
手资料。

## 对本手册读者的建议

- 两本上游文档的部分 API 细节可能落后于最新 beta，以 beta 内置的
  `How to` / 模块源码为准。
- 关注官方渠道获取开源进度；引擎开源后，本手册的实战章节可以直接配合
  公开引擎源码学习。

## 参考来源

- Wikipedia: Jai (programming language)（版本号 0.2.026 / 2026-02-21、
  开源计划引 Thekla 2025-12 发行公告）
- vuink: "Jai in 2026: The State of Jonathan Blow's Programming Language"
- Engadget / Variety / Game Informer：《Order of the Sinking Star》报道
  （2025-12 发布信息）
- codearchaeology.dev: Jai 语言概述
- Exercism 社区论坛：Jai track 讨论（beta 获取方式）
