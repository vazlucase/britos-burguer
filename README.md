# Brito’s Burguer — Cardápio Digital & Pedido Direto no WhatsApp

Site estático minimalista premium com cores fortes desenvolvido para a **Brito’s Burguer** (`@britos_burguer_ta`), hamburgueria artesanal na brasa em **Tomé-Açu | PA**.

## Características
- **100% estático (sem backend):** HTML5, CSS3 modular e JavaScript puro com persistência em `localStorage`.
- **Identidade oficial:** Logo vetorial SVG fiel da Brito’s Burguer, paleta Ouro Brasa (`#F4A827`), Obsidian (`#111111`), Vermelho Brasa (`#D62828`) e Papel Creme Editorial (`#F8F2E6`), acompanhada de 13 fotografias gastronômicas autorais.
- **Fluxo direto ao ponto:** Visualizar → Filtrar por categoria → Escolher e turbinar (ponto da carne, upgrade 1-clique para Combo, acréscimos e observações) → Sacola com desconto automático da *Quinta do Hambúrguer (30% OFF no 2º igual)* → Envio formatado direto no WhatsApp `(91) 99206-4711`.
- **Conversão & CX:** Ancoragem de economia nos combos, prova social local, recompra em 1 clique (*Repetir Último Pedido*), convite viral (*Chamar a tropa no WhatsApp*), aviso honesto fora do horário de preparo, desfazer (*Undo*) ao remover/limpar sacola e fallback manual para navegadores internos.
- **Acessibilidade & Motion:** Padrão APG para modais/abas/rádios (focus trap, `inert`, retorno de foco, `skip-link`), zero `transition: all`, zero `@keyframes` não interrompíveis, swipe-to-dismiss por velocidade no mobile e suporte dinâmico a `prefers-reduced-motion`.

## Como editar preços, itens ou WhatsApp
Basta editar o arquivo [`js/menu-data.js`](js/menu-data.js) — nenhuma etapa de build é necessária.
