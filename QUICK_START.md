# 🚀 Quick Start Guide

## Welcome to ShopHub!

This guide will help you get started with the e-commerce platform quickly.

## 📁 File Overview

### HTML Files
- **index.html** - Main homepage with product listing
- **cart.html** - Shopping cart management
- **checkout.html** - Multi-step checkout process

### CSS Files
- **css/styles.css** - All styling and animations

### JavaScript Files
- **js/products-data.js** - Product catalog and data
- **js/main.js** - Homepage functionality
- **js/cart.js** - Cart page logic
- **js/checkout.js** - Checkout process

## 🎮 How to Use

### 1. Browse Products
- Open `index.html` in your browser
- Scroll to see all available products
- Use the search bar to find specific items

### 2. Filter Products
**Available Filters:**
- **Category**: Electronics, Fashion, Home, Sports, Books
- **Price Range**: Adjust min/max price using slider
- **Rating**: Filter by minimum star rating
- **Brand**: Select specific brands
- **Availability**: In Stock, On Sale

**How to Filter:**
1. Click on checkboxes in the left sidebar
2. Products update automatically
3. Active filters appear as chips above products
4. Click "Clear All" to reset filters

### 3. Sort Products
Choose from dropdown menu:
- Featured (default)
- Price: Low to High
- Price: High to Low
- Highest Rated
- Newest First
- Most Popular

### 4. View Options
Toggle between:
- **Grid View** (default) - Card layout
- **List View** - Expanded horizontal layout

### 5. Product Actions

#### Add to Cart
1. Click "Add to Cart" button on any product
2. Green notification confirms addition
3. Cart badge updates with item count

#### Wishlist
1. Click heart icon on product card
2. Heart turns red when added
3. Wishlist badge shows count

#### Quick View
1. Hover over product card
2. Click eye icon
3. Modal opens with product details
4. Add to cart or wishlist from modal

### 6. Shopping Cart

**Navigate to Cart:**
- Click cart icon in header
- Or go to `cart.html`

**Cart Features:**
- Adjust quantity with +/- buttons
- Remove items with trash icon
- See real-time price updates
- Apply promo codes
- View recommended products

**Promo Codes to Try:**
- `SAVE10` - 10% discount
- `SAVE20` - 20% discount
- `WELCOME` - 15% discount
- `FREESHIP` - Free shipping

### 7. Checkout Process

**Step 1: Customer Information**
- Enter your name
- Provide email address
- Add phone number
- Click "Continue to Shipping"

**Step 2: Shipping Information**
- Enter delivery address
- Select country
- Choose shipping method:
  - Standard (5-7 days) - $5.99
  - Express (2-3 days) - $12.99
  - Overnight (1 day) - $24.99

**Step 3: Payment Information**
- Choose payment method
- For Card Payment:
  - Enter card number (auto-formatted)
  - Cardholder name
  - Expiry date (MM/YY)
  - CVV code
- Click "Place Order"

**Step 4: Confirmation**
- View order number
- See estimated delivery
- Print receipt option
- Continue shopping

## 🎨 Customization Tips

### Change Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #2563eb;  /* Main brand color */
    --secondary-color: #10b981; /* Success color */
    --accent-color: #f59e0b;    /* Highlight color */
}
```

### Add Products
Edit `js/products-data.js`:
```javascript
{
    id: 25,
    name: "Your Product",
    category: "electronics",
    brand: "yourbrand",
    price: 99.99,
    rating: 4.5,
    reviews: 100,
    image: "your-image-url",
    inStock: true,
    description: "Product description"
}
```

### Modify Promo Codes
In `js/products-data.js`:
```javascript
const promoCodes = {
    'YOURCODE': { discount: 15, type: 'percentage' }
};
```

## 📱 Mobile Testing

### Chrome DevTools
1. Press F12
2. Click device toolbar icon
3. Select device or enter custom dimensions
4. Test responsive behavior

### Breakpoints
- Desktop: 1280px+
- Tablet: 768px - 1024px
- Mobile: 480px - 768px
- Small: < 480px

## 🐛 Troubleshooting

### Products Not Showing
- Check JavaScript console for errors
- Ensure all JS files are loaded
- Verify `productsData` array in products-data.js

### Cart Not Saving
- Check if localStorage is enabled
- Clear browser cache
- Try different browser

### Filters Not Working
- Verify checkbox values match product properties
- Check console for JavaScript errors
- Refresh page and try again

### Images Not Loading
- Check image URLs in products-data.js
- Ensure internet connection
- Replace with local images if needed

## 💡 Tips & Tricks

### Performance
- Images are lazy-loaded automatically
- Search is debounced (300ms delay)
- Cart data persists in localStorage

### Keyboard Shortcuts
- Enter key submits forms
- Esc closes modals (future enhancement)
- Tab navigation works throughout

### Best Practices
- Always validate forms before submission
- Clear console errors before deployment
- Test on multiple browsers
- Check mobile responsiveness

## 🔍 Feature Testing Checklist

- [ ] Add 3+ products to cart
- [ ] Apply a promo code
- [ ] Filter by 2+ categories
- [ ] Sort products different ways
- [ ] Toggle grid/list view
- [ ] Add items to wishlist
- [ ] Use quick view modal
- [ ] Update cart quantities
- [ ] Complete full checkout
- [ ] Test on mobile device

## 📚 Additional Resources

### Documentation
- See `README.md` for full documentation
- Check inline comments in code
- Review CSS for styling details

### External Resources
- [MDN Web Docs](https://developer.mozilla.org)
- [CSS Tricks](https://css-tricks.com)
- [JavaScript.info](https://javascript.info)

## 🎓 Learning Path

**Beginner Level:**
1. Understand HTML structure
2. Study CSS styling
3. Review JavaScript basics

**Intermediate Level:**
1. Analyze filtering logic
2. Understand event handling
3. Study localStorage usage

**Advanced Level:**
1. Optimize performance
2. Add new features
3. Integrate backend API

## 🤝 Need Help?

### Common Questions

**Q: How do I add more products?**
A: Edit `js/products-data.js` and add objects to the `productsData` array.

**Q: Can I change the design?**
A: Yes! Modify `css/styles.css` to customize colors, fonts, and layouts.

**Q: How do I deploy this?**
A: Upload all files to a web host or use GitHub Pages for free hosting.

**Q: Does this work without internet?**
A: Core functionality works offline, but external resources (fonts, Font Awesome) require internet.

## 🎉 Have Fun!

Explore the features, customize the design, and make it your own. Happy coding!

---

**Need more help?** Check the full README.md or open an issue on GitHub.
