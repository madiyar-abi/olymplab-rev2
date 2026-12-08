import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { Practice } from "@/components/practice/practice";

export const metadata: Metadata = {
  title: "Тренировка",
  description: "Мини-контест под ваш уровень: четыре нерешённые задачи и таймер.",
};

export default function PracticePage() {
  return (
    <>
      <PageHeader title="Тренировка" description="Мини-контест под ваш уровень: четыре нерешённые задачи и таймер." />
      <Practice />
    </>
  );
}
