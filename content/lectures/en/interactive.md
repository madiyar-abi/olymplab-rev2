# Interactive problems

In an interactive problem you don't get the whole input. The program asks the judge questions, reads the answers and uses them to recover a hidden object: a number, a permutation, an array. The number of questions is limited, and that limit hints at the algorithm.

## How to talk to the judge

Output is buffered: until the buffer is flushed, the judge doesn't see your question, and both programs wait for each other until the time limit. So flush the output after every query. `endl` in C++ does that, `'\n'` doesn't. If the judge answered `-1` (an invalid query or the limit is used up), terminate the program right away: otherwise you'll get a confusing verdict.

```cpp
bool ask(int y) {
    cout << "? " << y << endl;   // endl flushes the buffer
    string r;
    cin >> r;
    if (r == "-1") exit(0);      // the judge reported an error
    return r == "YES";
}
```

The speedup `ios::sync_with_stdio(false)` isn't needed here and only gets in the way of debugging: there are few questions.

## The limit hints at the algorithm

Before thinking, work out what the limit fits:

- 30 questions for a number up to `10⁹` is `log₂ 10⁹`, so binary search;
- about `n log n` "is it less" questions is a comparison sort;
- a question with three outcomes and `log₃` of the size is ternary splitting;
- about `n` or `2n` questions is one or two per element; look for what a pair of elements tells you.

A binary search example: `x` from 1 to `10⁹` is hidden, and for a question `y` the judge answers whether `y < x`. Keep the invariant `lo < x ≤ hi`.

```cpp
int lo = 0, hi = 1'000'000'000;   // lo < x <= hi
while (hi - lo > 1) {
    int mid = lo + (hi - lo) / 2;
    if (ask(mid)) lo = mid;        // mid < x
    else hi = mid;                 // mid >= x
}
cout << "! " << hi << endl;
```

A range of length `10⁹` is halved every time, so 30 questions are enough: `2³⁰ > 10⁹`.

## How to debug

Write a small "judge" yourself: it picks an object, answers questions and counts them. First run the solution against it on random tests. Typing the answers by hand is only good for the first checks: it's easy to make a mistake yourself.

## Walkthrough: Hidden Permutation

[Hidden Permutation](/problems/cses-3139): a permutation of length `n ≤ 1000` is hidden. You may ask whether `a_i < a_j` at most `10⁴` times. Recover the permutation.

The question "is it less" is a comparison, so we need to sort the indices by their hidden values. An index's place in the sorted order is its value. It remains to fit the limit. Merge sort makes at most `n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1` comparisons, which is 8977 for `n = 1000`. `std::sort` gives no such guarantee, and `std::stable_sort` in libstdc++ sorts small chunks by insertion and may not fit. So we write the merge ourselves.

```cpp
int n;
cin >> n;
auto smaller = [&](int i, int j) {
    cout << "? " << i << ' ' << j << endl;
    string r;
    cin >> r;
    return r == "YES";
};
vector<int> order(n);
iota(order.begin(), order.end(), 1);
auto msort = [&](auto&& self, int l, int r) -> void {   // sorts order[l, r)
    if (r - l < 2) return;
    int m = (l + r) / 2;
    self(self, l, m);
    self(self, m, r);
    vector<int> merged;
    int i = l, j = m;
    while (i < m && j < r) merged.push_back(smaller(order[i], order[j]) ? order[i++] : order[j++]);
    while (i < m) merged.push_back(order[i++]);
    while (j < r) merged.push_back(order[j++]);
    copy(merged.begin(), merged.end(), order.begin() + l);
};
msort(msort, 0, n);
vector<int> a(n + 1);
for (int k = 0; k < n; k++) a[order[k]] = k + 1;
cout << '!';
for (int i = 1; i <= n; i++) cout << ' ' << a[i];
cout << endl;
```

## Common mistakes

- No flush after a query: the verdict is "time limit exceeded" or "wrong answer".
- One question over the limit: count them and check the worst case against your own judge.
- The answer is printed without the required prefix (`!`), or the program keeps asking after answering.
- The judge's `-1` isn't handled, and the program goes on reading garbage.

## Check yourself

?? Why does a solution without flushing get a time limit verdict even though the algorithm is correct?
The query stays in the program's buffer and never reaches the judge. The judge waits for a question, the program waits for an answer, and both stand still until the time limit runs out.

?? How many "is x greater than y" questions do you need to guess a number from 1 to 10⁶?
20: each question halves the range, and `2²⁰ > 10⁶`.

?? The limit is 2n questions for an array of length n. What does that hint at?
That each element (or each pair of neighbors) takes a constant number of questions. Look for what you can learn from two questions about a pair of elements.

## Further reading

- [Interactive and Communication Problems](https://usaco.guide/adv/interactive) on USACO Guide.
