# Strings: advanced techniques

[The basic topic](/paths/strings/lecture) covered hashes and the prefix function. Here are next-level tools: the Z-function, a trie for a set of words, Manacher's algorithm for palindromes and the suffix array, which answers almost any question about substrings.

## Z-function

`z[i]` is the length of the longest common prefix of the string and its suffix starting at `i`. The segment `[l, r)` is the rightmost segment found so far that matches a prefix of the string. It lets us avoid comparing characters again, so everything runs in `O(n)`.

```cpp
vector<int> zFunction(const string& s) {
    int n = s.size();
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) l = i, r = i + z[i];
    }
    return z;
}
```

Pattern search: compute the Z-function of the string `pattern + '#' + text`. Occurrences are the positions where `z` equals the pattern length. Periods: `p` is a period of the string if `z[p] = n − p`.

## Trie

A trie is a tree in which every path from the root reads a prefix of one of the words. It's needed when there are many words: all words starting at position `i` can be checked with a single descent through the trie.

```cpp
struct Trie {
    vector<array<int, 26>> next{array<int, 26>{}};   // 0 means no transition
    vector<bool> term{false};                          // a word ends here
    void add(const string& w) {
        int v = 0;
        for (char c : w) {
            int k = c - 'a';
            if (!next[v][k]) {
                next[v][k] = next.size();
                next.push_back({});
                term.push_back(false);
            }
            v = next[v][k];
        }
        term[v] = true;
    }
};
```

If you add suffix links to a trie, you get the Aho–Corasick automaton: it finds the occurrences of all words in a text in a single pass.

## Palindromes: Manacher's algorithm

Insert a separator between characters: `aba` becomes `#a#b#a#`. Now every palindrome has a center character. `p[i]` is the radius of the palindrome centered at `i`, counting the center. The rightmost palindrome found so far, `[l, r]`, gives a starting value from the mirrored position, and everything runs in `O(n)`.

```cpp
string t = "#";
for (char c : s) t += c, t += '#';
int m = t.size();
vector<int> p(m, 0);
for (int i = 0, l = 0, r = -1; i < m; i++) {
    int k = i > r ? 1 : min(p[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < m && t[i - k] == t[i + k]) k++;
    p[i] = k--;
    if (i + k > r) l = i - k, r = i + k;
}
// in the original string this is a palindrome of length p[i] − 1 starting at (i − p[i] + 1) / 2
```

## Suffix array and LCP

A suffix array is the indices of the suffixes in sorted order. It's built by doubling: sort the suffixes by their first `k` characters, then by `2k`, using the ranks from the previous step as a pair of keys. With an ordinary sort this is `O(n log² n)`, which is enough for `n = 10⁵`.

```cpp
vector<int> suffixArray(const string& s) {
    int n = s.size();
    vector<int> sa(n), rk(n), tmp(n);
    for (int i = 0; i < n; i++) sa[i] = i, rk[i] = s[i];
    for (int k = 1;; k *= 2) {
        auto key = [&](int i) { return pair{rk[i], i + k < n ? rk[i + k] : -1}; };
        sort(sa.begin(), sa.end(), [&](int a, int b) { return key(a) < key(b); });
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (key(sa[i - 1]) < key(sa[i]));
        rk = tmp;
        if (rk[sa[n - 1]] == n - 1) break;   // all ranks are distinct
    }
    return sa;
}
```

`lcp[i]` is the length of the common prefix of the adjacent suffixes `sa[i]` and `sa[i+1]`. Kasai's algorithm computes the array in `O(n)`: when moving to the suffix at the next position, the common prefix decreases by at most 1.

```cpp
vector<int> lcpArray(const string& s, const vector<int>& sa) {
    int n = s.size();
    vector<int> rk(n), lcp(max(n - 1, 0));
    for (int i = 0; i < n; i++) rk[sa[i]] = i;
    for (int i = 0, h = 0; i < n; i++) {
        if (rk[i] == n - 1) { h = 0; continue; }
        int j = sa[rk[i] + 1];
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
        lcp[rk[i]] = h;
        if (h) h--;
    }
    return lcp;
}
```

## Walkthrough: Distinct Substrings

[Distinct Substrings](/problems/cses-2105): how many distinct substrings does a string of length up to `10⁵` have?

Every substring is a prefix of some suffix. Go through the suffixes in sorted order. A suffix of length `L` gives `L` prefixes, but the first `lcp` of them already appeared in the previous suffix. Equal prefixes of sorted suffixes stand next to each other, so you only need to compare with the neighbor. The total is `n(n+1)/2 − Σ lcp`.

```cpp
string s;
cin >> s;
long long n = s.size();
vector<int> sa = suffixArray(s);
vector<int> lcp = lcpArray(s, sa);
long long ans = n * (n + 1) / 2;
for (int x : lcp) ans -= x;
cout << ans << '\n';
```

## Common mistakes

- Forgetting about `z[0]` in the Z-function: by definition it's taken as either `n` or 0; check the statement.
- The separator in `pattern + '#' + text` occurs in the strings themselves.
- A trie with arrays of 26 transitions for a total word length of `10⁶` takes 104 MB with `int`. Count the memory in advance.
- The number of substrings doesn't fit into `int`: `n(n+1)/2` for `n = 10⁵` is about `5·10⁹`.

## Check yourself

?? How do you find all periods of a string with the Z-function?
`p` is a period if `z[p] = n − p`: the suffix from position `p` matches the prefix of the same length. Length `n` is always a period.

?? Why does Manacher's algorithm insert separators?
Without them, even-length palindromes have their center between characters, and you have to compute two arrays. With separators, the center of any palindrome is a character of the new string.

?? Why is the LCP of adjacent suffixes enough to count distinct substrings?
In sorted order, suffixes with a common prefix come in a row. So the longest common prefix of a suffix with any earlier one is its common prefix with the neighbor.

## Further reading

- [Z-function](http://e-maxx.ru/algo/z_function), [Manacher's algorithm](http://e-maxx.ru/algo/palindromes_count), [suffix array](http://e-maxx.ru/algo/suffix_array) and [Aho–Corasick](http://e-maxx.ru/algo/aho_corasick) on e-maxx (in Russian).
- [Z-function](https://cp-algorithms.com/string/z-function.html), [Manacher's algorithm](https://cp-algorithms.com/string/manacher.html) and [Suffix array](https://cp-algorithms.com/string/suffix-array.html) on cp-algorithms.
