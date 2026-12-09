# Formulas and brute force

The first olympiad problems are usually solved in one of two ways: either the answer can be computed with a formula, or there are so few options that you can try them all. This lecture teaches you to tell one from the other and to write brute force carefully.

## First estimate how many options there are

A computer does about `10⁸` simple operations per second. Hence the rule: brute force works if there are at most a few million options per test.

- `n ≤ 8–10`: you can try all permutations: `10! ≈ 3.6·10⁶`.
- `n ≤ 20`: all subsets: `2²⁰ ≈ 10⁶`.
- `n` up to `10⁹` and more: you need a formula or a trick, brute force won't make it.

The constraints in the statement are a hint about the intended approach.

## Formulas

If `n` is huge, look for a pattern on small examples. Compute the answer by hand for `n = 1, 2, 3, 4`, then guess the formula and check it.

Example: the number of trailing zeros of `n!`. A trailing zero is a factor of 10, that is, a pair `2 · 5`. There are always more twos, so we count fives: numbers divisible by 5 give one each, those divisible by 25 give one more, and so on.

```cpp
long long zeros = 0;
for (long long p = 5; p <= n; p *= 5) zeros += n / p;
```

Another common trick is to count "all" options and subtract the "bad" ones. There are `C(k², 2)` ways to place two knights on a `k × k` board. Attacking pairs occupy a `2 × 3` or `3 × 2` rectangle, two pairs in each such rectangle. There are `2 · (k − 1)(k − 2)` such rectangles, so there are `4 · (k − 1)(k − 2)` attacking pairs.

## Recursion

A recursive function solves a problem by calling itself on a smaller problem. Tower of Hanoi: to move `n` disks from the first rod to the third, move the top `n − 1` to the second, the large disk to the third, and then the `n − 1` disks from the second to the third.

```cpp
void hanoi(int n, int from, int to, int via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);
    cout << from << ' ' << to << '\n';
    hanoi(n - 1, via, to, from);
}
```

This takes `2ⁿ − 1` moves.

## Trying all subsets and permutations

Subsets of `n` elements are easy to enumerate with masks: a number `mask` from 0 to `2ⁿ − 1`, where bit `i` is 1 if element `i` is taken.

```cpp
long long best = LLONG_MAX;
for (int mask = 0; mask < (1 << n); mask++) {
    long long s = 0;
    for (int i = 0; i < n; i++)
        if (mask >> i & 1) s += p[i];
    best = min(best, llabs(total - 2 * s));   // difference between the two groups
}
```

Permutations are enumerated by `next_permutation`: sort the array or string and call it while it returns `true`. It skips repeated permutations by itself.

```cpp
sort(s.begin(), s.end());
vector<string> all;
do all.push_back(s); while (next_permutation(s.begin(), s.end()));
```

## Walkthrough: Chessboard and Queens

[Chessboard and Queens](/problems/cses-1624): some cells of an `8 × 8` board are reserved. In how many ways can you place 8 queens on free cells so that no two attack each other?

Each row has exactly one queen, so we place them row by row. For row `r` we try each column `c`. A cell fits if it is free and its column and both diagonals are not taken yet. We place a queen, go to the next row, then remove the queen and try the next column. This is backtracking. Cells on one diagonal share the same `r + c`, and on the other diagonal the same `r − c`. A shift of 7 makes the index non-negative.

```cpp
vector<string> board(8);
bool col[8], d1[15], d2[15];
int ways = 0;

void place(int r) {
    if (r == 8) { ways++; return; }
    for (int c = 0; c < 8; c++) {
        if (board[r][c] == '*' || col[c] || d1[r + c] || d2[r - c + 7]) continue;
        col[c] = d1[r + c] = d2[r - c + 7] = true;
        place(r + 1);
        col[c] = d1[r + c] = d2[r - c + 7] = false;   // backtrack
    }
}

int main() {
    for (auto& row : board) cin >> row;
    place(0);
    cout << ways << '\n';
}
```

Backtracking checks far fewer than `8⁸` options: branches with a conflict are cut off immediately.

## Common mistakes

- Brute force where there are `10¹²` options: the solution won't make it, so estimate their number first.
- A formula guessed from two examples and not checked on a third.
- In backtracking, forgetting to clear the mark after the recursive call.
- A product like `k² · (k² − 1) / 2` overflowing `int`.

## Check yourself

?? Why is the number of trailing zeros of n! equal to the number of fives in its factorization?
Each trailing zero is a factor 10 = 2 · 5. There are more twos than fives in `n!`, so there are as many pairs as there are fives.

?? Up to what n can you try all subsets?
Up to about 20–25: `2²⁰ ≈ 10⁶`, `2²⁵ ≈ 3·10⁷`. For `n = 40` you already need a different trick, such as meet in the middle.

?? Why clear the mark in backtracking?
After returning from the recursion, the queen is removed from the board. If you don't clear the mark, the column and diagonals stay "taken", and the following options are lost.

## Further reading

- [Basic Complete Search](https://usaco.guide/bronze/intro-complete) and [Complete Search with Recursion](https://usaco.guide/bronze/complete-rec) on USACO Guide.
- [Competitive Programmer's Handbook](https://cses.fi/book/book.pdf), chapter 5 on complete search.
- Next step: the lecture [Bit operations](/paths/bitmasks/lecture): masks and DP over subsets.
