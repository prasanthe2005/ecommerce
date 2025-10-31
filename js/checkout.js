// Checkout Page JavaScript

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orderTotals = JSON.parse(localStorage.getItem('orderTotals')) || {};
let currentStep = 1;
let shippingMethod = 'standard';
let customerInfo = {};
let shippingInfo = {};
let paymentInfo = {};

document.addEventListener('DOMContentLoaded', () => {
    initializeCheckout();
});

function initializeCheckout() {
    // Redirect if cart is empty
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    displayCheckoutItems();
    updateCheckoutSummary();
    setupCheckoutEventListeners();
}

function setupCheckoutEventListeners() {
    // Step navigation buttons
    const continueToShipping = document.getElementById('continueToShipping');
    if (continueToShipping) {
        continueToShipping.addEventListener('click', () => {
            if (validateCustomerForm()) {
                goToStep(2);
            }
        });
    }

    const backToCustomer = document.getElementById('backToCustomer');
    if (backToCustomer) {
        backToCustomer.addEventListener('click', () => goToStep(1));
    }

    const continueToPayment = document.getElementById('continueToPayment');
    if (continueToPayment) {
        continueToPayment.addEventListener('click', () => {
            if (validateShippingForm()) {
                goToStep(3);
            }
        });
    }

    const backToShipping = document.getElementById('backToShipping');
    if (backToShipping) {
        backToShipping.addEventListener('click', () => goToStep(2));
    }

    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }

    // Shipping method change
    document.querySelectorAll('input[name="shippingMethod"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            shippingMethod = e.target.value;
            updateShippingCost();
        });
    });

    // Payment method toggle
    document.querySelectorAll('input[name="paymentType"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const cardPayment = document.getElementById('cardPayment');
            const paypalPayment = document.getElementById('paypalPayment');
            
            if (e.target.value === 'card') {
                cardPayment.style.display = 'block';
                paypalPayment.style.display = 'none';
            } else {
                cardPayment.style.display = 'none';
                paypalPayment.style.display = 'block';
            }
        });
    });

    // Card number formatting
    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', formatCardNumber);
    }

    // Expiry date formatting
    const expiryDate = document.getElementById('expiryDate');
    if (expiryDate) {
        expiryDate.addEventListener('input', formatExpiryDate);
    }

    // CVV validation
    const cvv = document.getElementById('cvv');
    if (cvv) {
        cvv.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
}

function displayCheckoutItems() {
    const checkoutItems = document.getElementById('checkoutItems');
    if (!checkoutItems) return;

    checkoutItems.innerHTML = cart.map(item => `
        <div class="summary-item">
            <div class="summary-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="summary-item-details">
                <div class="summary-item-name">${item.name}</div>
                <div class="summary-item-qty">Qty: ${item.quantity}</div>
            </div>
            <div class="summary-item-price">
                $${(item.price * item.quantity).toFixed(2)}
            </div>
        </div>
    `).join('');
}

function updateCheckoutSummary() {
    const subtotal = orderTotals.subtotal || 0;
    const shipping = shippingRates[shippingMethod] || 5.99;
    const discount = orderTotals.discount || 0;
    const tax = (subtotal - discount + shipping) * 0.1;
    const total = subtotal + shipping - discount + tax;

    updateElement('checkoutSubtotal', `$${subtotal.toFixed(2)}`);
    updateElement('checkoutShipping', `$${shipping.toFixed(2)}`);
    updateElement('checkoutTax', `$${tax.toFixed(2)}`);
    updateElement('checkoutTotal', `$${total.toFixed(2)}`);
}

function updateShippingCost() {
    const shipping = shippingRates[shippingMethod] || 5.99;
    updateElement('checkoutShipping', `$${shipping.toFixed(2)}`);
    
    // Recalculate total
    const subtotal = orderTotals.subtotal || 0;
    const discount = orderTotals.discount || 0;
    const tax = (subtotal - discount + shipping) * 0.1;
    const total = subtotal + shipping - discount + tax;
    
    updateElement('checkoutTotal', `$${total.toFixed(2)}`);
}

function goToStep(step) {
    // Hide all steps
    for (let i = 1; i <= 4; i++) {
        const stepElement = document.getElementById(`step${i}`);
        if (stepElement) {
            stepElement.style.display = 'none';
        }
    }

    // Show current step
    const currentStepElement = document.getElementById(`step${step}`);
    if (currentStepElement) {
        currentStepElement.style.display = 'block';
    }

    // Update progress indicators
    document.querySelectorAll('.progress-step').forEach((el, index) => {
        el.classList.remove('active', 'completed');
        if (index + 1 < step) {
            el.classList.add('completed');
        } else if (index + 1 === step) {
            el.classList.add('active');
        }
    });

    currentStep = step;
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateCustomerForm() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();

    let isValid = true;

    if (!firstName) {
        showFieldError('firstName', 'First name is required');
        isValid = false;
    } else {
        clearFieldError('firstName');
    }

    if (!lastName) {
        showFieldError('lastName', 'Last name is required');
        isValid = false;
    } else {
        clearFieldError('lastName');
    }

    if (!email || !isValidEmail(email)) {
        showFieldError('email', 'Valid email is required');
        isValid = false;
    } else {
        clearFieldError('email');
    }

    if (!phone || !isValidPhone(phone)) {
        showFieldError('phone', 'Valid phone number is required');
        isValid = false;
    } else {
        clearFieldError('phone');
    }

    if (isValid) {
        customerInfo = { firstName, lastName, email, phone };
    }

    return isValid;
}

