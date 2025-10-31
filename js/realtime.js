// Realtime client helper (connects to Socket.IO server)
(function(){
  // Create socket after DOM ready
  function initSocket(){
    try {
      const socket = io();
      window.socket = socket;

      socket.on('connect', () => {
        console.info('Realtime socket connected:', socket.id);
      });

      // Initial stock snapshot
      socket.on('stock:initial', (items) => {
        console.info('Received initial stock snapshot', items.length);
      });

      // Handle stock updates (show notification or update UI)
      socket.on('stock:update', (payload) => {
        // payload: { id, inStock, qty }
        console.info('Stock update', payload);
        // Show a small toast notification
        const msg = payload.inStock ? `Back in stock (ID: ${payload.id})` : `Out of stock (ID: ${payload.id})`;
        if (window.showToast) window.showToast(msg, 'info');

        // Optionally update card UI if present
        const card = document.querySelector(`.product-card[data-id="${payload.id}"]`);
        if (card) {
          const badge = card.querySelector('.product-badge');
          if (!payload.inStock) {
            // add overlay
            card.classList.add('out-of-stock');
            if (badge) badge.textContent = 'Out';
          } else {
            card.classList.remove('out-of-stock');
            if (badge && badge.dataset.orig) badge.textContent = badge.dataset.orig;
          }
        }
      });

      // Receive cart sync updates from other clients
      socket.on('cart:sync', (data) => {
        console.info('Cart synced from another client', data);
        if (data && data.cart) {
          // Simple merge: store and update badge
          localStorage.setItem('cart', JSON.stringify(data.cart));
          if (window.updateCartBadge) window.updateCartBadge();
          if (window.showToast) window.showToast('Cart updated on another device', 'info');
        }
      });
    } catch (err) {
      console.warn('Socket.IO not available', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSocket);
  } else {
    initSocket();
  }
})();
