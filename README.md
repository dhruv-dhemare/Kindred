# Kindred

Kindred is a full-stack store rating platform where people can discover stores, submit ratings from one to five, and manage their own account. Administrators manage the platform, store owners monitor feedback, and normal users can explore and rate stores.

## Stack

- React with Vite for the web client
- Express.js for the REST API
- PostgreSQL for persistent storage
- JWT authentication
- Zod validation
- bcrypt password hashing

## Features

### Administrator

- Dashboard totals for users, stores, and ratings
- Create administrators, normal users, and store owners
- Create stores and assign store owners
- Search and sort people and stores
- View store averages and owner ratings

### Normal user

- Register and sign in
- Browse all stores
- Search by store name or address
- Submit and update ratings from one to five
- Change password
- Sign out

### Store owner

- Sign in securely
- View the assigned store
- View the average rating and rating count
- View people who submitted ratings
- Change password
- Sign out

## Validation

- Names must contain 20 to 60 characters
- Addresses must contain no more than 400 characters
- Passwords must contain 8 to 16 characters, one uppercase letter, and one special character
- Emails must use a valid email format
- Ratings must be integers between one and five
- Each user can have one rating per store, with later submissions updating the existing rating

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer

## Local setup

From the project root:

```powershell
npm install
npm run install:all
```

Create a PostgreSQL database named `store_rating`, then create the backend environment file:

```powershell
Copy-Item server\.env.example server\.env
```

Update `server/.env` with the PostgreSQL connection string and a long JWT secret. The default connection string is:

```text
postgresql://postgres:postgres@localhost:5432/store_rating
```

Apply the schema and insert the starter accounts:

```powershell
npm run db:migrate
npm run db:seed
```

Start the client and API together:

```powershell
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The API health endpoint is available at [http://127.0.0.1:4000/api/health](http://127.0.0.1:4000/api/health).

## Starter accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@example.com` | `Admin@1234` |
| Normal user | `user@example.com` | `User@1234` |
| Store owner | `owner@example.com` | `Owner@1234` |

The seed script is safe to run repeatedly because it does not duplicate accounts or stores with existing emails.

## Included sample data

On a fresh database, running `npm run db:seed` creates four stores with deliberately different ratings so the application is useful immediately after setup:

| Store | Example average | Reviews |
| --- | ---: | ---: |
| The Courtyard Coffee House | 5.00 | 4 |
| Neighborhood Market and Goods | 4.75 | 4 |
| Saffron Wellness and Care | 4.25 | 4 |
| Mango Leaf Family Grocers | 3.00 | 4 |

It also creates three additional normal users and three additional store owners. All seeded normal users use `User@1234`; all seeded store owners use `Owner@1234`. Sign in as a normal user to browse the different averages and submit a rating, or sign in as a store owner to view the feedback for that owner's store.

## Project structure

```text
client/       React application
database/     PostgreSQL schema
server/       Express API, migrations, seed data, and tests
```

## Verification commands

Run the backend tests:

```powershell
npm test
```

Build the frontend:

```powershell
npm run build
```

Run dependency security audits:

```powershell
npm audit --omit=dev --prefix server
npm audit --omit=dev --prefix client
```

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/password`
- `GET /api/admin/stats`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `GET /api/admin/stores`
- `POST /api/admin/stores`
- `GET /api/stores`
- `PUT /api/stores/:storeId/rating`
- `GET /api/owner/dashboard`

All protected endpoints require a bearer token from the login response.
