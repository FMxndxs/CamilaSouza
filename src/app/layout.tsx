import type { Metadata } from "next";
import { Cormorant_Garamond, Italiana, Jost } from "next/font/google";
import SiteChrome from "@/components/layout/SiteChrome";
import { SchemaScript, generateBusinessSchema } from "@/lib/seo/schema";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400"],
  display: "swap",
});

const italiana = Italiana({
  variable: "--font-italiana",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Camila Souza · Método Renata França",
  description:
    "Especialista em pré e pós-operatório corporal e facial, com atendimento em clínica e Home Spa em São José dos Campos e Jacareí.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${italiana.variable} ${jost.variable} h-full antialiased`}
    >
      <head>
        <SchemaScript schema={generateBusinessSchema()} />
      </head>
      <body className="min-h-full flex flex-col bg-cream-50 text-forest-800">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
