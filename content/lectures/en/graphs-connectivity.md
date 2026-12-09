# Graphs: components, Euler paths, flows

This topic collects the algorithms that come up at the regional and final stages: strong connectivity and 2-SAT, bridges and articulation points, Euler paths, maximum flow and matchings. Each of them is a small template, but recognizing a problem that needs it is often harder than writing the code.

## Strongly connected components

In a directed graph, vertices `u` and `v` are in the same component if each can reach the other. Kosaraju's algorithm makes two traversals. The first records vertices in order of exit. The second goes over the reversed graph in reverse exit order, and each start collects exactly one component.

```cpp
vector<vector<int>> g(n + 1), rg(n + 1);   // rg holds the reversed edges
vector<int> order, comp(n + 1, 0);
vector<bool> used(n + 1, false);
auto dfs1 = [&](auto&& self, int v) -> void {
    used[v] = true;
    for (int u : g[v]) if (!used[u]) self(self, u);
    order.push_back(v);
};
auto dfs2 = [&](auto&& self, int v, int c) -> void {
    comp[v] = c;
    for (int u : rg[v]) if (!comp[u]) self(self, u, c);
};
for (int v = 1; v <= n; v++) if (!used[v]) dfs1(dfs1, v);
int k = 0;
for (int i = n - 1; i >= 0; i--)
    if (!comp[order[i]]) dfs2(dfs2, order[i], ++k);
// k components, numbered in topological order of the condensation graph
```

If you compress each component into a vertex, you get an acyclic graph, the condensation. The DP from the lecture on advanced graphs works on it: for example, collecting the most coins while moving along edges.

**2-SAT.** Conditions of the form "`a` or `b`" on boolean variables are written as edges `¬a → b` and `¬b → a`. A solution exists if for no variable `x` and `¬x` lie in the same component. A variable is set to true if the component of `x` comes later than the component of `¬x` in topological order.

## Bridges and articulation points

A bridge is an edge without which the graph falls apart. An articulation point is such a vertex. A depth-first traversal records the entry time `tin[v]` and `low[v]`, the earliest time reachable from the subtree of `v` by going up one back edge. The edge to a child `u` is a bridge if `low[u] > tin[v]`. A vertex `v` that isn't the root is an articulation point if it has a child with `low[u] ≥ tin[v]`. The root is an articulation point if it has at least two children in the traversal tree.

```cpp
vector<int> tin(n + 1, 0), low(n + 1, 0);
int timer = 0;
vector<pair<int, int>> bridges;
vector<bool> cut(n + 1, false);
auto dfs = [&](auto&& self, int v, int pe) -> void {   // pe is the id of the edge we came by
    tin[v] = low[v] = ++timer;
    int children = 0;
    for (auto [u, id] : g[v]) {
        if (id == pe) continue;
        if (tin[u]) { low[v] = min(low[v], tin[u]); continue; }
        self(self, u, id);
        children++;
        low[v] = min(low[v], low[u]);
        if (low[u] > tin[v]) bridges.push_back({v, u});
        if (pe != -1 && low[u] >= tin[v]) cut[v] = true;
    }
    if (pe == -1 && children > 1) cut[v] = true;
};
// g[v] holds pairs {neighbor, edge id}; call dfs(dfs, v, -1) from every unvisited vertex
```

The edge id instead of the parent is needed to handle multiple edges correctly: a second edge to the parent is an ordinary back edge.

## Euler paths

An Euler cycle passes through every edge exactly once. In an undirected graph it exists if all vertices with edges are connected and all degrees are even. For an Euler path exactly two odd vertices are allowed, and the path goes from one to the other. In a directed graph the condition is that every vertex's in-degree equals its out-degree, and for a path one vertex with imbalance `+1` and one with `−1` are allowed. Hierholzer's algorithm follows unused edges as long as it can and writes out vertices when backtracking.

```cpp
// g[v] holds pairs {neighbor, edge id}, m edges; a cycle from vertex 1
vector<bool> usedEdge(m, false);
vector<size_t> ptr(n + 1, 0);
vector<int> st = {1}, path;
while (!st.empty()) {
    int v = st.back();
    while (ptr[v] < g[v].size() && usedEdge[g[v][ptr[v]].second]) ptr[v]++;
    if (ptr[v] == g[v].size()) {
        path.push_back(v);
        st.pop_back();
    } else {
        auto [u, id] = g[v][ptr[v]];
        usedEdge[id] = true;
        st.push_back(u);
    }
}
// if path.size() != m + 1, the graph is disconnected and there is no cycle
```

