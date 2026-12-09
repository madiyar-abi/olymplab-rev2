# Range queries: advanced techniques

[The basic topic](/paths/range-queries/lecture) covered prefix sums, the Fenwick tree and the bottom-up segment tree. Here are next-level techniques: range updates, nodes with compound information, descending the tree, offline query processing, and two-dimensional and persistent structures.

## Lazy propagation

To add a number on a range without touching every leaf, a node remembers a pending addition `add` and passes it to its children only when we need to go down to them. The tree here is recursive: node `v` is responsible for `[l, r)`, and its children are `2v` and `2v + 1`.

```cpp
int n;
vector<long long> sum, add;   // size 4n
void apply(int v, int l, int r, long long x) {
    sum[v] += x * (r - l);
    add[v] += x;
}
void push(int v, int l, int r) {
    if (!add[v]) return;
    int m = (l + r) / 2;
    apply(2 * v, l, m, add[v]);
    apply(2 * v + 1, m, r, add[v]);
    add[v] = 0;
}
void update(int v, int l, int r, int ql, int qr, long long x) {   // +x on [ql, qr)
    if (qr <= l || r <= ql) return;
    if (ql <= l && r <= qr) { apply(v, l, r, x); return; }
    push(v, l, r);
    int m = (l + r) / 2;
    update(2 * v, l, m, ql, qr, x);
    update(2 * v + 1, m, r, ql, qr, x);
    sum[v] = sum[2 * v] + sum[2 * v + 1];
}
long long query(int v, int l, int r, int ql, int qr) {           // sum on [ql, qr)
    if (qr <= l || r <= ql) return 0;
    if (ql <= l && r <= qr) return sum[v];
    push(v, l, r);
    int m = (l + r) / 2;
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m, r, ql, qr);
}
// sum.assign(4 * n, 0); add.assign(4 * n, 0); calls: update(1, 0, n, l, r, x), query(1, 0, n, l, r)
```

Range assignment works the same way, except the pending operation is "assign", and when two operations are combined the last one wins. If there are two operations (assign and add), decide in advance how they compose.

## A node with compound information

A segment tree works for any operation that can be glued together from two halves. The maximum subarray sum can't be glued from two answers, but it can be glued from four numbers: the sum, the best prefix, the best suffix and the best subarray.

```cpp
struct Node { long long sum, pref, suf, best; };   // the empty subarray is allowed
Node leaf(long long x) {
    long long p = max(x, 0LL);
    return {x, p, p, p};
}
Node merge(const Node& a, const Node& b) {
    return {a.sum + b.sum,
            max(a.pref, a.sum + b.pref),
            max(b.suf, b.sum + a.suf),
            max({a.best, b.best, a.suf + b.pref})};
}
```

The merge isn't commutative: in a query, left pieces must be glued on the left and right pieces on the right.

## Descending the tree

Sometimes you need not an answer on a range but a position: the k-th one, the first element not less than `x`. Instead of `O(log² n)` with binary search, descend from the root. At each node, the value in the left child tells you which half to go to. That's how List Removals is solved: the tree stores ones for the elements not yet removed, and the descent finds the k-th of them.

## Two-dimensional queries and versions

- A static table: two-dimensional prefix sums `s[i][j] = a[i][j] + s[i−1][j] + s[i][j−1] − s[i−1][j−1]`.
- A table with point updates: a two-dimensional Fenwick tree, nested loops over both coordinates, `O(log² n)` per operation.
- You need old versions of the array: a persistent segment tree. An update doesn't modify nodes but creates new ones along the path from the root to the leaf, `O(log n)` new nodes. A version is just a pointer to its root.

## Walkthrough: Distinct Values Queries

[Distinct Values Queries](/problems/cses-1734): how many distinct numbers are there on the range `[a, b]`? Up to `2·10⁵` numbers and queries, and the array doesn't change.

You don't have to answer the queries in input order. Sort them by right end and move `b` from left to right. For each value, keep a one only at its last occurrence among the first `b` elements. When a value appears again, remove the one from the old position and put it at the new one. Then the number of distinct values on `[a, b]` is the sum of ones on `[a, b]`, which a Fenwick tree gives.

```cpp
int n, q;
cin >> n >> q;
vector<int> x(n + 1);
for (int i = 1; i <= n; i++) cin >> x[i];
vector<array<int, 3>> qs(q);                    // {b, a, index}
for (int i = 0; i < q; i++) cin >> qs[i][1] >> qs[i][0], qs[i][2] = i;
sort(qs.begin(), qs.end());
vector<int> fw(n + 1, 0), ans(q);
auto add = [&](int i, int d) { for (; i <= n; i += i & -i) fw[i] += d; };
auto pref = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
map<int, int> last;
int b = 0;
for (auto [qb, qa, id] : qs) {
    while (b < qb) {
        b++;
        auto it = last.find(x[b]);
        if (it != last.end()) add(it->second, -1);
        last[x[b]] = b;
        add(b, 1);
    }
    ans[id] = pref(qb) - pref(qa - 1);
}
for (int v : ans) cout << v << '\n';
```

The trick "sort the queries and move a boundary" is called offline processing. It works when all queries are known in advance.

## Common mistakes

- Forgetting `push` before going down to the children: the children don't see the pending addition.
- The pending addition is multiplied by the range length, and the result doesn't fit into `int`.
- A recursive tree of size `2n` instead of `4n`: when `n` isn't a power of two, indices go out of the array.
- In an offline solution, printing the answers in sorted order rather than input order.

## Check yourself

?? Why does a lazy range update run in O(log n)?
The query range is split into at most `O(log n)` nodes lying entirely inside it. In them the operation is only remembered, and pushing happens only along the paths to the range boundaries.

?? Why does a node for the maximum subarray sum need a prefix and a suffix?
The best subarray can cross the middle. Then it consists of the best suffix of the left half and the best prefix of the right one, and the halves' answers alone aren't enough.

?? How do you answer a query on the k-th version of the array in a persistent tree?
Store the root of each version. A query on version `k` is an ordinary descent from its root: nodes of old versions never change.

## Further reading

- [Segment tree](http://e-maxx.ru/algo/segment_tree) on e-maxx (in Russian): range updates, descent, persistence.
- [Segment Tree](https://cp-algorithms.com/data_structures/segment_tree.html) on cp-algorithms, including lazy propagation and persistent trees.
- [Range Update Range Query](https://usaco.guide/plat/RURQ), [More Applications of Segment Tree](https://usaco.guide/plat/segtree-ext) and [2D Range Queries](https://usaco.guide/plat/2DRQ) on USACO Guide.
