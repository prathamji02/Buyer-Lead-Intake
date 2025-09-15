# Mini Buyer Lead Intake App

This is a full-stack web application built with Next.js and Prisma to capture, list, and manage buyer leads. It includes features like server-side rendering, pagination, filtering, search, and CSV import/export.

---

## Features

- **Lead Management:** Full CRUD (Create, Read, Update) functionality for buyer leads.
- **Dynamic List View:** A server-rendered, paginated list of all leads.
- **Powerful Filtering:** URL-synced filters for city, property type, status, and timeline.
- **Debounced Search:** Fast, efficient search by name, email, or phone number.
- **Data Import/Export:** Bulk import from CSV and export of the currently filtered list to CSV.
- **Lead History:** Tracks all changes made to a lead.
- **Security:** Includes ownership checks and rate limiting on key actions.
- **Validation:** Robust, schema-based validation on both the client and server.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Database:** PostgreSQL (hosted on Supabase)
- **ORM:** Prisma
- **Validation:** Zod
- **Styling:** Tailwind CSS
- **Testing:** Jest
- **Rate Limiting:** Upstash Redis

---

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

- Node.js (v18 or later)
- Git
- A Supabase account (for the database)
- An Upstash account (for rate limiting)

### Setup Instructions

1.  **Clone the repository:**
    ```bash
    git clone [YOUR_GITHUB_REPOSITORY_URL]
    cd buyer-lead-intake
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of the project by copying the example file:
    ```bash
    cp .env.example .env
    ```
    Now, fill in your credentials in the `.env` file:
    ```env
    DATABASE_URL="YOUR_SUPABASE_POSTGRES_CONNECTION_STRING"
    UPSTASH_REDIS_REST_URL="YOUR_UPSTASH_REDIS_URL"
    UPSTASH_REDIS_REST_TOKEN="YOUR_UPSTASH_REDIS_TOKEN"
    ```

4.  **Run database migrations:**
    This will set up your database schema based on the Prisma schema file.
    ```bash
    npx prisma migrate dev
    ```

5.  **(Optional) Seed the database with dummy data:**
    To populate the app with 15 fake leads for testing:
    ```bash
    npx prisma db seed
    ```

6.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:3000`.

---

## Design Notes

### Validation
Validation is handled by **Zod**. A single schema for a "buyer" is defined in `src/lib/schemas.ts`. This schema is the single source of truth and is used in two places:
1.  **Client-Side:** In the React forms (`/buyers/new` and `/buyers/[id]`) for instant user feedback.
2.  **Server-Side:** Inside the Server Actions (`/buyers/actions.ts`) to ensure data integrity before it's written to the database. This prevents malicious or malformed data from ever reaching the database.

### SSR vs. Client Components
The application follows the modern Next.js App Router paradigm:
-   **Server Components** are used by default for pages that primarily fetch and display data (e.g., the main `/buyers` list page, the `/buyers/[id]` detail page). This allows for fast, efficient data fetching directly from the database on the server.
-   **Client Components** (`'use client'`) are used for any component that requires interactivity, state, or browser-only APIs (e.g., `BuyerFilters.tsx`, `EditForm.tsx`). This pattern optimizes performance by only sending the necessary JavaScript to the browser.

### Ownership Enforcement
Ownership is enforced on the backend within the `updateBuyerAction` server action. Before an update is performed, the original lead is fetched from the database. Its `ownerId` is then compared against the ID of the currently authenticated user. If they do not match, the action is rejected with an authorization error.

---

## Project Status

### What's Done
- [x] Create Lead Page & Logic
- [x] List & Search Page (SSR, Pagination, Filters, Debounced Search)
- [x] View & Edit Page (with Concurrency Check & History)
- [x] CSV Import (with row-by-row validation in a transaction)
- [x] CSV Export (respects current filters)
- [x] Ownership & Auth (simple hardcoded user, logic in place)
- [x] Zod Validation (Client & Server)
- [x] Unit Test (for Zod schema)
- [x] Rate Limiting (on create/update actions)

### What's Skipped (and Why)
-   **Real Authentication:** A simple hardcoded user ID was used to focus on the core application logic as per the "simple magic link or demo login" requirement.
-   **"Nice-to-have" Features:** Focused on delivering a high-quality implementation of all "must-have" features first.