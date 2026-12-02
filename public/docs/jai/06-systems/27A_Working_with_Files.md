---
title: 27A Working with Files
section: 系统编程
---

# 27 文件操作

文件操作是每种程序的常见需求。Jai 有一个 _File_ 模块来处理这些操作，因此在需要此功能的代码中，我们必须导入该模块（见下方代码中的 (1) 行）。还有以下模块：_File_Utilities_、_File_Async_ 和 _File_Watcher_  
由于操作系统差异，文件操作通常有 Windows 版本和 Unix 版本。

以下是一些最常见的操作示例：
## 27.1 基本文件操作
查看 *27.1_working_with_files.jai*:
```jai
#import "Basic";
#import "File";               // (1)

TESTFILE :: "assets/example.txt";

BLOCK_OF_TEXT :: #string DONE
The quick
   brown
fox
 jumps
over the
 lazy dog.
DONE

main :: () {
    make_directory_if_it_does_not_exist("assets");  // (2)
    // delete_directory("assets");

    // if file_exists(TESTFILE) {          // (3)
    //     assert(false, message="'%' in assets directory already exists.", TESTFILE);
    //     return;
    // }

    if write_entire_file(TESTFILE, BLOCK_OF_TEXT)   print("Filewrite success!\n"); // (4)
    else print("Error while writing file!\n");  
    // => Filewrite success!

    // text :=  read_entire_file(TESTFILE);            // (5)
    // text, success :=  read_entire_file(TESTFILE);            
    // if !success   return; 
    text, success := read_entire_file(TESTFILE);
    // assert(success);
    // assert(success, "Error. Cannot read file.\n" );   // (5B)
    if success {
        print("File successfully read.\n");
    } else {
        print("Error. Cannot read file.\n");
        exit(-1);
    }
    print("Contents of TESTFILE:\n\"%\"\n", text);

    file, success2 :=  file_open(TESTFILE, for_writing=true, keep_existing_content=true); // (6)
    if !success2 {
        print("Could not open file % for writing.\n", TESTFILE);
        return;
    }

    advance :=  file_length(file);    // (7)
    print("Length file is %\n", file_length(file));  // => Length file is 50
    file_set_position(file, advance); // (7B)

    success =  file_write(*file, "\nHello, \nSailor!\n"); // (8)
    if !success {
        print("Could not write to file %\n", TESTFILE);
        return;
    }

    file_close(*file); // (9)

    file, success =  file_open(TESTFILE);  // (10)
    if !success {
        print("Could not open file % for reading.\n", TESTFILE);
        return;
    }
    defer file_close(*file);  // (10B)

    length :=  file_length(file);
    buffer := cast(*u8) alloc(length);

    success =  file_read(file, buffer, length);  // (11)
    if !success {
        print("Could not read from %.\n", TESTFILE);
        return;
    }

    data2: string;           // (12)
    data2.data = buffer;
    data2.count = length;

    print("Contents is: %\n", data2);
    free(buffer);
}

/* After the end of the program the contents is:
Contents of TESTFILE:
"The quick
   brown
fox
 jumps
over the
 lazy dog.

Hello, 
Sailor!

"
*/
```

如果需要从代码中创建一个文件夹，可以像第(2)行那样操作。同样，你可以使用 `delete_directory` 来删除一个文件夹。  
要测试文件是否已经存在，可以使用 `file_exists`，如第(3)行所示。  
使用 `write_entire_file`（见第(4)行）将字符串写入文件，当文件不存在时会创建该文件。   
此过程还可以接受一个 `*builder`，其中 `builder` 是一个字符串构建器。  
`read_entire_file`（第(5)行）读取文件内容并将其返回为字符串。文件名也可以存储在变量中而不是常量中。
每当一个 proc 返回一个表示操作是否成功的 bool 变量时，你可以这样测试它：
* if success {  }
  else {  }
* if !success return;
* assert(success);

如果文件读取返回错误，程序会输出类似以下的信息：
```
无法打开文件 "assets/example.txt": 代码 2, 系统找不到指定的文件。
d:/Jai/The_Way_to_Jai/examples/27/27.1_working_with_files.jai:34,5: 断言失败： 
错误。无法读取文件。

堆栈跟踪：
c:/jai/modules/Preload.jai:350: default_assertion_failed
c:/jai/modules/Basic/module.jai:72: assert
d:/Jai/The_Way_to_Jai/examples/27/27.1_working_with_files.jai:34: main
触发了断点，但未连接调试器。
```

