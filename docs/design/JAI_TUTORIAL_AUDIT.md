# Jai 教程逐篇审计报告（第一轮：内容与缺陷排查）

> 审计时点：2026-12-02
> 审计范围：`public/docs/jai/`（入库源，66 篇 Markdown，00-preface → 10-roadmap）；`mdbook/src/jai/` 为 `scripts/build-mdbook.mjs` 生成的忽略投影副本，仅用于 mdbook 构建校验。
> 基准资料：codearchaeology.dev Jai 概述（2026-11）、Pldb、Vectree Jai 语法拆解、Jai-Community Wiki、本仓库 `92A_Status_2026-12.md`
> 审计方式：逐篇通读 + 正则扫描（代码块语言标记、版本快照、内部链接、图片引用、C/C++ 残留）。本轮只排查、定级，不改写正文。

## 0. 总体结论

1. **教程主体是 2014–2023 上游《The Way to Jai》的中文译本**，语法骨架与当前 beta 大体一致，但混杂三类问题：
   - **A 级（阻断/事实错误）**：示例代码无法编译、类型断言与真实默认类型冲突、版本/生态事实过时。
   - **B 级（技术力缺口）**：关键概念只给结论不给原理、代码块语言标记错误、交叉引用悬空、章节编号跳号。
   - **C 级（翻译/表述）**：残留英文片段、术语前后不一、口语化与排版瑕疵。
2. **链接与图片完整性**：内部 `.md` 链接全部解析通过；本地图片/PDF 引用全部存在，无缺图。
3. **最大的系统性风险**：`92A` 已记录"游戏已发售、引擎与编译器承诺开源但尚未兑现"，而前置章节（00A/01A/01B/02A/04A）仍沿用 2022–2023 的 beta 人数、版本号、"2026 年 1 月"时间锚点和"游戏将于 2026 发布"的将来时，需要统一回写到 2026-12 现状口径。

## 1. 严重级定义

| 级别 | 定义 | 处置优先级 |
|---|---|---|
| A | 代码示例语法/类型错误，或与 2026-12 公开事实冲突，会误导读者 | 最先修 |
| B | 概念讲解深度不足、语言标记、引用、结构编号问题，影响可读性与可信度 | 第二批 |
| C | 翻译残留、术语、排版、措辞 | 最后批量扫 |

## 2. 分级缺陷清单（按文章）

### 2.1 00-preface

#### `00A_Preface.md`
- **C1** L4 "Jonathan Blows 视频"应为 "Jonathan Blow 的视频"；L13 "Jonathan Blows 分发的 how_to 教程"同。
- **B1** L6 时间锚点"封闭测试阶段（2026 年 1 月）"与 `92A`（2026-12 仍封闭 beta、最新可查 0.2.026 / 2026-02-21）不一致，应改为"截至 2026 年 12 月"并指向 92A。
- **A1** L8 "游戏 Order of the Sinking Star 将由 Thekla 于 2026 年发布"为将来时；事实是 2026-10-08/09 Steam/Deck 发售、10-29 Switch2/PS5 发售（见 92A §最大下游项目）。应改为完成时，并补"引擎/编译器开源承诺截至 2026-12 尚未兑现"。
- **B2** L20 编号体系描述（`2B`、`examples/N`、`2.1_`）依赖上游示例仓库，本仓库未附带 `examples/`/`exercises/` 目录，应注明配套代码需从上游获取或标注缺失。

#### `01A_What_is_Jai.md`
- **A2** L10 "到 2021 年底约 100 名 beta，2022 年 5 月翻番"为历史快照，与 01B L99（2025-12 约 800 名）口径割裂；应把早期人数降级为历史注记，现状指向 92A。
- **A3** L12 "最终目标是随 Sokoban 游戏发布将语言开源"——需补 2025-12 Thekla 公告：**引擎**将在游戏发售后不久开源，**编译器**开源为长期计划；截至 2026-12 两者均未落地。
- **C2** L6 "知名的游戏玩家和开发者"应译 "game designer/developer"；L16 "它并不是一种面向对象的语言"表述过死，建议改为"不以类继承式 OOP 为核心"。

