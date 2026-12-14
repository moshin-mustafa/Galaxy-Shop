Galaxy-Shop
A full-stack e-commerce application for browsing and purchasing mobile
phones, laptops, and other electronics. Galaxy-Shop provides a customer
storefront, account authentication, a persistent shopping cart, order
management, an administrator panel, product image uploads, and payment
processing through Safepay's sandbox environment.

The application is built with Node.js, Express, PostgreSQL, EJS, and
vanilla JavaScript. It is designed as a university full-stack project
and demonstrates how a browser-based storefront communicates with an
Express API and a relational database.
Contents
- Project overview
- Features
- Technology stack
- Application architecture# Galaxy-Shop

A full-stack e-commerce application for browsing and purchasing mobile
phones, laptops, and other electronics. Galaxy-Shop provides a customer
storefront, account authentication, a persistent shopping cart, order
management, an administrator panel, product image uploads, and payment
processing through Safepay's sandbox environment.

The application is built with **Node.js, Express, PostgreSQL, EJS, and
vanilla JavaScript**. It is designed as a university full-stack project
and demonstrates how a browser-based storefront communicates with an
Express API and a relational database.

------------------------------------------------------------------------

## Contents

-   [Project overview](#project-overview)
-   [Features](#features)
-   [Technology stack](#technology-stack)
-   [Application architecture](#application-architecture)
-   [Project structure](#project-structure)
-   [Database design](#database-design)
-   [Getting started](#getting-started)
-   [Environment configuration](#environment-configuration)
-   [Running the application](#running-the-application)
-   [Application workflows](#application-workflows)
-   [Authentication and
    authorization](#authentication-and-authorization)
-   [Payment flow](#payment-flow)
-   [Testing checklist](#testing-checklist)
-   [Security considerations](#security-considerations)
-   [Deployment notes](#deployment-notes)
-   [Future improvements](#future-improvements)

------------------------------------------------------------------------

## Project overview

Galaxy-Shop is an electronics e-commerce website where customers can
browse products, create accounts, manage a shopping cart, place orders,
and complete checkout. Administrators have access to a protected
management area for maintaining the store's catalogue and handling
orders.

The project follows a conventional client-server architecture:

1.  The browser displays the storefront and collects user input.
2.  Express receives HTTP requests, validates them, and applies
    authentication and authorization rules.
3.  PostgreSQL stores users, products, carts, orders, and related
    records.
4.  External services provide product image hosting and payment
    processing.

The server is responsible for enforcing business rules. Values such as
product prices, stock availability, user roles, and payment status must
not be trusted when they come directly from the browser.

## Features

### Customer storefront

-   Displays products retrieved from PostgreSQL.
-   Presents product information such as name, category, price, stock
    availability, and image.
-   Supports the product-browsing experience for an electronics store.
-   Uses a shared navigation structure and customer-facing pages.
-   Uses responsive frontend styling for common desktop and mobile
    screen sizes.

### Product catalogue

-   Retrieves product records from the database through Express routes.
-   Supports product creation through a protected backend route.
-   Supports administrator product updates.
-   Stores product image URLs in PostgreSQL while the image files are
    hosted by Cloudinary.
-   Validates product fields on the server, including product name,
    category, price, and stock quantity.
-   Uses parameterized SQL queries for database operations.

### Accounts and authentication

-   Customer registration and login.
-   Password hashing with `bcrypt`.
-   Session-based authentication using `express-session`.
-   Session regeneration after successful login.
-   Protected profile and customer routes.
-   Logout destroys the active session and clears the session cookie.
-   Role-based access control separates customer permissions from
    administrator permissions.
-   JWT authentication is also implemented for token-based access. The
    token verification flow checks the user's token version against the
    database, allowing issued tokens to be invalidated when the
    account's token version changes.
-   Protected APIs must validate authentication on the server; frontend
    redirects are only a user-experience feature.

### Administrator panel

-   Administrator-only access enforced by backend middleware.
-   Product management, including adding and updating products.
-   Stock and catalogue management.
-   Administrative order-management workflow and order-status updates.
-   Administrative analytics/dashboard functionality.
-   Customers are not granted administrator-only actions.

### Shopping cart

-   Adds products to a customer's cart.
-   Updates item quantities.
-   Removes items from the cart.
-   Prevents invalid quantities.
-   Checks stock availability.
-   Calculates cart totals using product prices retrieved from the
    database rather than trusting prices submitted by the browser.
-   Persists cart data in PostgreSQL and associates it with the
    authenticated customer.
-   Uses a uniqueness constraint to prevent duplicate rows for the same
    product in a cart.

### Orders and order history

-   Creates an order from the customer's cart.
-   Stores order-level information separately from individual order
    items.
-   Stores the purchase-time price for each order item so later
    catalogue price changes do not rewrite historical order values.
-   Uses database transactions for operations that must succeed or fail
    together.
-   Clears cart items after a successful order-creation operation.
-   Allows customers to view their own order history.
-   Prevents customers from retrieving another customer's orders.
-   Tracks order fulfilment status, for example pending, processing,
    shipped, and delivered.
-   Keeps order fulfilment status separate from payment status.

### Payments

-   Integrates Safepay for the payment workflow.
-   Uses the provider's sandbox/test environment during development.
-   Sends payment-related requests from the backend.
-   Handles payment confirmation through the server-side webhook
    endpoint.
-   Preserves the raw request body for webhook signature verification.
-   Does not treat a browser-side success message as sufficient proof
    that an order has been paid.
-   Supports the distinction between an order's fulfilment status and
    its payment status.

### Product image uploads

-   Uses Multer with in-memory file handling for incoming product
    images.
-   Accepts supported image formats such as JPEG, PNG, and WebP.
-   Enforces an upload size limit.
-   Uploads image files to Cloudinary.
-   Stores the resulting secure image URL in the product record.
-   Allows product updates that do not include a replacement image.

------------------------------------------------------------------------

## Technology stack

  Area                        Technology
  --------------------------- ----------------------------------
  Runtime                     Node.js
  Backend framework           Express
  Database                    PostgreSQL
  Database client             `pg`
  Server-rendered templates   EJS
  Frontend                    HTML, CSS, vanilla JavaScript
  Authentication              `express-session`, `bcrypt`, JWT
  Image upload handling       Multer
  Image hosting               Cloudinary
  Payment gateway             Safepay
  HTTP client                 Axios

The application uses JavaScript ES modules.

------------------------------------------------------------------------

## Application architecture

``` text
┌─────────────────────────────────────────────┐
│                  Browser                    │
│                                             │
│  HTML / CSS / JavaScript / EJS-rendered UI  │
└──────────────────────┬──────────────────────┘
                       │ HTTP requests
                       ▼
┌─────────────────────────────────────────────┐
│                Express server               │
│                                             │
│  Routes → Middleware → Validation           │
│      │          │                           │
│      │          ├─ Session authentication   │
│      │          ├─ JWT verification         │
│      │          └─ Administrator access     │
│      ▼                                      │
│  Business logic                             │
└───────────────┬─────────────────┬───────────┘
                │                 │
                ▼                 ▼
┌────────────────────────┐  ┌─────────────────┐
│      PostgreSQL        │  │ External services│
│                        │  │                 │
│ Users, products, carts │  │ Cloudinary      │
│ orders, order items,   │  │ Safepay         │
│ payment/order status   │  │                 │
└────────────────────────┘  └─────────────────┘
```

### Request lifecycle

A typical request follows this sequence:

1.  The browser sends an HTTP request to an Express route.
2.  Express middleware parses the request and loads the session where
    applicable.
3.  Authentication middleware identifies the user.
4.  Authorization middleware checks whether the user is allowed to
    perform the operation.
5.  The route validates the submitted data.
6.  The backend executes parameterized SQL queries through the
    PostgreSQL connection pool.
7.  Express returns an appropriate response to the browser.

------------------------------------------------------------------------

## Project structure

The project uses a server-side and public-client separation. The
following is a representative structure; retain the actual filenames and
route modules in the repository if they differ.

``` text
Galaxy-Shop/
│
├── server/
│   ├── main.js
│   ├── database.js
│   ├── createAdmin.js
│   │
│   ├── middleware/
│   │   ├── authorizeAdmin.js
│   │   └── authentication middleware
│   │
│   └── routes/
│       ├── auth.js
│       ├── admin.js
│       ├── products.js
│       ├── cart.js
│       ├── orders.js
│       └── payment/webhook routes
│
├── public/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── customer-facing pages
│
├── views/
│   └── partials/
│       ├── navbar.ejs
│       └── admin-navbar.ejs
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

Some routes or frontend files may be organized differently in the
working repository. The application entry point, database module, and
route mounting configuration in the actual source code are
authoritative.

------------------------------------------------------------------------

## Database design

PostgreSQL is used as the primary relational database. The main data
areas are:

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `users`                             Customer and administrator
                                      accounts, password hashes, roles,
                                      and token-version data

  `products`                          Product catalogue, category, price,
                                      stock quantity, and image URL

  `carts`                             A cart associated with a customer

  `cart_items`                        Products and quantities belonging
                                      to a cart

  `orders`                            Order owner, total, timestamps, and
                                      order/payment status

  `order_items`                       Products, quantities, and
                                      purchase-time prices belonging to
                                      an order
  -----------------------------------------------------------------------

### Main relationships

``` text
users
  │
  ├── one-to-many ── carts
  │                    │
  │                    └── one-to-many ── cart_items
  │                                           │
  │                                           └── many-to-one ── products
  │
  └── one-to-many ── orders
                         │
                         └── one-to-many ── order_items
                                                │
                                                └── many-to-one ── products
```

### Important database rules

-   User email addresses are unique.
-   Product and cart/order relationships use foreign keys.
-   Cart item quantities must be positive.
-   A cart cannot contain multiple rows for the same product.
-   Monetary values are calculated and validated on the server.
-   Order items preserve the price at the time of purchase.
-   Order creation uses a database transaction so related records are
    not left partially created if an operation fails.

For the exact column definitions and constraints, refer to the SQL
schema and migrations used by the project.

------------------------------------------------------------------------

## Getting started

### Prerequisites

Install the following before running the project:

-   Node.js and npm.
-   PostgreSQL.
-   A PostgreSQL database for Galaxy-Shop.
-   A Cloudinary account for product image hosting.
-   Safepay sandbox credentials for payment testing.

### 1. Clone the repository

``` bash
git clone https://github.com/moshin-mustafa/Galaxy-Shop.git
cd Galaxy-Shop
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Create the database

Create a PostgreSQL database for the application. Then apply the
project's schema SQL or database setup scripts.

The schema must include the tables and relationships described in the
[Database design](#database-design) section.

### 4. Configure environment variables

Create a `.env` file in the location from which the server loads
environment configuration. Add the variables required by the
application.

Example configuration names are shown below. Match them to the exact
names read by the current source code; do not rename application
variables without updating their usage.

``` env
PORT=3000

DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=replace_with_a_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

SAFEPAY_PUBLIC_KEY=your_safepay_public_key
SAFEPAY_SECRET_KEY=your_safepay_secret_key
SAFEPAY_WEBHOOK_SECRET=your_safepay_webhook_secret
```

If the project uses separate PostgreSQL connection fields instead of
`DATABASE_URL`, configure the exact variables expected by
`server/database.js`.

**Never commit `.env` or real credentials to Git.** Keep `.env` in
`.gitignore` and provide a separate `.env.example` containing variable
names and safe placeholder values.

### 5. Create an administrator account

Use the project's administrator setup script, `server/createAdmin.js`,
if it is the current account-provisioning method.

Run it using the command appropriate to the project's package
configuration. Do not make a normal public registration form assign the
administrator role. Public registrations should receive the customer
role.

------------------------------------------------------------------------

## Running the application

Start the application using the script defined in `package.json`. For
example, if the project defines a `start` script:

``` bash
npm start
```

For a development script, use the command actually defined in
`package.json`, such as:

``` bash
npm run dev
```

If no npm script is configured, run the server entry point directly:

``` bash
node server/main.js
```

Open the local URL shown by the server. With the default development
port, this is commonly:

``` text
http://localhost:3000
```

------------------------------------------------------------------------

## Application workflows

### Customer registration and login

1.  A visitor opens the registration page.
2.  The browser submits the registration details to the authentication
    route.
3.  The backend validates the input and hashes the password with bcrypt.
4.  The user record is saved with the customer role.
5.  During login, the backend retrieves the stored password hash and
    compares it with the submitted password.
6.  On successful login, the server creates a new authenticated session.
7.  Protected routes use the authenticated identity to determine which
    customer is making the request.

### Product browsing

1.  The browser requests the product catalogue.
2.  Express queries PostgreSQL.
3.  The backend returns product records.
4.  The frontend renders product information using the returned data.

### Shopping cart

1.  An authenticated customer adds a product.
2.  The backend identifies the customer's cart using the authenticated
    user ID.
3.  The backend validates the product and requested quantity.
4.  Stock is checked using database information.
5.  The cart item is inserted or its quantity is updated.
6.  Cart totals are calculated from database product prices.

The browser must not be allowed to decide the authoritative product
price or bypass stock validation.

### Order creation

1.  The customer reviews the cart and submits the order.
2.  The backend loads the cart and current product information.
3.  The backend validates quantities and stock.
4.  A database transaction creates the order and its order items.
5.  Each order item stores the purchase-time price.
6.  Cart items are cleared only as part of the successful order
    workflow.
7.  The customer can later retrieve the order through their own
    order-history endpoint.

### Order status

Order fulfilment status describes the progress of preparing and
delivering an order. Examples include:

-   Pending
-   Processing
-   Shipped
-   Delivered
-   Cancelled

Payment status is a separate field or state. For example, an order may
be processing while its payment is already paid. Only authorized
administrative operations should update fulfilment status.

### Administrator workflow

1.  An administrator signs in using an account with the administrator
    role.
2.  The backend checks the authenticated user's role.
3.  Authorized administrators can access the management panel.
4.  Product operations and order-management operations are protected by
    administrator authorization.
5.  Customer accounts cannot perform administrator-only actions by
    changing frontend requests.

### Payment workflow

1.  The customer starts checkout.
2.  The backend prepares the payment request using the order amount and
    the provider's integration requirements.
3.  The customer completes the provider-hosted or provider-controlled
    payment step.
4.  The provider sends a server-to-server webhook notification.
5.  The backend verifies the webhook signature using the configured
    secret and the original request body.
6.  The backend updates payment state only after trusted confirmation.
7.  Failed, cancelled, or unconfirmed payments must not be treated as
    successful payments.

The payment provider's current API documentation is the authority for
request formats, signatures, and sandbox test credentials.

------------------------------------------------------------------------

## Authentication and authorization

Galaxy-Shop uses authentication to establish a user's identity and
authorization to decide which operations that identity may perform.

  -----------------------------------------------------------------------
  Access level                        Typical permissions
  ----------------------------------- -----------------------------------
  Visitor                             Browse public catalogue and access
                                      registration/login

  Customer                            Manage their own cart, place
                                      orders, view their own profile and
                                      order history

  Administrator                       Access protected management
                                      features, maintain products, and
                                      manage order fulfilment
  -----------------------------------------------------------------------

### Session authentication

The session middleware maintains server-side login state. The browser
stores a session identifier in a cookie. The server uses that identifier
to retrieve the corresponding session.

The session cookie is configured to be HTTP-only so client-side
JavaScript cannot read it. Production cookie settings must be configured
for HTTPS.

### JWT authentication

The application also includes token-based authentication. The
verification middleware accepts a bearer token in the authorization
header and supports the configured token delivery mechanism.
Token-version checking allows previously issued tokens to be rejected
after the user's token version is incremented.

Keep session and JWT behavior aligned with the actual middleware
configuration and API routes in the repository.

------------------------------------------------------------------------

## Testing checklist

Use the following checklist when validating the application locally or
before a demonstration.

### Accounts and access control

-   [ ] Register a new customer.
-   [ ] Confirm that passwords are stored as hashes, not plaintext.
-   [ ] Reject duplicate email registration.
-   [ ] Reject incorrect login credentials.
-   [ ] Confirm that protected endpoints reject unauthenticated
    requests.
-   [ ] Confirm that a customer cannot access administrator-only
    operations.
-   [ ] Confirm that logout invalidates the active session.
-   [ ] Confirm that token invalidation works where JWT authentication
    is enabled.

### Product catalogue and administration

-   [ ] Retrieve products from PostgreSQL.
-   [ ] Reject invalid product values.
-   [ ] Confirm that a customer cannot add or update products.
-   [ ] Confirm that an administrator can perform permitted product
    operations.
-   [ ] Confirm that a product update without a new image does not
    accidentally remove the existing image.

### Cart and orders

-   [ ] Add a product to the cart.
-   [ ] Add the same product again and verify the intended quantity
    behavior.
-   [ ] Update a cart item's quantity.
-   [ ] Remove a cart item.
-   [ ] Reject zero, negative, non-integer, or excessive quantities as
    appropriate.
-   [ ] Reject quantities that exceed available stock.
-   [ ] Confirm that cart totals use database prices.
-   [ ] Place an order and verify the order and order-item records.
-   [ ] Confirm that purchase-time prices remain unchanged after a
    catalogue price update.
-   [ ] Confirm that a customer cannot view another customer's order.
-   [ ] Confirm that failed order creation does not leave partial
    records or incorrectly clear the cart.

### Payments

-   [ ] Complete a successful sandbox payment.
-   [ ] Confirm that the server verifies the provider notification.
-   [ ] Reject invalid webhook signatures.
-   [ ] Test failed and cancelled payments.
-   [ ] Test repeated webhook notifications and ensure they do not
    create duplicate payment effects.
-   [ ] Confirm that an unverified browser redirect cannot mark an order
    as paid.

### General reliability

-   [ ] Test invalid request bodies.
-   [ ] Test missing required fields.
-   [ ] Test database failures and error responses.
-   [ ] Confirm that secrets are not exposed in frontend files or API
    responses.
-   [ ] Confirm that the application works with production environment
    configuration.

------------------------------------------------------------------------

## Security considerations

Before deploying Galaxy-Shop publicly:

-   Use a strong, unique session secret stored in environment variables.
-   Use HTTPS and secure session cookies in production.
-   Keep database credentials, Cloudinary credentials, JWT secrets, and
    payment secrets out of source control.
-   Use parameterized SQL queries.
-   Validate all request data on the server.
-   Enforce authorization in backend middleware and route handlers.
-   Never trust prices, roles, stock values, or payment results supplied
    by the browser.
-   Verify payment webhooks using the provider's documented signature
    process.
-   Make payment and order operations safe against duplicate requests.
-   Use database transactions for multi-step operations that must remain
    consistent.
-   Limit upload file types and sizes, and validate uploaded files.
-   Return useful error messages without exposing stack traces, secrets,
    or internal database details.
-   Review dependency versions and update vulnerable packages before
    release.

This README describes the application's intended security boundaries. A
production security review and deployment-specific configuration should
still be performed against the actual source code and hosting
environment.

------------------------------------------------------------------------

## Deployment notes

A production deployment should provide:

1.  A Node.js hosting environment.
2.  A managed or hosted PostgreSQL database.
3.  Environment variables configured through the hosting provider's
    secret/configuration manager.
4.  HTTPS with secure cookie settings.
5.  Correct CORS and trusted-proxy settings if the deployment
    architecture requires them.
6.  Cloudinary credentials and upload configuration.
7.  Safepay production credentials only after the sandbox workflow has
    been fully tested and the merchant account is approved.
8.  A publicly reachable webhook URL configured with the payment
    provider.
9.  A database backup and recovery plan.
10. A clear process for applying schema changes.

Do not deploy with development secrets, test credentials, or insecure
cookie settings.

------------------------------------------------------------------------

## Future improvements

Possible extensions after the current project requirements are stable:

-   Automated unit and integration tests.
-   Product reviews and ratings.
-   Wishlist functionality.
-   Pagination and more advanced catalogue filtering.
-   Email notifications for order and payment updates.
-   Audit logs for administrator actions.
-   Monitoring, structured logging, and automated database backups.

These are optional extensions, not prerequisites for the features
documented above.

------------------------------------------------------------------------

## Project status

Galaxy-Shop's core project scope covers the customer storefront, product
catalogue, accounts, role-based administration, shopping cart, order
management, payment integration, testing, and deployment preparation.

For an academic demonstration, walk through the complete lifecycle:

**Browse products → Register/Login → Add to cart → Place order →
Complete sandbox payment → View order history → Administrator updates
fulfilment status.**

This demonstrates how the frontend, backend, database, authentication,
authorization, and payment provider work together.

------------------------------------------------------------------------

## Author

**Galaxy-Shop**\
Repository:
[moshin-mustafa/Galaxy-Shop](https://github.com/moshin-mustafa/Galaxy-Shop)

- Project structure
- Database design
- Getting started
- Environment configuration
- Running the application
- Application workflows
- Authentication and
  authorization
- Payment flow
- Testing checklist
- Security considerations
- Deployment notes
- Future improvements
Project overview
Galaxy-Shop is an electronics e-commerce website where customers can
browse products, create accounts, manage a shopping cart, place orders,
and complete checkout. Administrators have access to a protected
management area for maintaining the store's catalogue and handling
orders.

The project follows a conventional client-server architecture:
1. The browser displays the storefront and collects user input.
2. Express receives HTTP requests, validates them, and applies
   authentication and authorization rules.
3. PostgreSQL stores users, products, carts, orders, and related
   records.
4. External services provide product image hosting and payment
   processing.
The server is responsible for enforcing business rules. Values such as
product prices, stock availability, user roles, and payment status must
not be trusted when they come directly from the browser.
Features
Customer storefront
- Displays products retrieved from PostgreSQL.
- Presents product information such as name, category, price, stock
  availability, and image.
- Supports the product-browsing experience for an electronics store.
- Uses a shared navigation structure and customer-facing pages.
- Uses responsive frontend styling for common desktop and mobile
  screen sizes.
Product catalogue
- Retrieves product records from the database through Express routes.
- Supports product creation through a protected backend route.
- Supports administrator product updates.
- Stores product image URLs in PostgreSQL while the image files are
  hosted by Cloudinary.
- Validates product fields on the server, including product name,
  category, price, and stock quantity.
- Uses parameterized SQL queries for database operations.
Accounts and authentication
- Customer registration and login.
- Password hashing with bcrypt.
- Session-based authentication using express-session.
- Session regeneration after successful login.
- Protected profile and customer routes.
- Logout destroys the active session and clears the session cookie.
- Role-based access control separates customer permissions from
  administrator permissions.
- JWT authentication is also implemented for token-based access. The
  token verification flow checks the user's token version against the
  database, allowing issued tokens to be invalidated when the
  account's token version changes.
- Protected APIs must validate authentication on the server; frontend
  redirects are only a user-experience feature.
Administrator panel
- Administrator-only access enforced by backend middleware.
- Product management, including adding and updating products.
- Stock and catalogue management.
- Administrative order-management workflow and order-status updates.
- Administrative analytics/dashboard functionality.
- Customers are not granted administrator-only actions.
Shopping cart
- Adds products to a customer's cart.
- Updates item quantities.
- Removes items from the cart.
- Prevents invalid quantities.
- Checks stock availability.
- Calculates cart totals using product prices retrieved from the
  database rather than trusting prices submitted by the browser.
- Persists cart data in PostgreSQL and associates it with the
  authenticated customer.
- Uses a uniqueness constraint to prevent duplicate rows for the same
  product in a cart.
Orders and order history
- Creates an order from the customer's cart.
- Stores order-level information separately from individual order
  items.
- Stores the purchase-time price for each order item so later
  catalogue price changes do not rewrite historical order values.
- Uses database transactions for operations that must succeed or fail
  together.
- Clears cart items after a successful order-creation operation.
- Allows customers to view their own order history.
- Prevents customers from retrieving another customer's orders.
- Tracks order fulfilment status, for example pending, processing,
  shipped, and delivered.
- Keeps order fulfilment status separate from payment status.
Payments
- Integrates Safepay for the payment workflow.
- Uses the provider's sandbox/test environment during development.
- Sends payment-related requests from the backend.
- Handles payment confirmation through the server-side webhook
  endpoint.
- Preserves the raw request body for webhook signature verification.
- Does not treat a browser-side success message as sufficient proof
  that an order has been paid.
- Supports the distinction between an order's fulfilment status and
  its payment status.
Product image uploads
- Uses Multer with in-memory file handling for incoming product
  images.
- Accepts supported image formats such as JPEG, PNG, and WebP.
- Enforces an upload size limit.
- Uploads image files to Cloudinary.
- Stores the resulting secure image URL in the product record.
- Allows product updates that do not include a replacement image.
Technology stack
  Area                        Technology
  Runtime                     Node.js
Backend framework           Express
Database                    PostgreSQL
Database client             pg
Server-rendered templates   EJS
Frontend                    HTML, CSS, vanilla JavaScript
Authentication              express-session, bcrypt, JWT
Image upload handling       Multer
Image hosting               Cloudinary
Payment gateway             Safepay
HTTP client                 Axios

The application uses JavaScript ES modules.
Application architecture
┌─────────────────────────────────────────────┐
│                  Browser                    │
│                                             │
│  HTML / CSS / JavaScript / EJS-rendered UI  │
└──────────────────────┬──────────────────────┘
                       │ HTTP requests
                       ▼
┌─────────────────────────────────────────────┐
│                Express server               │
│                                             │
│  Routes → Middleware → Validation           │
│      │          │                           │
│      │          ├─ Session authentication   │
│      │          ├─ JWT verification         │
│      │          └─ Administrator access     │
│      ▼                                      │
│  Business logic                             │
└───────────────┬─────────────────┬───────────┘
                │                 │
                ▼                 ▼
┌────────────────────────┐  ┌─────────────────┐
│      PostgreSQL        │  │ External services│
│                        │  │                 │
│ Users, products, carts │  │ Cloudinary      │
│ orders, order items,   │  │ Safepay         │
│ payment/order status   │  │                 │
└────────────────────────┘  └─────────────────┘
Request lifecycle
A typical request follows this sequence:
1. The browser sends an HTTP request to an Express route.
2. Express middleware parses the request and loads the session where
   applicable.
3. Authentication middleware identifies the user.
4. Authorization middleware checks whether the user is allowed to
   perform the operation.
5. The route validates the submitted data.
6. The backend executes parameterized SQL queries through the
   PostgreSQL connection pool.
7. Express returns an appropriate response to the browser.
Project structure
The project uses a server-side and public-client separation. The
following is a representative structure; retain the actual filenames and
route modules in the repository if they differ.
Galaxy-Shop/
│
├── server/
│   ├── main.js
│   ├── database.js
│   ├── createAdmin.js
│   │
│   ├── middleware/
│   │   ├── authorizeAdmin.js
│   │   └── authentication middleware
│   │
│   └── routes/
│       ├── auth.js
│       ├── admin.js
│       ├── products.js
│       ├── cart.js
│       ├── orders.js
│       └── payment/webhook routes
│
├── public/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── customer-facing pages
│
├── views/
│   └── partials/
│       ├── navbar.ejs
│       └── admin-navbar.ejs
│
├── .env
├── .gitignore
├── package.json
└── README.md
Some routes or frontend files may be organized differently in the
working repository. The application entry point, database module, and
route mounting configuration in the actual source code are
authoritative.
Database design
PostgreSQL is used as the primary relational database. The main data
areas are:
  Table                               Purpose
  users                             Customer and administrator
accounts, password hashes, roles,
and token-version data

  products                          Product catalogue, category, price,
stock quantity, and image URL

  carts                             A cart associated with a customer

  cart_items                        Products and quantities belonging
to a cart

  orders                            Order owner, total, timestamps, and
order/payment status
order_items                       Products, quantities, and
purchase-time prices belonging to
an order
Main relationships
users
  │
  ├── one-to-many ── carts
  │                    │
  │                    └── one-to-many ── cart_items
  │                                           │
  │                                           └── many-to-one ── products
  │
  └── one-to-many ── orders
                         │
                         └── one-to-many ── order_items
                                                │
                                                └── many-to-one ── products
Important database rules
- User email addresses are unique.
- Product and cart/order relationships use foreign keys.
- Cart item quantities must be positive.
- A cart cannot contain multiple rows for the same product.
- Monetary values are calculated and validated on the server.
- Order items preserve the price at the time of purchase.
- Order creation uses a database transaction so related records are
  not left partially created if an operation fails.
For the exact column definitions and constraints, refer to the SQL
schema and migrations used by the project.
Getting started
Prerequisites
Install the following before running the project:
- Node.js and npm.
- PostgreSQL.
- A PostgreSQL database for Galaxy-Shop.
- A Cloudinary account for product image hosting.
- Safepay sandbox credentials for payment testing.
1. Clone the repository
git clone https://github.com/moshin-mustafa/Galaxy-Shop.git
cd Galaxy-Shop
2. Install dependencies
npm install
3. Create the database
Create a PostgreSQL database for the application. Then apply the
project's schema SQL or database setup scripts.

The schema must include the tables and relationships described in the
Database design section.
4. Configure environment variables
Create a .env file in the location from which the server loads
environment configuration. Add the variables required by the
application.

Example configuration names are shown below. Match them to the exact
names read by the current source code; do not rename application
variables without updating their usage.
PORT=3000

DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=replace_with_a_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

SAFEPAY_PUBLIC_KEY=your_safepay_public_key
SAFEPAY_SECRET_KEY=your_safepay_secret_key
SAFEPAY_WEBHOOK_SECRET=your_safepay_webhook_secret
If the project uses separate PostgreSQL connection fields instead of
DATABASE_URL, configure the exact variables expected by
server/database.js.

Never commit .env or real credentials to Git. Keep .env in
.gitignore and provide a separate .env.example containing variable
names and safe placeholder values.
5. Create an administrator account
Use the project's administrator setup script, server/createAdmin.js,
if it is the current account-provisioning method.

Run it using the command appropriate to the project's package
configuration. Do not make a normal public registration form assign the
administrator role. Public registrations should receive the customer
role.
Running the application
Start the application using the script defined in package.json. For
example, if the project defines a start script:
npm start
For a development script, use the command actually defined in
package.json, such as:
npm run dev
If no npm script is configured, run the server entry point directly:
node server/main.js
Open the local URL shown by the server. With the default development
port, this is commonly:
http://localhost:3000
Application workflows
Customer registration and login
1. A visitor opens the registration page.
2. The browser submits the registration details to the authentication
   route.
3. The backend validates the input and hashes the password with bcrypt.
4. The user record is saved with the customer role.
5. During login, the backend retrieves the stored password hash and
   compares it with the submitted password.
6. On successful login, the server creates a new authenticated session.
7. Protected routes use the authenticated identity to determine which
   customer is making the request.
Product browsing
1. The browser requests the product catalogue.
2. Express queries PostgreSQL.
3. The backend returns product records.
4. The frontend renders product information using the returned data.
Shopping cart
1. An authenticated customer adds a product.
2. The backend identifies the customer's cart using the authenticated
   user ID.
3. The backend validates the product and requested quantity.
4. Stock is checked using database information.
5. The cart item is inserted or its quantity is updated.
6. Cart totals are calculated from database product prices.
The browser must not be allowed to decide the authoritative product
price or bypass stock validation.
Order creation
1. The customer reviews the cart and submits the order.
2. The backend loads the cart and current product information.
3. The backend validates quantities and stock.
4. A database transaction creates the order and its order items.
5. Each order item stores the purchase-time price.
6. Cart items are cleared only as part of the successful order
   workflow.
7. The customer can later retrieve the order through their own
   order-history endpoint.
Order status
Order fulfilment status describes the progress of preparing and
delivering an order. Examples include:
- Pending
- Processing
- Shipped
- Delivered
- Cancelled
Payment status is a separate field or state. For example, an order may
be processing while its payment is already paid. Only authorized
administrative operations should update fulfilment status.
Administrator workflow
1. An administrator signs in using an account with the administrator
   role.
2. The backend checks the authenticated user's role.
3. Authorized administrators can access the management panel.
4. Product operations and order-management operations are protected by
   administrator authorization.
5. Customer accounts cannot perform administrator-only actions by
   changing frontend requests.
Payment workflow
1. The customer starts checkout.
2. The backend prepares the payment request using the order amount and
   the provider's integration requirements.
3. The customer completes the provider-hosted or provider-controlled
   payment step.
4. The provider sends a server-to-server webhook notification.
5. The backend verifies the webhook signature using the configured
   secret and the original request body.
6. The backend updates payment state only after trusted confirmation.
7. Failed, cancelled, or unconfirmed payments must not be treated as
   successful payments.
The payment provider's current API documentation is the authority for
request formats, signatures, and sandbox test credentials.
Authentication and authorization
Galaxy-Shop uses authentication to establish a user's identity and
authorization to decide which operations that identity may perform.
  Access level                        Typical permissions
  Visitor                             Browse public catalogue and access
registration/login

  Customer                            Manage their own cart, place
orders, view their own profile and
order history
Administrator                       Access protected management
features, maintain products, and
manage order fulfilment
Session authentication
The session middleware maintains server-side login state. The browser
stores a session identifier in a cookie. The server uses that identifier
to retrieve the corresponding session.

The session cookie is configured to be HTTP-only so client-side
JavaScript cannot read it. Production cookie settings must be configured
for HTTPS.
JWT authentication
The application also includes token-based authentication. The
verification middleware accepts a bearer token in the authorization
header and supports the configured token delivery mechanism.
Token-version checking allows previously issued tokens to be rejected
after the user's token version is incremented.

Keep session and JWT behavior aligned with the actual middleware
configuration and API routes in the repository.
Testing checklist
Use the following checklist when validating the application locally or
before a demonstration.
Accounts and access control
- [ ] Register a new customer.
- [ ] Confirm that passwords are stored as hashes, not plaintext.
- [ ] Reject duplicate email registration.
- [ ] Reject incorrect login credentials.
- [ ] Confirm that protected endpoints reject unauthenticated
  requests.
- [ ] Confirm that a customer cannot access administrator-only
  operations.
- [ ] Confirm that logout invalidates the active session.
- [ ] Confirm that token invalidation works where JWT authentication
  is enabled.
Product catalogue and administration
- [ ] Retrieve products from PostgreSQL.
- [ ] Reject invalid product values.
- [ ] Confirm that a customer cannot add or update products.
- [ ] Confirm that an administrator can perform permitted product
  operations.
- [ ] Confirm that a product update without a new image does not
  accidentally remove the existing image.
Cart and orders
- [ ] Add a product to the cart.
- [ ] Add the same product again and verify the intended quantity
  behavior.
- [ ] Update a cart item's quantity.
- [ ] Remove a cart item.
- [ ] Reject zero, negative, non-integer, or excessive quantities as
  appropriate.
- [ ] Reject quantities that exceed available stock.
- [ ] Confirm that cart totals use database prices.
- [ ] Place an order and verify the order and order-item records.
- [ ] Confirm that purchase-time prices remain unchanged after a
  catalogue price update.
- [ ] Confirm that a customer cannot view another customer's order.
- [ ] Confirm that failed order creation does not leave partial
  records or incorrectly clear the cart.
Payments
- [ ] Complete a successful sandbox payment.
- [ ] Confirm that the server verifies the provider notification.
- [ ] Reject invalid webhook signatures.
- [ ] Test failed and cancelled payments.
- [ ] Test repeated webhook notifications and ensure they do not
  create duplicate payment effects.
- [ ] Confirm that an unverified browser redirect cannot mark an order
  as paid.
General reliability
- [ ] Test invalid request bodies.
- [ ] Test missing required fields.
- [ ] Test database failures and error responses.
- [ ] Confirm that secrets are not exposed in frontend files or API
  responses.
- [ ] Confirm that the application works with production environment
  configuration.
Security considerations
Before deploying Galaxy-Shop publicly:
- Use a strong, unique session secret stored in environment variables.
- Use HTTPS and secure session cookies in production.
- Keep database credentials, Cloudinary credentials, JWT secrets, and
  payment secrets out of source control.
- Use parameterized SQL queries.
- Validate all request data on the server.
- Enforce authorization in backend middleware and route handlers.
- Never trust prices, roles, stock values, or payment results supplied
  by the browser.
- Verify payment webhooks using the provider's documented signature
  process.
- Make payment and order operations safe against duplicate requests.
- Use database transactions for multi-step operations that must remain
  consistent.
- Limit upload file types and sizes, and validate uploaded files.
- Return useful error messages without exposing stack traces, secrets,
  or internal database details.
- Review dependency versions and update vulnerable packages before
  release.
This README describes the application's intended security boundaries. A
production security review and deployment-specific configuration should
still be performed against the actual source code and hosting
environment.
Deployment notes
A production deployment should provide:
1. A Node.js hosting environment.
2. A managed or hosted PostgreSQL database.
3. Environment variables configured through the hosting provider's
   secret/configuration manager.
4. HTTPS with secure cookie settings.
5. Correct CORS and trusted-proxy settings if the deployment
   architecture requires them.
6. Cloudinary credentials and upload configuration.
7. Safepay production credentials only after the sandbox workflow has
   been fully tested and the merchant account is approved.
8. A publicly reachable webhook URL configured with the payment
   provider.
9. A database backup and recovery plan.
10. A clear process for applying schema changes.
Do not deploy with development secrets, test credentials, or insecure
cookie settings.
Future improvements
Possible extensions after the current project requirements are stable:
- Automated unit and integration tests.
- Product reviews and ratings.
- Wishlist functionality.
- Pagination and more advanced catalogue filtering.
- Email notifications for order and payment updates.
- Audit logs for administrator actions.
- Monitoring, structured logging, and automated database backups.
These are optional extensions, not prerequisites for the features
documented above.
Project status
Galaxy-Shop's core project scope covers the customer storefront, product
catalogue, accounts, role-based administration, shopping cart, order
management, payment integration, testing, and deployment preparation.

For an academic demonstration, walk through the complete lifecycle:

Browse products → Register/Login → Add to cart → Place order →
Complete sandbox payment → View order history → Administrator updates
fulfilment status.

This demonstrates how the frontend, backend, database, authentication,
authorization, and payment provider work together.
Author
Galaxy-Shop
Repository:
moshin-mustafa/Galaxy-Shop