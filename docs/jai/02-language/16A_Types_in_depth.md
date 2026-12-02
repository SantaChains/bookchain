---
title: 16A 类型深入
section: 语言基础
---

# 第16章 - 类型深入

我们之前在§ 9中讨论过类型。  
在编译期，Jai 会推导出所有变量和其他代码对象的所有类型信息。  
这些信息随后可以在编译期进行元编程使用（参见§ 26）。

在本章中，我们将看到哪些内置模块中的数据结构用于此处理。其中大部分都定义在模块 _Preload_ 中。

> 要深入了解类型推断的工作原理，请阅读编译器 how_to/ 文件夹中的 090_how_typechecking_works 文章，该文章写得非常出色。

## 16.1 Any、.type 和 .type.type 的定义  
我们在§ 9.5中遇到了 Any 类型，它定义如下（参见模块 _Preload_）：  

```jai
Any_Struct :: struct {  
    type: *Type_Info;
    value_pointer: *void;
}
```

它是一个包含两个值的结构体：  
- **type** 信息，这是一个指向 Type_Info 结构体的指针，其中包含有关所赋值类型的特定详细信息（如果你要求的话）；  
- 以及 **value_pointer** 指针指向值，其类型为 *void，因为我们不知道值的类型，这就是为什么它是 Any 的原因。  
在§ 9.5中我们看到它的大小是16字节（在64位系统上）。现在我们知道了原因：它包含两个指针，每个指针大小为8字节。  
要提取值，首先需要将 value_pointer 指针转换为正确类型的指针，然后解引用该指针。  
Any 是一种类型安全的 void 指针版本。  
以下是提取 Any 变量信息的一些方法：  

查看 *16.1_Any_type.jai*:
```jai
#import "Basic";

main :: () {
    x: Any = 3.0; 
    print("x contains this float: %\n", (cast(*float) x.value_pointer).*); // (0A)
    // => x contains this float: 3
    x = "foo";
    print("now x contains this string: %\n", (cast(*string) x.value_pointer).*); // (0B)
    // => now x contains this string: foo

    n: s32 = 5;
    a: Any = n;
    print("a's Type_Info is: %\n", a.type.*); // (1) => a's Type_Info is: {INTEGER, 4}
    print("a's type is: %\n", a.type.type); // => a's type is: INTEGER
    print("a's value_pointer is: %\n", a.value_pointer); // => c3_2d9c_f844
    print("The value inside a's value_pointer is: %\n", (cast(*s32) a.value_pointer).*);  // (0C)
    // => The value inside a's value_pointer is: 5

    if  a.type.type == {        // (2)
        case Type_Info_Tag.FLOAT;     print("a is a float\n");
        case Type_Info_Tag.INTEGER;   print("a is an int\n"); // => a is an int
    }
}
```
如（1）行及之后所示，如果 a 是 Any 类型的变量，那么 Any 中存储的类型是：  
`a.type.*`，例如：{INTEGER, 4} 或 {STRUCT, 48}  
`a.type.type` 会给你类型，如 INTEGER 或 STRUCT；这是从 Type_Info_Tag 中的成员值。  
如果 Type1 是 Any 中包含的变量的类型，那么：  
`(cast(*Type1) a.value_pointer).*` 会给你它包含的值（0A-C）。

我们可以使用 if/else 或 if/case 来测试 a.type.type，如（2）行所示。  
但 Type_Info 是什么？
## 16.2 类型信息和类型信息标签
`Type_Info` 包含程序中所有类型的相关元数据，而不仅仅是 Any! 它可以被转换为更具体的结构体以获取更多信息。
这是它的定义：

```jai
Type_Info :: struct {
    type:           Type_Info_Tag; 
    runtime_size:   s64;
}
```

`type` 字段的类型是 `Type_Info_Tag`，第二个字段是字节数。

`Type_Info_Tag` 本身是一个枚举，基本上列举了所有支持的类型类别：

```jai
Type_Info_Tag :: enum u32 {
    INTEGER              :: 0;
    FLOAT                :: 1;
    BOOL                 :: 2;
    STRING               :: 3;
    POINTER              :: 4;
    PROCEDURE            :: 5;
    VOID                 :: 6;
    STRUCT               :: 7;
    ARRAY                :: 8;
    OVERLOAD_SET         :: 9;
    ANY                  :: 10;
    ENUM                 :: 11;
    POLYMORPHIC_VARIABLE :: 12;
    TYPE                 :: 13;
    CODE                 :: 14;
//    UNARY_DEREFERENCE :: 15;
//    UNARY_LITERAL :: 16;
    VARIANT              :: 18;
}
```
它字面列举了 Jai 中可能出现的所有类型。  
对于几乎所有类型，都有一个结构体包含 Type_Info 结构体，以及该类型的一些其他有用信息，例如整数是否为有符号类型。以下是一个示例：

```jai
Type_Info_Integer :: struct {
    using #as info: Type_Info;
    signed: bool;
}
```
## 16.3 type_info() 函数

