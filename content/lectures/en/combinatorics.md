# Combinatorics

Combinatorics answers the question "how many ways?". The answer is usually huge, so it's printed modulo something, most often `10⁹ + 7`. Almost all problems come down to a few formulas and careful work with the modulus.

## Basic rules

- **The sum rule:** if the ways split into non-overlapping groups, their counts are added.
- **The product rule:** if the choice is made in steps and the number of options at each step doesn't depend on the previous ones, the counts are multiplied.
- **Permutations** of `n` distinct elements: `n!`.
- **Combinations**, choosing `k` of `n` without regard to order: `C(n, k) = n! / (k! · (n − k)!)`.
- **Stars and bars:** distributing `n` identical items into `k` boxes gives `C(n + k − 1, k − 1)`.

## C(n, k) modulo a prime

You can't divide modulo, so factorials and their inverses are precomputed. For a prime modulus the inverse is found by fast exponentiation to the power `M − 2`.

```cpp
const int MOD = 1e9 + 7, N = 1e6;
long long fact[N + 1], inv[N + 1];

long long power(long long a, long long e) {
    long long r = 1;
    for (a %= MOD; e > 0; e >>= 1, a = a * a % MOD)
        if (e & 1) r = r * a % MOD;
    return r;
}

void init() {
    fact[0] = 1;
    for (int i = 1; i <= N; i++) fact[i] = fact[i - 1] * i % MOD;
    inv[N] = power(fact[N], MOD - 2);
    for (int i = N; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
}

long long C(int n, int k) {
    if (k < 0 || k > n) return 0;
    return fact[n] * inv[k] % MOD * inv[n - k] % MOD;
}
```

After `O(N)` precomputation, each `C(n, k)` is computed in `O(1)`.

## Pascal's triangle

If `n` is small (up to a few thousand) or the modulus isn't prime, use `C(n, k) = C(n − 1, k − 1) + C(n − 1, k)`. It's an `O(n²)` DP with no division.

## Inclusion–exclusion

To count objects that have none of the "bad" properties, subtract from the total the objects with at least one property, add back the objects with two, and so on. Example: the count of numbers up to `n` divisible by neither 2 nor 3 is `n − ⌊n/2⌋ − ⌊n/3⌋ + ⌊n/6⌋`.

## Walkthrough: Ski Resort

[Ski Resort](/problems/cf-1840C): you need to choose at least `k` consecutive days, on each of which the temperature is at most `q`. How many ways are there?

Split the days into maximal runs of suitable days. A segment lies entirely inside one run. In a run of length `L` there are `1 + 2 + … + t = t(t + 1) / 2` segments of length at least `k`, where `t = L − k + 1`. That's a sum over lengths: length `k` gives `t` segments, length `k + 1` gives `t − 1`, and so on.

```cpp
long long ans = 0, run = 0;
auto closeRun = [&]() {
    if (run >= k) {
        long long t = run - k + 1;
        ans += t * (t + 1) / 2;
    }
    run = 0;
};
for (int i = 0; i < n; i++) {
    if (a[i] <= q) run++;
    else closeRun();
}
closeRun();
cout << ans << '\n';
```

## Common mistakes

- `C(n, k)` with `k > n` or `k < 0` isn't handled and goes out of the array.
- Overflow when multiplying three factors without taking the modulo in between.
- Order matters, but combinations were counted (or vice versa).
- The modulus isn't prime, but the inverse is found with Fermat's little theorem.

## Check yourself

?? How do you quickly compute many `C(n, k)` modulo a prime?
Precompute factorials and their inverses up to the maximum `n`. Then `C(n, k) = fact[n] · inv[k] · inv[n-k]`, each in O(1).

?? When is Pascal's triangle more convenient than factorials?
When `n` is small (up to a few thousand) or the modulus isn't prime and there are no inverses: `C(n, k) = C(n-1, k-1) + C(n-1, k)` uses only addition.

?? How many numbers from 1 to 100 are divisible by 2 or by 3?
50 + 33 − 16 = 67 by inclusion–exclusion: multiples of 6 were counted twice.

## Further reading

- [Binomial coefficients](http://e-maxx.ru/algo/binomial_coeff) and [the modular inverse](http://e-maxx.ru/algo/reverse_element) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [Combinatorics](https://algorithmica.org/ru/combinatorics) on Algorithmica (in Russian).
- [Combinatorics](https://usaco.guide/gold/combo) on USACO Guide.
- Next step: the lecture [Math: advanced techniques](/paths/math-advanced/lecture).
