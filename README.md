<div align="center">
  <img src="https://socialify.git.ci/ducpham211/football-master-manager/image?description=1&font=Inter&language=1&name=1&owner=1&pattern=Circuit%20Board&theme=Dark" alt="Football Master Manager" width="640" height="320" />
  
  <br/>
  
  # 🏆 Football Master Manager
  
  **A platform that allows users to create and manage football tournaments, featuring an automated points calculation, ranking, and match scheduling system.**

[![Next.js](https://img.shields.io/badge/Next.js-14+-black.svg?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg?logo=react)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth/DB-green.svg?logo=supabase)](https://supabase.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-blue.svg?logo=prisma)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## ✨ Features

- **Secure Authentication** via Supabase (Email & Password)
- **Flexible Tournament Creation** (League & Knockout) with customizable team counts
- **Round-robin Algorithm** for automatic, fair, and accurate match scheduling
- **Live Standings & Leaderboard** with automated points calculation
- **Automated Match Simulation** based on team power ratings
- **Modern & Optimized UI** featuring Dark mode, Shadcn UI, and Framer Motion
- **Data Security & Privacy** enforced by PostgreSQL Row Level Security (RLS)

## 🏗 Architecture

```mermaid
graph TD
    Client[Next.js Client Components] --> Server[Next.js Server Actions / APIs]
    Server --> Prisma[Prisma ORM]
    Server --> SupabaseAuth[Supabase Auth]
    Prisma --> PostgreSQL[(Supabase PostgreSQL)]
    Client --> Zustand[Zustand / React Query State]
```

## 🛠 Tech Stack

| Layer     | Technology                          |
| :-------- | :---------------------------------- |
| Frontend  | Next.js 14+ (App Router), TypeScript, Tailwind CSS |
| Backend   | Supabase (Auth, PostgreSQL, Storage)|
| ORM       | Prisma                              |
| UI/UX     | Shadcn UI, Lucide Icons, Framer Motion |
| State     | React Query (TanStack Query), Zustand |

## 🚀 Getting Started

**Prerequisites:**

- **Node.js 18+** (nvm recommended)
- **Supabase Project** (or PostgreSQL 15+ local)
- **Git**

### Step 1: Clone the repository and install dependencies

```bash
git clone https://github.com/ducpham211/football-master-manager.git
cd football-master-manager
npm install
```

### Step 2: Configure environment variables

Create a `.env` file in the root directory with your Supabase connection parameters:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your_project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_anon_key>
SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>
DATABASE_URL=postgresql://postgres:<password>@db.<your_project>.supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:<password>@db.<your_project>.supabase.co:5432/postgres
```

### Step 3: Initialize database with Prisma

Run the following commands to create tables, apply the schema, and seed sample data into the database:

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

> **Note:** Do not forget to run the SQL scripts in the Supabase SQL Editor to configure the User Synchronization Trigger and Row Level Security (RLS) mentioned in the architecture documentation.

### Step 4: Run the application

```bash
npm run dev
# Open your browser at http://localhost:3000
```

## ⚙️ Environment Variables

| Variable                        | Description                                           |
| :------------------------------ | :---------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase API URL                                      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Key for Client-side requests                   |
| `SUPABASE_SERVICE_ROLE_KEY`     | Secret Key for Server-side administrative tasks       |
| `DATABASE_URL`                  | Prisma connection string (supports connection pooling)|
| `DIRECT_URL`                    | Direct connection string for Prisma Migrations        |

## 📂 Project Structure

The system is organized following the Next.js App Router architecture:

```text
football-master-manager/
├── app/
│   ├── (auth)/         # Login and Registration pages
│   ├── dashboard/      # User's tournament list management page
│   └── tournament/     # Tournament details interface (Match Schedule, Standings)
├── components/         # Shared UI components (Shadcn, Form, Card...)
├── lib/
│   ├── supabase/       # Supabase connection configuration for Client & Server
│   └── ...             # Core algorithms handling tournament logic
├── prisma/             # Database schema declarations and data seed scripts
├── middleware.ts       # Middleware to protect routes requiring authentication
└── tailwind.config.ts  # Color system and UI framework configuration
```

## 🔌 Core Logic Overview

| Module | File | Description |
| :----- | :--- | :---------- |
| **Scheduler** | `lib/tournament-scheduler.ts` | Automatic Round-robin match scheduling algorithm. |
| **Standings** | `lib/standings-calculator.ts` | Point calculation, goal difference, and team ranking logic. |
| **Simulator** | `lib/match-simulator.ts` | Match outcome simulation based on team power ratings. |
| **Database**  | `prisma/schema.prisma` | Entity declarations (User, Tournament, Team, Match). |

## ✍️ Author

**Pham Viet Duc** - [GitHub](https://github.com/ducpham211)

- [LinkedIn](https://linkedin.com/in/viet-duc-pham)
