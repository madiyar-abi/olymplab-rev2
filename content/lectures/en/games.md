# Game theory

Two players move in turn, there are no draws and no randomness, and the player who can't move loses. Both play optimally, and you need to find out who wins. Almost all such problems are solved with one idea: split positions into winning and losing ones.

## Winning and losing positions

A position is **losing** if every move from it leads to a winning one. It's **winning** if there is at least one move to a losing one. A position with no moves is losing: there's nothing to move. Hence a DP over positions, starting from the final ones.

Example: from a pile you can take as many stones as listed in the set `moves`.

```cpp
vector<bool> win(n + 1, false);   // win[0] = false: no moves
for (int i = 1; i <= n; i++)
    for (int m : moves)
        if (m <= i && !win[i - m]) win[i] = true;
```

A useful trick: compute the table for small positions and look for a pattern. Often the answer is periodic or depends on parity. But be sure to check the guess by brute force on larger values before submitting.

## Symmetry and parity

The "copy your opponent" strategy: if the second player can always answer with a mirrored move, they won't run out of moves before the first player does. Another common trick is to count how many moves there will be in total. If that number doesn't depend on how the game goes (each move decreases something by exactly 1), its parity determines the winner.

## Nim

There are several piles, and on each move you take any positive number of stones from one pile. The first player wins if and only if the XOR of the pile sizes is non-zero.

Why: from a position with zero XOR, any move makes it non-zero, because exactly one pile changes. And from a position with XOR `s ≠ 0` there is a pile `a` with `a xor s < a`. Leave `a xor s` stones in it, and the XOR becomes zero.

```cpp
int s = 0;
for (int x : a) s ^= x;
cout << (s ? "first" : "second") << '\n';
```

## The Sprague–Grundy function

When a game is a sum of independent games (each move is made in one of them), each position is assigned a Grundy number: `g(v) = mex{g(u)}` over all moves `v → u`, where `mex` is the smallest non-negative number not in the set. A position is losing exactly when `g = 0`. For a sum of games the Grundy number equals the XOR of the summands' numbers, so any such game reduces to Nim.

```cpp
// movesFrom(v) is the positions reachable from v; they depend on the problem
vector<int> g(N + 1);
for (int v = 0; v <= N; v++) {
    set<int> seen;
    for (int u : movesFrom(v)) seen.insert(g[u]);
    int mex = 0;
    while (seen.count(mex)) mex++;
    g[v] = mex;
}
```

## Walkthrough: Nim Game II

[Nim Game II](/problems/cses-1098): there are `n` piles, and on each move you can take 1, 2 or 3 stones from one pile. Who wins?

The piles are independent, so this is a sum of games, and we need the Grundy number of a single pile. Compute: `g(0) = 0`, `g(1) = mex{0} = 1`, `g(2) = mex{1, 0} = 2`, `g(3) = mex{2, 1, 0} = 3`, `g(4) = mex{3, 2, 1} = 0`. After that everything repeats with period 4: `g(x) = x mod 4`. The answer is the XOR of the remainders.

```cpp
int t;
cin >> t;
while (t--) {
    int n;
    cin >> n;
    int s = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        s ^= x % 4;
    }
    cout << (s ? "first" : "second") << '\n';
}
```

## Common mistakes

- The pattern was guessed from three examples. Check it by brute force up to at least a hundred.
- Mixing up the rules: "can't move, you lose" and "took the last stone, you lose" (the misère game) give different answers.
- Adding Grundy numbers with ordinary addition instead of XOR.
- Forgetting that the `mex` of an empty set is 0: a position with no moves has `g = 0`.

## Check yourself

?? Why is a position with no moves losing?
The player to move can't make a move, and by the rules that's a loss. The DP is built from such positions: the others are determined through them.

?? Ordinary Nim with piles 1, 2 and 3: who wins?
1 xor 2 xor 3 = 0, so the player to move loses: any of their moves makes the XOR non-zero, and the opponent brings it back to zero.

?? A game is the sum of two games with Grundy numbers 5 and 3. Is the position winning?
Yes: the Grundy number of the sum is 5 xor 3 = 6, which isn't zero.

## Further reading

- [The Sprague–Grundy theorem. Nim](http://e-maxx.ru/algo/sprague_grundy) and [games on arbitrary graphs](http://e-maxx.ru/algo/games_on_graphs) on e-maxx (in Russian).
- [Sprague-Grundy theorem. Nim](https://cp-algorithms.com/game_theory/sprague-grundy-nim.html) and [Games on arbitrary graphs](https://cp-algorithms.com/game_theory/games_on_graphs.html) on cp-algorithms.