#### `01B_What_is_Jai_-_more_in_depth.md`
- **A4** L24 "beta 0.0.045，x64 后端官方编译速度 250,000 行/秒"为 2022 快照；目标值为百万行/秒量级，需标注来源年代与非正式基准属性。
- **A5** L82-83 Ceij/Stockfish 基准（慢 20% → 5% → 手工汇编后持平）是 2022-12 单点结果，应明确为历史案例，不宜作为"Jai 与 C 同速"的现行证据。
- **A6** L93-99 beta 人数/版本流水账（0.0.30 → 0.2.024）信息密度低且全部过时；建议压缩为一段"beta 自 2019-12 启动，人数逐年扩大，2025-12 约 800 人"，细节移入附录或删除。
- **B3** L54 "为优秀程序员设计、不提供训练轮子"观点正确，但未与 `91A` 不计划特性（GC/异常/RAII/引用/智能指针）做交叉索引。
- **B4** L124-150 特性清单的 § 交叉引用（§15.5、§16、§17.14、§26.13 等）需要逐条核对落点；本手册章节号与上游并不完全一致（见 2.2 编号问题）。
- **C3** L178-195 社区数据表格（Reddit/Discord/Twitter/订阅数）为 2022-2023 旧值，应删除或改为链接到 92A 的资源表。
- **C4** L119 "名称可能会更改"传闻性表述应删除。

### 2.2 01-getting-started

#### `02A_Setting_up_a_Jai_Development_Environment.md`
- **A7** L7 "zip 约 ±447 MB"、L46/L128 版本号 `beta 0.1.036` / `0.1.039` 为 2022 快照；仅作历史示例，需统一加"历史快照"注记（正文已有两处译者注，但 L7/L121 未覆盖）。
- **B5** L139-189 编辑器生态：vim/Emacs/Npp/Sublime3/VSCode/LSP/VS2015 插件清单需要按 2026 可用性复核；VS2015 "Jai Revolution" 已不可装，应标注废弃；Focus 编辑器（开源、Jai 编写）应升为主推。
- **B6** L120 `libc6-dev-amd64` 修复建议在现代 Ubuntu（24.04+/25.10）上包名可能变化，应提示以实际报错与发行版文档为准。
- **C5** L145 `github.com/rluba/jai.vim` 缺 `https://`；L170 "(参见 §2.2.2)" 指向错误，应为 VSCode 小节 2.3.2。

#### `02B_Compiler_command_line_options.md`
- **B7** 选项表 `-x64`/`-llvm`/`-release`/`-no_check`/`-context_size` 等应与当前 beta `Default_Metaprogram` 实际选项核对；`-no_dce` 文中已注明"临时选项将移除"，需确认是否仍存在。
- **C6** L60 `-quiet` 行首缺短横线；L79 `no_inline` 同样缺 `-`。
- **B8** L17 命令语法 `<options> program.jai - <元编程参数> -- meta <自定义元编程> +Plugin` 应补一段最简可复现命令示例。

#### `03A_Compiling_and_running_your_first_program.md`
- **B9** L59-86 两段 MSVC/Linux 链接器命令全文照贴，占篇幅大且路径为作者机器（`d:/Jai/...`、`/home/ivo/...`），建议折叠为"输出示例"并抽象掉个人路径。
- **A8** L207-219 Linux `#!` 脚本机制：需确认当前 beta 是否仍支持；若已变更应标注。
- **C7** L16 多行注释示例写法被转义打散（`\*/`），排版需修。

#### `04A_More_info_about_the_compiler.md`
- **A9** L12 "编译器约 87,000 行代码（？更新？）"为 2022 旧数且作者自标存疑；应删除具体 LOC 或标注年代。
- **B10** L47 "x64 与 llvm 总编译时间差异可忽略，目前并不需要使用 x64"与 02B/04A 实验表结论需对齐：x64 无优化、LLVM 默认且带优化，二者定位应讲清而非"可忽略"。
- **B11** L110 "仅支持 x86（有限 Switch 支持）"应结合 LLVM 后端可移植性说明，避免读者误以为只出 x64。

