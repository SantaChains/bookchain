---
title: 50A The guessing game
section: 实战项目
---

# 50 猜数字游戏
( 这个示例来自 [jai-comparisons](https://github.com/contextfreecode/jai-comparisons) )

这是一个控制台游戏。程序会随机选择一个小于某个最大值（例如 100）的数字。玩家输入一个介于 0 和 100 之间的整数。程序会告诉玩家这个数字是太高还是太低，当玩家猜中正确数字时，还会显示猜了多少步。  
以下是程序与玩家之间的交互示例：  
```
ivo@DESKTOP-KN14QQK:~/jai*projects$ ./guessing_game  
Guess a number between 1 and 100: 75  
75 is too high  
Guess a number between 1 and 100: 63  
63 is too high  
Guess a number between 1 and 100: 52  
52 is too high  
Guess a number between 1 and 100: 42  
42 is too low  
Guess a number between 1 and 100: 47  
47 is the answer!  
Finished in 5 guesses  
Total input errors: 0  
```

我们有两个版本：  
* 一个适用于 Linux 的版本：它在 `read_line` 过程中导入 _POSIX_ 模块用于 `read` 函数（该函数使用 `libdl` 库）：*50.1_guessing_game_linux.jai*  
* 一个适用于 Windows 的版本：它在 `read_line` 过程中导入 _Windows_ 模块用于 `ReadConsoleA` 函数：*50.1_guessing_game_windows.jai* 这个版本使用了一个比 Linux 版本稍低级别的 API，因此稍微复杂一些。

首先我们来看 Linux 版本。Windows 版本的逻辑完全相同，只是 `read_line` 输入部分有所不同。
## 50.1 Linux 版本
查看 *50.1_guessing_game_linux.jai*:
```jai
#import "Basic";
#import "Random";
#import "POSIX";  

Game :: struct {            // (1)
    answer: int;
    done: bool;
    guesses: int;
    high: int;
}

err_count := 0;

ask_guess :: (high: int) -> result: int, ok: bool {
    print("Guess a number between 1 and %: ", high);
    text := read_line();
    if text {
        defer free(text);
        result, ok, _ := to_integer(text);
        return result, ok;
    }
    return result = 0, ok = false;
}

ask_guess_multi :: (high: int) -> int {
    while true {
        result, ok := ask_guess(high = high);
        if ok then return result;
        print("I didn't understand\n");
        err_count += 1;
    }
    // Shouldn't ever happen, but avoids warning.
    return -1;
}

pick_answer :: (high: int) -> int {
    return cast(int) (random_get() % cast(u64) high) + 1;
}

play :: (game: *Game) {
    while !game.done {
        guess := ask_guess_multi(game.high);
        report(game, guess);
        <<game = update(game, guess);
        // Could reset_temporary_storage() here.
    }
}

read_line :: () -> string {
    buffer: [4096] u8;
    // No real way to distinguish between empty and error?
    bytes_read := read(STDIN_FILENO, buffer.data, buffer.count - 1);
    // No allocation on empty. Could use tprint here if wanted.
    return sprint("%", to_string(buffer.data, bytes_read));
}

report :: (game: Game, guess: int) {
    // game.done = true;
    // print("%\n", *game);
    description :=
        ifx guess < game.answer then "too low"
        else ifx guess > game.answer then "too high"
        else "the answer!";
    print("% is %\n", guess, description);
}

update :: (game: Game, guess: int) -> next: Game {
    next := game;
    next.done = guess == game.answer;
    next.guesses += 1;
    return next;
}

main :: () {
    high :: 100;
    random_seed(current_time_monotonic().low);
    answer := pick_answer(high);
    game: Game;                 // (2)
    game.answer = answer;
    game.high = high;
    play(*game);                // (3)
    print("Finished in % guesses\n", game.guesses);
    print("Total input errors: %\n", err_count);
}
```

首先我们需要选择一个随机数，为此我们使用了 § 6B.2 中描述的技术  
`pick_answer` 确定玩家应该猜测的 `answer`。它使用 `random_get`，该函数使用前一行设置的随机种子。

游戏数据存储在一个类型为 Game 的 struct 实例 game 中（在 (1) 中定义）。这些数据在 (2) 及后续行中被填充，游戏在 (3) 中开始：  
`play(*game);`

这包括以下步骤：  
(1) `ask_guess_multi`  
    --> (1.1) `ask_guess`
        --> (1.1.1) `read_line`

它读取一个字符串，在返回作为 `guess` 之前必须将其转换为整数。
它通过调用来自模块 _POSIX_ 的 proc `read` 来实现这一点，该 proc 从 stdin 读取输入并将其存储在 `buffer` 中。然后使用 `to_string` 将其转换为字符串。

(2) `report`
这将猜测值与答案进行比较，并打印猜测值和游戏的响应。

(3) `update`
    在这里更新游戏状态：当猜测等于答案时，猜测次数递增且 `done` 设置为 true。

当 done == true 时，play 中的 while 循环停止 :
`while !game.done`
并执行第 (3) 行。这会打印 "Finished in "，猜测次数以及可能的错误并结束游戏。
## 50.2 Windows 版本
这里是 Windows 版本：  
查看 *50.1_guessing_game_windows.jai*:
```jai
#import "Basic";
#import "Random";
#import "Windows";

kernel32 :: #system_library "kernel32";
stdin, stdout: HANDLE;

ReadConsoleA  :: (
    hConsoleHandle: HANDLE, 
    buff : *u8, 
    chars_to_read : s32,  
    chars_read : *s32, 
    lpInputControl := *void 
) -> bool #foreign kernel32;

Game :: struct {            // (1)
    answer: int;
    done: bool;
    guesses: int;
    high: int;
}

err_count := 0;

ask_guess :: (high: int) -> result: int, ok: bool {
    print("Guess a number between 1 and %: ", high);
    text := read_line();
    if text {
        defer free(text);
        result, ok, _ := to_integer(text);
        return result, ok;
    }
    return result = 0, ok = false;
}

ask_guess_multi :: (high: int) -> int {
    while true {
        result, ok := ask_guess(high = high);
        if ok then return result;
        print("I didn't understand\n");
        err_count += 1;
    }
    // Shouldn't ever happen, but avoids warning.
    return -1;
}

pick_answer :: (high: int) -> int {
    return cast(int) (random_get() % cast(u64) high) + 1;
}

play :: (game: *Game) {
    while !game.done {
        guess := ask_guess_multi(game.high);
        report(game, guess);
        <<game = update(game, guess);
        // Could reset_temporary_storage() here.
    }
}

read_line :: () -> string {
    MAX_BYTES_TO_READ :: 1024;
    buffer : [MAX_BYTES_TO_READ] u8;
    result: string = ---;
    bytes_read : s32;
    
    if !ReadConsoleA( stdin, buffer.data, xx buffer.count, *bytes_read )   return "";

    result.data  = alloc(bytes_read);
    result.count = bytes_read;
    memcpy(result.data, buffer.data, bytes_read);
    return result;
}

report :: (game: Game, guess: int) {
    // game.done = true;
    // print("%\n", *game);
    description :=
        ifx guess < game.answer then "too low"
        else ifx guess > game.answer then "too high"
        else "the answer!";
    print("% is %\n", guess, description);
}

update :: (game: Game, guess: int) -> next: Game {
    next := game;
    next.done = guess == game.answer;
    next.guesses += 1;
    return next;
}

main :: () {
    stdin = GetStdHandle( STD_INPUT_HANDLE );    // (4)
    high :: 100;
    random_seed(current_time_monotonic().low);
    answer := pick_answer(high);
    game: Game;                 // (2)
    game.answer = answer;
    game.high = high;
    play(*game);                // (3)
    print("Finished in % guesses\n", game.guesses);
    print("Total input errors: %\n", err_count);
}
```

我们只讨论不同的部分，即：
--> (1.1.1) `read_line`

它读取一个字符串，必须在返回为 `guess` 之前将其转换为整数。
它通过调用来自 _kernel32.dll_ Windows 系统库的 proc `ReadConsoleA` 来实现这一点，该函数从 stdin 读取输入并将它存储在 `buffer` 中。
然后我们分配一个与缓冲区中读取的字节数相同的字符串 `result`。接着我们使用 `memcpy` 将从缓冲区中读取的字节复制到 `result` 字符串中。
在我们程序的开始（第4行），我们还需要获取标准输入的句柄。