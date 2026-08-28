"use client";

import { useEffect, useState } from "react";

interface TestimonialCarouselProps {
  testimonials: { body: string; customer_name: string }[];
  intervalMs?: number;
}

const TRANSITION_MS = 900;

export default function TestimonialCarousel({
  testimonials,
  intervalMs = 7000,
}: TestimonialCarouselProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (testimonials.length < 2) return;

    const tick = setInterval(() => {
      setVisible(false);
      const swap = setTimeout(() => {
        setIndex((i) => (i + 1) % testimonials.length);
        setVisible(true);
      }, TRANSITION_MS);
      return () => clearTimeout(swap);
    }, intervalMs);

    return () => clearInterval(tick);
  }, [testimonials.length, intervalMs]);

  const current = testimonials[index];

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-20 text-center">
      <div
        className="transition-all ease-in-out"
        style={{
          transitionDuration: `${TRANSITION_MS}ms`,
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(10px)",
        }}
      >
        <p className="font-display text-3xl font-medium leading-relaxed tracking-tight text-forest-800 italic md:text-4xl">
          &ldquo;{current.body}&rdquo;
        </p>
        <p className="mt-5 font-body text-sm uppercase tracking-[0.15em] font-semibold text-caramel-500">
          — {current.customer_name}
        </p>
      </div>
    </section>
  );
}
