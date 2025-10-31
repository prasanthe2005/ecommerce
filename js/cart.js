// Cart Page JavaScript

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let appliedPromo = null;

document.addEventListener('DOMContentLoaded', () => {
    initializeCartPage();
});

function initializeCartPage() {
    updateCartBadge();
    displayCartItems();
    calculateTotals();
    loadRecommendations();
    setupCartEventListeners();
}

function setupCartEventListeners() {
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

    const updateCartBtn = document.getElementById('updateCartBtn');
    if (updateCartBtn) {
        updateCartBtn.addEventListener('click', () => {
            showToast('Cart updated successfully!', 'success');
        });
    }

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast('Your cart is empty!', 'error');
                return;
            }
            window.location.href = 'checkout.html';
        });
    }

    const applyPromoBtn = document.getElementById('applyPromoBtn');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', applyPromoCode);
    }

    // Allow Enter key to apply promo
    const promoInput = document.getElementById('promoInput');
    if (promoInput) {
        promoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                applyPromoCode();
            }
        });
    }
}

function displayCartItems() {
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const emptyCart = document.getElementById('emptyCart');
    const cartItemCount = document.getElementById('cartItemCount');

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartItemCount) cartItemCount.textContent = '0';
        
        // Hide cart actions and summary when cart is empty
        const cartActions = document.querySelector('.cart-actions');
        const cartSummary = document.querySelector('.cart-summary');
        if (cartActions) cartActions.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'none';
        
        return;
    }

    if (emptyCart) emptyCart.style.display = 'none';
    cartItemsContainer.style.display = 'block';
    if (cartItemCount) cartItemCount.textContent = cart.length;

    cartItemsContainer.innerHTML = cart.map(item => createCartItemHTML(item)).join('');

    // Attach event listeners
    attachCartItemListeners();
}

function createCartItemHTML(item) {
    return `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-name">${item.name}</h3>
                <p class="cart-item-category">${item.category}</p>
                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                <div class="quantity-controls">
                    <button class="quantity-btn decrease-qty" data-id="${item.id}" aria-label="Decrease quantity">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn increase-qty" data-id="${item.id}" aria-label="Increase quantity">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="cart-item-total">
                <p style="font-size: 1.25rem; font-weight: 700; color: var(--primary-color);">
                    $${(item.price * item.quantity).toFixed(2)}
                </p>
                <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
}

function attachCartItemListeners() {
    // Increase quantity
    document.querySelectorAll('.increase-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            updateQuantity(id, 1);
        });
    });

    // Decrease quantity
    document.querySelectorAll('.decrease-qty').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            updateQuantity(id, -1);
        });
    });

    // Remove item
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            removeFromCart(id);
        });
    });
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
    displayCartItems();
    calculateTotals();
    updateCartBadge();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    displayCartItems();
    calculateTotals();
    updateCartBadge();
    showToast('Item removed from cart', 'info');
}

function clearCart() {
    if (cart.length === 0) return;

    if (confirm('Are you sure you want to clear your cart?')) {
        cart = [];
        saveCart();
        displayCartItems();
        calculateTotals();
        updateCartBadge();
        appliedPromo = null;
        showToast('Cart cleared', 'info');
    }
}

function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let shipping = subtotal > 50 ? 0 : 5.99;
    let discount = 0;

    // Apply promo code discount
    if (appliedPromo) {
        if (appliedPromo.type === 'percentage') {
            discount = subtotal * (appliedPromo.discount / 100);
        } else if (appliedPromo.type === 'free-shipping') {
            shipping = 0;
        }
    }

    const tax = (subtotal - discount) * 0.1; // 10% tax
    const total = subtotal + shipping - discount + tax;

    // Update UI
    updateElement('subtotal', `$${subtotal.toFixed(2)}`);
    updateElement('shipping', shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`);
    updateElement('discount', discount > 0 ? `-$${discount.toFixed(2)}` : '$0.00');
    updateElement('tax', `$${tax.toFixed(2)}`);
    updateElement('total', `$${total.toFixed(2)}`);

    // Save totals to localStorage for checkout
    localStorage.setItem('orderTotals', JSON.stringify({
        subtotal,
        shipping,
        discount,
        tax,
        total
    }));
}

function applyPromoCode() {
    const promoInput = document.getElementById('promoInput');
    const promoMessage = document.getElementById('promoMessage');
    const code = promoInput.value.trim().toUpperCase();

    if (!code) {
        showPromoMessage('Please enter a promo code', 'error');
        return;
    }

    if (promoCodes[code]) {
        appliedPromo = promoCodes[code];
        localStorage.setItem('appliedPromo', JSON.stringify(appliedPromo));
        calculateTotals();
        
        if (appliedPromo.type === 'percentage') {
            showPromoMessage(`Promo code applied! ${appliedPromo.discount}% discount`, 'success');
        } else {
            showPromoMessage('Promo code applied! Free shipping', 'success');
        }
        
        promoInput.value = '';
        showToast('Promo code applied!', 'success');
    } else {
        showPromoMessage('Invalid promo code', 'error');
    }
}

function showPromoMessage(message, type) {
    const promoMessage = document.getElementById('promoMessage');
    if (promoMessage) {
        promoMessage.textContent = message;
        promoMessage.className = `promo-message ${type}`;
        promoMessage.style.display = 'block';

        setTimeout(() => {
            promoMessage.style.display = 'none';
        }, 5000);
    }
}

function loadRecommendations() {
    const recommendationsGrid = document.getElementById('recommendationsGrid');
    if (!recommendationsGrid || !productsData) return;

    // Get random products for recommendations
    const recommendations = productsData
        .filter(p => !cart.some(item => item.id === p.id))
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);

    recommendationsGrid.innerHTML = recommendations.map(product => {
        const stars = Array(5).fill(0).map((_, i) => {
            return i < Math.floor(product.rating) 
                ? '<i class="fas fa-star"></i>' 
                : '<i class="far fa-star"></i>';
        }).join('');

        return `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-rating">
                        <div class="stars">${stars}</div>
                        <span class="rating-count">(${product.reviews})</span>
                    </div>
                    <div class="product-price">
                        <span class="price-current">$${product.price.toFixed(2)}</span>
                    </div>
                    <div class="product-footer">
                        <button class="btn-add-cart" onclick="addToCartAndRefresh(${product.id})">
                            <i class="fas fa-shopping-cart"></i>
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function addToCartAndRefresh(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    displayCartItems();
    calculateTotals();
    updateCartBadge();
    loadRecommendations();
    showToast('Item added to cart!', 'success');
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    // Emit realtime cart update when saving cart
    if (window.socket && window.socket.connected) {
        try { window.socket.emit('cart:update', { cart }); } catch (e) { console.warn(e); }
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartCount');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
    }
}

function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        
        const icon = toast.querySelector('i');
        icon.className = type === 'success' 
            ? 'fas fa-check-circle' 
            : type === 'error' 
            ? 'fas fa-exclamation-circle' 
            : 'fas fa-info-circle';
        
        toast.style.background = type === 'success' 
            ? 'var(--success-color)' 
            : type === 'error' 
            ? 'var(--danger-color)' 
            : 'var(--primary-color)';
        
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Load applied promo from previous session
const savedPromo = localStorage.getItem('appliedPromo');
if (savedPromo) {
    appliedPromo = JSON.parse(savedPromo);
}
