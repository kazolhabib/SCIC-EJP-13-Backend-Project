# EJP-13 REST API Documentation

This backend service is built using Express, TypeScript, Prisma ORM, and PostgreSQL. It exposes resources for managing **Users**, **Categories**, **Products**, **Reviews**, and **Orders**.

## Base URL
- Local: `http://localhost:5000/api`

---

## 1. Authentication Module (`/api/auth`)

### User Registration
- **Endpoint**: `/auth/register`
- **Method**: `POST`
- **Description**: Registers a new user account.
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword123",
    "role": "USER", // Optional: "USER" or "ADMIN" (Default: "USER")
    "status": "ACTIVE" // Optional: "ACTIVE" or "BLOCKED" (Default: "ACTIVE")
  }
  ```
- **Response (Status 201 Created)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": "e2a3cf2a-96e0-40e1-bcf3-a6211cf4e339",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "USER",
      "status": "ACTIVE",
      "isDeleted": false,
      "createdAt": "2026-08-09T16:20:00.000Z",
      "updatedAt": "2026-08-09T16:20:00.000Z"
    }
  }
  ```
- **Status Codes**:
  - `201` User created.
  - `400` Validation failure or email already exists.

### User Login
- **Endpoint**: `/auth/login`
- **Method**: `POST`
- **Description**: Authenticates a user, verifies status is not `BLOCKED`, and returns a JWT token.
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (Status 200 OK)**:
  ```json
  {
    "success": true,
    "message": "User logged in successfully",
    "data": {
      "user": {
        "id": "e2a3cf2a-96e0-40e1-bcf3-a6211cf4e339",
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "USER",
        "status": "ACTIVE",
        "isDeleted": false,
        "createdAt": "2026-08-09T16:20:00.000Z",
        "updatedAt": "2026-08-09T16:20:00.000Z"
      },
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```
- **Status Codes**:
  - `200` Login successful.
  - `400` Invalid credentials, user is blocked, or user is deleted.

---

## 2. Users Module (Protected)

Requires Header: `Authorization: Bearer <JWT_TOKEN>`

### Get All Users (Admin Only)
- **Endpoint**: `/users`
- **Method**: `GET`
- **Description**: Retrieves a list of active users.
- **Response (Status 200 OK)**:
  ```json
  {
    "success": true,
    "message": "Users retrieved successfully",
    "data": [
      {
        "id": "e2a3cf2a-96e0-40e1-bcf3-a6211cf4e339",
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "USER",
        "status": "ACTIVE",
        "createdAt": "2026-08-09T16:20:00.000Z",
        "updatedAt": "2026-08-09T16:20:00.000Z"
      }
    ]
  }
  ```

### Get User by ID
- **Endpoint**: `/users/:id`
- **Method**: `GET`
- **Description**: Retrieves details of a specific user.

### Update User
- **Endpoint**: `/users/:id`
- **Method**: `PUT`
- **Description**: Updates user profile. Only the owner or an admin can update. Admins can update user status (e.g. set to `BLOCKED`).

### Delete User (Admin Only - Soft Delete)
- **Endpoint**: `/users/:id`
- **Method**: `DELETE`
- **Description**: Marks the user as deleted (`isDeleted: true`).

---

## 3. Categories Module

### Get All Categories (Public)
- **Endpoint**: `/categories`
- **Method**: `GET`
- **Description**: Retrieves a list of all active categories (where `status: ACTIVE`).

### Create Category (Admin Only)
- **Endpoint**: `/categories`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "name": "Electronics",
    "status": "ACTIVE" // Optional: "ACTIVE" or "INACTIVE" (Default: "ACTIVE")
  }
  ```

### Update Category (Admin Only)
- **Endpoint**: `/categories/:id`
- **Method**: `PUT`

### Delete Category (Admin Only - Soft Delete)
- **Endpoint**: `/categories/:id`
- **Method**: `DELETE`

---

## 4. Products Module

### Get All Products (Public)
- **Endpoint**: `/products`
- **Method**: `GET`
- **Description**: Get active products belonging to active categories.
- **Query Parameters**:
  - `categoryId` (Optional) - Filter by category ID.
  - `status` (Optional) - Filter by status (`ACTIVE`, `INACTIVE`). Defaults to `ACTIVE` for public.

### Get Product by ID (Public)
- **Endpoint**: `/products/:id`
- **Method**: `GET`
- **Description**: Returns product details, category, and its active reviews.

### Create Product (Admin Only)
- **Endpoint**: `/products`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "title": "Smartphone",
    "description": "Latest model smartphone.",
    "price": 699.99,
    "stock": 50,
    "status": "ACTIVE", // Optional: "ACTIVE" or "INACTIVE" (Default: "ACTIVE")
    "categoryId": "category-uuid-here"
  }
  ```

