# NxtTrendz – E-commerce Application

NxtTrendz is a full-stack e-commerce application with a customer shopping experience and a seller dashboard for managing products.

## Features

### Customer
- Browse available products.
- View product details.
- Filter and explore products.
- Add products to the cart and manage cart items.
- Register and log in.

### Seller
- Access a protected Seller Dashboard.
- View seller-owned products.
- View a summary of product counts.
- Manage products through seller-specific backend endpoints.
- Use paginated product listings.

### Security and API
- Backend APIs are built with Django.
- Seller-specific product access is restricted to the authenticated seller.
- Protected frontend routes keep seller dashboard pages behind authentication.

## Technology Stack

- **Frontend:** React, Vite, JavaScript, CSS
- **Backend:** Python, Django, Django REST Framework
- **Database:** SQLite (development configuration)
- **Version control:** Git and GitHub

## Project Structure

```text
nxttrendz/
├── backend/
│   ├── myproject/
│   ├── products/
│   └── users/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   └── SellerDashboard/
│       └── context/
├── SELLER_DASHBOARD_README.md
└── README.md
```

## Getting Started

### Prerequisites

Install:
- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/leelabokka/nxttrendz.git
cd nxttrendz
```

### 2. Start the backend

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source venv/bin/activate
```

Install dependencies and run database migrations:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The Django development server normally starts at `http://127.0.0.1:8000/`.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

## Seller Dashboard

Sign in with a seller account and open the Seller Dashboard from the application navigation. The dashboard displays seller-specific product information and summary counts.

For additional details about the seller dashboard implementation and its APIs, see [SELLER_DASHBOARD_README.md](./SELLER_DASHBOARD_README.md).

## Development Notes

- Keep backend and frontend running in separate terminals.
- Do not commit local environment files, virtual environments, database files, or `node_modules`.
- Configure environment-specific values locally where required.
- Use a seller account to verify seller-only dashboard functionality.

## Future Improvements

- Add order and sales analytics when order-management data is available.
- Add automated backend and frontend tests.
- Improve deployment configuration and production environment settings.

## Author

**Leela Bokka**

- GitHub: [leelabokka](https://github.com/leelabokka)
