# OlympLab rev2: доводка до релиза — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** превратить каркас в рабочий хаб подготовки к олимпиадам: настоящий каталог, личный прогресс, честный календарь, удобство на телефоне.

**Architecture:** Next.js 16 (App Router, Cache Components) + Supabase (каталог, публичное чтение по RLS). Данные с внешних площадок (Codeforces API, Kenkoooo AtCoder Problems API, CSES) импортируются скриптами в Supabase; личный прогресс без аккаунта — по никам, хранится в localStorage и сверяется через наш route handler.

**Tech Stack:** Next.js 16.5, React 19, Tailwind v4, Supabase (supabase-js), Vitest для чистой логики, Playwright для визуальной проверки.

**Spec:** выбор пользователя «вариант 3 — хаб подготовки» (см. разговор от 2026-12-08); дизайн — минимализм в духе Supabase, две темы, лого `{}`.

## Критерии готовности («идеально»)

1. Нет ни одной мёртвой кнопки и ни одной выдуманной даты или ссылки на живом сайте.
2. Каталог — сотни реальных задач с CF/CSES/AtCoder, фильтры и пагинация на сервере, страница грузится быстро.
3. Человек вводит ник CF и/или AtCoder — решённые задачи отмечаются в каталоге и темах; можно отметить вручную (CSES).
4. Календарь: реальные ближайшие раунды CF/AtCoder из API + олимпиады без выдуманных дат.
5. Поиск ⌘K работает.
6. Сайт удобен на телефоне (навигация есть, таблицы не ломаются).
7. 404, загрузка, метаданные, OG-картинка, sitemap, robots.
8. Сборка, линт, тесты зелёные; визуальная проверка обеих тем на десктопе и телефоне; ревью кода без серьёзных замечаний.

## Global Constraints

- Весь интерфейс на русском; `plural()` для всех счётчиков.
- Только существующие токены цветов из `globals.css`; новые анимации — через классы в `globals.css`, с отключением при `prefers-reduced-motion`.
- Чтение каталога — только через функции `src/lib/db.ts` с `"use cache"`; секретный ключ Supabase никогда не попадает в клиент или в git (скрипты импорта читают `SUPABASE_SECRET_KEY` из `.env.local`).
- Не выдумывать факты: каждая внешняя ссылка в сидах проверяется `curl` (код 200/3xx); даты олимпиад — только если подтверждены источником, иначе «обычно в <месяц>».
- Каждый этап заканчивается коммитом и пушем в `main` (автодеплой на olymplab.dev).

## Review Focus

- Ник не существует / API площадки недоступно → понятное сообщение, каталог продолжает работать (тест в Task 4).
- Пустой результат фильтров / страница пагинации за пределами → «Ничего не нашлось», без падения (тест в Task 3).
- Задача AtCoder встречается в нескольких контестах (abs/arc089_a) → считается решённой по id задачи (тест в Task 4).
- Узкий экран 375px → нет горизонтального скролла страницы (проверка в Task 7).
- Повторный запуск импорта → без дублей (upsert по url, тест нормализации в Task 3).

---

### Task 1: Тесты + честный календарь

**Files:**
- Create: `vitest.config.ts`, `src/lib/format.test.ts`, `src/lib/contests.ts`, `src/lib/contests.test.ts`
- Create: `supabase/migrations/20261208190000_olympiads_honest.sql`
- Modify: `src/lib/data.ts`, `src/lib/db.ts`, `src/app/(app)/olympiads/page.tsx`, `src/app/(app)/page.tsx`, `package.json` (script `test`)

**Interfaces:**
- Produces: `type Contest = { id: string; name: string; platform: "Codeforces" | "AtCoder"; start: string /* ISO */; durationMin: number; url: string }`; `parseCodeforcesContests(json: unknown): Contest[]` (только `phase === "BEFORE"`, по возрастанию даты); `getUpcomingContests(): Promise<Contest[]>` в `db.ts` (`"use cache"`, `cacheLife("minutes")`, ошибки сети → `[]`).
- Olympiad: колонка `start_date` → `typical_month int (1..12)` + `period_note text`; тип `Olympiad.typicalMonth: number`.

- [ ] Vitest: `plural(1|2|5|21|11, …)` → «1 задача / 2 задачи / 5 задач / 21 задача / 11 задач»; `formatDate("2026-12-12")` → «12 декабря 2026 г.».
- [ ] `parseCodeforcesContests` тест: фикстура с BEFORE/FINISHED — остаются только BEFORE, отсортированы, url `https://codeforces.com/contests/{id}`.
- [ ] AtCoder: ближайшие контесты — со страницы `https://atcoder.jp/contests/` нет JSON; берём только CF, AtCoder — ссылкой на календарь (честно).
- [ ] Миграция: заменить выдуманные даты на месяц проведения, убрать строку «Codeforces Round» из таблицы олимпиад; проверить все url олимпиад `curl -sIL`.
- [ ] Страница «Олимпиады»: блок «Ближайшие раунды» (live) + «Олимпиады» (месяц). Обзор: справа ближайшие раунды.
- [ ] `npm test`, build, lint; коммит, пуш.

