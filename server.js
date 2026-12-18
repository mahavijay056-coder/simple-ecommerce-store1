const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.error("Could not read data file:", error);
    return fallback;
  }
}

function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

app.get("/api/products", (req, res) => {
  res.json(readJson(PRODUCTS_FILE, []));
});

app.post("/api/orders", (req, res) => {
  const { customerName, email, items } = req.body;
  if (!customerName || !email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Please provide your name, email, and at least one item." });
  }

  const products = readJson(PRODUCTS_FILE, []);
  const orderItems = [];
  let total = 0;

  for (const item of items) {
    const product = products.find(p => p.id === Number(item.productId));
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ message: "One of the cart items is invalid." });
    }
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity
    });
    total += product.price * quantity;
  }

  const orders = readJson(ORDERS_FILE, []);
  const order = {
    id: Date.now(),
    customerName: String(customerName).trim(),
    email: String(email).trim(),
    items: orderItems,
    total,
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  writeJson(ORDERS_FILE, orders);

  res.status(201).json({
    message: "Order placed successfully! This is a demo checkout; no payment was collected.",
    orderId: order.id,
    total: order.total
  });
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Simple E-commerce Store running at http://localhost:${PORT}`);
});
