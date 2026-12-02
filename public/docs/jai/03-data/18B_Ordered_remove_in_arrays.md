---
title: 18B Ordered remove in arrays
section: 数组与字符串
---

# 第18章B - 数组中有序删除

在§ 18.4中，我们使用**remove**来从数组中删除一个值。然而，此时该值会被数组最后一个元素所替代。如果我们只是希望数组元素保持原位呢？
解决方案：使用_array_ordered_remove_by_index_过程

参见*18B_ordered_remove.jai*：

```jai
#import "Basic";

main :: () {
    strings : [..]string;
    defer array_free(strings);
    array_add(*strings, "Hello", "Sailor", "!", "Hello", "Sailor", "!");

    print("Before: %\n", strings);
    // => Before: ["Hello", "Sailor", "!", "Hello", "Sailor", "!"]

    // for s : strings {
    //     if s == "Sailor" {
    //         remove s;
    //     }
    // }
    // print("After: %", strings); // => After: ["Hello", "!", "!", "Hello"]  // (1)

    for s, sIndex : strings {   // (2)
       if s == "Sailor" {
           array_ordered_remove_by_index(*strings, sIndex);
           sIndex -= 1;
       }
    }
    print("After: %", strings); // (3) => After: ["Hello", "!", "Hello", "!"]
}

```

在行(1)中我们看到了正常remove的工作方式。行(2)及之后展示了有序删除的运作，结果在行(3)中显示。