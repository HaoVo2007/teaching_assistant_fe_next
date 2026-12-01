# Teaching Assignment – UI Design System

**Version:** 1.2  
**Trạng thái:** Màn Kho câu hỏi theo bản thiết kế mềm. Nút gờ Duolingo vẫn dùng ở form và hộp thoại.
**Framework:** Next.js + TypeScript + Tailwind CSS + shadcn/ui  
**Design inspiration:** Duolingo  
**Design direction:** Modern EdTech – Fresh, Colorful & Friendly

---

## 1. Design Philosophy

Teaching Assignment là nền tảng hỗ trợ giáo viên tiểu học quản lý hoạt động giảng dạy, ngân hàng câu hỏi, lớp học, bài tập và trò chơi giáo dục.

Thiết kế giao diện cần đáp ứng:

- Hiện đại, thân thiện và dễ sử dụng.
- Màu sắc tươi sáng nhưng không quá sặc sỡ.
- Bố cục rõ ràng, dễ tìm kiếm và thao tác.
- Phù hợp với giáo viên sử dụng hàng ngày.
- Trẻ trung, vui nhộn ở những khu vực dành cho học sinh.
- Responsive trên Desktop, Tablet và Mobile.
- Đồng nhất về màu sắc, typography, spacing và component.

### Design inspiration

Tham khảo phong cách của:

- Duolingo: màu sắc, nút có gờ đậm phía dưới, chữ hoa, bo góc 16px.
- Khan Academy: bố cục giáo dục rõ ràng.
- Linear: cách tổ chức dashboard, sidebar và quản lý dữ liệu.

Không sao chép nguyên giao diện của bất kỳ sản phẩm nào. Cần xây dựng nhận diện riêng cho Teaching Assignment.

---

## 2. Typography – Font chữ

### Font chính: Nunito

Sử dụng Nunito làm font mặc định cho toàn bộ website.

Lý do:
- Chữ bo tròn, thân thiện.
- Hỗ trợ tiếng Việt tốt.
- Dễ đọc trên nhiều kích thước màn hình.
- Phù hợp với sản phẩm giáo dục.

Tích hợp thông qua `next/font/google`, không cần cài thêm package.

### Font weight

| Weight | Giá trị | Mục đích |
|---|---:|---|
| Regular | 400 | Nội dung thông thường |
| Medium | 500 | Nội dung phụ |
| SemiBold | 600 | Subtitle |
| Bold | 700 | Card title, label, select |
| ExtraBold | 800 | Heading, page title, button |

### Font size

| Thành phần | Size | Weight |
|---|---:|---:|
| Page title | 30px | 800 |
| Section title | 24px | 800 |
| Card title | 18px | 700 |
| Subtitle | 16px | 600 |
| Body text | 15px | 500 |
| Secondary text | 14px | 400 |
| Caption | 12px | 500 |
| Button | 15px | 700 |
| Label | 15px | 700 |
| Select | 15px | 700, chữ hoa |
| Input | 15px | 500 |

### Typography rules

- Không sử dụng quá nhiều font khác nhau.
- Heading cần có độ tương phản rõ ràng với body text.
- Nút bấm để chữ thường. Select giữ chữ thường trên màn kho câu hỏi.
- Ghost và Link giữ chữ thường.
- Không sử dụng font quá mảnh.
- Nội dung quan trọng cần dễ đọc và có thứ bậc rõ ràng.

---

## 3. Color Palette – Bảng màu

### 3.1. Primary colors

Màu chủ đạo của thương hiệu là xanh lá.

| Token | Hex | Mục đích |
|---|---|---|
| Primary | `#58CC02` | Button chính, thương hiệu |
| Primary Light | `#A5ED6E` | Background nhạt |
| Primary Dark | `#46A900` | Gờ dưới nút chính |

### 3.2. Secondary colors

