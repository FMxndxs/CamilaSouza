import Logo from "@/components/ui/Logo";
import { WhatsAppIcon, InstagramIcon } from "@/components/ui/SocialIcons";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";

export default function Footer() {
  return (
    <footer className="mt-auto bg-forest-800 text-cream-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo tone="light" iconSize={40} />
          <p className="mt-3 max-w-xs font-body text-sm text-cream-50/85">
            Método Renata França · pré e pós-operatório corporal e facial ·
            atendimento em clínica e Home Spa.
          </p>
        </div>

        <div className="font-body text-sm text-cream-50/90">
          <p>São José dos Campos &amp; Jacareí — SP</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            className="group mt-3 flex items-center gap-2 transition-colors hover:text-caramel-500"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream-50/25 transition-colors group-hover:border-caramel-500">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            (12) 98857-8076
          </a>
          <a
            href="https://www.instagram.com/camilapupila_renatafrancaa"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-2 flex items-center gap-2 transition-colors hover:text-caramel-500"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream-50/25 transition-colors group-hover:border-caramel-500">
              <InstagramIcon className="h-4 w-4" />
            </span>
            @camilapupila_renatafrancaa
          </a>
        </div>

        <div className="font-body text-sm text-cream-50/85">
          <a href="/privacidade" className="hover:text-caramel-500">
            Privacidade
          </a>
          <span className="px-2">·</span>
          <a href="/termos" className="hover:text-caramel-500">
            Termos
          </a>
        </div>
      </div>

      <div className="border-t border-cream-50/10 px-6 py-4 text-center font-body text-xs text-cream-50/85">
        © {new Date().getFullYear()} Camila Souza · Método Renata França ·
        Todos os direitos reservados
      </div>
    </footer>
  );
}
