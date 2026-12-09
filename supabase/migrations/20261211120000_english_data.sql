-- Английская версия данных каталога: названия и описания тем, площадок и олимпиад.
-- Пустая строка — перевода нет, показываем русский текст.

alter table public.paths
  add column title_en       text not null default '',
  add column description_en text not null default '';

alter table public.platforms
  add column name_en        text not null default '',
  add column description_en text not null default '';

alter table public.olympiads
  add column name_en        text not null default '',
  add column period_note_en text not null default '',
  add column note_en        text not null default '';

update public.paths p set title_en = v.title, description_en = v.description
from (values
  ('basics', 'Basics and implementation', 'Input and output, loops, careful implementation of the statement.'),
  ('brute-force', 'Formulas and brute force', 'When the answer is a formula, and when there are few options: recursion, subsets, permutations, backtracking.'),
  ('sorting-greedy', 'Sorting and greedy', 'Sort first, then walk with two pointers or go greedy.'),
  ('two-pointers', 'Two pointers', 'A window sliding along the array, and a sum or condition on a segment in O(n).'),
  ('constructive', 'Constructive', 'Build the answer instead of counting it: permutations, strings, arrays with given properties.'),
  ('binary-search', 'Binary search', 'From searching a sorted array to binary search on the answer.'),
  ('sorting-searching', 'Sorting and searching: structures and tricks', 'set and multiset, monotonic stack, prefix sums with a map, sliding window and events.'),
  ('dp', 'Dynamic programming', 'State, transition, base case. From the frog to the knapsack.'),
  ('graphs', 'Graphs: traversals and shortest paths', 'DFS, BFS, components, bipartiteness, Dijkstra, Floyd.'),
  ('number-theory', 'Number theory', 'Divisibility, GCD, primes, the sieve and modular arithmetic.'),
  ('bitmasks', 'Bit operations', 'XOR, AND, OR, iterating over subsets and bitmask DP.'),
  ('strings', 'Strings', 'From careful string handling to hashing and the prefix function.'),
  ('combinatorics', 'Combinatorics', 'Counting the number of ways, most often modulo 10⁹+7.'),
  ('games', 'Game theory', 'Winning and losing positions, symmetry, Nim and the Sprague–Grundy function.'),
  ('trees', 'Trees', 'Tree traversals, distances and paths, DP on trees.'),
  ('range-queries', 'Range queries', 'Prefix sums, sparse table, Fenwick tree, segment tree.'),
  ('dsu', 'Disjoint set union', 'DSU: merging components, online connectivity, Kruskal.'),
  ('dp-advanced', 'DP: advanced techniques', 'Two strings, intervals, LIS in n log n, bitmasks, broken profile and digit DP: the DP section of CSES.'),
  ('graphs-advanced', 'Graphs: advanced techniques', 'Cycles, topological sort and DP on a DAG, Bellman–Ford, state graphs, binary lifting.'),
  ('graphs-connectivity', 'Graphs: components, Euler paths, flows', 'Strong connectivity and 2-SAT, bridges and articulation points, Euler paths, maximum flow and matchings.'),
  ('trees-advanced', 'Trees: advanced techniques', 'Euler tour, LCA and path differences, rerooting, small to large, centroid, HLD.'),
  ('strings-advanced', 'Strings: advanced techniques', 'Z-function, trie, Manacher''s palindromes, suffix array and LCP: the String section of CSES.'),
  ('range-queries-advanced', 'Range queries: advanced techniques', 'Lazy propagation, composite nodes, descending the tree, offline queries, 2D and persistence.'),
  ('math-advanced', 'Math: advanced techniques', 'Power towers, matrices, inclusion–exclusion, block sums, Burnside and expected value.'),
  ('geometry', 'Geometry', 'Cross product, areas, intersections and the convex hull, in integers with no precision errors.'),
  ('interactive', 'Interactive problems', 'A dialogue with the judge: queries, answers and a limit on their number. Binary search, sorting and constructions from answers.'),
  ('techniques', 'Advanced techniques', 'Meet in the middle, bitset, convex hull trick, DP optimizations, treap, FFT.')
) as v(slug, title, description)
where p.slug = v.slug;

update public.platforms p set name_en = v.name, description_en = v.description
from (values
  ('cf', '', 'Regular rounds and a huge archive of rated problems.'),
  ('atcoder', '', 'Clean problems; ABC is a great start for beginners.'),
  ('cses', '', 'A classic collection of 300+ problems by topic.'),
  ('eolymp', '', 'A large archive of olympiad problems from the CIS.'),
  ('acmp', '', 'A school archive, easy to work through by difficulty.'),
  ('informatics', '', 'Problems by topic and an archive of Russian olympiads.'),
  ('usaco', '', 'The US olympiad: Bronze, Silver, Gold, Platinum. Problems are submitted on QOJ.'),
  ('joi', '', 'The Japanese olympiad: final round and spring camp. Problems are submitted on QOJ.'),
  ('poi', '', 'The Polish olympiad, stages II and III. Problems are submitted on QOJ.'),
  ('noi', 'NOI (China)', 'Chinese NOI and NOIP. Statements are mostly in Chinese. Problems are submitted on QOJ.'),
  ('roi', 'ROI', 'The All-Russian olympiad: regional and final stages. Problems are submitted on QOJ.'),
  ('izho', '', 'The International Zhautykov Olympiad in Almaty. Problems are submitted on QOJ, 2011–2014 on oj.uz.')
) as v(id, name, description)
where p.id = v.id;

update public.olympiads o set name_en = v.name, period_note_en = v.period, note_en = v.note
from (values
  ('izho', '', 'usually in January', 'International Zhautykov Olympiad, Kazakhstan'),
  ('roi', 'ROI, final stage', 'usually in April', 'All-Russian Olympiad in Informatics'),
  ('ejoi', '', 'usually in summer', 'European Junior Olympiad, contestants under 16'),
  ('ioi', '', 'usually July to September', 'International Olympiad in Informatics')
) as v(id, name, period, note)
where o.id = v.id;
