# Cấu trúc Source Code: Football Tournament Manager

Dự án này là một ứng dụng web quản lý giải đấu bóng đá được xây dựng dựa trên các công công nghệ hiện đại bao gồm Next.js 16 (App Router), React 19, Prisma (ORM), Supabase (Auth/DB), và Tailwind CSS 4.

Dưới đây là mô tả chi tiết về cách tổ chức source code trong dự án:

## 1. Cấu trúc thư mục gốc (Root Directory)

- **`app/`**: Thư mục lõi của Next.js App Router, chứa toàn bộ các routes (đường dẫn), layouts, và pages của ứng dụng.
- **`components/`**: Chứa các React components có thể tái sử dụng.
- **`lib/`**: Chứa các utility functions (hàm tiện ích), cấu hình, và các logic xử lý chung.
- **`prisma/`**: Chứa Prisma schema để định nghĩa cấu trúc cơ sở dữ liệu và các file cập nhật/seed dữ liệu (`seed.ts`, migrations...).
- **`public/`**: Chứa các file tĩnh (static assets) như hình ảnh, biểu tượng (`favicon.ico`), font chữ... được phục vụ trực tiếp tới client.
- **`scripts/`**: Chứa các tập lệnh thực thi ngoài lề phục vụ cho việc build, deploy hoặc duy trì hệ thống.
- Các file cấu hình hệ thống:
  - `package.json` / `package-lock.json`: Quản lý dependencies (các thư viện sử dụng) và define scripts của Node.js.
  - `next.config.ts`: Cấu hình cho Next.js framework.
  - `tailwind.config.ts` (nếu có) / `postcss.config.mjs`: Cấu hình cho Tailwind CSS.
  - `tsconfig.json`: Cấu hình cho TypeScript.
  - `middleware.ts`: Middleware của Next.js xử lý logic trước khi request tiếp cận route (đặc biệt thường để kiểm tra xác thực Supabase).

---

## 2. Thư mục `app/` (Routing & Pages)

Sử dụng kiến trúc App Router của Next.js:

- **`app/globals.css`**: Định nghĩa CSS toàn cục (global stylesheets), và các biến thiết kế của Tailwind/shadcn.
- **`app/layout.tsx`**: Root layout bọc xung quanh toàn bộ ứng dụng, load font, thêm thẻ `<html>`, `<body>`, và các context providers chung (ví dụ React Query, Theme).
- **`app/page.tsx`**: Trang chủ (Landing page).
- **`app/(auth)/`**: Route group cho xác thực người dùng (login, register...). Việc đặt trong ngoặc đơn cấu trúc folder giúp không làm ảnh hưởng trực tiếp đến URL của trình duyệt (URL sẽ là `/login` không có `/auth/`).
  - `login/`: Chứa file `page.tsx` giao diện trang đăng nhập.
  - `register/`: Chứa file `page.tsx` giao diện trang đăng ký.
  - `actions.ts`: Các Server Actions (hàm chạy trên server) xử lý đăng ký, đăng nhập.
- **`app/dashboard/`**: Trang điều khiển quản lý chung của hệ thống dành cho user đã đăng nhập.
- **`app/tournament/`**: Các route phục vụ xem giải đấu hoặc quản trị chi tiết một giải đấu.
  - `create/`: Route cho việc tạo giải đấu mới.
  - `[id]/`: Route linh động (Dynamic route), hiển thị thông tin hoặc bảng điều khiển riêng dựa trên ID của giải đấu đang truy cập.

---

## 3. Thư mục `components/` (UI & React Components)

Tách biệt các thành phần giao diện nhỏ để dùng lại nhiều nơi:

- **`components/ui/`**: Chứa các thành phần UI chung nhất, nhỏ nhất (thường sử dụng Shadcn-UI kết hợp Radix UI và Tailwind). Gồm có: `button.tsx`, `card.tsx`, `input.tsx`, `dialog.tsx`, `form.tsx`, `select.tsx`, v.v...
- Các components khác như `theme-provider.tsx` chịu trách nhiệm cài đặt Dark/Light mode.
- Cấu trúc chung là phân mảng rõ UI cơ bản không dính dáng đến logic bussiness với các component có chứa logic.

---

## 4. Thư mục `lib/` (Utilities & Core Logic)

Nơi lưu trữ những code logic phức tạp, kết nối DB/Auth, hoặc các hàm hỗ trợ chung không phải UI component:

- **`prisma.ts`**: Cấu hình và export Prisma Client (singleton instace) thao tác với CSDL PostgreSQL.
- **`lib/supabase/`**: Chứa các hàm khởi tạo Supabase Client.
  - `client.ts`: Supabase client cấp Browser (truy cập trên trình duyệt).
  - `server.ts`: Supabase client cấp Server (dùng trong Server Actions hoặc Server Components để đảm bảo an toàn, bảo mật).
  - `middleware.ts`: Hàm cập nhật session xử lý xác thực qua Request middleware.
- **`utils.ts`**: Các helper function ngắn (v.d. hàm `cn()` thường dùng cho class-variance-authority hoặc tailwind-merge khi nối class css).
- Xử lý mảng Bóng đá chuyên biệt:
  - `match-simulator.ts`: Viết logic mô phỏng trận đấu tự động.
  - `standings-calculator.ts`: Tính toán cập nhật bảng xếp hạng tỉ số điểm thắng thua...
  - `tournament-scheduler.ts`: Tạo lịch thi đấu cho các đội bóng tự động.

---

## 5. Cấu trúc Database (Thư mục `prisma/`)

- **`schema.prisma`**: Tệp lõi của DB. Định nghĩa các bảng (models/tables) như `User`, `Tournament`, `Team`, `Match`, `Player`... bằng ngôn ngữ khai báo của Prisma. Từ đây sẽ tự động gen ra Prisma Client Typings và quản lý DB.
- **`migrations/`**: Chứa lịch sử các file SQL đã cập nhật lên CSDL giúp tracking và deploy dễ dàng.
- **`seed.ts`**: File mẫu đổ dữ liệu seeding vào CSDL khi lập trình (mockup data initial).

## Tóm gọn Luồng làm việc (Data Flow)

1. **Request -> Middleware**: `middleware.ts` kiểm tra yêu cầu và xem user đã có cookie xác thực từ Supabase hay chưa.
2. **Server Components (`app/`)**: Trực tiếp call DB bằng `lib/prisma.ts` lấy trực tiếp dữ liệu tĩnh gửi về client hoặc lấy qua `lib/supabase/server.ts` nếu liên quan Auth cụ thể.
3. **Client Components**: Nơi người dùng thực hiện tương tác UI (ví dụ `<form>`, `<button>`). Để gọi logic cập nhật, client sẽ trigger Server Actions.
4. **Server Actions (`actions.ts` hoặc các handler)**: Chạy phía server, tác động đến cơ sở dữ liệu (Prisma), sau đó dùng `revalidatePath` thông báo Next.js cập nhật lại UI mới nhất cho client.
