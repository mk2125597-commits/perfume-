/* ==========================================================================
   EDENROBE — Main UI, Filtering, Quick-View, Forms & Page Controllers
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Page Loader
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 350);
  }

  // 2. Navbar Scroll & Mobile Menu
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  const hamburger = document.getElementById('hamburger-btn');
  const navLinks = document.getElementById('nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 3. Global Search Form in Navbar
  const navSearchForm = document.getElementById('nav-search-form');
  const navSearchInput = document.getElementById('nav-search-input');
  if (navSearchForm && navSearchInput) {
    navSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = navSearchInput.value.trim();
      if (q) {
        window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
      }
    });
  }

  // 4. Initialize Cart Badge
  updateCartBadge();

  // 5. Render Page-Specific Sections
  renderHomeSections();
  initShopPage();
  initProductDetailPage();
  initCartPage();
  initCheckoutPage();
  initNewsletterForm();
  initContactForm();
});

/* Toast Notification Helper */
function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

/* Product Card Renderer */
function createProductCardHTML(product) {
  const wishActive = isWishlisted(product.id) ? 'active' : '';
  const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return `
    <article class="product-card" data-id="${product.id}">
      <div class="product-media">
        <a href="product.html?id=${product.id}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="product-badges">
          ${product.isBestSeller ? '<span class="badge badge-bestseller">Best Seller</span>' : ''}
          ${product.isNewArrival ? '<span class="badge badge-new">New Arrival</span>' : ''}
          ${discountPct > 0 ? `<span class="badge badge-discount">-${discountPct}%</span>` : ''}
        </div>
        <div class="product-quick-actions">
          <button class="icon-action-btn wishlist-btn ${wishActive}" data-id="${product.id}" title="Add to Wishlist" aria-label="Add to Wishlist">♥</button>
          <button class="icon-action-btn quick-view-btn" data-id="${product.id}" title="Quick View" aria-label="Quick View">👁</button>
        </div>
      </div>
      <div class="product-body">
        <div class="product-category">${product.category}</div>
        <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
        <div class="product-rating">
          ${'★'.repeat(Math.round(product.rating))} <span>(${product.reviews})</span>
        </div>
        <div class="product-price-row">
          <span class="price-current">Rs. ${product.price.toLocaleString()}</span>
          <span class="price-original">Rs. ${product.originalPrice.toLocaleString()}</span>
        </div>
        <div class="product-actions">
          <button class="btn btn-outline btn-sm add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
          <button class="btn btn-primary btn-sm buy-now-btn" data-id="${product.id}">Buy Now</button>
        </div>
      </div>
    </article>
  `;
}

/* Bind Product Card Events */
function bindProductEvents(container) {
  if (!container) return;

  container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id, 1));
  });

  container.querySelectorAll('.buy-now-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.id, 1);
      window.location.href = 'checkout.html';
    });
  });

  container.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const added = toggleWishlist(btn.dataset.id);
      btn.classList.toggle('active', added);
    });
  });

  container.querySelectorAll('.quick-view-btn').forEach(btn => {
    btn.addEventListener('click', () => openQuickView(btn.dataset.id));
  });
}