`file_open` 操作（第 6 行）具有以下签名：  
`file_open :: (name: string, for_writing := false, keep_existing_content := false, log_errors := true) -> File, bool`  
它的第一个返回值是 Windows 上的文件句柄或 Unix 上的文件指针，类型为 `File`（在 windows.jai / unix.jai 中定义）。  
如果我们想向文件中添加数据，必须首先知道其长度，然后将光标移动到文件的该位置：第 7 行及后续行。

在第 8 行，我们向文件中添加另一个字符串；确保在第 9 行在此写入磁盘后关闭文件。

**使用 defer 关闭文件**  
如果你打开一个文件，可以在成功检查后立即使用 `defer file_close(*file);`（如第 10B 行所示）。

然后我们在第 11 行读取整个内容回。
`file_read` 具有以下签名：  
`file_read :: (f: File, vdata: *void, bytes_to_read: s64) -> (success: bool, bytes_read: s64)`  
因此，我们首先定义一个 `buffer` 来读取数据。
在第 12 行，我们使用缓冲区数据构造一个字符串，然后打印它。

要重命名文件，使用 `file_move`，要删除文件使用 `file_delete`。  
在 _File_ 模块中搜索以上过程的其他变体。
## 27.2 处理 CSV 文件
在 assets/people.csv 中我们有一个 CSV 文本文件，其中包含 10 条人员记录。每条记录单独一行，与前后记录由换行符分隔。每条记录包含以下字段的数据，顺序如下：  
_Index,User Id,First Name,Last Name,Sex,Email,Phone,Date of birth,Job Title_  
通常这是 CSV 文件中的标题行。
这些数据字段在每行中由逗号 (,) 分隔，例如这里前 3 条记录如下：  
```
Index,User Id,First Name,Last Name,Sex,Email,Phone,Date of birth,Job Title
1,88F7B33d2bcf9f5,Shelby,Terrell,Male,elijah57@example.net,001-084-906-7849x73518,1945-10-26,Games developer
2,f90cD3E76f1A9b9,Phillip,Summers,Female,bethany14@example.com,214.112.6044x4913,1910-03-24,Phytotherapist
3,DbeAb8CcdfeFC2c,Kristine,Travis,Male,bthompson@example.com,277.609.7938,1992-07-02,Homeopath
```
(为了限制输出我们只包含 10 条人员记录，但这个数字并不重要，代码保持不变。)

我们的程序将读取 CSV 文件，并处理每条人员记录。它将提取字段并将这些数据放入 Person 结构体变量中。

