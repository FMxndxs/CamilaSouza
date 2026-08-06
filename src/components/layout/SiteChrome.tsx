"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { AuthProvider } from "@/lib/context/AuthContext";
import { AuthModalProvider } from "@/components/auth/AuthModalProvider";

interface SiteChromeProps {
  children: ReactNode;
}

/**
 * O painel administrativo (/admin/*) é uma ferramenta interna, não uma página
 * de marketing — não deve exibir o header/footer públicos (nav do site,
 * WhatsApp, redes sociais). Este wrapper decide o "chrome" com base na rota.
 */
export default function SiteChrome({ children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <AuthProvider>
      <Header />
      {children}
      <Footer />
      <AuthModalProvider />
    </AuthProvider>
  );
}
