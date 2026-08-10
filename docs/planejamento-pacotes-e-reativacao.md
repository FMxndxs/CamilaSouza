# Planejamento — Controle de Pacotes de Sessões & Reativação de Cliente Inativo

> Rascunho de escopo. Não é megaplan ainda — quando entrar em execução, isso se
> vira B-items em `docs/megaplan/backlog-items/` com o ciclo completo
> `document (pre) → red → green → blue → document (post)`.  
     
## 1. Controle de pacotes de sessões  
 
**Problema:** Home Spa vende planos GOLD/DIAMANTE com múltiplas sessões, mas
nada no sistema rastreia quantas sessões o cliente já usou vs. quantas restam.
Controle hoje é manual (cabeça/caderno).

**O que precisa existir:**
- Tabela nova (ex. `session_credits`): cliente, plano, total de sessões,
  sessões usadas, data de validade (se houver).
- Decremento automático: cada `booking` confirmado vinculado a um pacote
  consome 1 crédito.
- Visão no admin: saldo de sessões por cliente (dado que Camila já opera o
  admin sem tocar código — isso é uma extensão natural do painel existente).
- Visão no "Meus agendamentos" do cliente: quantas sessões restam.

**Decisões abertas para a próxima sessão de planejamento:**
- Pacote vence? Se sim, em quanto tempo (30/60/90 dias)?
- Sessão perdida/no-show consome crédito ou não?
- Pacote é vinculado a um serviço específico ou é "genérico" (qualquer sessão
  de Home Spa)?
- Cliente pode comprar mais de um pacote ao mesmo tempo (créditos somam ou
  são pacotes separados)?

**Onde entra no código existente:** reusa o padrão de tabela com RLS do
Supabase e as páginas de admin já existentes (`/admin/*`). Não é nova
arquitetura, é nova entidade de domínio — precisa passar pelo protocolo de
glossário (grilling) antes de nomear os termos ("pacote", "crédito", "sessão"
podem já ter sentido ambíguo com "sessão de agendamento").

**Esforço estimado:** médio-alto. É a peça que mais toca modelo de dados
novo entre as duas.

## 2. Reativação de cliente inativo

**Problema:** zero contato automático com cliente que parou de agendar.
Recorrência é o que sustenta receita de estética; sem esse gatilho, a
inatividade só é percebida se alguém notar manualmente.

**O que precisa existir:**
- Query (não precisa de tabela nova): clientes cujo último `booking`
  confirmado passou de X dias e que não têm agendamento futuro.
- Um job periódico (cron mensal ou visão sob demanda no admin) que gera essa
  lista.
- Canal de notificação — **decisão pendente**, ver abaixo.

**Decisões abertas para a próxima sessão de planejamento:**
- Threshold de inatividade: 60 dias? 90 dias? Depende do ciclo de recorrência
  real de cada serviço (facial recorrente ≠ pós-operatório pontual).
- Canal: e-mail é o caminho mais barato (reusa o provedor de e-mail que já
  existe pra confirmação de cadastro no Cycle I). WhatsApp automático exige
  WhatsApp Cloud API — hoje o site só usa link `wa.me` (abertura manual, não
  dá pra disparar mensagem sozinho pro servidor). Isso é uma decisão de
  custo/infra, não só de código.
- A lista aparece só como painel pra Camila decidir quem contatar manualmente,
  ou o disparo é automático?

**Esforço estimado:** baixo. Reusa dado que já existe (`bookings`); a única
variável de custo é o canal de notificação (item 1 da conversa anterior tem a
mesma pendência de WhatsApp Cloud API).

## Dependências entre os dois itens

Nenhuma dependência dura entre eles — podem ser sequenciados em qualquer
ordem. Reativação é mais barata e pode entrar primeiro; pacotes de sessão tem
mais decisões de negócio para fechar antes de desenhar a tabela.

## Pré-requisito comum

Ambos assumem que o Cycle I (contas de cliente, `bookings` com histórico) está
validado com Supabase real — ver `project-setup-progress` na memória
operacional. Não faz sentido desenhar `session_credits` sobre uma base de
dados que ainda não foi testada ponta a ponta.
