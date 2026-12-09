# Graphs: traversals and shortest paths

A graph is a set of vertices and the edges between them. A surprising number of problems can be written as graphs: cities and roads, maze cells, game states. Almost everything in this topic rests on two traversals: depth-first (DFS) and breadth-first (BFS).

## Storage

A graph is usually stored as an **adjacency list**: a vector of neighbors for each vertex.

```cpp
int n, m;
cin >> n >> m;
vector<vector<int>> g(n + 1);
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    g[u].push_back(v);
    g[v].push_back(u);  // for an undirected graph
}
```

## DFS: connected components

Depth-first search goes as far as it can and then backtracks. It's convenient for finding connected components and cycles and for checking whether a graph is bipartite.

```cpp
vector<int> comp(n + 1, 0);
auto dfs = [&](auto&& self, int v, int c) -> void {
    comp[v] = c;
    for (int u : g[v])
        if (!comp[u]) self(self, u, c);
};
int cnt = 0;
for (int v = 1; v <= n; v++)
    if (!comp[v]) dfs(dfs, v, ++cnt);
```

On a graph of 10⁵ vertices shaped like a long chain, the recursion can overflow the stack. Then DFS is rewritten with an explicit stack.

## BFS: shortest path in an unweighted graph

Breadth-first search goes in layers: first all vertices at distance 1, then 2, and so on. So the first visit to a vertex gives the shortest distance to it.

```cpp
vector<int> dist(n + 1, -1);
queue<int> q;
dist[s] = 0;
q.push(s);
while (!q.empty()) {
    int v = q.front(); q.pop();
    for (int u : g[v])
        if (dist[u] == -1) {
            dist[u] = dist[v] + 1;
            q.push(u);
        }
}
```

## Dijkstra: edges with non-negative weights

Each time, take the nearest unprocessed vertex from a priority queue and try to improve the distances to its neighbors.

```cpp
vector<vector<pair<int, int>>> g(n + 1);   // {neighbor, weight}
vector<long long> d(n + 1, LLONG_MAX);
priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
d[s] = 0;
pq.push({0, s});
while (!pq.empty()) {
    auto [dv, v] = pq.top(); pq.pop();
    if (dv != d[v]) continue;           // stale entry
    for (auto [u, w] : g[v])
        if (d[v] + w < d[u]) {
            d[u] = d[v] + w;
            pq.push({d[u], u});
        }
}
```

The complexity is `O(m log n)`. With negative edges Dijkstra gives a wrong answer: you need Bellman–Ford. If there are at most 500 vertices, distances between all pairs are easier to find with Floyd's algorithm in `O(n³)`.

## Walkthrough: Labyrinth

[Labyrinth](/problems/cses-1193): in a grid with walls, find the shortest path from `A` to `B` and print it as a string of `L`, `R`, `U`, `D`.

Cells are vertices, adjacent floor cells are edges, and all weights are equal, so BFS is what we need. To restore the path, remember for each cell the move by which we came into it. Then walk back from `B` and reverse the string.

```cpp
int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
string dir = "UDLR";
vector<vector<int>> how(n, vector<int>(m, -1));   // the move we came by
queue<pair<int, int>> q;
q.push(A);
how[A.first][A.second] = 4;                       // start: visited, no move
while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
        if (g[nr][nc] == '#' || how[nr][nc] != -1) continue;
        how[nr][nc] = k;
        q.push({nr, nc});
    }
}
if (how[B.first][B.second] == -1) {
    cout << "NO\n";
} else {
    string path;
    int r = B.first, c = B.second;
    while (how[r][c] != 4) {
        int k = how[r][c];
        path += dir[k];
        r -= dr[k], c -= dc[k];
    }
    reverse(path.begin(), path.end());
    cout << "YES\n" << path.size() << '\n' << path << '\n';
}
```

## Common mistakes

- Distances in `int` even though the sum of weights reaches 10¹⁴.
- No check for stale entries in Dijkstra, so the solution runs in `O(n·m)`.
- Vertices are numbered from 1, but the arrays have size `n`.
- In a grid graph, forgetting to check neighbors for going out of bounds.

## Check yourself

?? Why does BFS find the shortest path in an unweighted graph?
It visits vertices in layers by distance: first all at distance 1, then 2, and so on. So the first visit to a vertex gives the minimum distance.

?? Can you run Dijkstra on a graph with negative edges?
No: the algorithm considers a vertex's distance final when it takes it from the queue, but a negative edge can improve it later. You need Bellman–Ford or other methods.

?? How much memory does an adjacency matrix take for `n = 2·10⁵`?
4·10¹⁰ cells, which won't fit. For large sparse graphs store adjacency lists: O(n + m) memory.

## Further reading

- [BFS](http://e-maxx.ru/algo/bfs), [DFS](http://e-maxx.ru/algo/dfs), [Dijkstra](http://e-maxx.ru/algo/dijkstra) and [Floyd](http://e-maxx.ru/algo/floyd_warshall_algorithm) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [Shortest paths](https://algorithmica.org/ru/shortest-paths) and [depth-first search](https://algorithmica.org/ru/dfs) on Algorithmica (in Russian).
- [Graph Traversal](https://usaco.guide/silver/graph-traversal) and [Shortest Paths](https://usaco.guide/gold/shortest-paths) on USACO Guide.
- Next step: the lecture [Graphs: advanced techniques](/paths/graphs-advanced/lecture).