| Token | Hex | Mục đích |
|---|---|---|
| Blue | `#1CB0F6` | Nút phụ, focus input, liên kết |
| Blue Dark | `#1899D6` | Gờ dưới nút xanh dương |
| Yellow | `#FFC800` | Điểm thưởng, chờ xử lý |
| Orange | `#FF9600` | Hoạt động, nhấn mạnh |
| Red | `#FF4B4B` | Lỗi, cảnh báo, xóa |
| Red Dark | `#E03C3C` | Gờ dưới nút xóa |
| Purple | `#9069CD` | Game, hoạt động đặc biệt |
| Navy | `#100F3E` | Màu nhấn đậm |

### 3.3. Neutral colors

| Token | Hex | Mục đích |
|---|---|---|
| White | `#FFFFFF` | Card, chữ trên nút đặc |
| Background | `#F3FAF4` | Nền dashboard, xanh bạc hà rất nhạt |
| Input Fill | `#F7F7F7` | Nền ô nhập |
| Border | `#E5E7EB` | Viền component |
| Control Border | `#E5E5E5` | Viền select và nút outline |
| Lip Gray | `#D7D7D7` | Gờ dưới nút outline |
| Placeholder | `#AFAFAF` | Chữ gợi ý trong ô nhập |
| Text | `#3C3C3C` | Nội dung chính |
| Secondary Text | `#777777` | Nội dung phụ |

### 3.4. Color usage rules

- Xanh lá: hành động chính, hoàn thành, tạo mới.
- Xanh dương: thông tin và chức năng phụ.
- Vàng: chờ xử lý, thành tích và điểm thưởng.
- Cam: hoạt động nổi bật.
- Đỏ: lỗi, xóa và cảnh báo.
- Tím: trò chơi và tính năng đặc biệt.

Không sử dụng tất cả màu với cường độ cao cùng lúc.

Ưu tiên màu nền nhạt cho Badge, Icon Container và các vùng phụ.

---

## 4. Spacing System

Sử dụng hệ thống spacing dựa trên bội số của 4px.

| Token | Size | Mục đích |
|---|---:|---|
| XS | 4px | Khoảng cách rất nhỏ |
| SM | 8px | Khoảng cách icon và text |
| MD | 16px | Khoảng cách component |
| LG | 24px | Padding Card |
| XL | 32px | Khoảng cách section |
| 2XL | 48px | Khoảng cách lớn |

### Layout rules

- Card padding: 20–24px.
- Section spacing: 24–32px.
- Form field spacing: 16px.
- Button height: 48px. Size lớn: 56px.
- Input height: 48px.
- Select height: 48px.
- Nội dung cần có khoảng trắng hợp lý.
- Không nhồi nhét quá nhiều thông tin vào một khu vực.

---

## 5. Border Radius & Shadow

| Component | Border Radius |
|---|---:|
| Button | 12px |
| Input | 16px |
| Select | 16px |
| Badge | pill |
| Card | 16px |
| Modal | 20px |
| Dropdown | 12px |
| Avatar | 50% |

### Shadow

Sử dụng shadow nhẹ, tự nhiên.

- Button đặc: gờ cứng `0 4px 0` bằng màu đậm hơn mặt nút. Không dùng shadow mờ.
- Khi nhấn: nút dịch xuống 4px và gờ biến mất. Chuyển động khoảng 100ms.
- Card: shadow nhẹ kèm border.
- Dropdown: shadow vừa phải.
- Modal: shadow rõ hơn background.

---

## 6. Component Design

### 6.1. Button

Mọi nút bấm dùng chung `Button`. Không viết class riêng cho từng màn.

- Bo góc 12px. Không bo viên thuốc, không bo vuông.
- Cao mặc định 44px. Size nhỏ 40px.
- Chữ thường, 15px, weight 700. Size nhỏ dùng 14px.
- Nút đặc, viền và xóa có gờ dưới 4px. Bấm xuống 4px thì gờ biến mất.
- Ghost và Link không có gờ.
- Icon 16px, căn giữa với chữ.

