const grid = document.getElementById("product-grid");
const statusText = document.getElementById("status");
const cartPanel = document.getElementById("cart-panel");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutMessage = document.getElementById("checkout-message");

let products = [];
let cart = [];

const money = amount => `₹${amount.toLocaleString("en-IN")}`;

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Could not load products");
    products = await response.json();
    statusText.textContent = `${products.length} products available`;
    renderProducts(products);
  } catch (error) {
    statusText.textContent = "Products could not be loaded. Please refresh the page.";
  }
}

function renderProducts(list) {
  grid.innerHTML = "";
  list.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-art" aria-hidden="true">${product.emoji}</div>
      <span class="category">${product.category}</span>
      <h3>${product.name}</h3>
      <p class="description">${product.description}</p>
      <div class="product-bottom">
        <span class="price">${money(product.price)}</span>
        <button class="add-button" data-id="${product.id}">Add to cart</button>
      </div>`;
    grid.appendChild(card);
  });
}

function addToCart(productId) {
  const found = cart.find(item => item.productId === productId);
  if (found) found.quantity += 1;
  else cart.push({ productId, quantity: 1 });
  renderCart();
}

function changeQuantity(productId, amount) {
  const item = cart.find(entry => entry.productId === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.productId !== productId);
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  cartCountEl.textContent = count;
  cartTotalEl.textContent = money(total);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }

  cartItemsEl.innerHTML = "";
  cart.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return;
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <div><strong>${product.name}</strong><small>${money(product.price)} each</small></div>
      <div class="qty-controls">
        <button data-action="minus" data-id="${product.id}" aria-label="Decrease quantity">−</button>
        <span>${item.quantity}</span>
        <button data-action="plus" data-id="${product.id}" aria-label="Increase quantity">+</button>
      </div>`;
    cartItemsEl.appendChild(row);
  });
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("open");
}
function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("open");
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-id]");
  if (button) addToCart(Number(button.dataset.id));
});
cartItemsEl.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  changeQuantity(Number(button.dataset.id), button.dataset.action === "plus" ? 1 : -1);
});

document.getElementById("cart-toggle").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("search").addEventListener("input", event => {
  const query = event.target.value.toLowerCase().trim();
  renderProducts(products.filter(product =>
    `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)
  ));
});

document.getElementById("checkout-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (cart.length === 0) {
    checkoutMessage.textContent = "Add a product before placing an order.";
    return;
  }
  const form = new FormData(event.target);
  const order = {
    customerName: form.get("customerName"),
    email: form.get("email"),
    items: cart
  };
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Order failed");
    checkoutMessage.textContent = `${result.message} Order ID: ${result.orderId}`;
    cart = [];
    renderCart();
    event.target.reset();
  } catch (error) {
    checkoutMessage.textContent = error.message;
  }
});

loadProducts();
