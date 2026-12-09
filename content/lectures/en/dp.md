# Dynamic programming

Dynamic programming solves a problem through the answers to smaller subproblems of the same kind. Each subproblem is solved once and remembered. Any DP is described by three things: the **state**, the **transition** and the **base case**.

## How to come up with a DP

1. **State.** What do you need to know about a prefix to continue the solution? Usually it's `dp[i]`, the answer for the first `i` elements. If that's not enough, add a parameter: `dp[i][w]` for the first `i` items and weight `w`.
2. **Transition.** How is the answer for `i` expressed through smaller states? Often you enumerate the last action: the last step, the last coin, the last item.
3. **Base case.** The answer for the smallest state, for example `dp[0] = 0` or `dp[0] = 1`.
4. **Order.** Compute the states so that everything a transition needs is already computed.
5. **Answer.** Where it lies: `dp[n]`, the maximum over all `dp[i]`, or something else.

## Example: ways to make a sum

In how many ways can you get the sum `x` with dice throws (order matters)? State: `dp[s]` is the number of ways to make `s`. The last throw is from 1 to 6, so `dp[s] = dp[s−1] + … + dp[s−6]`. Base case: `dp[0] = 1`, the empty sequence.

```cpp
const int MOD = 1e9 + 7;
vector<long long> dp(x + 1, 0);
dp[0] = 1;
for (int s = 1; s <= x; s++)
    for (int d = 1; d <= 6 && d <= s; d++)
        dp[s] = (dp[s] + dp[s - d]) % MOD;
cout << dp[x] << '\n';
```

## 0-1 knapsack

There are items with weight `w[i]` and value `c[i]`. You need the maximum total value with weight at most `W`. State: `dp[j]` is the best value with weight at most `j`. To take each item at most once, the weight is iterated **from top to bottom**:

```cpp
vector<long long> dp(W + 1, 0);
for (int i = 0; i < n; i++)
    for (int j = W; j >= w[i]; j--)
        dp[j] = max(dp[j], dp[j - w[i]] + c[i]);
```

If you iterate the weight from bottom to top, one item can go into the knapsack many times. That's a different problem, the unbounded knapsack.

## Complexity

The number of states times the number of transitions from each. For the knapsack it's `O(n · W)`.

## Walkthrough: Vacation

[Vacation](/problems/atcoder-dp-c): on each of `N` days you choose one of three activities, each with its own happiness, and you can't do the same activity two days in a row. Find the maximum happiness.

A single number `dp[i]` isn't enough: to choose the activity for day `i`, you need to know what happened yesterday. Add it to the state: `dp[i][j]` is the best result over the first `i` days if activity `j` is chosen on day `i`. Transition: `dp[i][j] = h[i][j] + max(dp[i−1][k])` over `k ≠ j`. It's enough to store three numbers for the previous day.

```cpp
array<long long, 3> dp = {0, 0, 0};
for (int i = 0; i < n; i++) {
    array<long long, 3> h, nd;
    cin >> h[0] >> h[1] >> h[2];
    for (int j = 0; j < 3; j++)
        nd[j] = h[j] + max(dp[(j + 1) % 3], dp[(j + 2) % 3]);
    dp = nd;
}
cout << *max_element(dp.begin(), dp.end()) << '\n';
```

The trick is general: if a transition lacks information, add it to the state.

## Common mistakes

- The state lacks information, and the transition depends on something `dp` doesn't know.
- A wrong base case: `dp[0] = 0` where `1` is needed, or forgetting to forbid unreachable states (for a minimum, fill them with infinity).
- Computing a state before the states it depends on.
- Forgetting to take the modulo in one of the terms.

## Check yourself

?? What does a DP solution consist of?
A state (what `dp[i]` stores), a transition (how to compute it from smaller states), a base case, and an evaluation order in which the needed values are already ready.

?? Why, in a 0-1 knapsack with a one-dimensional array, is the weight iterated from larger to smaller?
So that `dp[w - weight]` still refers to the previous item. Going bottom to top, one item can be taken several times: that's the unbounded knapsack.

?? How long will a DP with `n·W` states and an O(1) transition take?
O(n·W). With `n = 100` and `W = 10⁵` that's 10⁷ operations, which is fast.

## Further reading

- [Introduction to DP](https://usaco.guide/gold/intro-dp) on USACO Guide.
- [Competitive Programmer's Handbook](https://cses.fi/book/book.pdf): chapter 7 is about DP, with matching CSES problems.
- Next step: the lecture [DP: advanced techniques](/paths/dp-advanced/lecture).
