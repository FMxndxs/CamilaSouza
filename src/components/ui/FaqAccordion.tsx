"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-sand-200">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left font-body text-base font-semibold text-forest-800"
            >
              <span>{item.question}</span>
              {isOpen ? (
                <Minus
                  className="h-5 w-5 flex-shrink-0 text-caramel-500"
                  aria-hidden="true"
                />
              ) : (
                <Plus
                  className="h-5 w-5 flex-shrink-0 text-caramel-500"
                  aria-hidden="true"
                />
              )}
            </button>
            {isOpen && (
              <p className="pb-5 font-body text-base text-forest-800">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
