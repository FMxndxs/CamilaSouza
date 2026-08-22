/**
 * Unit tests for Supabase queries with fallback support
 *
 * Verifies that when NEXT_PUBLIC_SUPABASE_URL is not configured,
 * queries return the static fallback data without errors.
 */

import { getServices, getServiceBySlug, getHomeSpaPlans, getBeforeAfterItems, getTestimonials, getActivePromotions } from "@/lib/supabase/queries";

describe("Supabase queries with fallback", () => {
  // Note: Environment variables are not set in the test environment by default
  // This ensures we're testing the fallback path

  describe("getServices()", () => {
    it("returns fallback services when NEXT_PUBLIC_SUPABASE_URL is not configured", async () => {
      const services = await getServices();

      expect(services).toBeDefined();
      expect(Array.isArray(services)).toBe(true);
      expect(services.length).toBe(16);

      // Verify known services are present
      const serviceNames = services.map((s) => s.name);
      expect(serviceNames).toContain("Drenagem Linfática");
      expect(serviceNames).toContain("Miracle Touch");
      expect(serviceNames).toContain("Miracle Face");
      expect(serviceNames).toContain("Modeladora");
      expect(serviceNames).toContain("Relaxante");
      expect(serviceNames).toContain("Pré-Operatório");
      expect(serviceNames).toContain("Pós-Operatório");
      expect(serviceNames).toContain("Home Spa");
      // I-B26: procedimentos que antes só existiam como texto fixo em /servicos
      expect(serviceNames).toContain("Limpeza de pele");
      expect(serviceNames).toContain("Peeling de diamante");
      expect(serviceNames).toContain("Pós-Operatório Facial");
      expect(serviceNames).toContain("Atendimento para gestante");
      expect(serviceNames).toContain("Tratamento para linfedema e lipedema");
      // J-B8: "Outros serviços" do briefing "Método Renata França" que ainda não existiam
      expect(serviceNames).toContain("Ventosaterapia");
      expect(serviceNames).toContain("Microagulhamento");
      expect(serviceNames).toContain("Máscara Led");
    });

    it("returns services ordered by sort_order", async () => {
      const services = await getServices();

      for (let i = 1; i < services.length; i++) {
        expect(services[i].sort_order).toBeGreaterThanOrEqual(
          services[i - 1].sort_order
        );
      }
    });

    it("includes all required fields", async () => {
      const services = await getServices();
      const requiredFields = [
        "id",
        "name",
        "slug",
        "description",
        "duration_min",
        "allows_home_spa",
        "is_active",
        "sort_order",
      ];

      services.forEach((service) => {
        requiredFields.forEach((field) => {
          expect(service).toHaveProperty(field);
        });
      });
    });

    it("includes some services with Home Spa support", async () => {
      const services = await getServices();
      const homeSpaPossible = services.some((s) => s.allows_home_spa);

      expect(homeSpaPossible).toBe(true);
    });

    it("includes services with indications", async () => {
      const services = await getServices();
      const withIndications = services.some((s) => s.indications && s.indications.length > 0);

      expect(withIndications).toBe(true);
    });
  });

  describe("getServiceBySlug()", () => {
    it("returns a service by slug", async () => {
      const service = await getServiceBySlug("drenagem-linfatica");

      expect(service).toBeDefined();
      expect(service?.name).toBe("Drenagem Linfática");
      expect(service?.slug).toBe("drenagem-linfatica");
    });

    it("returns null for non-existent slug", async () => {
      const service = await getServiceBySlug("servico-inexistente");

      expect(service).toBeNull();
    });

    it("finds all known services by slug", async () => {
      const services = await getServices();

      for (const service of services) {
        const found = await getServiceBySlug(service.slug);
        expect(found).toBeDefined();
        expect(found?.id).toBe(service.id);
      }
    });
  });

  describe("getHomeSpaPlans()", () => {
    it("returns fallback Home Spa plans when NEXT_PUBLIC_SUPABASE_URL is not configured", async () => {
      const plans = await getHomeSpaPlans();

      expect(plans).toBeDefined();
      expect(Array.isArray(plans)).toBe(true);
      expect(plans.length).toBe(2);
    });

    it("includes OURO and DIAMANTE plans", async () => {
      const plans = await getHomeSpaPlans();

      const planNames = plans.map((p) => p.name);
      expect(planNames).toContain("OURO");
      expect(planNames).toContain("DIAMANTE");
    });

    it("includes all required fields", async () => {
      const plans = await getHomeSpaPlans();
      const requiredFields = [
        "id",
        "name",
        "duration_min",
        "frequency_per_week",
        "is_active",
        "sort_order",
      ];

      plans.forEach((plan) => {
        requiredFields.forEach((field) => {
          expect(plan).toHaveProperty(field);
        });
      });
    });

    it("OURO plan has 60 minutes duration and 3 times per week frequency", async () => {
      const plans = await getHomeSpaPlans();
      const ouro = plans.find((p) => p.name === "OURO");

      expect(ouro).toBeDefined();
      expect(ouro?.duration_min).toBe(60);
      expect(ouro?.frequency_per_week).toBe(3);
    });

    it("DIAMANTE plan has 90 minutes duration and 2 times per week frequency", async () => {
      const plans = await getHomeSpaPlans();
      const diamante = plans.find((p) => p.name === "DIAMANTE");

      expect(diamante).toBeDefined();
      expect(diamante?.duration_min).toBe(90);
      expect(diamante?.frequency_per_week).toBe(2);
    });

    it("returns plans ordered by sort_order", async () => {
      const plans = await getHomeSpaPlans();

      for (let i = 1; i < plans.length; i++) {
        expect(plans[i].sort_order).toBeGreaterThanOrEqual(
          plans[i - 1].sort_order
        );
      }
    });
  });

  describe("getBeforeAfterItems()", () => {
    it("returns empty array when NEXT_PUBLIC_SUPABASE_URL is not configured", async () => {
      const items = await getBeforeAfterItems();

      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
      expect(items).toEqual([]);
    });

    it("never returns fabricated before/after data", async () => {
      const items = await getBeforeAfterItems();

      // Critical assertion: must be empty, never fallback data
      expect(items.length).toBe(0);
    });
  });

  describe("getTestimonials()", () => {
    it("returns fallback testimonials when NEXT_PUBLIC_SUPABASE_URL is not configured", async () => {
      const testimonials = await getTestimonials();

      expect(testimonials).toBeDefined();
      expect(Array.isArray(testimonials)).toBe(true);
      expect(testimonials.length).toBeGreaterThan(0);
    });

    it("includes all required testimonial fields", async () => {
      const testimonials = await getTestimonials();
      const requiredFields = [
        "id",
        "customer_name",
        "body",
        "is_published",
        "sort_order",
      ];

      testimonials.forEach((testimonial) => {
        requiredFields.forEach((field) => {
          expect(testimonial).toHaveProperty(field);
        });
      });
    });

    it("returns testimonials with is_published = true", async () => {
      const testimonials = await getTestimonials();

      testimonials.forEach((testimonial) => {
        expect(testimonial.is_published).toBe(true);
      });
    });

    it("returns testimonials ordered by sort_order", async () => {
      const testimonials = await getTestimonials();

      for (let i = 1; i < testimonials.length; i++) {
        expect(testimonials[i].sort_order).toBeGreaterThanOrEqual(
          testimonials[i - 1].sort_order
        );
      }
    });

    it("includes fallback testimonial entries with non-null bodies", async () => {
      const testimonials = await getTestimonials();

      testimonials.forEach((testimonial) => {
        expect(testimonial.body).toBeTruthy();
        expect(typeof testimonial.body).toBe("string");
        expect(testimonial.customer_name).toBeTruthy();
      });
    });
  });

  /**
   * I-B25 — a home só deve exibir promoções que realmente existem e estão
   * ativas/dentro da validade; nada é fabricado (mesma regra de
   * getBeforeAfterItems: um item inventado seria uma oferta falsa).
   */
  describe("getActivePromotions()", () => {
    it("returns empty array when NEXT_PUBLIC_SUPABASE_URL is not configured", async () => {
      const promotions = await getActivePromotions();

      expect(promotions).toBeDefined();
      expect(Array.isArray(promotions)).toBe(true);
      expect(promotions).toEqual([]);
    });

    it("never returns fabricated promotion data", async () => {
      const promotions = await getActivePromotions();

      expect(promotions.length).toBe(0);
    });
  });
});
