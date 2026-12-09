# Sorting and greedy

A greedy algorithm makes the choice that looks best right now at every step and never reconsiders it. This doesn't always work, but when it does, the solution is short and fast. Greedy is almost always preceded by sorting: it sets the order in which it pays to make decisions.

## The classic example: scheduling a room

You are given segments `[l, r]`. Choose as many non-overlapping ones as possible. The greedy: sort by the **right end** and take a segment if it starts after the end of the last one taken.

Why this works: the segment that ends first leaves the most room for the rest. Any optimal solution can be rearranged to start with it, and the answer won't get worse.

```cpp
vector<pair<int, int>> seg(n);           // {r, l}: sort by the right end
for (auto& [r, l] : seg) cin >> l >> r;
sort(seg.begin(), seg.end());

int taken = 0, lastEnd = INT_MIN;
for (auto [r, l] : seg) {
    if (l > lastEnd) {   // >= if touching ends are allowed
        taken++;
        lastEnd = r;
    }
}
```

## How to prove a greedy

The most reliable way is the **exchange argument**. Take any optimal solution that differs from the greedy one. Show that you can swap two elements so that it gets closer to the greedy one and doesn't get worse. Then the greedy solution is optimal too.

If the proof doesn't come together, look for a counterexample on small inputs. A greedy that "seems right" often breaks on a test with three elements.

## Sorting with a comparator

Sometimes the order isn't given by an obvious key. For example, you need to glue numbers into the largest possible one: `a` goes before `b` if `a + b > b + a` as strings.

```cpp
sort(s.begin(), s.end(), [](const string& a, const string& b) {
    return a + b > b + a;
});
```

The comparator must be strict: for equal elements it returns `false`. If you write `>=`, `sort` may crash.

## Complexity

Sorting is `O(n log n)`, and the greedy pass after it is `O(n)`.

## Walkthrough: Ferris Wheel

[Ferris Wheel](/problems/cses-1090): one or two children sit in a gondola, with a total weight of at most `x`. How many gondolas are needed?

The heaviest child needs a gondola anyway. If anyone fits with them at all, the lightest child fits too, and seating exactly that child is no worse. The exchange: suppose in an optimal solution the heaviest sits with `y`, and the lightest sits with some `z`. Swap `y` and the lightest. The heaviest fits with the lightest, because the lightest is no heavier than `y`. And `y` fits with `z`, because `z` is no heavier than the heaviest. So we sort and walk with two pointers.

```cpp
sort(p.begin(), p.end());
int i = 0, j = n - 1, gondolas = 0;
while (i <= j) {
    if (i < j && p[i] + p[j] <= x) i++;  // the light one rides with the heavy one
    j--;
    gondolas++;
}
cout << gondolas << '\n';
```

## Common mistakes

- Sorting by the wrong key: by the left end instead of the right, by weight instead of the price-to-weight ratio.
- A non-strict comparator (`<=`) that makes the program crash.
- A greedy without checking: the solution passes the examples and fails on test 3.

## Check yourself

?? In the scheduling problem, why pick the request that ends first rather than the shortest one?
An early end leaves more time for the others, and an exchange argument proves it: any optimal schedule can be rearranged so that the request with the earliest end comes first. The shortest request can overlap two non-overlapping ones, and the answer gets worse.

?? What does "the comparator must define a strict order" mean?
`cmp(a, a)` must be `false`, and `cmp(a, b)` must imply `!cmp(b, a)`. If you write `<=` instead of `<`, `sort` may go out of the array bounds or crash.

?? How do you quickly check a greedy idea before submitting?
Write a brute force for small `n` and compare the answers on random tests. If the greedy is wrong, a counterexample usually turns up within seconds.

## Further reading

- [Sorting](https://algorithmica.org/ru/sorting) on Algorithmica (in Russian).
- [Intro to Greedy](https://usaco.guide/bronze/intro-greedy) and [Greedy with Sorting](https://usaco.guide/silver/greedy-sorting) on USACO Guide.
- Next step: the lecture [Sorting and searching: structures and tricks](/paths/sorting-searching/lecture).
