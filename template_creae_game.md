# PROMPT CHUNG — THÊM TRÒ CHƠI MỚI CHO TEACHING ASSISTANT

Triển khai trò chơi mới vào frontend Teaching Assistant dựa trên phần GAMEPLAY TRÒ MỚI ở cuối. Trò mới phải có chủ đề và chuyển động riêng, đồng thời nhìn như một phần của cùng bộ trò chơi với Câu cá may mắn, Đường đua bi, Đua vịt, UFO, Dino Chase và Truyền bom.

## 1. Đọc source và chọn trò tham chiếu

- Kiểm tra `src/app/dashboard/games/` và `src/components/games/` trước khi sửa code.
- Dùng Câu cá may mắn làm mẫu cho màn thiết lập, vị trí nút và thẻ kết quả. Với trò Canvas, xem Truyền bom hoặc Dino Chase để tham chiếu cách vẽ, resize và quản lý vòng lặp. Với trò đua hoặc theo dõi thứ hạng, xem Đua vịt và Đường đua bi.
- Ưu tiên tái sử dụng component chọn lớp, nút toàn màn hình, âm thanh, kiểu nút, thẻ kết quả và hệ thống dịch hiện có. Nếu cấu trúc source đã thay đổi, dùng component tương đương đang được các trò hiện tại sử dụng.

## 2. Bố cục chung

- Thêm thẻ vào đúng tab của danh mục trò chơi. Thẻ gồm ảnh xem trước lấy từ cảnh game, tên, mô tả ngắn và nút mở trò chơi. Giữ cùng bố cục với các thẻ hiện có.
- Màn thiết lập dùng cảnh game làm nền và một thẻ cấu hình ở giữa. Với trò chọn học sinh ngẫu nhiên, dùng luồng chọn lớp và số lượng học sinh có sẵn.
- Trang trò chơi dùng bố cục riêng, ẩn sidebar và header của dashboard ở cả màn thiết lập lẫn màn chơi.
- Thanh điều khiển của game đặt nút quay lại bên trái, tên trò ở giữa, thông tin lớp và các nút âm thanh, toàn màn hình ở bên phải. Canh kích thước tiêu đề và nút theo trò tham chiếu.
- Gameplay chiếm phần lớn màn hình. Ưu tiên 16:9 khi trình chiếu và tận dụng chiều ngang. Tự thu phóng theo vùng còn lại sau thanh điều khiển để thấy trọn cảnh chơi trên một màn hình, kể cả khi chiều cao thấp. Tránh để vật thể hoặc nút quan trọng bị cắt.
- Chỉ hiện nút phù hợp với trạng thái hiện tại, chẳng hạn Bắt đầu, Bỏ qua, Tiếp tục, Chơi lại hoặc Kết thúc. Chỉ thêm thông tin tiến trình nếu nó giúp người xem hiểu diễn biến của gameplay.

## 3. Phong cách hình ảnh và chuyển động

- Dùng phong cách hoạt hình 2D có chiều sâu 2.5D, màu tươi sáng, hình khối bo tròn, đường viền rõ, ánh sáng, highlight và bóng đổ nhất quán. Thiết kế nhân vật và đạo cụ nguyên bản, phù hợp với học sinh tiểu học.
- Mỗi trò có bảng màu riêng theo chủ đề. Phần giao diện chung như bảng tên, nút, thông tin lớp và thẻ kết quả dùng hệ thống thiết kế hiện có để nhận ra ngay đây là Teaching Assistant.
- Dàn cảnh có tiền cảnh, trung cảnh và hậu cảnh. Ưu tiên nhân vật chính, mục tiêu và hành động quan trọng. Dùng chuyển động nền nhẹ để sân chơi sống động.
- Hoạt cảnh cần có nhịp chuẩn bị, hành động, cao trào và công bố. Dùng tư thế lấy đà, chuyển động tiếp nối, hiệu ứng va chạm hoặc hạt sáng khi chúng làm hành động dễ hiểu. Camera chỉ zoom hoặc di chuyển khi cần hướng sự chú ý.
- Tên học sinh đủ lớn để đọc từ cuối lớp. Dùng nhãn tương phản cao, đặt gần nhân vật và tránh chồng chữ. Khi đông người, ưu tiên nhãn của nhân vật đang thực hiện hành động. Khi camera di chuyển, giữ đồng hồ và thông tin quan trọng cố định trên màn hình.
- Nếu dùng Canvas, tái sử dụng cách resize theo container và devicePixelRatio của dự án. Dọn vòng lặp vẽ, bộ hẹn giờ và âm thanh khi rời màn chơi.

## 4. Âm thanh, kết quả và cách chọn học sinh

- Dùng hệ thống bật/tắt âm thanh chung. Ghép âm vào đúng hành động, tăng nhịp ở cao trào và dành âm công bố riêng cho kết quả.
- Với trò chọn học sinh ngẫu nhiên, xác định mục tiêu hoặc thứ tự trước khi chạy hoạt cảnh. Ghi nhận học sinh khi sự kiện thành công xảy ra. Nếu bỏ qua, dùng kết quả đã xác định. Nếu lượt thất bại hoặc giáo viên kết thúc giữa chừng, giữ đúng các kết quả đã thực sự ghi nhận. Mỗi học sinh chỉ được gọi một lần trong cùng phiên.
- Khi có kết quả, dùng thẻ nổi bật cùng phong cách Câu cá may mắn. Tên học sinh là nội dung lớn nhất. Hiện thứ hạng nếu gameplay có xếp hạng. Nếu có nhiều kết quả, hiện danh sách tổng hợp sau khi công bố từng người.

## 5. Kiểm tra trước khi hoàn tất

- Kiểm tra danh mục, màn thiết lập, màn chơi và màn kết quả qua luồng sử dụng bình thường.
- So sánh trực tiếp với trò tham chiếu về vị trí nút, kích thước tiêu đề, cách hiện lớp và thẻ kết quả.
- Kiểm tra ở 1366×768 và 1920×1080, gồm chế độ toàn màn hình. Xác nhận thấy toàn bộ vùng chơi và nút điều khiển. Với trò có đông nhân vật, thử lớp 30–40 học sinh để kiểm tra nhãn tên.
- Kiểm tra bắt đầu, bỏ qua, chơi lại, kết thúc và tắt tiếng nếu trò có các chức năng đó. Chạy TypeScript và ESLint trên phần đã sửa.

# GAMEPLAY TRÒ MỚI

[Dán mô tả gameplay mới vào đây. Chỉ cần ghi tên trò, bối cảnh, hành động chính, các tình huống bất ngờ và điều kiện ra kết quả. Các phần giao diện và bố cục lấy theo quy chuẩn ở trên.]