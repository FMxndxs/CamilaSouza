import type { Metadata } from 'next';
import { getServices } from '@/lib/supabase/queries';
import { AgendarFlow } from '@/components/booking/AgendarFlow';

export const metadata: Metadata = {
  title: 'Agendar — Camila Souza',
  description: 'Agende seu horário com Camila Souza — método Renata França em clínica ou Home Spa',
};

export default async function AgendarPage() {
  const services = await getServices();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-3xl px-6 py-20">
        <AgendarFlow services={services} />
      </section>
    </main>
  );
}
