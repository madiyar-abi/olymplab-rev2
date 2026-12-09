# Advanced techniques

This lecture collects techniques that aren't tied to one topic but turn an "almost passing" solution into a passing one: meet in the middle, bitsets, DP optimizations, the implicit treap and the fast Fourier transform. They're most often needed at the final stage.

## Meet in the middle

Iterating over `2⁴⁰` subsets is impossible, but `2 · 2²⁰` is easy. Split the array in half, enumerate all subset sums of each half and sort one of them. For each sum `s` of the left half, the number of pairs is the count of sums `x − s` on the right, which binary search gives.

```cpp
auto sums = [](const vector<long long>& v) {
    vector<long long> res = {0};
    for (long long x : v) {
        int k = res.size();
        for (int i = 0; i < k; i++) res.push_back(res[i] + x);
    }
    return res;
};
vector<long long> L = sums(vector<long long>(a.begin(), a.begin() + n / 2));
vector<long long> R = sums(vector<long long>(a.begin() + n / 2, a.end()));
sort(R.begin(), R.end());
long long ways = 0;
for (long long s : L) {
    auto [lo, hi] = equal_range(R.begin(), R.end(), x - s);
    ways += hi - lo;
}
```

## Bitsets

`bitset<N>` stores `N` bits in machine words, and operations on the whole set cost `N / 64`. Example: in an acyclic graph, the set of reachable vertices `reach[v]` is `v` plus the union of `reach[u]` over edges `v → u`. In reverse topological order this is `O(n · m / 64)` time and `n² / 8` bytes of memory. Problems about pairs of table rows are sped up similarly: `popcount(row[a] & row[b])` counts the common ones in `n / 64`.

## Convex hull trick

A DP of the form `dp[i] = min (dp[j] + a[j] · x[i])` over `j < i` is the minimum of the lines `y = a[j] · x + dp[j]` at the point `x[i]`. If slopes are added in decreasing order and queries come in increasing order of `x`, redundant lines can be dropped from a deque, and everything runs in `O(n)`. For an arbitrary order, use a Li Chao tree: `O(log C)` per insertion and query.

## Divide and conquer DP

The DP `dp[k][i] = min (dp[k−1][j] + cost(j, i))` over `j < i` takes `O(k · n²)`. If the optimal `j` for `i` doesn't decrease as `i` grows, a layer is computed in `O(n log n)`: find the optimum for the middle of the range of `i` by brute force, and it bounds the search for the left and right halves. Monotonicity holds, for example, when `cost` is the square of a range sum.

```cpp
// prev is layer k − 1, cur is layer k; cost(j, i) is the cost of the piece (j, i]
auto compute = [&](auto&& self, int l, int r, int optl, int optr) -> void {
    if (l > r) return;
    int mid = (l + r) / 2, best = -1;
    cur[mid] = LLONG_MAX;
    for (int j = optl; j <= min(mid - 1, optr); j++) {
        if (prev[j] == LLONG_MAX) continue;
        long long v = prev[j] + cost(j, mid);
        if (v < cur[mid]) cur[mid] = v, best = j;
    }
    if (best == -1) best = optl;
    self(self, l, mid - 1, optl, best);
    self(self, mid + 1, r, best, optr);
};
// for each layer: compute(compute, 1, n, 0, n - 1)
```

A similar one is Knuth's optimization for interval DP: if `opt[i][j − 1] ≤ opt[i][j] ≤ opt[i + 1][j]`, try split points only between these bounds, and `O(n³)` turns into `O(n²)`.

## Implicit treap

A treap stores an array so that cutting out a piece, inserting it elsewhere or reversing it takes `O(log n)`. There are two operations: `split` divides the tree into the first `k` elements and the rest, and `merge` glues two trees together. An element's key is its position, computed from subtree sizes. Reversing a range is a deferred flag in a node, as in a lazy segment tree.

## Fast Fourier transform

Multiplying two polynomials of degree `n` naively is `O(n²)`, with FFT it's `O(n log n)`. Problems like "for each sum, count the number of pairs" reduce to a product: if `A[w]` is how many apples weigh `w` and `B[w]` how many bananas, then the number of pairs with sum `s` is the coefficient of `xˢ` in `A(x) · B(x)`.