function validateShippingForm() {
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const zipCode = document.getElementById('zipCode').value.trim();
    const country = document.getElementById('country').value;

    let isValid = true;

    if (!address) {
        showFieldError('address', 'Address is required');
        isValid = false;
    } else {
        clearFieldError('address');
    }

    if (!city) {
        showFieldError('city', 'City is required');
        isValid = false;
    } else {
        clearFieldError('city');
    }

    if (!state) {
        showFieldError('state', 'State is required');
        isValid = false;
    } else {
        clearFieldError('state');
    }

    if (!zipCode) {
        showFieldError('zipCode', 'ZIP code is required');
        isValid = false;
    } else {
        clearFieldError('zipCode');
    }

    if (!country) {
        showFieldError('country', 'Country is required');
        isValid = false;
    } else {
        clearFieldError('country');
    }

    if (isValid) {
        shippingInfo = {
            address,
            apartment: document.getElementById('apartment').value.trim(),
            city,
            state,
            zipCode,
            country
        };
    }

    return isValid;
}

function validatePaymentForm() {
    const paymentType = document.querySelector('input[name="paymentType"]:checked').value;

    if (paymentType === 'paypal') {
        return true; // PayPal validation would happen on their end
    }

    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const cardName = document.getElementById('cardName').value.trim();
    const expiryDate = document.getElementById('expiryDate').value.trim();
    const cvv = document.getElementById('cvv').value.trim();

    let isValid = true;

    if (!cardNumber || cardNumber.length < 13) {
        showFieldError('cardNumber', 'Valid card number is required');
        isValid = false;
    } else {
        clearFieldError('cardNumber');
    }

    if (!cardName) {
        showFieldError('cardName', 'Cardholder name is required');
        isValid = false;
    } else {
        clearFieldError('cardName');
    }

    if (!expiryDate || !isValidExpiry(expiryDate)) {
        showFieldError('expiryDate', 'Valid expiry date is required');
        isValid = false;
    } else {
        clearFieldError('expiryDate');
    }

    if (!cvv || cvv.length < 3) {
        showFieldError('cvv', 'Valid CVV is required');
        isValid = false;
    } else {
        clearFieldError('cvv');
    }

    if (isValid) {
        paymentInfo = {
            type: paymentType,
            cardNumber: '****' + cardNumber.slice(-4),
            cardName,
            expiryDate
        };
    }

    return isValid;
}

function placeOrder() {
    if (!validatePaymentForm()) {
        return;
    }

    // Show loading state
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const originalText = placeOrderBtn.innerHTML;
    placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    placeOrderBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Generate order number
        const orderNumber = '#ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        // Calculate delivery date (7 days from now)
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 7);
        const formattedDate = deliveryDate.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });

        // Update confirmation details
        updateElement('orderNumber', orderNumber);
        updateElement('deliveryDate', formattedDate);
        updateElement('confirmEmail', customerInfo.email);

        // Clear cart
        localStorage.removeItem('cart');
        localStorage.removeItem('orderTotals');
        localStorage.removeItem('appliedPromo');

        // Show confirmation
        goToStep(4);

        placeOrderBtn.innerHTML = originalText;
        placeOrderBtn.disabled = false;
    }, 2000);
}

// Validation helpers
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    return /^\d{10}$|^\(\d{3}\)\s?\d{3}-\d{4}$/.test(phone.replace(/\s/g, ''));
}

function isValidExpiry(expiry) {
    if (!/^\d{2}\/\d{2}$/.test(expiry)) return false;
    
    const [month, year] = expiry.split('/').map(n => parseInt(n));
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    
    if (month < 1 || month > 12) return false;
    if (year < currentYear) return false;
    if (year === currentYear && month < currentMonth) return false;
    
    return true;
}

// Form formatting
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '');
    value = value.replace(/\D/g, '');
    
    let formattedValue = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formattedValue += ' ';
        }
        formattedValue += value[i];
    }
    
    e.target.value = formattedValue.slice(0, 19); // Max 16 digits + 3 spaces
}

function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    
    e.target.value = value;
}

// Error handling
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    field.classList.add('error');
    const errorSpan = field.parentElement.querySelector('.error-message');
    if (errorSpan) {
        errorSpan.textContent = message;
        errorSpan.style.display = 'block';
    }
}

function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    field.classList.remove('error');
    const errorSpan = field.parentElement.querySelector('.error-message');
    if (errorSpan) {
        errorSpan.textContent = '';
        errorSpan.style.display = 'none';
    }
}

// Utility functions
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
