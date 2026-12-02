// Populate the sidebar
//
// This is a script, and not included directly in the page, to control the total size of the book.
// The TOC contains an entry for each page, so if each page includes a copy of the TOC,
// the total size of the page becomes O(n**2).
class MDBookSidebarScrollbox extends HTMLElement {
    constructor() {
        super();
    }
    connectedCallback() {
        this.innerHTML = '<ol class="chapter"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/00-preface/00A_Preface.html"><strong aria-hidden="true">1.</strong> Jai 语言学习手册</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/00-preface/01A_What_is_Jai.html"><strong aria-hidden="true">1.1.</strong> 01A 第一章 – 什么是 Jai？</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/00-preface/01B_What_is_Jai_-_more_in_depth.html"><strong aria-hidden="true">1.2.</strong> 01B 第一章B – Jai 是什么语言？</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.3.</strong> 上手环境</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/02A_Setting_up_a_Jai_Development_Environment.html"><strong aria-hidden="true">1.3.1.</strong> 02A 第二章 - 设置 Jai 开发环境</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/02B_Compiler_command_line_options.html"><strong aria-hidden="true">1.3.2.</strong> 02B 编译器命令行选项</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/03A_Compiling_and_running_your_first_program.html"><strong aria-hidden="true">1.3.3.</strong> 03A 第三章 – 编译和运行你的第一个程序</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/04A_More_info_about_the_compiler.html"><strong aria-hidden="true">1.3.4.</strong> 04A 第四章 – 关于编译器的更多信息</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/04B_Options_for_giving_code_at_the_command-line.html"><strong aria-hidden="true">1.3.5.</strong> 04B 命令行中提供代码的选项</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/04C_The_Preload_module.html"><strong aria-hidden="true">1.3.6.</strong> 04C 预加载模块</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/01-getting-started/04E_What_happens_when_Jai_starts_up.html"><strong aria-hidden="true">1.3.7.</strong> 04E Jai 启动时发生了什么？</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.4.</strong> 语言基础</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/05A_Constants_variables_types_and_operations.html"><strong aria-hidden="true">1.4.1.</strong> 05A 第五章 – 常量、变量、类型和操作</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/05B_Identifier_Backslashes.html"><strong aria-hidden="true">1.4.2.</strong> 05B 标识符反斜杠</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/06A_bool_and_number_types.html"><strong aria-hidden="true">1.4.3.</strong> 06A 第六章 – 布尔和数字类型</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/06B_Times_and_dates.html"><strong aria-hidden="true">1.4.4.</strong> 06B 第六章B – 时间和日期</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/07A_Scope_of_Variables.html"><strong aria-hidden="true">1.4.5.</strong> 07A 变量的作用域</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/08A_Modules_-_Structuring_the_code_of_a_project.html"><strong aria-hidden="true">1.4.6.</strong> 08A 模块 - 构建项目的代码结构</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/08B_The_scope_directives.html"><strong aria-hidden="true">1.4.7.</strong> 08B #scope 指令</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/09A_More_about_types.html"><strong aria-hidden="true">1.4.8.</strong> 09A 关于类型更多内容</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/10A_What_are_pointers.html"><strong aria-hidden="true">1.4.9.</strong> 10A 第十章 – 操作指针</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/12A_Basics_of_structs.html"><strong aria-hidden="true">1.4.10.</strong> 12A 结构体基础</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/13A_Unions_and_enums.html"><strong aria-hidden="true">1.4.11.</strong> 13A 联合体和枚举</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/14A_Branching_with_if_else.html"><strong aria-hidden="true">1.4.12.</strong> 14A 使用 if else 分支</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/15A_Looping_with_while_and_for.html"><strong aria-hidden="true">1.4.13.</strong> 15A 使用 while 和 for 循环</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/16A_Types_in_depth.html"><strong aria-hidden="true">1.4.14.</strong> 16A 类型深入</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/02-language/17A_Basics_of_procedures.html"><strong aria-hidden="true">1.4.15.</strong> 17A 过程基础</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.5.</strong> 数组与字符串</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/18A_Arrays.html"><strong aria-hidden="true">1.5.1.</strong> 18A 数组</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/18B_Ordered_remove_in_arrays.html"><strong aria-hidden="true">1.5.2.</strong> 18B 数组中有序删除</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/18C_Copying_a_struct_with_memcpy.html"><strong aria-hidden="true">1.5.3.</strong> 18C 使用 memcpy 复制结构体</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/19A_Working_with_Strings.html"><strong aria-hidden="true">1.5.4.</strong> 19A 处理字符串</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/19B_Get_command-line_arguments.html"><strong aria-hidden="true">1.5.5.</strong> 19B 获取命令行参数</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/19C_Get_console_input.html"><strong aria-hidden="true">1.5.6.</strong> 19C 获取控制台输入</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/03-data/19D_Comparing_field_names_of_structs.html"><strong aria-hidden="true">1.5.7.</strong> 19D 结构体字段名比较</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.6.</strong> 内存管理</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/04-memory/04D_Memory_management.html"><strong aria-hidden="true">1.6.1.</strong> 04D 内存管理</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/04-memory/11A_Allocating_and_freeing_memory.html"><strong aria-hidden="true">1.6.2.</strong> 11A 分配和释放内存</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/04-memory/21A_Memory_Allocators_and_Temporary_Storage.html"><strong aria-hidden="true">1.6.3.</strong> 21A 内存分配器与临时存储</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.7.</strong> 进阶特性</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/20A_Debugging.html"><strong aria-hidden="true">1.7.1.</strong> 20A 调试</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/22A_Polymorphic_procedures.html"><strong aria-hidden="true">1.7.2.</strong> 22A 多态过程</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/23A_Polymorphic_arrays_and_structs.html"><strong aria-hidden="true">1.7.3.</strong> 23A 多态数组和结构体</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/23B_A_showcase_of_inheritance_using_structs_as_and_polymorphism.html"><strong aria-hidden="true">1.7.4.</strong> 23B 文档类型：使用结构体、#as 和多态展示继承</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/24A_Operator_Overloading.html"><strong aria-hidden="true">1.7.5.</strong> 24A 运算符重载</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/25A_Context.html"><strong aria-hidden="true">1.7.6.</strong> 25A 上下文</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/26A_Metaprogramming.html"><strong aria-hidden="true">1.7.7.</strong> 26A 元编程</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/26B_Macros.html"><strong aria-hidden="true">1.7.8.</strong> 26B 宏</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/05-advanced/26C_Applications_of_Metaprogramming.html"><strong aria-hidden="true">1.7.9.</strong> 26C 元编程的应用</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.8.</strong> 系统编程</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/27A_Working_with_Files.html"><strong aria-hidden="true">1.8.1.</strong> 27A 文件操作</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/28A_Inline_Assembly.html"><strong aria-hidden="true">1.8.2.</strong> 28A 内联汇编</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/29A_Interacting_with_C.html"><strong aria-hidden="true">1.8.3.</strong> 29A 与 C 交互</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/30A_Integrated_build_system.html"><strong aria-hidden="true">1.8.4.</strong> 30A 集成构建系统</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/30B_Manipulating_the_build_process.html"><strong aria-hidden="true">1.8.5.</strong> 30B 操控构建过程</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/31A_Working_with_threads.html"><strong aria-hidden="true">1.8.6.</strong> 31A 线程操作</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/06-systems/32A_Working_with_processes.html"><strong aria-hidden="true">1.8.7.</strong> 32A 与进程交互</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.9.</strong> 模块与生态</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/33A_Graphical_modules.html"><strong aria-hidden="true">1.9.1.</strong> 33A 图形（GUI）模块</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/34A_Other_useful_modules.html"><strong aria-hidden="true">1.9.2.</strong> 34A 其他有用的模块</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/35A_External_modules.html"><strong aria-hidden="true">1.9.3.</strong> 35A 外部图形模块</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/36A_Plugins.html"><strong aria-hidden="true">1.9.4.</strong> 36A 插件</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/37A_Testing.html"><strong aria-hidden="true">1.9.5.</strong> 37A 测试</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/07-modules/65A_Applications_written_in_Jai.html"><strong aria-hidden="true">1.9.6.</strong> 65A 用 Jai 编写的程序</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.10.</strong> 实战项目</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/08-projects/50A_The_guessing_game.html"><strong aria-hidden="true">1.10.1.</strong> 50A 猜数字游戏</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/08-projects/51A_The_Game_of_Life.html"><strong aria-hidden="true">1.10.2.</strong> 51A 生命游戏</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/08-projects/52A_The_Pong_game.html"><strong aria-hidden="true">1.10.3.</strong> 52A 乒乓球游戏</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.11.</strong> Primer 专题</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/09-primer/90A_Data-oriented_structures.html"><strong aria-hidden="true">1.11.1.</strong> 数据导向结构（SOA / AoS）</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/09-primer/90B_Reflection_and_RTTI.html"><strong aria-hidden="true">1.11.2.</strong> 反射与运行时类型信息（RTTI）</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/09-primer/90C_Code_refactoring.html"><strong aria-hidden="true">1.11.3.</strong> 代码重构</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/09-primer/90D_Other_cool_stuff.html"><strong aria-hidden="true">1.11.4.</strong> 其他亮点</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><span><strong aria-hidden="true">1.12.</strong> 现状与路线图</span></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/10-roadmap/91A_Jai_roadmap.html"><strong aria-hidden="true">1.12.1.</strong> Jai 语言路线图（计划 / 不计划 / 提议）</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="jai/10-roadmap/92A_Status_2026-12.html"><strong aria-hidden="true">1.12.2.</strong> Jai 语言现状（2026 年 12 月）</a></span></li></ol></li></ol></li></ol>';
        // Set the current, active page, and reveal it if it's hidden
        let current_page = document.location.href.toString().split('#')[0].split('?')[0];
        if (current_page.endsWith('/')) {
            current_page += 'index.html';
        }
        const links = Array.prototype.slice.call(this.querySelectorAll('a'));
        const l = links.length;
        for (let i = 0; i < l; ++i) {
            const link = links[i];
            const href = link.getAttribute('href');
            if (href && !href.startsWith('#') && !/^(?:[a-z+]+:)?\/\//.test(href)) {
                link.href = path_to_root + href;
            }
            // The 'index' page is supposed to alias the first chapter in the book.
            // Check both with and without the '.html' suffix to be robust against pretty URLs
            if (link.href.replace(/\.html$/, '') === current_page.replace(/\.html$/, '')
                || i === 0
                && path_to_root === ''
                && current_page.endsWith('/index.html')) {
                link.classList.add('active');
                let parent = link.parentElement;
                while (parent) {
                    if (parent.tagName === 'LI' && parent.classList.contains('chapter-item')) {
                        parent.classList.add('expanded');
                    }
                    parent = parent.parentElement;
                }
            }
        }
        // Track and set sidebar scroll position
        this.addEventListener('click', e => {
            if (e.target.tagName === 'A') {
                const clientRect = e.target.getBoundingClientRect();
                const sidebarRect = this.getBoundingClientRect();
                sessionStorage.setItem('sidebar-scroll-offset', clientRect.top - sidebarRect.top);
            }
        }, { passive: true });
        const sidebarScrollOffset = sessionStorage.getItem('sidebar-scroll-offset');
        sessionStorage.removeItem('sidebar-scroll-offset');
        if (sidebarScrollOffset !== null) {
            // preserve sidebar scroll position when navigating via links within sidebar
            const activeSection = this.querySelector('.active');
            if (activeSection) {
                const clientRect = activeSection.getBoundingClientRect();
                const sidebarRect = this.getBoundingClientRect();
                const currentOffset = clientRect.top - sidebarRect.top;
                this.scrollTop += currentOffset - parseFloat(sidebarScrollOffset);
            }
        } else {
            // scroll sidebar to current active section when navigating via
            // 'next/previous chapter' buttons
            const activeSection = document.querySelector('#mdbook-sidebar .active');
            if (activeSection) {
                activeSection.scrollIntoView({ block: 'center' });
            }
        }
        // Toggle buttons
        const sidebarAnchorToggles = document.querySelectorAll('.chapter-fold-toggle');
        function toggleSection(ev) {
            ev.currentTarget.parentElement.parentElement.classList.toggle('expanded');
        }
        Array.from(sidebarAnchorToggles).forEach(el => {
            el.addEventListener('click', toggleSection);
        });
    }
}
window.customElements.define('mdbook-sidebar-scrollbox', MDBookSidebarScrollbox);


