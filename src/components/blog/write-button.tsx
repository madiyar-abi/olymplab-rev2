"use client";

import { Link, useT } from "@/components/i18n";
import { PenLine } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/user-menu";

// «Написать пост» для вошедших; остальным — вход.
export function WriteButton() {
  const t = useT();
  const { viewer, ready, canSignIn } = useAuth();
  if (!ready) return null;
  if (!viewer) return canSignIn ? <SignInButton /> : null;
  return (
    <Link
      href="/blog/new"
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 font-medium text-accent-fg transition-opacity hover:opacity-90"
    >
      <PenLine className="size-3.5" /> {t("Написать пост")}
    </Link>
  );
}
