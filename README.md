# E-commerce Project

This is a Next.js e-commerce application.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You need to have Node.js and npm installed on your machine.

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/your_username/your_project_name.git
   ```
2. Install NPM packages
   ```sh
   npm install
   ```

## Usage

To run the app in the development mode:
```sh
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.


## API Endpoints

- `GET /api/products`: Get all products.
- `GET /api/products/[id]`: Get a single product by ID.
- `GET /api/categories`: Get all product categories.
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Log in a user.
- `GET /api/auth/me`: Get the currently logged-in user.
- `GET /api/cart`: Get the user's cart.
- `POST /api/cart`: Add a product to the cart.
- `PUT /api/cart/sync`: Synchronize the cart.
- `DELETE /api/cart/clear`: Clear the cart.
- `DELETE /api/cart/[productId]`: Remove a product from the cart.
