# ShopEase – Simple E-commerce Store

A beginner-friendly full-stack e-commerce demo built with HTML, CSS, JavaScript, Node.js, and Express.

## Features
- Responsive storefront and product cards
- Product search
- Add-to-cart and quantity controls
- Live cart total
- Backend API to fetch products
- Demo checkout API that validates and stores orders in `data/orders.json`
- No payment gateway; checkout is for demonstration only

## Requirements
- Node.js 18 or later
- npm (included with Node.js)

## Run locally
1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open http://localhost:3000 in your browser.

## API endpoints
- `GET /api/health` – server health check
- `GET /api/products` – list products
- `POST /api/orders` – validate and save a demo order

Example request body for `POST /api/orders`:
```json
{
  "customerName": "Sample User",
  "email": "sample@example.com",
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

## Project structure
```text
simple-ecommerce-store/
├── data/
│   ├── orders.json
│   └── products.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── package.json
├── server.js
└── README.md
```

## Important
This is an educational internship project prototype. It does not process real payments, authenticate users, or provide production-grade security. For deployment, use a host that supports Node.js and persistent storage, or replace JSON-file storage with a managed database.
