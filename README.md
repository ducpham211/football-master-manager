# Football Master Manager 🏆

A modern, full-stack web application for managing football tournaments. Create, manage, and track football leagues and knockout cups with a beautiful, interactive, and responsive user interface.

## ✨ Features

- **Tournament Formats:** Support for League (round-robin) and Knockout (single elimination) formats.
- **Team Management:** Add teams, assign group divisions, and manage player rosters with squad numbers.
- **Match Tracking:** Record and update match scores with an intuitive and interactive match card UI.
- **Standings Calculation:** Automatically calculates team standings (points, goal difference, goals for) as match results are updated.
- **Premium UI/UX:** Built with a stunning dark mode default, minimalist aesthetics, and interactive 3D
  effects using Framer Motion and Bento Grid layouts.
- **Responsive Design:** Fully responsive and mobile-friendly interface.

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, Server Actions)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Database ORM:** [Prisma](https://www.prisma.io/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Forms & Validation:** React Hook Form & Zod

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- A PostgreSQL database (or your preferred SQL database supported by Prisma)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/ducpham211/football-master-manager.git
   cd football-master-manager
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the root directory and add your database connection string:

   ```env
   DATABASE_URL="your-database-connection-string"
   ```

4. Run Database Migrations:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. Start the Development Server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/ducpham211/football-master-manager/issues).

## 📝 License

This project is licensed under the MIT License.
