/**
 * ============================================================================
 * BRITO'S BURGUER — INTERATIVIDADE, CARRINHO E ENVIO DIRETO PARA WHATSAPP
 * Zero backend • Estado salvo em localStorage • 100% cliente
 * ============================================================================
 */
(() => {
  const CONFIG = window.BRITOS_CONFIG;
  if (!CONFIG) return;

  const STORAGE_CART_KEY = "britos_burguer_cart_v1";
  const STORAGE_CUSTOMER_KEY = "britos_burguer_customer_v1";
  const STORAGE_LAST_ORDER_KEY = "britos_burguer_last_order_v1";

  let cartBumpTimer = null;
  let menuSettleTimer = null;
  let lastModalTrigger = null;
  let lastCartTrigger = null;
  const priceFlashTimers = new WeakMap();

  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");

  // Estado da Aplicação
  const state = {
    activeCategory: "todos",
    cart: loadJson(STORAGE_CART_KEY, []),
    lastOrder: loadJson(STORAGE_LAST_ORDER_KEY, null),
    repeatBannerDismissed: false,
    orderSentNotice: false,
    customer: loadJson(STORAGE_CUSTOMER_KEY, {
      deliveryMode: "delivery",
      name: "",
      address: "",
      reference: "",
      payment: "Pix",
      change: "",
      note: ""
    }),
    modal: {
      item: null,
      qty: 1,
      doneness: CONFIG.donenessOptions[0],
      comboUpgrade: false,
      comboUpgradeDrink: CONFIG.comboUpgrade?.drinks?.[0] || "Coca-Cola Lata 350ml",
      selectedAddons: [],
      comboBurgers: [],
      comboDrink: "",
      note: ""
    }
  };

  // Referências DOM
  const els = {
    storeStatusPill: document.getElementById("store-status-pill"),
    storeStatusText: document.getElementById("store-status-text"),
    srAnnouncer: document.getElementById("sr-announcer"),
    siteHeader: document.getElementById("topo"),
    mainContent: document.getElementById("conteudo-principal"),
    siteFooter: document.getElementById("rodape"),
    headerNavLinks: document.querySelectorAll(".header-nav a[href^='#']"),
    promoDayBadge: document.getElementById("promo-day-badge"),
    promoQuickAction: document.getElementById("promo-quick-action"),
    addonsGoBurgers: document.getElementById("addons-go-burgers"),
    repeatOrderBanner: document.getElementById("repeat-order-banner"),
    categoryStrip: document.getElementById("category-strip"),
    menuSectionsContainer: document.getElementById("menu-sections-container"),
    addonsDisplayList: document.getElementById("addons-display-list"),
    comboCardsList: document.getElementById("combo-cards-list"),
    saucesQuickGrid: document.getElementById("sauces-quick-grid"),

    headerCartBtn: document.getElementById("open-cart-header"),
    headerCartCount: document.getElementById("header-cart-count"),
    headerCartTotal: document.getElementById("header-cart-total"),

    floatingCartBar: document.getElementById("floating-cart-bar"),
    floatingCartTrigger: document.getElementById("open-cart-floating"),
    floatingCartCount: document.getElementById("floating-cart-count"),
    floatingCartSummary: document.getElementById("floating-cart-summary"),
    floatingCartTotal: document.getElementById("floating-cart-total"),

    backdrop: document.getElementById("overlay-backdrop"),

    // Modal
    itemModal: document.getElementById("item-modal"),
    modalHeader: document.querySelector("#item-modal .modal-header"),
    modalBody: document.getElementById("modal-body"),
    closeItemModal: document.getElementById("close-item-modal"),
    modalCategoryTag: document.getElementById("modal-category-tag"),
    modalItemTitle: document.getElementById("modal-item-title"),
    modalItemImage: document.getElementById("modal-item-image"),
    modalItemDesc: document.getElementById("modal-item-desc"),
    modalBasePrice: document.getElementById("modal-base-price"),
    modalOptionsContainer: document.getElementById("modal-options-container"),
    modalItemNote: document.getElementById("modal-item-note"),
    modalQtyMinus: document.getElementById("modal-qty-minus"),
    modalQtyPlus: document.getElementById("modal-qty-plus"),
    modalQtyValue: document.getElementById("modal-qty-value"),
    modalConfirmAdd: document.getElementById("modal-confirm-add"),
    modalTotalPrice: document.getElementById("modal-total-price"),

    // Cart Drawer
    cartDrawer: document.getElementById("cart-drawer"),
    drawerHeader: document.querySelector("#cart-drawer .drawer-header"),
    closeCartDrawer: document.getElementById("close-cart-drawer"),
    cartEmptyState: document.getElementById("cart-empty-state"),
    cartFilledState: document.getElementById("cart-filled-state"),
    cartClosedNotice: document.getElementById("cart-closed-notice"),
    emptyBrowseBtn: document.getElementById("empty-browse-btn"),
    cartItemsCountLabel: document.getElementById("cart-items-count-label"),
    clearCartBtn: document.getElementById("clear-cart-btn"),
    cartItemsList: document.getElementById("cart-items-list"),
    cartThursdayNudge: document.getElementById("cart-thursday-nudge"),
    cartUpsellBox: document.getElementById("cart-upsell-box"),
    cartUpsellList: document.getElementById("cart-upsell-list"),
    drawerFooter: document.getElementById("drawer-footer"),
    orderSentBanner: document.getElementById("order-sent-banner"),
    orderSentFallbackLink: document.getElementById("order-sent-fallback-link"),
    cartSubtotalVal: document.getElementById("cart-subtotal-val"),
    cartDiscountRow: document.getElementById("cart-discount-row"),
    cartDiscountVal: document.getElementById("cart-discount-val"),
    cartDeliveryLabel: document.getElementById("cart-delivery-label"),
    cartGrandTotal: document.getElementById("cart-grand-total"),
    sendWhatsappBtn: document.getElementById("send-whatsapp-btn"),
    copyOrderBtn: document.getElementById("copy-order-btn"),

    // Checkout form
    deliveryModeGroup: document.getElementById("delivery-mode-group"),
    deliveryModeButtons: document.querySelectorAll("[data-delivery-mode]"),
    deliveryModeHint: document.getElementById("delivery-mode-hint"),
    deliveryAddressFields: document.getElementById("delivery-address-fields"),
    customerName: document.getElementById("customer-name"),
    customerAddress: document.getElementById("customer-address"),
    customerReference: document.getElementById("customer-reference"),
    paymentPillsContainer: document.getElementById("payment-pills"),
    paymentPills: document.querySelectorAll("[data-payment]"),
    changeFieldGroup: document.getElementById("change-field-group"),
    customerChange: document.getElementById("customer-change"),
    orderGeneralNote: document.getElementById("order-general-note"),
    checkoutErrorMsg: document.getElementById("checkout-error-msg"),

    toastContainer: document.getElementById("toast-container"),
    currentYear: document.getElementById("current-year")
  };

  // ==========================================================================
  // UTILITÁRIOS
  // ==========================================================================
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Silencioso caso storage esteja indisponível
    }
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function formatShortPrice(value) {
    return value.toFixed(2).replace(".", ",");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getBelemNow() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: CONFIG.brand.timezone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(now);

      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return {
        day: dayMap[map.weekday] ?? now.getDay(),
        hour: parseInt(map.hour, 10) || now.getHours(),
        minute: parseInt(map.minute, 10) || now.getMinutes()
      };
    } catch {
      const now = new Date();
      return { day: now.getDay(), hour: now.getHours(), minute: now.getMinutes() };
    }
  }

  function isThursdayPromoActive() {
    if (!CONFIG.promoThursday.enabled) return false;
    const now = getBelemNow();
    return now.day === CONFIG.promoThursday.dayOfWeek;
  }

  function dismissToast(toast) {
    if (!toast || toast.dataset.leaving === "1") return;
    toast.dataset.leaving = "1";
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 210);
  }

  function announceStatus(message) {
    if (!els.srAnnouncer) return;
    els.srAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      if (els.srAnnouncer) els.srAnnouncer.textContent = message;
    });
  }

  function setBackgroundInert(isInert) {
    [els.siteHeader, els.mainContent, els.siteFooter, els.floatingCartBar].forEach((node) => {
      if (!node) return;
      node.inert = isInert;
    });
  }

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.closest("[hidden]") && el.offsetParent !== null
    );
  }

  function handleDialogTabTrap(container, e) {
    if (e.key !== "Tab") return;
    const focusables = getFocusableElements(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  function showToast(message, options = {}) {
    const activeToasts = Array.from(
      els.toastContainer.querySelectorAll(".toast:not(.is-leaving)")
    );
    while (activeToasts.length >= 3) {
      dismissToast(activeToasts.shift());
    }

    const toast = document.createElement("div");
    toast.className = "toast";

    const msgSpan = document.createElement("span");
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    const hasUndo = typeof options.onUndo === "function";
    if (hasUndo) {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "toast-undo-btn";
      undoBtn.textContent = options.undoLabel || "Desfazer";
      undoBtn.addEventListener("click", () => {
        options.onUndo();
        dismissToast(toast);
      });
      toast.appendChild(undoBtn);
    }

    els.toastContainer.appendChild(toast);
    announceStatus(message);

    setTimeout(() => dismissToast(toast), hasUndo ? 4800 : 2500);
  }

  function bumpCartIndicator() {
    els.headerCartBtn.classList.add("is-bumping");
    clearTimeout(cartBumpTimer);
    cartBumpTimer = setTimeout(() => {
      els.headerCartBtn.classList.remove("is-bumping");
    }, 160);
  }

  function updatePriceWithFeedback(el, formattedValue, animate = true) {
    if (!el) return;
    const prev = el.dataset.lastValue;
    el.textContent = formattedValue;
    el.dataset.lastValue = formattedValue;

    if (!animate || !prev || prev === formattedValue) return;
    el.classList.add("is-updated");
    clearTimeout(priceFlashTimers.get(el));
    const timer = setTimeout(() => {
      el.classList.remove("is-updated");
    }, 220);
    priceFlashTimers.set(el, timer);
  }

  // ==========================================================================
  // STATUS DE FUNCIONAMENTO EM TEMPO REAL (TOMÉ-AÇU / BELÉM)
  // ==========================================================================
  function isStoreOpenNow() {
    const now = getBelemNow();
    const { openDays, openTime, closeTime } = CONFIG.brand;
    const currentMins = now.hour * 60 + now.minute;
    const openMins = openTime.hour * 60 + openTime.minute;
    const closeMins = closeTime.hour * 60 + closeTime.minute;
    return openDays.includes(now.day) && currentMins >= openMins && currentMins < closeMins;
  }

  function updateStoreStatus() {
    const now = getBelemNow();
    const isOpen = isStoreOpenNow();

    if (isOpen) {
      els.storeStatusPill.classList.add("is-open");
      els.storeStatusText.textContent = "Aberto agora • até 23h00";
    } else {
      els.storeStatusPill.classList.remove("is-open");
      if (now.day === 1) {
        els.storeStatusText.textContent = "Abre amanhã às 18h30";
      } else {
        els.storeStatusText.textContent = "Abre às 18h30 • Ter–Dom";
      }
    }

    if (els.cartClosedNotice) {
      els.cartClosedNotice.hidden = isOpen;
    }

    if (isThursdayPromoActive()) {
      els.promoDayBadge.textContent = "ATIVO HOJE (QUINTA)!";
      els.promoDayBadge.classList.add("is-live");
    }
  }

  // ==========================================================================
  // RENDERIZAÇÃO DAS CATEGORIAS VISUAIS
  // ==========================================================================
  const CATEGORY_THUMBS = {
    todos: { emoji: "🔥" },
    artesanais: { img: "assets/images/menu-turbo.jpg" },
    combos: { img: "assets/images/combo-feast.jpg" },
    porcoes: { img: "assets/images/sides-fries-cheddar.jpg" },
    bebidas: { img: "assets/images/drinks-cola.jpg" },
    molhos: { img: "assets/images/sauces-trio.jpg" }
  };

  const GROUP_METADATA = {
    artesanais: {
      title: "Artesanais",
      subtitle: "pão brioche com gergelim • blend 100g na brasa",
      tag: "FEITOS NA HORA"
    },
    combos: {
      title: "Combos",
      subtitle: "hambúrguer artesanal + acompanhamento + refri gelado",
      tag: "MAIS ECONOMIA"
    },
    porcoes: {
      title: "Porções",
      subtitle: "sequinhas, crocantes e generosas para acompanhar",
      tag: "ACOMPANHAMENTOS"
    },
    bebidas: {
      title: "Bebidas",
      subtitle: "sempre trincando de gelada",
      tag: "GELADAS"
    },
    molhos: {
      title: "Molhos da Casa",
      subtitle: "potinhos extras das nossas 3 receitas autorais",
      tag: "ARTESANAIS"
    }
  };

  function renderCategoryStrip() {
    els.categoryStrip.innerHTML = CONFIG.categories
      .map((cat) => {
        const count =
          cat.id === "todos"
            ? CONFIG.items.length
            : CONFIG.items.filter((i) => i.category === cat.id).length;
        const thumb = CATEGORY_THUMBS[cat.id];
        const thumbHtml = thumb?.img
          ? `<img src="${thumb.img}" alt="" loading="lazy" />`
          : `<span>${thumb?.emoji || "🍔"}</span>`;
        const activeClass = state.activeCategory === cat.id ? " is-active" : "";
        const isActive = state.activeCategory === cat.id;

        return `
          <button
            type="button"
            id="tab-cat-${cat.id}"
            class="category-card${activeClass}"
            role="tab"
            aria-selected="${isActive}"
            aria-controls="menu-sections-container"
            tabindex="${isActive ? "0" : "-1"}"
            data-category-id="${cat.id}"
          >
            <span class="category-card-thumb" aria-hidden="true">${thumbHtml}</span>
            <span class="category-card-label">${escapeHtml(cat.label)}</span>
            <span class="category-card-count">${count} ${count === 1 ? "item" : "itens"}</span>
          </button>
        `;
      })
      .join("");
  }

  // ==========================================================================
  // RENDERIZAÇÃO DO CARDÁPIO PRINCIPAL
  // ==========================================================================
  function getSimpleCartQty(itemId) {
    return state.cart
      .filter((entry) => entry.itemId === itemId && !entry.hasCustomizations)
      .reduce((sum, entry) => sum + entry.qty, 0);
  }

  function renderSimpleItemActionsHtml(item) {
    const currentQty = getSimpleCartQty(item.id);
    if (currentQty > 0) {
      return `
        <div class="inline-stepper">
          <button type="button" data-action="quick-dec" data-item-id="${item.id}" aria-label="Remover 1 ${escapeHtml(item.name)}">−</button>
          <span>${currentQty}</span>
          <button type="button" data-action="quick-add" data-item-id="${item.id}" aria-label="Adicionar 1 ${escapeHtml(item.name)}">+</button>
        </div>
      `;
    }
    return `
      <button type="button" class="btn-item-primary" data-action="quick-add" data-item-id="${item.id}">
        <span>+ Adicionar</span>
      </button>
    `;
  }

  function renderMenuItemCard(item, idx = 0) {
    const featuredClass = item.featured ? " is-featured" : "";
    const staggerIdx = Math.min(idx, 5);
    const hasSavings = item.compareAtPrice && item.compareAtPrice > item.price;
    const savingsVal = hasSavings ? item.compareAtPrice - item.price : 0;

    const badgeHtml = item.badge
      ? `<span class="menu-item-badge">${escapeHtml(item.badge)}</span>`
      : "";
    const savingsHtml = hasSavings
      ? `<span class="menu-item-savings">Economize ${formatBRL(savingsVal)}</span>`
      : "";
    const priceHtml = hasSavings
      ? `
        <div class="menu-item-price-block">
          <span class="menu-item-compare">De ${formatBRL(item.compareAtPrice)}</span>
          <span class="menu-item-price">${formatBRL(item.price)}</span>
        </div>
      `
      : `<span class="menu-item-price">${formatBRL(item.price)}</span>`;
    const thursdayHtml = item.thursdaySecondPrice
      ? `<span class="menu-item-thursday">Quinta do Hambúrguer: 2º igual por ${formatBRL(item.thursdaySecondPrice)}</span>`
      : "";

    let actionsHtml = "";
    if (item.isCombo) {
      actionsHtml = `
        <button type="button" class="btn-item-primary" data-action="customize" data-item-id="${item.id}">
          <span>Montar Combo</span>
          <span aria-hidden="true">→</span>
        </button>
      `;
    } else if (item.customizable) {
      actionsHtml = `
        <button type="button" class="btn-item-primary" data-action="customize" data-item-id="${item.id}">
          <span>+ Escolher e Turbinar</span>
        </button>
        <button type="button" class="btn-item-quick" data-action="quick-add" data-item-id="${item.id}" title="Adicionar padrão direto na sacola">
          +1 Rápido
        </button>
      `;
    } else {
      actionsHtml = renderSimpleItemActionsHtml(item);
    }

    return `
      <article class="menu-item-card${featuredClass}" data-item-card="${item.id}" style="--stagger-index: ${staggerIdx}">
        <div class="menu-item-thumb">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
        </div>
        <div class="menu-item-content">
          <div class="menu-item-top">
            <div class="menu-item-title-wrap">
              <h3 class="menu-item-name">${escapeHtml(item.name)}</h3>
              ${badgeHtml}
              ${savingsHtml}
            </div>
            ${priceHtml}
          </div>
          <p class="menu-item-desc">${escapeHtml(item.description)}</p>
          ${thursdayHtml}
          <div class="menu-item-actions">
            ${actionsHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderMenuSections() {
    const groupsToRender =
      state.activeCategory === "todos"
        ? ["artesanais", "porcoes", "bebidas", "molhos"]
        : [state.activeCategory];

    els.menuSectionsContainer.classList.remove("is-settled");
    els.menuSectionsContainer.innerHTML = groupsToRender
      .map((catId) => {
        const items = CONFIG.items.filter((i) => i.category === catId);
        if (!items.length) return "";
        const meta = GROUP_METADATA[catId] || { title: catId, subtitle: "", tag: "" };

        return `
          <div class="menu-group" id="grupo-${catId}">
            <div class="menu-group-header">
              <div class="menu-group-title-row">
                <h2 class="menu-group-title">${escapeHtml(meta.title)}</h2>
                <span class="menu-group-tag">${escapeHtml(meta.tag)}</span>
              </div>
              <p class="menu-group-subtitle">${escapeHtml(meta.subtitle)}</p>
            </div>
            <div class="menu-grid">
              ${items.map((item, idx) => renderMenuItemCard(item, idx)).join("")}
            </div>
          </div>
        `;
      })
      .join("");

    clearTimeout(menuSettleTimer);
    menuSettleTimer = setTimeout(() => {
      els.menuSectionsContainer.classList.add("is-settled");
    }, 450);
  }

  function syncSimpleItemActions() {
    CONFIG.items.forEach((item) => {
      if (item.isCombo || item.customizable) return;
      const card = els.menuSectionsContainer.querySelector(
        `[data-item-card="${item.id}"]`
      );
      if (!card) return;
      const actionsEl = card.querySelector(".menu-item-actions");
      if (actionsEl) {
        actionsEl.innerHTML = renderSimpleItemActionsHtml(item);
      }
    });
  }

  // Renderiza Bloco "Turbine seu Lanche / Acréscimos" (Ref 1)
  function renderAddonsDisplay() {
    els.addonsDisplayList.innerHTML = CONFIG.addons
      .map(
        (addon) => `
        <li>
          <span>${escapeHtml(addon.name)}</span>
          <span class="addon-price">+ ${formatShortPrice(addon.price)}</span>
        </li>
      `
      )
      .join("");
  }

  // Renderiza Bloco Combos Spotlight (com Ancoragem de Preço & Economia)
  function renderCombosSpotlight() {
    const combos = CONFIG.items.filter((i) => i.category === "combos");
    els.comboCardsList.innerHTML = combos
      .map((combo) => {
        const hasSavings = combo.compareAtPrice && combo.compareAtPrice > combo.price;
        const savings = hasSavings ? combo.compareAtPrice - combo.price : 0;

        return `
          <div class="combo-mini-card">
            <div class="combo-mini-info">
              <div class="combo-mini-head-row">
                <h4>${escapeHtml(combo.name)}</h4>
                ${hasSavings ? `<span class="combo-mini-savings">Economize ${formatBRL(savings)}</span>` : ""}
              </div>
              <p>${escapeHtml(combo.description)}</p>
            </div>
            <div class="combo-mini-action">
              <div class="combo-mini-price-wrap">
                ${hasSavings ? `<span class="combo-mini-compare">De ${formatBRL(combo.compareAtPrice)}</span>` : ""}
                <span class="combo-mini-price">${formatBRL(combo.price)}</span>
              </div>
              <button type="button" class="btn btn-gold btn-sm" data-action="customize" data-item-id="${combo.id}">
                Montar
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Renderiza Strip 3 Molhos da Casa (Seção Craft)
  function renderSaucesQuickGrid() {
    const sauceMap = {
      "molho-verde": "molho-verde-extra",
      "molho-alho": "molho-alho-extra",
      "molho-barbecue": "molho-barbecue-extra"
    };

    els.saucesQuickGrid.innerHTML = CONFIG.sauces
      .map((sauce) => {
        const itemId = sauceMap[sauce.id];
        return `
          <div class="sauce-card reveal-item">
            <div class="sauce-card-left">
              <span class="sauce-swatch" style="background: ${sauce.color}" aria-hidden="true"></span>
              <div>
                <h4>${escapeHtml(sauce.name)}</h4>
                <p>${escapeHtml(sauce.shortDesc)}</p>
              </div>
            </div>
            <button type="button" class="sauce-add-btn" data-action="quick-add" data-item-id="${itemId}">
              + ${formatBRL(sauce.price)}
            </button>
          </div>
        `;
      })
      .join("");
  }

  // ==========================================================================
  // BANNER RECOMPRA EM 1 CLIQUE (REPETIR ÚLTIMO PEDIDO)
  // ==========================================================================
  function renderRepeatOrderBanner() {
    if (!els.repeatOrderBanner) return;
    const last = state.lastOrder;
    const shouldShow =
      Boolean(last) &&
      Array.isArray(last.items) &&
      last.items.length > 0 &&
      state.cart.length === 0 &&
      !state.repeatBannerDismissed;

    if (!shouldShow) {
      els.repeatOrderBanner.hidden = true;
      return;
    }

    const rawName = (last.customerName || "cliente").trim();
    const firstName = rawName.split(/\s+/)[0] || "cliente";
    const count = last.totalCount || last.items.reduce((sum, i) => sum + (i.qty || 1), 0);
    const itemsLabel = count === 1 ? "1 item" : `${count} itens`;

    els.repeatOrderBanner.hidden = false;
    els.repeatOrderBanner.innerHTML = `
      <div class="repeat-order-copy">
        👋 Olá de novo, <strong>${escapeHtml(firstName)}</strong>! Quer repetir seu último pedido (${escapeHtml(itemsLabel)} • <strong>${formatBRL(last.total || 0)}</strong>)?
      </div>
      <div class="repeat-order-actions">
        <button type="button" class="repeat-order-btn" data-repeat-last-order>
          Repetir em 1 Clique
        </button>
        <button type="button" class="repeat-order-dismiss" data-dismiss-repeat-banner aria-label="Dispensar banner">
          ×
        </button>
      </div>
    `;
  }

  function repeatLastOrder() {
    if (!state.lastOrder || !Array.isArray(state.lastOrder.items) || !state.lastOrder.items.length) {
      return;
    }

    state.cart = state.lastOrder.items.map((entry, idx) => ({
      ...entry,
      uid: `ci_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      addons: entry.addons ? entry.addons.map((a) => ({ ...a })) : [],
      comboBurgers: entry.comboBurgers ? [...entry.comboBurgers] : [],
      comboUpgrade: entry.comboUpgrade ? { ...entry.comboUpgrade } : null
    }));

    state.orderSentNotice = false;
    persistAndSyncCart();
    bumpCartIndicator();
    openCartDrawer();
    showToast("Último pedido restaurado na sacola!");
  }

  // ==========================================================================
  // MODAL DE PERSONALIZAÇÃO / MONTAR COMBO
  // ==========================================================================
  function openItemModal(itemId) {
    const item = CONFIG.items.find((i) => i.id === itemId);
    if (!item) return;

    state.modal.item = item;
    state.modal.qty = 1;
    state.modal.doneness = CONFIG.donenessOptions[0];
    state.modal.comboUpgrade = false;
    state.modal.comboUpgradeDrink =
      CONFIG.comboUpgrade?.drinks?.[0] || "Coca-Cola Lata 350ml";
    state.modal.selectedAddons = [];
    state.modal.note = "";

    if (item.isCombo) {
      state.modal.comboBurgers = Array.from(
        { length: item.comboBurgerSlots || 2 },
        (_, idx) => item.comboBurgerChoices[idx % item.comboBurgerChoices.length]
      );
      state.modal.comboDrink = item.comboDrinkChoices[0];
    } else {
      state.modal.comboBurgers = [];
      state.modal.comboDrink = "";
    }

    els.modalCategoryTag.textContent = item.isCombo ? "Monte seu Combo" : "Artesanal na Brasa";
    els.modalItemTitle.textContent = item.name;
    els.modalItemImage.src = item.image;
    els.modalItemImage.alt = item.name;
    els.modalItemDesc.textContent = item.description;
    els.modalBasePrice.textContent = formatBRL(item.price);
    els.modalItemNote.value = "";
    els.modalQtyValue.textContent = "1";
    els.modalTotalPrice.dataset.lastValue = "";
    if (els.modalBody) els.modalBody.scrollTop = 0;

    renderModalOptions();
    updateModalTotal(false);

    els.itemModal.style.transform = "";
    els.itemModal.style.transition = "";
    lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    els.backdrop.classList.add("is-open");
    els.itemModal.classList.add("is-open");
    els.itemModal.setAttribute("aria-hidden", "false");
    setBackgroundInert(true);
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => {
      els.closeItemModal?.focus({ preventScroll: true });
    });
  }

  function closeItemModal() {
    els.itemModal.style.transform = "";
    els.itemModal.style.transition = "";
    els.itemModal.classList.remove("is-open");
    els.itemModal.setAttribute("aria-hidden", "true");
    if (!els.cartDrawer.classList.contains("is-open")) {
      els.backdrop.classList.remove("is-open");
      setBackgroundInert(false);
      document.body.classList.remove("no-scroll");
      if (lastModalTrigger && document.contains(lastModalTrigger)) {
        lastModalTrigger.focus({ preventScroll: true });
      }
      lastModalTrigger = null;
    }
    state.modal.item = null;
  }

  function renderModalOptions() {
    const item = state.modal.item;
    if (!item) return;

    if (item.isCombo) {
      const slotsHtml = state.modal.comboBurgers
        .map(
          (selectedBurger, slotIdx) => `
          <div class="modal-section">
            <div class="modal-section-label">
              <span>Escolha o ${item.comboBurgerSlots > 1 ? `Hambúrguer ${slotIdx + 1}` : "Hambúrguer"}</span>
              <small>Obrigatório</small>
            </div>
            <div class="pill-selector-grid">
              ${item.comboBurgerChoices
                .map(
                  (choice) => `
                <button
                  type="button"
                  class="option-pill${selectedBurger === choice ? " is-selected" : ""}"
                  data-combo-slot="${slotIdx}"
                  data-combo-burger="${escapeHtml(choice)}"
                >${escapeHtml(choice)}</button>
              `
                )
                .join("")}
            </div>
          </div>
        `
        )
        .join("");

      const drinkHtml = `
        <div class="modal-section">
          <div class="modal-section-label">
            <span>Escolha o Refrigerante</span>
            <small>Obrigatório</small>
          </div>
          <div class="pill-selector-grid">
            ${item.comboDrinkChoices
              .map(
                (drink) => `
              <button
                type="button"
                class="option-pill${state.modal.comboDrink === drink ? " is-selected" : ""}"
                data-combo-drink="${escapeHtml(drink)}"
              >${escapeHtml(drink)}</button>
            `
              )
              .join("")}
          </div>
        </div>
      `;

      els.modalOptionsContainer.innerHTML = slotsHtml + drinkHtml;
      return;
    }

    // Artesanal personalizável: Ponto da carne + Upgrade 1-Clique Combo + Acréscimos
    const donenessHtml = `
      <div class="modal-section">
        <div class="modal-section-label">
          <span>Ponto da carne na brasa</span>
          <small>Escolha 1</small>
        </div>
        <div class="pill-selector-grid">
          ${CONFIG.donenessOptions
            .map(
              (opt) => `
            <button
              type="button"
              class="option-pill${state.modal.doneness === opt ? " is-selected" : ""}"
              data-doneness="${escapeHtml(opt)}"
            >${escapeHtml(opt)}</button>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    let comboUpgradeHtml = "";
    if (CONFIG.comboUpgrade?.enabled) {
      const up = CONFIG.comboUpgrade;
      const savings = Math.max(0, (up.compareAtPrice || 0) - up.price);
      const isUpgraded = state.modal.comboUpgrade;

      comboUpgradeHtml = `
        <div class="modal-section">
          <div class="combo-upgrade-wrap">
            <button
              type="button"
              class="combo-upgrade-card${isUpgraded ? " is-selected" : ""}"
              data-toggle-combo-upgrade
              aria-pressed="${isUpgraded}"
            >
              <span class="combo-upgrade-check" aria-hidden="true">${isUpgraded ? "✓" : ""}</span>
              <span class="combo-upgrade-body">
                <span class="combo-upgrade-top">
                  <span class="combo-upgrade-title">⚡ Transforme em Combo</span>
                  <span class="combo-upgrade-price">+ ${formatBRL(up.price)}</span>
                </span>
                ${savings > 0 ? `<span class="combo-upgrade-badge">Economize ${formatBRL(savings)}</span>` : ""}
                <span class="combo-upgrade-sub">Inclui Batata Palito Individual + Refrigerante Lata 350ml</span>
              </span>
            </button>
            ${
              isUpgraded
                ? `
                  <div class="combo-upgrade-drinks">
                    <span class="combo-upgrade-drinks-label">Escolha o refrigerante lata</span>
                    <div class="pill-selector-grid">
                      ${up.drinks
                        .map(
                          (drink) => `
                        <button
                          type="button"
                          class="option-pill${state.modal.comboUpgradeDrink === drink ? " is-selected" : ""}"
                          data-upgrade-drink="${escapeHtml(drink)}"
                        >${escapeHtml(drink)}</button>
                      `
                        )
                        .join("")}
                    </div>
                  </div>
                `
                : ""
            }
          </div>
        </div>
      `;
    }

    const addonsHtml = `
      <div class="modal-section">
        <div class="modal-section-label">
          <span>Turbine seu lanche! (Acréscimos)</span>
          <small>Opcional</small>
        </div>
        <div class="addon-check-list">
          ${CONFIG.addons
            .map((addon) => {
              const checked = state.modal.selectedAddons.includes(addon.id);
              return `
                <button
                  type="button"
                  class="addon-check-row${checked ? " is-checked" : ""}"
                  data-toggle-addon="${addon.id}"
                  aria-pressed="${checked}"
                >
                  <span class="addon-check-left">
                    <span class="addon-check-box" aria-hidden="true">${checked ? "✓" : ""}</span>
                    <span>${escapeHtml(addon.name)}</span>
                  </span>
                  <span class="addon-check-price">+ ${formatBRL(addon.price)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    els.modalOptionsContainer.innerHTML = donenessHtml + comboUpgradeHtml + addonsHtml;
  }

  function getModalUnitPrice() {
    const item = state.modal.item;
    if (!item) return 0;
    const addonsTotal = state.modal.selectedAddons.reduce((sum, addonId) => {
      const addon = CONFIG.addons.find((a) => a.id === addonId);
      return sum + (addon ? addon.price : 0);
    }, 0);
    const upgradePrice =
      !item.isCombo && state.modal.comboUpgrade && CONFIG.comboUpgrade?.enabled
        ? CONFIG.comboUpgrade.price
        : 0;
    return item.price + addonsTotal + upgradePrice;
  }

  function updateModalTotal(animate = true) {
    const total = getModalUnitPrice() * state.modal.qty;
    updatePriceWithFeedback(els.modalTotalPrice, formatBRL(total), animate);
    els.modalQtyValue.textContent = String(state.modal.qty);
    if (els.modalQtyMinus) {
      els.modalQtyMinus.disabled = state.modal.qty <= 1;
    }
  }

  function confirmModalAdd() {
    const item = state.modal.item;
    if (!item) return;

    const note = els.modalItemNote.value.trim();
    const addonsObj = state.modal.selectedAddons
      .map((id) => CONFIG.addons.find((a) => a.id === id))
      .filter(Boolean);
    const isComboUpgraded =
      !item.isCombo && state.modal.comboUpgrade && CONFIG.comboUpgrade?.enabled;
    const comboUpgradeObj = isComboUpgraded
      ? {
          price: CONFIG.comboUpgrade.price,
          drink: state.modal.comboUpgradeDrink
        }
      : null;

    const unitPrice = getModalUnitPrice();
    const hasCustomizations =
      item.isCombo ||
      isComboUpgraded ||
      addonsObj.length > 0 ||
      Boolean(note) ||
      state.modal.doneness !== CONFIG.donenessOptions[0];

    const signature = JSON.stringify({
      id: item.id,
      doneness: item.isCombo ? null : state.modal.doneness,
      comboUpgrade: comboUpgradeObj,
      addons: addonsObj.map((a) => a.id).sort(),
      comboBurgers: state.modal.comboBurgers,
      comboDrink: state.modal.comboDrink,
      note
    });

    const existing = state.cart.find((c) => c.signature === signature);
    if (existing) {
      existing.qty += state.modal.qty;
    } else {
      state.cart.push({
        uid: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        signature,
        itemId: item.id,
        name: item.name,
        category: item.category,
        basePrice: item.price,
        unitPrice,
        qty: state.modal.qty,
        hasCustomizations,
        doneness: item.isCombo ? null : state.modal.doneness,
        comboUpgrade: comboUpgradeObj,
        addons: addonsObj.map((a) => ({ id: a.id, name: a.name, price: a.price })),
        comboBurgers: [...state.modal.comboBurgers],
        comboDrink: state.modal.comboDrink,
        note
      });
    }

    persistAndSyncCart();
    closeItemModal();
    bumpCartIndicator();
    showToast(`${state.modal.qty}x ${item.name} adicionado à sacola!`);
  }

  // ==========================================================================
  // OPERAÇÕES DO CARRINHO
  // ==========================================================================
  function quickAddItem(itemId) {
    const item = CONFIG.items.find((i) => i.id === itemId);
    if (!item) return;

    const signature = JSON.stringify({
      id: item.id,
      doneness: item.customizable ? CONFIG.donenessOptions[0] : null,
      comboUpgrade: null,
      addons: [],
      comboBurgers: [],
      comboDrink: "",
      note: ""
    });

    const existing = state.cart.find((c) => c.signature === signature);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        uid: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        signature,
        itemId: item.id,
        name: item.name,
        category: item.category,
        basePrice: item.price,
        unitPrice: item.price,
        qty: 1,
        hasCustomizations: false,
        doneness: item.customizable ? CONFIG.donenessOptions[0] : null,
        comboUpgrade: null,
        addons: [],
        comboBurgers: [],
        comboDrink: "",
        note: ""
      });
    }

    persistAndSyncCart();
    bumpCartIndicator();
    showToast(`${item.name} adicionado!`);
  }

  function quickDecrementItem(itemId) {
    const idx = state.cart.findIndex((c) => c.itemId === itemId && !c.hasCustomizations);
    if (idx === -1) return;
    if (state.cart[idx].qty > 1) {
      state.cart[idx].qty -= 1;
    } else {
      state.cart.splice(idx, 1);
    }
    persistAndSyncCart();
  }

  function updateCartItemQty(uid, delta) {
    const idx = state.cart.findIndex((c) => c.uid === uid);
    if (idx === -1) return;
    const next = state.cart[idx].qty + delta;
    if (next <= 0) {
      state.cart.splice(idx, 1);
    } else {
      state.cart[idx].qty = next;
    }
    persistAndSyncCart();
  }

  function removeCartItem(uid) {
    const idx = state.cart.findIndex((c) => c.uid === uid);
    if (idx === -1) return;
    const removed = state.cart[idx];
    const snapshot = state.cart.map((c) => ({ ...c }));
    const wasInsideList = els.cartItemsList.contains(document.activeElement);

    state.cart.splice(idx, 1);
    persistAndSyncCart();

    if (wasInsideList) {
      const nextBtn =
        els.cartItemsList.querySelector("[data-cart-remove]") ||
        (state.cart.length === 0 ? els.emptyBrowseBtn : els.closeCartDrawer);
      nextBtn?.focus({ preventScroll: true });
    }

    showToast(`${removed.name} removido da sacola.`, {
      undoLabel: "Desfazer",
      onUndo: () => {
        state.cart = snapshot;
        persistAndSyncCart();
        announceStatus(`${removed.name} restaurado na sacola.`);
      }
    });
  }

  function clearCart() {
    if (!state.cart.length) return;
    const snapshot = state.cart.map((c) => ({ ...c }));
    state.cart = [];
    persistAndSyncCart();
    els.emptyBrowseBtn?.focus({ preventScroll: true });
    showToast("Sacola esvaziada.", {
      undoLabel: "Desfazer",
      onUndo: () => {
        state.cart = snapshot;
        persistAndSyncCart();
        announceStatus("Sacola restaurada.");
      }
    });
  }

  function calculateCartTotals() {
    const totalCount = state.cart.reduce((sum, entry) => sum + entry.qty, 0);
    const subtotal = state.cart.reduce((sum, entry) => sum + entry.unitPrice * entry.qty, 0);

    // Desconto automático da Quinta do Hambúrguer (30% OFF no 2º hambúrguer igual elegível)
    let thursdayDiscount = 0;
    if (isThursdayPromoActive()) {
      const countsByEligibleId = {};
      state.cart.forEach((entry) => {
        if (CONFIG.promoThursday.eligibleIds.includes(entry.itemId)) {
          countsByEligibleId[entry.itemId] = (countsByEligibleId[entry.itemId] || 0) + entry.qty;
        }
      });

      Object.entries(countsByEligibleId).forEach(([itemId, count]) => {
        const pairs = Math.floor(count / 2);
        if (pairs > 0) {
          const menuItem = CONFIG.items.find((i) => i.id === itemId);
          if (menuItem) {
            thursdayDiscount += pairs * (menuItem.price * (CONFIG.promoThursday.discountPercent / 100));
          }
        }
      });
    }

    const deliveryFee =
      state.customer.deliveryMode === "delivery" ? CONFIG.brand.deliveryFee : 0;
    const grandTotal = Math.max(0, subtotal - thursdayDiscount + deliveryFee);

    return { totalCount, subtotal, thursdayDiscount, deliveryFee, grandTotal };
  }

  function persistAndSyncCart() {
    saveJson(STORAGE_CART_KEY, state.cart);
    syncSimpleItemActions();
    renderCartUI();
    renderRepeatOrderBanner();
  }

  function renderCartThursdayNudge() {
    if (!els.cartThursdayNudge) return;
    if (!isThursdayPromoActive() || !state.cart.length) {
      els.cartThursdayNudge.hidden = true;
      return;
    }

    const countsByEligibleId = {};
    state.cart.forEach((entry) => {
      if (CONFIG.promoThursday.eligibleIds.includes(entry.itemId)) {
        countsByEligibleId[entry.itemId] =
          (countsByEligibleId[entry.itemId] || 0) + entry.qty;
      }
    });

    const oddEntry = Object.entries(countsByEligibleId).find(
      ([, count]) => count % 2 === 1
    );

    if (!oddEntry) {
      els.cartThursdayNudge.hidden = true;
      return;
    }

    const [itemId] = oddEntry;
    const menuItem = CONFIG.items.find((i) => i.id === itemId);
    if (!menuItem) {
      els.cartThursdayNudge.hidden = true;
      return;
    }

    const discountedPrice =
      menuItem.thursdaySecondPrice ||
      menuItem.price * (1 - CONFIG.promoThursday.discountPercent / 100);

    els.cartThursdayNudge.hidden = false;
    els.cartThursdayNudge.innerHTML = `
      <p class="thursday-nudge-text">
        🔥 <strong>QUINTA 30% OFF:</strong> Adicione +1 ${escapeHtml(menuItem.name)} por apenas <strong>${formatBRL(discountedPrice)}</strong>!
      </p>
      <button type="button" class="thursday-nudge-btn" data-action="quick-add" data-item-id="${menuItem.id}">
        + Adicionar 2º por ${formatBRL(discountedPrice)}
      </button>
    `;
  }

  // ==========================================================================
  // RENDERIZAÇÃO DA SACOLA E BARRAS DE TOTAL
  // ==========================================================================
  function renderCartUI() {
    const { totalCount, subtotal, thursdayDiscount, grandTotal } = calculateCartTotals();

    // Header
    els.headerCartCount.textContent = String(totalCount);
    els.headerCartTotal.textContent = formatBRL(grandTotal);

    // Floating bar (mobile)
    els.floatingCartCount.textContent = String(totalCount);
    els.floatingCartSummary.textContent =
      totalCount === 1 ? "1 item na sacola" : `${totalCount} itens na sacola`;
    els.floatingCartTotal.textContent = formatBRL(grandTotal);

    if (totalCount > 0) {
      els.floatingCartBar.classList.add("is-visible");
      els.floatingCartBar.setAttribute("aria-hidden", "false");
    } else {
      els.floatingCartBar.classList.remove("is-visible");
      els.floatingCartBar.setAttribute("aria-hidden", "true");
    }

    // Drawer empty vs filled
    if (totalCount === 0) {
      state.orderSentNotice = false;
      if (els.orderSentBanner) els.orderSentBanner.hidden = true;
      if (els.cartThursdayNudge) els.cartThursdayNudge.hidden = true;
      els.cartEmptyState.hidden = false;
      els.cartFilledState.hidden = true;
      els.drawerFooter.hidden = true;
      updatePriceWithFeedback(els.cartGrandTotal, formatBRL(0), false);
      return;
    }

    els.cartEmptyState.hidden = true;
    els.cartFilledState.hidden = false;
    els.drawerFooter.hidden = false;
    if (els.orderSentBanner) {
      els.orderSentBanner.hidden = !state.orderSentNotice;
    }
    els.cartItemsCountLabel.textContent =
      totalCount === 1 ? "1 item selecionado" : `${totalCount} itens selecionados`;

    // Lista de itens
    els.cartItemsList.innerHTML = state.cart
      .map((entry) => {
        const details = [];
        if (entry.comboBurgers && entry.comboBurgers.length) {
          details.push(`Lanches: ${entry.comboBurgers.join(" + ")}`);
        }
        if (entry.comboDrink) {
          details.push(`Bebida: ${entry.comboDrink}`);
        }
        if (entry.doneness) {
          details.push(`Ponto: ${entry.doneness}`);
        }
        if (entry.comboUpgrade) {
          details.push(
            `Upgrade Combo: Batata Palito P + ${entry.comboUpgrade.drink} (+R$ ${formatShortPrice(entry.comboUpgrade.price)})`
          );
        }
        if (entry.addons && entry.addons.length) {
          details.push(
            `Acréscimos: ${entry.addons.map((a) => `${a.name} (+${formatShortPrice(a.price)})`).join(", ")}`
          );
        }
        if (entry.note) {
          details.push(`Obs: ${entry.note}`);
        }

        return `
          <li class="cart-item">
            <div class="cart-item-top">
              <span class="cart-item-name">${escapeHtml(entry.name)}</span>
              <button type="button" class="cart-item-remove" data-cart-remove="${entry.uid}">Remover</button>
            </div>
            ${details.length ? `<div class="cart-item-details">${details.map(escapeHtml).join("<br/>")}</div>` : ""}
            <div class="cart-item-bottom">
              <div class="cart-mini-stepper">
                <button type="button" data-cart-dec="${entry.uid}" aria-label="Diminuir quantidade">−</button>
                <span>${entry.qty}</span>
                <button type="button" data-cart-inc="${entry.uid}" aria-label="Aumentar quantidade">+</button>
              </div>
              <span class="cart-item-price">${formatBRL(entry.unitPrice * entry.qty)}</span>
            </div>
          </li>
        `;
      })
      .join("");

    // Nudge Inteligente Quinta 30% OFF
    renderCartThursdayNudge();

    // Upsell inteligente (se ainda não colocou bebida ou batata)
    const hasDrink = state.cart.some(
      (c) => c.category === "bebidas" || c.category === "combos" || Boolean(c.comboUpgrade)
    );
    const hasSide = state.cart.some(
      (c) => c.category === "porcoes" || c.category === "combos" || Boolean(c.comboUpgrade)
    );
    const upsellIds = [];
    if (!hasDrink) upsellIds.push("coca-lata", "guarana-lata");
    if (!hasSide) upsellIds.push("batata-palito-m");
    if (!state.cart.some((c) => c.category === "molhos")) upsellIds.push("molho-verde-extra");

    if (upsellIds.length) {
      els.cartUpsellBox.hidden = false;
      els.cartUpsellList.innerHTML = upsellIds
        .slice(0, 3)
        .map((id) => {
          const item = CONFIG.items.find((i) => i.id === id);
          if (!item) return "";
          return `<button type="button" class="upsell-chip" data-action="quick-add" data-item-id="${item.id}">+ ${escapeHtml(item.name)} (${formatBRL(item.price)})</button>`;
        })
        .join("");
    } else {
      els.cartUpsellBox.hidden = true;
    }

    // Totais
    els.cartSubtotalVal.textContent = formatBRL(subtotal);
    if (thursdayDiscount > 0) {
      els.cartDiscountRow.hidden = false;
      els.cartDiscountVal.textContent = `− ${formatBRL(thursdayDiscount)}`;
    } else {
      els.cartDiscountRow.hidden = true;
    }

    if (state.customer.deliveryMode === "pickup") {
      els.cartDeliveryLabel.textContent = "Retirada (Grátis)";
    } else {
      els.cartDeliveryLabel.textContent =
        CONFIG.brand.deliveryFee > 0
          ? formatBRL(CONFIG.brand.deliveryFee)
          : CONFIG.brand.deliveryFeeLabel;
    }

    updatePriceWithFeedback(els.cartGrandTotal, formatBRL(grandTotal), true);
  }

  // ==========================================================================
  // DRAWER OPEN / CLOSE & FORM STATE
  // ==========================================================================
  function openCartDrawer() {
    els.cartDrawer.style.transform = "";
    els.cartDrawer.style.transition = "";
    lastCartTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    els.backdrop.classList.add("is-open");
    els.cartDrawer.classList.add("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    setBackgroundInert(true);
    document.body.classList.add("no-scroll");
    els.checkoutErrorMsg.hidden = true;
    updateStoreStatus();
    requestAnimationFrame(() => {
      els.closeCartDrawer?.focus({ preventScroll: true });
    });
  }

  function closeCartDrawer() {
    els.cartDrawer.style.transform = "";
    els.cartDrawer.style.transition = "";
    els.cartDrawer.classList.remove("is-open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    if (!els.itemModal.classList.contains("is-open")) {
      els.backdrop.classList.remove("is-open");
      setBackgroundInert(false);
      document.body.classList.remove("no-scroll");
      if (lastCartTrigger && document.contains(lastCartTrigger)) {
        lastCartTrigger.focus({ preventScroll: true });
      }
      lastCartTrigger = null;
    }
  }

  function syncCheckoutFormFromState() {
    els.customerName.value = state.customer.name || "";
    els.customerAddress.value = state.customer.address || "";
    els.customerReference.value = state.customer.reference || "";
    els.customerChange.value = state.customer.change || "";
    els.orderGeneralNote.value = state.customer.note || "";

    els.deliveryModeButtons.forEach((btn) => {
      const active = btn.dataset.deliveryMode === state.customer.deliveryMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
      btn.tabIndex = active ? 0 : -1;
    });

    const isPickup = state.customer.deliveryMode === "pickup";
    els.deliveryAddressFields.hidden = isPickup;
    els.deliveryModeHint.textContent = isPickup
      ? "Retirada combinada pelo WhatsApp (ideal para Quatro Bocas, Ipitinga e ramais)."
      : "Entregamos em Tomé-Açu. Taxa de entrega confirmada no WhatsApp pelo bairro.";

    els.paymentPills.forEach((pill) => {
      const active = pill.dataset.payment === state.customer.payment;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-checked", String(active));
      pill.tabIndex = active ? 0 : -1;
    });

    els.changeFieldGroup.hidden = state.customer.payment !== "Dinheiro";
  }

  function saveCustomerFromInputs() {
    state.customer.name = els.customerName.value.trim();
    state.customer.address = els.customerAddress.value.trim();
    state.customer.reference = els.customerReference.value.trim();
    state.customer.change = els.customerChange.value.trim();
    state.customer.note = els.orderGeneralNote.value.trim();
    saveJson(STORAGE_CUSTOMER_KEY, state.customer);
  }

  // ==========================================================================
  // VALIDAÇÃO E MENSAGEM DO WHATSAPP
  // ==========================================================================
  function validateCheckout() {
    saveCustomerFromInputs();
    els.customerName.classList.remove("is-invalid");
    els.customerName.removeAttribute("aria-invalid");
    els.customerAddress.classList.remove("is-invalid");
    els.customerAddress.removeAttribute("aria-invalid");
    els.checkoutErrorMsg.hidden = true;

    if (!state.cart.length) {
      els.checkoutErrorMsg.textContent = "Adicione pelo menos 1 item antes de enviar o pedido.";
      els.checkoutErrorMsg.hidden = false;
      return false;
    }

    if (!state.customer.name) {
      els.customerName.classList.add("is-invalid");
      els.customerName.setAttribute("aria-invalid", "true");
      els.checkoutErrorMsg.textContent = "Por favor, informe seu nome para identificarmos o pedido.";
      els.checkoutErrorMsg.hidden = false;
      els.customerName.focus();
      return false;
    }

    if (state.customer.deliveryMode === "delivery" && !state.customer.address) {
      els.customerAddress.classList.add("is-invalid");
      els.customerAddress.setAttribute("aria-invalid", "true");
      els.checkoutErrorMsg.textContent = "Informe o endereço completo (rua, número e bairro) para a entrega.";
      els.checkoutErrorMsg.hidden = false;
      els.customerAddress.focus();
      return false;
    }

    return true;
  }

  function buildWhatsAppMessage() {
    const { subtotal, thursdayDiscount, grandTotal } = calculateCartTotals();
    const lines = [];

    lines.push("🍔 *NOVO PEDIDO — BRITO’S BURGUER*");
    lines.push("━━━━━━━━━━━━━━━━━━");

    state.cart.forEach((entry) => {
      lines.push(`*${entry.qty}x ${entry.name}* — ${formatBRL(entry.unitPrice * entry.qty)}`);
      if (entry.comboBurgers && entry.comboBurgers.length) {
        lines.push(`   • Lanches: ${entry.comboBurgers.join(" + ")}`);
      }
      if (entry.comboDrink) {
        lines.push(`   • Bebida: ${entry.comboDrink}`);
      }
      if (entry.doneness) {
        lines.push(`   • Ponto: ${entry.doneness}`);
      }
      if (entry.comboUpgrade) {
        lines.push(
          `   • Upgrade Combo: Batata Palito P + ${entry.comboUpgrade.drink} (+R$ ${formatShortPrice(entry.comboUpgrade.price)})`
        );
      }
      if (entry.addons && entry.addons.length) {
        const addonText = entry.addons
          .map((a) => `${a.name} (+${formatBRL(a.price)})`)
          .join(", ");
        lines.push(`   • Acréscimos: ${addonText}`);
      }
      if (entry.note) {
        lines.push(`   • Obs: ${entry.note}`);
      }
      lines.push("");
    });

    lines.push("━━━━━━━━━━━━━━━━━━");
    lines.push(`🧾 *Subtotal:* ${formatBRL(subtotal)}`);
    if (thursdayDiscount > 0) {
      lines.push(`🔥 *Desconto Quinta 30% OFF:* − ${formatBRL(thursdayDiscount)}`);
    }

    if (state.customer.deliveryMode === "pickup") {
      lines.push("🏪 *Modalidade:* Retirada no local");
    } else {
      const feeText =
        CONFIG.brand.deliveryFee > 0
          ? formatBRL(CONFIG.brand.deliveryFee)
          : "Taxa a combinar pelo bairro";
      lines.push(`🛵 *Entrega:* Delivery Tomé-Açu (${feeText})`);
    }

    lines.push(`💰 *Total estimado:* ${formatBRL(grandTotal)}`);
    lines.push("");
    lines.push(`👤 *Cliente:* ${state.customer.name}`);

    if (state.customer.deliveryMode === "delivery") {
      lines.push(`📍 *Endereço:* ${state.customer.address}`);
      if (state.customer.reference) {
        lines.push(`🏷️ *Referência:* ${state.customer.reference}`);
      }
    }

    lines.push(`💳 *Pagamento:* ${state.customer.payment}`);
    if (state.customer.payment === "Dinheiro" && state.customer.change) {
      lines.push(`💵 *Troco para:* ${state.customer.change}`);
    }

    if (state.customer.note) {
      lines.push(`📝 *Observação geral:* ${state.customer.note}`);
    }

    lines.push("");
    lines.push("_Pedido montado pelo site Brito’s Burguer_ 🔥");

    return lines.join("\n");
  }

  function saveLastOrderSnapshot() {
    const { totalCount, grandTotal } = calculateCartTotals();
    const snapshot = {
      savedAt: new Date().toISOString(),
      customerName: state.customer.name,
      totalCount,
      total: grandTotal,
      items: state.cart.map((entry) => ({
        ...entry,
        addons: entry.addons ? entry.addons.map((a) => ({ ...a })) : [],
        comboBurgers: entry.comboBurgers ? [...entry.comboBurgers] : [],
        comboUpgrade: entry.comboUpgrade ? { ...entry.comboUpgrade } : null
      }))
    };
    saveJson(STORAGE_LAST_ORDER_KEY, snapshot);
    state.lastOrder = snapshot;
    state.repeatBannerDismissed = false;
  }

  function handleSendWhatsApp() {
    if (!validateCheckout()) return;
    saveLastOrderSnapshot();
    const message = buildWhatsAppMessage();
    const url = `https://api.whatsapp.com/send?phone=${CONFIG.brand.whatsappNumber}&text=${encodeURIComponent(message)}`;
    state.orderSentNotice = true;
    if (els.orderSentFallbackLink) {
      els.orderSentFallbackLink.href = url;
    }
    if (els.orderSentBanner) {
      els.orderSentBanner.hidden = false;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Resumo pronto — conclua o envio no WhatsApp!");
  }

  async function handleCopyOrder() {
    if (!validateCheckout()) return;
    saveLastOrderSnapshot();
    const message = buildWhatsAppMessage();
    try {
      await navigator.clipboard.writeText(message);
      showToast("Resumo do pedido copiado! Cole no WhatsApp.");
    } catch {
      showToast("Não foi possível copiar automaticamente. Use o botão verde do WhatsApp.");
    }
  }

  function handleShareSquad() {
    const hasHttpOrigin =
      window.location.protocol === "http:" || window.location.protocol === "https:";
    const pageLink = hasHttpOrigin
      ? window.location.href.split("#")[0]
      : CONFIG.brand.instagramUrl;
    const text = [
      "🔥 E aí, tropa! Bora rachar um Combo na brasa da Brito’s Burguer hoje em Tomé-Açu? 🍔🍟",
      "Dá uma olhada no cardápio e escolhe o teu:",
      pageLink
    ].join("\n");
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ==========================================================================
  // COREOGRAFIA DE SCROLL (INTERSECTION OBSERVER — PLANO 004)
  // ==========================================================================
  function initScrollReveals() {
    const targets = Array.from(document.querySelectorAll(".reveal-item"));
    if (!targets.length) return;

    const revealAllImmediately = () => {
      targets.forEach((el) => {
        el.classList.add("is-revealed", "is-settled");
      });
    };

    const motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    if ((motionQuery && motionQuery.matches) || !("IntersectionObserver" in window)) {
      revealAllImmediately();
      return;
    }

    // Stagger index por bloco semântico (45ms por item no CSS)
    const groups = new Map();
    targets.forEach((el) => {
      const groupRoot =
        el.closest(".anatomy-grid, .sauces-grid, .reviews-grid") || el.parentElement;
      const idx = groups.get(groupRoot) || 0;
      el.style.setProperty("--reveal-index", String(Math.min(idx, 6)));
      groups.set(groupRoot, idx + 1);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-revealed");
          observer.unobserve(el);
          setTimeout(() => {
            el.classList.add("is-settled");
          }, 560);
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));

    // Respeita mudança de prefers-reduced-motion durante a sessão (ui-ux-cx-motion)
    if (motionQuery && typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", (event) => {
        if (event.matches) {
          observer.disconnect();
          revealAllImmediately();
        }
      });
    }
  }

  function initActiveNavObserver() {
    if (!("IntersectionObserver" in window) || !els.headerNavLinks.length) return;
    const sectionMap = Array.from(els.headerNavLinks)
      .map((link) => {
        const id = link.getAttribute("href")?.slice(1);
        const section = id ? document.getElementById(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!sectionMap.length) return;

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sectionMap.forEach(({ link, section }) => {
            if (section === entry.target) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );

    sectionMap.forEach(({ section }) => navObserver.observe(section));
  }

  // ==========================================================================
  // SWIPE-TO-DISMISS BASEADO EM VELOCIDADE (MOBILE MODAL & CART DRAWER)
  // ==========================================================================
  function initSwipeDismiss() {
    const SWIPE_VELOCITY_THRESHOLD = 0.11;
    const SWIPE_DISTANCE_THRESHOLD = 95;
    const RESISTANCE_FACTOR = 0.22;

    const isInteractiveTarget = (target) =>
      Boolean(target && target.closest("button, a, input, textarea, select, label"));

    // 1. Mobile bottom-sheet swipe down on .modal-header (and top-of-scroll .modal-body)
    if (els.modalHeader && els.itemModal) {
      let dragging = false;
      let lockedVertical = false;
      let startX = 0;
      let startY = 0;
      let lastDeltaY = 0;
      let startTime = 0;
      let activePointerId = null;

      const isMobileSheet = () =>
        window.innerWidth < 640 && els.itemModal.classList.contains("is-open");

      const finishModalDrag = () => {
        if (!dragging) return;
        dragging = false;
        const deltaY = lastDeltaY;
        const elapsedMs = Math.max(1, performance.now() - startTime);
        const velocity = Math.abs(deltaY) / elapsedMs;
        const shouldDismiss =
          lockedVertical &&
          deltaY > 0 &&
          (deltaY > SWIPE_DISTANCE_THRESHOLD ||
            (deltaY > 16 && velocity > SWIPE_VELOCITY_THRESHOLD));

        lockedVertical = false;
        activePointerId = null;
        lastDeltaY = 0;

        if (shouldDismiss) {
          els.itemModal.style.transition = "";
          els.itemModal.style.transform = "";
          closeItemModal();
          return;
        }

        els.itemModal.style.transition =
          "transform var(--duration-drawer) var(--ease-drawer)";
        els.itemModal.style.transform = "translateY(0)";
        setTimeout(() => {
          if (els.itemModal.classList.contains("is-open")) {
            els.itemModal.style.transition = "";
            els.itemModal.style.transform = "";
          }
        }, 380);
      };

      // Pointer drag on .modal-header (supports touch & DevTools mouse/touch emulation)
      els.modalHeader.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || !isMobileSheet() || isInteractiveTarget(e.target)) return;
        dragging = true;
        lockedVertical = true;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastDeltaY = 0;
        startTime = performance.now();
        els.itemModal.style.transition = "none";
        try {
          els.modalHeader.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture is unsupported
        }
      });

      els.modalHeader.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== activePointerId) return;
        const deltaY = e.clientY - startY;
        lastDeltaY = deltaY;
        const applied = deltaY < 0 ? deltaY * RESISTANCE_FACTOR : deltaY;
        els.itemModal.style.transform = `translateY(${applied}px)`;
      });

      els.modalHeader.addEventListener("pointerup", (e) => {
        if (e.pointerId === activePointerId) finishModalDrag();
      });
      els.modalHeader.addEventListener("pointercancel", (e) => {
        if (e.pointerId === activePointerId) finishModalDrag();
      });

      // Pull-down on .modal-body strictly when scrolled to top (native scroll stays untouched)
      if (els.modalBody) {
        els.modalBody.addEventListener(
          "touchstart",
          (e) => {
            if (
              !isMobileSheet() ||
              e.touches.length !== 1 ||
              els.modalBody.scrollTop > 0 ||
              isInteractiveTarget(e.target)
            ) {
              return;
            }
            const touch = e.touches[0];
            dragging = true;
            lockedVertical = false;
            startX = touch.clientX;
            startY = touch.clientY;
            lastDeltaY = 0;
            startTime = performance.now();
          },
          { passive: true }
        );

        els.modalBody.addEventListener(
          "touchmove",
          (e) => {
            if (!dragging || activePointerId !== null || e.touches.length !== 1) return;
            const touch = e.touches[0];
            const deltaX = touch.clientX - startX;
            const deltaY = touch.clientY - startY;

            if (!lockedVertical) {
              if (deltaY > 8 && Math.abs(deltaY) > Math.abs(deltaX) && els.modalBody.scrollTop <= 0) {
                lockedVertical = true;
                els.itemModal.style.transition = "none";
              } else if (Math.abs(deltaY) > 8 || Math.abs(deltaX) > 8) {
                dragging = false;
                return;
              } else {
                return;
              }
            }

            if (lockedVertical) {
              e.preventDefault();
              lastDeltaY = deltaY;
              const applied = deltaY < 0 ? deltaY * RESISTANCE_FACTOR : deltaY;
              els.itemModal.style.transform = `translateY(${applied}px)`;
            }
          },
          { passive: false }
        );

        els.modalBody.addEventListener("touchend", finishModalDrag, { passive: true });
        els.modalBody.addEventListener("touchcancel", finishModalDrag, { passive: true });
      }
    }

    // 2. Cart drawer swipe right on .drawer-header (plus left-edge touch swipe)
    if (els.drawerHeader && els.cartDrawer) {
      let dragging = false;
      let lockedHorizontal = false;
      let startX = 0;
      let startY = 0;
      let lastDeltaX = 0;
      let startTime = 0;
      let activePointerId = null;

      const finishDrawerDrag = () => {
        if (!dragging) return;
        dragging = false;
        const deltaX = lastDeltaX;
        const elapsedMs = Math.max(1, performance.now() - startTime);
        const velocity = Math.abs(deltaX) / elapsedMs;
        const shouldDismiss =
          lockedHorizontal &&
          deltaX > 0 &&
          (deltaX > SWIPE_DISTANCE_THRESHOLD ||
            (deltaX > 16 && velocity > SWIPE_VELOCITY_THRESHOLD));

        lockedHorizontal = false;
        activePointerId = null;
        lastDeltaX = 0;

        if (shouldDismiss) {
          els.cartDrawer.style.transition = "";
          els.cartDrawer.style.transform = "";
          closeCartDrawer();
          return;
        }

        els.cartDrawer.style.transition =
          "transform var(--duration-drawer) var(--ease-drawer)";
        els.cartDrawer.style.transform = "translateX(0)";
        setTimeout(() => {
          if (els.cartDrawer.classList.contains("is-open")) {
            els.cartDrawer.style.transition = "";
            els.cartDrawer.style.transform = "";
          }
        }, 380);
      };

      els.drawerHeader.addEventListener("pointerdown", (e) => {
        if (
          !e.isPrimary ||
          !els.cartDrawer.classList.contains("is-open") ||
          isInteractiveTarget(e.target)
        ) {
          return;
        }
        dragging = true;
        lockedHorizontal = false;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastDeltaX = 0;
        startTime = performance.now();
        try {
          els.drawerHeader.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      });

      els.drawerHeader.addEventListener("pointermove", (e) => {
        if (!dragging || e.pointerId !== activePointerId) return;
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;

        if (!lockedHorizontal) {
          if (Math.abs(deltaX) > 6 && Math.abs(deltaX) > Math.abs(deltaY)) {
            lockedHorizontal = true;
            els.cartDrawer.style.transition = "none";
          } else if (Math.abs(deltaY) > 10) {
            dragging = false;
            activePointerId = null;
            return;
          } else {
            return;
          }
        }

        lastDeltaX = deltaX;
        const applied = deltaX < 0 ? deltaX * RESISTANCE_FACTOR : deltaX;
        els.cartDrawer.style.transform = `translateX(${applied}px)`;
      });

      els.drawerHeader.addEventListener("pointerup", (e) => {
        if (e.pointerId === activePointerId) finishDrawerDrag();
      });
      els.drawerHeader.addEventListener("pointercancel", (e) => {
        if (e.pointerId === activePointerId) finishDrawerDrag();
      });

      // Left-edge swipe right on the drawer without interfering with vertical scroll
      els.cartDrawer.addEventListener(
        "touchstart",
        (e) => {
          if (
            !els.cartDrawer.classList.contains("is-open") ||
            e.touches.length !== 1 ||
            activePointerId !== null ||
            els.drawerHeader.contains(e.target) ||
            isInteractiveTarget(e.target)
          ) {
            return;
          }
          const touch = e.touches[0];
          const rect = els.cartDrawer.getBoundingClientRect();
          if (touch.clientX - rect.left > 28) return;
          dragging = true;
          lockedHorizontal = false;
          startX = touch.clientX;
          startY = touch.clientY;
          lastDeltaX = 0;
          startTime = performance.now();
        },
        { passive: true }
      );

      els.cartDrawer.addEventListener(
        "touchmove",
        (e) => {
          if (!dragging || activePointerId !== null || e.touches.length !== 1) return;
          const touch = e.touches[0];
          const deltaX = touch.clientX - startX;
          const deltaY = touch.clientY - startY;

          if (!lockedHorizontal) {
            if (deltaX > 8 && Math.abs(deltaX) > Math.abs(deltaY)) {
              lockedHorizontal = true;
              els.cartDrawer.style.transition = "none";
            } else if (Math.abs(deltaY) > 8) {
              dragging = false;
              return;
            } else {
              return;
            }
          }

          if (lockedHorizontal) {
            e.preventDefault();
            lastDeltaX = deltaX;
            const applied = deltaX < 0 ? deltaX * RESISTANCE_FACTOR : deltaX;
            els.cartDrawer.style.transform = `translateX(${applied}px)`;
          }
        },
        { passive: false }
      );

      els.cartDrawer.addEventListener("touchend", finishDrawerDrag, { passive: true });
      els.cartDrawer.addEventListener("touchcancel", finishDrawerDrag, { passive: true });
    }
  }

  // ==========================================================================
  // EVENT LISTENERS (DELEGAÇÃO LIMPA)
  // ==========================================================================
  function bindEvents() {
    // Filtro de categorias (clique + navegação por teclado APG Tabs)
    els.categoryStrip.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category-id]");
      if (!btn) return;
      state.activeCategory = btn.dataset.categoryId;
      renderCategoryStrip();
      renderMenuSections();
      els.menuSectionsContainer.setAttribute("aria-labelledby", `tab-cat-${state.activeCategory}`);
    });

    els.categoryStrip.addEventListener("keydown", (e) => {
      const tabs = Array.from(els.categoryStrip.querySelectorAll('[role="tab"]'));
      const currentIdx = tabs.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (currentIdx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx === -1) return;

      e.preventDefault();
      const targetCat = tabs[nextIdx].dataset.categoryId;
      state.activeCategory = targetCat;
      renderCategoryStrip();
      renderMenuSections();
      els.menuSectionsContainer.setAttribute("aria-labelledby", `tab-cat-${targetCat}`);
      document.getElementById(`tab-cat-${targetCat}`)?.focus();
    });

    // Promo botão rápido & CTA do bloco Acréscimos
    const goToArtesanais = () => {
      state.activeCategory = "artesanais";
      renderCategoryStrip();
      renderMenuSections();
      document.getElementById("grupo-artesanais")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    els.promoQuickAction.addEventListener("click", goToArtesanais);
    els.addonsGoBurgers?.addEventListener("click", (e) => {
      e.preventDefault();
      goToArtesanais();
    });

    // Delegação global para ações de produto, recompra e convite viral
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-repeat-last-order]")) {
        repeatLastOrder();
        return;
      }

      if (e.target.closest("[data-dismiss-repeat-banner]")) {
        state.repeatBannerDismissed = true;
        renderRepeatOrderBanner();
        return;
      }

      if (e.target.closest("[data-share-squad]")) {
        handleShareSquad();
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, itemId } = actionBtn.dataset;
      if (action === "customize") openItemModal(itemId);
      if (action === "quick-add") quickAddItem(itemId);
      if (action === "quick-dec") quickDecrementItem(itemId);
    });

    // Modal opções internas
    els.modalOptionsContainer.addEventListener("click", (e) => {
      const donenessBtn = e.target.closest("[data-doneness]");
      if (donenessBtn) {
        state.modal.doneness = donenessBtn.dataset.doneness;
        renderModalOptions();
        return;
      }

      const upgradeToggle = e.target.closest("[data-toggle-combo-upgrade]");
      if (upgradeToggle) {
        state.modal.comboUpgrade = !state.modal.comboUpgrade;
        renderModalOptions();
        updateModalTotal();
        return;
      }

      const upgradeDrinkBtn = e.target.closest("[data-upgrade-drink]");
      if (upgradeDrinkBtn) {
        state.modal.comboUpgradeDrink = upgradeDrinkBtn.dataset.upgradeDrink;
        renderModalOptions();
        return;
      }

      const addonBtn = e.target.closest("[data-toggle-addon]");
      if (addonBtn) {
        const id = addonBtn.dataset.toggleAddon;
        const idx = state.modal.selectedAddons.indexOf(id);
        if (idx === -1) state.modal.selectedAddons.push(id);
        else state.modal.selectedAddons.splice(idx, 1);
        renderModalOptions();
        updateModalTotal();
        return;
      }

      const comboBurgerBtn = e.target.closest("[data-combo-burger]");
      if (comboBurgerBtn) {
        const slot = Number(comboBurgerBtn.dataset.comboSlot);
        state.modal.comboBurgers[slot] = comboBurgerBtn.dataset.comboBurger;
        renderModalOptions();
        return;
      }

      const comboDrinkBtn = e.target.closest("[data-combo-drink]");
      if (comboDrinkBtn) {
        state.modal.comboDrink = comboDrinkBtn.dataset.comboDrink;
        renderModalOptions();
      }
    });

    els.modalQtyMinus.addEventListener("click", () => {
      if (state.modal.qty > 1) {
        state.modal.qty -= 1;
        updateModalTotal();
      }
    });

    els.modalQtyPlus.addEventListener("click", () => {
      state.modal.qty += 1;
      updateModalTotal();
    });

    els.modalConfirmAdd.addEventListener("click", confirmModalAdd);
    els.closeItemModal.addEventListener("click", closeItemModal);

    // Carrinho open/close
    els.headerCartBtn.addEventListener("click", openCartDrawer);
    els.floatingCartTrigger.addEventListener("click", openCartDrawer);
    els.closeCartDrawer.addEventListener("click", closeCartDrawer);
    els.emptyBrowseBtn.addEventListener("click", () => {
      closeCartDrawer();
      document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
    });

    // Backdrop e ESC fecham modal/drawer
    els.backdrop.addEventListener("click", () => {
      if (els.itemModal.classList.contains("is-open")) {
        closeItemModal();
      } else {
        closeCartDrawer();
      }
    });

    document.addEventListener("keydown", (e) => {
      const modalOpen = els.itemModal.classList.contains("is-open");
      const drawerOpen = els.cartDrawer.classList.contains("is-open");

      if (e.key === "Escape") {
        if (modalOpen) closeItemModal();
        else if (drawerOpen) closeCartDrawer();
        return;
      }

      if (modalOpen) {
        handleDialogTabTrap(els.itemModal, e);
      } else if (drawerOpen) {
        handleDialogTabTrap(els.cartDrawer, e);
      }
    });

    // Ações nos itens dentro do carrinho
    els.cartItemsList.addEventListener("click", (e) => {
      const incBtn = e.target.closest("[data-cart-inc]");
      if (incBtn) return updateCartItemQty(incBtn.dataset.cartInc, 1);

      const decBtn = e.target.closest("[data-cart-dec]");
      if (decBtn) return updateCartItemQty(decBtn.dataset.cartDec, -1);

      const removeBtn = e.target.closest("[data-cart-remove]");
      if (removeBtn) return removeCartItem(removeBtn.dataset.cartRemove);
    });

    els.clearCartBtn.addEventListener("click", clearCart);

    // Modalidade entrega / retirada (clique + teclado radiogroup)
    els.deliveryModeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.customer.deliveryMode = btn.dataset.deliveryMode;
        saveJson(STORAGE_CUSTOMER_KEY, state.customer);
        syncCheckoutFormFromState();
        renderCartUI();
      });
    });

    els.deliveryModeGroup?.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      const radios = Array.from(els.deliveryModeButtons);
      const idx = radios.indexOf(document.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      const next = radios[(idx + 1) % radios.length];
      next.click();
      next.focus();
    });

    // Pagamento (clique + teclado radiogroup)
    els.paymentPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.customer.payment = pill.dataset.payment;
        saveJson(STORAGE_CUSTOMER_KEY, state.customer);
        syncCheckoutFormFromState();
      });
    });

    els.paymentPillsContainer?.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      const radios = Array.from(els.paymentPills);
      const idx = radios.indexOf(document.activeElement);
      if (idx === -1) return;
      e.preventDefault();
      const dir = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
      const next = radios[(idx + dir + radios.length) % radios.length];
      next.click();
      next.focus();
    });

    // Auto-save nos campos
    [
      els.customerName,
      els.customerAddress,
      els.customerReference,
      els.customerChange,
      els.orderGeneralNote
    ].forEach((input) => {
      input.addEventListener("input", () => {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        saveCustomerFromInputs();
      });
    });

    // Envio WhatsApp & Copiar
    els.sendWhatsappBtn.addEventListener("click", handleSendWhatsApp);
    els.copyOrderBtn.addEventListener("click", handleCopyOrder);
  }

  // ==========================================================================
  // INICIALIZAÇÃO
  // ==========================================================================
  function init() {
    if (els.currentYear) {
      els.currentYear.textContent = String(new Date().getFullYear());
    }
    updateStoreStatus();
    renderCategoryStrip();
    renderMenuSections();
    renderAddonsDisplay();
    renderCombosSpotlight();
    renderSaucesQuickGrid();
    syncCheckoutFormFromState();
    renderCartUI();
    renderRepeatOrderBanner();
    initScrollReveals();
    initActiveNavObserver();
    initSwipeDismiss();
    bindEvents();
    setInterval(updateStoreStatus, 60000);
  }

  init();
})();
