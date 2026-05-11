<div align="center">
  <img src="https://socialify.git.ci/ducpham211/football-master-manager/image?description=1&font=Inter&language=1&name=1&owner=1&pattern=Circuit%20Board&theme=Dark" alt="Football Master Manager" width="640" height="320" />
  
  <br/>
  
  # 🏆 Football Master Manager (Hệ thống Quản lý Giải đấu Bóng đá)
  
  **Nền tảng cho phép người dùng tạo và quản lý các giải đấu bóng đá, với hệ thống tính điểm, xếp hạng và lên lịch thi đấu tự động.**

[![Next.js](https://img.shields.io/badge/Next.js-14+-black.svg?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg?logo=react)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth/DB-green.svg?logo=supabase)](https://supabase.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-blue.svg?logo=prisma)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## ✨ Features

- **Hệ thống xác thực (Auth)** an toàn qua Supabase Email & Password.
- **Tạo giải đấu đa dạng** (League & Knockout) với tuỳ chỉnh số lượng đội bóng (tối đa 20 đội).
- **Thuật toán Round-robin** tự động lên lịch thi đấu công bằng và chính xác.
- **Bảng xếp hạng trực tiếp (Live Standings)** tính điểm tự động từ kết quả các trận đấu.
- **Mô phỏng trận đấu (Match Simulation)** tự động dựa trên sức mạnh (power rating) của đội bóng.
- **Giao diện hiện đại, tối ưu** với Dark mode, Shadcn UI, và Framer Motion animations.
- **Bảo mật dữ liệu** người dùng qua Row Level Security (RLS) của PostgreSQL.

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
| UI Library| Shadcn UI, Lucide Icons, Framer Motion |
| Backend   | Supabase (Auth, PostgreSQL, Storage) |
| ORM       | Prisma                              |
| State     | React Query (TanStack Query), Zustand |

## 🚀 Getting Started (Hướng dẫn cài đặt chi tiết)

**Yêu cầu hệ thống (Prerequisites):**

- **Node.js 18+** (Khuyến nghị dùng nvm)
- **Supabase Project** (hoặc PostgreSQL 15+ local)
- **Git**

### Bước 1: Clone dự án và cài đặt dependencies

```bash
git clone https://github.com/ducpham211/football-master-manager.git
cd football-master-manager
npm install
```

### Bước 2: Cấu hình biến môi trường

Tạo file `.env` tại thư mục gốc với các thông số kết nối Supabase của bạn:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your_project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_anon_key>
SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>
DATABASE_URL=postgresql://postgres:<password>@db.<your_project>.supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:<password>@db.<your_project>.supabase.co:5432/postgres
```

### Bước 3: Khởi tạo cơ sở dữ liệu với Prisma

Chạy các lệnh sau để tạo bảng, áp dụng schema và seed dữ liệu mẫu vào database:

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

> **Lưu ý:** Đừng quên chạy các SQL scripts trên Supabase SQL Editor để cấu hình Trigger đồng bộ User và Row Level Security (RLS) được đề cập trong tài liệu kiến trúc.

### Bước 4: Khởi chạy ứng dụng

```bash
npm run dev
# Mở trình duyệt tại http://localhost:3000
```

## ⚙️ Environment Variables

| Variable            | Description                     |
| :------------------ | :------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL` | URL kết nối đến Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Public Key dùng cho Client-side |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret Key dùng cho các tác vụ quản trị Server-side |
| `DATABASE_URL`      | Connection string cho Prisma (hỗ trợ connection pooling) |
| `DIRECT_URL`        | Connection string trực tiếp dùng cho Prisma Migration |

## 📂 Project Structure (Cấu trúc dự án)

```text
football-master-manager/
├── app/
│   ├── (auth)/         # Các trang đăng nhập, đăng ký
│   ├── dashboard/      # Trang quản lý giải đấu của người dùng
│   └── tournament/     # Chức năng tạo và chi tiết giải đấu (lịch, xếp hạng)
├── components/         # Các thành phần UI tái sử dụng (Shadcn, Form, Card)
├── lib/
│   ├── supabase/       # Cấu hình Supabase Client & Server
│   └── ...             # Các thuật toán cốt lõi (xếp lịch, tính điểm, mô phỏng)
├── prisma/             # Schema thiết kế DB và script seed dữ liệu
├── middleware.ts       # Bảo vệ các routes yêu cầu xác thực
└── tailwind.config.ts  # Cấu hình màu sắc, theme và UI framework
```

## 🔌 Core Logic Overview

| Module | File | Description |
| :----- | :--- | :---------- |
| **Scheduler** | `lib/tournament-scheduler.ts` | Thuật toán sinh lịch thi đấu Round-robin tự động. |
| **Standings** | `lib/standings-calculator.ts` | Logic tính điểm, hệ số và xếp hạng đội bóng. |
| **Simulator** | `lib/match-simulator.ts` | Xử lý tỷ lệ thắng/thua dựa trên Power Rating. |
| **Database**  | `prisma/schema.prisma` | Khai báo các Entities (User, Tournament, Team, Match). |

## ✍️ Author

**Pham Viet Duc** - [GitHub](https://github.com/ducpham211)

- [LinkedIn](https://linkedin.com/in/viet-duc-pham)
