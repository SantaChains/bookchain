---
title: 34A Other useful modules
section: 模块与生态
---

# 34 其他有用的模块。
## 34.1 排序
这由 _Sort_ 模块覆盖，该模块包含冒泡排序和快速排序的实现。
我们在程序 30.11_using_notes.jai - § 30.12 中已经使用了冒泡排序  
此处我们提供一个使用这些函数的简单示例。

参见 *34.1_sorting.jai*:
```jai
#import "Basic";
#import "Sort";
#import "String";

main :: () {
    arrf := float.[8, 108, 42, 5, 3.14, 17, -5, -272];
    arrs := string.["the", "quick", "brown", "fox", "jumped", "over", "the", "lazy", "dog"];

    quick_sort(arrf, compare_floats);
    print("arrf quick-sorted is %\n", arrf); 
    // => [-272, -5, 3.14, 5, 8, 17, 42, 108]

    quick_sort(arrs, compare_strings);
    print("arrs quick-sorted is %\n", arrs); 
    // => arrs quick-sorted is ["brown", "dog", "fox", 
    // "jumped", "lazy", "over", "quick", "the", "the"]

    arrf1 := float.[8, 108, 42, 5, 3.14, 17, -5, -272];
    arrs1 := string.["the", "quick", "brown", "fox", "jumped", "over", "the", "lazy", "dog"];

    bubble_sort(arrf1, compare_floats);
    print("arrf1 bubble-sorted is %\n", arrf1); 
    // => [-272, -5, 3.14, 5, 8, 17, 42, 108]

    bubble_sort(arrs1, compare);
    print("arrs1 bubble-sorted is %\n", arrs1); 
    // => ["brown", "dog", "fox", "jumped", "lazy", "over", "quick", "the", "the"]
}
```

