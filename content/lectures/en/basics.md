# Basics and implementation

Implementation problems test one thing: whether you can turn the statement into code carefully. The algorithm is usually obvious. The mistakes come from careless reading, overflow and wrong input/output.

## How to read the statement

- Look at the **constraints** first: they tell you which complexity will pass. Roughly 10⁸ simple operations fit into one second.
- Work through the examples by hand. If your answer on an example doesn't match the expected one, you have misunderstood the statement, and it's too early to write code.
- Write down the edge cases: `n = 1`, all numbers equal, maximum values, an empty string.

Rules of thumb for constraints:

- `n ≤ 10`: try all permutations, `O(n!)`;
- `n ≤ 20`: try all subsets, `O(2ⁿ · n)`;
- `n ≤ 500`: `O(n³)`;
- `n ≤ 5000`: `O(n²)`;
- `n ≤ 2·10⁵`: `O(n log n)`;
- `n ≤ 10⁷` and more: `O(n)` or a formula.

## Fast input and output

C++ streams are slow until you untie them from `stdio`. You need these two lines at the start of `main` almost every time:

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;               // many test cases in one input
    while (t--) {
        int n;
        cin >> n;
        vector<long long> a(n);
        for (auto& x : a) cin >> x;
        long long sum = accumulate(a.begin(), a.end(), 0LL);
        cout << sum << '\n';  // '\n', not endl: endl flushes the buffer
    }
}
```

## Overflow

`int` holds numbers up to about 2·10⁹. The sum of two billions already doesn't fit. If the answer can be larger, use `long long` (up to 9·10¹⁸) and make sure the multiplication is done in `long long` too: `1LL * a * b`, not `a * b`.

## Walkthrough: Increasing Array

[Increasing Array](/problems/cses-1094): in one move you can increase any element by 1. How many moves are needed to make the array non-decreasing?

You can't decrease elements, so each one must become at least the previous (already fixed) one. It pays to raise it exactly to the previous value: anything more only gets in the way of the next elements. The most important part here is the type of the answer: up to `2·10⁵` elements of `10⁹` each give about `2·10¹⁴` moves, which doesn't fit in `int`.

```cpp
int n;
cin >> n;
long long prev = 0, moves = 0;
for (int i = 0; i < n; i++) {
    long long x;
    cin >> x;
    if (i > 0 && x < prev) {
        moves += prev - x;
        x = prev;
    }
    prev = x;
}
cout << moves << '\n';
```

## Common mistakes

- Variables not reset between test cases when there are several.
- `accumulate(a.begin(), a.end(), 0)` sums in `int`: the initial value sets the type. You need `0LL`.
- Division of negative numbers in C++ rounds toward zero: `-7 / 2 == -3`, and `-7 % 2 == -1`.
- Comparing floating-point numbers with `==`. Compare with a tolerance: `fabs(a - b) < 1e-9`.

## If the solution fails

Write a slow but obviously correct solution and a generator of small random tests. Run both solutions on a thousand tests and find where the answers differ. This is called stress testing, and it finds most bugs in a couple of minutes.

## Check yourself

?? The constraint is `n ≤ 2·10⁵`. Will an O(n²) solution pass?
No: that's 4·10¹⁰ operations, while a second fits about 10⁸–10⁹ simple steps. You need O(n log n) or O(n).

?? The sum of `n` numbers up to 10⁹ is computed in `int`. What can go wrong?
Overflow: `int` holds up to about 2.1·10⁹, and the sum of just two numbers can be larger. Keep the sum in `long long`.

?? Why `ios::sync_with_stdio(false); cin.tie(nullptr);`?
It turns off synchronization with stdio and the flush of output before each read. Without it, reading 10⁶ numbers with `cin` may not fit into the time limit.

## Further reading

- [Stress testing](https://algorithmica.org/ru/stress-test) on Algorithmica (in Russian): how to find bugs with random tests.
- [Simulation](https://usaco.guide/bronze/simulation) and [Complete Search](https://usaco.guide/bronze/intro-complete) on USACO Guide: problems on careful implementation and brute force.
- [Competitive Programmer's Handbook](https://cses.fi/book/book.pdf), the book behind the CSES problems, chapters 1–5.
- Next step: the lecture [Formulas and brute force](/paths/brute-force/lecture).