### Update Product (Admin Only)
- **Endpoint**: `/products/:id`
- **Method**: `PUT`

### Delete Product (Admin Only - Soft Delete)
- **Endpoint**: `/products/:id`
- **Method**: `DELETE`

---

## 5. Reviews Module

### Get All Reviews (Public)
- **Endpoint**: `/reviews`
- **Method**: `GET`
- **Description**: Retrieves a list of all active/approved reviews for active users and active products.

### Create Review (Authenticated)
- **Endpoint**: `/reviews`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "rating": 5, // Must be between 1 and 5
    "comment": "Excellent quality smartphone!",
    "productId": "product-uuid-here"
  }
  ```

### Update Review (Owner or Admin Only)
- **Endpoint**: `/reviews/:id`
- **Method**: `PUT`

### Delete Review (Owner or Admin Only - Soft Delete)
- **Endpoint**: `/reviews/:id`
- **Method**: `DELETE`

---

## 6. Orders Module (Protected)

Requires Header: `Authorization: Bearer <JWT_TOKEN>`

### Create Order (Authenticated)
- **Endpoint**: `/orders`
- **Method**: `POST`
- **Description**: Creates a new order. Deducts ordered quantity from product stock and calculates total price.
- **Request Body**:
  ```json
  {
    "productId": "product-uuid-here",
    "quantity": 2
  }
  ```
- **Response (Status 201 Created)**:
  ```json
  {
    "success": true,
    "message": "Order created successfully",
    "data": {
      "id": "order-uuid-here",
      "userId": "user-uuid-here",
      "productId": "product-uuid-here",
      "quantity": 2,
      "totalPrice": 1399.98,
      "status": "PENDING",
      "isDeleted": false,
      "createdAt": "2026-08-09T16:25:00.000Z",
      "updatedAt": "2026-08-09T16:25:00.000Z",
      "product": {
        "id": "product-uuid-here",
        "title": "Smartphone",
        "price": 699.99
      },
      "user": {
        "id": "user-uuid-here",
        "name": "Jane Doe",
        "email": "jane@example.com"
      }
    }
  }
  ```

### Get All Orders
- **Endpoint**: `/orders`
- **Method**: `GET`
- **Description**: Retrieves orders. Admins see all user orders. Standard users see only their own orders.
- **Response (Status 200 OK)**:
  ```json
  {
    "success": true,
    "message": "Orders retrieved successfully",
    "data": [
      {
        "id": "order-uuid-here",
        "userId": "user-uuid-here",
        "productId": "product-uuid-here",
        "quantity": 2,
        "totalPrice": 1399.98,
        "status": "PENDING",
        "createdAt": "2026-08-09T16:25:00.000Z",
        "updatedAt": "2026-08-09T16:25:00.000Z",
        "product": {
          "id": "product-uuid-here",
          "title": "Smartphone",
          "price": 699.99
        },
        "user": {
          "id": "user-uuid-here",
          "name": "Jane Doe",
          "email": "jane@example.com"
        }
      }
    ]
  }
  ```

### Get Order by ID
- **Endpoint**: `/orders/:id`
- **Method**: `GET`
- **Description**: Retrieves details of a specific order. Access is restricted to the order owner or an admin.

### Update Order
- **Endpoint**: `/orders/:id`
- **Method**: `PUT`
- **Description**: Updates order quantity or status.
  - Owners can update quantity of their own orders only if the status is `PENDING`.
  - Admins can update the status of any order (e.g. from `PENDING` to `PAID`, `SHIPPED`, or `DELIVERED`).
  - If status is updated to `CANCELLED`, the product stock is automatically restored.
- **Request Body (Quantity Update - Owner/Admin)**:
  ```json
  {
    "quantity": 3
  }
  ```
- **Request Body (Status Update - Admin)**:
  ```json
  {
    "status": "SHIPPED"
  }
  ```

### Delete / Cancel Order (Soft Delete)
- **Endpoint**: `/orders/:id`
- **Method**: `DELETE`
- **Description**: Marks the order as deleted (`isDeleted: true`). If the order status was not `CANCELLED` before deletion, the product stock is automatically incremented back.
