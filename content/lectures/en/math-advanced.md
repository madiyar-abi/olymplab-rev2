# Math: advanced techniques

The basic topics, [Number theory](/paths/number-theory/lecture) and [Combinatorics](/paths/combinatorics/lecture), covered GCD, the sieve, the modular inverse and `C(n, k)`. Here is what comes next: powers of powers, matrices, inclusion–exclusion over sets of primes, block sums, symmetries and expected value.

## A power of a power

To compute `a^(b^c) mod p` for a prime `p`, the exponent `b^c` itself can be taken modulo `p − 1`. By Fermat's little theorem `a^(p−1) ≡ 1` if `a` isn't divisible by `p`. So the answer is `power(a, power(b, c, p − 1), p)`. A special case: when `a` is divisible by `p`, the answer is 0 if the exponent is positive and 1 if it's zero. Check how your formula handles this.

## Matrix exponentiation

If the next term of a sequence is a linear combination of several previous ones, the transition is a multiplication by a matrix. Then the `n`-th term is obtained by raising the matrix to the power `n` in `O(k³ log n)`, where `k` is the matrix size. For Fibonacci numbers `(F(n+1), F(n)) = M · (F(n), F(n−1))`, where `M = [[1, 1], [1, 0]]`.

```cpp
const long long MOD = 1e9 + 7;
using Mat = vector<vector<long long>>;
Mat mul(const Mat& a, const Mat& b) {
    int k = a.size();
    Mat c(k, vector<long long>(k, 0));
    for (int i = 0; i < k; i++)
        for (int t = 0; t < k; t++)
            for (int j = 0; j < k; j++) c[i][j] = (c[i][j] + a[i][t] * b[t][j]) % MOD;
    return c;
}
Mat power(Mat a, long long e) {
    int k = a.size();
    Mat r(k, vector<long long>(k, 0));
    for (int i = 0; i < k; i++) r[i][i] = 1;
    for (; e > 0; e >>= 1, a = mul(a, a))
        if (e & 1) r = mul(r, a);
    return r;
}
// F(n) = power({{1, 1}, {1, 0}}, n)[0][1]
```

The same way you count the number of paths of length exactly `k` in a graph (a power of the adjacency matrix) and the number of ways to make a sum with dice when `n` is up to `10¹⁸`.

## Block sums

The sum `Σ f(⌊n / i⌋)` over `i` from 1 to `n` with `n` up to `10¹²` is computed in `O(√n)`: there are at most `2√n` distinct values of `⌊n / i⌋`. All `i` with the same `q = ⌊n / i⌋` form the range `[i, n / q]`.

```cpp
for (long long i = 1, j; i <= n; i = j + 1) {
    long long q = n / i;
    j = n / q;              // the last i with the same value of n / i
    // all i in [i, j] give the same q
}
```

For example, the sum of divisors of all numbers up to `n` equals `Σ i · ⌊n / i⌋`: the number `i` is a divisor of `⌊n / i⌋` numbers.

## Symmetries: Burnside's lemma

How many distinct necklaces of `n` beads in `m` colors are there if rotations are considered the same? The number of classes equals the average, over all rotations, of the number of colorings that the rotation leaves unchanged. A rotation by `i` positions splits the beads into `gcd(i, n)` cycles, and each cycle is painted in one color. The answer: `(1/n) · Σ m^gcd(i, n)` over `i` from 0 to `n − 1`. Division by `n` is multiplication by the inverse.

## Expected value

Two ideas solve most problems. The first is linearity: the expected value of a sum equals the sum of expected values, even if the summands are dependent. The expected number of inversions is the sum over pairs of the probability that this particular pair forms an inversion. The second: for a maximum, `P(max ≤ m)` is more convenient. If `n` values are independent and uniform on `1…k`, then `P(max ≤ m) = (m / k)^n`, and `E[max] = Σ m · (P(max ≤ m) − P(max ≤ m − 1))`.

## Walkthrough: Prime Multiples

[Prime Multiples](/problems/cses-2185): you are given `k ≤ 20` distinct primes and `n ≤ 10¹⁸`. How many numbers from 1 to `n` are divisible by at least one of them?

There are exactly `⌊n / Π S⌋` numbers divisible by all primes of a subset `S`. By inclusion–exclusion, subsets of odd size are added and subsets of even size are subtracted. There are `2²⁰ ≈ 10⁶` subsets, so iterating over masks fits. There's one danger: the product overflows `long long`. As soon as it exceeds `n`, the subset's term is 0. Check this by dividing before multiplying.

```cpp
long long n;
int k;
cin >> n >> k;
vector<long long> p(k);
for (auto& x : p) cin >> x;
long long ans = 0;
for (int mask = 1; mask < (1 << k); mask++) {
    long long prod = 1;
    bool over = false;
    for (int i = 0; i < k && !over; i++)
        if (mask >> i & 1) {
            if (prod > n / p[i]) over = true;   // prod · p[i] > n
            else prod *= p[i];
        }
    if (over) continue;
    if (__builtin_popcount(mask) & 1) ans += n / prod;
    else ans -= n / prod;
}
cout << ans << '\n';
```

## Common mistakes

- Taking the exponent modulo `p` when it should be modulo `p − 1`.
- The product in inclusion–exclusion overflowed and became small or negative.
- In block sums, computing `i · ⌊n / i⌋` modulo as `i % M * (n / i)`, forgetting that `n / i` also goes up to `10¹²`.
- Printing the expected value with the wrong precision or rounding. Read the output format.

## Check yourself

?? Why can the exponent be taken modulo p − 1?
By Fermat's little theorem `a^(p−1) ≡ 1 (mod p)` for `a` not divisible by `p`. So `a^e` depends only on the remainder of `e` divided by `p − 1`.

?? Why are there at most 2√n distinct values of ⌊n / i⌋?
For `i ≤ √n` there are at most `√n` values, because there are that many `i`. For `i > √n` the value `⌊n / i⌋ < √n`, and there are also at most `√n` such values.

?? How many colorings does a rotation by i positions leave unchanged?
The rotation splits the beads into `gcd(i, n)` cycles. A coloring doesn't change if all beads of each cycle have the same color: `m^gcd(i, n)` colorings.

## Further reading

- [Binary exponentiation](http://e-maxx.ru/algo/binary_pow) (matrices are covered there too), [the inclusion–exclusion principle](http://e-maxx.ru/algo/inclusion_exclusion_principle) and [Burnside's lemma](http://e-maxx.ru/algo/burnside_polya) on e-maxx (in Russian).
- [Matrix Exponentiation](https://usaco.guide/plat/matrix-expo) and [Inclusion-Exclusion](https://usaco.guide/plat/PIE) on USACO Guide.
- [Burnside's lemma](https://cp-algorithms.com/combinatorics/burnside.html) on cp-algorithms.
