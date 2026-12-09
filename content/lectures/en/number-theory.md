# Number theory

In olympiad problems, number theory is a small set of tools that come up all the time: GCD, primes, factorization and modular arithmetic.

## GCD and LCM

The Euclidean algorithm: `gcd(a, b) = gcd(b, a mod b)`, and `gcd(a, 0) = a`. It runs in `O(log min(a, b))`. C++17 has a ready-made `std::gcd`.

The least common multiple is `lcm(a, b) = a / gcd(a, b) * b`. Divide before multiplying, otherwise the product overflows.

## Primality and factorization

A number `n` is either prime or has a divisor at most `√n`. So primality testing and factorization run in `O(√n)`:

```cpp
vector<pair<long long, int>> factorize(long long n) {
    vector<pair<long long, int>> f;   // {prime, exponent}
    for (long long p = 2; p * p <= n; p++)
        if (n % p == 0) {
            int k = 0;
            while (n % p == 0) n /= p, k++;
            f.push_back({p, k});
        }
    if (n > 1) f.push_back({n, 1});   // one large prime factor is left
    return f;
}
```

## The sieve of Eratosthenes

If you need primes for all numbers up to `N`, cross out the multiples of each prime. The complexity is `O(N log log N)`.

```cpp
vector<bool> composite(N + 1, false);
for (int i = 2; 1LL * i * i <= N; i++)
    if (!composite[i])
        for (int j = i * i; j <= N; j += i) composite[j] = true;
```

If the array stores the smallest prime divisor instead of a flag, any number up to `N` can be factorized in `O(log N)`.

## Modular arithmetic

When the answer is huge, you're asked to print it modulo something, usually `10⁹ + 7`. Addition, subtraction and multiplication can be taken modulo at every step:

- `(a + b) % M`;
- `(a - b + M) % M`, so as not to get a negative number;
- `a * b % M`: with `a, b < M ≈ 10⁹` the product fits into `long long`.

You can't divide modulo. Instead of dividing by `b`, multiply by its inverse. For a prime `M`, by Fermat's little theorem it equals `b^(M−2) mod M`, and it's computed with fast exponentiation:

```cpp
long long power(long long a, long long e, long long M) {
    long long r = 1;
    a %= M;
    while (e > 0) {
        if (e & 1) r = r * a % M;
        a = a * a % M;
        e >>= 1;
    }
    return r;
}
// the inverse of b modulo a prime M: power(b, M - 2, M)
```

## Walkthrough: Divide and Equalize

[Divide and Equalize](/problems/cf-1881D): in one operation you can choose a divisor `x` of `a_i`, divide `a_i` by `x` and multiply another number by `x`. Can you make all numbers equal?

The product of all numbers doesn't change: prime factors only move between numbers. If at the end all numbers are equal, then for each prime `p` its total exponent is divisible by `n`. The converse is also true: if it's divisible, give each number an equal share. It remains to factorize the numbers by trial division up to the square root (`a ≤ 10⁶`) and add up the exponents.

```cpp
map<int, int> cnt;                 // prime → total exponent
for (int x : a) {
    for (int p = 2; p * p <= x; p++)
        while (x % p == 0) { cnt[p]++; x /= p; }
    if (x > 1) cnt[x]++;
}
bool ok = true;
for (auto [p, c] : cnt)
    if (c % n != 0) ok = false;
cout << (ok ? "YES" : "NO") << '\n';
```

## Common mistakes

- The loop condition `p * p <= n` overflows in `int` for large `n`.
- A negative remainder after subtraction.
- Trying to "divide" modulo with ordinary division.
- A sieve up to 10⁹: there isn't that much memory, you need a different approach.

## Check yourself

?? How fast is the Euclidean algorithm?
O(log min(a, b)): every two steps the smaller number at least halves.

?? How do you find the inverse of `a` modulo a prime `p`?
By Fermat's little theorem: `a^(p−2) mod p`, with fast exponentiation. This only works if `a` is not divisible by `p`.

?? Why does the sieve of Eratosthenes run in O(n log log n) rather than O(n log n)?
Only multiples of primes are crossed out, and the sum of `n/p` over primes `p ≤ n` grows like `n log log n`.

## Further reading

- [The Euclidean algorithm](http://e-maxx.ru/algo/euclid_algorithm), [the sieve of Eratosthenes](http://e-maxx.ru/algo/eratosthenes_sieve), [binary exponentiation](http://e-maxx.ru/algo/binary_pow) and [the modular inverse](http://e-maxx.ru/algo/reverse_element) on e-maxx (in Russian; the same articles in English are on cp-algorithms.com).
- [The sieve of Eratosthenes](https://algorithmica.org/ru/eratosthenes) and [the Euclidean algorithm](https://algorithmica.org/ru/euclid) on Algorithmica (in Russian).
- [Divisibility](https://usaco.guide/gold/divisibility) and [Modular Arithmetic](https://usaco.guide/gold/modular) on USACO Guide.
- Next step: the lecture [Math: advanced techniques](/paths/math-advanced/lecture).
