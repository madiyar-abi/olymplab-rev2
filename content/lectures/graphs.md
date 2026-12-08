# Графы: обходы и кратчайшие пути

Граф — это вершины и рёбра между ними. В виде графа записывается удивительно много задач: города и дороги, клетки лабиринта, состояния игры. Почти всё в этой теме держится на двух обходах: в глубину (DFS) и в ширину (BFS).

## Хранение

Обычно граф хранят **списком смежности**: для каждой вершины — вектор соседей.

```cpp
int n, m;
cin >> n >> m;
vector<vector<int>> g(n + 1);
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    g[u].push_back(v);
    g[v].push_back(u);  // для неориентированного графа
}
```

## DFS: компоненты связности

Обход в глубину уходит как можно дальше и возвращается назад. Им удобно искать компоненты связности, циклы и проверять граф на двудольность.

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

На графе из 10⁵ вершин в виде длинной цепочки рекурсия может переполнить стек. Тогда DFS переписывают через явный стек.

## BFS: кратчайший путь в невзвешенном графе

Обход в ширину идёт слоями: сначала все вершины на расстоянии 1, потом 2 и так далее. Поэтому первое посещение вершины даёт кратчайшее расстояние до неё.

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

## Дейкстра: рёбра с неотрицательными весами

Каждый раз берём из очереди с приоритетом ближайшую необработанную вершину и пробуем улучшить расстояния до её соседей.

```cpp
vector<vector<pair<int, int>>> g(n + 1);   // {сосед, вес}
vector<long long> d(n + 1, LLONG_MAX);
priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
d[s] = 0;
pq.push({0, s});
while (!pq.empty()) {
    auto [dv, v] = pq.top(); pq.pop();
    if (dv != d[v]) continue;           // устаревшая запись
    for (auto [u, w] : g[v])
        if (d[v] + w < d[u]) {
            d[u] = d[v] + w;
            pq.push({d[u], u});
        }
}
```

Сложность `O(m log n)`. С отрицательными рёбрами Дейкстра даёт неверный ответ: нужен Форд — Беллман. Если вершин не больше 500, расстояния между всеми парами проще найти Флойдом за `O(n³)`.

## Типичные ошибки

- Расстояния в `int`, хотя сумма весов доходит до 10¹⁴.
- В Дейкстре нет проверки на устаревшие записи, и решение работает за `O(n·m)`.
- Вершины нумеруются с 1, а массивы размера `n`.
- Граф в виде сетки: соседей забывают проверять на выход за границы.

## Почитать дальше

- [Обход в ширину](http://e-maxx.ru/algo/bfs), [в глубину](http://e-maxx.ru/algo/dfs), [Дейкстра](http://e-maxx.ru/algo/dijkstra) и [Флойд](http://e-maxx.ru/algo/floyd_warshall_algorithm) — e-maxx.
- [Кратчайшие пути](https://algorithmica.org/ru/shortest-paths) и [обход в глубину](https://algorithmica.org/ru/dfs) — Algorithmica.
- [Graph Traversal](https://usaco.guide/silver/graph-traversal) и [Shortest Paths](https://usaco.guide/gold/shortest-paths) — USACO Guide (англ.).