见 *27.2_working_with_csv.jai*:
```jai
#import "Basic";
#import "String";
#import "File";               

CSVFILE :: "assets/people.csv";

Person :: struct {
    index: string;
    user_id: string;
    first_name: string;
    last_name: string;
    sex: string;
    email: string;
    phone: string;
    birth_date: string;
    job_title: string;
}

SOA :: struct(T: Type, count: int) {    
  #insert -> string {                   
    builder: String_Builder;           
    defer free_buffers(*builder);
    t_info := type_info(T);             
    for fields: t_info.members {        
      print_to_builder(*builder, "  %1: [%2] type_of(T.%1);\n", fields.name, count);  
    }
    result := builder_to_string(*builder);  
    return result;
  }
}

main :: () {
    data, success := read_entire_file(CSVFILE);    
    if !success {
        print("Error. Cannot open file %.\n", CSVFILE);
        exit(-1);
    }

    print("File % successfully read.\n", CSVFILE);

    lines: [..] string;
    _lines := split(data, "\n");
    for _lines {
        line := trim(it);
        array_add(*lines, line);
    }
    defer array_free(lines);

    persons: [..] Person;   // 数组的结构体
    defer array_free(persons);

    for lines {
        if it_index == 0    continue;  // 标题行 
        pers_info := split(it, ",");
        p := New(Person);
        defer free(p);
        p.index = pers_info[0];
        p.user_id = pers_info[1];
        p.first_name = pers_info[2];
        p.last_name = pers_info[3];
        p.sex = pers_info[4];
        p.email = pers_info[5];
        p.phone = pers_info[6];
        p.birth_date = pers_info[7];
        p.job_title = pers_info[8];
        array_add(*persons, p);
    }

    print("The persons array of structs is: \n");
    for persons     print("%\n", it);
    // => 看在 /* */ 之后

    // 转换为 SOA:
    soa_persons: SOA(Person, 10);       
    // 将数据从 persons (AOS) 转移到 soa_persons (SOA):
    for 0..persons.count - 1 {
        soa_persons.index[it] = persons[it].index;
        soa_persons.user_id[it] = persons[it].user_id;
        soa_persons.first_name[it] = persons[it].first_name;
        soa_persons.last_name[it] = persons[it].last_name;
        soa_persons.sex[it] = persons[it].sex;
        soa_persons.email[it] = persons[it].email;
        soa_persons.phone[it] = persons[it].phone;
        soa_persons.birth_date[it] = persons[it].birth_date;
        soa_persons.job_title[it] = persons[it].job_title;
    }
    print("\n");
    print("The soa_persons struct of arrays is: \n");
     // => 看在 /* */ 之后

    for i: 0..soa_persons.count-1 {    
        print("Person[%]: first_name= %, last_name= %, job_title= %\n", 
        soa_persons.index[i], soa_persons.first_name[i], soa_persons.last_name[i], soa_persons.job_title[i]);
    }  
}

/*
The persons array of structs is:
{index = "1"; user_id = "88F7B33d2bcf9f5"; first_name = "Shelby"; last_name = "Terrell"; sex = "Male"; email = "elijah57@example.net"; phone = "001-084-906-7849x73518"; birth_date = "1945-10-26"; job_title = "Games devel"; }
{index = "2"; user_id = "f90cD3E76f1A9b9"; first_name = "Phillip"; last_name = "Summers"; sex = "Female"; email = "bethany14@example.com"; phone = "214.112.6044x4913"; birth_date = "1910-03-24"; job_title = "Phytotherapi"; }
{index = "3"; user_id = "DbeAb8CcdfeFC2c"; first_name = "Kristine"; last_name = "Travis"; sex = "Male"; email "; }thompson@example.com"; phone = "277.609.7938"; birth_date = "1992-07-02"; job_title = "Homeopath
{index = "4"; user_id = "A31Bee3c201ef58"; first_name = "Yesenia"; last_name = "Martinez"; sex = "Male"; email = "kaitlinkaiser@example.com"; phone = "584.094.6111"; birth_date = "2017-08-03"; job_title = "Market researc"; }
{index = "5"; user_id = "1bA7A3dc874da3c"; first_name = "Lori"; last_name = "Todd"; sex = "Male"; email = "buchananmanuel@example.net"; phone = "689-207-3558x7233"; birth_date = "1938-12-01"; job_title = "Veterinary surg"; }
{index = "6"; user_id = "bfDD7CDEF5D865B"; first_name = "Erin"; last_name = "Day"; sex = "Male"; email = "tconner@example.org"; phone = "001-171-649-9856x5553"; birth_date = "2015-10-28"; job_title = "Waste management of"; }r
{index = "7"; user_id = "bE9EEf34cB72AF7"; first_name = "Katherine"; last_name = "Buck"; sex = "Female"; email = "conniecowan@example.com"; phone = "+1-773-151-6685x49162"; birth_date = "1989-01-22"; job_title = "Intelli"; }e analyst
{index = "8"; user_id = "2EFC6A4e77FaEaC"; first_name = "Ricardo"; last_name = "Hinton"; sex = "Male"; email = "wyattbishop@example.com"; phone = "001-447-699-7998x88612"; birth_date = "1924-03-26"; job_title = "Hydrogeo"; }st
{index = "9"; user_id = "baDcC4DeefD8dEB"; first_name = "Dave"; last_name = "Farrell"; sex = "Male"; email = ""; }ann@example.net"; phone = "603-428-2429x27392"; birth_date = "2018-10-06"; job_title = "Lawyer
{index = "10"; user_id = "8e4FB470FE19bF0"; first_name = "Isaiah"; last_name = "Downs"; sex = "Male"; email = "virginiaterrell@example.org"; phone = "+1-511-372-1544x8206"; birth_date = "1964-09-20"; job_title = ""Engineer"; }

The soa_persons struct of arrays is:
Person[1]: first_name= Shelby, last_name= Terrell, job_title= Games developer
Person[2]: first_name= Phillip, last_name= Summers, job_title= Phytotherapist
Person[3]: first_name= Kristine, last_name= Travis, job_title= Homeopath
Person[4]: first_name= Yesenia, last_name= Martinez, job_title= Market researcher
Person[5]: first_name= Lori, last_name= Todd, job_title= Veterinary surgeon
Person[6]: first_name= Erin, last_name= Day, job_title= Waste management officer
Person[7]: first_name= Katherine, last_name= Buck, job_title= Intelligence analyst
Person[8]: first_name= Ricardo, last_name= Hinton, job_title= Hydrogeologist
Person[9]: first_name= Dave, last_name= Farrell, job_title= Lawyer
Person[10]: first_name= Isaiah, last_name= Downs, job_title= "Engineer
*/
```

