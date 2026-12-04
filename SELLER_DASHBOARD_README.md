# NxtTrendz Seller Dashboard

This update adds the first seller-dashboard milestone to the existing Django + React project.

## Features added

- Seller-only navigation link, based on the authenticated profile.
- `GET /api/seller/products/` — returns only the logged-in seller's products, with search and pagination.
- `POST /api/products/` — creates a product and assigns its seller from the JWT user.
- `GET/PATCH/DELETE /api/products/<id>/` — product detail, update and delete; write operations are restricted to the owning seller.
- `GET /api/seller/summary/` — returns the seller's product count.
- React dashboard with product search, pagination, add/edit form, delete confirmation and product count.
- CORS allows the Vite development origin `http://localhost:5173`.

## Run locally

### Backend

```powershell
cd backend
py -m pip install -r requirements.txt
py manage.py migrate
py manage.py runserver
```

### Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Register a new account and choose **Seller** as the account type, then log in. The Seller Dashboard link appears in the navigation.

## Current scope / next milestone

The uploaded project contains Product, User and Cart models, but no Order or OrderItem model. Therefore this update implements the My Products CRUD dashboard and product-count summary. Revenue, order counts, checkout, My Orders and order-status charts are intentionally not fabricated; they need the Orders data model and APIs first.