两种排序过程都需要一个第二个参数。这是一个指定如何比较给定类型两个值的函数。`compare` 函数来自 _String_ 模块
quick_sort 也在 how_to/460 中使用。
还有 *Intro_Sort* 模块，它使用插入排序算法。
## 34.2 Hash_Table 模块
这是一个非常有用的数据结构，大多数语言都实现了，Jai 也不例外。哈希表（有时也称为哈希映射）是一种实现关联数组抽象数据类型的结构。它是一种可以将键映射到值的结构。  
哈希表让我们实现诸如电话簿或字典之类的东西；在其中，我们存储值（如单词“lamp”的字典定义）与其键（单词“lamp”本身）之间的关联。我们可以使用哈希表根据其唯一的键来存储、检索和删除数据。  
哈希表使用一个 _哈希_ 函数来计算一个索引，也称为哈希码，进入一个桶或槽的数组中，从而找到相关的值。
（如需更多信息，请参见：[https://en.wikipedia.org/wiki/Hash_table]）

查看 *34.2_hash_table.jai*:
```jai
#import "Basic";
#import "Hash_Table";

main :: () {
    table := New(Table(string, string));            // (1)

    table_add(table, "John Smith" , "521-8976" );   // (2)
    table_add(table, "Lisa Smith" , "521-1234" );
    table_add(table, "Sandra Dee" , "521-9655" );

    lookup := "Lisa Smith";
    telnr, success := table_find(table, lookup);
    if success print("The telnr of % is %\n", lookup, telnr);
    else print("The telnr of % was not found\n", lookup);
    // The telnr of Lisa Smith is 521-1234

    lookup = "Jane Doe";
    telnr, success = table_find(table, lookup);
    if success print("The telnr of % is %\n", lookup, telnr);
    else print("The telnr of % was not found\n", lookup);
    // The telnr of Jane Doe was not found

    for table {                                     // (3)
        key, value := it_index, it;
        print("key is % and value is %\n", key, value);
    }
    print("\n");
    /*
    key is Sandra Dee and value is 521-9655
    key is John Smith and value is 521-8976
    key is Lisa Smith and value is 521-1234
    */

    del := "Lisa Smith";
    table_remove(table, del);                   // (4)
    for table {                                     
        key, value := it_index, it;
        print("key is % and value is %\n", key, value);
    }
    /*
    key is Sandra Dee and value is 521-9655
    key is John Smith and value is 521-8976
    */
}
```

一个新的哈希表在堆上创建，如代码行 (1) 所示。使用 `table_add` 过程添加键值对，使用 `table_remove` 过程删除一对键值。  
你可以使用 for 循环遍历哈希表，如代码行 (3) 所示。  
如需更详细的信息，请查看模块中的示例以及示例文件夹中的示例。
## 34.3 Pool 模块
此模块提供一个内存分配器，用于在堆上快速分配许多不同大小的内存块（包括更大的大小，默认大小为64Kb），当你知道所有这些块的生命周期大致相同时。当你需要内存时从池中分配，当程序不再需要内存时一次性释放整个池。Pool 给你一个非常快速分配的内存区域，适合长期使用且拥有明确定义的所有权。
### 34.3.1 使用一个池  
以下示例展示了如何使用一个池：  
参见 *34.3_pool.jai*:
```jai
#import "Basic";
#import "Pool";

main :: () {
    pool: Pool;
    memory := get(*pool, 64);        // (1)

    context.allocator.proc = pool_allocator_proc;   // (2)
    context.allocator.data = *pool;
    memory = alloc(64);
    // 在当前上下文中使用池 ...

    pool1: Pool;
    new_context := context;          // (3)
    new_context.allocator.proc = pool_allocator_proc;
    new_context.allocator.data = *pool1;
    set_allocators(*pool1);
    push_context new_context {       // (4)
        // 这里所有的代码都使用 pool1 的池分配器！
        // ...
        print("pool1 memblock size % bytes.\n", pool1.memblock_size);
        print("Before allocation:\n");
        print("pool1 has % bytes left.\n", pool1.bytes_left);
        print("pool1 contains now % bytes.\n", pool.memblock_size - pool1.bytes_left);
        print("\n");
        // ...
        memory = alloc(256);
        print("After allocation:\n");
        print("pool1 has % bytes left.\n", pool1.bytes_left);
        print("pool1 contains now % bytes.\n", pool.memblock_size - pool1.bytes_left);
        print("\n");
    }
    release(*pool1);               // (5)
    print("After release:\n");
    print("pool1 has % bytes left.\n", pool1.bytes_left);
    print("pool1 contains now % bytes.\n", pool.memblock_size - pool1.bytes_left);
    print("\n");

    print("pool memblock size % bytes.\n", pool.memblock_size);
    print("pool has % bytes left.\n", pool.bytes_left);
    print("pool contains now % bytes.\n", pool.memblock_size - pool.bytes_left);
//    reset(*pool);                   // (6)
    release(*pool); 
}

/*
pool1 memblock size 65536 bytes.
Before allocation:
pool1 has 0 bytes left.
pool1 contains now 65536 bytes.

After allocation:
pool1 has 65272 bytes left.
pool1 contains now 264 bytes.

After release:
pool1 has 0 bytes left.
pool1 contains now 65536 bytes.

pool memblock size 65536 bytes.
pool has 65400 bytes left.
pool contains now 136 bytes.
*/
```

你可以像第(1)行那样直接使用声明的池，通过 `get` 过程，这里在当前上下文中分配了64字节。  
你也可以像第(2)行及之后那样显式操作，将 `pool_allocator_proc` 和 `*pool` 赋值给上下文。然后 `memory` 只需要指定要分配的字节数。  
第(3)行及之后展示了如何在新的独立上下文中使用一个池。`set_allocators` 初始化池以使用 `context.allocator`。然后在第(4)行 `push_context` 声明的块中的所有代码都将使用池分配器。  

`pool.memblock_size` ：是池的内存块大小（默认为64 Kb）  
`pool1.bytes_left` ：是当前块中的空闲空间数量，

`release(*pool);` 会释放池分配的所有内存，并将其返回给操作系统。  
你也可以在实际释放之前调用 `reset(*pool);`（如第(6)行所示）：这会使池将所有内存视为可重用的空闲内存。但它不会将内存返回给操作系统，因此未来的分配会更快。如果你设置了 `pool.overwrite_memory`，池会在此时将内存清零为 STAMP。单独调用 `release` 会先调用 `reset`，然后再将内存返回给操作系统。
在分配之前和释放之后，你会看到一个有些令人误解的信息：  
`pool1 has 0 bytes left.  
pool1 contains now 65536 bytes.`  
实际上重置/初始状态确实是 bytes_left = 0，因为此时还没有分配任何内存。所以当你进行分配时，它会发现剩余字节数为 0，于是会分配一个新的 memblock_sized 块。
### 34.3.2 在池中分配结构体 
要使用 Pool 分配器时使用 New，使用 allocator 作为 New 的第二个参数，并将其设置为一个 Pool 实例，如以下示例（见行 (1))：

参见 *34.4_struct_pool.jai*:
```jai
#import "Basic";
#import "Pool";

Person :: struct {
    name            : string;
    age             : int;
}

pool: Pool;

main :: () {
    set_allocators(*pool);
    palloc: Allocator;
    palloc.proc = pool_allocator_proc;
    palloc.data = *pool;

    bob := New(Person, allocator = palloc);            // (1)
    bob.name = "Robert";           
    bob.age = 42;

    print("pool has % bytes left.\n", pool.bytes_left);
    // => pool has 65504 bytes left
    release(*pool);
    print("pool has % bytes left.\n", pool.bytes_left);
}
```

