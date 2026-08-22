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
| Plano Home Spa | Pacote comercial recorrente do serviço Home Spa: OURO (60min, 3x/semana) ou DIAMANTE (90min, 2x/semana). | tabela `home_spa_plans` | Renomeado de GOLD→OURO em Cycle J (briefing "Método Renata França.docx", 2026-08-22); a frequência do plano de 60min também mudou de 2x→3x/semana nessa revisão. Não confundir com "planos" de disponibilidade/agenda. |
| Handoff WhatsApp | Redirecionamento pós-agendamento para `wa.me` com mensagem pré-formatada; é onde a finalização/pagamento realmente acontece. | `buildBookingWhatsAppUrl()` | O site nunca processa pagamento — ele só prepara e direciona a conversa. |
| Conta (customer account) | Identidade de autenticação Supabase (`auth.users`) de uma cliente, criada via cadastro (Cycle I); toda conta é cliente por padrão. | `signUp()` em `AuthContext` | Não confundir com "admin" — ser admin não é um atributo da conta, é uma linha separada em `admin_users` (ver `Administrador`). |
| Perfil (profile) | Linha em `profiles` (nome, telefone, endereço) vinculada 1:1 a uma `Conta`, populada pelo trigger `handle_new_user()` no cadastro. | tabela `profiles`, `useAuth().profile` | Não é o agendamento em si — é usado para pré-preencher o wizard de agendamento (I-B6), não para armazenar bookings. |
| Administrador (admin) | Uma `Conta` cujo `user.id` existe na whitelist `admin_users`; dá acesso a `/admin/*`. | tabela `admin_users`, checado em `src/middleware.ts` | Não é um campo/flag dentro de `profiles` — é uma tabela separada, mesma whitelist usada pelas RLS desde Cycle F; **não** migrar para `profiles.is_admin`. |
| Confirmação de pagamento (cliente-facing) | Frase de UX mostrada à cliente enquanto o booking está `pending_confirmation`, avisando que Camila valida o Pix manualmente antes de confirmar. | mensagem do wizard: "aguardando confirmação de pagamento" (I-B7) | Não cria um novo status de banco — o campo técnico continua `pending_confirmation`/`confirmed` como definido em `Booking`; pagamento é 100% fora do sistema (Pix manual, decisão do operador). |
| Checagem branda de região (soft region check) | Aviso não-bloqueante quando a cidade informada para Home Spa está fora de `settings.service_area`. | I-B8, `settings` key `service_area` | Diferente de validação de formulário que impede o submit — aqui o formulário segue normalmente, só aparece o aviso. |
