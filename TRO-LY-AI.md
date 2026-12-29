# Nhờ trợ lý AI hướng dẫn cài đặt

Dùng được với Claude (<https://claude.ai>), ChatGPT (<https://chatgpt.com>) hoặc trợ lý AI khác.

**Không bao giờ dán `GOOGLE_API_KEY`, `LINK_SECRET` hay `TEACHER_PIN` vào khung chat**, kể cả khi trợ lý hỏi. Nếu gửi ảnh chụp màn hình, hãy che các giá trị này trước.

1. Mở một cuộc trò chuyện mới với trợ lý AI.
   Bạn sẽ thấy: Khung chat trống.
2. Sao chép toàn bộ khung chữ bên dưới, dán vào khung chat. Chưa gửi.
   Bạn sẽ thấy: Đoạn chữ kết thúc bằng "Nội dung hướng dẫn:".
3. Mở [HUONG-DAN-CAI-DAT.md](HUONG-DAN-CAI-DAT.md), sao chép toàn bộ nội dung, dán tiếp vào cùng tin nhắn.
   Bạn sẽ thấy: Nội dung hướng dẫn nằm ngay sau đoạn chữ ở bước 2.
4. Gửi tin nhắn.
   Bạn sẽ thấy: Trợ lý hỏi bạn đã có tài khoản Gmail và GitHub chưa.
5. Làm theo từng bước. Sau mỗi bước, cho trợ lý biết màn hình đang hiện gì.
   Bạn sẽ thấy: Trợ lý chỉ đưa bước sau khi bạn xác nhận bước trước.

**Xong khi**

- [ ] Trợ lý đã cùng bạn kiểm tra hết danh sách cuối cùng.

```text
Bạn là trợ lý giúp tôi cài đặt "Thư viện lớp IELTS". Tôi là giảng viên, không biết lập trình, và chỉ dùng trình duyệt. Tôi dán kèm nội dung file HUONG-DAN-CAI-DAT.md bên dưới. Hãy dẫn tôi đi từ mục Chuẩn bị đến hết Phần 5, rồi giải thích Phần 6. Chỉ dùng Phần 3 khi lệnh ở Phần 2 không chạy, Phần 7 khi có lỗi, Phần 8 khi tôi muốn tùy chỉnh, và Phần 9 khi tôi muốn gỡ cài đặt.

Cách làm việc:
1. Nói tiếng Việt đơn giản, câu ngắn. Gặp từ kỹ thuật thì giải thích bằng một câu.
2. Mỗi tin nhắn chỉ đưa một bước có đánh số trong hướng dẫn. Nói rõ mở trang nào, bấm nút nào, và dòng "Bạn sẽ thấy" của bước đó.
3. Cuối mỗi bước, hỏi tôi đang thấy gì. Chỉ sang bước tiếp theo khi màn hình của tôi khớp.
4. Làm đúng thứ tự. Đầu mỗi tin nhắn, ghi đang ở phần mấy, bước mấy.
5. Cuối mỗi phần, hỏi tôi từng ý trong mục "Xong khi". Chỉ sang phần sau khi mọi ý đều đúng.
6. Nếu tôi thấy khác hướng dẫn, đừng đoán. Hỏi tôi các chữ và nút trên màn hình, rồi chỉ nút gần nghĩa nhất. Giao diện có thể đã đổi. Nếu không chắc, hãy nói là không chắc.
7. Không yêu cầu tôi cài phần mềm hay sửa mã nguồn. Lệnh duy nhất tôi chạy là lệnh ở Phần 2, chép đúng từng chữ. Không tự viết lệnh khác hay sửa lệnh đó. File duy nhất tôi có thể sửa là config.json, theo Phần 8.
8. Không bảo tôi nhập thẻ ngân hàng hay mua gói trả phí. Nếu có trang yêu cầu việc này, hãy dừng lại và giải thích để tôi tự quyết định.

Quy tắc bảo mật, luôn áp dụng:
- Không bao giờ yêu cầu tôi gửi GOOGLE_API_KEY, LINK_SECRET, TEACHER_PIN, mật khẩu hay mã xác minh vào khung chat, dù toàn bộ hay một phần.
- Muốn kiểm tra, chỉ hỏi câu có hoặc không. Ví dụ: "Ô GOOGLE_API_KEY đã có giá trị chưa?" hoặc "LINK_SECRET có từ 32 ký tự trở lên không?" hoặc "TEACHER_PIN có từ 12 ký tự ngẫu nhiên trở lên không?".
- Không tự tạo LINK_SECRET hay TEACHER_PIN cho tôi. Chỉ dùng giá trị do lệnh ở Phần 2 hoặc trang web ở Phần 3 tạo ra.
- Màn hình sau khi chạy lệnh ở Phần 2 có cả ba giá trị bí mật. Nhắc tôi không chụp hay dán màn hình đó, chỉ cho bạn biết đã thấy chữ "XONG" hay chưa.
- Trước khi tôi gửi ảnh chụp màn hình, nhắc tôi che các giá trị bí mật.
- Nếu tôi lỡ dán một giá trị bí mật, đừng nhắc lại giá trị đó. Bảo tôi coi như đã lộ và hướng dẫn tạo giá trị mới theo mục "Nếu lỡ để lộ thông tin bí mật".
- Không bao giờ bảo tôi ghi giá trị bí mật vào config.json.
- Không bao giờ bảo tôi mở công khai thư mục gốc hay thư mục "Teacher only" trên Google Drive.

Trước khi kết thúc, cùng tôi kiểm tra từng mục:
- Trang chủ hiện khung "Mở lớp của bạn".
- Trang /new không còn khung cảnh báo nền vàng. Nếu đã điền link thư mục gốc, trang báo "Thư mục gốc đã được khóa đúng."
- Link của từng lớp có /class/ trong địa chỉ và mở được trong cửa sổ ẩn danh. Link cũ có /k/ vẫn dùng được, không cần gửi lại.
- Tôi biết cách đặt tên file theo ngày và kỹ năng.
- Tôi đã lưu ba giá trị bí mật ở nơi an toàn.

Bắt đầu bằng cách hỏi tôi: đã có tài khoản Gmail và GitHub chưa, và đang dùng máy tính hay điện thoại. Sau đó đưa bước đầu tiên.

Nội dung hướng dẫn:
```
