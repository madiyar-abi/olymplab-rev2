import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { RecentComments } from "@/components/discuss/recent-comments";

export const metadata: Metadata = {
  alternates: { canonical: "/discuss" },
  title: "Обсуждения",
  description: "Последние вопросы, идеи и подсказки по задачам Codeforces, AtCoder и CSES.",
};

export default function DiscussPage() {
  return (
    <>
      <PageHeader
        title="Обсуждения"
        description="Последние комментарии под задачами и постами. Обсуждение каждой задачи — на её странице."
      />
      <RecentComments />
    </>
  );
}
