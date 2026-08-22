import Link from "next/link";
import MagneticButton from "@/components/ui/MagneticButton";
import Logo from "@/components/ui/Logo";
import UserMenu from "./UserMenu";
import MobileNav from "./MobileNav";
import { NAV_LINKS } from "./navLinks";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-forest-800/60 bg-forest-800/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" aria-label="Camila Souza — página inicial">
          <Logo tone="light" iconSize={36} hideSubtitle />
        </Link>

        <nav className="hidden items-center lg:gap-6 xl:gap-8 text-base font-semibold font-body text-cream-50 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:underline hover:decoration-caramel-500 hover:decoration-2 hover:underline-offset-8"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4 lg:gap-6">
          <div className="hidden lg:block">
            <UserMenu tone="light" />
          </div>
          <MagneticButton
            href="/agendar"
            strength={8}
            className="rounded-full bg-cream-50 px-5 py-2 text-base font-semibold font-body text-forest-800 transition-colors hover:ring-2 hover:ring-caramel-500 hover:ring-offset-2 hover:ring-offset-forest-800"
          >
            Agendar
          </MagneticButton>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
