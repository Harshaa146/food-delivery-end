const cart = [];

const cartDrawer = document.getElementById("cart-drawer");
const backdrop = document.getElementById("backdrop");
const cartToggle = document.getElementById("cart-toggle");
const closeCart = document.getElementById("close-cart");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

const orderModal = document.getElementById("order-modal");
const closeModal = document.getElementById("close-modal");
const modalSummary = document.getElementById("modal-summary");
const orderForm = document.getElementById("order-form");
const orderConfirmation = document.getElementById("order-confirmation");
const confirmationDetails = document.getElementById("confirmation-details");

function addToCart(item) {
    const existing = cart.find((entry) => entry.id === item.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    renderCart();
}

function changeQty(id, delta) {
    const index = cart.findIndex((entry) => entry.id === id);
    if (index === -1) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    renderCart();
}

function getTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEl.textContent = totalCount;
    cartTotalEl.textContent = getTotal();

    if (cart.length === 0) {
        cartItemsEl.innerHTML = "<li class='cart-item'>Your cart is empty.</li>";
        return;
    }

    cartItemsEl.innerHTML = cart
        .map(
            (item) => `
            <li class="cart-item">
                <div>
                    <strong>${item.name}</strong><br>
                    <span>₹${item.price * item.qty}</span>
                </div>
                <div class="qty-controls">
                    <button type="button" data-action="dec" data-id="${item.id}">-</button>
                    <span>${item.qty}</span>
                    <button type="button" data-action="inc" data-id="${item.id}">+</button>
                </div>
            </li>`
        )
        .join("");
}

function openCart() {
    cartDrawer.classList.add("open");
    backdrop.hidden = false;
}

function closeCartDrawer() {
    cartDrawer.classList.remove("open");
    if (orderModal.hidden) {
        backdrop.hidden = true;
    }
}

function openOrderModal() {
    if (cart.length === 0) {
        alert("Add at least one item before placing an order.");
        return;
    }
    const summaryText = cart.map((i) => `${i.name} × ${i.qty}`).join(", ");
    modalSummary.textContent = `Items: ${summaryText} — Total: ₹${getTotal()}`;
    orderForm.hidden = false;
    orderConfirmation.hidden = true;
    orderModal.hidden = false;
    backdrop.hidden = false;
}

function closeOrderModal() {
    orderModal.hidden = true;
    if (!cartDrawer.classList.contains("open")) {
        backdrop.hidden = true;
    }
}

document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".food");
        addToCart({
            id: card.dataset.id,
            name: card.dataset.name,
            price: Number(card.dataset.price),
        });
        openCart();
    });
});

cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    changeQty(btn.dataset.id, btn.dataset.action === "inc" ? 1 : -1);
});

cartToggle.addEventListener("click", openCart);
closeCart.addEventListener("click", closeCartDrawer);
checkoutBtn.addEventListener("click", openOrderModal);
closeModal.addEventListener("click", closeOrderModal);

backdrop.addEventListener("click", () => {
    closeOrderModal();
    closeCartDrawer();
});

orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("customer-name").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const paid = getTotal();

    orderForm.hidden = true;
    orderConfirmation.hidden = false;
    confirmationDetails.textContent = `Thanks, ${name}! Your order (₹${paid}) is heading to ${address}.`;

    cart.length = 0;
    renderCart();
    orderForm.reset();
});

renderCart();