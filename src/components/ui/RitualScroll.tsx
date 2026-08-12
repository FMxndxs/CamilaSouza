"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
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
}

/**
 * Narrativa em scroll — cada etapa do ritual ocupa a tela toda; a foto e o
 * rótulo trocam conforme o passo entra no centro da viewport
 * (IntersectionObserver, mesmo mecanismo de LayerReveal). Com
 * prefers-reduced-motion, degrada para uma lista vertical simples de
 * foto + legenda, sem scroll-tracking — nunca quebra, nunca fica em branco.
 */
export default function RitualScroll({ steps, className = "" }: RitualScrollProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = stepRefs.current.findIndex((el) => el === entry.target);
            if (index !== -1) setActiveIndex(index);
          }
        });
      },
      { threshold: 0.5, rootMargin: "-20% 0px -20% 0px" },
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [shouldReduceMotion, steps.length]);

  if (shouldReduceMotion) {
    return (
      <div className={`space-y-8 ${className}`}>
        {steps.map((step) => (
          <div
            key={step.number}
            className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg md:flex-row"
          >
            <div className="relative h-64 w-full md:h-80 md:w-1/2">
              <ResponsivePicture
                basePath={step.image}
                widths={[640, 1280]}
                alt={step.alt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center md:items-start md:text-left">
              <p className="font-wordmark text-lg md:text-xl uppercase tracking-[0.1em] font-extrabold text-forest-800">
                {step.number} — {step.title}
              </p>
              <p className="mt-3 font-display text-xl text-forest-800 md:text-2xl">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={`relative ${className}`}
      style={{ height: `${steps.length * 100}vh` }}
    >
      {/* Gatilhos invisíveis — marcam os pontos de scroll para o IntersectionObserver,
          posicionados de forma absoluta para não somar altura extra ao container. */}
      {steps.map((step, index) => (
        <div
          key={step.number}
          ref={(el) => {
            stepRefs.current[index] = el;
          }}
          className="absolute inset-x-0"
          style={{ top: `${index * 100}vh`, height: "100vh" }}
          aria-hidden="true"
        />
      ))}

      {/* Visual fixo — fica preso à viewport enquanto o container acima é rolado por baixo dele */}
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          return (
            <motion.div
              key={step.number}
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 1.04 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ zIndex: isActive ? 1 : 0 }}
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
            </motion.div>
          );
        })}

        {/* Indicadores de progresso */}
        <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {steps.map((step, index) => (
            <span
              key={step.number}
              className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                index === activeIndex ? "bg-caramel-500" : "bg-cream-50/40"
              }`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
