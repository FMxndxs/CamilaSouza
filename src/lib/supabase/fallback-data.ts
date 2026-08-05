/**
 * Static fallback data — used when NEXT_PUBLIC_SUPABASE_URL is not configured
 * These match the seed data from docs/database/migrations/101_camila_domain.sql
 * This ensures the site remains navigable and functional even before a real Supabase project is provisioned.
 */

import type { Service, HomeSpaPlan, Testimonial } from "@/types/domain";

export const FALLBACK_SERVICES: Service[] = [
  {
    id: "service-1",
    name: "Drenagem Linfática",
    slug: "drenagem-linfatica",
    description:
      "Massagem de drenagem para reduzir inchaço e ativar circulação",
    duration_min: 60,
    price_from: null,
    allows_home_spa: true,
    indications: [
      "Reduz inchaço",
      "Ativa a circulação",
      "Potencializa o sistema linfático",
    ],
    contraindications: null,
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-2",
    name: "Miracle Touch",
    slug: "miracle-touch",
    description:
      "Técnica Método Renata França para o rosto, com resultado imediato",
    duration_min: 60,
    price_from: null,
    allows_home_spa: false,
    indications: ["Resultado imediato", "Tonifica a pele"],
    contraindications: null,
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-3",
    name: "Miracle Face",
    slug: "miracle-face",
    description: "Protocolo facial completo com técnicas avançadas",
    duration_min: 60,
    price_from: null,
    allows_home_spa: false,
    indications: ["Desincha o rosto", "Devolve luminosidade"],
    contraindications: null,
    is_active: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-4",
    name: "Modeladora",
    slug: "modeladora",
    description: "Massagem modeladora para reduzir medidas e celulite",
    duration_min: 60,
    price_from: null,
    allows_home_spa: true,
    indications: ["Reduz medidas", "Reduz celulite", "Cintura modelada"],
    contraindications: null,
    is_active: true,
    sort_order: 4,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-5",
    name: "Relaxante",
    slug: "relaxante",
    description: "Massagem relaxante para alívio de tensão muscular",
    duration_min: 60,
    price_from: null,
    allows_home_spa: true,
    indications: ["Alívio de tensão", "Bem-estar", "Relaxamento"],
    contraindications: null,
    is_active: true,
    sort_order: 5,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-6",
    name: "Pré-Operatório",
    slug: "pre-operatorio",
    description: "Preparação estética antes de procedimentos cirúrgicos",
    duration_min: 60,
    price_from: null,
    allows_home_spa: false,
    indications: ["Preparação pré-cirúrgica"],
    contraindications: null,
    is_active: true,
    sort_order: 6,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-7",
    name: "Pós-Operatório",
    slug: "pos-operatorio",
    description: "Acompanhamento estético pós-cirúrgico para melhor recuperação",
    duration_min: 60,
    price_from: null,
    allows_home_spa: false,
    indications: ["Recuperação pós-cirúrgica", "Reduz inchaço"],
    contraindications: null,
    is_active: true,
    sort_order: 7,
    created_at: new Date().toISOString(),
  },
  {
    id: "service-8",
    name: "Home Spa",
    slug: "home-spa",
    description:
      "Atendimento exclusivo em sua casa — escolha o serviço e faça um plano",
    duration_min: 60,
    price_from: null,
    allows_home_spa: true,
    indications: ["Conforto do seu lar", "Praticidade"],
    contraindications: null,
    is_active: true,
    sort_order: 8,
    created_at: new Date().toISOString(),
  },
];

export const FALLBACK_HOME_SPA_PLANS: HomeSpaPlan[] = [
  {
    id: "plan-1",
    name: "GOLD",
    duration_min: 60,
    frequency_per_week: 2,
    description: "Sessão semanal de 60 minutos, duas vezes por semana",
    price: null,
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: "plan-2",
    name: "DIAMANTE",
    duration_min: 90,
    frequency_per_week: 2,
    description: "Sessão estendida de 90 minutos, duas vezes por semana",
    price: null,
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
  },
];

/**
 * Fallback testimonials — depoimentos reais já publicados pela Camila no Google
 * Reviews e exibidos publicamente no site atual dela (camilasouzametodorenatafranca
 * .lovable.app/#depoimentos). Identificação no mesmo padrão que ela já usa
 * publicamente (primeiro nome + inicial do sobrenome). Servem como fallback
 * enquanto não há projeto Supabase configurado; quando houver, o painel (Cycle F)
 * assume a curadoria e estes registros são substituídos pelos dados reais do banco.
 */
export const TESTIMONIALS_FALLBACK: Testimonial[] = [
  {
    id: "testimonial-1",
    customer_name: "Tainara M.",
    body: "Fiz drenagem linfática com a Camila e o resultado foi impressionante logo na primeira sessão. O inchaço diminuiu visivelmente e me senti muito mais leve. Ela é extremamente profissional, atenciosa e o ambiente é acolhedor. Já é minha terapeuta fixa para sempre.",
    rating: 5,
    service_id: null,
    is_published: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: "testimonial-2",
    customer_name: "Fernanda R.",
    body: "Passei por cirurgia e precisei de acompanhamento de pós-operatório. A Camila foi fundamental na minha recuperação — comprometida, técnica impecável e super atenciosa em cada sessão. Resultado muito além do esperado. Indico de olhos fechados para qualquer pós-cirúrgico.",
    rating: 5,
    service_id: null,
    is_published: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: "testimonial-3",
    customer_name: "Isabela C.",
    body: "Adoro o atendimento Home Spa da Camila! É uma comodidade incrível receber o Método Renata França em casa, com todo o profissionalismo de uma clínica. Ela chega pontual, organiza tudo e o resultado é o mesmo de sempre: perfeito. Recomendo para quem preza por conforto e qualidade.",
    rating: 5,
    service_id: null,
    is_published: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: "testimonial-4",
    customer_name: "Juliana P.",
    body: "Já faz dois anos que sou cliente da Camila e nunca me decepcionei. O Método Renata França nas mãos dela é outro nível — ela conhece profundamente a técnica e aplica com cuidado e precisão em cada ponto. Meu corpo mudou muito e minha autoestima foi junto. Melhor investimento que já fiz.",
    rating: 5,
    service_id: null,
    is_published: true,
    sort_order: 4,
    created_at: new Date().toISOString(),
  },
];
