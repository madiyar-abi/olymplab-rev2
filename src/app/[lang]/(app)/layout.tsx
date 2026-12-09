import { MobileNav } from "@/components/mobile-nav";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ProgressProvider } from "@/components/progress/provider";
import { CloudSync } from "@/components/progress/cloud-sync";
import { UndoToast } from "@/components/progress/undo-toast";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

export default function AppLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <AuthProvider>
      <ProgressProvider>
        <CloudSync />
        <div className="flex h-full flex-col">
          <Topbar />
          <div className="flex min-h-0 flex-1">
            <Sidebar />
            <main className="min-w-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pb-10 md:pt-10">
                {children}
              </div>
            </main>
          </div>
          <MobileNav />
          <UndoToast />
        </div>
      </ProgressProvider>
    </AuthProvider>
  );
}
