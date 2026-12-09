import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { JoinGroup } from "@/components/groups/join";
import { getT, pageMeta } from "@/lib/i18n-server";

export const instant = false;
export const generateMetadata = () => pageMeta({ title: "Приглашение в группу", noindex: true });

export default async function JoinPage({ params }: PageProps<"/[lang]/groups/join/[code]">) {
  const t = await getT();
  return (
    <>
      <PageHeader title={t("Приглашение в группу")} />
      <Suspense fallback={<Loader2 className="size-4 animate-spin text-fg-subtle" />}>
        <JoinGroup params={params} />
      </Suspense>
    </>
  );
}
