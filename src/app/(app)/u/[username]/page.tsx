import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { Profile } from "@/components/discuss/profile";

// Профилей заранее не знаем; меню читает путь, поэтому страница рендерится по запросу целиком.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  return { title: decodeURIComponent(username), robots: { index: false } };
}

// Профиль читается из браузера: комментарии меняются часто, кэш на сервере тут только мешал бы.
export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <Suspense fallback={<Loader2 className="size-4 animate-spin text-fg-subtle" />}>
      <Profile params={params} />
    </Suspense>
  );
}