#### `04B_Options_for_giving_code_at_the_command-line.md`
- **B12** L3 前置假设"删除 `n := 42;`"指向的示例文件未随仓库提供；`-add`/`-run` 用法应在本篇内给出自包含最小示例。

#### `04C_The_Preload_module.md`
- **B13** L9-11 intrinsic 签名 `memcmp -> s16` 需与当前 Preload 源码核对（返回类型是否仍为 s16）。
- **C8** L27 示例 `memcpy(*y, *x, ...)` 中 `*y`/`*x` 取址写法与第 10 章指针语法应保持一致（`*var` 取址）。

#### `04E_What_happens_when_Jai_starts_up.md`
- **B14** `__system_entry_point` 源码引用应标注"引自 beta Runtime_Support 模块，版本不同可能有出入"。

### 2.3 02-language

#### `05A_Constants_variables_types_and_operations.md`
- **A10** L55 `s8` 范围写 "-127 到 128" 错误：有符号 8 位范围应为 **-128 到 127**；`u8` 0–255 正确。同类需复核 s16/s32/s64 边界表述。
- **A11** L65/L74 "`int` 默认为 `s64`"、"`float` 默认为 `float32`"与 06A L107/09A L35 的输出示例一致，可保留；但 L75 "`0h` 前缀十六进制 IEEE-754 浮点"应补合法示例并核对前缀是否仍为 `0h`。
- **B15** L239-242 情况 4 `---` 显式未初始化：L241 输出示例 `counter4 => 31525674139189348` 为栈残留随机值，应明确标注"未定义行为，数值不可复现"，避免新手照抄。
- **B16** L368 `a, b=, c := 1,2,3` 与 L370 `a, d:, c = 4,5,6` 这类"部分声明/部分赋值"语法较隐晦，应配一行逐变量结果表。
- **C9** L178 残留英文 "needless to say"；L196 "名称的多个部分通过_连接"缺下划线（snake_case）。
- **B17** L511 `print` 签名 `args: .. Any` 与 09A L105、16A 口径需统一为可变参数 `.. Any` 的解释。

#### `05B_Identifier_Backslashes.md`
- **A12** L13 `hel\ lo := 5;` 随后 L14 打印 `hello`：反斜杠转义空格后的标识符实际名应是 `hel lo`（含空格），`hello` 写法存疑；需用 beta 实测核对该语法与命名解析。

#### `06A_bool_and_number_types.md`
- **A13** L143 `foo: u8 = xx ifx true then #char "." else #char "#";` 把 `ifx` 条件表达式与 `xx` 自动转换混在一行，语法晦涩且 `ifx` 首次出现未解释（引用 §14.2）；应拆行并在本篇给出 `ifx` 的最小说明或延后到分支章。
- **A14** L153 `cast, no_check(u8) a` 与 L218 描述一致，但 L151 报错路径 `D:/Jai/The Book of Jai/...` 是另一上游（"The Book of Jai"）残留，路径名混乱（同篇出现 The Way to Jai / The Book of Jai 两套）。
- **B18** L288 代码块内 `print("%\n", n & 1 == 0); // => true}` 花括号 `}` 被误写进行内注释前，代码块闭合位置错乱。
- **B19** L355 输出注释 `108 6c i2 = ff` 中 `i2 = ff` 与上方代码无对应关系，疑似残留。
- **B20** L405 `random_seed :: (new_seed: u32)` 但 L408 `random_get -> u64`，L411/412 返回 `float`（float32）；注释"返回 32 位无符号整数"却写 u64，注释与签名矛盾，需核对 Random 模块。
- **C10** L254 注释 "正整数也适用" 接在 `-50` 后，措辞矛盾（-50 是负数）。

#### `06B_Times_and_dates.md`
- **B21** 需复核 Apollo_Time 结构字段（`.low`/`.high`）与 `current_time_monotonic()` 在当前 beta 的命名；06A L383 已用到 `.low`。

