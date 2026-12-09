# Strings

Most string problems are solved by careful work with characters and counting. For finding substrings and comparing pieces of a string there are a few standard tools: hashes, the prefix function and the Z-function.

## Basic tricks

- Character frequencies: `int cnt[26]`, with index `c - 'a'`.
- A palindrome is checked by comparing the string with its reverse or with two pointers from the ends.
- `s.substr(pos, len)` creates a new string in `O(len)`. Inside a loop this easily turns into `O(n²)`.
- Concatenating with `s = s + c` copies the whole string. Write `s += c`.

## Polynomial hash

A hash turns a substring into a number so that equal substrings give equal numbers. After `O(n)` precomputation, the hash of any substring is computed in `O(1)`, and two substrings are compared by their hashes.

```cpp
const long long M = 1'000'000'007, B = 131;
int n = s.size();
vector<long long> h(n + 1, 0), p(n + 1, 1);
for (int i = 0; i < n; i++) {
    h[i + 1] = (h[i] * B + s[i]) % M;
    p[i + 1] = p[i] * B % M;
}
// the hash of the substring s[l..r) in O(1)
auto get = [&](int l, int r) { return ((h[r] - h[l] * p[r - l]) % M + M) % M; };
```

Different strings sometimes give the same hash. To make this almost never happen, use two different moduli or a base chosen at random at startup.

## Prefix function

`pi[i]` is the length of the longest proper prefix of `s[0..i]` that is also its suffix. With it a pattern is found in a text in `O(n + m)`: concatenate `pattern + '#' + text` and find the positions where `pi` equals the pattern length.

```cpp
vector<int> prefixFunction(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int k = pi[i - 1];
        while (k > 0 && s[i] != s[k]) k = pi[k - 1];
        if (s[i] == s[k]) k++;
        pi[i] = k;
    }
    return pi;
}
```

The Z-function solves the same problems: `z[i]` is the length of the longest common prefix of the string and its suffix starting at `i`.

## Walkthrough: Prefixes and Suffixes

[Prefixes and Suffixes](/problems/cf-432D): for each prefix of the string that matches its suffix, print how many times it occurs in the string.

The lengths of such prefixes form the chain `n`, `pi[n−1]`, `pi[pi[n−1]−1]`, … Each position `i` is the end of an occurrence of the prefix of length `pi[i]`, and therefore of all shorter prefixes in its chain. Count how many times each value of `pi` occurs, push the counts from longer prefixes to shorter ones, and add one for the prefix itself.

```cpp
int n = s.size();
vector<int> pi = prefixFunction(s);
vector<long long> cnt(n + 1, 0);
for (int i = 0; i < n; i++) cnt[pi[i]]++;
for (int len = n; len >= 1; len--) cnt[pi[len - 1]] += cnt[len];
for (int len = 1; len <= n; len++) cnt[len]++;     // the prefix itself
vector<int> lens;
for (int len = n; len > 0; len = pi[len - 1]) lens.push_back(len);
reverse(lens.begin(), lens.end());
cout << lens.size() << '\n';
for (int len : lens) cout << len << ' ' << cnt[len] << '\n';
```

## Common mistakes

- A single-modulus hash against anti-hash tests that the problem authors prepared in advance.
- A negative result after subtraction in the hash formula.
- Signed `char`: characters outside ASCII give negative codes.
- The separator `#` occurs in the strings themselves.

## Check yourself

?? Why do you take a large modulus or two moduli when comparing substrings by hashes?
So that the probability of different strings having equal hashes is negligible. With a single modulus around 10⁹ and many comparisons, collisions become real, especially on specially crafted tests.

?? What does the prefix function `π[i]` store?
The length of the longest proper prefix of `s[0..i]` that is also its suffix.

?? How do you find all occurrences of `t` in `s` with the prefix function?
Compute it for the string `t + '#' + s`. Every position where the value equals `|t|` marks the end of an occurrence.

## Further reading

- [String hashing](http://e-maxx.ru/algo/string_hashes), [the prefix function](http://e-maxx.ru/algo/prefix_function) and [the Z-function](http://e-maxx.ru/algo/z_function) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [Hashing](https://algorithmica.org/ru/hashing) and [substring search](https://algorithmica.org/ru/string-searching) on Algorithmica (in Russian).
- [String Hashing](https://usaco.guide/gold/hashing) on USACO Guide.
- Next step: the lecture [Strings: advanced techniques](/paths/strings-advanced/lecture).