/* Quick View Modal */
function openQuickView(productId) {
  const product = NOIRE_PRODUCTS.find(p => p.id === Number(productId));
  if (!product) return;

  let modal = document.getElementById('quick-view-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quick-view-modal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-dialog">
      <button class="modal-close" id="modal-close-btn" aria-label="Close">✕</button>
      <div style="background:#0e0e12;">
        <img src="${product.image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;min-height:360px;">
      </div>
      <div style="padding:32px;display:flex;flex-direction:column;justify-content:center;">
        <span class="product-category">${product.category} • ${product.volume}</span>
        <h2 style="font-family:var(--font-display);font-size:2rem;margin:6px 0 10px;">${product.name}</h2>
        <div class="product-rating">${'★'.repeat(Math.round(product.rating))} <span>(${product.reviews} reviews)</span></div>
        <div class="product-price-row" style="margin:12px 0 16px;">
          <span class="price-current" style="font-size:1.4rem;">Rs. ${product.price.toLocaleString()}</span>
          <span class="price-original">Rs. ${product.originalPrice.toLocaleString()}</span>
        </div>
        <p style="color:var(--cream-muted);font-size:0.9rem;margin-bottom:20px;">${product.description}</p>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:24px;">
          <strong style="color:var(--gold-primary);">Notes:</strong> ${product.notes.top} • ${product.notes.heart} • ${product.notes.base}
        </div>
        <div style="display:flex;gap:12px;">
          <button class="btn btn-primary" id="qv-add-btn" style="flex:1;">Add to Cart</button>
          <a href="product.html?id=${product.id}" class="btn btn-outline">Full Details</a>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
  document.getElementById('modal-close-btn').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
  document.getElementById('qv-add-btn').addEventListener('click', () => {
    addToCart(product.id, 1);
    modal.classList.remove('open');
  });
}

/* Home Page Sections */
function renderHomeSections() {
  const bestSellersGrid = document.getElementById('bestsellers-grid');
  if (bestSellersGrid) {
    const best = NOIRE_PRODUCTS.filter(p => p.isBestSeller).slice(0, 4);
    bestSellersGrid.innerHTML = best.map(createProductCardHTML).join('');
    bindProductEvents(bestSellersGrid);
  }

  const newArrivalsGrid = document.getElementById('new-arrivals-grid');
  if (newArrivalsGrid) {
    const arrivals = NOIRE_PRODUCTS.filter(p => p.isNewArrival).slice(0, 4);
    newArrivalsGrid.innerHTML = arrivals.map(createProductCardHTML).join('');
    bindProductEvents(newArrivalsGrid);
  }
}

/* Shop Page Controller */
function initShopPage() {
  const shopGrid = document.getElementById('shop-grid');
  if (!shopGrid) return;

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('category') || 'All';
  let searchQuery = params.get('search') || '';
  let sortBy = 'featured';

  const filterButtons = document.querySelectorAll('.filter-pill');
  const sortSelect = document.getElementById('sort-select');
  const shopSearchInput = document.getElementById('shop-search-input');
  const resultsCount = document.getElementById('results-count');

  if (shopSearchInput && searchQuery) {
    shopSearchInput.value = searchQuery;
  }

  function updateActivePill() {
    filterButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category.toLowerCase() === activeCategory.toLowerCase());
    });
  }

  function renderShop() {
    let list = [...NOIRE_PRODUCTS];

    if (activeCategory !== 'All') {
      list = list.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);

    if (resultsCount) {
      resultsCount.textContent = `Showing ${list.length} fragrance${list.length === 1 ? '' : 's'}`;
    }

    if (list.length === 0) {
      shopGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--cream-muted);padding:40px 0;">No fragrances matched your search. Try another keyword or category.</p>`;
      return;
    }

    shopGrid.innerHTML = list.map(createProductCardHTML).join('');
    bindProductEvents(shopGrid);
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      updateActivePill();
      renderShop();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      renderShop();
    });
  }

  if (shopSearchInput) {
    shopSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderShop();
    });
  }

  updateActivePill();
  renderShop();
}

/* Product Detail Page Controller */
function initProductDetailPage() {
  const container = document.getElementById('product-detail-container');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id')) || 1;
  const product = NOIRE_PRODUCTS.find(p => p.id === id) || NOIRE_PRODUCTS[0];

  container.innerHTML = `
    <div class="product-detail-grid">
      <div class="detail-image-box">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div>
        <span class="section-eyebrow">${product.category} Collection</span>
        <h1 class="section-title" style="margin-bottom:10px;">${product.name}</h1>
        <div class="product-rating" style="margin-bottom:18px;">
          ${'★'.repeat(Math.round(product.rating))} <span>${product.rating} (${product.reviews} verified reviews)</span>
        </div>
        <div class="product-price-row" style="margin-bottom:22px;">
          <span class="price-current" style="font-size:1.8rem;color:var(--gold-primary);">Rs. ${product.price.toLocaleString()}</span>
          <span class="price-original" style="font-size:1.1rem;">Rs. ${product.originalPrice.toLocaleString()}</span>
        </div>
        <p style="color:var(--cream-muted);margin-bottom:24px;">${product.description}</p>
        <div class="detail-meta">
          <div>
            <div class="detail-meta-label">Top Notes</div>
            <div class="detail-meta-val">${product.notes.top}</div>
          </div>
          <div>
            <div class="detail-meta-label">Heart Notes</div>
            <div class="detail-meta-val">${product.notes.heart}</div>
          </div>
          <div>
            <div class="detail-meta-label">Base Notes</div>
            <div class="detail-meta-val">${product.notes.base}</div>
          </div>
        </div>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:24px;">Volume: <strong style="color:var(--cream);">${product.volume}</strong></p>
        <div style="display:flex;gap:14px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="detail-add-cart">Add to Bag</button>
          <button class="btn btn-outline" id="detail-buy-now">Buy Now</button>
          <button class="btn btn-ghost" id="detail-wishlist">${isWishlisted(product.id) ? '♥ Wishlisted' : '♡ Save to Wishlist'}</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('detail-add-cart').addEventListener('click', () => addToCart(product.id, 1));
  document.getElementById('detail-buy-now').addEventListener('click', () => {
    addToCart(product.id, 1);
    window.location.href = 'checkout.html';
  });
  document.getElementById('detail-wishlist').addEventListener('click', (e) => {
    const added = toggleWishlist(product.id);
    e.target.textContent = added ? '♥ Wishlisted' : '♡ Save to Wishlist';
  });
}

/* Cart Page Controller */
function initCartPage() {
  const itemsContainer = document.getElementById('cart-items-container');
  const summaryContainer = document.getElementById('cart-summary-container');
  if (!itemsContainer || !summaryContainer) return;

  function renderCart() {
    const cart = getCart();
    const totals = getCartTotals();

    if (cart.length === 0) {
      itemsContainer.innerHTML = `
        <div class="summary-card" style="text-align:center;padding:50px 24px;">
          <h3 style="font-family:var(--font-display);font-size:1.8rem;margin-bottom:10px;">Your Shopping Bag is Empty</h3>
          <p style="color:var(--cream-muted);margin-bottom:24px;">Discover our signature Parisian fragrances to begin your collection.</p>
          <a href="shop.html" class="btn btn-primary">Explore Collection</a>
        </div>
      `;
      summaryContainer.innerHTML = '';
      return;
    }

    itemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <div class="product-category">${item.category}</div>
          <h3 class="product-title"><a href="product.html?id=${item.id}">${item.name}</a></h3>
          <div style="color:var(--gold-primary);font-weight:600;margin-bottom:10px;">Rs. ${item.price.toLocaleString()}</div>
          <div class="qty-control">
            <button class="qty-btn qty-dec" data-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn qty-inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:600;margin-bottom:12px;">Rs. ${(item.price * item.qty).toLocaleString()}</div>
          <button class="btn btn-ghost btn-sm remove-item-btn" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `).join('');

    summaryContainer.innerHTML = `
      <div class="summary-card">
        <h3 style="font-family:var(--font-display);font-size:1.6rem;margin-bottom:20px;">Order Summary</h3>
        <div class="summary-row"><span>Items (${totals.count})</span><span>Rs. ${totals.subtotal.toLocaleString()}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${totals.shipping === 0 ? 'Complimentary' : '$' + totals.shipping.toFixed(2)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>Rs. ${totals.total.toLocaleString()}</span></div>
        <a href="checkout.html" class="btn btn-primary btn-block" style="margin-top:20px;">Proceed to Checkout</a>
      </div>
    `;

    itemsContainer.querySelectorAll('.qty-dec').forEach(btn => {
      btn.addEventListener('click', () => { updateCartQuantity(btn.dataset.id, -1); renderCart(); });
    });
    itemsContainer.querySelectorAll('.qty-inc').forEach(btn => {
      btn.addEventListener('click', () => { updateCartQuantity(btn.dataset.id, 1); renderCart(); });
    });
    itemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
      btn.addEventListener('click', () => { removeFromCart(btn.dataset.id); renderCart(); });
    });
  }

  renderCart();
}

