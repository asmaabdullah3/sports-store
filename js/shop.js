
const CART_KEY = "sports_store_cart";

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function money(amount) {
  return `AED ${Number(amount).toFixed(2)}`;
}

function showMessage(id, message) {
  const element = document.getElementById(id);
  if (element) element.textContent = message;
}

const SportsCart = {
  add(product) {
    const id = Number(product.product_id);
    const stock = Number(product.stock);
    const price = Number(product.price);

    if (!Number.isSafeInteger(id) || id <= 0 ||
        !Number.isInteger(stock) || stock <= 0 ||
        !Number.isFinite(price) || price < 0) {
      alert("This product is currently unavailable.");
      return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.product_id === id);

    if (existing) {
      if (existing.quantity >= stock) {
        alert("You cannot add more than the available stock.");
        return;
      }
      existing.quantity++;
      existing.stock = stock;
      existing.price = price;
    } else {
      cart.push({
        product_id: id,
        name: product.name,
        price: price,
        image_url: product.image_url || "",
        stock: stock,
        quantity: 1
      });
    }

    saveCart(cart);
    alert("Product added to cart!");
  },

  remove(id) {
    saveCart(getCart().filter(
      item => item.product_id !== Number(id)
    ));
    renderCart();
  },

  changeQuantity(id, quantity) {
    const cart = getCart();
    const item = cart.find(
      product => product.product_id === Number(id)
    );

    if (!item) return;

    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity)) return;

    if (newQuantity <= 0) {
      this.remove(id);
      return;
    }

    item.quantity = Math.min(newQuantity, item.stock);
    saveCart(cart);
    renderCart();
  },

  clear() {
    localStorage.removeItem(CART_KEY);
  }
};

window.SportsCart = SportsCart;

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;

  container.replaceChildren();
  const cart = getCart();
  const checkoutLink = document.getElementById("checkout-link");

  if (checkoutLink) {
    checkoutLink.hidden = cart.length === 0;
  }

  if (cart.length === 0) {
    container.textContent = "Your shopping cart is empty.";
    document.getElementById("cart-total").textContent = money(0);
    return;
  }

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    if (item.image_url) {
      const image = document.createElement("img");
      image.src = item.image_url;
      image.alt = item.name;
      row.appendChild(image);
    }

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = money(item.price);

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity: ";

    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = String(item.stock);
    quantity.value = String(item.quantity);
    quantity.className = "quantity-input";
    quantity.setAttribute("aria-label", `Quantity for ${item.name}`);

    quantity.addEventListener("change", () => {
      SportsCart.changeQuantity(item.product_id, quantity.value);
    });

    quantityLabel.appendChild(quantity);

    const subtotal = document.createElement("p");
    subtotal.textContent =
      `Subtotal: ${money(item.price * item.quantity)}`;

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.type = "button";
    remove.addEventListener("click", () => {
      SportsCart.remove(item.product_id);
    });

    details.append(name, price, quantityLabel, subtotal, remove);
    row.appendChild(details);
    container.appendChild(row);
  });

  document.getElementById("cart-total").textContent = money(total);
}

async function registerCustomer(event) {
  event.preventDefault();

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value;
  const confirm = document.getElementById("register-confirm").value;
  const button = event.currentTarget.querySelector("button");

  if (password !== confirm) {
    showMessage("register-message", "Passwords do not match.");
    return;
  }

  button.disabled = true;

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }
      }
    });

    if (error) throw error;

    if (!data.session) {
      showMessage(
        "register-message",
        "Registration received. Check your email to confirm your account."
      );
    } else {
      window.location.href = "products.html";
    }
  } catch (error) {
    showMessage("register-message", error.message);
  } finally {
    button.disabled = false;
  }
}

async function loginCustomer(event) {
  event.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const button = event.currentTarget.querySelector("button");

  button.disabled = true;

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    window.location.href = "products.html";
  } catch (error) {
    showMessage("login-message", error.message);
    button.disabled = false;
  }
}