### 34.3.3 使用宏与池 
以下是一个示例（取自 Jai Wiki 网站），展示了如何在宏中使用池。  
参见 *34.5_macro_pool.jai*:
```jai
#import "Basic";
#import "Pool";

use_pool :: (code: Code) #expand {
    pool: Pool;
    set_allocators(*pool);
    push_allocator(pool_allocator_proc, *pool);
    #insert code;
    release(*pool);
}

main :: () {
    x: string; // (1) 
    use_pool( #code {
        // your code here
        x = "some allocated data";
    } );
    print(x); // => some allocated data
}
```

行 (1) 定义了一个需要超出池生命周期的变量。 
池本身仅在宏 `use_pool` 中使用。

### 34.3.4 使用扁平池
相比模块 _Pool_，*Flat_Pool* 模块提供了更简单的替代方案，可能具有更好的性能特性。

以下是一个简单的使用示例，参见 *34.6_flat_pool.jai*:
```jai
#import "Basic";
#import "Flat_Pool";

pool: Flat_Pool;

Thing :: struct {
    name := "A Thing";
    value := 42.0;
}

main :: () {
    memory := cast(*u8) get(*pool, 100);  // (1)
    for 0..99 memory[it] = xx it;

    fpalloc: Allocator;
    fpalloc.proc = flat_pool_allocator_proc;    // (2)
    fpalloc.data = *pool;
    thing := New(Thing, allocator = fpalloc);   // (3)
    print("'thing' is: %\n", <<thing);
    // => 'thing' is: {"A Thing", 42}

    reset(*pool, overwrite_memory=true);        // (4)
    print("(2) 'thing' is: %\n", <<thing);      // (5)
    // =>  'thing' is: {"", -107374176}         

    fini(*pool);                                // (6)
}
    
```

在行 (1) 中，我们使用 `get` 分配了 100 字节的内存。我们在行 (3) 中使用扁平池分配器（在行 (2) 中定义）创建了一个新的结构体 Thing。行 (5) 打印出垃圾数据，因为结构体的内存在行 (4) 中被覆盖了。要释放内存，使用 `fini`，如行 (6) 所示。但不需要在程序结束时执行此操作：内存无论如何都会被释放给操作系统。
## 34.4 Mail 模块
这个单文件模块包含所有你需要从 SMTP 服务器发送纯文本或 HTML 邮件的功能，可选抄送（CC）、密送（BCC）和附件。
（它内部使用了 _Curl_ 模块，该模块还包含下载文件和 FTP 的示例）  
以下是一个简单的可运行示例，展示了如何发送一封邮件：  

参见 *34.7_mailing.jai*:
```jai
#import "Basic";
Mail :: #import "Mail";

USERNAME :: "put_username_here";
PASSWORD :: "put_password_here";

SMTP_HOST :: "name_of_smtp_host";
SMTP_PORT :: "port_number, usually 587";

FROM_EMAIL :: "sender_address";
EMAIL_SUBJECT :: "Testing email!";

EMAIL_BODY :: #string DONE
This is the body of the mail:
This is the message:

    %1

Best regards,
DONE


send_an_email :: (address: string, key: string) -> bool {
    body := sprint(EMAIL_BODY, key);
    defer free(body);

    smtp : Mail.Mail_Server;

    smtp.host       = SMTP_HOST;
    smtp.port       = SMTP_PORT;
    smtp.enable_ssl = true;
    smtp.username   = USERNAME;
    smtp.password   = PASSWORD;

    m : Mail.Mail_Message;

    addresses: [..] string;
    array_add(*addresses, address);
    
    m.from        = FROM_EMAIL;
    m.to          = addresses;
    m.subject     = EMAIL_SUBJECT;
    m.body        = body;
    m.html        = false;

    result := Mail.mail_send(smtp, m);
    return result;
}

main :: () {
    email := "to_email_address";
    key := "THE KEY";
    success := send_an_email(email, key);
    if success  print ("Email sent!");
}
```

不要忘记在 Windows 上将 `libcurl.dll` 和 `libcurl.lib`（或其他操作系统上的等效文件）放在与 `mailing.exe` 相同的文件夹中。

运行该可执行文件后输出如下：
```
D:\Jai\testing>mailing.exe
Email sent!
```
几秒钟后，收件人将会在他的邮箱中收到这封邮件。

你可以在 *jai/examples/beta_key_mailer* 中找到一个更复杂的示例。