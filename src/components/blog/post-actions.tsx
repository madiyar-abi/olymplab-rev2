"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { revalidateBlog } from "./revalidate";

// «Изменить» — автору, «Удалить» — автору и админу. Удаление подтверждается второй кнопкой, без диалогов браузера.
export function PostActions({ postId, authorId }: { postId: number; authorId: string }) {
  const { viewer } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [viewer]);

  const mine = viewer?.id === authorId;
  if (!viewer || (!mine && !isAdmin)) return null;

  async function remove() {
    const { error } = await supabaseBrowser().from("posts").delete().eq("id", postId);
    if (error) return setError("Не удалось удалить. Попробуйте ещё раз.");
    await revalidateBlog();
    router.push("/blog");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-fg-muted">
      {mine && (
        <Link href={`/blog/${postId}/edit`} className="hover:text-fg">
          Изменить
        </Link>
      )}
      {confirming ? (
        <>
          <button type="button" onClick={remove} className="text-rose-500 hover:underline">
            Удалить навсегда
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="hover:text-fg">
            Отмена
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="hover:text-fg">
          Удалить
        </button>
      )}
      {error && <span className="text-rose-500">{error}</span>}
    </div>
  );
}
