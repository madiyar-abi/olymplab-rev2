# DP: advanced techniques

[The basic topic](/paths/dp/lecture) taught the main thing: state, transition, base case. From here on, problems differ mostly in **what** you take as the state: two prefixes, a segment, a subset, a position in a number. Below are the most common kinds, each with its own template.

## Two sequences

When two strings or two arrays are compared, the state is a pair of prefixes: `dp[i][j]` describes the first `i` characters of one string and the first `j` of the other. The classic is edit distance: the minimum number of insertions, deletions and substitutions to turn one string into the other.

```cpp
int n = a.size(), m = b.size();
vector<vector<int>> dp(n + 1, vector<int>(m + 1));
for (int i = 0; i <= n; i++) dp[i][0] = i;   // delete everything
for (int j = 0; j <= m; j++) dp[0][j] = j;   // insert everything
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        dp[i][j] = min({dp[i - 1][j] + 1,                             // deletion
                        dp[i][j - 1] + 1,                             // insertion
                        dp[i - 1][j - 1] + (a[i - 1] != b[j - 1])});  // substitution
cout << dp[n][m] << '\n';
```

The longest common subsequence works the same way: when the characters match, `dp[i−1][j−1] + 1`, otherwise the maximum of the two neighbors.

## Longest increasing subsequence

The direct DP `dp[i] = 1 + max dp[j]` over `j < i` with `a[j] < a[i]` runs in `O(n²)`. It's faster to store `d[k]`, the smallest last element of an increasing subsequence of length `k + 1`. The array `d` is always increasing, so the place for a new element is found by binary search.

```cpp
vector<int> d;
for (int x : a) {
    auto it = lower_bound(d.begin(), d.end(), x);   // upper_bound for non-decreasing
    if (it == d.end()) d.push_back(x);
    else *it = x;
}
cout << d.size() << '\n';
```

## DP over subsets

If `n ≤ 20`, the state can be a mask of chosen elements: `2²⁰ ≈ 10⁶` states. A transition adds one more element that isn't in the mask. Basic mask operations are in the lecture on bit operations. Sometimes the state holds not a number but a pair of values, and then pairs are compared, as in the elevator problem: first the number of rides, then the load of the last one.

## Digit DP

You need to count the numbers from `a` to `b` with some property of their digits. Compute `count(x)`, how many suitable numbers are in `[0, x]`; then the answer is `count(b) − count(a − 1)`. Build the number digit by digit from left to right. The `tight` flag means the prefix so far matches `x`, and the next digit can't exceed the corresponding digit of `x`. The `started` flag means the significant digits have already begun. Leading zeros aren't digits of the number.

Example: numbers without two equal adjacent digits.

```cpp
long long countUpTo(long long x) {   // numbers in [0, x] without equal adjacent digits
    if (x < 0) return 0;
    string s = to_string(x);
    int L = s.size();
    vector<array<array<long long, 2>, 11>> memo(L);
    vector<array<array<bool, 2>, 11>> seen(L);
    auto go = [&](auto&& self, int pos, int prev, bool tight, bool started) -> long long {
        if (pos == L) return 1;
        if (!tight && seen[pos][prev][started]) return memo[pos][prev][started];
        long long res = 0;
        int hi = tight ? s[pos] - '0' : 9;
        for (int d = 0; d <= hi; d++) {
            if (started && d == prev) continue;
            bool st = started || d != 0;
            res += self(self, pos + 1, st ? d : 10, tight && d == hi, st);   // 10 means "no digits yet"
        }
        if (!tight) seen[pos][prev][started] = true, memo[pos][prev][started] = res;
        return res;
    };
    return go(go, 0, 10, true, false);
}
```

## Walkthrough: Removal Game

[Removal Game](/problems/cses-1097): two players take turns removing a number from the left or right end of an array. Both play optimally. How much does the first player score?

After any moves, a segment `[l, r]` remains, so the state is a segment. It's convenient to store not the score but the difference: `dp[l][r]` is how far the player to move gets ahead of the opponent on this segment. Taking `x[l]`, they get `x[l]`, and then on `[l+1, r]` it's the opponent who gets ahead by `dp[l+1][r]`. Hence `dp[l][r] = max(x[l] − dp[l+1][r], x[r] − dp[l][r−1])`. The first player's score is `(sum + dp[0][n−1]) / 2`. Segments are processed in increasing order of length, or more precisely with `l` going from the end to the beginning.

```cpp
vector<vector<long long>> dp(n, vector<long long>(n, 0));
for (int l = n - 1; l >= 0; l--) {
    dp[l][l] = x[l];
    for (int r = l + 1; r < n; r++)
        dp[l][r] = max(x[l] - dp[l + 1][r], x[r] - dp[l][r - 1]);
}
long long sum = accumulate(x.begin(), x.end(), 0LL);
cout << (sum + dp[0][n - 1]) / 2 << '\n';
```

## Common mistakes

- The evaluation order doesn't match the transition: in interval DP, short segments must be computed before long ones.
- In digit DP, leading zeros are counted as digits, and the number `7` looks like `007` with two equal zeros.
- An `n × n` table of `long long` with `n = 5000` takes 200 MB. Count how much memory you need and keep only the layers you use.
- Mixing up `lower_bound` and `upper_bound` in LIS: the first gives a strictly increasing subsequence, the second a non-decreasing one.

## Check yourself

?? Why is it more convenient in Removal Game to store the score difference rather than the score of the player to move?
The difference is symmetric: after a move the roles swap, and the opponent's result on the remaining segment is simply subtracted. With scores you'd have to remember separately whose turn it is.

?? What does the array d store in the n log n LIS, and why is it increasing?
`d[k]` is the smallest possible last element of an increasing subsequence of length `k + 1`. If `d[k] ≥ d[k+1]`, you could drop an element from a subsequence of length `k + 2` and get length `k + 1` with a smaller end.

?? Why does digit DP need the tight flag?
While the prefix matches `x`, the next digit is limited by the digit of `x`, otherwise the number would exceed `x`. Once the prefix has become smaller, the limit is lifted, and such states can be cached.

## Further reading

- [Longest increasing subsequence](http://e-maxx.ru/algo/longest_increasing_subseq_log) on e-maxx (in Russian).
- [Longest increasing subsequence](https://cp-algorithms.com/sequences/longest_increasing_subsequence.html) on cp-algorithms.
- [Range DP](https://usaco.guide/gold/dp-ranges), [Bitmask DP](https://usaco.guide/gold/dp-bitmasks) and [Digit DP](https://usaco.guide/gold/digit-dp) on USACO Guide.