#### `07A_Scope_of_Variables.md`
- **B22** L50 "过程退出时局部变量自动被释放"对栈变量成立，但应与 11A/21A 堆分配、临时存储区分，避免读者误以为 Jai 有自动堆回收。
- **C11** L57 引用 Rust 对比句 "与 Rust 的行为不同…" 缺乏上下文。

#### `08A_Modules_-_Structuring_the_code_of_a_project.md`
- **B23** §8.1/8.2/8.5 模块搜索路径、`#load`、`#import,dir` 需与 2B `-import_dir`、30A 构建系统章节交叉对齐。

#### `08B_The_scope_directives.md`
- **B24** 待通读核对 `#scope`/`private`/`using` 等指令当前语法；与 08A、12A 命名空间小节联动。

#### `09A_More_about_types.md`
- **A15** L33 `a: Type = float64;` 与 L76 `b == float`（`float` 为别名概念）混用 `float32/float/float64`；本篇 L35 `b := int` 输出 s64，应明确 `int/float` 是别名、`s64/float32` 是具体类型。
- **B25** L44 `size_of(type_of(c))` 结果 8（Type 指针尺寸）与 L51 string 16 字节、L54 Type 8 字节的解释需补"string/Any 在 64 位下的布局构成"，否则读者记不住 16 这个数。

#### `10A_What_are_pointers.md`
- **A16** L9 说明 2023-06-04 (1.0.65) 起新解引用后缀 `.*` 取代前缀 `<<`，旧 `<<` 计划淘汰；但全篇示例（L44/49/51/52/63/70/76）仍大量使用 `<<`，应改为以 `.*` 为主、`<<` 标注为 legacy。
- **B26** L8 开头 "??" 残留占位符。
- **B27** L14 `b := *a;` 取址与 L21 `ptr = *var` 一致；但 L15 `c := b.*;` 新后缀首次出现，应在本篇开头先给"`*` 取址 / `.*` 或 `<<` 解引"对照表。

#### `12A_Basics_of_structs.md`
- **B28** 761 行，需重点复核：结构体字面量、`#place`、`using`、字段默认值、自引用、结构体作为数组元素的布局；与 13A union、23A 多态结构体联动。
- 待第二轮深读标注具体代码问题。

#### `13A_Unions_and_enums.md`
- **B29** L20/L28/L37 `float64` 与全篇默认 `float32` 口径并存；union `#place` 对齐写法需核对当前 beta 是否仍如此表达。

#### `14A_Branching_with_if_else.md` / `15A_Looping_with_while_and_for.md`
- **B30** `ifx`（条件表达式）首次落点应在 14A；15A 的 `for k : 0..n` 区间循环、`#for` 展开需与 26B 宏章节核对。
- 待第二轮深读。

#### `16A_Types_in_depth.md`
- **B31** L44 `<< a.type` 解引用仍用 legacy `<<`；`Type_Info_Tag` 枚举清单需与 Preload 源码核对。

#### `17A_Basics_of_procedures.md`
- **B32** 870 行，重点章。待复核：过程常量语义、多返回值、命名参数、`#c_call`、按引用传参（§17.3）、`modify` hook、过程类型与 `Any` 互转；交换过程 §17.10 与 05A 呼应。

### 2.4 03-data

#### `18A_Arrays.md` / `18B` / `18C`
- **B33** 765 行。待复核：定长数组 `[N] T`、动态数组 `[] T`、数组视图、`count`/`reserve`/有序删除、memcpy 拷贝结构体的别名风险。
- 18B/18C 篇幅很短（1.1KB/1.5KB），需判断是否为上游节选残篇，是否应并入 18A。

#### `19A_Working_with_Strings.md`
- **B34** 待复核 string 布局（16 字节、`data`+`count`）、字符串字面量生命周期、与 `[] u8` 视图互转、Unicode 编码处理；与 05A §5.7、09A string 尺寸呼应。
- `19B` 命令行参数、`19C` 控制台输入、`19D` 字段名比较为短章，待核对 API 名。

### 2.5 04-memory

#### `04D_Memory_management.md`
- **B35** 仅 12 行，是导航性短章；L8 "栈变量超出作用域自动释放"措辞需与 07A 统一，并明确堆内存无自动回收。