/* Checkout Page Controller */
function initCheckoutPage() {
  const form = document.getElementById('checkout-form');
  const summaryEl = document.getElementById('checkout-summary');
  if (!form || !summaryEl) return;

  const cart = getCart();
  const totals = getCartTotals();

  if (cart.length === 0) {
    summaryEl.innerHTML = `
      <div class="summary-card">
        <p style="color:var(--cream-muted);margin-bottom:16px;">Your bag is currently empty.</p>
        <a href="shop.html" class="btn btn-primary btn-block">Shop Fragrances</a>
      </div>
    `;
  } else {
    summaryEl.innerHTML = `
      <div class="summary-card">
        <h3 style="font-family:var(--font-display);font-size:1.6rem;margin-bottom:18px;">Your Order</h3>
        ${cart.map(i => `
          <div class="summary-row">
            <span>${i.name} × ${i.qty}</span>
            <span>Rs. ${(i.price * i.qty).toLocaleString()}</span>
          </div>
        `).join('')}
        <div class="summary-row" style="margin-top:14px;"><span>Shipping</span><span>${totals.shipping === 0 ? 'Complimentary' : '$' + totals.shipping.toFixed(2)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>Rs. ${totals.total.toLocaleString()}</span></div>
      </div>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Please add at least one fragrance before checking out.');
      return;
    }

    const fields = ['cust-name', 'cust-email', 'cust-phone', 'cust-address', 'cust-city'];
    let valid = true;
    fields.forEach(id => {
      const input = document.getElementById(id);
      const group = input.closest('.form-group');
      const isOk = input.value.trim().length > 1 && (id !== 'cust-email' || input.value.includes('@'));
      group.classList.toggle('invalid', !isOk);
      if (!isOk) valid = false;
    });

    if (!valid) return;

    const customer = {
      name: document.getElementById('cust-name').value.trim(),
      email: document.getElementById('cust-email').value.trim(),
      phone: document.getElementById('cust-phone').value.trim(),
      address: document.getElementById('cust-address').value.trim(),
      city: document.getElementById('cust-city').value.trim(),
      notes: document.getElementById('cust-notes')?.value.trim() || ''
    };

    const waUrl = buildWhatsAppOrderUrl(customer, cart, totals);
    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartBadge();
    showToast('Order confirmed! Redirecting to WhatsApp concierge...');
    setTimeout(() => {
      window.open(waUrl, '_blank');
      window.location.href = 'index.html';
    }, 900);
  });
}

/* Newsletter Form */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type="email"]');
    if (!email || !email.value.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    showToast('Welcome to EDENROBE Privé. Your 15% privilege code: NOIRE15');
    form.reset();
  });
}

/* Contact Form */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const required = form.querySelectorAll('[required]');
    let valid = true;
    required.forEach(el => {
      const group = el.closest('.form-group');
      const ok = el.value.trim().length > 1;
      if (group) group.classList.toggle('invalid', !ok);
      if (!ok) valid = false;
    });
    if (!valid) return;
    showToast('Thank you. Our Parisian concierge will respond within 24 hours.');
    form.reset();
  });
}