| Variant | Mặt nút | Chữ | Gờ |
|---|---|---|---|
| Primary | `#2FCB4E` | Trắng | `#249A3B` |
| Secondary | `#4C8DFF` | Trắng | `#3A74DB` |
| Outline | Trắng, viền `#E4E7EC` | `#2C2C2C` | `#E4E7EC` |
| Destructive | `#FF4B4B` | Trắng | `#E03C3C` |
| Ghost | Trong suốt | `#3C3C3C` | Không |
| Link | Trong suốt | `#1CB0F6` | Không |

### 6.2. Card

- Background trắng.
- Border nhẹ.
- Border radius 16px.
- Padding 20–24px.
- Shadow nhẹ.
- Tiêu đề rõ ràng.
- Icon có thể đặt trong vùng background màu nhạt.

### 6.3. Input

- Height 48px, bo góc 16px.
- Nền `#F7F7F7`, không viền khi chưa focus.
- Chữ 15px, weight 500. Placeholder `#AFAFAF`.
- Label phía trên, 15px, weight 700.
- Focus: nền trắng, viền `#1CB0F6`.
- Lỗi: viền `#FF4B4B`, thông báo ngay dưới ô nhập.
- Textarea dùng cùng nền, bo góc và kiểu chữ.

### 6.3.1. Select

- Height 48px, bo góc 16px.
- Nền trắng, viền 2px `#E5E5E5`.
- Chữ 15px, weight 700, in hoa.
- Placeholder `#AFAFAF`.
- Focus dùng viền `#1CB0F6`, giống input.

### 6.4. Badge

Dạng pill, nền nhạt, chữ đậm cùng họ màu. Không tô đặc.

- Success: nền `#E5F8D0`, chữ `#2F6B00`.
- Pending: nền `#FFF4CC`, chữ `#7A5600`.
- Error: nền `#FFE4E4`, chữ `#FF4B4B`.
- Information: nền `#D9F3FD`, chữ `#086A96`.
- Special: nền `#F0E9F8`, chữ `#5A3D96`.

### 6.5. Dialog

- Border radius 20px.
- Có tiêu đề và mô tả.
- Nút xác nhận và hủy rõ ràng.
- Không mở quá nhiều dialog lồng nhau.

---

## 7. Layout Design

### Dashboard Layout

Dashboard dành cho giáo viên sử dụng cấu trúc:

- Sidebar bên trái.
- Header phía trên.
- Main content ở giữa.
- Nội dung có chiều rộng hợp lý.
- Responsive trên tablet và mobile.

### Sidebar

- Rộng 248px, nền trắng, không viền phải đậm.
- Logo: cú `/common.webp` cạnh chữ Teaching `#1F7A34` và Assignment `#3DBE3A`, 17px, weight 800.
- Menu 15px, weight 700, icon Lucide 20px, không hộp màu quanh icon.
- Mục đang chọn: nền `#E9F8E4`, chữ `#2F9D32`, bo 12px, cao 44px.
- Mục thường: chữ `#4B5563`. Hover nền `#F4F7F4`.
- Badge đếm (việc cần làm, thông báo) là chấm đỏ `#FF4D4F`, chữ trắng 11px.
- Thẻ tài khoản cuối sidebar: avatar tròn, tên 14px/800, phụ đề 12px `#8B938C`, nút đăng xuất viền xám cao 40px.

### Header

Nằm trên vùng nội dung, không phải một thanh đặc.

- Trái: breadcrumb 13px/600, icon nhà và dấu `/`, chữ `#9AA39A`.
- Phải: chuông tròn trắng, bóng nhẹ, chấm đỏ; nút ngôn ngữ pill trắng có cờ và chữ 14px/700.

### Main content

