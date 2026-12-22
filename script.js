// TERMÉKEK
// Itt vannak a termékek nevei, leírásai, árai és képei.
const products = [
  { id: "running-shoes", name: "Running shoes", description: "Comfortable running shoes", priceCents: 8999, image: "images/runningshoe.jpg" },
  { id: "running-socks", name: "Running socks", description: "Soft sports socks", priceCents: 1299, image: "images/runningsocks.webp" },
  { id: "jacket", name: "Running jacket", description: "Lightweight running jacket", priceCents: 6499, image: "images/runningjacket.webp" },
  { id: "tshirt", name: "Running T-shirt", description: "Comfortable sports T-shirt", priceCents: 2499, image: "images/runningtshirt.webp" },
  { id: "hoodie", name: "Running hoodie", description: "Soft running hoodie", priceCents: 4999, image: "images/runninghoodie.webp" },
  { id: "shorts", name: "Running shorts", description: "Light running shorts", priceCents: 2999, image: "images/runningshorts.webp" },
  { id: "pants", name: "Running leggings", description: "Stretch running leggings", priceCents: 3999, image: "images/runningleggings.webp" },
  { id: "watch", name: "Running watch", description: "Watch for your workouts", priceCents: 11999, image: "images/runningwatch.webp" },
  { id: "phone-holder", name: "Phone holder", description: "Keep your phone close", priceCents: 1599, image: "images/runningphoneholder.webp" },
  { id: "soft-flask", name: "Soft flask", description: "Water bottle for running", priceCents: 999, image: "images/runningflask.webp" },
  { id: "running-belt", name: "Running belt", description: "Carry your essentials", priceCents: 1999, image: "images/runningbelt.webp" },
  { id: "running-visor", name: "Running visor", description: "Light sports visor", priceCents: 1799, image: "images/runningvisor.webp" }
];

// KOSÁR ÉS HTML ELEMEK
// Ezekkel érjük el a termékek és a kosár helyét az oldalon.
const basket = new Map();
const productGrid = document.querySelector("#product-grid");
const basketItems = document.querySelector("#basket-items");
const basketCount = document.querySelector("#basket-count");
const basketTotal = document.querySelector("#basket-total");
const cartPanel = document.querySelector("#cart-panel");
const cartOverlay = document.querySelector("#cart-overlay");
const basketMessage = document.querySelector("#basket-message");

// ÁRAK FORMÁZÁSA
// Az árakat euróban, két tizedesjeggyel írjuk ki.
const money = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR"
});
const formatMoney = cents => money.format(cents / 100);

// KOSÁR ADATAINAK BETÖLTÉSE
// Ha korábban már tettünk terméket a kosárba, visszatöltjük.
try {
  const saved = JSON.parse(localStorage.getItem("runflow-basket") || "[]");

  saved.forEach(([id, quantity]) => {
    if (
      products.some(p => p.id === id) &&
      Number.isInteger(quantity) &&
      quantity > 0
    ) {
      basket.set(id, quantity);
    }
  });
} catch {
  basket.clear();
}

// TERMÉKEK MEGJELENÍTÉSE
// Minden termékhez képet, nevet, leírást, árat és kosár gombot készítünk.
function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-art">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-details">
        <p class="product-name">${product.name}</p>
        <p class="product-description">${product.description}</p>
        <div class="product-action">
          <span class="product-price">${formatMoney(product.priceCents)}</span>
          <button class="add-button" data-add="${product.id}">Add +</button>
        </div>
      </div>
    </article>
  `).join("");
}

// KOSÁR MEGJELENÍTÉSE
// Frissítjük a darabszámot, a termékeket és a végösszeget.
function renderBasket() {
  const count = [...basket.values()].reduce((sum, quantity) => sum + quantity, 0);

  const total = [...basket.entries()].reduce((sum, [id, quantity]) => {
    const product = products.find(p => p.id === id);
    return sum + product.priceCents * quantity;
  }, 0);

  basketCount.textContent = count;
  document.querySelector("#cart-heading-count").textContent = count;
  basketTotal.textContent = formatMoney(total);

  if (basket.size === 0) {
    basketItems.innerHTML = `
      <p class="empty-basket">Your bag is waiting for your next run.</p>
    `;
  } else {
    basketItems.innerHTML = [...basket.entries()].map(([id, quantity]) => {
      const product = products.find(p => p.id === id);

      return `
        <div class="basket-item">
          <div>
            <p class="basket-item-name">${product.name}</p>
            <p class="basket-item-price">${formatMoney(product.priceCents * quantity)}</p>
          </div>
          <div class="basket-item-controls">
            <button class="quantity-button" data-change="${id}" data-amount="-1">−</button>
            <span class="quantity">${quantity}</span>
            <button class="quantity-button" data-change="${id}" data-amount="1">+</button>
            <button class="remove-button" data-remove="${id}">×</button>
          </div>
        </div>
      `;
    }).join("");
  }

  localStorage.setItem("runflow-basket", JSON.stringify([...basket.entries()]));
}

// TERMÉK KOSÁRBA RAKÁSA
// Az Add gomb növeli a kiválasztott termék darabszámát.
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const product = products.find(p => p.id === button.dataset.add);
  if (!product) return;

  basket.set(product.id, (basket.get(product.id) || 0) + 1);
  basketMessage.textContent = `${product.name} added to your bag!`;
  renderBasket();
});

// KOSÁR MÓDOSÍTÁSA
// A plusz és mínusz gomb változtatja a darabszámot, az X törli a terméket.
basketItems.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.change) {
    const id = button.dataset.change;
    const quantity = (basket.get(id) || 0) + Number(button.dataset.amount);

    if (quantity <= 0) {
      basket.delete(id);
    } else {
      basket.set(id, quantity);
    }
  }

  if (button.dataset.remove) {
    basket.delete(button.dataset.remove);
  }

  basketMessage.textContent = "";
  renderBasket();
});

// KOSÁR MEGNYITÁSA
// Megjeleníti a kosár panelt és a sötét hátteret.
function openCart() {
  cartPanel.classList.add("active");
  cartOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

// KOSÁR BEZÁRÁSA
// Elrejti a kosarat és visszaállítja az oldal görgetését.
function closeCart() {
  cartPanel.classList.remove("active");
  cartOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

// KOSÁR GOMBOK
// A fejléc gombja megnyitja, az X és a háttér bezárja a kosarat.
document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

// FIZETÉS
// Ez csak bemutató üzenet, valódi fizetés nincs bekötve.
document.querySelector("#checkout-button").addEventListener("click", () => {
  if (basket.size === 0) {
    basketMessage.textContent = "Your bag is empty!";
    return;
  }

  basketMessage.textContent =
    "Demo checkout. Payment integration is not configured yet.";
});

// OLDAL INDÍTÁSA
// Betöltjük a termékeket és megjelenítjük a kosár aktuális állapotát.
renderProducts();
renderBasket();