参见 *16.2_type_info_proc.jai*:
```jai
#import "Basic";
#import "Math";

main :: () {
    // type_info():
    typ1 := type_info(float64).*; // (3)
    print("float64 的类型信息是 %\n", typ1); // => float64 的类型信息是 {{FLOAT, 8}}
    print("typ1 的类型是 %\n", typ1.type); // => typ1 的类型是 FLOAT
   
    print("%", type_info(Any).type); // => ANY

    // 变量也可以包含复合类型:
    var := Vector3;             // (1)
    print("var 的值是 %, 并且类型是 %\n", var, type_of(var)); 
    // => var 的值是 Vector3 并且类型是 Type

    ti := type_info(Vector3);      // (2)
    print("ti 的类型是: %\n", type_of(ti)); // => ti 的类型是: *Type_Info_Struct
    for member: ti.members      print("% - ", member.name);       // (2B)
    // => x - y - z - xy - yz - component -

    print("\n");
    z_info :=  get_field(type_info(Vector3), "z");   // (3)
    print("z 的 Type_Info_Struct_Member 是 %\n", z_info.*);
    // => z 的 Type_Info_Struct_Member 是 {name = "z"; 
    // type = 7ff7_1e05_1b18; offset_in_bytes = 8; flags = 0; notes = []; offset_into_constant_storage = 0; }

    typ2 := type_info(Vector3).*;      // (4)
    print("Vector3 的类型信息是 %\n", typ2); // => 
    // => Vector3 的类型信息是 {info = {STRUCT, 12}; name = "Vector3"; 
    // specified_parameters = []; members = [{name = "x"; type = 7ff6_21db_41b0; offset_in_bytes = 0; 
    // flags = 0; notes = []; offset_into_constant_storage = 0; }, 
    // {name = "y"; type = 7ff6_21db_41b0; offset_in_bytes = 4; flags = 0; notes = []; 
    // offset_into_constant_storage = 0; }, 
    // {name = "z"; type = 7ff6_21db_41b0; offset_in_bytes = 8; flags = 0; notes = []; 
    // offset_into_constant_storage = 0; }]; status_flags = 0; nontextual_flags = 0; 
    // textual_flags = 0; polymorph_source_struct = null; initializer = null; 
    // constant_storage.count = 0; constant_storage.data = null; }
    print("typ2 的类型是 %\n", typ2.type); // => typ2 的类型是 STRUCT
    tis := (cast(*Type_Info_Struct) Vector3).*;   // (5)
    print("从 tis 获取的信息是 %\n", tis);
    // => 从 tis 获取的信息是 {info = {STRUCT, 12}; name = "Vector3"; ...
}
```

还有一个 `type_info()` 函数：它的参数必须是一个类型，它返回一个 *Type_Info。通过它你可以访问所有特定的类型信息，来自相应的 Type_Info_ 结构体。我们已经在 § 15.5 中使用过它了。  
`type_info(Any).type` 是 .ANY。

让我们深入研究类型 Vector3 的类型信息，它定义在模块 _Math_ 中，查找其定义，查看第 (1) 行。  
在第 (2) 行中，我们对 Vector3 调用 `type_info()`。这个变量 `ti` 的 `type_of()` 是一个 `*Type_Info_Struct`。在第 2B 行中，我们使用一个 for 循环遍历 `members` 中包含的结构体字段（我们可以这样做，因为 members 是一个数组，我们可以对数组进行 for 循环（参见 § 18.2）。  

`get_field` 函数（参见第 (3) 行）可以为你提供指定字段的详细信息。  
它在用于结构体时特别有用。
类型信息通常在多态过程（见第22节）中用于测试$T参数的类型。如果你在任何 Type1 上调用 `type_info(Type1).*`，它将为你提供该类型的所有信息，这可能相当多（见第4行及后续）。  
对于结构体，可以通过显式执行  
`(cast(*Type_Info_Struct) Vector3).*` 获取相同的信息，如第5行所示。
## 16.4 其他有用的查看类型信息的方法

## 16.4.1 检查枚举是否为 #specified
Type_Info_Enum 中的字段 `enum_type_flags` 可以提供关于枚举的更多信息，例如：标志 SPECIFIED 可以告诉你该枚举是否被指定（参见 § 13.4），见第（5）行及后续。

参见 *16.3_enum_specified.jai*：

