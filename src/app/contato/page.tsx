import type { Metadata } from "next";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const AGENDAR_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de agendar um horário.", 
)}`;

export const metadata: Metadata = {
  title: "Contato — Camila Souza",
  description:
    "Fale com Camila Souza pelo WhatsApp ou Instagram. Atendimento em clínica e Home Spa em São José dos Campos e Jacareí.",
};

export default function ContatoPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-2xl px-6 py-20 text-center">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Contato
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Vamos conversar sobre seus cuidados?
          </h1>
          <p className="mt-6 font-body text-base text-forest-800">
            Deixe sua mensagem e responderemos em até 24h.
            <br />
            Atendimento Home Spa
            e Clínica.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            <a
              href={AGENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-forest-800 px-8 py-4 font-body text-base text-cream-50 transition-colors hover:bg-sage-600"
            >
              Agendar pelo WhatsApp
            </a>
            <a
              href="https://www.instagram.com/camilapupila_renatafrancaa"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-forest-800 px-8 py-4 font-body text-base text-forest-800 transition-colors hover:bg-forest-800 hover:text-cream-50"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5 fill-current"
              >
                <path d="M12 2c-2.72 0-3.06.01-4.12.06-1.06.05-1.79.22-2.43.47a4.9 4.9 0 0 0-1.77 1.15A4.9 4.9 0 0 0 2.53 5.45c-.25.64-.42 1.37-.47 2.43C2.01 8.94 2 9.28 2 12s.01 3.06.06 4.12c.05 1.06.22 1.79.47 2.43a4.9 4.9 0 0 0 1.15 1.77 4.9 4.9 0 0 0 1.77 1.15c.64.25 1.37.42 2.43.47C8.94 21.99 9.28 22 12 22s3.06-.01 4.12-.06c1.06-.05 1.79-.22 2.43-.47a4.9 4.9 0 0 0 1.77-1.15 4.9 4.9 0 0 0 1.15-1.77c.25-.64.42-1.37.47-2.43.05-1.06.06-1.4.06-4.12s-.01-3.06-.06-4.12c-.05-1.06-.22-1.79-.47-2.43a4.9 4.9 0 0 0-1.15-1.77A4.9 4.9 0 0 0 18.55 2.53c-.64-.25-1.37-.42-2.43-.47C15.06 2.01 14.72 2 12 2Zm0 1.8c2.67 0 2.99.01 4.04.06.98.04 1.5.21 1.86.35.47.18.8.4 1.15.75.35.35.57.68.75 1.15.14.36.31.88.35 1.86.05 1.05.06 1.37.06 4.04s-.01 2.99-.06 4.04c-.04.98-.21 1.5-.35 1.86-.18.47-.4.8-.75 1.15-.35.35-.68.57-1.15.75-.36.14-.88.31-1.86.35-1.05.05-1.37.06-4.04.06s-2.99-.01-4.04-.06c-.98-.04-1.5-.21-1.86-.35a3.1 3.1 0 0 1-1.15-.75 3.1 3.1 0 0 1-.75-1.15c-.14-.36-.31-.88-.35-1.86C3.81 14.99 3.8 14.67 3.8 12s.01-2.99.06-4.04c.04-.98.21-1.5.35-1.86.18-.47.4-.8.75-1.15.35-.35.68-.57 1.15-.75.36-.14.88-.31 1.86-.35C9.01 3.81 9.33 3.8 12 3.8Zm0 3.05a5.15 5.15 0 1 0 0 10.3 5.15 5.15 0 0 0 0-10.3Zm0 8.5a3.35 3.35 0 1 1 0-6.7 3.35 3.35 0 0 1 0 6.7Zm5.35-8.7a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z" />
              </svg>
              Meu Instagram
            </a>
          </div>

          <div className="mt-16 border-t border-sand-200 pt-8 font-body text-base text-forest-800">
            <p>Área de atendimento: São José dos Campos &amp; região</p>
          </div>
        </LayerReveal>
      </section>
    </main>
  );
}
