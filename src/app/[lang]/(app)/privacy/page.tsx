import type { Metadata } from "next";
import { Link } from "@/components/i18n";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Персональные данные",
  description: "Какие данные хранит olymplab, зачем и как их удалить.",
};

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Без входа",
    body: (
      <>
        Ники Codeforces и AtCoder, отметки решённых, отложенные задачи и история тренировок хранятся только в этом браузере (localStorage). На
        сервер уходят лишь ники: по ним сайт спрашивает у Codeforces и AtCoder список решённых задач.
      </>
    ),
  },
  {
    title: "После входа через GitHub или Google",
    body: (
      <>
        Мы получаем аватар (а от GitHub ещё и ник) и создаём профиль. Почта нужна только для входа: она хранится в Supabase и на сайте
        нигде не показывается, имя из Google мы не берём. Всё, что вы заполняете в профиле
        (о себе, город или школа, ники на площадках), посты, комментарии и лайки видны всем. Прогресс (ники, отметки, отложенные задачи,
        прочитанные лекции, история тренировок) хранится в аккаунте, чтобы был одинаковым на всех устройствах. Его видите только вы.
      </>
    ),
  },
  {
    title: "Статистика посещений и ошибки",
    body: (
      <>
        Vercel Web Analytics считает посещения страниц без cookie и без привязки к человеку. Если в браузере случается ошибка, сайт
        отправляет её текст, адрес страницы и название браузера, чтобы мы могли её исправить.
      </>
    ),
  },
  {
    title: "Где хранится",
    body: (
      <>
        Сайт работает на Vercel, база данных и вход — на Supabase (сервер в Германии). Данные не продаются и не передаются третьим лицам,
        кроме этих сервисов, GitHub и Google для входа.
      </>
    ),
  },
  {
    title: "Как удалить",
    body: (
      <>
        Откройте свой профиль, нажмите «Изменить профиль», затем «Удалить аккаунт». Профиль, посты, комментарии, лайки и прогресс в аккаунте
        удалятся сразу и насовсем. Данные в браузере стираются очисткой данных сайта в настройках браузера.
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Персональные данные" description="Что хранит olymplab, зачем и как это удалить." />
      <div className="flex flex-col gap-6 leading-relaxed">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="mb-1.5 font-medium">{s.title}</h2>
            <p className="text-fg-muted">{s.body}</p>
          </section>
        ))}
        <p className="text-fg-muted">
          Вопросы можно задать в <Link href="/discuss" className="text-fg underline underline-offset-2">обсуждениях</Link>.
        </p>
      </div>
    </div>
  );
}
