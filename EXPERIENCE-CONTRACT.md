# Contrato de Experiência — Brito’s Burguer (UI, UX, CX e Motion)

Baseado na metodologia da skill `ui-ux-cx-motion`:
`necessidade → promessa de serviço → jornada → tarefa → estado → componente → feedback/motion → resultado observado`

## 1. Enquadramento
- **Público:** Clientes locais de Tomé-Açu (PA), Quatro Bocas, Ipitinga e ramais próximos — maioria acessando pelo celular a partir do link na bio do Instagram `@britos_burguer_ta`.
- **Promessa de serviço:** Visualizar o cardápio artesanal na brasa com clareza, personalizar em segundos e enviar o pedido completo e legível direto no WhatsApp `(91) 99206-4711`, sem cadastro nem backend.
- **Restrições operacionais reais:** Sem backend; confirmação final, cálculo de taxa por bairro e acompanhamento acontecem no canal WhatsApp da operação (Terça a Domingo, 18h30 às 23h00).

## 2. Blueprint Frontstage ↔ Backstage (CX)

| Etapa | Ação da pessoa | Frontstage (Site) | Backstage (Operação WhatsApp) | Falha / Recuperação |
|---|---|---|---|---|
| **Descoberta** | Chega via Instagram ou indicação | Hero de alto contraste, status real de horário (`America/Belem`), categorias visuais | Perfil `@britos_burguer_ta` com link direto | Fora do expediente: aviso claro de próximo horário sem bloquear a montagem do pedido |
| **Escolha e Personalização** | Filtra categoria, escolhe lanche/combo, ponto da carne, upgrade combo e acréscimos | Cards editoriais, modal com recálculo em tempo real, atalho `+1 Rápido` | Cardápio único centralizado em `js/menu-data.js` | Quantidade mínima protege botão `−` (`disabled`); modal fechável por `×`, `ESC`, backdrop ou swipe |
| **Revisão e Remoção** | Abre a sacola, ajusta quantidades, aplica nudge de Quinta 30% OFF ou remove item | Gaveta lateral com totais claros, upsell contextual e aviso honesto se fora do horário | — | **Desfazer** de 1 clique no toast ao remover item ou esvaziar a sacola |
| **Envio (Handoff)** | Preenche nome, entrega/retirada e pagamento e clica em *Finalizar no WhatsApp* | Validação inline preservando entradas (`aria-invalid`), resumo formatado e `localStorage` | Atendente recebe mensagem estruturada, confirma taxa do bairro e envia à brasa | Se popup for bloqueado (ex.: navegador interno do Instagram), banner pós-envio oferece **link direto manual** + **Copiar resumo** |
| **Retorno e Indicação** | Volta em outro dia ou quer dividir com amigos | Banner *Repetir Último Pedido* em 1 clique + botão *Chamar a tropa no WhatsApp* | Pedidos recorrentes e indicações orgânicas locais | Dados salvos localmente; dispensável a qualquer momento |

## 3. Contrato de Estados, Acessibilidade e Motion

| Momento | Estado de negócio | Comportamento UI / Acessibilidade | Motion (normal vs. reduzido) |
|---|---|---|---|
| **Troca de categoria** | `activeCategory` atualizado imediatamente | `role="tablist"` / `role="tab"`, roving `tabindex`, setas `←/→/Home/End`, `aria-controls` | Normal: `@starting-style` stagger `35ms` (não bloqueante) • Reduzido: troca imediata / fade `150ms` |
| **Personalização (Modal)** | Estado local de item/acréscimos até confirmar | `role="dialog"`, `aria-modal`, `inert` no fundo, focus trap (`Tab`), retorno de foco ao acionador, `ESC` | Normal: bottom-sheet mobile `--ease-drawer` (`260ms`) + swipe velocidade `> 0.11` • Reduzido: fade `150ms` sem deslocamento |
| **Sacola (Drawer)** | `cart[]` persistido em `localStorage` | `role="dialog"`, `inert` no fundo, focus trap, foco preservado ao remover item, aviso de expediente | Normal: slide-over `--ease-drawer` (`360ms`) + swipe lateral • Reduzido: fade `150ms` |
| **Remoção / Limpeza** | Estado atualizado de imediato (independente da UI) | Foco movido para o próximo controle válido; anúncio em `#sr-announcer` + botão **Desfazer** | Normal: toast `@starting-style` `200ms` (interrompível) • Reduzido: fade `150ms` |
| **Validação de Checkout** | `invalid` até campos obrigatórios válidos | `aria-invalid="true"`, `aria-describedby="checkout-error-msg"`, foco no primeiro campo inválido, dados preservados | Sem animação bloqueante; destaque imediato de cor e alerta `role="alert"` |
| **Envio WhatsApp** | `ready` → `handoff_opened` (não afirma confirmação da cozinha) | Mensagem honesta informando que o preparo inicia após confirmar o envio no WhatsApp + link manual + copiar | Press feedback `:active scale(0.97)` (`140ms`); respeita `prefers-reduced-motion` inclusive em mudança durante a sessão |

## 4. Limites Conhecidos e Dados a Ajustar pela Loja
- Preços de **Brito’s Calabresa**, **Brito’s Cheese**, **Combo Solo**, porções, bebidas, molhos extras e acréscimos (e a taxa de entrega fixa por bairro, se desejada) são valores sugeridos editáveis em `js/menu-data.js`.
- Os 3 depoimentos exibidos em `#avaliacoes` são textos editoriais ilustrativos inspirados no tom da comunidade no Instagram — recomenda-se substituir por avaliações reais coletadas no WhatsApp/Instagram.
- Validação realizada em Chromium desktop (`1440×900`) e mobile (`390×844`) com teclado, foco e redução de movimento; leitura em leitores de tela nativos (NVDA/VoiceOver) e teste físico em navegador interno do Instagram (iOS/Android) permanecem recomendados antes da divulgação massiva.