- Background `#F3FAF4`.
- Card trắng.
- Nội dung có khoảng cách hợp lý.
- Page title ở đầu trang.
- Action button đặt ở vị trí dễ tìm.

---

## 8. Responsive Design

Ưu tiên Desktop nhưng vẫn phải hỗ trợ Tablet và Mobile.

### Desktop

- Sidebar cố định hoặc có thể thu gọn.
- Dashboard hiển thị nhiều cột.
- Table đầy đủ thông tin.

### Tablet

- Sidebar có thể thu gọn.
- Card chuyển thành 2 cột.
- Điều chỉnh padding.

### Mobile

- Sidebar chuyển thành Sheet hoặc Drawer.
- Card chuyển thành 1 cột.
- Table cần có cách hiển thị phù hợp.
- Button dễ thao tác bằng ngón tay.
- Không xuất hiện horizontal overflow ngoài chủ đích.

---

## 9. Icon System

Sử dụng Lucide React.

Quy tắc:

- Không sử dụng emoji thay cho icon chức năng.
- Icon có kích thước đồng nhất.
- Icon mặc định: 18–20px.
- Icon trong sidebar: 20px.
- Icon trong card: 20–24px.
- Có thể đặt icon trên nền màu nhạt.
- Không trộn nhiều bộ icon khác nhau.

---

## 10. Animation & Interaction

Animation cần nhẹ nhàng, không gây khó chịu.

Các hiệu ứng đề xuất:

- Button nhấn xuống 4px, gờ biến mất.
- Card hover nhẹ.
- Dropdown transition.
- Modal transition.
- Loading skeleton.
- Toast notification.

Không sử dụng animation quá phức tạp trong các trang quản trị.

Ưu tiên trải nghiệm nhanh, mượt và dễ sử dụng.

---

## 11. Technology Stack

| Công nghệ | Vai trò |
|---|---|
| Next.js App Router | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Lucide React | Icons |
| Sonner | Toast notifications |
| React Hook Form | Form management |
| Zod | Validation |
| TanStack Query | API state management |
| Zustand | Shared client state |
| date-fns | Date utilities |

Chỉ sử dụng thư viện khi có nhu cầu thực tế. Không triển khai tất cả ngay từ đầu.

---

## 12. Design Principles – Nguyên tắc bắt buộc

1. Toàn bộ website phải sử dụng chung Design System.
2. Không tự ý thêm màu sắc ngoài bảng màu nếu chưa có lý do.
3. Không tạo component có style khác biệt với hệ thống chung.
4. Ưu tiên tái sử dụng component.
5. Không viết CSS trùng lặp.
6. Không sử dụng quá nhiều màu nổi bật trong một màn hình.
7. Giao diện phải dễ đọc, dễ thao tác.
8. Không hy sinh UX chỉ để giao diện trông đẹp.
9. Ưu tiên accessibility và responsive.
10. Không thay đổi nghiệp vụ Backend khi chỉ đang xây dựng giao diện.

---

## 13. Product-specific UI Direction

### Teacher Dashboard

- Chuyên nghiệp, hiện đại.
- Màu xanh lá làm điểm nhấn.
- Thống kê bằng card.
- Biểu đồ và hoạt động gần đây.
- Điều hướng rõ ràng.

### Question Bank

Màn này dùng chung nút bo 12px có gờ, chữ thường.

