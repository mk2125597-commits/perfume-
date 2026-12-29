/* ==========================================================================
   NOIRÉ PERFUMES — Cart, Wishlist & WhatsApp Order State (localStorage)
   ========================================================================== */

const CART_STORAGE_KEY = 'noire_perfumes_cart';
const WISHLIST_STORAGE_KEY = 'noire_perfumes_wishlist';
// Configurable WhatsApp business number (international format without '+' or spaces)
const WHATSAPP_PHONE = '15550192834';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(list));
}

function addToCart(productId, qty = 1) {
  const product = NOIRE_PRODUCTS.find(p => p.id === Number(productId));
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      qty: qty
    });
  }
  saveCart(cart);
  showToast(`${product.name} added to your bag.`);
}

function removeFromCart(productId) {
  const cart = getCart().filter(item => item.id !== Number(productId));
  saveCart(cart);
}

function updateCartQuantity(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === Number(productId));
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
  } else {
    saveCart(cart);
  }
}

function getCartTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 0 ? (subtotal >= 70000 ? 0 : 500) : 0;
  const total = subtotal + shipping;
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  return { subtotal, shipping, total, count };
}

function updateCartBadge() {
  const { count } = getCartTotals();
  document.querySelectorAll('.cart-count-badge').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}

function toggleWishlist(productId) {
  const id = Number(productId);
  let list = getWishlist();
  const exists = list.includes(id);
  if (exists) {
    list = list.filter(item => item !== id);
    showToast('Removed from your wishlist.');
  } else {
    list.push(id);
    showToast('Saved to your wishlist.');
  }
  saveWishlist(list);
  return !exists;
}

function isWishlisted(productId) {
  return getWishlist().includes(Number(productId));
}

function buildWhatsAppOrderUrl(customer, cart, totals, phone = WHATSAPP_PHONE) {
  const lines = [
    `*NEW ORDER — NOIRÉ PERFUMES*`,
    `--------------------------------`,
    `*Customer:* ${customer.name}`,
    `*Email:* ${customer.email}`,
    `*Phone:* ${customer.phone}`,
    `*Address:* ${customer.address}, ${customer.city}`,
    ``,
    `*Order Items:*`
  ];
  cart.forEach(item => {
    lines.push(`• ${item.name} (${item.qty}x) — Rs. ${(item.price * item.qty).toLocaleString()}`);
  });
  lines.push(``);
  lines.push(`*Subtotal:* Rs. ${totals.subtotal.toLocaleString()}`);
  lines.push(`*Shipping:* ${totals.shipping === 0 ? 'Complimentary' : 'Rs. ' + totals.shipping.toLocaleString()}`);
  lines.push(`*Total:* Rs. ${totals.total.toLocaleString()}`);
  if (customer.notes) {
    lines.push(`*Notes:* ${customer.notes}`);
  }
  const message = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${message}`;
}
