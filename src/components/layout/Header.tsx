import Link from "next/link";
import MagneticButton from "@/components/ui/MagneticButton";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de agendar um horário.",
)}`;

const NAV_LINKS = [
  { href: "/sobre", label: "Sobre" },
  { href: "/metodo", label: "Método" },
  { href: "/servicos", label: "Serviços" },
  { href: "/home-spa", label: "Home Spa" },
  { href: "/resultados", label: "Resultados" },
  { href: "/contato", label: "Contato" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-sand-200/60 bg-cream-50/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-wordmark text-xl uppercase tracking-[0.18em] text-forest-800"
        >
          Camila Souza
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-body text-forest-800/80 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-sage-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <MagneticButton
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          strength={8}
          className="rounded-full bg-sage-600 px-5 py-2 text-sm font-body text-cream-50 transition-colors hover:bg-forest-800"
        >
          Agendar
        </MagneticButton>
      </div>
    </header>
  );
}
