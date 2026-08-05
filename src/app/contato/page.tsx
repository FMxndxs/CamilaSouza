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
          <p className="font-body text-sm uppercase tracking-[0.2em] text-sage-600">
            Contato
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Vamos conversar sobre o seu cuidado.
          </h1>
          <p className="mt-6 font-body text-base text-forest-800/80">
            Respondo em até 24h pelo WhatsApp. É por lá que confirmamos data,
            horário e local do seu atendimento — em clínica ou Home Spa.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            <a
              href={AGENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
            >
              Agendar pelo WhatsApp
            </a>
            <a
              href="https://www.instagram.com/camilapupila_renatafrancaa"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-forest-800/70 underline hover:text-sage-600"
            >
              @camilapupila_renatafrancaa
            </a>
          </div>

          <div className="mt-16 border-t border-sand-200 pt-8 font-body text-sm text-forest-800/70">
            <p>Área de atendimento: São José dos Campos &amp; Jacareí — SP</p>
            <p className="mt-1">WhatsApp: (12) 98857-8076</p>
          </div>
        </LayerReveal>
      </section>
    </main>
  );
}