- Nền `#F3FAF4`, có vệt sáng xanh nhạt phía trên.
- Tiêu đề trang 32px/800 `#1C1C1C`, kèm cú `/common.webp` 72px. Phụ đề 14px/500 `#8B938C`.
- Ba nút đầu trang dùng Secondary, Primary và Outline của hệ nút chung.
- Khối lọc nền trắng, bo 28px, bóng `0 10px 30px rgba(40, 80, 40, 0.04)`.
- Ô tìm cao 48px, nền `#F5F6F7`, bo 16px, chữ 15px. Nhãn lọc 13px/600 `#8B938C`. Giá trị select 15px/700, không in hoa.
- Dòng đếm 14px/600 `#6B7280`. Badge trang nền `#E7F8DF`, chữ `#2F9D32`, 13px/700.
- Thẻ câu nằm ngang, bo 24px, viền `#EEF3EE`, bóng nhẹ.
- Ô icon môn 64px, bo 16px, nền nhạt theo môn.
- Badge pill 12px/700: môn màu nhạt cùng họ, khối và loại câu nền `#F3F4F6` chữ `#4B5563`, dễ `#E7F6E4`/`#3D8F2E`, trung bình `#FFF4D6`/`#B7791F`.
- Đề bài 16px/800. Phương án là pill cao 32px. Đáp án đúng viền `#7DCE63`, chữ `#2F9D32`, chấm check `#22C55E`.
- Khối thống kê nền `#E9F8E8`, bo 20px, nằm ngang: icon cột, `correct_rate` thành phần trăm màu `#22A34A`, `total_answer` màu `#1C1C1C`. Nhãn nhỏ bên dưới là "đúng" và "lượt trả lời".
- Bên phải khối thống kê: ngày `created_at` dạng dd/MM/yyyy kèm icon lịch, menu ba chấm, và nút Outline "Xem chi tiết". Nút mở trang `/dashboard/questions/[questionId]`.
- Trang chi tiết chỉ dựng bố cục. Số liệu, biểu đồ và danh sách để trống cho đến khi có `QuestionSummary`. Không gắn API và không điền dữ liệu mẫu.
- Phân trang căn giữa. Trang hiện tại là vòng tròn `#22C55E` chữ trắng 14px/800.
- Tỷ lệ đúng, lượt trả lời, trạng thái đã sử dụng, giáo viên, số thông báo và số việc cần làm chưa có API: gắn số cố định trên giao diện.

### Classrooms

- Hiển thị danh sách lớp.
- Thông tin số lượng học sinh.
- Thông tin hoạt động lớp.
- Quản lý học sinh trực quan.

### Assignments

- Quản lý bài tập đã giao.
- Trạng thái hoàn thành.
- Thời hạn nộp bài.
- Kết quả học sinh.

### Games

- Màu sắc vui nhộn.
- Icon và hình minh họa sinh động.
- Button lớn, dễ thao tác.
- Phù hợp học sinh tiểu học.

### Public Homework

- Giao diện đơn giản.
- Tập trung vào nội dung bài tập.
- Học sinh không cần tài khoản.
- Hỗ trợ thao tác trên điện thoại.

---

## 14. Implementation Roadmap

Triển khai Design System theo thứ tự:

1. Cấu hình Nunito bằng `next/font/google`. Đã xong.
2. Khai báo CSS Variables. Đã xong.
3. Thiết lập màu sắc và typography. Đã xong.
4. Cấu hình shadcn/ui. Đã xong.
5. Button, Input, Select, Card, Badge, Dialog. Đã chốt style.
6. Xây dựng Dashboard Layout.
7. Xây dựng Sidebar và Header.
8. Xây dựng Dashboard.
9. Phát triển từng module nghiệp vụ.
10. Kết nối Backend.

**Important:** Trong quá trình phát triển, cần ưu tiên hiểu rõ Next.js, React Components và cách tổ chức source code. Không xây dựng quá nhiều abstraction khi chưa thực sự cần thiết.

---

**Final Design Direction**

Teaching Assignment hướng đến một nền tảng EdTech hiện đại, thân thiện và nhiều năng lượng.

Lấy cảm hứng từ Duolingo nhưng giữ được sự chuyên nghiệp của một hệ thống quản lý giáo dục.

Mục tiêu là tạo ra một sản phẩm mà giáo viên có thể sử dụng hàng ngày một cách thoải mái, còn học sinh cảm thấy hứng thú khi học tập.