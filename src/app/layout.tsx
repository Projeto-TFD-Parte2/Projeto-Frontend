import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import ColdStartAlert from "@/src/components/ui/ColdStartAlert";
import { parseBooleanEnv } from "@/src/constants/auth.constants";
import QueryProvider from "../providers/query-provider";
import { ThemeProvider } from "../providers/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TFD",
  description: "Gerenciamento de viagens",
  icons: {
    icon: "img/favicon.svg",
    shortcut: "img/favicon.svg",
    apple: "img/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const enableColdStartAlert = parseBooleanEnv(
    process.env.NEXT_PUBLIC_ENABLE_COLD_START_ALERT ??
      process.env.ENABLE_COLD_START_ALERT,
  );

  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            {children}
            <ColdStartAlert enabled={enableColdStartAlert} />
          </QueryProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
