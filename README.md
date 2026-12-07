# StockFlow — Django + React Inventory Management System

Intermediate learning project. Stack: Python 3.11+, Django 5.2, Django REST Framework,
Simple JWT, PostgreSQL, React 18, Vite, Axios and React Router.

## Features
- JWT registration/login and protected API endpoints
- Product/category/supplier CRUD
- Stock-in and stock-out transactions
- Dashboard totals, stock valuation and low-stock count
- Search and filtering on products
- Transaction history

## Architecture
React (Vite) -> Axios/JSON -> Django REST Framework -> Django ORM -> PostgreSQL

## Requirements
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+ (or change DATABASE_URL to SQLite for a quick local learning setup)
- Git

## Backend setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # Windows; on macOS/Linux use: cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
API base URL: http://127.0.0.1:8000/api/
Admin: http://127.0.0.1:8000/admin/

For PostgreSQL, create a database and set DATABASE_URL in backend/.env:
`postgres://postgres:yourpassword@localhost:5432/stockflow`

For a quick first run, leave DATABASE_URL blank; the project uses local SQLite.

## Frontend setup
In a second terminal:
```bash
cd frontend
npm install
copy .env.example .env   # Windows; use cp on macOS/Linux
npm run dev
```
Open http://localhost:5173

## First use
1. Register a user from the React login screen.
2. Add categories and suppliers.
3. Add products with opening stock and reorder level.
4. Use Stock In / Stock Out to record movements.
5. Review Dashboard and Transactions.

## Main API routes
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/` | Create user |
| POST | `/api/auth/token/` | Obtain JWT |
| POST | `/api/auth/token/refresh/` | Refresh JWT |
| GET/POST | `/api/categories/` | List/create categories |
| GET/POST | `/api/suppliers/` | List/create suppliers |
| GET/POST | `/api/products/` | List/create products |
| GET/PATCH/DELETE | `/api/products/{id}/` | Product detail |
| POST | `/api/stock-movements/` | Record stock-in/out |
| GET | `/api/stock-movements/` | Transaction history |
| GET | `/api/dashboard/` | Dashboard metrics |

All inventory routes require `Authorization: Bearer <access_token>`.

## Important design decisions
- `Product.quantity` is the current stock balance.
- A stock movement is recorded in the same database transaction as the quantity update.
- Stock-out is rejected if it would make stock negative.
- Money is stored as Decimal, not floating point.
- This is a learning starter, not a production deployment. Before production add tests,
  audit logging, pagination, rate limiting, secure secrets, backups, deployment settings,
  and stricter per-organization data isolation.
