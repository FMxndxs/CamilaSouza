import Link from "next/link";
import MagneticButton from "@/components/ui/MagneticButton";
import Logo from "@/components/ui/Logo";
import UserMenu from "./UserMenu";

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
        <Link href="/" aria-label="Camila Souza — página inicial">
          <Logo tone="dark" iconSize={36} hideSubtitle />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-body text-forest-800/90 md:flex">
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

        <div className="flex items-center gap-6">
          <UserMenu />
          <MagneticButton
            href="/agendar"
            strength={8}
            className="rounded-full bg-sage-600 px-5 py-2 text-sm font-body text-cream-50 transition-colors hover:bg-forest-800"
          >
            Agendar
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
