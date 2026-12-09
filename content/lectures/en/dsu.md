# Disjoint set union

DSU (disjoint set union) stores a partition of elements into groups and can do two things: merge two groups and tell whether two elements are in the same group. Both operations run in almost `O(1)`.

## The idea

Each group is a tree whose root serves as its representative. `find(x)` climbs from `x` to the root. `unite(a, b)` hangs the root of one group under the root of the other.

Two optimizations make the trees almost flat:

- **path compression**: after `find`, all vertices on the path are hung directly under the root;
- **union by size**: the smaller tree is hung under the larger one.

With both optimizations, one operation takes `O(α(n))` on average, where `α` is the inverse Ackermann function. For any real `n` it's at most 4.

## Template

```cpp
struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return false;        // already in the same group
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a;
        sz[a] += sz[b];
        return true;
    }
};
```

`unite` returns `false` if the elements were already together. That's convenient: you immediately see that a new edge closes a cycle.

## Where it's used

- **Online connectivity:** edges are added one by one, and after each you need the number of components or the size of the largest one.
- **Kruskal's algorithm:** the minimum spanning tree. Sort the edges by weight and take an edge if it connects different components.

```cpp
sort(edges.begin(), edges.end());   // {weight, u, v}
DSU d(n + 1);
long long total = 0;
for (auto [w, u, v] : edges)
    if (d.unite(u, v)) total += w;
```

- **Removing edges:** DSU can't split groups. If edges are only removed, process the queries from the end: a removal turns into an addition.

## Walkthrough: Roads not only in Berland

[Roads not only in Berland](/problems/cf-25D): there are `n` cities and `n − 1` roads. In one day you can close one road and build another. How many days does it take to make every city reachable from every other? Print the changes.

Go through the roads with a DSU. A road between already connected cities is redundant: it closes a cycle. There is exactly one fewer redundant road than there are components. There are `n − 1` roads, and a forest of `c` components needs `n − c` edges. Close each redundant road and instead connect the first component with the next one.

```cpp
DSU d(n + 1);
vector<pair<int, int>> extra;
for (auto [a, b] : roads)
    if (!d.unite(a, b)) extra.push_back({a, b});   // closes a cycle
vector<int> roots;
for (int v = 1; v <= n; v++)
    if (d.find(v) == v) roots.push_back(v);
cout << extra.size() << '\n';
for (int i = 0; i < (int)extra.size(); i++)
    cout << extra[i].first << ' ' << extra[i].second << ' ' << roots[0] << ' ' << roots[i + 1] << '\n';
```

## Common mistakes

- Uniting the elements themselves rather than their roots: `p[a] = b` instead of `p[find(a)] = find(b)`.
- Reading the group size from an element rather than from the root.
- Without path compression and union by size, the trees stretch into chains and the solution gets TL.

## Check yourself

?? Which two heuristics make DSU almost O(1) per operation?
Path compression in `find` and union by rank or size. Together they give O(α(n)) per operation, which is a constant in practice.

?? How do you use DSU to check that an edge creates a cycle?
If the ends of the edge are already in the same set (`find(u) == find(v)`), adding the edge will close a cycle.

?? Can you remove an edge in a DSU?
An ordinary DSU can't. If the queries are known in advance, they're processed in reverse order, turning removals into additions.

## Further reading

- [Disjoint set union](http://e-maxx.ru/algo/dsu) and [Kruskal with DSU](http://e-maxx.ru/algo/mst_kruskal_with_dsu) on e-maxx (in Russian).
- [Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html) on cp-algorithms.
- [Disjoint Set Union](https://usaco.guide/gold/dsu) on USACO Guide, and [minimum spanning tree](https://algorithmica.org/ru/mst) on Algorithmica (in Russian).