#### `11A_Allocating_and_freeing_memory.md` / `21A_Memory_Allocators_and_Temporary_Storage.md`
- **B36** 待复核 `New`/`free`、分配器接口、`context` 临时存储（temporary storage）生命周期、`#context`；与 25A Context 章联动。

### 2.6 05-advanced

#### `20A_Debugging.md`
- **B37** 需复核 natvis/WinDbg/VS 调试器截图与现代调试体验；§20.1.2 断言开关被 37A 引用。

#### `22A_Polymorphic_procedures.md` / `23A` / `23B` / `24A`
- **B38** 多态过程 `$T`、多态结构体参数、`#modify`、`#bake_arguments`、运算符重载；需与 Vectree 公开语法拆解（`max :: (a: $T, b: T) -> T`、`Matrix :: struct (N,M: int)`）逐条比对，确认 `$` 推断标记写法一致。
- 23B 继承展示章应明确 Jai 无内式子类型多态（见 91A "不计划"），所谓"继承"是结构体嵌入 + 多态的模拟。

#### `25A_Context.md`
- **B39** context 携带分配器/日志器/临时存储/`print_style`；§25.8 被 06A 引用，需核对字段路径。

#### `26A_Metaprogramming.md` / `26B_Macros.md` / `26C`
- **B40** 三篇合计约 86KB，是技术力核心。待复核：`#run`、`$Code`、宏展开、AST 访问、反射遍历、`#modify` hook、编译期数组/过程生成；26B 1019 行需逐段标注晦涩点。

### 2.7 06-systems

#### `27A_Working_with_Files.md`
- **B41** 待复核文件/目录 API 名（Basic/File 模块）与错误处理方式。

#### `28A_Inline_Assembly.md`
- **B42** 23KB，内联汇编语法（`#asm`/`#ccall`）、x64 寄存器约束需核对；面向 64 位读者，应标注汇编与后端（x64/LLVM）相关性。

#### `29A_Interacting_with_C.md`
- **B43** 待复核 `#c_call`、头文件绑定 `#system_library`、结构体 ABI 对齐、C 回调；与 02A libdl 排障呼应。

#### `30A_Integrated_build_system.md` / `30B_Manipulating_the_build_process.md`
- **B44** 合计 65KB，构建系统核心。待复核元程序入口、`options` 字段、workspace 概念、插件挂接、`run_command` 构建后运行；30B 1227 行需拆小节审计。

#### `31A_Working_with_threads.md`
- **B45** 待复核线程/互斥/原子 API；2026-12 视角下应标注 Jai 并发模型仍是短板（社区评价：多线程 + 闭包/回调支持有限）。

#### `32A_Working_with_processes.md`
- **B46** `run_command`/`create_process`/`write_to_process`/`read_from_process` 签名需与 Process 模块核对；`bytes_written: int` 应为具体整数类型。

### 2.8 07-modules

#### `33A_Graphical_modules.md`
- **B47** 39KB，Simp/OpenGL 图形模块；待复核模块名、回调约定、坐标系；截图 `colored_triangle.png`/`tiles.png` 等已存在。

#### `34A_Other_useful_modules.md`
- **B48** 待复核网络/数学/随机/PCG 等模块清单与当前 beta 模块目录一致。

#### `35A_External_modules.md`
- **A17** L15 raylib 下载链接指向 `raylib-2.6.0`（上古版本），raylib 当前主版本已到 5.x，绑定版本需更新说明；L20 `#import,dir "raylib"` 语法需核对。

#### `36A_Plugins.md`
- **B49** 插件机制与 02B `-plug`/`+Plugin`、30B 构建挂接联动复核。

#### `37A_Testing.md`
- **B50** L5 "Test 模块尚未纳入标准库"为 2023 判断，需复核当前 beta 是否已有测试支持；L17 `@Test`/`@TestProcedure` 标注写法应与反射收集插件示例对齐。

