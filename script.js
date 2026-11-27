(() => {
  "use strict";

  // IMPORTANT : remplacez par le numéro WhatsApp du restaurant, au format international,
  // sans le signe + ni espaces (ex. 229XXXXXXXX). Laissez vide pour afficher le récapitulatif à copier.
  const RESTAURANT_WHATSAPP = "22953552002";

  const menuItems = [
    {
      id: "poulet-fonnou",
      name: "Poulet Fonnou",
      description: "Poulet braisé, atassi généreux, alloco et sauce maison.",
      price: 4500,
      category: "plats",
      categoryLabel: "Le plat signature",
      badge: "Signature",
      image: "images/hero.jpg",
      alt: "Poulet braisé, riz, plantain et sauce maison sur une assiette artisanale"
    },
    {
      id: "poisson-braise",
      name: "Poisson braisé",
      description: "Poisson grillé à la marinade, alloco, oignons frais et citron.",
      price: 6000,
      category: "plats",
      categoryLabel: "Les plats",
      badge: "Très apprécié",
      image: "images/poisson.jpg",
      alt: "Poisson entier braisé servi avec du plantain et une sauce pimentée"
    },
    {
      id: "atassi-gourmand",
      name: "Atassi gourmand",
      description: "Riz & haricots, banane plantain, œuf et sauce tomate.",
      price: 3500,
      category: "plats",
      categoryLabel: "Les plats",
      badge: "Généreux",
      image: "images/poulet.jpg",
      alt: "Atassi de riz et haricots, plantain et sauce tomate"
    },
    {
      id: "alloco-maison",
      name: "Alloco maison",
      description: "Plantains mûrs frits à point, servis avec notre sauce tomate.",
      price: 1500,
      category: "accompagnements",
      categoryLabel: "À partager",
      badge: "À partager",
      image: "images/alloco.jpg",
      alt: "Alloco doré accompagné d'une sauce tomate pimentée"
    },
    {
      id: "brochettes-boeuf",
      name: "Brochettes de bœuf",
      description: "Bœuf mariné, grillé au feu, accompagné de plantain.",
      price: 4500,
      category: "plats",
      categoryLabel: "Les plats",
      badge: "Grillé au feu",
      image: "images/brochettes.jpg",
      alt: "Brochettes de bœuf grillées avec plantain et sauce"
    },
    {
      id: "bissap-maison",
      name: "Bissap maison",
      description: "Infusion d’hibiscus glacée, douce et parfumée.",
      price: 1000,
      category: "boissons",
      categoryLabel: "Les boissons",
      badge: "Fait maison",
      image: "images/bissap.jpg",
      alt: "Verre de bissap rouge glacé décoré de menthe et de citron vert"
    }
  ];

  const itemById = new Map(menuItems.map((item) => [item.id, item]));
  const currency = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  const formatPrice = (amount) => `${currency.format(amount)} FCFA`;
  const storageKey = "fonnou-cart-v1";
  const menuGrid = document.getElementById("menu-grid");
  const cartDrawer = document.getElementById("cart-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const cartItemsElement = document.getElementById("cart-items");
  const cartTotalElement = document.getElementById("cart-total");
  const checkoutButton = document.getElementById("checkout-button");
  const checkoutDialog = document.getElementById("checkout-dialog");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutFeedback = document.getElementById("checkout-feedback");
  const orderMessageField = document.getElementById("order-message");
  const addressField = document.getElementById("address-field");
  const addressInput = document.getElementById("delivery-address");
  const toast = document.getElementById("toast");
  const cartTrigger = document.querySelector("[data-open-cart]");

  let activeFilter = "tout";
  let toastTimer;
  let previousFocus = null;
  let cart = loadCart();

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
      return Object.fromEntries(
        Object.entries(saved)
          .filter(([id, quantity]) => itemById.has(id) && Number.isInteger(quantity) && quantity > 0)
          .map(([id, quantity]) => [id, Math.min(quantity, 99)])
      );
    } catch (error) {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch (error) {
      // Le panier reste utilisable même si le navigateur bloque le stockage local.
    }
  }

  function getItemCount() {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  }

  function getCartTotal() {
    return Object.entries(cart).reduce((sum, [id, quantity]) => {
      const item = itemById.get(id);
      return item ? sum + item.price * quantity : sum;
    }, 0);
  }

  function renderMenu(filter = activeFilter) {
    const items = filter === "tout" ? menuItems : menuItems.filter((item) => item.category === filter);
    menuGrid.innerHTML = items.map((item) => `
      <article class="menu-card">
        <div class="menu-card-image">
          <img src="${item.image}" alt="${item.alt}" loading="lazy" width="720" height="520">
          <span class="menu-badge">${item.badge}</span>
        </div>
        <div class="menu-card-body">
          <div class="menu-card-top"><h3>${item.name}</h3><span class="menu-price">${formatPrice(item.price)}</span></div>
          <p class="menu-card-description">${item.description}</p>
          <div class="menu-card-bottom">
            <span class="menu-category">${item.categoryLabel}</span>
            <button class="add-button" type="button" data-add-item="${item.id}" aria-label="Ajouter ${item.name} au panier">
              Ajouter <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function renderCart() {
    const count = getItemCount();
    const countLabel = count > 99 ? "99+" : String(count);
    document.getElementById("cart-count").textContent = countLabel;
    document.getElementById("drawer-count").textContent = `(${count})`;
    cartTrigger.setAttribute("aria-label", `Ouvrir le panier, ${count} ${count === 1 ? "article" : "articles"}`);
    cartTotalElement.textContent = formatPrice(getCartTotal());
    checkoutButton.disabled = count === 0;
    document.getElementById("clear-cart").hidden = count === 0;

    if (count === 0) {
      cartItemsElement.innerHTML = `
        <div class="empty-cart">
          <span class="empty-cart-mark" aria-hidden="true">F</span>
          <strong>Votre panier est encore vide.</strong>
          <p>Un petit tour par la carte et il sera vite rempli.</p>
        </div>`;
    } else {
      cartItemsElement.innerHTML = Object.entries(cart).map(([id, quantity]) => {
        const item = itemById.get(id);
        if (!item) return "";
        return `
          <article class="cart-line">
            <div class="cart-line-image"><img src="${item.image}" alt="" loading="lazy"></div>
            <div class="cart-line-info">
              <h3>${item.name}</h3>
              <p>${formatPrice(item.price * quantity)}</p>
              <div class="quantity-control" aria-label="Quantité de ${item.name}">
                <button type="button" data-quantity-change="-1" data-item-id="${id}" aria-label="Retirer un ${item.name}">−</button>
                <span>${quantity}</span>
                <button type="button" data-quantity-change="1" data-item-id="${id}" aria-label="Ajouter un ${item.name}">+</button>
              </div>
            </div>
            <button class="remove-line" type="button" data-remove-item="${id}" aria-label="Retirer ${item.name} du panier">×</button>
          </article>`;
      }).join("");
    }

    if (checkoutDialog.open) renderCheckoutSummary();
  }

  function renderCheckoutSummary() {
    const lines = Object.entries(cart).map(([id, quantity]) => {
      const item = itemById.get(id);
      if (!item) return "";
      return `<div class="summary-line"><span>${quantity} × ${item.name}</span><strong>${formatPrice(item.price * quantity)}</strong></div>`;
    }).join("");
    document.getElementById("checkout-summary").innerHTML = `${lines}<div class="summary-total"><span>Total estimé</span><strong>${formatPrice(getCartTotal())}</strong></div>`;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function addToCart(id) {
    const item = itemById.get(id);
    if (!item) return;
    cart[id] = Math.min((cart[id] || 0) + 1, 99);
    saveCart();
    renderCart();
    showToast(`${item.name} ajouté au panier`);
  }

  function changeQuantity(id, change) {
    if (!itemById.has(id)) return;
    const nextQuantity = (cart[id] || 0) + change;
    if (nextQuantity <= 0) delete cart[id];
    else cart[id] = Math.min(nextQuantity, 99);
    saveCart();
    renderCart();
  }

  function openCart() {
    previousFocus = document.activeElement;
    document.body.classList.add("cart-open");
    drawerBackdrop.hidden = false;
    cartDrawer.inert = false;
    cartDrawer.setAttribute("aria-hidden", "false");
    window.setTimeout(() => document.getElementById("close-cart").focus(), 30);
  }

  function closeCart(restoreFocus = true) {
    document.body.classList.remove("cart-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.inert = true;
    drawerBackdrop.hidden = true;
    if (restoreFocus) {
      const target = previousFocus && typeof previousFocus.focus === "function" ? previousFocus : cartTrigger;
      window.setTimeout(() => target.focus(), 30);
    }
  }

  function openCheckout() {
    if (getItemCount() === 0) return;
    closeCart(false);
    checkoutForm.reset();
    checkoutFeedback.hidden = true;
    document.getElementById("whatsapp-link").hidden = true;
    addressField.hidden = true;
    addressInput.required = false;
    renderCheckoutSummary();
    checkoutDialog.showModal();
    window.setTimeout(() => document.getElementById("customer-name").focus(), 30);
  }

  function buildOrderMessage(formData) {
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const method = String(formData.get("method") || "À emporter");
    const address = String(formData.get("address") || "").trim();
    const note = String(formData.get("note") || "").trim();
    const itemLines = Object.entries(cart).map(([id, quantity]) => {
      const item = itemById.get(id);
      return item ? `• ${quantity} × ${item.name} — ${formatPrice(item.price * quantity)}` : "";
    }).filter(Boolean);

    return [
      "Bonjour Fonnou, je souhaite passer cette commande :",
      "",
      ...itemLines,
      "",
      `Total estimé : ${formatPrice(getCartTotal())}`,
      `Nom : ${name}`,
      `Téléphone : ${phone}`,
      `Mode : ${method}`,
      ...(method === "Livraison" && address ? [`Adresse : ${address}`] : []),
      ...(note ? [`Note : ${note}`] : [])
    ].join("\n");
  }

  menuGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-item]");
    if (button) addToCart(button.dataset.addItem);
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((filterButton) => {
        const isActive = filterButton === button;
        filterButton.classList.toggle("is-active", isActive);
        filterButton.setAttribute("aria-pressed", String(isActive));
      });
      renderMenu(activeFilter);
    });
  });

  document.querySelectorAll("[data-open-cart]").forEach((button) => button.addEventListener("click", openCart));
  document.getElementById("close-cart").addEventListener("click", () => closeCart());
  drawerBackdrop.addEventListener("click", () => closeCart());

  cartItemsElement.addEventListener("click", (event) => {
    const quantityButton = event.target.closest("[data-quantity-change]");
    const removeButton = event.target.closest("[data-remove-item]");
    if (quantityButton) changeQuantity(quantityButton.dataset.itemId, Number(quantityButton.dataset.quantityChange));
    if (removeButton) changeQuantity(removeButton.dataset.removeItem, -99);
  });

  document.getElementById("clear-cart").addEventListener("click", () => {
    cart = {};
    saveCart();
    renderCart();
    showToast("Votre panier a été vidé");
  });

  checkoutButton.addEventListener("click", openCheckout);
  document.getElementById("close-checkout").addEventListener("click", () => checkoutDialog.close());
  checkoutDialog.addEventListener("click", (event) => {
    if (event.target === checkoutDialog) checkoutDialog.close();
  });
  checkoutDialog.addEventListener("close", () => {
    window.setTimeout(() => cartTrigger.focus(), 30);
  });

  document.getElementById("order-method").addEventListener("change", (event) => {
    const isDelivery = event.target.value === "Livraison";
    addressField.hidden = !isDelivery;
    addressInput.required = isDelivery;
  });

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!checkoutForm.reportValidity()) return;

    const message = buildOrderMessage(new FormData(checkoutForm));
    orderMessageField.value = message;
    checkoutFeedback.hidden = false;

    const number = RESTAURANT_WHATSAPP.replace(/\D/g, "");
    const whatsappLink = document.getElementById("whatsapp-link");
    if (number) {
      whatsappLink.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
      whatsappLink.hidden = false;
      document.getElementById("feedback-title").textContent = "Votre récapitulatif est prêt.";
      document.getElementById("feedback-copy").textContent = "WhatsApp s’ouvre dans un nouvel onglet. Vérifiez le message, puis envoyez-le au restaurant pour confirmer.";
      window.open(whatsappLink.href, "_blank", "noopener,noreferrer");
    } else {
      whatsappLink.hidden = true;
      document.getElementById("feedback-title").textContent = "Votre récapitulatif est prêt à envoyer.";
      document.getElementById("feedback-copy").textContent = "Pour activer l’envoi automatique, renseignez le numéro WhatsApp du restaurant dans script.js. En attendant, copiez ce récapitulatif pour le partager.";
    }
    checkoutFeedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  document.getElementById("copy-order").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(orderMessageField.value);
    } catch (error) {
      orderMessageField.focus();
      orderMessageField.select();
      document.execCommand("copy");
    }
    const originalText = button.textContent;
    button.textContent = "Récapitulatif copié ✓";
    showToast("Récapitulatif copié");
    window.setTimeout(() => { button.textContent = originalText; }, 2200);
  });

  document.addEventListener("keydown", (event) => {
    if (document.body.classList.contains("cart-open")) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCart();
      }
      if (event.key === "Tab") {
        const focusable = [...cartDrawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])')]
          .filter((element) => !element.hidden);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  });

  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });
  mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  document.getElementById("current-year").textContent = new Date().getFullYear();
  renderMenu();
  renderCart();
})();
