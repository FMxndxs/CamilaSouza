# Tutorial — gravar e apresentar a v1 para a Camila

## 1. Subir o site localmente

No terminal, dentro da pasta do projeto:

```
npm run dev
```

Abra `http://localhost:3000` no Chrome. Antes de gravar, dê um `Ctrl+Shift+R` (recarregar
sem cache) para garantir que está vendo a versão mais recente.

## 2. Roteiro de navegação para a gravação

Siga esta ordem — ela mostra o site do jeito que uma cliente real navegaria, terminando no
serviço mais importante (Home Spa) e no fluxo de agendamento:

1. **Home (`/`)** — role devagar do topo até o fim: hero, marquee de credenciais,
   manifesto (retrato + citação), "O Método", a foto de textura em tela cheia, o bloco
   Home Spa (fundo verde), o depoimento em destaque, CTA final.
2. **Sobre (`/sobre`)** e **Método (`/metodo`)** — passagem rápida, mostrando a história e
   as técnicas.
3. **Home Spa (`/home-spa`)** — o destaque da v1. Role **bem devagar** pela seção "A
   experiência em 4 momentos" (é guiada por scroll — rolar rápido demais faz a foto trocar
   de uma vez, sem mostrar a transição). Depois mostre as vantagens, os planos GOLD/
   DIAMANTE, o depoimento e a galeria no final.
4. **Resultados (`/resultados`)** — clique em uma foto da galeria para abrir em tela
   cheia (lightbox), feche, mostre o filtro por categoria, e role até os depoimentos —
   use as setas ou os pontinhos para navegar entre os cartões.
5. **Serviços (`/servicos`)** — clique em um serviço para ver a página de detalhe.
6. **Agendar (`/agendar`)** — percorra os 4 passos. **Aviso:** sem o banco de dados
   configurado ainda, a etapa de data/horário mostra "agendar pelo WhatsApp" em vez de um
   calendário — isso é esperado nesta fase, não é um erro (explicado na seção 4 abaixo).

## 3. Como gravar

- **Grave a tela inteira do navegador**, não só uma janela pequena — dá pra ver o site
  como a Camila vai ver no computador dela.
- **Ferramenta mais simples:** `Win + Alt + R` grava direto (aparece um indicador
  vermelho no canto; aperte de novo para parar). O vídeo salva em
  `Vídeos\Capturas de Tela`.
- **Alternativa com mais controle:** Xbox Game Bar (`Win + G`) — grava em MP4 com boa
  qualidade, sem precisar instalar nada.
- Fale por cima explicando o que está mostrando (ex.: "aqui é a página do Home Spa, o
  serviço que a gente quis destacar mais...") — um vídeo narrado convence muito mais do
  que só passar o mouse em silêncio.
- Movimentos de scroll devagar e uniformes — especialmente na seção do ritual do Home
  Spa, que depende do scroll para revelar a transição.

## 4. O que dizer para a Camila sobre o que ainda falta

Para ela entender que isso é uma "v1" e não o produto final:

- **"Agendamento online real"** — hoje o botão de agendar redireciona pro WhatsApp porque
  o banco de dados que guarda os horários ainda não foi configurado. Isso é o próximo
  passo técnico, não uma limitação do design.
- **"Fotos"** — as fotos de atendimento já são reais (do book dela), mas a curadoria final
  (quais aparecem em cada seção) pode mudar conforme o feedback dela.
- **"Isso ainda é local"** — o link só funciona no seu computador por enquanto. Se ela
  quiser testar sozinha ou mostrar pra alguém, o próximo passo é publicar o site num
  endereço de internet de verdade (isso depende de configurar o banco de dados, o Google
  Agenda e contratar um domínio — passos já mapeados, mas que exigem decisões e acessos
  que só o operador consegue fazer).

## 5. Antes de mandar

- Assista a gravação uma vez inteira antes de enviar — confere se algum scroll ficou
  rápido demais ou se algum print saiu no meio de uma transição.
- Se for possível, teste em outro navegador ou peça pra alguém revisar rapidamente —
  ajuda a pegar qualquer coisa que passou despercebido.
