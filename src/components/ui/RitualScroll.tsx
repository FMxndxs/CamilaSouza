"use client";

import { useEffect, useState } from "react";
import ResponsivePicture from "./ResponsivePicture";

export interface RitualStep {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

interface RitualScrollProps {
  steps: RitualStep[];
  className?: string;
  intervalMs?: number;
}

const TRANSITION_MS = 1000;

/**
 * Narrativa dos 4 momentos do ritual — palco fixo em tela cheia (sem
 * exigir scroll) onde a foto e o texto de cada etapa se revezam
 * automaticamente, no mesmo mecanismo de crossfade do TestimonialCarousel.
 * Os indicadores permitem pular direto para uma etapa.
 */
export default function RitualScroll({
  steps,
  className = "",
  intervalMs = 5000,
}: RitualScrollProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (steps.length < 2) return;

    const tick = setInterval(() => {
      setActiveIndex((i) => (i + 1) % steps.length);
    }, intervalMs);

    return () => clearInterval(tick);
  }, [steps.length, intervalMs]);

  return (
    <div
      className={`relative h-[calc(100dvh-5.5rem)] max-h-[720px] min-h-[480px] w-full overflow-hidden md:max-h-[820px] ${className}`}
    >
      {steps.map((step, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={step.number}
            className="absolute inset-0 transition-opacity ease-in-out"
            style={{
              transitionDuration: `${TRANSITION_MS}ms`,
              opacity: isActive ? 1 : 0,
              zIndex: isActive ? 1 : 0,
            }}
            aria-hidden={!isActive}
          >
            <ResponsivePicture
              basePath={step.image}
              widths={[640, 1280]}
              alt={step.alt}
              className="h-full w-full object-cover"
            />
            {/* Escurece a foto inteira o suficiente para o texto ler bem em
                qualquer imagem, não só perto da borda inferior. */}
            <div className="absolute inset-0 bg-forest-800/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-800/90 via-forest-800/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 px-6 pb-16 text-center md:pb-24">
              <div className="mx-auto inline-block rounded-2xl bg-forest-800/35 px-6 py-4 backdrop-blur-sm">
                <p className="font-wordmark text-xl md:text-2xl uppercase tracking-[0.12em] font-extrabold text-cream-50">
                  {step.number} — {step.title}
                </p>
                <p className="mx-auto mt-3 max-w-lg font-display text-2xl font-semibold text-cream-50 md:text-3xl">
                  {step.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Indicadores de progresso — clicáveis para pular direto a uma etapa */}
      <div className="pointer-events-auto absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2 md:bottom-6">
        {steps.map((step, index) => (
          <button
            key={step.number}
            type="button"
            aria-label={`Ver etapa ${step.number} — ${step.title}`}
            onClick={() => setActiveIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === activeIndex
                ? "w-6 bg-caramel-500"
                : "w-2 bg-cream-50/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
