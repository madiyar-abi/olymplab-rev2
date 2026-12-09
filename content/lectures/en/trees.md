# Trees

A tree is a connected graph without cycles. A tree of `n` vertices has exactly `n − 1` edges, and there is exactly one path between any two vertices. Thanks to this, many problems that are hard on graphs are solved on trees with a single traversal.

## Rooting and traversal

Choose a root, for example vertex 1. A depth-first traversal from the root finds the parent, depth and subtree size of every vertex.

```cpp
vector<vector<int>> g(n + 1);   // edges are read as in an ordinary graph
vector<int> parent(n + 1, 0), depth(n + 1, 0), sz(n + 1, 1);
auto dfs = [&](auto&& self, int v, int p) -> void {
    parent[v] = p;
    for (int u : g[v])
        if (u != p) {
            depth[u] = depth[v] + 1;
            self(self, u, v);
            sz[v] += sz[u];     // the subtree size comes after visiting the children
        }
};
dfs(dfs, 1, 0);
```

A `visited` array isn't needed: it's enough not to go back to the parent.

## Diameter

The diameter is the longest path in a tree. The classic way: traverse from any vertex to find the farthest vertex `a`, then traverse from `a` to find the farthest vertex `b`. The distance from `a` to `b` is the diameter.

## DP on a tree

The answer for a subtree is computed from the answers for the children's subtrees. Example: maximum matching or independent set. `dp[v][0]` is the best answer in the subtree of `v` if `v` isn't taken, `dp[v][1]` if it is.

```cpp
// maximum independent set
auto solve = [&](auto&& self, int v, int p) -> void {
    dp[v][0] = 0;
    dp[v][1] = 1;
    for (int u : g[v])
        if (u != p) {
            self(self, u, v);
            dp[v][0] += max(dp[u][0], dp[u][1]);
            dp[v][1] += dp[u][0];   // neighbors of a taken vertex can't be taken
        }
};
```

## Lowest common ancestor

To quickly find the distance between vertices, use the LCA: `dist(u, v) = depth[u] + depth[v] − 2 · depth[lca(u, v)]`. Binary lifting finds the LCA in `O(log n)` after `O(n log n)` precomputation.

## Walkthrough: Anton and Tree

[Anton and Tree](/problems/cf-734E): the vertices of a tree are black and white, and an operation repaints the whole single-colored component containing a vertex. How many operations make the tree single-colored?

Compress each single-colored component into one vertex. We get a tree where neighbors always have different colors. Painting a vertex merges it with all its neighbors, so any path gets shorter by at most two edges. And if you paint the center of the longest path, it gets shorter by exactly two. The answer is `⌈d / 2⌉`, where `d` is the diameter of the compressed tree.

There's no need to compress explicitly. A distance in the compressed tree is the number of color changes along the path, so edges between equal colors have weight 0. Find the diameter with two traversals as usual.

```cpp
auto farthest = [&](int s) {
    vector<int> d(n + 1, -1);
    vector<int> st = {s};
    d[s] = 0;
    while (!st.empty()) {
        int v = st.back(); st.pop_back();
        for (int u : g[v])
            if (d[u] == -1) {
                d[u] = d[v] + (color[u] != color[v]);
                st.push_back(u);
            }
    }
    int best = s;
    for (int v = 1; v <= n; v++) if (d[v] > d[best]) best = v;
    return pair{best, d[best]};
};
int u = farthest(1).first;
int diameter = farthest(u).second;
cout << (diameter + 1) / 2 << '\n';
```

## Common mistakes

- Recursion on a "bamboo" tree of 2·10⁵ vertices overflows the stack. A traversal with an explicit stack or the vertex order from BFS helps.
- Computing the subtree size before visiting the children.
- Vertices are numbered from 1, but the arrays have size `n`.

## Check yourself

?? How do you find the diameter of a tree with two traversals?
Traverse from any vertex and find the farthest one, `u`. Then traverse from `u`: the distance to the farthest vertex is the diameter.

?? Why can a recursive DFS crash on a tree of 2·10⁵ vertices?
If the tree looks like a bamboo, the recursion depth equals `n`, and the stack overflows. An iterative traversal or a vertex order obtained with BFS helps.

?? How much memory and time does binary lifting for LCA need?
O(n log n) for preprocessing and memory, O(log n) per query.

## Further reading

- [Introduction to Tree Algorithms](https://usaco.guide/silver/intro-tree) and [DP on Trees](https://usaco.guide/gold/dp-trees) on USACO Guide.
- [LCA](http://e-maxx.ru/algo/lca_simpler) on e-maxx and [LCA](https://algorithmica.org/ru/lca) on Algorithmica (both in Russian).
- [Euler Tour Technique](https://usaco.guide/gold/tree-euler) on USACO Guide: how to reduce subtree queries to ranges.
- Next step: the lecture [Trees: advanced techniques](/paths/trees-advanced/lecture).