#### `65A_Applications_written_in_Jai.md`
- **A18** L12-35 项目清单（chess-jai、jaibreak、piotr-sokoban、Ark-VCS）停留在 2022–2023；需复核仓库是否仍存活/可编译，并补 2024-2025 新项目（Four Years of Jai、Advent of Code 实战、Focus 编辑器等，见 92A）。
- **C12** L35 "生产版本可能在 2023 Q2 发布"为过期预测，应删除或标注未兑现。

### 2.9 08-projects

#### `50A_The_guessing_game.md` / `51A_The_Game_of_Life.md` / `52A_The_Pong_game.md`
- **B51** 三个实战项目代码需逐行过语法（输入读取、循环、数组、图形模块调用）；51A/52A 若依赖 raylib/Simp，需与 33A/35A 版本说明一致。

### 2.10 09-primer

#### `90A_Data-oriented_structures.md`
- **A19** L8/L27/L46/L66 四个代码块标记为 `cpp`，但 L47 起已是 Jai 语法（`struct SOA`、`[4] Vector3`、`for k : 0..`）；应把 Jai 示例改为 ```jai，C 对比示例保留 ```cpp。
- **B52** AoS/SoA 概念正确，但应补 Jai `struct SOA` 布局保证与缓存局部性原理，而非只给结论。

#### `90B_Reflection_and_RTTI.md`
- **A20** L7/L18/L30 代码块标记 ```cpp，内容为 Jai（`for _type_table`、`Hello :: enum u16`）；应改为 ```jai。
- **B53** `it_index`/`it` 迭代变量名与 16A Type_Info 章节应对齐；示例 `info_procedure.argument_types` 字段名需核对。

#### `90C_Code_refactoring.md`
- **B54** 8 个 ```cpp 块需甄别：C 对照保留、Jai 片段改 ```jai。待通读。

#### `90D_Other_cool_stuff.md`
- **C13** 仅 12 行残篇；L11 "`.` 运算符用于结构体成员和指针解引用访问"表述与 10A `.*` 解引用需统一。

### 2.11 10-roadmap

#### `91A_Jai_roadmap.md`
- **B55** "计划/不计划/提议"清单源自上游早期设计；`#joint` 联合分配、可选类型 `Entity?`、`@version` 结构体版本控制等提议特性需标注"提议状态，未确认进入 beta"。
- **A21** L52/L74/L87 代码块标记 ```cpp，内容为 Jai；改 ```jai。

#### `92A_Status_2026-12.md`
- **B56** 本篇为现状基准，质量较好。需反向回填：把 00A/01A/01B/02A/65A 中的过时事实以本篇口径为准；L24 发售日期、L13 版本号建议补来源链接（当前"参考来源"列表已附，正文未挂行内引用）。

## 3. 跨篇系统性问题（批量处理项）

1. **时间/版本口径不统一**：前置与生态章散布 2021–2023 beta 人数、版本号、发行预测；统一原则——历史快照加"截至 YYYY-MM"注记，现状一律指向 92A。
2. **代码块语言标记**：90A/90B/90C/91A 共 18 个 ```cpp 块，需逐个甄别后改为 ```jai（C 对照除外）。
3. **指针解引用新旧语法**：`<<`（legacy）与 `.*`（新）混用；以 `.*` 为主示例，`<<` 仅在讲兼容历史时出现。
4. **类型命名口径**：`int/float`（别名）vs `s64/float32/float64`（具体类型）需在 05A/06A/09A/13A 统一说明。
5. **章节交叉引用**：`§ 5.3.1`、`§ 17.3`、`§ 26.10`、`§ 30.4` 等编号沿上游手册，需核对在本 SUMMARY 目录下的落点；02A L170 已发现一处错指。
6. **上游双来源残留**：同篇出现 "The Way to Jai" 与 "The Book of Jai" 两套路径/标题，需统一。
7. **配套示例缺失**：正文大量引用 `examples/N/xx.jai`、`exercises/N/`，仓库 `public/docs/jai/` 下无对应代码目录；需在 00A 声明代码获取方式，或后续补齐最小可运行示例。
8. **社区链接存活度**：GitHub/itch.io/Discord/VS Marketplace 链接需批量探活，失效的标注或替换。

## 4. 第二轮建议执行顺序

