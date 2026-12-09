import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { Moderation } from "@/components/admin/moderation";

export const metadata: Metadata = { title: "Модерация", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Модерация"
        description="Жалобы на комментарии и посты. Заблокированный не может писать, править, лайкать и жаловаться."
      />
      <Moderation />
    </div>
  );
}