## Walkthrough: Monster Game I

[Monster Game I](/problems/cses-2084): on level `i` you can kill or skip a monster of strength `s[i]`, and the last one must be killed. A kill costs `s[i] · f`, where `f` is the current skill, and after the kill the skill becomes `f[i]`. The initial skill is `x`, strengths don't decrease and skills don't increase.

Let `dp[i]` be the minimum time if monster `i` is the last one killed. Then `dp[i] = min (dp[j] + f[j] · s[i])` over `j < i`, where `f[0] = x` and `dp[0] = 0`. This is the minimum of the lines `y = f[j] · s + dp[j]` at the point `s[i]`. Slopes don't increase and queries `s[i]` don't decrease, so a deque works. A line at the front that is already worse than the next one won't be needed again. A line at the back that is nowhere minimal is dropped when a new one is added.

```cpp
int n;
long long x;
cin >> n >> x;
vector<long long> s(n + 1), f(n + 1);
for (int i = 1; i <= n; i++) cin >> s[i];
for (int i = 1; i <= n; i++) cin >> f[i];
f[0] = x;
using Line = pair<long long, long long>;            // {k, b}: y = k·s + b
auto val = [](const Line& l, long long t) { return l.first * t + l.second; };
// the middle line b is redundant if a and c intersect no further right than a and b
auto bad = [](const Line& a, const Line& b, const Line& c) {
    return (__int128)(c.second - a.second) * (a.first - b.first) <=
           (__int128)(b.second - a.second) * (a.first - c.first);
};
deque<Line> hull = {{f[0], 0}};
long long dp = 0;
for (int i = 1; i <= n; i++) {
    while (hull.size() > 1 && val(hull[1], s[i]) <= val(hull[0], s[i])) hull.pop_front();
    dp = val(hull[0], s[i]);
    Line cur = {f[i], dp};
    if (hull.back().first == cur.first) {           // equal slopes: keep the smaller intercept
        if (hull.back().second <= cur.second) continue;
        hull.pop_back();
    }
    while (hull.size() > 1 && bad(hull[hull.size() - 2], hull.back(), cur)) hull.pop_back();
    hull.push_back(cur);
}
cout << dp << '\n';
```

## Common mistakes

- In meet in the middle, storing the sums of both halves in `int`: a sum goes up to `40 · 10⁹`.
- In the convex hull trick, comparing intersections by division in `double` loses precision. Multiply in `__int128`.
- Applying the divide and conquer optimization without a monotone optimum: the answer comes out wrong, not slow.
- A `bitset` for `n = 5·10⁴` vertices takes about 300 MB. Check the memory limit.

## Check yourself

?? Why does meet in the middle run in O(2^(n/2) · n)?
Each half gives `2^(n/2)` sums. Sorting and binary searches over them cost `O(2^(n/2) · n)`, about `2·10⁷` for `n = 40`.

?? Why can the line at the front of the deque be dropped forever in Monster Game I?
Queries `s[i]` don't decrease, and the slopes of the lines in the deque decrease. If the second line is already no worse than the first at the current point, further right the first will never become better either.

?? How do you reduce "the number of pairs with sum w" to polynomial multiplication?
Write the counts as coefficients: `A(x) = Σ cntA[w] · xʷ`, and the same for `B(x)`. In the product, the coefficient of `xʷ` is the sum of `cntA[i] · cntB[w − i]`, which is the number of pairs.

## Further reading

- [Convex Hull Trick and Li Chao tree](https://cp-algorithms.com/geometry/convex_hull_trick.html), [Divide and Conquer DP](https://cp-algorithms.com/dynamic_programming/divide-and-conquer-dp.html) and [Knuth's Optimization](https://cp-algorithms.com/dynamic_programming/knuth-optimization.html) on cp-algorithms.
- [Treap](http://e-maxx.ru/algo/treap) and [fast Fourier transform](http://e-maxx.ru/algo/fft_multiply) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [Meet in the Middle](https://usaco.guide/gold/meet-in-the-middle) on USACO Guide.
