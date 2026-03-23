<div align="center">
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/home.svg" alt="StayHub Logo" width="100" height="100">
  
  # 🏡 StayHub
  **Hệ Thống Quản Lý Trọ & Căn Hộ Dịch Vụ Toàn Diện**
  
  [![Next.js](https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
</div>

---

## 🌟 Giới thiệu (Overview)

**StayHub** là nền tảng quản lý nhà trọ và căn hộ dịch vụ (CHDV) hiện đại, được xây dựng với mục tiêu tự động hóa tối đa luồng công việc của chủ trọ. Từ việc quản lý thông tin khách hàng, phòng ốc đến tính toán phức tạp các mặt hàng điện, nước, dịch vụ phát sinh hằng tháng — tất cả đều có thể được xử lý chỉ bằng vài cú click chuột với sự chính xác tuyệt đối.

Với giao diện Glassmorphism độc đáo, trực quan và cực kỳ thân thiện, StayHub mang đến trải nghiệm phần mềm cao cấp, chuyên nghiệp vượt xa các bảng tính Excel truyền thống.

---

## 🚀 Tính năng Nổi bật (Key Features)

### 🚪 1. Quản lý Phòng Trọ (Room Management)
- Quản lý trạng thái phòng ở Thời gian Thực (Trống, Đang ở, Bảo trì).
- Cấu hình sức chứa tối đa và tự động tính **Phụ thu vượt người** khi cần.
- Bảng giá phòng cấu hình linh hoạt.

### 👥 2. Quản lý Khách Thuê (Tenant Management)
- Lưu trữ mọi thông tin hợp đồng, giấy tờ (CCCD/CMND), quê quán, số điện thoại.
- **Đăng ký dịch vụ cố định:** Khách vào ở có thể đăng ký độc lập từng dịch vụ (Wifi, Rác, Gửi xe theo số lượng).
- Quản lý tài khoản đăng nhập để khách thuê dễ dàng đăng nhập tra cứu mức tiêu thụ.

### ⚡ 3. Quản lý Chỉ Số Điện / Nước (Meter Readings)
- Chốt chỉ số điện & nước hàng tháng cho từng phòng một cách bảo mật.
- Theo dõi lịch sử sử dụng để giải đáp thắc mắc của người thuê minh bạch nhất.

### 🧾 4. Hệ Thống Hóa Đơn Tự Động (Smart Invoicing System)
- **Tính toán cực kỳ thông minh:** Tự động lấy số khối nước, số ký điện, ghép cùng với gói dịch vụ cố định (rác, wifi, x2 xe máy) mà khách đã ký hợp đồng.
- **Phụ thu linh hoạt:** Cho phép chủ nhà tự ý thêm các khoản phát sinh đột xuất (Kèm **Ghi Chú Phụ Thu**, vd: *"Tiền thay mặt kính vỡ", "Mua bóng đèn mới"*).
- **Tính năng XEM TRƯỚC (Preview Mode):** Đây là bệ phóng minh bạch tuyệt đối, hệ thống mô phỏng 100% hóa đơn thành tiền với các thông số trích xuất rõ ràng trước khi chủ nhà chốt "Tạo Hóa Đơn".
- Quản lý trạng thái linh hoạt: "Đã thu tiền" & "Chờ thanh toán".

### 🛠️ 5. Quản lý Sự Cố - Issue Tracker (Báo Lỗi & Sửa Chữa)
- Khách thuê báo sự cố điện/nước/vệ sinh... thông qua nền tảng.
- Hệ thống Kanban board dành cho chủ trọ để nắm bắt tiến độ sửa chữa, phân cập trạng thái (*Open, In Progress, Resolved, Closed*).

---

## ⚙️ Công Nghệ Sử Dụng (Tech Stack)

| Hạng mục | Công nghệ sử dụng | Mức độ trải nghiệm |
| -------- | ---------------- | ------------------ |
| **Framework** | Next.js 15 (App Router) | High Performance & SEO |
| **Frontend** | React 19, Tailwind CSS | UI/UX hiện đại, Glassmorphism design |
| **Icons & UI** | Lucide React | Clean & Minimalist Aesthetics |
| **Backend API** | Next.js API Routes | Tích hợp sâu, Serverless Backend |
| **Database** | MongoDB (Mongoose) | Schema linh hoạt, tốc độ truy vấn cao |

---

## 🛠️ Cài đặt & Chạy ứng dụng (Getting Started)

### 1. Yêu cầu hệ thống (Prerequisites)
- [Node.js](https://nodejs.org/) (phiên bản >= 18.x.x)
- [Git](https://git-scm.com/)
- Project thuộc CSDL MongoDB (Local hoặc [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)).

### 2. Thiết lập dự án

Clone repository về máy:
```bash
git clone https://github.com/your-username/stayhub.git
cd stayhub
```

Cài đặt các gói phụ thuộc (Dependencies):
```bash
npm install
```

Thiết lập file biến môi trường (Environment Variables) bằng cách tạo file `.env.local` ở thư mục gốc:
```env
# MongoDB Connection String
MONGODB_URI=mongodb://127.0.0.1:27017/stayhub
```

Khởi chạy hệ thống ở môi trường Development:
```bash
npm run dev
```

Mở trình duyệt và truy cập `http://localhost:3000` để bắt đầu trải nghiệm!

---

## 📸 Giao diện ứng dụng (Gallery / Screenshots)

*(Sắp ra mắt - Place your awesome screenshots here)*
> **Tip:** Chụp ảnh Hóa Đơn Preview và Bảng Kanban Quản lý để mọi người thấy thiết kế đỉnh cao của bạn.

---

<p align="center">
  Sản phẩm được tạo ra mang tính Cách Mạng hóa quản lý Căn hộ trọ cho riêng bạn. 
  <br /><b>Made with ❤️ by Your Name</b>
</p>
