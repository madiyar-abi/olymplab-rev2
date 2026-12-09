import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { JoinGroup } from "@/components/groups/join";

export const instant = false;
export const metadata: Metadata = { title: "Приглашение в группу", robots: { index: false } };

export default function JoinPage({ params }: PageProps<"/[lang]/groups/join/[code]">) {
  return (
    <>
      <PageHeader title="Приглашение в группу" />
      <Suspense fallback={<Loader2 className="size-4 animate-spin text-fg-subtle" />}>
        <JoinGroup params={params} />
      </Suspense>
    </>
  );
}
