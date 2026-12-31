/**
 * ============================================================================
 * BRITO'S BURGUER — CONFIGURAÇÃO E CARDÁPIO EDITÁVEL
 * ============================================================================
 * Edite apenas este arquivo para atualizar WhatsApp, horários, preços,
 * sabores, combos, adicionais ou taxas de entrega — sem precisar de backend!
 *
 * Dados reais coletados do Instagram oficial @britos_burguer_ta:
 * - WhatsApp: (91) 99206-4711
 * - Cidade: Tomé-Açu | PA
 * - Operação: Delivery em Tomé-Açu (retirada disponível para Quatro Bocas,
 *   Ipitinga e ramais próximos)
 * - Horário: Terça a domingo, 18h30 às 23h00
 * - Preços oficiais confirmados no Instagram:
 *   Brito's Bacon (R$ 21,90), Onion Ring (R$ 25,90), Brito's Turbo (R$ 27,90),
 *   Combo Love Pro Max (R$ 89,90), Combo Love (R$ 64,90), Quinta 30% OFF no 2º igual.
 * - Demais valores (Calabresa, Cheese, porções avulsas, bebidas e acréscimos)
 *   estão configurados como valores sugeridos prontos para ajuste rápido abaixo.
 */

window.BRITOS_CONFIG = {
  brand: {
    name: "Brito’s Burguer",
    subtitle: "Hambúrguer Artesanal",
    tagline: "Feito na brasa com amor para você",
    city: "Tomé-Açu | PA",
    instagramHandle: "@britos_burguer_ta",
    instagramUrl: "https://www.instagram.com/britos_burguer_ta/",
    whatsappNumber: "5591992064711",
    whatsappDisplay: "(91) 99206-4711",
    foundedYear: 2024,
    deliveryNote: "Atendemos apenas por delivery em Tomé-Açu (retirada combinada para Quatro Bocas, Ipitinga e ramais).",
    scheduleLabel: "Terça a Domingo • 18h30 às 23h00",
    // Dias abertos: 0 = Domingo, 1 = Segunda (fechado), 2 = Terça ... 6 = Sábado
    openDays: [0, 2, 3, 4, 5, 6],
    openTime: { hour: 18, minute: 30 },
    closeTime: { hour: 23, minute: 0 },
    timezone: "America/Belem",
    // Taxa de entrega: deixe 0 para informar "A combinar no WhatsApp"
    deliveryFee: 0,
    deliveryFeeLabel: "A combinar pelo bairro"
  },

  promoThursday: {
    enabled: true,
    dayOfWeek: 4, // Quinta-feira
    title: "Quinta do Hambúrguer — 30% OFF no 2º igual",
    description: "Comprou 1 hambúrguer participante na quinta-feira, o 2º igual sai com 30% OFF no delivery!",
    eligibleIds: ["britos-bacon", "onion-ring", "britos-turbo"],
    discountPercent: 30
  },

  // Pontos da carne disponíveis para personalização dos hambúrgueres
  donenessOptions: [
    "Ao ponto (recomendado)",
    "Bem passado",
    "Mal passado"
  ],

  // Upgrade 1-clique "Transforme em Combo" no modal de hambúrguer artesanal
  comboUpgrade: {
    enabled: true,
    price: 13.00,
    compareAtPrice: 20.00,
    label: "Transforme em Combo (+Batata P +Refri Lata)",
    drinks: ["Coca-Cola Lata 350ml", "Guaraná Antarctica Lata 350ml"]
  },

  // Acréscimos — bloco "Turbine seu lanche!"
  addons: [
    { id: "add-carne", name: "Hambúrguer na brasa 100g", price: 8.00, tag: "Mais pedido" },
    { id: "add-cheddar", name: "Cheddar cremoso", price: 5.00 },
    { id: "add-bacon", name: "Bacon crocante", price: 6.00 },
    { id: "add-calabresa", name: "Calabresa na chapa", price: 6.00 },
    { id: "add-onion", name: "Anéis de cebola (3 un.)", price: 6.00 },
    { id: "add-ovo", name: "Ovo na chapa", price: 4.00 },
    { id: "add-catupiry", name: "Catupiry original", price: 5.00 },
    { id: "add-cebola-roxa", name: "Cebola roxa extra", price: 2.50 }
  ],

  // 3 Molhos da Casa (exatamente como nas fotos reais da Brito's Burguer)
  sauces: [
    {
      id: "molho-verde",
      name: "Maionese Verde da Casa",
      shortDesc: "Cremosa, fresca e temperada com ervas finas.",
      color: "#c8e0b2",
      price: 3.00
    },
    {
      id: "molho-alho",
      name: "Maionese Cremosa de Alho",
      shortDesc: "Receita artesanal suave com toque de alho dourado.",
      color: "#f5ebd3",
      price: 3.00
    },
    {
      id: "molho-barbecue",
      name: "Barbecue na Brasa",
      shortDesc: "Agridoce encorpado com aroma defumado irresistível.",
      color: "#8f2b1e",
      price: 3.00
    }
  ],

  // Categorias do cardápio
  categories: [
    { id: "todos", label: "Todos", icon: "flame" },
    { id: "artesanais", label: "Artesanais", icon: "burger" },
    { id: "combos", label: "Combos", icon: "combo" },
    { id: "porcoes", label: "Porções", icon: "fries" },
    { id: "bebidas", label: "Bebidas", icon: "drink" },
    { id: "molhos", label: "Molhos", icon: "sauce" }
  ],

  // Itens do Cardápio
  items: [
    // ================= ARTESANAIS NA BRASA =================
    {
      id: "britos-bacon",
      category: "artesanais",
      name: "Brito’s Bacon",
      description: "Pão brioche com gergelim, blend artesanal 100g feito na brasa, queijo cheddar derretido, bacon crocante, alface americana, tomate fresco e cebola roxa.",
      price: 21.90,
      thursdaySecondPrice: 15.33,
      badge: "Queridinho",
      featured: false,
      customizable: true,
      image: "assets/images/menu-bacon.jpg"
    },
    {
      id: "onion-ring",
      category: "artesanais",
      name: "Onion Ring",
      description: "Pão brioche com gergelim, blend artesanal 100g na brasa, cheddar cremoso, anéis de cebola empanados super crocantes e molho barbecue defumado.",
      price: 25.90,
      thursdaySecondPrice: 18.13,
      badge: "Crocante",
      featured: false,
      customizable: true,
      image: "assets/images/menu-onion-ring.jpg"
    },
    {
      id: "britos-turbo",
      category: "artesanais",
      name: "Brito’s Turbo",
      description: "Para quem tem fome de verdade: duplo blend artesanal na brasa (200g), dupla camada de cheddar derretido, bacon crocante, alface, tomate, cebola roxa e molho da casa.",
      price: 27.90,
      thursdaySecondPrice: 19.53,
      badge: "Mais Pedido",
      featured: true,
      customizable: true,
      image: "assets/images/menu-turbo.jpg"
    },
    {
      id: "britos-calabresa",
      category: "artesanais",
      name: "Brito’s Calabresa",
      description: "Pão brioche com gergelim, blend artesanal 100g na brasa, calabresa fatiada grelhada, cheddar derretido, alface fresca, tomate e cebola roxa.",
      price: 23.90,
      badge: "Clássico",
      featured: false,
      customizable: true,
      image: "assets/images/menu-calabresa.jpg"
    },
    {
      id: "britos-cheese",
      category: "artesanais",
      name: "Brito’s Cheese",
      description: "Minimalismo puro na brasa: pão brioche macio com gergelim, blend artesanal 100g suculento, generosa camada dupla de cheddar cremoso e maionese da casa.",
      price: 19.90,
      badge: "Direto ao Ponto",
      featured: false,
      customizable: true,
      image: "assets/images/menu-cheese.jpg"
    },

    // ================= COMBOS BRITO'S =================
    {
      id: "combo-love-pro-max",
      category: "combos",
      name: "Combo Pro Max",
      description: "2 hambúrgueres artesanais à escolha + 1 porção de batata frita crinkle G com cheddar e bacon + 1 porção de anéis de cebola + 1 refrigerante 600ml + 3 molhos da casa.",
      price: 89.90,
      compareAtPrice: 106.80,
      badge: "Super Completo",
      featured: true,
      isCombo: true,
      comboBurgerSlots: 2,
      comboBurgerChoices: ["Brito’s Bacon", "Brito’s Calabresa", "Onion Ring", "Brito’s Cheese"],
      comboDrinkChoices: ["Coca-Cola 600ml", "Guaraná Antarctica 600ml"],
      image: "assets/images/combo-feast.jpg"
    },
    {
      id: "combo-love",
      category: "combos",
      name: "Combo Duplo Brito’s",
      description: "2 hambúrgueres artesanais à escolha + 1 porção de batata frita palito M sequinha + 1 refrigerante 600ml + 2 molhos da casa.",
      price: 64.90,
      compareAtPrice: 72.80,
      badge: "Ideal p/ 2",
      featured: false,
      isCombo: true,
      comboBurgerSlots: 2,
      comboBurgerChoices: ["Brito’s Bacon", "Brito’s Calabresa", "Brito’s Cheese", "Onion Ring"],
      comboDrinkChoices: ["Coca-Cola 600ml", "Guaraná Antarctica 600ml"],
      image: "assets/images/combo-feast.jpg"
    },
    {
      id: "combo-solo",
      category: "combos",
      name: "Combo Solo na Brasa",
      description: "1 hambúrguer artesanal à escolha + 1 porção individual de batata frita palito + 1 refrigerante lata 350ml + 1 molho da casa.",
      price: 34.90,
      compareAtPrice: 42.40,
      badge: "Individual",
      featured: false,
      isCombo: true,
      comboBurgerSlots: 1,
      comboBurgerChoices: ["Brito’s Bacon", "Brito’s Calabresa", "Brito’s Cheese", "Onion Ring"],
      comboDrinkChoices: ["Coca-Cola Lata 350ml", "Guaraná Antarctica Lata 350ml"],
      image: "assets/images/menu-bacon.jpg"
    },

    // ================= PORÇÕES =================
    {
      id: "batata-cheddar-bacon",
      category: "porcoes",
      name: "Batata Crinkle c/ Cheddar & Bacon",
      description: "Porção generosa de batata frita crinkle super crocante coberta com muito cheddar cremoso e bacon em cubos.",
      price: 22.00,
      badge: "Favorita",
      featured: true,
      customizable: false,
      image: "assets/images/sides-fries-cheddar.jpg"
    },
    {
      id: "batata-palito-m",
      category: "porcoes",
      name: "Batata Frita Palito (M)",
      description: "Porção média (250g) de batata frita sequinha e dourada no ponto certo, temperada na hora.",
      price: 14.00,
      featured: false,
      customizable: false,
      image: "assets/images/sides-fries-classic.jpg"
    },
    {
      id: "porcao-onion-rings",
      category: "porcoes",
      name: "Porção de Anéis de Cebola",
      description: "Anéis de cebola selecionados com empanamento dourado ultra crocante (10 unidades). Acompanha molho barbecue.",
      price: 18.00,
      featured: false,
      customizable: false,
      image: "assets/images/sides-onion-rings.jpg"
    },

    // ================= BEBIDAS =================
    {
      id: "coca-lata",
      category: "bebidas",
      name: "Coca-Cola Lata 350ml",
      description: "Original bem gelada para acompanhar seu artesanal na brasa.",
      price: 6.50,
      featured: false,
      customizable: false,
      image: "assets/images/drinks-cola.jpg"
    },
    {
      id: "guarana-lata",
      category: "bebidas",
      name: "Guaraná Antarctica Lata 350ml",
      description: "Original do Brasil, trincando de gelada.",
      price: 6.00,
      featured: false,
      customizable: false,
      image: "assets/images/drinks-cola.jpg"
    },
    {
      id: "coca-600",
      category: "bebidas",
      name: "Coca-Cola 600ml",
      description: "Garrafa 600ml gelada, perfeita para dividir.",
      price: 10.00,
      featured: false,
      customizable: false,
      image: "assets/images/drinks-cola.jpg"
    },

    // ================= MOLHOS EXTRAS =================
    {
      id: "molho-verde-extra",
      category: "molhos",
      name: "Maionese Verde da Casa",
      description: "Potinho extra da nossa maionese verde artesanal temperada com ervas frescas.",
      price: 3.00,
      featured: false,
      customizable: false,
      image: "assets/images/sauces-trio.jpg"
    },
    {
      id: "molho-alho-extra",
      category: "molhos",
      name: "Maionese Cremosa de Alho",
      description: "Potinho extra da nossa maionese cremosa artesanal de alho.",
      price: 3.00,
      featured: false,
      customizable: false,
      image: "assets/images/sauces-trio.jpg"
    },
    {
      id: "molho-barbecue-extra",
      category: "molhos",
      name: "Barbecue na Brasa",
      description: "Potinho extra de molho barbecue encorpado com notas defumadas.",
      price: 3.00,
      featured: false,
      customizable: false,
      image: "assets/images/sauces-trio.jpg"
    }
  ]
};
