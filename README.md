# Store Rating Platform

A full-stack, role-based web application that allows users to submit and manage ratings for stores. Built for the Intern Challenge, this platform features dedicated dashboards for System Administrators, Store Owners, and Normal Users, unified under a secure, JWT-based authentication system.

---

## 1. Project Overview

The Store Rating Platform enables users to interact with physical or digital store entities by leaving 1–5 star ratings. 
The system is divided into three access levels:
- **Administrators** control the entire platform, adding new users and stores, and viewing overall statistics.
- **Store Owners** get a specialized dashboard to view exactly who has rated their stores and what their average score is.
- **Normal Users** can browse all stores in the system, search/filter them, and manage their own ratings.

---

## 2. Features

### Admin
- **Dashboard Statistics:** View real-time counts of Total Users, Total Stores, and Total Ratings.
- **Manage Users:** Add new users (assigning them `ADMIN`, `NORMAL`, or `STORE_OWNER` roles). Filter, sort, and view individual user details (including store aggregates for owners).
- **Manage Stores:** Create new stores and map them directly to registered Store Owners.
- **Data Tables:** Highly responsive data tables with Ascending/Descending sorting for key columns.

### Normal User
- **Self-Service Signup:** Public registration form with immediate access to the platform.
- **Store Listing:** View all available stores along with their overall average rating.
- **Search & Filter:** Search for specific stores by Name or Address.
- **Interactive Ratings:** Submit a 1-5 star rating for any store. Modify or update previously submitted ratings seamlessly.
- **Security:** Ability to update their own password securely.

### Store Owner
- **Owner Dashboard:** A customized view summarizing the performance of their assigned stores.
- **Rating Details:** See a complete list of users who have rated their store and the exact rating submitted.
- **Security:** Ability to update their own password securely.

---

## 3. Tech Stack

- **Frontend:** React.js + Vite, React Router v6, TailwindCSS, Zod (Validation), React Hook Form, Sonner (Toasts)
- **Backend:** Next.js 14 (App Router, API Routes in `/app/api/`)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT (JSON Web Tokens) via `httpOnly` secure cookies
- **Security:** Bcrypt (Password Hashing), Middleware Route Protection

---

## 4. Database Setup

The backend utilizes a **PostgreSQL** database. 

1. **Install PostgreSQL** on your local machine (or use a hosted provider like Neon/Supabase).
2. Open your psql terminal or pgAdmin.
3. **Create the database:**
   ```sql
   CREATE DATABASE store_rating;
   ```

---

## 5. Environment Variables

Navigate to the `backend/` directory and locate (or create) the `.env` file:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/store_rating?schema=public"

# Secret key for signing JWTs
JWT_SECRET="super-secret-key-for-dev"
```
*(Ensure the username `postgres`, password `postgres`, and port `5432` match your local PostgreSQL configuration.)*

---

## 6. Prisma Commands

Once your `.env` is configured, push the database schema to your PostgreSQL instance:

```bash
cd backend
npx prisma db push
```

*(Optional) Generate the Prisma Client explicitly if required:*
```bash
npx prisma generate
```

---

## 7. Run Instructions

You will need to run both the Frontend (Vite) and Backend (Next.js) servers simultaneously.

### Backend Setup
```bash
cd backend
npm install
npm run dev
```
*The backend API will start on `http://localhost:3000`.*

### Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The frontend application will start on `http://localhost:5173`.*

---

## 8. Default Admin Credentials

If you have seeded the database or manually created the first admin, use these credentials to log in and bootstrap the platform:

- **Email:** `admin@platform.com`
- **Password:** `Admin@123`

---

## 9. Project Folder Structure

