# StockFlow — Project explanation and interview guide

## 1. Folder structure

```text
stockflow-inventory/
├── backend/
│   ├── config/                 # Django project configuration and root URLs
│   ├── inventory/
│   │   ├── models.py           # Database tables and relationships
│   │   ├── serializers.py      # Python objects <-> JSON validation
│   │   ├── views.py            # API request/response business logic
│   │   ├── urls.py             # API route registration
│   │   └── admin.py            # Django admin configuration
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/client.js       # Axios instance and JWT header
│   │   ├── context/             # Shared authentication state
│   │   ├── components/          # Layout and protected route
│   │   ├── pages/               # Dashboard, products, directories, movements
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── docs/
```

## 2. Database design

- Category 1 --- many Products. A product must belong to one category. `PROTECT` prevents deleting a category that is still used.
- Supplier 1 --- many Products. A supplier may supply multiple products. `SET_NULL` preserves products if a supplier record is removed.
- Product 1 --- many StockMovements. `PROTECT` preserves movement history.
- User 1 --- many StockMovements. Each movement records who performed it.

`Product.quantity` is the current balance. `StockMovement` is the audit history. Every stock adjustment writes both within `transaction.atomic()` so the two changes succeed or fail together.

## 3. Important backend files

### models.py
Defines database structure using Django models. Each model class maps to a database table. ForeignKey creates relationships. DecimalField is used for currency to avoid floating-point rounding errors.

### serializers.py
Serializers validate incoming JSON and convert model instances to JSON-compatible data. `ProductSerializer` also returns category and supplier display names for the UI.

### views.py
ViewSets provide standard list/create/retrieve/update/delete endpoints. `StockMovementViewSet.adjust` is a custom action because a stock adjustment is a business operation, not a normal edit to a product quantity. It:
1. Validates the requested movement.
2. Opens a database transaction.
3. Locks the product row on databases that support row-level locks.
4. Rejects stock-out if available quantity is insufficient.
5. Updates quantity and writes the movement record atomically.

### settings.py
Registers apps and middleware, configures the database, CORS and JWT authentication. Secrets should be provided through environment variables.

## 4. Important frontend files

- `main.jsx`: mounts React and wraps the app in BrowserRouter and AuthProvider.
- `api/client.js`: central Axios instance; request interceptor attaches the access token.
- `AuthContext.jsx`: centralizes login, registration and logout so all components share auth state.
- `ProtectedRoute.jsx`: redirects unauthenticated visitors to login.
- `Products.jsx`: demonstrates forms, React state, API calls, validation errors and CRUD.
- `Movements.jsx`: calls the custom stock adjustment endpoint and refreshes history.
- `Dashboard.jsx`: loads summary metrics and low-stock products.

## 5. API integration example

Frontend:
```js
const response = await api.post("/products/", {
  sku: "KB-100",
  name: "Wireless Keyboard",
  category: 1,
  cost_price: "800.00",
  selling_price: "1199.00",
  quantity: 20,
  reorder_level: 5
});
```

Axios adds:
```http
Authorization: Bearer <access-token>
Content-Type: application/json
```

Backend route:
`POST /api/products/`

Request path:
Router -> ProductViewSet.create -> ProductSerializer validation -> Django ORM -> database -> JSON response.

## 6. Testing checklist

1. Register a new user and sign in.
2. Verify an unauthenticated request to `/api/products/` returns 401.
3. Create a category and supplier.
4. Create a product with a unique SKU.
5. Search by product name and SKU.
6. Record stock-in and verify product quantity increases.
7. Record stock-out and verify quantity decreases.
8. Attempt to stock-out more than available; expect HTTP 400.
9. Check dashboard totals and low-stock count.
10. Try deleting a product with movements; database protection should prevent loss of history.

## 7. Interview questions and answers

### Python / Django
1. What is Django? A Python web framework that provides URL routing, ORM, authentication, admin and other common web features.
2. What is a Django model? A Python class that defines data structure and maps to a database table.
3. What is Django ORM? An abstraction that lets developers query and update databases using Python objects instead of writing every SQL statement manually.
4. What are migrations? Versioned changes that synchronize model definitions with database schema.
5. What is a QuerySet? A lazy, chainable representation of a database query.
6. What is the difference between `select_related` and `prefetch_related`? `select_related` uses SQL joins for single-valued relationships; `prefetch_related` performs additional queries and joins results in Python, useful for many-valued relationships.
7. What is Django REST Framework? A toolkit for building Web APIs with serializers, views, authentication and permissions.
8. What is a serializer? A component that validates and converts complex Python/model data to and from representations such as JSON.
9. What is the purpose of `transaction.atomic()`? It makes a group of database operations all-or-nothing.
10. Why use `DecimalField` for prices? Decimal arithmetic avoids binary floating-point representation errors in currency values.

### React / JavaScript
11. What is a component? A reusable piece of UI.
12. What is state? Data owned by a component that can change and trigger a re-render.
13. What does `useEffect` do? Runs side effects such as fetching data in response to rendering or dependency changes.
14. Why use Context API? To share state such as authenticated user information across component trees without passing props through every level.
15. What is Axios? An HTTP client used to send requests to backend APIs.
16. What is an interceptor? A hook into requests or responses, used here to attach the JWT access token.
17. What is a protected route? A route that only renders its content when the user is authenticated.

### APIs / database / security
18. What is REST? An architectural style that exposes resources through HTTP methods and resource URLs.
19. Difference between GET, POST, PUT, PATCH and DELETE? Read, create, replace, partially update and delete respectively.
20. What is JWT? A signed token commonly used to carry claims and authenticate API requests.
21. What is CORS? A browser security mechanism that controls cross-origin requests.
22. Why use foreign keys? To represent relationships and preserve referential integrity.
23. Why is stock-out validation important? It prevents inventory from becoming negative.
24. Why use a database transaction for stock movement? It keeps stock balance and movement history consistent.
25. How would you scale this app? Add pagination, indexes, caching, background jobs, monitoring, database backups and proper tenant isolation.

## 8. Improvements to implement after the starter works

- Add automated backend tests with Django TestCase / DRF APIClient.
- Add pagination and server-side sorting.
- Add product image uploads.
- Add CSV export and date-filtered reports.
- Add role-based permissions (admin, manager, staff).
- Add refresh-token handling and safer token storage.
- Add Docker Compose for React, Django and PostgreSQL.
- Deploy with HTTPS, secure cookies, environment secrets and database backups.
