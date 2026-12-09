# Trees: advanced techniques

[The basic topic](/paths/trees/lecture) covered traversal, the diameter and DP on subtrees. Here are techniques that turn a tree into an array, answer queries about paths, and compute the answer for every root at once.

## Euler tour: a subtree as a range

Record the entry time `tin[v]` of each vertex during a depth-first traversal. The vertices of the subtree of `v` get consecutive numbers, from `tin[v]` to `tin[v] + sz[v] − 1`. So "the sum in a subtree" and "an update at a vertex" are queries on an ordinary array, solved by a Fenwick tree or a segment tree.

```cpp
vector<int> tin(n + 1), sz(n + 1, 1);
int timer = 0;
auto dfs = [&](auto&& self, int v, int p) -> void {
    tin[v] = timer++;
    for (int u : g[v])
        if (u != p) {
            self(self, u, v);
            sz[v] += sz[u];
        }
};
dfs(dfs, 1, 0);
// the subtree of v is the positions [tin[v], tin[v] + sz[v]) in an array where a[tin[v]] = the value of v
```

## LCA with binary lifting

`up[j][v]` is the ancestor of `v` that is `2^j` levels higher (for the root, the root itself). To find the LCA, first lift the deeper vertex by the difference in depths, then lift both while their ancestors differ.

```cpp
const int LOG = 18;                       // 2^18 > 2·10⁵
vector<array<int, LOG>> up(n + 1);
vector<int> depth(n + 1, 0);
// after a traversal from the root: up[v][0] = the parent of v, up[1][0] = 1
for (int j = 1; j < LOG; j++)
    for (int v = 1; v <= n; v++) up[v][j] = up[up[v][j - 1]][j - 1];
auto lca = [&](int a, int b) {
    if (depth[a] < depth[b]) swap(a, b);
    int d = depth[a] - depth[b];
    for (int j = 0; j < LOG; j++)
        if (d >> j & 1) a = up[a][j];
    if (a == b) return a;
    for (int j = LOG - 1; j >= 0; j--)
        if (up[a][j] != up[b][j]) a = up[a][j], b = up[b][j];
    return up[a][0];
};
```

Distance: `depth[a] + depth[b] − 2·depth[lca(a, b)]`. To add 1 to all vertices on the path `a — b`, use differences on the tree: `+1` at `a` and at `b`, `−1` at the `lca` and at its parent. Then each vertex gets the sum over its subtree.

## Small to large

To find for each vertex how many distinct colors its subtree has, merge the children's sets. If you always pour the smaller set into the larger one, each element moves at most `log n` times: after a move its set at least doubles. In total it's `O(n log² n)` with `set` or `O(n log n)` with a hash table.

## Centroid

A centroid is a vertex whose removal leaves components of size at most `n / 2`. It always exists. To find it, start at the root and go to a child whose subtree is larger than `n / 2` while there is one. Centroid decomposition is built on centroids: solve the problem for paths through the centroid, remove it, and repeat in each component. The recursion depth is `O(log n)`.

## Walkthrough: Tree Distances II

[Tree Distances II](/problems/cses-1133): for each vertex, find the sum of distances to all other vertices.

Computing the answer for one root is easy: `down[v]` is the sum of distances from `v` to the vertices of its subtree, `down[v] = Σ (down[u] + sz[u])` over the children. Running this from every vertex is `O(n²)`. Let's see how the answer changes when the root moves from `v` to a neighbor `u`. The vertices of the subtree of `u` (there are `sz[u]` of them) get 1 closer, and the other `n − sz[u]` get 1 farther. So `ans[u] = ans[v] − sz[u] + (n − sz[u])`. That's rerooting: one pass bottom-up, one pass top-down.

```cpp
int n;
cin >> n;
vector<vector<int>> g(n + 1);
for (int i = 0; i < n - 1; i++) {
    int a, b;
    cin >> a >> b;
    g[a].push_back(b);
    g[b].push_back(a);
}
vector<int> order, parent(n + 1, 0);       // BFS order instead of recursion: a path of 2·10⁵ vertices
order.reserve(n);
order.push_back(1);
for (int i = 0; i < n; i++)
    for (int u : g[order[i]])
        if (u != parent[order[i]]) parent[u] = order[i], order.push_back(u);
vector<long long> sz(n + 1, 1), down(n + 1, 0), ans(n + 1);
for (int i = n - 1; i > 0; i--) {          // bottom-up
    int v = order[i];
    sz[parent[v]] += sz[v];
    down[parent[v]] += down[v] + sz[v];
}
ans[1] = down[1];
for (int i = 1; i < n; i++) {              // top-down
    int u = order[i];
    ans[u] = ans[parent[u]] - sz[u] + (n - sz[u]);
}
for (int v = 1; v <= n; v++) cout << ans[v] << ' ';
cout << '\n';
```

## Common mistakes

- A recursive traversal on a "bamboo" tree of `2·10⁵` vertices overflows the stack. The BFS order, walked backwards, replaces recursion.
- In binary lifting the root's ancestor isn't set, and `up` leads to vertex 0 with garbage.
- Path differences: forgetting that `−1` goes both at the `lca` and at its parent, otherwise the `lca` is counted twice.
- Small to large copies the child's set instead of swapping it (`swap`), and everything runs in `O(n²)`.

## Check yourself

?? Why do the vertices of a subtree get consecutive tin values?
The depth-first traversal enters `v`, visits its whole subtree and only then returns. While it's inside the subtree, only the subtree's vertices get numbers.

?? Why does each element move at most log n times in small to large?
An element only moves from a smaller set to a larger one, and the new set is at least twice as large as the old one. You can't double more than `log n` times.

?? How does the answer to Tree Distances II change when the root moves from v to its child u?
`sz[u]` vertices get 1 closer, and the other `n − sz[u]` get 1 farther: `ans[u] = ans[v] + n − 2·sz[u]`.

## Further reading

- [Euler Tour Technique](https://usaco.guide/gold/tree-euler), [Small-To-Large Merging](https://usaco.guide/plat/merging) and [Centroid Decomposition](https://usaco.guide/plat/centroid) on USACO Guide.
- [LCA with binary lifting](http://e-maxx.ru/algo/lca_simpler) on e-maxx (in Russian).
- [Lowest Common Ancestor: binary lifting](https://cp-algorithms.com/graph/lca_binary_lifting.html) and [Heavy-light decomposition](https://cp-algorithms.com/graph/hld.html) on cp-algorithms.
