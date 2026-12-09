# Binary search

Binary search finds the boundary between "no" and "yes" in `O(log n)` checks. Most often it's applied not to an array but **to the answer**: "can we fit within `x`?" If, as `x` grows, the answer changes from "no" to "yes" exactly once, binary search can find the boundary.

## An invariant instead of guessing

The most reliable way not to get lost in `±1` is to keep an invariant: `good(lo) == false`, `good(hi) == true`. The loop runs while there is more than one number between them. At the end, `hi` is the first good value.

```cpp
// good(x) is monotone: false … false true … true
long long lo = 0, hi = 2e18;  // good(lo) = false, good(hi) = true
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;  // no overflow
    if (good(mid)) hi = mid; else lo = mid;
}
// hi is the minimum x for which good(x) = true
```

For the invariant to hold from the very start, `lo` is taken certainly bad and `hi` certainly good, even if this means going outside the allowed values.

## Binary search on the answer: an example

There are `n` machines, and machine `i` makes a product in `t[i]` seconds. What is the minimum time for them to make `k` products? The check `good(T)`: in time `T` machine `i` makes `T / t[i]` products. If the total reaches `k`, time `T` works. The larger `T`, the more products, so the check is monotone.

```cpp
auto good = [&](long long T) {
    long long made = 0;
    for (long long x : t) {
        made += T / x;
        if (made >= k) return true;  // the early exit prevents overflow
    }
    return false;
};
```

## In the standard library

For a sorted array there are ready-made functions:

- `lower_bound(a.begin(), a.end(), x)`: the first element `≥ x`;
- `upper_bound(a.begin(), a.end(), x)`: the first element `> x`;
- the number of elements equal to `x`: `upper_bound(...) - lower_bound(...)`.

## Complexity

`O(log(hi − lo))` checks. If a check runs in `O(n)`, the total is `O(n log C)`.

## Walkthrough: Array Division

[Array Division](/problems/cses-1085): split an array of positive numbers into `k` contiguous segments so that the largest segment sum is minimal.

Turn the question around: can we fit within sum `S`? If we can, then we can fit within any larger sum too, so the check is monotone and binary search on the answer applies. The check is greedy: extend the segment while its sum doesn't exceed `S`, otherwise start a new one. `S` works if we get at most `k` segments (extra ones can always be cut further). `good(0)` is false because the numbers are positive, and `good(sum of all)` is true.

```cpp
auto good = [&](long long S) {
    int parts = 1;
    long long cur = 0;
    for (long long x : a) {
        if (x > S) return false;
        if (cur + x > S) { parts++; cur = 0; }
        cur += x;
    }
    return parts <= k;
};
long long lo = 0, hi = accumulate(a.begin(), a.end(), 0LL);
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (good(mid)) hi = mid; else lo = mid;
}
cout << hi << '\n';
```

## Common mistakes

- An infinite loop from `lo = mid` with `while (lo < hi)`. The invariant with `hi - lo > 1` gets rid of it.
- Overflow in `(lo + hi) / 2` and inside the check.
- The check is not actually monotone, and binary search finds a random boundary.
- Binary search over real numbers with the condition `while (hi - lo > eps)`, which doesn't terminate because of precision. A fixed 100 iterations is more reliable.

## Check yourself

?? What property do you need to binary search for the answer?
Monotonicity of the check: if answer `x` works, then any larger one works too (or any smaller one). Then "works / doesn't work" splits the range into two parts.

?? What's the difference between `lower_bound` and `upper_bound`?
`lower_bound` returns the first element `≥ x`, `upper_bound` the first element `> x`. The difference of their positions is the number of elements equal to `x`.

?? Why doesn't the loop `while (hi - lo > 1)` with the invariant "`good(lo)` is false, `good(hi)` is true" run forever?
The midpoint `mid` lies strictly between `lo` and `hi`, so each step shrinks the range, and the loop ends when `lo` and `hi` are adjacent. The answer is in `hi`.

## Further reading

- [Binary search](https://algorithmica.org/ru/binary-search) on Algorithmica (in Russian).
- [Binary search](https://cp-algorithms.com/num_methods/binary_search.html) on cp-algorithms.
- [Binary Search](https://usaco.guide/silver/binary-search) on USACO Guide: binary search on the answer.