1. **先修 A 级事实与代码错误**：05A 整数范围、05B/06A 存疑语法、10A 解引用主语法、90A/90B/91A 代码块标记、35A/65A 生态版本、00A/01A/01B 现状口径。
2. **再补 B 级技术深度**：优先核心章 17A（过程）、18A（数组）、26A/B/C（元编程）、30A/B（构建）、22A/23A（多态）；每篇补"原理一句 + 最小可运行示例 + 与其他章交叉引用"。
3. **最后批量清 C 级**：英文残留、术语统一、链接补全、注释与排版。
4. **每篇改完自检**：代码块语言标记、`int/float` 别名说明、示例可编译性（beta 内核对）、交叉引用落点。

## 4.5 第一轮 A 级修复记录（2026-12-02 已落地）

已修改并通过 `mdbook build`（v0.5.4）本地构建，内部 md 链接与图片引用全部有效，代码块围栏配对正常。

| 缺陷编号 | 文件 | 处理 |
|---|---|---|
| A1/A3 | 00A、01A | 游戏发售改为完成时；补引擎/编译器开源截至 2026-12 未兑现；现状指向 92A |
| A2 | 01A | beta 人数流水账压缩为历史注记，现状指向 92A |
| A4 | 01B | 编译速度 25 万行/秒标注为 2022 早期 beta 快照与非正式基准 |
| A5 | 01B | Ceij/Stockfish 基准标注为 2022 单点历史案例 |
| A6 | 01B | 版本/人数逐月清单压缩；YouTube 链接改 current 路径；旧社区数据表删除 |
| A7 | 02A | zip 体积/版本号标注历史快照；VS2015 旧插件标废弃；补 Focus 编辑器；修缺协议链接、错指小节；libc6-dev 包名加发行版提示 |
| A9 | 04A | 编译器 LOC 旧数与作者自标存疑删除；x64/LLVM 定位表述纠正 |
| A10 | 05A | s8 范围更正为 -128~127；补 s128/u128 范围；int/float 别名说明；`---` 栈残留标注未定义行为；清英文残留与 snake_case 描述 |
| A12 | 05B | 反斜杠标识符示例修正为一致的转义写法，补引用规则 |
| A16 | 10A | 解引用主语法由 legacy `<<` 改为后缀 `.*`，`<<` 仅作兼容注记；清 `??` 占位符；指针指针多级解引用改写 |
| A19/A20/A21 | 90A/90B/90C/91A | Jai 片段代码块 `cpp` → `jai`；90A 两段 C 对照保留 `cpp` 并注明 |
| A17 | 35A | raylib 2.6.0 上古链接改为发行版页，标注 4.x 绑定与 5.x API 差异 |
| A18 | 65A | 过期"2023 Q2 发布"预测删除；补 2024+ 实践指向 92A |
| 附带 | 00A/06A | 清 "Jonathan Blows" 拼写、The Book of Jai 残留路径、2026 年 1 月时间锚点与 `??` 占位 |

### 4.6 第二轮 B 级修复记录（2026-12-02 已落地）

