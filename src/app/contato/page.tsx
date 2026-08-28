import type { Metadata } from "next";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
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
            Respondemos em até 24h pelo WhatsApp, também é por lá que confirmamos a data,
            o horário e local do seu atendimento.
            Atendimento Home Spa e Clínica.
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
              className="font-body text-base text-forest-800 underline"
            >
              @camilapupila_renatafrancaa
            </a>
          </div>

          <div className="mt-16 border-t border-sand-200 pt-8 font-body text-base text-forest-800">
            <p>Área de atendimento: São José dos Campos &amp; Jacareí — SP</p>
            <p className="mt-1">WhatsApp: (12) 98857-8076</p>
          </div>
        </LayerReveal>
      </section>
    </main>
  );
}
