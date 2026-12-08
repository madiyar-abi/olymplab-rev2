import { PageHeader } from "@/components/ui";
import { ProblemBrowser } from "./problem-browser";

export default function ProblemsPage() {
  return (
    <>
      <PageHeader
        title="Задачи"
        description="Решаешь на самой площадке, а здесь ищешь, что решать дальше."
      />
      <ProblemBrowser />
    </>
  );
}
