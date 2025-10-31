// Main JavaScript for E-commerce Website

// ==========================================
// State Management
// ==========================================
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentFilters = {
    categories: [],
    brands: [],
    priceMin: 0,
    priceMax: 1000,
    rating: 0,
    availability: [],
    search: ''
};
let currentSort = 'featured';
let currentView = 'grid';

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    updateCartBadge();
    updateWishlistBadge();
    loadProducts();
    setupEventListeners();
    setupFilters();
}

// ==========================================
// Event Listeners
// ==========================================
function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }

    // Sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', handleSort);
    }

    // View toggle
    const viewBtns = document.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
        btn.addEventListener('click', handleViewChange);
    });

    // Mobile filter toggle
    const mobileFilterBtn = document.querySelector('.mobile-filter-toggle');
    if (mobileFilterBtn) {
        mobileFilterBtn.addEventListener('click', toggleMobileFilters);
    }

    // Clear all filters
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}

// ==========================================
// Products Display
// ==========================================
function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    // Filter products
    let filteredProducts = filterProducts(productsData);
    
    // Sort products
    filteredProducts = sortProducts(filteredProducts, currentSort);
    
    // Update results count
    updateResultsCount(filteredProducts.length);
    
    // Display products
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
    
    // Add event listeners to new product cards
    attachProductCardListeners();
}

function createProductCard(product) {
    const isInWishlist = wishlist.some(item => item.id === product.id);
    const discountBadge = product.discount ? `<span class="product-badge sale">-${product.discount}%</span>` : '';
    const newBadge = product.badge === 'new' ? `<span class="product-badge new">New</span>` : '';
    const badge = product.badge === 'sale' ? discountBadge : newBadge;
    
    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(product.rating) 
            ? '<i class="fas fa-star"></i>' 
            : '<i class="far fa-star"></i>';
    }).join('');
    
    const priceHTML = product.originalPrice 
        ? `
            <span class="price-current">$${product.price.toFixed(2)}</span>
            <span class="price-original">$${product.originalPrice.toFixed(2)}</span>
        ` 
        : `<span class="price-current">$${product.price.toFixed(2)}</span>`;
    
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                ${badge}
                <div class="product-actions">
                    <button class="action-btn wishlist-action ${isInWishlist ? 'active' : ''}" 
                            data-id="${product.id}" 
                            aria-label="Add to wishlist">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="action-btn quick-view-btn" 
                            data-id="${product.id}" 
                            aria-label="Quick view">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">${stars}</div>
                    <span class="rating-count">(${product.reviews})</span>
                </div>
                <div class="product-price">
                    ${priceHTML}
                </div>
                <div class="product-footer">
                    <button class="btn-add-cart" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}

function attachProductCardListeners() {
    // Add to cart buttons
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.currentTarget.dataset.id);
            addToCart(productId);
        });
    });
    
    // Wishlist buttons
    document.querySelectorAll('.wishlist-action').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.currentTarget.dataset.id);
            toggleWishlist(productId);
        });
    });
    
    // Quick view buttons
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.currentTarget.dataset.id);
            showQuickView(productId);
        });
    });
}

// ==========================================
// Filtering
// ==========================================
function setupFilters() {
    // Category filters
    document.querySelectorAll('input[name="category"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleCategoryFilter);
    });
    
    // Brand filters
    document.querySelectorAll('input[name="brand"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleBrandFilter);
    });
    
    // Rating filters
    document.querySelectorAll('input[name="rating"]').forEach(radio => {
        radio.addEventListener('change', handleRatingFilter);
    });
    
    // Availability filters
    document.querySelectorAll('input[name="availability"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleAvailabilityFilter);
    });
    
    // Price range
    const priceRange = document.getElementById('priceRange');
    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');
    
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            document.getElementById('priceMax').textContent = e.target.value;
            maxPriceInput.value = e.target.value;
        });
        
        priceRange.addEventListener('change', handlePriceFilter);
    }
    
    if (minPriceInput && maxPriceInput) {
        minPriceInput.addEventListener('change', handlePriceFilter);
        maxPriceInput.addEventListener('change', handlePriceFilter);
    }
    
    // Filter group collapse
    document.querySelectorAll('.filter-title').forEach(title => {
        title.addEventListener('click', () => {
            title.closest('.filter-group').classList.toggle('collapsed');
        });
    });
}

function handleCategoryFilter(e) {
    const category = e.target.value;
    if (e.target.checked) {
        currentFilters.categories.push(category);
    } else {
        currentFilters.categories = currentFilters.categories.filter(c => c !== category);
    }
    applyFilters();
}

function handleBrandFilter(e) {
    const brand = e.target.value;
    if (e.target.checked) {
        currentFilters.brands.push(brand);
    } else {
        currentFilters.brands = currentFilters.brands.filter(b => b !== brand);
    }
    applyFilters();
}

function handleRatingFilter(e) {
    currentFilters.rating = parseInt(e.target.value);
    applyFilters();
}