然后我们将每个 Person 结构体添加到一个动态数组 persons 中，这样我们现在有了一个结构体数组。

我们通过 § 26.10.2 中解释的技术，将此转换为 SOA（结构体数组）。
## 27.3 如何从一个文件夹复制一些文件到另一个文件夹
这非常容易做到，参见 *27.3_copy_files.jai*：  
```jai
#import "Basic";
#import "File_Utilities";

main :: () {
    base := "D:\\Jai\\testing";
    src_folder := tprint("%\\%", base, "foldera");
    dest_folder := tprint("%\\%", base, "folderb");
    files := string.["example.txt", "linked_list.jai", "people.csv"];
    for files {
		file_src := tprint("%/%", src_folder, it);
		file_dest := tprint("%/%", dest_folder, it);
		copy_file(file_src, file_dest);
    }
}
```

## 27.4 删除子文件夹
以下程序提供了一种递归删除特定名称目录的方法。

参见 *27.4_del_dirs.jai*:
```jai
#import "Basic";
#import "File";
#import "File_Utilities";

HELP :: "Usage: % [to-be-deleted_directory] [start_directory]\n
Start directory will be working directory if not set.\n";

main :: () {
    context.allocator = temp;
    args := get_command_line_arguments(); 
    if args.count <= 1 || args.count > 3 {
        print(HELP, args[0]);
        exit(1);
    }
    if args.count == 3 {
        set_working_directory(args[2]);
        print("Setting working directory to %\n",args[2]);
    }
    
    you_are_here := get_working_directory();   // (1)
    folder_to_delete := args[1];
    print("Working directory: %\nRemoving directories named '%'...\n", you_are_here, folder_to_delete);
    
    delete_proc :: (using info: *File_Visit_Info, folder_to_delete : string) {
        if short_name == folder_to_delete {
            success := delete_directory(full_name);
            if !success {
                print("Failed to delete directory %!\n", full_name);
                exit(-1);
            }
            descend_into_directory = false;
        }
    }
    complete := visit_files(you_are_here, true, folder_to_delete, delete_proc, visit_files = false, 
    visit_directories = true);
    
    if !complete {
        print("There was an error while traversing the directory tree! Oh no!\n");
        exit(-2);
    } else {
        print("Removed all directories named '%' from %!\n", folder_to_delete, you_are_here);
    }
}
```

`File_Visit_Info` 结构体以及 `visit_files` 过程在模块 *File_Utilities* 中定义。  
在行 (1) 中，我们使用 `get_working_directory()` 获取当前文件夹。  
`delete_proc` 是实际执行删除的过程，`visit_files` 将此过程作为第四个参数传递。  

以下是该程序的一些调用及其输出：  
```
D:\Jai\testing>deldirs
Usage: deldirs [to-be-deleted_directory] [start_directory]
Start directory will be working directory if not set.

D:\Jai\testing>deldirs .build
Working directory: D:\Jai\testing
Removing directories named '.build'...
Removed all directories named '.build' from D:\Jai\testing!
```
## 27.5 处理路径
查看 *27.5_paths.jai*:
```jai
#import "Basic";
#import "String";
#import "System";

main :: () {
    exe_path := get_path_of_running_executable();  // (1)
    print("exe path is: %\n", exe_path);
    // exe path is: D:/Jai/The_Way_to_Jai/examples/27/27.exe

    path := path_strip_filename(exe_path);         // (2)
    print("path is %\n", path);
    // => path is D:/Jai/The_Way_to_Jai/examples/27/

    set_working_directory(path);                   // (3)
}
```

获取编译后的可执行文件路径可以使用 _System_ 模块中的 `get_path_of_running_executable`（见行 (1)）。  
若仅保留路径，可以使用 _String_ 模块中的 `path_strip_filename`。该模块包含许多 `path` 相关函数，例如提取文件名或扩展名，以及一个用于检查是否为完整系统路径的函数 `is_absolute_path`。  
`set_working_directory`（行 (3)）来自 _Basic_ 模块，该模块也包含 `get_working_directory`。

*File_Utilities* 还包含各种用于处理路径的函数。

也可查看 jai/examples/beta_key_mailer 以获得更多关于如何处理文件的示例。