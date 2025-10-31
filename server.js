const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static site files
app.use(express.static(path.join(__dirname)));

// Simple in-memory stock simulation for demo purposes
const PRODUCTS_COUNT = 24; // matches products-data sample
const productsStock = {};
for (let i = 1; i <= PRODUCTS_COUNT; i++) {
  productsStock[i] = {
    id: i,
    inStock: true,
    qty: Math.floor(Math.random() * 20) + 1
  };
}

io.on('connection', (socket) => {
  console.log('Client connected', socket.id);

  // Send initial stock snapshot
  socket.emit('stock:initial', Object.values(productsStock));

  // Relay cart updates to other clients (simple broadcast)
  socket.on('cart:update', (data) => {
    // Broadcast to all other clients
    socket.broadcast.emit('cart:sync', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected', socket.id);
  });
});

// Periodically simulate stock changes and notify clients
setInterval(() => {
  const id = Math.floor(Math.random() * PRODUCTS_COUNT) + 1;
  const stock = productsStock[id];
  // Randomly toggle availability or decrease qty
  if (Math.random() > 0.6) {
    stock.inStock = !stock.inStock;
    if (stock.inStock) stock.qty = Math.floor(Math.random() * 20) + 1;
  } else {
    stock.qty = Math.max(0, stock.qty - Math.floor(Math.random() * 3));
    stock.inStock = stock.qty > 0;
  }

  io.emit('stock:update', { id: stock.id, inStock: stock.inStock, qty: stock.qty });
}, 15000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Realtime dev server running on http://localhost:${PORT}`);
});