function handleAvailabilityFilter(e) {
    const availability = e.target.value;
    if (e.target.checked) {
        currentFilters.availability.push(availability);
    } else {
        currentFilters.availability = currentFilters.availability.filter(a => a !== availability);
    }
    applyFilters();
}

function handlePriceFilter() {
    const minPrice = parseInt(document.getElementById('minPrice').value) || 0;
    const maxPrice = parseInt(document.getElementById('maxPrice').value) || 1000;
    
    currentFilters.priceMin = minPrice;
    currentFilters.priceMax = maxPrice;
    
    document.getElementById('priceMin').textContent = minPrice;
    document.getElementById('priceMax').textContent = maxPrice;
    
    applyFilters();
}

function filterProducts(products) {
    return products.filter(product => {
        // Category filter
        if (currentFilters.categories.length > 0 && 
            !currentFilters.categories.includes(product.category)) {
            return false;
        }
        
        // Brand filter
        if (currentFilters.brands.length > 0 && 
            !currentFilters.brands.includes(product.brand)) {
            return false;
        }
        
        // Price filter
        if (product.price < currentFilters.priceMin || 
            product.price > currentFilters.priceMax) {
            return false;
        }
        
        // Rating filter
        if (currentFilters.rating > 0 && 
            product.rating < currentFilters.rating) {
            return false;
        }
        
        // Availability filter
        if (currentFilters.availability.length > 0) {
            if (currentFilters.availability.includes('in-stock') && !product.inStock) {
                return false;
            }
            if (currentFilters.availability.includes('on-sale') && !product.onSale) {
                return false;
            }
        }
        
        // Search filter
        if (currentFilters.search) {
            const searchLower = currentFilters.search.toLowerCase();
            return product.name.toLowerCase().includes(searchLower) ||
                   product.category.toLowerCase().includes(searchLower) ||
                   product.description?.toLowerCase().includes(searchLower);
        }
        
        return true;
    });
}

function applyFilters() {
    loadProducts();
    updateActiveFilters();
}

function updateActiveFilters() {
    const activeFiltersContainer = document.getElementById('activeFilters');
    if (!activeFiltersContainer) return;
    
    const chips = [];
    
    // Category chips
    currentFilters.categories.forEach(category => {
        chips.push(createFilterChip('category', category, category));
    });
    
    // Brand chips
    currentFilters.brands.forEach(brand => {
        chips.push(createFilterChip('brand', brand, brand));
    });
    
    // Price chip
    if (currentFilters.priceMin > 0 || currentFilters.priceMax < 1000) {
        chips.push(createFilterChip('price', 'price', 
            `$${currentFilters.priceMin} - $${currentFilters.priceMax}`));
    }
    
    // Rating chip
    if (currentFilters.rating > 0) {
        chips.push(createFilterChip('rating', 'rating', 
            `${currentFilters.rating}+ stars`));
    }
    
    // Availability chips
    currentFilters.availability.forEach(avail => {
        chips.push(createFilterChip('availability', avail, 
            avail === 'in-stock' ? 'In Stock' : 'On Sale'));
    });
    
    activeFiltersContainer.innerHTML = chips.join('');
    
    // Add remove listeners
    activeFiltersContainer.querySelectorAll('.filter-chip button').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFilter(btn.dataset.type, btn.dataset.value);
        });
    });
}

