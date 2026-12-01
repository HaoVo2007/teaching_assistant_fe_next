import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { QueryProvider } from "@/components/query-provider";
import { LanguageProvider } from "@/lib/i18n/language";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Teaching Assistant",
  description: "A tool to help you with your teaching",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={nunito.variable}>
      <body>
        <LanguageProvider>
          <QueryProvider>
            <TooltipProvider>
              {children}
              <Toaster position="top-center" richColors />
            </TooltipProvider>
          </QueryProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
