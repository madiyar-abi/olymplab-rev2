import { PageHeader } from "@/components/ui";
import { getPlatforms, getProblems } from "@/lib/db";
import { ProblemBrowser } from "./problem-browser";

export default async function ProblemsPage() {
  const [problems, platforms] = await Promise.all([getProblems(), getPlatforms()]);
  return (
    <>
      <PageHeader
        title="Задачи"
        description="Решаешь на самой площадке, а здесь ищешь, что решать дальше."
      />
      <ProblemBrowser problems={problems} platforms={platforms} />
    </>
  );
}
