const productGrid = document.querySelector(".product-grid");
const loadError = document.querySelector(".load-error");
const cartCount = document.querySelector(".cart-count");
const emptyCart = document.querySelector(".empty-cart");
const cartContent = document.querySelector(".cart-content");
const cartItems = document.querySelector(".cart-items");
const cartTotal = document.querySelector(".cart-total");
const confirmationDialog = document.querySelector(".confirmation-dialog");
const confirmationItems = document.querySelector(".confirmation-items");
const confirmationTotal = document.querySelector(".confirmation-total");
const confirmOrderButton = document.querySelector(".confirm-order");
const startNewOrderButton = document.querySelector(".start-new-order");

let products = [];
let cartProducts = [];

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function renderProducts() {
  productGrid.innerHTML = products.map((product, index) => `
    <article class="product-card" data-index="${index}">
      <div class="product-image">
        <picture>
          <source media="(max-width: 40rem)" srcset="${product.image.mobile}">
          <source media="(max-width: 64rem)" srcset="${product.image.tablet}">
          <img src="${product.image.desktop}" alt="${product.name}">
        </picture>
      </div>
      <div class="product-actions">
        <button class="add-button" type="button" data-action="add">
          <img src="assets/images/icon-add-to-cart.svg" alt="">
          <span>Add to Cart</span>
        </button>
        <div class="quantity-control" hidden>
          <button class="quantity-button" type="button" data-action="decrease" aria-label="Remove one ${product.name}">
            <img src="assets/images/icon-decrement-quantity.svg" alt="">
          </button>
          <span class="quantity">0</span>
          <button class="quantity-button" type="button" data-action="increase" aria-label="Add one ${product.name}">
            <img src="assets/images/icon-increment-quantity.svg" alt="">
          </button>
        </div>
      </div>
      <div class="product-details">
        <p class="product-category">${product.category}</p>
        <h2 class="product-name">${product.name}</h2>
        <p class="product-price">${formatPrice(product.price)}</p>
      </div>
    </article>
  `).join("");
}

function getOrderTotal() {
  return cartProducts.reduce((total, item) => {
    return total + item.product.price * item.quantity;
  }, 0);
}

function updateCart() {
  const itemCount = cartProducts.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = itemCount;
  cartTotal.textContent = formatPrice(getOrderTotal());
  emptyCart.hidden = cartProducts.length > 0;
  cartContent.hidden = cartProducts.length === 0;

  document.querySelectorAll(".product-card").forEach((card) => {
    const item = cartProducts.find((cartItem) => cartItem.productIndex === Number(card.dataset.index));
    const quantityControl = card.querySelector(".quantity-control");
    const addButton = card.querySelector(".add-button");

    quantityControl.hidden = !item;
    addButton.hidden = Boolean(item);
    card.querySelector(".quantity").textContent = item ? item.quantity : 0;
    card.querySelector(".product-image").classList.toggle("selected", Boolean(item));
  });

  cartItems.innerHTML = cartProducts.map((item) => `
    <div class="cart-item" data-index="${item.productIndex}">
      <div class="cart-item-details">
        <h3>${item.product.name}</h3>
        <div class="cart-item-prices">
          <span class="item-quantity">${item.quantity}x</span>
          <span class="unit-price">@ ${formatPrice(item.product.price)}</span>
          <strong>${formatPrice(item.product.price * item.quantity)}</strong>
        </div>
      </div>
      <button class="remove-button" type="button" data-action="remove" aria-label="Remove ${item.product.name} from cart">
        <img src="assets/images/icon-remove-item.svg" alt="">
      </button>
    </div>
  `).join("");
}

function changeQuantity(productIndex, amount) {
  const item = cartProducts.find((cartItem) => cartItem.productIndex === productIndex);

  if (item) {
    item.quantity += amount;
    if (item.quantity === 0) {
      cartProducts = cartProducts.filter((cartItem) => cartItem !== item);
    }
  } else if (amount > 0) {
    cartProducts.push({ product: products[productIndex], productIndex, quantity: 1 });
  }

  updateCart();
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".product-card");
  const productIndex = Number(card.dataset.index);

  if (button.dataset.action === "add" || button.dataset.action === "increase") {
    changeQuantity(productIndex, 1);
  } else if (button.dataset.action === "decrease") {
    changeQuantity(productIndex, -1);
  }
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest('button[data-action="remove"]');
  if (!removeButton) return;

  const productIndex = Number(removeButton.closest(".cart-item").dataset.index);
  cartProducts = cartProducts.filter((item) => item.productIndex !== productIndex);
  updateCart();
});

function showConfirmation() {
  if (cartProducts.length === 0) return;

  confirmationItems.innerHTML = cartProducts.map((item) => `
    <div class="confirmation-item">
      <img src="${item.product.image.thumbnail}" alt="">
      <div class="confirmation-item-details">
        <h3>${item.product.name}</h3>
        <div class="cart-item-prices">
          <span class="item-quantity">${item.quantity}x</span>
          <span class="unit-price">@ ${formatPrice(item.product.price)}</span>
        </div>
      </div>
      <strong>${formatPrice(item.product.price * item.quantity)}</strong>
    </div>
  `).join("");

  confirmationTotal.textContent = formatPrice(getOrderTotal());
  confirmationDialog.showModal();
}

confirmOrderButton.addEventListener("click", showConfirmation);

startNewOrderButton.addEventListener("click", () => {
  cartProducts = [];
  updateCart();
  confirmationDialog.close();
});

async function loadProducts() {
  try {
    const response = await fetch("assets/data.json");
    if (!response.ok) {
      throw new Error(`Product request failed with status ${response.status}`);
    }

    products = await response.json();
    renderProducts();
    updateCart();
  } catch (error) {
    console.error("Failed to load products:", error);
    loadError.hidden = false;
  }
}

loadProducts();