## Maximum flow

Each edge carries at most its capacity. How much can you send from the source to the sink? Dinic's algorithm builds BFS layers from the source and pushes flow along edges leading to the next layer. Each edge has a reverse edge with zero capacity: flow along it cancels flow already sent. The time is `O(V² E)`, much faster in practice.

Two classic reductions. The minimum cut equals the maximum flow. The cut edges are those leading from vertices reachable from the source in the residual network to unreachable ones. Matching in a bipartite graph is a flow from the source into the left part, along the graph's edges, and from the right part into the sink, all with capacity 1.

## Walkthrough: Download Speed

[Download Speed](/problems/cses-1694): computer 1 downloads a file from server `n`, and each connection has its own speed. What is the maximum speed you can get?

This is exactly the maximum flow from 1 to `n`. Speeds go up to `10⁹` and there are up to 1000 edges, so the flow is stored in `long long`.

```cpp
struct Dinic {
    struct E { int to; long long cap; };
    vector<E> e;
    vector<vector<int>> g;
    vector<int> level, ptr;
    Dinic(int n) : g(n), level(n), ptr(n) {}
    void addEdge(int a, int b, long long c) {
        g[a].push_back(e.size()); e.push_back({b, c});
        g[b].push_back(e.size()); e.push_back({a, 0});   // the reverse edge has the next id
    }
    bool bfs(int s, int t) {
        fill(level.begin(), level.end(), -1);
        level[s] = 0;
        queue<int> q;
        q.push(s);
        while (!q.empty()) {
            int v = q.front(); q.pop();
            for (int id : g[v])
                if (e[id].cap > 0 && level[e[id].to] < 0) {
                    level[e[id].to] = level[v] + 1;
                    q.push(e[id].to);
                }
        }
        return level[t] >= 0;
    }
    long long dfs(int v, int t, long long f) {
        if (v == t) return f;
        for (int& i = ptr[v]; i < (int)g[v].size(); i++) {
            int id = g[v][i];
            if (e[id].cap > 0 && level[e[id].to] == level[v] + 1) {
                long long got = dfs(e[id].to, t, min(f, e[id].cap));
                if (got > 0) {
                    e[id].cap -= got;
                    e[id ^ 1].cap += got;
                    return got;
                }
            }
        }
        return 0;
    }
    long long maxflow(int s, int t) {
        long long flow = 0;
        while (bfs(s, t)) {
            fill(ptr.begin(), ptr.end(), 0);
            while (long long f = dfs(s, t, LLONG_MAX)) flow += f;
        }
        return flow;
    }
};

int main() {
    int n, m;
    cin >> n >> m;
    Dinic d(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        long long c;
        cin >> a >> b >> c;
        d.addEdge(a, b, c);
    }
    cout << d.maxflow(1, n) << '\n';
}
```

## Common mistakes

- When searching for bridges, skipping the edge to the parent by vertex number, so a multiple edge wrongly becomes a bridge.
- Searching for an Euler path without checking degrees and connectivity: the algorithm returns a fragment.
- Getting the direction wrong in 2-SAT: true is assigned by the component that comes later in topological order.
- Flow in `int` with capacities up to `10⁹`.

## Check yourself

?? Why does Kosaraju's second traversal go over the reversed graph?
The vertex exited last lies in a source component of the condensation. Along reversed edges, it can reach only vertices of its own component, so the traversal doesn't "leak" into others.

?? Why is the edge to child u a bridge if low[u] > tin[v]?
There is no back edge from the subtree of `u` to `v` or higher. So apart from the edge `v — u`, the subtree isn't connected to the rest of the graph.

?? How do you find the edges of a minimum cut after computing the flow?
Traverse the residual network from the source along edges with positive residual capacity. The original graph's edges from reachable vertices to unreachable ones form the cut.

## Further reading

- [Strongly connected components](http://e-maxx.ru/algo/strong_connected_components), [2-SAT](http://e-maxx.ru/algo/2_sat), [bridges](http://e-maxx.ru/algo/bridge_searching), [articulation points](http://e-maxx.ru/algo/cutpoints), [Euler path](http://e-maxx.ru/algo/euler_path) and [Dinic's algorithm](http://e-maxx.ru/algo/dinic) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [Strongly Connected Components](https://usaco.guide/adv/SCC), [BCCs and 2CCs](https://usaco.guide/adv/BCC-2CC), [Eulerian Tours](https://usaco.guide/adv/eulerian-tours) and [Maximum Flow](https://usaco.guide/adv/max-flow) on USACO Guide.
