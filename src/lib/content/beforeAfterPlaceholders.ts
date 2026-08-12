/**
 * Fotos de antes/depois provisórias — do acervo da Camila, sem termo de
 * consentimento de cliente. Exibidas em /resultados apenas enquanto não há
 * nenhum item real publicado (ver getBeforeAfterItems), e mostradas também no
 * admin (aba Antes & Depois) para que Camila saiba que são temporárias e
 * serão substituídas assim que ela cadastrar casos reais com consentimento.
 *
 * CRÍTICO: nunca gravar estes itens na tabela `before_after` — a trava LGPD
 * do banco (CHECK is_published => consent_signed AND consent_date) existe
 * justamente para impedir publicar fotos sem consentimento assinado.
 */
export interface BeforeAfterPlaceholder {
  id: string;
  image_before: string;
  image_after: string;
  caption: string;
  session_label: string;
}

export const BEFORE_AFTER_PLACEHOLDERS: BeforeAfterPlaceholder[] = [
  {
    id: "placeholder-1",
    image_before: "/img/resultados/resultados-09-1280w.webp",
    image_after: "/img/resultados/resultados-20-1280w.webp",
    caption: "Espaço reservado para foto real de cliente",
    session_label: "Antes / Depois",
  },
  {
    id: "placeholder-2",
    image_before: "/img/resultados/resultados-17-1280w.webp",
    image_after: "/img/resultados/resultados-21-1280w.webp",
    caption: "Espaço reservado para foto real de cliente",
    session_label: "Antes / Depois",
  },
];
