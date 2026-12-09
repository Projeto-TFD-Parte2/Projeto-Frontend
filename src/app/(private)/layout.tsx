import PageTransition from "@/src/components/layout/PageTransition";
import Sidebar from "@/src/components/layout/sidebar/Sidebar";
import { AuthProvider } from "@/src/providers/auth-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <div className="flex h-screen bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <main className="flex-1 overflow-y-auto [scrollbar-gutter:stable] p-8">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