```jai
#import "Basic";
#import "Math";

Direction :: enum {
    NORTH;      
    SOUTH;      
    EAST;      
    WEST;         
}

Operating_Systems :: enum u16 #specified {
        VMS      :: 1;
        ATT_UNIX :: 2;
        WINDOWS  :: 3;
        GNU_SLASH_LINUX :: 4;
}

main :: () {
    info := type_info(Direction); // (5) 这是一个 *Type_Info_Enum
    print("enum '%' 是 ", info.name); // => enum 'Direction' 是
    if info.enum_type_flags & .SPECIFIED    print("指定的。\n");
    else print("*未* 指定。\n");       // => *未* 指定。
    
    info = type_info(Operating_Systems); 
    print("enum '%' 是 ", info.name); // => enum 'Operating_Systems' 是 .
    if info.enum_type_flags & .SPECIFIED    print("指定的。\n"); // => 指定的
    else print("*未* 指定。\n");
}
```
## 16.4.2 检查一个结构体是否是另一个结构体的子类
这实际上检查一个结构体是否是另一个结构体的子类。
在 § 12.8 中我们介绍了 `using #as` 子句，它允许定义一个结构体作为另一个结构体的子类，所以在程序 _12.6_#using_as.jai_ 中 Employee 是 Person 的子类。

查看 *16.4_check_#as.jai*:
```jai
#import "Basic";
#import "Math";

Thing1 :: struct {
    using #as v: Vector3;
    name: string;
}

Other :: struct {
    y:           float;
    temperature: float64;
    time:        Apollo_Time;
    x:           float;
}

uses_vector3_with_as :: (T: Type) -> bool {    // (6)
    ti := cast(*Type_Info) T;
    if ti.type != .STRUCT return false;

    tis := cast(*Type_Info_Struct) ti;
    for tis.members {
        if !(it.flags & .AS)             continue;
        if it.type != type_info(Vector3) continue;
        // 我们找到了一个相关成员!
        return true;
    }
    return false;
}

main :: () {
    // 检查一个结构体是否使用 #as 与 Vector3
    print("Other uses #as with Vector3: %\n", uses_vector3_with_as(Other));   
    // => "Other uses #as with Vector3: false 
    print("Thing1 uses #as with Vector3: %\n", uses_vector3_with_as(Thing1)); 
    // => Thing1 uses #as with Vector3: true
}
```

过程 `uses_vector3_with_as` 从第 (6) 行开始展示如何使用反射信息检测这一点。我们在第 (7) 行对满足要求的结构体类型 Thing1 和不满足要求的结构体 Other 进行测试。

前面的代码展示了我们如何自己实现这一点，但这种方法已被证明非常有用，因此模块 _Compiler_ 提供了一个名为 `is_subclass_of` 的过程，用于测试这一点。让我们使用 12.6 示例中的结构体：

查看 *16.5_is_subclass_of*:

```jai
#import "Basic";
#import "Compiler";

Person :: struct {
    name: string;
}

Patient :: struct {     // (1)
    using as: Person;
    disease: string;   
}

Employee :: struct {    // (2)
    using #as p: Person;
    profession: string;
}

main :: () {
    pat1: Patient;  
    pat1.name = "Johnson"; 
   
    emp1: Employee;
    emp1.name = "Gates";
    emp1.profession = "software engineer";
    print("%\n", emp1); // => {{"Gates"}, "software engineer"}

    p1: Person;
    p1 = emp1;
    print("%\n", p1); // => {"Gates"}

    // 测试 Employee 是否是 Person 的子类:
    tie := cast(*Type_Info) type_info(Employee);  // (3)
    if is_subclass_of(tie, "Person") {
        print("Employee is a subclass of Person\n");
    } else {
         print("Employee is NOT a subclass of Person\n"); 
    }

    // 测试 Patient 是否是 Person 的子类:
    tip := cast(*Type_Info) type_info(Patient);
    if is_subclass_of(tip, "Person") {
        print("Patient is a subclass of Person\n");
    } else {
        print("Patient is NOT a subclass of Person\n");  
    }
}

/*
Employee is a subclass of Person
Patient is NOT a subclass of Person
*/
```

如果我们执行 `tis := cast(*Type_Info) type_info(Subclass);`  
那么我们可以使用 `is_subclass_of(tis, "Person")` 来检查这一点。
这也可以用于 § 23B 中定义的结构体层次。
## 16.4.3 运行时可获取的类型信息  
编译器提供的大部分 Type_Info 信息在运行时也是可用的，因为编译器默认会将这些数据烘焙到你的可执行文件中。具体来说，这包括你程序调用 type_info() 的类型，或者任何引用到这些类型的类型，递归地。例如，`print` 过程使用这种运行时类型信息来完成其工作。  

在某些情况下，你可能不需要所有这些类型信息，以及/或希望减少可执行文件的大小。有一些指令可以帮助你实现这一点：  
* **#type_info_none** ：带有该指令的结构体将不包含运行时类型信息，例如：`NoThing :: struct #type_info_none { ... }`  
* **#type_info_procedures_are_void_pointers** ：在带有该指令的结构体中，过程不会在运行时保留其信息。  

同样的效果也可以通过编译器标志来实现，例如：  
```jai
#run compiler_set_type_info_flags(NoThing, .NO_TYPE_INFO);
#run compiler_set_type_info_flags(Bundle_B, .PROCEDURES_ARE_VOID_POINTERS);
```  

这样你就不需要修改结构体本身的代码。