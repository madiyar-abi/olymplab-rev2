import type { Metadata } from "next";
import { MessagesSquare } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Обсуждения", description: "Разборы и вопросы по задачам — скоро." };

export default function DiscussPage() {
  return (
    <>
      <PageHeader title="Обсуждения" description="Разборы, вопросы по задачам и подготовка к олимпиадам." />
      <Card className="flex flex-col items-center gap-3 p-14 text-center">
        <MessagesSquare className="size-6 text-fg-subtle" strokeWidth={1.5} />
        <p className="font-medium">Раздел в разработке</p>
        <p className="max-w-sm text-fg-muted">Здесь появятся обсуждения задач и разборы.</p>
      </Card>
    </>
  );
}
