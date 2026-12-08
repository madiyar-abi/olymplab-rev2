// Маршруты по темам: задачи в порядке, в котором их стоит решать.
// Пока статикой, потом переедет в Supabase.

export type PathProblem = {
  title: string;
  url: string;
  source: string;
};

export type Path = {
  slug: string;
  title: string;
  level: "Новичок" | "Средний" | "Продвинутый";
  description: string;
  problems: PathProblem[];
};

const cses = (id: number, title: string): PathProblem => ({
  title,
  url: `https://cses.fi/problemset/task/${id}`,
  source: "CSES",
});

const atcoder = (contest: string, task: string, title: string): PathProblem => ({
  title,
  url: `https://atcoder.jp/contests/${contest}/tasks/${task}`,
  source: "AtCoder",
});

export const paths: Path[] = [
  {
    slug: "basics",
    title: "Основы и реализация",
    level: "Новичок",
    description: "Ввод-вывод, циклы, аккуратная реализация условия.",
    problems: [
      cses(1068, "Weird Algorithm"),
      cses(1083, "Missing Number"),
      cses(1069, "Repetitions"),
      cses(1094, "Increasing Array"),
      cses(1070, "Permutations"),
    ],
  },
  {
    slug: "sorting-greedy",
    title: "Сортировка и жадность",
    level: "Новичок",
    description: "Сортируем, а потом идём двумя указателями или жадно.",
    problems: [
      cses(1621, "Distinct Numbers"),
      cses(1084, "Apartments"),
      cses(1090, "Ferris Wheel"),
      cses(1091, "Concert Tickets"),
      cses(1619, "Restaurant Customers"),
      cses(1629, "Movie Festival"),
      cses(1640, "Sum of Two Values"),
      cses(1643, "Maximum Subarray Sum"),
    ],
  },
  {
    slug: "binary-search",
    title: "Бинпоиск по ответу",
    level: "Средний",
    description: "Когда проверить ответ проще, чем найти его.",
    problems: [cses(1620, "Factory Machines"), cses(1085, "Array Division")],
  },
  {
    slug: "dp",
    title: "Динамическое программирование",
    level: "Средний",
    description: "Состояние, переход, база. От лягушки до рюкзака.",
    problems: [
      atcoder("dp", "dp_a", "Frog 1"),
      atcoder("dp", "dp_b", "Frog 2"),
      atcoder("dp", "dp_c", "Vacation"),
      cses(1633, "Dice Combinations"),
      cses(1634, "Minimizing Coins"),
      cses(1635, "Coin Combinations I"),
      cses(1636, "Coin Combinations II"),
      cses(1637, "Removing Digits"),
      cses(1638, "Grid Paths"),
      atcoder("dp", "dp_d", "Knapsack 1"),
      cses(1158, "Book Shop"),
      atcoder("dp", "dp_e", "Knapsack 2"),
    ],
  },
  {
    slug: "graphs",
    title: "Графы: обходы и кратчайшие пути",
    level: "Средний",
    description: "DFS, BFS, компоненты, двудольность, Дейкстра, Флойд.",
    problems: [
      cses(1192, "Counting Rooms"),
      cses(1193, "Labyrinth"),
      cses(1666, "Building Roads"),
      cses(1667, "Message Route"),
      cses(1668, "Building Teams"),
      cses(1671, "Shortest Routes I"),
      cses(1672, "Shortest Routes II"),
    ],
  },
  {
    slug: "range-queries",
    title: "Запросы на отрезках",
    level: "Продвинутый",
    description: "Префиксные суммы, разреженная таблица, Фенвик, дерево отрезков.",
    problems: [
      cses(1646, "Static Range Sum Queries"),
      cses(1647, "Static Range Minimum Queries"),
      cses(1648, "Dynamic Range Sum Queries"),
      cses(1649, "Dynamic Range Minimum Queries"),
      cses(1650, "Range Xor Queries"),
      cses(1651, "Range Update Queries"),
    ],
  },
];

export function getPath(slug: string) {
  return paths.find((p) => p.slug === slug);
}
