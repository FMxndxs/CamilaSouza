import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { WhatsAppIcon, InstagramIcon } from "@/components/ui/SocialIcons";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";

export default function Footer() {
  return (
    <footer className="mt-auto bg-forest-800 text-cream-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo tone="light" iconSize={40} />
          <p className="mt-3 max-w-xs font-display text-lg font-medium tracking-wide text-cream-50">
            Método Renata França · Pré e Pós-operatório corporal e facial ·
            Atendimento em Clínica e Home Spa.
          </p>
        </div>

        <div className="font-display text-lg font-medium tracking-wide text-cream-50">
          <p>São José dos Campos &amp; região</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            className="group mt-3 flex items-center gap-2 transition-colors hover:text-cream-50 hover:underline hover:decoration-2 hover:decoration-caramel-500 hover:underline-offset-4"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream-50/25 transition-colors group-hover:border-cream-50">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            (12) 98857-8076
          </a>
          <a
            href="https://www.instagram.com/camilapupila_renatafrancaa"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-2 flex items-center gap-2 transition-colors hover:text-cream-50 hover:underline hover:decoration-2 hover:decoration-caramel-500 hover:underline-offset-4"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream-50/25 transition-colors group-hover:border-cream-50">
              <InstagramIcon className="h-4 w-4" />
            </span>
            @camilapupila_renatafrancaa
          </a>
        </div>

        <div className="font-display text-lg font-medium tracking-wide text-sand-200">
          <Link href="/servicos#duvidas" className="hover:text-cream-50 hover:underline hover:decoration-2 hover:decoration-caramel-500 hover:underline-offset-4">
            Dúvidas
          </Link>
          <span className="px-2">·</span>
          <a href="/privacidade" className="hover:text-cream-50 hover:underline hover:decoration-2 hover:decoration-caramel-500 hover:underline-offset-4">
            Privacidade
          </a>
          <span className="px-2">·</span>
          <a href="/termos" className="hover:text-cream-50 hover:underline hover:decoration-2 hover:decoration-caramel-500 hover:underline-offset-4">
            Termos
          </a>
        </div>
      </div>

      <div className="border-t border-cream-50/10 px-6 py-4 text-center font-body text-sm text-sand-200">
        © {new Date().getFullYear()} Camila Souza · Método Renata França ·
        Todos os direitos reservados
      </div>
    </footer>
  );
}