### Task 2: Телефон, 404, загрузка, мёртвые кнопки

**Files:** Create `src/components/mobile-nav.tsx`, `src/app/not-found.tsx`, `src/app/(app)/loading.tsx`; Modify `topbar.tsx`, `sidebar.tsx` (вынести `nav` в `src/components/nav.ts`), таблицы (`overflow-x-auto`).

- [ ] `nav.ts` экспортирует `navItems` — общий список для сайдбара и мобильной навигации.
- [ ] Мобильная нижняя панель (`md:hidden`, fixed bottom, 5 пунктов без «Обсуждений»).
- [ ] «Войти» убрать; на его место позже (Task 4) встанет кнопка «Мой прогресс».
- [ ] 404 в стиле сайта; `loading.tsx` со скелетоном.
- [ ] Playwright 375px: нет горизонтального скролла на всех страницах; коммит, пуш.

### Task 3: Настоящий каталог

**Files:** Create `scripts/import-catalog.mts`, `src/lib/catalog.ts`, `src/lib/catalog.test.ts`, migration `…_catalog_rating.sql`; Modify `db.ts`, `problems/page.tsx`, `problem-browser.tsx` → серверные фильтры.

**Interfaces:**
- `normalizeProblemUrl(url: string): string` — CF `…/problemset/problem/{c}/{i}` и `…/contest/{c}/problem/{i}` → одна форма; AtCoder → `https://atcoder.jp/contests/{contest}/tasks/{task}`; CSES → `https://cses.fi/problemset/task/{id}`.
- `ratingToDifficulty(rating: number | null): Difficulty` — `<1300` easy, `<1900` medium, иначе hard; null → medium.
- `translateTag(tag: string): string` — словарь CF-тегов → русский, неизвестный тег без изменений.
- `getProblemsPage(f: { q?: string; platform?: string; difficulty?: Difficulty; tag?: string; page: number }): Promise<{ items: Problem[]; total: number }>`, 30 на страницу.
- Колонка `problems.rating int null`.

- [ ] Тесты на три функции (включая обе формы CF-ссылки и неизвестный тег).
- [ ] Импорт: CF `problemset.problems` (рейтинг 800–2400, ≤ 1500 задач), CSES — названия со страницы problemset, AtCoder — `kenkoooo.com/atcoder/resources/problems.json` + `problem-models.json` (ABC C–F). Upsert по `url`; повторный запуск без дублей. Задачи тем сохраняются.
- [ ] Страница задач: фильтры в URL (`?q=&platform=&difficulty=&page=`), серверный запрос внутри `<Suspense>`, пагинация, «Ничего не нашлось». Рейтинг CF в таблице.
- [ ] Коммит, пуш.

### Task 4: Мой прогресс по никам

**Files:** Create `src/app/api/solved/route.ts`, `src/lib/solved.ts`, `src/lib/solved.test.ts`, `src/components/progress-provider.tsx`, `src/components/progress-dialog.tsx`, `src/components/solved-mark.tsx`; Modify topbar, ProblemCard/строки таблиц, темы.

**Interfaces:**
- `solvedKeysFromCodeforces(json: unknown): string[]` (вердикт `OK` → ключ `cf:{contestId}/{index}`), `solvedKeysFromAtcoder(json: unknown): string[]` (`result === "AC"` → `at:{problem_id}`), `problemKey(url: string): string | null` (из url задачи тот же ключ; CSES → `cses:{id}`).
- `GET /api/solved?cf=&at=` → `{ keys: string[]; errors: { cf?: string; at?: string } }`, кэш ответа 5 минут.
- `useProgress(): { handles; setHandles; isSolved(url): boolean; toggleManual(url); loading; errors }` — localStorage `olymplab:handles`, `olymplab:manual`.

- [ ] Тесты: только OK/AC попадают; дубль задачи в разных контестах AtCoder → один ключ; несуществующий ник → `errors.cf`.
- [ ] Диалог «Мой прогресс» (ники), отметки ✓ в каталоге и темах, ручная отметка, прогресс-бар темы «5 / 12», на обзоре «Продолжить тему».
- [ ] Коммит, пуш.

### Task 5: Поиск ⌘K

**Files:** Create `src/components/command-menu.tsx`, `src/app/api/search/route.ts`; Modify topbar.

- [ ] ⌘K / Ctrl+K / клик открывает палитру: разделы сайта, темы, задачи (поиск по названию через `/api/search?q=`, 8 результатов, debounce 200 мс); стрелки + Enter, Esc закрывает.
- [ ] Коммит, пуш.

### Task 6: SEO и метаданные

**Files:** Create `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/opengraph-image.tsx`; Modify `layout.tsx` (`metadataBase`, шаблон заголовков), `generateMetadata` на страницах тем.

- [ ] Коммит, пуш.

### Task 7: Финальная проверка

- [ ] Playwright: все страницы, обе темы, 1440px и 375px; консоль без ошибок.
- [ ] Ревью доступности (web-design-guidelines) и кода (code-review) — исправить серьёзное.
- [ ] Обновить README (что это, как запустить, как импортировать каталог).
- [ ] Коммит, пуш, итоговый отчёт.
