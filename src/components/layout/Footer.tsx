const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";

export default function Footer() {
  return (
    <footer className="mt-auto bg-forest-800 text-cream-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-wordmark text-lg uppercase tracking-[0.18em]">
            Camila Souza
          </p>
          <p className="mt-2 max-w-xs font-body text-sm text-cream-50/75">
            Método Renata França · pré e pós-operatório corporal e facial ·
            atendimento em clínica e Home Spa.
          </p>
        </div>

        <div className="font-body text-sm text-cream-50/85">
          <p>São José dos Campos &amp; Jacareí — SP</p>
          <p className="mt-1">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              className="hover:text-caramel-500"
            >
              WhatsApp: (12) 98857-8076
            </a>
          </p>
          <p className="mt-1">
            <a
              href="https://www.instagram.com/camilapupila_renatafrancaa"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-caramel-500"
            >
              @camilapupila_renatafrancaa
            </a>
          </p>
        </div>

        <div className="font-body text-sm text-cream-50/70">
          <a href="/privacidade" className="hover:text-caramel-500">
            Privacidade
          </a>
          <span className="px-2">·</span>
          <a href="/termos" className="hover:text-caramel-500">
            Termos
          </a>
        </div>
      </div>

      <div className="border-t border-cream-50/10 px-6 py-4 text-center font-body text-xs text-cream-50/50">
        © {new Date().getFullYear()} Camila Souza · Método Renata França ·
        Todos os direitos reservados
      </div>
    </footer>
  );
}
