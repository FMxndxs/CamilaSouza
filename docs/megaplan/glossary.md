# Glossary

Canonical domain terms for this project. Every agent session uses these words — no synonyms, no improvisation.

## Terms

| Term | Definition | Canonical example | Common confusions |
|------|------------|-------------------|-------------------|
| Booking | Um agendamento no banco (`bookings`), fonte da verdade do sistema. | `status='pending_confirmation'` | Não confundir com o evento espelhado no Google Agenda — o evento é derivado do booking, nunca o contrário. |
| Hold | Janela de 30min em que um `booking` pendente reserva um slot antes de expirar. | `hold_expires_at = now() + 30min` | Não é um pagamento; é só uma trava de tempo no banco via `EXCLUDE constraint`. |
| Local (location) | Onde o atendimento ocorre: `clinic` (consultório de Camila) ou `home_spa` (endereço da cliente). | `location='home_spa'`, `address={...}` | "Home Spa" também é o nome comercial do serviço em si — usar contexto para diferenciar local de serviço. |
| Método Renata França | Técnica de drenagem/modelagem licenciada que Camila aplica; ela é "Pupila Premium" certificada. | Miracle Touch, Miracle Face, Modeladora, Relaxante, Drenagem | Não confundir com o nome do site atual (`...metodorenatafranca.lovable.app`), que é branding herdado, não o método em si. |
| Pupila Premium | Nível mais alto de certificação de Camila no Método Renata França. | — | — |
| Espelho (mirror) | O evento no Google Agenda que reflete o estado de um `booking`; nunca é a fonte da verdade. | `gcal_event_id`, status `tentative`→`confirmed` | — |
| Consentimento (consent) | Autorização assinada da cliente para publicar suas fotos de antes/depois. | `consent_signed=true`, `consent_date` | É uma trava de banco (`CHECK`), não apenas uma checkbox de UI. |
| Antes & Depois (before_after) | Item de prova social comparando o resultado de um tratamento; requer consentimento para publicar. | tabela `before_after` | Diferente de "galeria de atendimento", que são fotos profissionais sem exposição de corpo de cliente. |
| Plano Home Spa | Pacote comercial recorrente do serviço Home Spa: GOLD (60min, 2x/semana) ou DIAMANTE (90min, 2x/semana). | tabela `home_spa_plans` | Não confundir com "planos" de disponibilidade/agenda. |
| Handoff WhatsApp | Redirecionamento pós-agendamento para `wa.me` com mensagem pré-formatada; é onde a finalização/pagamento realmente acontece. | `buildBookingWhatsAppUrl()` | O site nunca processa pagamento — ele só prepara e direciona a conversa. |
