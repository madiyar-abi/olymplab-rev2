# Range queries

You have an array and many queries like "the sum (minimum, maximum) on the range `[l, r]`", sometimes mixed with updates. Recomputing each query with a loop is `O(n · q)`, which is too slow. The right structure depends on whether the array changes.

## Prefix sums: the array doesn't change

`pre[i]` is the sum of the first `i` elements. Then the sum on `[l, r]` is `pre[r + 1] − pre[l]`. Precomputation is `O(n)`, a query is `O(1)`.

```cpp
vector<long long> pre(n + 1, 0);
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
auto sum = [&](int l, int r) { return pre[r + 1] - pre[l]; };  // inclusive
```

The two-dimensional version computes the sum in a rectangle, and a difference array adds a number on a range in `O(1)` if all updates come before the queries.

## Sparse table: minimum without updates

`sp[k][i]` is the minimum on the range of length `2ᵏ` starting at `i`. Any range is covered by two such ranges, which may overlap. For the minimum that's harmless. A query is `O(1)`, precomputation is `O(n log n)`.

## Fenwick tree: sum with updates

A short structure for prefix sums and element updates in `O(log n)`:

```cpp
struct Fenwick {
    int n;
    vector<long long> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, long long x) {          // a[i] += x, i is 1-based
        for (; i <= n; i += i & -i) t[i] += x;
    }
    long long pref(int i) {                 // a[1] + … + a[i]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }
    long long sum(int l, int r) { return pref(r) - pref(l - 1); }
};
```

## Segment tree: everything else

If you need a minimum with updates, assignment on a range or something non-standard, use a segment tree. Each node stores the answer for its range, and queries and updates run in `O(log n)`. With deferred operations (lazy propagation) it can also handle range updates.

```cpp
int sz = 1;
while (sz < n) sz *= 2;
vector<long long> t(2 * sz, LLONG_MAX);    // minimum; leaves in [sz, 2·sz)
auto update = [&](int i, long long x) {     // a[i] = x, i is 0-based
    for (t[i += sz] = x; i > 1; i /= 2) t[i / 2] = min(t[i], t[i ^ 1]);
};
auto query = [&](int l, int r) {            // minimum on [l, r)
    long long res = LLONG_MAX;
    for (l += sz, r += sz; l < r; l /= 2, r /= 2) {
        if (l & 1) res = min(res, t[l++]);
        if (r & 1) res = min(res, t[--r]);
    }
    return res;
};
```

## How to choose

- The array doesn't change and you need sums: prefix sums.
- The array doesn't change and you need the minimum: a sparse table.
- Element updates and sums: a Fenwick tree.
- Anything more complex: a segment tree.

## Walkthrough: Hotel Queries

[Hotel Queries](/problems/cses-1143): hotel `i` has `h[i]` free rooms. Groups arrive one by one, and a group needs `r` rooms in one hotel. It's placed in the first suitable hotel, or 0 is printed.

We need "the first element not less than `r`", and the elements change. A segment tree on the maximum answers this by descending: if the maximum of the left half is at least `r`, go left, otherwise go right. Each group is handled in `O(log n)`.

```cpp
int sz = 1;
while (sz < n) sz *= 2;
vector<int> t(2 * sz, 0);
for (int i = 0; i < n; i++) t[sz + i] = h[i];
for (int v = sz - 1; v >= 1; v--) t[v] = max(t[2 * v], t[2 * v + 1]);

for (int r : groups) {
    if (t[1] < r) { cout << 0 << ' '; continue; }
    int v = 1;
    while (v < sz) v = t[2 * v] >= r ? 2 * v : 2 * v + 1;   // descend to the first suitable one
    cout << v - sz + 1 << ' ';
    t[v] -= r;
    for (v /= 2; v >= 1; v /= 2) t[v] = max(t[2 * v], t[2 * v + 1]);
}
```

## Common mistakes

- Confusing 0-based and 1-based indexing, especially in a Fenwick tree, which only works with 1-based indices.
- The half-open interval `[l, r)` versus the closed range `[l, r]`.
- Sums in `int`.

## Check yourself

?? The array doesn't change and you need range sums. What do you choose?
Prefix sums: O(n) preprocessing, O(1) per answer as `pref[r] - pref[l-1]`.

?? Why can a sparse table answer minimum queries in O(1) but not sum queries?
For the minimum, two overlapping ranges of length `2^k` give the right answer: the overlap doesn't hurt. For a sum, the overlap is counted twice.

?? When is a Fenwick tree no longer enough?
When the operation isn't invertible (minimum with updates) or you need range updates with more complex queries. Then you take a segment tree, with lazy propagation if needed.

## Further reading

- [Prefix Sums](https://usaco.guide/silver/prefix-sums) and [Point Update Range Sum](https://usaco.guide/gold/PURS) on USACO Guide.
- [Sparse table](https://algorithmica.org/ru/sparse-table), [Fenwick tree](https://algorithmica.org/ru/fenwick) and [segment tree](https://algorithmica.org/ru/segtree) on Algorithmica (in Russian).
- [Segment tree](http://e-maxx.ru/algo/segment_tree) and [Fenwick tree](http://e-maxx.ru/algo/fenwick_tree) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- Next step: the lecture [Range queries: advanced techniques](/paths/range-queries-advanced/lecture).