| 缺陷编号 | 文件 | 处理 |
|---|---|---|
| B 代码块标记 | 10A/14A | 指针转换、if-case、真值判断等无标记 Jai 示例补 ```jai |
| B18 | 06A | `ifx` 条件表达式就地补说明；注释 "正整数也适用" 改为 "非零整数"；格式化输出残留行删除；Random 返回位宽注释与签名对齐，加 beta 口径注记 |
| B26/B32 | 17A | 过程章：按值/按指针传参与"Jai 无独立引用类型"原理说明；多返回值经寄存器传回、命名返回值机制说明；legacy `<<` 改为 `.*` |
| B33 | 18A | 数组章：补静态/动态/视图三种数组的内存布局与归属区别；指针迭代示例改 `.*` |
| 跨章 legacy | 11A/12A/15A/16A/19A/20A/21A/22A/23B/24A/25A/26B/26C/30B/31A/34A/50A | 代码示例与正文说明中的解引用前缀 `<<` 统一改为后缀 `.*`；10A 仅保留 `<<` 的历史兼容说明 |
| B 链接 | 52A | 裸 URL `[https://...]` 改为标准 Markdown 链接 |

**构建校验**：`mdbook build` 通过；代码块围栏配对、内部 md 链接、图片/PDF 引用全部有效。

### 4.7 第三轮：技术力核心深化与代码块标记收尾（2026-12-02 已落地）

| 章节 | 处理 |
|---|---|
| 26A 元编程基础 | 修 PIA/PI 变量名笔误、DEBUG 常量大小写；补编译期执行能/不能做的边界、字节码解释器工作原理 |
| 26B 宏 | 补宏/过程/内联/卫生宏原理对比；`#modify` 标注为编译期类型约束与类型重写机制 |
| 26C 元编程应用 | `compiler_get_nodes` 签名块补 jai 标记；`#import` 行首多余空格修正；SOA/序列化/联合生成的代码块补语言标记 |
| 30A/30B 构建系统 | 补构建流程概览（Workspace 1 元程序 → AST/选项 → Workspace 2 编译链接）；LLVM/X64 后端定位对比；消息循环拦截机制说明 |
| 22A 多态过程 | 补 `$T` 编译期类型变量、烘焙单态化与 C++ 模板对照；标注无内式子类型继承 |
| 23A 多态结构体 | 补 `$N`/`$T` 编译期参数与布局归属说明 |
| 23B 继承展示 | 补边界说明：嵌入 `#as` + 运行时 type 标签模拟继承，非编译器虚表 |
| 代码块标记 | 全量扫描裸围栏：Jai 示例补 ```jai，JSON 配置补 ```json，纯输出/日志补 ```text；剩余 `The_Way_to_Jai` 路径均为错误栈/输出快照原文，保留不改 |

**构建校验**：`mdbook build` v0.5.4 通过；内部 `/jai/...` 链接（补 `.md` 后缀后）全部解析；本地图片/PDF 引用无缺。

### 4.9 第四轮：引用规范、残留清理与存疑标注（2026-12-02 已落地）

| 项 | 处理 |
|---|---|
| 交叉引用 | 脚本核对全部 § 编号引用：落点章节均存在，无悬空引用 |
| 外链形式 | 裸 URL（括号内、反引号内、行内裸链）批量改为标准 `[文字](URL)` markdown 链接；92A 资源表内反引号 URL 属表格约定，保留 |
| 外链探活 | 抽样联网核查：awesome-jai、focus-editor.dev、rluba/jai.vim 等主入口可访问；其余第三方仓库以页面当前状态为准，不逐一探活 |
| legacy 解引用 | 正文残留的 `<<` 解引用表述改为后缀 `.*`；移位运算符 `<<`/`<<<` 与运算符重载清单中的 `<<` 属合法用法，保留 |
| 存疑 API 标注 | `0h` 浮点前缀、`#char` 推断类型在 05A 标注"确切形式/类型待 beta 核实"；Preload `memcmp` 返回位宽按 C 惯例改为 s32，仍列入第 5 节待核 |
| 占位/标记 | 无 TODO/FIXME 残留；30B 示例代码内 `// @ToDo` 为上游原注释，保留 |

### 4.10 仍未处理（后续批次）

- 第三方社区仓库（itch.io、个人站点、历史 YouTube 单视频）的逐一存活探测；需联网分批访问。
- 待 beta 编译器核实项见第 5 节。

## 5. 待确认事项（需 beta 编译器或上游源码核实）

- `0h` 十六进制浮点前缀是否仍有效；`#char` 推断类型是否仍为 s64。
- `xx` 自动转换与 `ifx` 条件表达式在当前 beta 的确切语法与优先级。
- `Random` 模块签名：`random_seed` 参数类型、`random_get` 返回位宽。
- `Default_Metaprogram` 当前仍支持的命令行选项清单（尤其 `-no_dce`、`no_inline`）。
- Preload 中 `memcpy/memcmp/memset` 签名与 `Type_Info`/`Type_Info_Tag` 字段名。
- Process 模块返回值整数类型（`int` → s32/s64？）。
- 35A raylib 绑定对应 raylib 版本是否仍可用。
