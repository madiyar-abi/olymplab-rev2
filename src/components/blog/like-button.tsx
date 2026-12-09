"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useAuth } from "@/components/auth/auth-provider";
import { revalidateBlog } from "./revalidate";
import { useT } from "@/components/i18n";

// Лайк поста. Без входа — просто счётчик; права проверяет база (один лайк от пользователя).
export function LikeButton({ postId, initial }: { postId: number; initial: number }) {
  const t = useT();
  const { viewer } = useAuth();
  const [count, setCount] = useState(initial);
  const [liked, setLiked] = useState<{ for: string; value: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!viewer) return;
    supabaseBrowser()
      .from("post_likes")
      .select("post_id")
      .eq("post_id", postId)
      .eq("user_id", viewer.id)
      .maybeSingle()
      .then(({ data }) => setLiked({ for: viewer.id, value: Boolean(data) }));
  }, [postId, viewer]);

  const on = Boolean(viewer && liked?.for === viewer.id && liked.value);

  async function toggle() {
    if (!viewer || busy) return;
    setBusy(true);
    const sb = supabaseBrowser().from("post_likes");
    const { error } = on
      ? await sb.delete().eq("post_id", postId).eq("user_id", viewer.id)
      : await sb.insert({ post_id: postId });
    setBusy(false);
    if (error) return;
    setLiked({ for: viewer.id, value: !on });
    setCount((c) => c + (on ? -1 : 1));
    revalidateBlog();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!viewer || busy}
      aria-pressed={on}
      title={viewer ? undefined : t("Войдите, чтобы ставить лайки")}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 transition-colors disabled:cursor-default ${
        on ? "border-rose-500/40 text-rose-500" : "border-border text-fg-muted enabled:hover:text-fg"
      }`}
    >
      <Heart className={`size-4 ${on ? "fill-current" : ""}`} />
      <span className="font-mono text-xs">{count}</span>
      <span className="sr-only">{on ? t("Убрать лайк") : t("Поставить лайк")}</span>
    </button>
  );
}
