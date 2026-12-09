# Two pointers

The two-pointer method replaces an `O(n²)` nested loop with a single `O(n)` pass. We keep two indices, `l` and `r`, and each of them only moves forward. Together they make at most `2n` steps.

## When to use it

The key property is **monotonicity**. If the segment `[l, r]` is good, then any segment inside it is good too (or the other way round: if it's bad, any segment containing it is bad). Then, as `l` moves right, the right end `r` never goes back.

Typical statements:

- the longest segment with sum at most `s` (all numbers non-negative);
- the number of segments with at most `k` distinct numbers;
- two elements of a sorted array with sum `x`.

## Template: the longest segment with sum ≤ s

```cpp
long long sum = 0;
int best = 0;
for (int l = 0, r = 0; r < n; r++) {
    sum += a[r];                 // added a[r] to the window
    while (sum > s) sum -= a[l++];  // shrink from the left while the window is bad
    best = max(best, r - l + 1); // [l, r] is the longest good window ending at r
}
```

The number of good segments is counted the same way: for each `r`, add `r - l + 1` to the answer.

## A pair with a given sum

In a **sorted** array, put the pointers at both ends and move them toward each other:

```cpp
int i = 0, j = n - 1;
while (i < j) {
    long long cur = a[i] + a[j];
    if (cur == x) break;          // found
    if (cur < x) i++; else j--;
}
```

## Complexity

`O(n)` for the pass itself, plus `O(n log n)` if the array has to be sorted first.

## Walkthrough: Points on Line

[Points on Line](/problems/cf-251A): `n` points on a line in increasing order of coordinates. How many triples of points have a distance of at most `d` between the outermost two?

Fix the left point of the triple, `i`. The right boundary `j` is the farthest point with `x[j] − x[i] ≤ d`. As `i` grows, the boundary only moves right, so we can track it with a second pointer. The other two points are chosen from the points to the right of `i` up to `j` inclusive: `C(j − i, 2)` ways. The answer reaches `C(10⁵, 3) ≈ 1.7·10¹⁴`, so we count in `long long`.

```cpp
long long ans = 0;
for (int i = 0, j = 0; i < n; i++) {
    while (j + 1 < n && x[j + 1] - x[i] <= d) j++;
    long long k = j - i;                 // points to the right of i in the window
    ans += k * (k - 1) / 2;
}
cout << ans << '\n';
```

## Common mistakes

- Using it on an array with negative numbers, where monotonicity breaks. For a sum of exactly `s` with negative numbers you need prefix sums and a hash table.
- Forgetting to remove an element from the window when `l` moves (for example, not decrementing a counter in a `map`).
- The pointer `l` overtakes `r`, and the window becomes empty with a negative length.

## Check yourself

?? Why do two pointers run in O(n) even though there is a loop inside the loop?
Each pointer only moves forward and passes the array at most once, so there are at most 2n steps in total.

?? Do two pointers work for "the longest segment with sum ≤ s" if the array has negative numbers?
No. The method relies on monotonicity: when the left end moves, the sum doesn't grow. With negative numbers this breaks; you need prefix sums and a different structure.

?? How do you find a pair with sum `x` using two pointers?
Sort the array and put the pointers at the ends. If the sum is less than `x`, move the left one right; if it's more, move the right one left, until they meet.

## Further reading

- [Two Pointers](https://usaco.guide/silver/two-pointers) on USACO Guide.
- [Codeforces EDU courses](https://codeforces.com/edu/courses): there is a separate "Two pointers" course with theory and problems.
- Next step: the lecture [Sorting and searching: structures and tricks](/paths/sorting-searching/lecture).
