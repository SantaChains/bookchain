---
title: 23B 文档类型：使用结构体、#as 和多态展示继承
section: 进阶特性
---

# 23B 文档类型：使用结构体、#as 和多态展示继承
（示例取自 how_to\008_types.jai）

我们现在将结合之前的所有知识，构建一个类似面向对象的类型继承系统。

在下面的程序中，我们构造了一种数据结构的层次，其中包含一个类型标签，用于告知你正在处理哪种子类型。这个示例展示了相当多的类似面向对象的特性。

> 边界说明：Jai 本身没有内式子类型继承与虚函数。这里的"继承"是用结构体嵌入（`using #as base: Document`）把基类字段铺进派生结构体，再靠运行时 `type` 标签做向下转换；多态分发由过程或 `#as` 显式完成，不是编译器生成的虚表。

查看 *23B.1_documents.jai*:
```jai
#import "Basic";

Document :: struct {      // (1)
    type:     Type;       
    filename: string;    
}

Video_File :: struct {    // (2)
    using #as base: Document;  // (3)
    
    duration:           float;
    width, height:      int;
    frames_per_second:  u16;
    number_of_channels: u8;
}

Audio_File :: struct {      // (4)
    using #as base: Document;  
     
    duration:      float;
    sampling_rate: u32;
}

Executable_File :: struct {     // (5)
        using #as base: Document;

        base.type = Executable_File;  // (5B)
        is_a_rootkit := false;
}

report :: (d: Document) {       // (6)
    print("Document type %, filename '%'.\n", d.type, d.filename);
}

full_report :: (doc: *Document) {  // (7)
    if doc.type == {
        case Video_File;
        vid := cast(*Video_File) doc;
        print("'%' is a video, % seconds long. Its resolution is %x%, % channels, and it runs at % frames per second.\n",
                vid.filename, vid.duration, vid.width, vid.height, vid.number_of_channels, vid.frames_per_second);
        case Audio_File;
        aud := cast(*Audio_File) doc;
        print("'%' is an audio, % seconds long, sampled at % Hz.\n", 
                aud.filename, aud.duration, aud.sampling_rate);
        case;
        print("Error: Document of invalid type!\n");
    }
}

make_document :: ($T: Type, name: string) -> T {  // (8) 
    doc: T;
    doc.type     = T;
    doc.filename = name;
    return doc;
}

heap_document :: ($T: Type, name: string) -> *T { //  (11) 
    doc: *T = alloc(size_of(T));  
    doc.type     = T;
    doc.filename = name;
    return doc;
}

main :: () {
    v: Video_File;
    v.type              = Video_File;
    v.filename          = "im_on_a_boat.fmv";
    v.frames_per_second = 30;
    
    a: Audio_File;
    a.type          = Audio_File;
    a.filename      = "i_threw_it_on_the_ground.wav";
    a.sampling_rate = 44100;

    report(v); // => Document type Video_File, filename 'im_on_a_boat.fmv'.
    report(a); // => Document type Audio_File, filename 'i_threw_it_on_the_ground.wav'.

    vid := make_document(Video_File, "always_be_closing.mp4");        // (9)
    aud := make_document(Audio_File, "apple_pie_from_scratch.wav");   // (10)

    report(vid); // => Document type Video_File, filename 'always_be_closing.mp4'.
    report(aud); // => Document type Audio_File, filename 'apple_pie_from_scratch.wav'.

    heap_vid := heap_document(Video_File, "blow_up_the_moon.mp4"); //  (12)
    heap_aud := heap_document(Audio_File, "some_summers_they_drop_like_flys.wav");

    defer free(heap_vid);   // (13)
    defer free(heap_aud);

    report(heap_vid.*); // (14) => Document type Video_File, filename 'blow_up_the_moon.mp4'.
    report(heap_aud.*); // => Document type Audio_File, filename 'some_summers_they_drop_like_flys.wav'.

    heap_vid.width  = 800;
    heap_vid.height = 600;
    heap_vid.number_of_channels = 4;
    heap_vid.duration = 133.3;
    heap_vid.frames_per_second = 30;
    full_report(heap_vid);
    // => 'blow_up_the_moon.mp4' is a video, 133.300003 seconds long. 
    // Its resolution is 800x600, 4 channels, and it runs at 30 frames per second.

    heap_aud.duration = 192.5;
    heap_aud.sampling_rate = 44100;
    full_report(heap_aud);
    // => 'some_summers_they_drop_like_flys.wav' is an audio, 192.5 seconds long, 
    // sampled at 44100 Hz.

    exe: Executable_File;
    exe.is_a_rootkit = true;
    report(exe); 
    // => Document type Executable_File, filename ''.
}
```
在第(1)行，我们声明了`Document`结构体。它是基础类型：其他事物都是某种文档。`type`字段让我们知道我们正在处理哪种Document。`filename`字段是所有Document共有的。

`Video_File`是第一个专门化的文档。它从第(3)行开始：`using #as base: Document;`

基础类型Document在我们结构体的开头声明，这使得查找变得容易。`using`（参见§ 12.7）将Document中的名称引入，以便像它们是Video_File的成员一样使用。#as（参见§ 12.8）意味着我们可以将Video_File隐式转换为Document。
第(4)行展示了另一个名为`Audio_File`的Document类型结构体。

在第(6)行，我们有一个名为`report`的过程，其参数是一个Document。
在`main`中，我们创建了Video_File v和Audio_File a实例，并将它们作为参数调用report。这是允许的，因为#as使得它们可以自动转换为Document。

第(7)行的`make_document`是一个多态过程（参见§ 22），它接受类型为T的某个对象并返回T，在外观上似乎是一个Document，因为它需要type和filename成员。
我们在第(9)和(10)行调用它，首先用于类型Video_File，然后用于类型Audio_File。为这些类型编译了两个专门化的过程。它们返回与传入类型相同的Document。
请注意，这些实例是在栈上创建的。`report`知道如何处理它们，如后续行所示。

接下来我们在第(11)行创建一个名为`heap_document`的过程，它接受类型为T的某个对象，并返回指向适当类型的堆分配Document的指针。我们知道它是堆分配的，因为`alloc`返回给我们一个指向堆上连续字节序列的指针。
从第(12)行开始，我们在堆上构建两个Document。请注意，我们现在必须在第(13)行释放它们的内存。
我们仍然可以对它们调用`report`，但现在必须将解引用后的指针作为参数传递。

在第(7)行，我们展示了更完整的 `full_report` 过程，它接受一个 *Document。它是一个指针，但可以直接访问其字段（无需显式解引用）。在其中，我们使用 if-case 结构，以便报告专门化的文档信息。

第(5)行定义了一个Executable_File文档类型。它表明基础类型可以在结构体本身中设置为默认值（它在结构体的初始化器中发生，这里类似于递归定义），因此我们不需要在过程中外部设置这个值。