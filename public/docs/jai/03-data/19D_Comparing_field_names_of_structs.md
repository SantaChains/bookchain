---
title: 19D Comparing field names of structs
section: 数组与字符串
---

# 19C_结构体字段名比较.md
(Code snippet taken from how_to/044_using_advanced)

See _19C.1_fields_comparison.jai_:
```jai
#import "Basic";

Person :: struct {
    name:         string;
    address:      string;
    phone_number: [9] u8;
    year_born:    int;
    month_born:   int;
    day_born:     int;
}

Business :: struct {
    name:           string;
    annual_revenue: s64;
    stock_symbol:   string;
    phone_number:   [9] u8;
    address:        string;
    number_of_employees: int;
}

conflicting_names :: (a: *Type_Info_Struct, b: *Type_Info_Struct) -> [] string { // (1)
    results: [..] string;
    for ma: a.members {   // (2)
        for mb: b.members {
            if ma.name == mb.name {
                array_add(*results, ma.name);
                continue ma;  // (3) 
            }
        }
    }
    return results;
}

main :: () {
    conflicting := conflicting_names(type_info(Person), type_info(Business));
    print("conflicting between Person and Business:\n%\n", conflicting);
    // => conflicting between Person and Business: 
    // ["name", "address", "phone_number"]
}
```
我们比较结构体 Person 和 Business 的字段名，这两个结构体有一些字段名是相同的。这在过程 `conflicting_names` 中实现（见行 (1)），该过程将两个结构体的 type_info 作为参数，并返回重复的字段名数组。  
在行 (2) 开始的嵌套 for 循环中，第一个结构体的字段名与第二个结构体的字段名进行比较。当找到匹配项时，字段名会被添加到结果数组中，并继续处理第一个结构体的下一个字段（行 (3)）。