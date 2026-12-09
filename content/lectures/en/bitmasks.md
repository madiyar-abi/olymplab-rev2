# Bit operations

A number in a computer is a set of bits, and you can work with them directly. Bit operations are needed in two situations: when the problem is literally about XOR, AND or OR, and when a small set is conveniently stored as a single number, a mask.

## Operations

- `a & b`: the bit is in both numbers; `a | b`: in at least one; `a ^ b`: in exactly one.
- `1 << k`: a number with only bit `k` set. For `k ≥ 31` write `1LL << k`.
- `(mask >> k) & 1`: whether bit `k` is set.
- `mask | (1 << k)` sets a bit, `mask & ~(1 << k)` clears it, `mask ^ (1 << k)` flips it.
- `__builtin_popcount(x)`: how many bits are set (`__builtin_popcountll` for `long long`).
- `x & (x - 1)` removes the lowest set bit, `x & -x` keeps only it.

## Properties of XOR

XOR appears in problems more often than the other operations because it has convenient properties: `a ^ a = 0`, `a ^ 0 = a`, and the order doesn't matter. Hence the classic: if every number appears twice except one, the XOR of all numbers gives that one.

Problems about AND and OR are often solved **bit by bit independently**: count how many numbers have bit `k` set and add up each bit's contribution to the answer.

## Iterating over subsets

A set of `n ≤ 20` elements can be encoded by a number from `0` to `2ⁿ − 1`: bit `i` is set if element `i` is taken.

```cpp
for (int mask = 0; mask < (1 << n); mask++) {
    long long sum = 0;
    for (int i = 0; i < n; i++)
        if (mask >> i & 1) sum += a[i];
    // check the subset mask
}
```

All submasks of a given mask can be iterated like this (over all masks it's `O(3ⁿ)` in total):

```cpp
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub is a non-empty submask of mask
}
```

## Bitmask DP

The state "which elements have already been used" is a mask. Example: the traveling salesman problem, where `dp[mask][v]` is the minimum length of a path that has visited the vertices in `mask` and stands at `v`. The complexity is `O(2ⁿ · n²)`, fine for `n ≤ 20`.

## Walkthrough: Array Elimination

[Array Elimination](/problems/cf-1601A): an operation with parameter `k` chooses `k` numbers and subtracts their common AND from each. For which `k` can the whole array be turned into zeros?

Look at each bit separately. The AND consists of the bits that all chosen numbers have, so subtracting it simply clears those bits. Bit `b` is cleared in `k` numbers at once or not at all. So the count of numbers with bit `b` decreases by 0 or by `k`, and `k` must divide it for every bit. That's also sufficient: clear each bit in groups of `k`. The answer is the divisors of the GCD of all the counts. If all numbers are zero, any `k` works.

```cpp
int g = 0;
for (int b = 0; b < 30; b++) {
    int cnt = 0;
    for (int x : a) cnt += x >> b & 1;
    g = gcd(g, cnt);
}
for (int k = 1; k <= n; k++)
    if (g % k == 0) cout << k << ' ';     // with g = 0 every k works
cout << '\n';
```

## Common mistakes

- Operator precedence: `a & b == c` is read as `a & (b == c)`. Use parentheses.
- `1 << 40` in `int` is undefined behavior; you need `1LL << 40`.
- Iterating over `2ⁿ` with `n = 40`: that's already 10¹², you need to split the set in half (meet in the middle).

## Check yourself

?? How do you check that bit `i` of `x` is set?
`(x >> i) & 1`. For 64-bit masks shift `1LL`, not `1`, otherwise it overflows.

?? How many steps in total does iterating over all submasks of all masks of `n` bits take?
3ⁿ: each bit is either not in the mask, or in the mask but not in the submask, or in both.

?? What is `a ^ a`, and why is it useful?
Zero. So the XOR of all numbers, where each repeats twice except one, equals that one number.

## Further reading

- [Enumerating all submasks](http://e-maxx.ru/algo/all_submasks) on e-maxx (in Russian).
- [Submask enumeration](https://cp-algorithms.com/algebra/all-submasks.html) on cp-algorithms.
- [Bitmask DP](https://usaco.guide/gold/dp-bitmasks) on USACO Guide.