async function logoutCustomer() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  window.location.href = "login.html";
}

async function updateLoginNavigation() {
  const { data: { user } } = await supabaseClient.auth.getUser();

  document.querySelectorAll('nav a[href="login.html"]').forEach(link => {
    if (user) {
      link.textContent = "Logout";
      link.removeAttribute("href");
      link.setAttribute("role", "button");
      link.tabIndex = 0;

      link.addEventListener("click", logoutCustomer);
      link.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          logoutCustomer();
        }
      });
    }
  });
}

async function prepareCheckout() {
  const summary = document.getElementById("checkout-summary");
  if (!summary) return;

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const cart = getCart();

  if (!cart.length) {
    window.location.href = "cart.html";
    return;
  }

  const nameInput = document.getElementById("customer-name");
  nameInput.value = user.user_metadata?.full_name || "";

  summary.replaceChildren();

  let total = 0;

  cart.forEach(item => {
    const row = document.createElement("p");
    row.textContent =
      `${item.name} x ${item.quantity} - ` +
      money(item.price * item.quantity);

    summary.appendChild(row);
    total += item.price * item.quantity;
  });

  document.getElementById("checkout-total").textContent = money(total);
}

async function placeOrder(event) {
  event.preventDefault();

  const button = document.getElementById("place-order-btn");
  button.disabled = true;
  showMessage("checkout-message", "Saving your order...");

  try {
    const { data: { user }, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError || !user) {
      throw new Error("Please log in before placing an order.");
    }

    const cart = getCart();

    if (!cart.length) {
      throw new Error("Your shopping cart is empty.");
    }

    const fullName =
      document.getElementById("customer-name").value.trim();
    const phone =
      document.getElementById("customer-phone").value.trim();
    const address =
      document.getElementById("customer-address").value.trim();

    if (!fullName || !phone || !address) {
      throw new Error("Please complete all delivery details.");
    }

    const items = cart.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity
    }));

    // Secure database function:
    // The server checks prices, stock and customer identity.
    const { data, error } = await supabaseClient.rpc(
      "place_sports_order",
      {
        p_items: items,
        p_full_name: fullName,
        p_phone: phone,
        p_address: address
      }
    );

    if (error) throw error;

    if (!data) {
      throw new Error("The order was not saved.");
    }

    SportsCart.clear();

    window.location.href =
      `confirmation.html?order=${encodeURIComponent(data)}`;
  } catch (error) {
    console.error(error);
    showMessage("checkout-message", error.message);
    button.disabled = false;
  }
}

async function showConfirmation() {
  const container = document.getElementById("confirmation-content");
  if (!container) return;

  const orderId = new URLSearchParams(location.search).get("order");

  if (!orderId || !/^\d+$/.test(orderId)) {
    container.textContent = "No valid order was selected.";
    return;
  }

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    container.textContent = "Please log in to view your order.";
    return;
  }

  const { data, error } = await supabaseClient
    .from("orders")
    .select("order_id, total_amount, status")
    .eq("order_id", orderId)
    .eq("customer_id", user.id)
    .single();

  if (error || !data) {
    container.textContent = "Order not found or access denied.";
    return;
  }

  container.replaceChildren();

  const success = document.createElement("h3");
  success.textContent = "Your order was placed successfully!";

  const number = document.createElement("p");
  number.textContent = `Order Number: ${data.order_id}`;

  const total = document.createElement("p");
  total.textContent = `Order Total: ${money(data.total_amount)}`;

  const status = document.createElement("p");
  status.textContent = `Status: ${data.status}`;

  container.append(success, number, total, status);
}

document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");
  const checkoutForm = document.getElementById("checkout-form");

  if (registerForm) {
    registerForm.addEventListener("submit", registerCustomer);
  }

  if (loginForm) {
    loginForm.addEventListener("submit", loginCustomer);
  }

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", placeOrder);
  }

  renderCart();
  prepareCheckout();
  showConfirmation();
  updateLoginNavigation();
});