```
store-rating-platform/
│
├── backend/                  # Next.js API Environment
│   ├── app/api/              # Next.js API Routes (Controllers)
│   ├── lib/                  # Prisma DB Client & Zod Validations
│   ├── prisma/               # Prisma Schema & Migrations
│   └── middleware.ts         # JWT Authentication & Role Guards
│
├── frontend/                 # React + Vite Environment
│   ├── src/
│   │   ├── api/              # Axios Client (Interceptors & BaseURL)
│   │   ├── components/       # Reusable UI Components (Tables, Stars)
│   │   ├── context/          # React Context (Auth State)
│   │   └── pages/            # Role-based Dashboards (Admin, Owner, User)
│   └── vite.config.ts        # Vite configuration (Tailwind V4 Plugin)
│
└── README.md
```

---

## 10. API Overview

| Method | Endpoint                  | Description                           | Protected By      |
|--------|---------------------------|---------------------------------------|-------------------|
| POST   | `/api/auth/login`         | Unified user login                    | Public            |
| POST   | `/api/auth/register`      | Normal user signup                    | Public            |
| POST   | `/api/auth/logout`        | Clears JWT cookie                     | Public            |
| PATCH  | `/api/auth/password`      | Update current user password          | Token             |
| GET    | `/api/admin/stats`        | Fetch dashboard KPI counts            | `ADMIN`           |
| GET    | `/api/admin/users`        | List all users with filters/sort      | `ADMIN`           |
| POST   | `/api/admin/users`        | Create a new user (any role)          | `ADMIN`           |
| GET    | `/api/admin/users/:id`    | Fetch individual user details         | `ADMIN`           |
| GET    | `/api/admin/stores`       | List all stores with filters/sort     | `ADMIN`           |
| POST   | `/api/admin/stores`       | Create a new store                    | `ADMIN`           |
| GET    | `/api/stores`             | List stores for rating + search       | Token             |
| POST   | `/api/ratings`            | Submit a new store rating             | Token             |
| PATCH  | `/api/ratings/:id`        | Update an existing rating             | Token             |
| GET    | `/api/owner/dashboard`    | Fetch ratings for managed stores      | `STORE_OWNER`     |

---

## 11. Screenshots Section

*(Insert screenshots of your application here)*

- `[Screenshot 1: Unified Login Page]`
- `[Screenshot 2: Admin Dashboard (Stats)]`
- `[Screenshot 3: Admin User Details View]`
- `[Screenshot 4: Normal User Store Listing & Star Modal]`
- `[Screenshot 5: Store Owner Dashboard]`

---

## 12. Assignment Requirements Mapping

| Requirement | Implementation Status | Location / Detail |
|-------------|-----------------------|-------------------|
| **Role-based Authentication** | ✅ Done | Handled via `backend/middleware.ts` protecting endpoints, and `App.tsx` `<ProtectedRoute>` wrapping layouts. |
| **Admin Dashboard Stats** | ✅ Done | `/api/admin/stats` aggregates counts directly via Prisma. |
| **Admin User/Store Management** | ✅ Done | Dedicated UI pages with Zod validation. Modals map to `POST /admin/*`. |
| **User/Store Listing & Filters** | ✅ Done | Reusable `<SortableTable />` component handling debounced search, `sortBy`, and `order`. |
| **User Details & Owner Aggregates** | ✅ Done | `UserDetail.tsx` renders basic info. Conditionally calculates aggregate ratings if role is `STORE_OWNER`. |
| **Normal User Registration** | ✅ Done | Public `/register` route strictly assigns `NORMAL` role. |
| **Normal User Rating System** | ✅ Done | Dynamic Star Rating UI. Detects if previously rated and switches to `PATCH` instead of `POST`. |
| **Owner Store View** | ✅ Done | Owner dashboard displays explicit list of raters grouped by their managed stores. |
| **Zod Validations** | ✅ Done | Name (20-60), Password (8-16, 1 upper, 1 special), Address (400) verified identically on Frontend UI and Backend Routes. |
| **PostgreSQL Database** | ✅ Done | Fully configured via Prisma Provider. No SQLite fallbacks. |
