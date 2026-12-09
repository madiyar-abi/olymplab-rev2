# Constructive

In a constructive problem you don't count a number, you **build an object**: a permutation, a string, an array, a graph with given properties. Usually any suitable answer is accepted, and the solution comes down to one idea, after which the code takes ten lines.

## How to find the idea

1. **Solve small cases by hand.** Write out the answers for `n = 1, 2, 3, 4, 5`. The pattern is often visible right away: alternation, reflection, a shift.
2. **Find when there is no answer.** "Print −1 if impossible" is a hint. Parity or a sum often gets in the way: for example, the sum must be divisible by something, and it isn't.
3. **Try simple patterns:** sort, reverse, alternate large and small, `1, n, 2, n−1, …`, shift by one.
4. **Relax the condition.** Build an answer for part of the constraints, then fix a few elements.
5. **Induction.** If you can solve it for `n`, try to get an answer for `n + 2` by adding two elements.

## Example

Build a permutation of length `n` in which adjacent numbers differ by more than 1.

Small cases: for `n = 2` and `n = 3` there is no answer. For `n = 4`, `2 4 1 3` works. The idea: first all the even numbers, then all the odd ones. Between the groups stand `n` or `n−1` and `1`, and for `n ≥ 4` the difference there is more than one.

```cpp
if (n == 2 || n == 3) {
    cout << "NO SOLUTION\n";
} else {
    for (int i = 2; i <= n; i += 2) cout << i << ' ';
    for (int i = 1; i <= n; i += 2) cout << i << ' ';
    cout << '\n';
}
```

## Check yourself in code

It's easy to "prove" a construction in your head and get an edge case wrong. Write a function that checks the built answer and run it for every `n` from 1 to 100. That's five minutes that save you a penalty.

## Walkthrough: Special Permutation

[Special Permutation](/problems/cf-1352G): build a permutation of length `n` in which adjacent numbers differ by at least 2 and at most 4.

Odd numbers in decreasing order differ by 2, and even numbers in increasing order differ by 2 as well. The only difficulty is where the groups meet. If you put `… 3 1`, then `4 2`, then `6 8 …`, the joints give `1→4` (difference 3), `4→2` (2) and `2→6` (4). This needs a four, so for `n < 4` there is no answer. Trying the small cases confirms it.

```cpp
if (n < 4) {
    cout << -1 << '\n';
} else {
    for (int i = n % 2 ? n : n - 1; i >= 1; i -= 2) cout << i << ' ';
    cout << 4 << ' ' << 2 << ' ';
    for (int i = 6; i <= n; i += 2) cout << i << ' ';
    cout << '\n';
}
```

## Common mistakes

- Small `n`, where the general pattern doesn't work, weren't handled.
- Printing −1 where an answer exists, because you didn't find it by hand.
- The answer is built in `O(n²)`, although `n` goes up to 2·10⁵.

## Check yourself

?? Where do you start if the problem asks you to "build any suitable answer"?
Solve small cases by hand (`n` = 1, 2, 3, 4) and look for a pattern. Often the answer follows a pattern that's visible after just a few examples.

?? How do you make sure a construction is correct if there are many valid answers?
Write a checking function (a checker) and run the construction for every `n` up to a reasonable limit.

?? When should a constructive solution print `-1`?
When there is no answer. Usually this follows from a necessary condition (parity, a sum, a limit on a count); it's worth proving, not guessing.

## Further reading

- [Ad Hoc Problems](https://usaco.guide/bronze/ad-hoc) on USACO Guide: one-idea problems.
- [Competitive Programmer's Handbook](https://cses.fi/book/book.pdf), the book behind the CSES problems.
