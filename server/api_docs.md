# EJP-13 REST API Documentation

This backend service is built using Express, TypeScript, Prisma ORM, and PostgreSQL. It exposes resources for managing **Users**, **Categories**, **Products**, and **Reviews**.

## Base URL
- Local: `http://localhost:5000/api`

---

## 1. Authentication Module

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
    "role": "USER" // Optional: "USER" or "ADMIN" (Default: "USER")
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
- **Description**: Authenticates a user and returns a JWT token.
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
  - `400` Invalid credentials.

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
- **Description**: Updates user profile. Only the owner or an admin can update.

### Delete User (Admin Only - Soft Delete)
- **Endpoint**: `/users/:id`
- **Method**: `DELETE`
- **Description**: Marks the user as deleted (`isDeleted: true`).

---

## 3. Categories Module

### Get All Categories (Public)
- **Endpoint**: `/categories`
- **Method**: `GET`
- **Description**: Retrieves a list of all active categories.

### Create Category (Admin Only)
- **Endpoint**: `/categories`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "name": "Electronics"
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
- **Description**: Get active products. Can be filtered using query parameters.
- **Query Parameters**:
  - `categoryId` (Optional) - Filter by category ID.
  - `status` (Optional) - Filter by status (`ACTIVE`, `INACTIVE`).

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
    "status": "ACTIVE",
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

### Create Review (Authenticated)
- **Endpoint**: `/reviews`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "rating": 5,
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
