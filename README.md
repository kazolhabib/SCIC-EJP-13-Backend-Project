# SCIC EJP-13 Backend Project

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-blue.svg?style=flat-square&logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/express-5.x-lightgrey.svg?style=flat-square&logo=express)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/typescript-7.x-blue.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma ORM](https://img.shields.io/badge/prisma-7.x-2D3748.svg?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/postgresql-15%2B-336791.svg?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=flat-square)](https://opensource.org/licenses/ISC)

A robust, type-safe, and highly-scalable RESTful backend API built for managing a **Product Catalog** and **Review System**. This service is powered by **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

---

## 🌟 Key Features

- 🔐 **Authentication & Authorization**:
  - Secure registration and login using JWT (JSON Web Tokens).
  - Password hashing with `bcrypt`.
  - Role-based Access Control (RBAC) supporting `USER` and `ADMIN` roles.
- 📦 **Product Catalog Management**:
  - Public endpoints for listing and viewing product details.
  - Category-based product filtering.
  - Admin-only routes for creating, updating, and soft-deleting products.
- 📁 **Category Management**:
  - Organise products into categories.
  - Admin-only CRUD operations with soft-deletion support.
- 💬 **Review & Rating System**:
  - Authenticated users can leave reviews (ratings and comments) for products.
  - Review creators and Admins can update or delete reviews.
- 🛡️ **Robust Architecture**:
  - **Soft Delete Pattern**: Prevents accidental data loss by marking records as `isDeleted: true` instead of hard deleting.
  - **Unified Response Utility**: Standardized JSON responses for all API calls.
  - **Global Error Handling**: Centralized middleware to catch and respond to server and routing errors.
  - **Environment Configuration**: Secure environment variable management via `dotenv`.

---

## 📂 Project Architecture

### Directory Structure

```text
ejp13-backend/
├── README.md               # Main project documentation
└── server/                 # Backend service folder
    ├── prisma/
    │   └── schema.prisma   # Prisma DB Schema (Models & Enums)
    ├── src/
    │   ├── lib/
    │   │   ├── prisma.ts   # Prisma client singleton instance
    │   │   └── response.ts # API standardized response helper
    │   ├── middlewares/
    │   │   └── auth.ts     # JWT verify & Role Authorization middleware
    │   ├── routes/
    │   │   └── index.ts    # Centralized router
    │   ├── services/       # Feature-based modular directory
    │   │   ├── user/       # Auth routes, User controllers & services
    │   │   ├── category/   # Category routes, controllers & services
    │   │   ├── product/    # Product routes, controllers & services
    │   │   └── review/     # Review routes, controllers & services
    │   ├── app.ts          # Express App configuration
    │   └── server.ts       # Application entry point
    ├── tsconfig.json       # TypeScript configurations
    ├── package.json        # Dependencies and scripts
    └── api_docs.md         # Detailed REST API endpoints documentation
```

### Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ REVIEW : "writes"
    CATEGORY ||--o{ PRODUCT : "contains"
    PRODUCT ||--o{ REVIEW : "has"

    USER {
        string id PK
        string email UK
        string name
        string password
        enum role "USER | ADMIN"
        boolean isDeleted
        datetime created_at
        datetime updated_at
    }

    CATEGORY {
        string id PK
        string name UK
        boolean isDeleted
        datetime created_at
        datetime updated_at
    }

    PRODUCT {
        string id PK
        string title
        string description
        float price
        int stock
        enum status "ACTIVE | INACTIVE"
        string category_id FK
        boolean isDeleted
        datetime created_at
        datetime updated_at
    }

    REVIEW {
        string id PK
        int rating
        string comment
        string user_id FK
        string product_id FK
        boolean isDeleted
        datetime created_at
        datetime updated_at
    }
```

---

## 🚀 API Endpoints Reference

### Public & Health Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Check if backend service is running healthy |

### Authentication Module (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new user (`USER` or `ADMIN`) |
| `POST` | `/auth/login` | Public | Authenticate user and retrieve JWT token |

### Users Module (`/api/users`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users` | Admin | Retrieve list of all active users |
| `GET` | `/users/:id` | Authenticated | Retrieve details of a specific user |
| `PUT` | `/users/:id` | Owner / Admin | Update user profile details |
| `DELETE` | `/users/:id` | Admin | Soft-delete a user profile |

### Categories Module (`/api/categories`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | Get all active product categories |
| `POST` | `/categories` | Admin | Create a new product category |
| `PUT` | `/categories/:id` | Admin | Edit an existing category |
| `DELETE` | `/categories/:id` | Admin | Soft-delete a category |

### Products Module (`/api/products`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | Get products (optional query filters: `categoryId`, `status`) |
| `GET` | `/products/:id` | Public | Get product details with category and active reviews |
| `POST` | `/products` | Admin | Create a new product |
| `PUT` | `/products/:id` | Admin | Update product details |
| `DELETE` | `/products/:id` | Admin | Soft-delete a product |

### Reviews Module (`/api/reviews`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/reviews` | Public | Get all active reviews |
| `POST` | `/reviews` | Authenticated | Write a product review (rating 1-5 + comment) |
| `PUT` | `/reviews/:id` | Owner / Admin | Update a review |
| `DELETE` | `/reviews/:id` | Owner / Admin | Soft-delete a review |

> [!NOTE]
> All protected endpoints require a valid JWT token sent in the headers as:
> `Authorization: Bearer <your_jwt_token>`

---

## 🛠️ Getting Started & Setup

### Prerequisites

- **Node.js**: `v18.x` or higher
- **PostgreSQL**: Local instance or hosted service (e.g. Neon, Aiven, Supabase)
- **Git**

### Installation

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/kazolhabib/SCIC-EJP-13-Backend-Project.git
   cd SCIC-EJP-13-Backend-Project
   ```

2. **Navigate & Install Dependencies**:
   ```bash
   cd server
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file inside the `server/` directory:
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_key_here
   DATABASE_URL="postgresql://username:password@localhost:5432/ejp13_db?schema=public"
   ```

4. **Initialize Database Schema (Prisma migrations)**:
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

### Running the Server

- **Development Mode** (with hot reloading):
  ```bash
  npm run dev
  ```

- **Production Build**:
  ```bash
  npm run build
  ```

- **Start Production Server**:
  ```bash
  npm run start
  ```

---

## 💡 Code Highlights

### Standardized Response Pattern

Every endpoint returns a predictable JSON response structure. This ensures consistent API contract integration for client developers:

```typescript
export const sendResponse = <T>(res: Response, responseData: {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}) => {
  return res.status(responseData.statusCode).json({
    success: responseData.success,
    message: responseData.message,
    data: responseData.data ?? null,
  });
};
```

### Global Error & 404 Handler

Uncaught exceptions or requests to non-existent endpoints are gracefully handled:

```typescript
// Handle 404
app.use((req: Request, res: Response, next: NextFunction) => {
  sendResponse(res, {
    statusCode: 404,
    success: false,
    message: 'Route not found',
  });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  sendResponse(res, {
    statusCode: err.status || 500,
    success: false,
    message: err.message || 'Internal Server Error',
  });
});
```