function createFilterChip(type, value, label) {
    return `
        <div class="filter-chip">
            <span>${label}</span>
            <button data-type="${type}" data-value="${value}" aria-label="Remove filter">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
}

function removeFilter(type, value) {
    switch(type) {
        case 'category':
            currentFilters.categories = currentFilters.categories.filter(c => c !== value);
            document.querySelector(`input[name="category"][value="${value}"]`).checked = false;
            break;
        case 'brand':
            currentFilters.brands = currentFilters.brands.filter(b => b !== value);
            document.querySelector(`input[name="brand"][value="${value}"]`).checked = false;
            break;
        case 'price':
            currentFilters.priceMin = 0;
            currentFilters.priceMax = 1000;
            document.getElementById('minPrice').value = 0;
            document.getElementById('maxPrice').value = 1000;
            document.getElementById('priceRange').value = 1000;
            break;
        case 'rating':
            currentFilters.rating = 0;
            document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
            break;
        case 'availability':
            currentFilters.availability = currentFilters.availability.filter(a => a !== value);
            document.querySelector(`input[name="availability"][value="${value}"]`).checked = false;
            break;
    }
    applyFilters();
}

function clearAllFilters() {
    currentFilters = {
        categories: [],
        brands: [],
        priceMin: 0,
        priceMax: 1000,
        rating: 0,
        availability: [],
        search: ''
    };
    
    // Reset form inputs
    document.querySelectorAll('.filter-checkbox input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.querySelectorAll('.filter-checkbox input[type="radio"]').forEach(r => r.checked = false);
    document.getElementById('minPrice').value = 0;
    document.getElementById('maxPrice').value = 1000;
    document.getElementById('priceRange').value = 1000;
    document.getElementById('priceMin').textContent = 0;
    document.getElementById('priceMax').textContent = 1000;
    
    if (document.getElementById('searchInput')) {
        document.getElementById('searchInput').value = '';
    }
    
    applyFilters();
}

// ==========================================
// Sorting
// ==========================================
function handleSort(e) {
    currentSort = e.target.value;
    loadProducts();
}

function sortProducts(products, sortType) {
    const sorted = [...products];
    
    switch(sortType) {
        case 'price-low':
            return sorted.sort((a, b) => a.price - b.price);
        case 'price-high':
            return sorted.sort((a, b) => b.price - a.price);
        case 'rating':
            return sorted.sort((a, b) => b.rating - a.rating);
        case 'newest':
            return sorted.sort((a, b) => b.id - a.id);
        case 'popular':
            return sorted.sort((a, b) => b.reviews - a.reviews);
        case 'featured':
        default:
            return sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
}

// ==========================================
// Search
// ==========================================
function handleSearch(e) {
    currentFilters.search = e.target.value;
    applyFilters();
}

// ==========================================
// View Toggle
// ==========================================
function handleViewChange(e) {
    const view = e.currentTarget.dataset.view;
    currentView = view;
    
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    const productsGrid = document.getElementById('productsGrid');
    if (view === 'list') {
        productsGrid.classList.add('list-view');
    } else {
        productsGrid.classList.remove('list-view');
    }
}

// ==========================================
// Cart Functions
// ==========================================
function addToCart(productId) {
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
    updateCartBadge();
    showToast('Item added to cart!', 'success');
    // Emit realtime cart update if socket is connected
    if (window.socket && window.socket.connected) {
        try { window.socket.emit('cart:update', { cart }); } catch (e) { console.warn(e); }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartBadge() {
    const badge = document.getElementById('cartCount');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
    }
}

// ==========================================
// Wishlist Functions
// ==========================================
function toggleWishlist(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    const index = wishlist.findIndex(item => item.id === productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showToast('Removed from wishlist', 'info');
    } else {
        wishlist.push(product);
        showToast('Added to wishlist!', 'success');
    }
    
    saveWishlist();
    updateWishlistBadge();
    
    // Update button state
    const btn = document.querySelector(`.wishlist-action[data-id="${productId}"]`);
    if (btn) {
        btn.classList.toggle('active');
    }
}

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function updateWishlistBadge() {
    const badge = document.getElementById('wishlistCount');
    if (badge) {
        badge.textContent = wishlist.length;
    }
}

// ==========================================
// Quick View Modal
// ==========================================
function showQuickView(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    const modal = document.getElementById('quickViewModal');
    const modalBody = modal.querySelector('.quick-view-body');
    
    const stars = Array(5).fill(0).map((_, i) => {
        return i < Math.floor(product.rating) 
            ? '<i class="fas fa-star"></i>' 
            : '<i class="far fa-star"></i>';
    }).join('');
    
    modalBody.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; padding: 2rem;">
            <div>
                <img src="${product.image}" alt="${product.name}" style="width: 100%; border-radius: 0.75rem;">
            </div>
            <div>
                <span style="font-size: 0.875rem; color: var(--text-light); text-transform: uppercase;">
                    ${product.category}
                </span>
                <h2 style="font-size: 1.75rem; margin: 0.5rem 0;">${product.name}</h2>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin: 1rem 0;">
                    <div style="color: var(--accent-color);">${stars}</div>
                    <span style="color: var(--text-secondary);">${product.rating} (${product.reviews} reviews)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem; margin: 1.5rem 0;">
                    <span style="font-size: 2rem; font-weight: 700; color: var(--primary-color);">
                        $${product.price.toFixed(2)}
                    </span>
                    ${product.originalPrice ? `
                        <span style="font-size: 1.25rem; color: var(--text-light); text-decoration: line-through;">
                            $${product.originalPrice.toFixed(2)}
                        </span>
                    ` : ''}
                </div>
                <p style="color: var(--text-secondary); margin: 1.5rem 0;">
                    ${product.description}
                </p>
                <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                    <button onclick="addToCart(${product.id}); closeModal();" 
                            class="btn btn-primary" style="flex: 1;">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button onclick="toggleWishlist(${product.id})" 
                            class="btn btn-outline">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Close modal handlers
    const closeBtn = modal.querySelector('.modal-close');
    const overlay = modal.querySelector('.modal-overlay');
    
    closeBtn.onclick = () => modal.classList.remove('active');
    overlay.onclick = () => modal.classList.remove('active');
}

function closeModal() {
    document.getElementById('quickViewModal').classList.remove('active');
}

// ==========================================
// UI Functions
// ==========================================
function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        resultsCount.textContent = count;
    }
}

function toggleMobileFilters() {
    const sidebar = document.querySelector('.filters-sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        
        // Set icon based on type
        const icon = toast.querySelector('i');
        icon.className = type === 'success' 
            ? 'fas fa-check-circle' 
            : type === 'error' 
            ? 'fas fa-exclamation-circle' 
            : 'fas fa-info-circle';
        
        // Set color based on type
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

// ==========================================
// Utility Functions
// ==========================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==========================================
// Smooth Scroll
// ==========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
