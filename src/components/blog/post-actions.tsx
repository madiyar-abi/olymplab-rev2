"use client";

import { useEffect, useState } from "react";
import { Link, useT } from "@/components/i18n";
import { useRouter } from "@/components/i18n";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { revalidateBlog } from "./revalidate";
import { ReportForm } from "@/components/discuss/report-form";

// «Изменить» — автору, «Удалить» — автору и админу, «Пожаловаться» — остальным вошедшим.
// Удаление подтверждается второй кнопкой, без диалогов браузера.
export function PostActions({ postId, authorId }: { postId: number; authorId: string }) {
  const t = useT();
  const { viewer } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [viewer]);

  const mine = viewer?.id === authorId;
  if (!viewer) return null;
  if (!mine && !isAdmin)
    return reporting ? (
      <ReportForm target={{ post_id: postId }} onClose={() => setReporting(false)} />
    ) : (
      <button type="button" onClick={() => setReporting(true)} className="text-fg-muted hover:text-fg">
        {t("Пожаловаться")}
      </button>
    );

  async function remove() {
    const { error } = await supabaseBrowser().from("posts").delete().eq("id", postId);
    if (error) return setError(t("Не удалось удалить. Попробуйте ещё раз."));
    await revalidateBlog();
    router.push("/blog");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-fg-muted">
      {mine && (
        <Link href={`/blog/${postId}/edit`} className="hover:text-fg">
          {t("Изменить")}
        </Link>
      )}
      {confirming ? (
        <>
          <button type="button" onClick={remove} className="text-rose-500 hover:underline">
            {t("Удалить навсегда")}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="hover:text-fg">
            {t("Отмена")}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="hover:text-fg">
          {t("Удалить")}
        </button>
      )}
      {error && <span className="text-rose-500">{error}</span>}
    </div>
  );
}
