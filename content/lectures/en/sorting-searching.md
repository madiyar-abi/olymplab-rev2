# Sorting and searching: structures and tricks

Many intermediate problems are solved not by a new algorithm but by the right structure from the standard library plus one of a few tricks. They are collected here: ordered sets, the monotonic stack, prefix sums with a dictionary, the sliding window and events on a line.

## set and multiset

`set` keeps its elements ordered and can insert, erase and find the nearest element in `O(log n)`: `lower_bound(x)` is the first element not less than `x`. `multiset` allows duplicates. Erase from it through an iterator: `s.erase(s.find(x))` removes one copy, while `s.erase(x)` removes all of them.

Example, towers: cubes arrive one by one, each is placed on a tower whose top cube is strictly larger, and if there is none, it starts a new tower. Keep the tower tops in a `multiset`, and for cube `x` look up `upper_bound(x)`.

```cpp
multiset<int> tops;
for (int x : a) {
    auto it = tops.upper_bound(x);   // the smallest top that is greater than x
    if (it != tops.end()) tops.erase(it);
    tops.insert(x);
}
cout << tops.size() << '\n';
```

The insertion order of equal keys doesn't matter. Use `map` when a key comes with a value: a counter, the last index, a sum.

## Monotonic stack

For each element, find the nearest smaller element to its left: a classic stack problem. Keep indices with increasing values on the stack. Before pushing `i`, pop every element not less than `a[i]`: for future positions they will never be the nearest smaller one again, because `a[i]` is further right and not larger. Each index enters and leaves the stack once, `O(n)` in total.

```cpp
vector<int> st, ans(n);
for (int i = 0; i < n; i++) {
    while (!st.empty() && a[st.back()] >= a[i]) st.pop_back();
    ans[i] = st.empty() ? 0 : st.back() + 1;   // 1-based index, 0 means none
    st.push_back(i);
}
```

## Sliding window

The minimum of every window of length `k` is computed with a deque that stores indices with increasing values. On the right we add the new element, popping larger ones; on the left we remove the index that has left the window. The window minimum is at the front of the deque.

```cpp
deque<int> dq;
for (int i = 0; i < n; i++) {
    while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
    dq.push_back(i);
    if (dq.front() <= i - k) dq.pop_front();
    if (i >= k - 1) cout << a[dq.front()] << ' ';
}
```

The median of a window is kept with two `multiset`s: the lower half and the upper half, whose sizes differ by at most 1.

## Events on a line

When you are given time intervals, it helps to turn each one into two events: a start and an end. Sort the events and process them in order, maintaining the current state: how many intervals are open, which rooms are free. It's important to decide what comes first when times are equal. If one guest leaves on day `t` and another arrives on day `t`, then in Room Allocation they need different rooms, and the start must be processed before the end.

## Walkthrough: Subarray Sums II

[Subarray Sums II](/problems/cses-1661): how many subarrays have sum exactly `x`? The numbers can be negative, so two pointers don't work.

The sum of the segment `(j, i]` equals `p[i] − p[j]`, where `p` are prefix sums. For each `i` we need to count how many earlier prefix sums were equal to `p[i] − x`. Keep their counts in a dictionary and go left to right. Account for the empty prefix with sum 0 in advance.

```cpp
int n;
long long x;
cin >> n >> x;
map<long long, int> cnt;
cnt[0] = 1;
long long p = 0, ans = 0;
for (int i = 0; i < n; i++) {
    long long v;
    cin >> v;
    p += v;
    auto it = cnt.find(p - x);
    if (it != cnt.end()) ans += it->second;
    cnt[p]++;
}
cout << ans << '\n';
```

Divisibility is solved the same way: a subarray is divisible by `n` if `p[i]` and `p[j]` have the same remainder. Bring the remainder of a negative sum into `[0, n)`: `((p % n) + n) % n`.

## Common mistakes

- `multiset::erase(x)` removes all copies of `x` when you need to remove one.
- An `unordered_map` with keys from the input can be "hacked" with specially crafted tests. `map` is slower but reliable.
- Using `>` instead of `>=` in a monotonic stack and getting "the nearest not greater" instead of "the nearest smaller".
- The number of subarrays doesn't fit into `int`: there are up to `n(n+1)/2` of them.

## Check yourself

?? Why does a monotonic stack take only O(n) operations?
Each index is pushed onto the stack once and popped at most once. The total number of `pop_back` calls is at most `n`.

?? Why can't you use two pointers in Subarray Sums II?
Two pointers rely on the sum growing when the window expands. With negative numbers that's false: expanding can decrease the sum.

?? Why does the dictionary start with cnt[0] = 1?
It stands for the empty prefix. Without it, segments starting at the first element won't be counted.

## Further reading

- [Introduction to Sets & Maps](https://usaco.guide/bronze/intro-sets) and [More Operations on Sorted Sets](https://usaco.guide/silver/intro-sorted-sets) on USACO Guide.
- [Stacks](https://usaco.guide/gold/stacks) and [Sliding Window](https://usaco.guide/gold/sliding-window) on USACO Guide.
- [Minimum stack / Minimum queue](https://cp-algorithms.com/data_structures/stack_queue_modification.html) on cp-algorithms.
