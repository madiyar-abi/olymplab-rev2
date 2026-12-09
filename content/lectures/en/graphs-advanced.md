# Graphs: advanced techniques

[The basic topic](/paths/graphs/lecture) taught traversals and Dijkstra. Here is what comes next: directed acyclic graphs, negative weights, state graphs and jumps along a functional graph.

## Topological sort

In a directed acyclic graph (DAG), the vertices can be lined up so that all edges go from left to right. Kahn's algorithm: take the vertices with no incoming edges, remove them, and repeat. If not all vertices made it into the order, the graph has a cycle.

```cpp
vector<int> indeg(n + 1, 0);
for (int v = 1; v <= n; v++)
    for (int u : g[v]) indeg[u]++;
queue<int> q;
for (int v = 1; v <= n; v++)
    if (indeg[v] == 0) q.push(v);
vector<int> order;
while (!q.empty()) {
    int v = q.front(); q.pop();
    order.push_back(v);
    for (int u : g[v])
        if (--indeg[u] == 0) q.push(u);
}
bool hasCycle = (int)order.size() < n;
```

## DP on an acyclic graph

In topological order, each vertex is processed after all vertices that have edges into it. So a DP over a DAG is computed in a single pass: the longest path, the number of paths, the minimum cost. Example: the longest path from 1 to `n` (counted in vertices) with reconstruction.

```cpp
vector<int> best(n + 1, 0), par(n + 1, 0);   // 0 means unreachable from 1
best[1] = 1;
for (int v : order) {
    if (!best[v]) continue;
    for (int u : g[v])
        if (best[v] + 1 > best[u]) {
            best[u] = best[v] + 1;
            par[u] = v;
        }
}
if (!best[n]) {
    cout << "IMPOSSIBLE\n";
} else {
    vector<int> path;
    for (int v = n; v; v = par[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    cout << path.size() << '\n';
    for (int v : path) cout << v << ' ';
    cout << '\n';
}
```

## Bellman–Ford and negative cycles

With negative edges Dijkstra goes wrong. Bellman–Ford passes over all edges `n − 1` times, improving distances. A shortest path without cycles has at most `n − 1` edges, so that's enough. If something still improves on the `n`-th pass, a negative cycle is reachable from the source. The time is `O(n·m)`.

```cpp
const long long INF = 4e18;
vector<long long> d(n + 1, INF);
d[s] = 0;
for (int it = 0; it < n - 1; it++)
    for (auto [a, b, w] : edges)
        if (d[a] != INF && d[a] + w < d[b]) d[b] = d[a] + w;
bool negCycle = false;
for (auto [a, b, w] : edges)
    if (d[a] != INF && d[a] + w < d[b]) negCycle = true;
```

To find any negative cycle, not only one reachable from the source, start with all `d = 0`, as if there were a dummy source with edges of weight 0 to everything.

## Binary lifting

In a functional graph, each vertex has exactly one outgoing edge `t[v]`. The question "where do we end up after `k` steps" with `k` up to `10⁹` is solved by precomputation: `up[v][j]` is the vertex after `2^j` steps. Then `k` is decomposed into bits. The same trick finds the lowest common ancestor in a tree.

```cpp
const int LOG = 30;                    // k < 2³⁰
vector<array<int, LOG>> up(n + 1);
for (int v = 1; v <= n; v++) up[v][0] = t[v];
for (int j = 1; j < LOG; j++)
    for (int v = 1; v <= n; v++) up[v][j] = up[up[v][j - 1]][j - 1];
auto jump = [&](int v, int k) {
    for (int j = 0; j < LOG; j++)
        if (k >> j & 1) v = up[v][j];
    return v;
};
```

## Walkthrough: Flight Discount

[Flight Discount](/problems/cses-1195): find the cheapest route from 1 to `n` if once you may buy a ticket at half price (rounded down).

The distance to a city alone isn't enough: what matters is whether the coupon has been used. Add that to the vertex, and you get a state graph of `(city, coupon used)` with `2n` vertices. An edge `a → b` of cost `c` gives the transitions `(a, 0) → (b, 0)` and `(a, 1) → (b, 1)` for `c`, and `(a, 0) → (b, 1)` for `c / 2`. The weights are non-negative, so ordinary Dijkstra works. The answer is `d[n][1]`: using the coupon is never worse than not using it.

```cpp
const long long INF = 4e18;
vector<array<long long, 2>> d(n + 1, {INF, INF});
priority_queue<tuple<long long, int, int>, vector<tuple<long long, int, int>>, greater<>> pq;
d[1][0] = 0;
pq.push({0, 1, 0});
while (!pq.empty()) {
    auto [dv, v, k] = pq.top(); pq.pop();
    if (dv != d[v][k]) continue;
    for (auto [u, c] : g[v]) {
        if (dv + c < d[u][k]) {
            d[u][k] = dv + c;
            pq.push({d[u][k], u, k});
        }
        if (k == 0 && dv + c / 2 < d[u][1]) {
            d[u][1] = dv + c / 2;
            pq.push({d[u][1], u, 1});
        }
    }
}
cout << d[n][1] << '\n';
```

The trick is universal: if the problem has "one more circumstance" (a coupon, the number of transfers, the parity of steps), make it part of the vertex.

## Common mistakes

- Running a topological sort on a graph with a cycle without checking that all vertices made it into the order.
- In Bellman–Ford, improving distances from an unreachable vertex: `INF + w` gives garbage or overflow.
- A negative cycle exists but doesn't lie on the way to the target. In High Score only the cycles reachable from 1 from which you can get to `n` matter.
- Binary lifting with a `LOG` that isn't enough for the maximum `k`.

## Check yourself

?? Why does Kahn's algorithm detect a cycle?
The vertices of a cycle never get zero in-degree: each keeps an incoming edge from the previous vertex of the cycle. So they never make it into the order, and its length is less than `n`.

?? Why are n − 1 passes enough in Bellman–Ford?
A shortest path without cycles has at most `n − 1` edges. After `i` passes, the distances are correct for all paths of `i` edges.

?? How much memory does binary lifting take for n = 2·10⁵ and LOG = 30?
6·10⁶ `int` values, about 24 MB. That usually fits the limit, but keep it in mind.

## Further reading

- [Topological sort](http://e-maxx.ru/algo/topological_sort), [Bellman–Ford](http://e-maxx.ru/algo/ford_bellman) and [finding a negative cycle](http://e-maxx.ru/algo/finding_negative_cycle_in_graph) on e-maxx (in Russian).
- [Topological sorting](https://cp-algorithms.com/graph/topological-sort.html), [Bellman-Ford](https://cp-algorithms.com/graph/bellman_ford.html) and [LCA: binary lifting](https://cp-algorithms.com/graph/lca_binary_lifting.html) on cp-algorithms.
- [Topological Sort](https://usaco.guide/gold/toposort) and [Binary Jumping](https://usaco.guide/plat/binary-jump) on USACO Guide.
- Next step: the lecture [Graphs: components, Euler paths, flows](/paths/graphs-connectivity/lecture).
