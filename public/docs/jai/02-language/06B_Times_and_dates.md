---
title: 06B Times and dates
section: 语言基础
---

# 第六章B – 时间和日期

Jai 使用 Apollo 时间作为处理时间的基础。定义在模块 _Basic_ 中，这是一个跨平台的时间实现，具有高精度和非常大的时间范围。Apollo 时间是一个 128 位整数，定义为自阿波罗 11 号登月以来的飞秒数。一秒中有 10e15 个飞秒。

常见的操作如 +、- 等都进行了运算符重载，并用内联汇编编写以提高速度。

## 6B.1 - 获取当前时间

参见 *6B.1_Apollo_time.jai*:
```jai
#import "Basic";

main :: () {
    // Apollo 时间:
    now := current_time_consensus();  // (1)
    print("Now in Apollo Time: %\n", now);

    calendar_utc := to_calendar(now, .UTC);
    print("Calendar UTC in data structure form: %\n", calendar_utc);

    s := calendar_to_string(calendar_utc); // (2)
    print("Date in UTC is:   %\n", s);

    calendar_local := to_calendar(now, .LOCAL);
    s = calendar_to_string(calendar_local);
    print("Date in Local is: %\n", s);

    year := calendar_local.year;
    month := calendar_local.month_starting_at_0 + 1;
    day := calendar_local.day_of_month_starting_at_0 + 1;
    print("[Date \"%1.%2.%3\"]\n", formatInt(year, minimum_digits=4), 
      formatInt(month, minimum_digits=2), formatInt(day, minimum_digits=2));
}

/*
Now in Apollo Time: {745162003441381376, 96639}
Calendar UTC in data structure form: {year = 2026; month_starting_at_0 = 0; day_of_month_starting_at_0 = 14; day_of_week_starting_at_0 = 4; hour = 15; minute = 58; second = 24; millisecond = 701; time_zone = UTC; }
Date in UTC is:   15 January 2026, 15:58:24
Date in Local is: 15 January 2026, 16:58:24
[Date "2026.01.15"]
*/
```

`to_calendar` 函数可以为您提供一个结构体，从中可以提取所有有用的日期时间信息。如果您只需要当前日期时间作为字符串，可以像 (2) 中那样使用此结构体调用 `to_calendar`。
## 6B.2 - 测量时间
我们通过调用 sleep_milliseconds(100) 来测量时间间隔，该调用会暂停执行 100 毫秒：


查看 *6B.2_measuring_time.jai*:
```jai
#import "Basic";

main :: () {
    // _Basic_ 时间:
    start_time := seconds_since_init();
    sleep_milliseconds(100);
    elapsed := seconds_since_init() - start_time;
    print("Sleep 100 ms took % ms\n", elapsed * 1000); 
    // => Sleep 100 ms took 114.5402 ms
   
    // Apollo 时间:    
    start := current_time_monotonic();              // (3)
    sleep_milliseconds(100);
    end := current_time_monotonic();
    duration :=  end - start; // (3B)
    // duration := operator - (current_time_monotonic(), start); // (3C)
    print("Sleep 100 ms Apollo took %\n",  duration); 
    // =>  {109085200000000, 0}
    print("%\n",  to_float64_seconds(duration) * 1000 ); 
    // 这是 109,0852 ms
}
```

测量一个过程或任何代码段运行所需的时间，只需计算 end_time - start_time。这可以通过 Basic 函数 `seconds_since_init()` 实现。

在行 (3) 中调用了 proc `current_time_monotonic`。  
它返回一个 Apollo_Time 实例，这是一个结构体：  

```jai
Apollo_Time :: struct {
    low:  u64;
    high: s64;
}
```
（单调时钟是一种时间源，由于 NTP 或夏令时更新，它永远不会向前跳跃或倒退）。

在行 (3B) 中，我们再次获取当前时间，并将其从之前的当前时间中减去。这为我们提供了一种非常精确的方式来测量时间间隔。

使用 `current_time_consensus` 如 §6B.1 所述来获取日历日期。  
使用 `current_time_monotonic` 来获取模拟时的时间。

其他 Apollo 时间示例，请参见 modules/Basic/examples/time.jai


## 6B.3 - 从时间获取随机数
在 § 6.2.9 中我们看到了几种获取随机数的例程，然而当程序再次启动时，它们会重复相同的数字序列。更好的方法是使用一个随机种子，还有什么比 Apollo 时间中的飞秒数更合适的呢？因此，这是获取随机数的好方法：  

`random_seed(current_time_monotonic().low);`

这个 proc 不返回任何值，但会将值存储在 `context.random_state` 中，它会被其他 `random_` procs 自动拾取（参见 § 25 对 Context 的说明）。