// ---------------------------------------------------------------------------
// Support for dynamically adding headers to the sidebar.

(function() {
    // This is used to detect which direction the page has scrolled since the
    // last scroll event.
    let lastKnownScrollPosition = 0;
    // This is the threshold in px from the top of the screen where it will
    // consider a header the "current" header when scrolling down.
    const defaultDownThreshold = 150;
    // Same as defaultDownThreshold, except when scrolling up.
    const defaultUpThreshold = 300;
    // The threshold is a virtual horizontal line on the screen where it
    // considers the "current" header to be above the line. The threshold is
    // modified dynamically to handle headers that are near the bottom of the
    // screen, and to slightly offset the behavior when scrolling up vs down.
    let threshold = defaultDownThreshold;
    // This is used to disable updates while scrolling. This is needed when
    // clicking the header in the sidebar, which triggers a scroll event. It
    // is somewhat finicky to detect when the scroll has finished, so this
    // uses a relatively dumb system of disabling scroll updates for a short
    // time after the click.
    let disableScroll = false;
    // Array of header elements on the page.
    let headers;
    // Array of li elements that are initially collapsed headers in the sidebar.
    // I'm not sure why eslint seems to have a false positive here.
    // eslint-disable-next-line prefer-const
    let headerToggles = [];
    // This is a debugging tool for the threshold which you can enable in the console.
    let thresholdDebug = false;

    // Updates the threshold based on the scroll position.
    function updateThreshold() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        // The number of pixels below the viewport, at most documentHeight.
        // This is used to push the threshold down to the bottom of the page
        // as the user scrolls towards the bottom.
        const pixelsBelow = Math.max(0, documentHeight - (scrollTop + windowHeight));
        // The number of pixels above the viewport, at least defaultDownThreshold.
        // Similar to pixelsBelow, this is used to push the threshold back towards
        // the top when reaching the top of the page.
        const pixelsAbove = Math.max(0, defaultDownThreshold - scrollTop);
        // How much the threshold should be offset once it gets close to the
        // bottom of the page.
        const bottomAdd = Math.max(0, windowHeight - pixelsBelow - defaultDownThreshold);
        let adjustedBottomAdd = bottomAdd;

        // Adjusts bottomAdd for a small document. The calculation above
        // assumes the document is at least twice the windowheight in size. If
        // it is less than that, then bottomAdd needs to be shrunk
        // proportional to the difference in size.
        if (documentHeight < windowHeight * 2) {
            const maxPixelsBelow = documentHeight - windowHeight;
            const t = 1 - pixelsBelow / Math.max(1, maxPixelsBelow);
            const clamp = Math.max(0, Math.min(1, t));
            adjustedBottomAdd *= clamp;
        }

        let scrollingDown = true;
        if (scrollTop < lastKnownScrollPosition) {
            scrollingDown = false;
        }

        if (scrollingDown) {
            // When scrolling down, move the threshold up towards the default
            // downwards threshold position. If near the bottom of the page,
            // adjustedBottomAdd will offset the threshold towards the bottom
            // of the page.
            const amountScrolledDown = scrollTop - lastKnownScrollPosition;
            const adjustedDefault = defaultDownThreshold + adjustedBottomAdd;
            threshold = Math.max(adjustedDefault, threshold - amountScrolledDown);
        } else {
            // When scrolling up, move the threshold down towards the default
            // upwards threshold position. If near the bottom of the page,
            // quickly transition the threshold back up where it normally
            // belongs.
            const amountScrolledUp = lastKnownScrollPosition - scrollTop;
            const adjustedDefault = defaultUpThreshold - pixelsAbove
                + Math.max(0, adjustedBottomAdd - defaultDownThreshold);
            threshold = Math.min(adjustedDefault, threshold + amountScrolledUp);
        }

        if (documentHeight <= windowHeight) {
            threshold = 0;
        }

        if (thresholdDebug) {
            const id = 'mdbook-threshold-debug-data';
            let data = document.getElementById(id);
            if (data === null) {
                data = document.createElement('div');
                data.id = id;
                data.style.cssText = `
                    position: fixed;
                    top: 50px;
                    right: 10px;
                    background-color: 0xeeeeee;
                    z-index: 9999;
                    pointer-events: none;
                `;
                document.body.appendChild(data);
            }
            data.innerHTML = `
                <table>
                  <tr><td>documentHeight</td><td>${documentHeight.toFixed(1)}</td></tr>
                  <tr><td>windowHeight</td><td>${windowHeight.toFixed(1)}</td></tr>
                  <tr><td>scrollTop</td><td>${scrollTop.toFixed(1)}</td></tr>
                  <tr><td>pixelsAbove</td><td>${pixelsAbove.toFixed(1)}</td></tr>
                  <tr><td>pixelsBelow</td><td>${pixelsBelow.toFixed(1)}</td></tr>
                  <tr><td>bottomAdd</td><td>${bottomAdd.toFixed(1)}</td></tr>
                  <tr><td>adjustedBottomAdd</td><td>${adjustedBottomAdd.toFixed(1)}</td></tr>
                  <tr><td>scrollingDown</td><td>${scrollingDown}</td></tr>
                  <tr><td>threshold</td><td>${threshold.toFixed(1)}</td></tr>
                </table>
            `;
            drawDebugLine();
        }

        lastKnownScrollPosition = scrollTop;
    }

    function drawDebugLine() {
        if (!document.body) {
            return;
        }
        const id = 'mdbook-threshold-debug-line';
        const existingLine = document.getElementById(id);
        if (existingLine) {
            existingLine.remove();
        }
        const line = document.createElement('div');
        line.id = id;
        line.style.cssText = `
            position: fixed;
            top: ${threshold}px;
            left: 0;
            width: 100vw;
            height: 2px;
            background-color: red;
            z-index: 9999;
            pointer-events: none;
        `;
        document.body.appendChild(line);
    }

    function mdbookEnableThresholdDebug() {
        thresholdDebug = true;
        updateThreshold();
        drawDebugLine();
    }

    window.mdbookEnableThresholdDebug = mdbookEnableThresholdDebug;

    // Updates which headers in the sidebar should be expanded. If the current
    // header is inside a collapsed group, then it, and all its parents should
    // be expanded.
    function updateHeaderExpanded(currentA) {
        // Add expanded to all header-item li ancestors.
        let current = currentA.parentElement;
        while (current) {
            if (current.tagName === 'LI' && current.classList.contains('header-item')) {
                current.classList.add('expanded');
            }
            current = current.parentElement;
        }
    }

    // Updates which header is marked as the "current" header in the sidebar.
    // This is done with a virtual Y threshold, where headers at or below
    // that line will be considered the current one.
    function updateCurrentHeader() {
        if (!headers || !headers.length) {
            return;
        }

        // Reset the classes, which will be rebuilt below.
        const els = document.getElementsByClassName('current-header');
        for (const el of els) {
            el.classList.remove('current-header');
        }
        for (const toggle of headerToggles) {
            toggle.classList.remove('expanded');
        }

        // Find the last header that is above the threshold.
        let lastHeader = null;
        for (const header of headers) {
            const rect = header.getBoundingClientRect();
            if (rect.top <= threshold) {
                lastHeader = header;
            } else {
                break;
            }
        }
        if (lastHeader === null) {
            lastHeader = headers[0];
            const rect = lastHeader.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            if (rect.top >= windowHeight) {
                return;
            }
        }

        // Get the anchor in the summary.
        const href = '#' + lastHeader.id;
        const a = [...document.querySelectorAll('.header-in-summary')]
            .find(element => element.getAttribute('href') === href);
        if (!a) {
            return;
        }

        a.classList.add('current-header');

        updateHeaderExpanded(a);
    }

    // Updates which header is "current" based on the threshold line.
    function reloadCurrentHeader() {
        if (disableScroll) {
            return;
        }
        updateThreshold();
        updateCurrentHeader();
    }


    // When clicking on a header in the sidebar, this adjusts the threshold so
    // that it is located next to the header. This is so that header becomes
    // "current".
    function headerThresholdClick(event) {
        // See disableScroll description why this is done.
        disableScroll = true;
        setTimeout(() => {
            disableScroll = false;
        }, 100);
        // requestAnimationFrame is used to delay the update of the "current"
        // header until after the scroll is done, and the header is in the new
        // position.
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // Closest is needed because if it has child elements like <code>.
                const a = event.target.closest('a');
                const href = a.getAttribute('href');
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    threshold = targetElement.getBoundingClientRect().bottom;
                    updateCurrentHeader();
                }
            });
        });
    }

    // Takes the nodes from the given head and copies them over to the
    // destination, along with some filtering.
    function filterHeader(source, dest) {
        const clone = source.cloneNode(true);
        clone.querySelectorAll('mark').forEach(mark => {
            mark.replaceWith(...mark.childNodes);
        });
        dest.append(...clone.childNodes);
    }

    // Scans page for headers and adds them to the sidebar.
    document.addEventListener('DOMContentLoaded', function() {
        const activeSection = document.querySelector('#mdbook-sidebar .active');
        if (activeSection === null) {
            return;
        }

        const main = document.getElementsByTagName('main')[0];
        headers = Array.from(main.querySelectorAll('h2, h3, h4, h5, h6'))
            .filter(h => h.id !== '' && h.children.length && h.children[0].tagName === 'A');

        if (headers.length === 0) {
            return;
        }

        // Build a tree of headers in the sidebar.

        const stack = [];

        const firstLevel = parseInt(headers[0].tagName.charAt(1));
        for (let i = 1; i < firstLevel; i++) {
            const ol = document.createElement('ol');
            ol.classList.add('section');
            if (stack.length > 0) {
                stack[stack.length - 1].ol.appendChild(ol);
            }
            stack.push({level: i + 1, ol: ol});
        }

        // The level where it will start folding deeply nested headers.
        const foldLevel = 3;

        for (let i = 0; i < headers.length; i++) {
            const header = headers[i];
            const level = parseInt(header.tagName.charAt(1));

            const currentLevel = stack[stack.length - 1].level;
            if (level > currentLevel) {
                // Begin nesting to this level.
                for (let nextLevel = currentLevel + 1; nextLevel <= level; nextLevel++) {
                    const ol = document.createElement('ol');
                    ol.classList.add('section');
                    const last = stack[stack.length - 1];
                    const lastChild = last.ol.lastChild;
                    // Handle the case where jumping more than one nesting
                    // level, which doesn't have a list item to place this new
                    // list inside of.
                    if (lastChild) {
                        lastChild.appendChild(ol);
                    } else {
                        last.ol.appendChild(ol);
                    }
                    stack.push({level: nextLevel, ol: ol});
                }
            } else if (level < currentLevel) {
                while (stack.length > 1 && stack[stack.length - 1].level > level) {
                    stack.pop();
                }
            }

            const li = document.createElement('li');
            li.classList.add('header-item');
            li.classList.add('expanded');
            if (level < foldLevel) {
                li.classList.add('expanded');
            }
            const span = document.createElement('span');
            span.classList.add('chapter-link-wrapper');
            const a = document.createElement('a');
            span.appendChild(a);
            a.href = '#' + header.id;
            a.classList.add('header-in-summary');
            filterHeader(header.children[0], a);
            a.addEventListener('click', headerThresholdClick);
            const nextHeader = headers[i + 1];
            if (nextHeader !== undefined) {
                const nextLevel = parseInt(nextHeader.tagName.charAt(1));
                if (nextLevel > level && level >= foldLevel) {
                    const toggle = document.createElement('a');
                    toggle.classList.add('chapter-fold-toggle');
                    toggle.classList.add('header-toggle');
                    toggle.addEventListener('click', () => {
                        li.classList.toggle('expanded');
                    });
                    const toggleDiv = document.createElement('div');
                    toggleDiv.textContent = '❱';
                    toggle.appendChild(toggleDiv);
                    span.appendChild(toggle);
                    headerToggles.push(li);
                }
            }
            li.appendChild(span);

            const currentParent = stack[stack.length - 1];
            currentParent.ol.appendChild(li);
        }

        const onThisPage = document.createElement('div');
        onThisPage.classList.add('on-this-page');
        onThisPage.append(stack[0].ol);
        const activeItemSpan = activeSection.parentElement;
        activeItemSpan.after(onThisPage);
    });

    document.addEventListener('DOMContentLoaded', reloadCurrentHeader);
    document.addEventListener('scroll', reloadCurrentHeader, { passive: true });
})();

