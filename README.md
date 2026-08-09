# SCIC EJP 13 Backend Project

This is the backend service for the SCIC EJP 13 project. It is built using Express, TypeScript, Prisma ORM, and PostgreSQL.

## Features

- **Authentication Module**: User registration, login, and JWT-based authentication.
- **Users Module**: CRUD operations for users (protected, Admin-only for listing/deleting).
- **Categories Module**: Manage product categories (Admin-only creation/updates).
- **Products Module**: Create, update, soft delete, and retrieve products with category filtering.
- **Reviews Module**: Create, update, and soft delete product reviews.

## Tech Stack

- **Framework**: Express.js (TypeScript)
- **Database ORM**: Prisma
- **Database**: PostgreSQL / SQLite (configured via Prisma)
- **Authentication**: JSON Web Token (JWT) & bcrypt

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Installation

1. Clone the repository (once pushed to GitHub).
2. Navigate to the server folder:
   ```bash
   cd server
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Set up environment variables:
   Create a `.env` file in the `server` directory and configure the variables (e.g., `DATABASE_URL`, `JWT_SECRET`, `PORT`).
5. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```
6. Run the server in development mode:
   ```bash
   npm run dev
   ```

## API Documentation

For a list of all available endpoints, request structures, and responses, please refer to [api_docs.md](file:///Users/kazollhabib/Downloads/ejp13-backend/server/api_docs.md).
