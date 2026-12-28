# Hướng dẫn cài đặt Thư viện lớp IELTS

Dành cho giảng viên, không cần biết lập trình. Bạn làm mọi việc trong trình duyệt, không cần cài gì lên máy. Nên dùng máy tính. Thời gian khoảng 45 đến 60 phút.

Khi xong, bạn có một trang web riêng. Bạn tải tài liệu lên Google Drive như bình thường. Học viên mở một link để xem tài liệu theo từng buổi học.

Muốn có trợ lý AI đi cùng từng bước, xem [TRO-LY-AI.md](TRO-LY-AI.md).

## Đọc trước khi bắt đầu

**Bạn cần có**

- Một tài khoản Gmail. Nên dùng Gmail cá nhân, vì tài khoản trường hoặc công ty có thể bị chặn chia sẻ ra ngoài.
- Một tài khoản GitHub, đăng ký miễn phí tại <https://github.com/signup>. GitHub là nơi giữ bản sao mã nguồn.
- Một tài khoản Vercel, sẽ tạo ở Phần 4. Vercel là nơi chạy trang web.

**Chi phí.** Các bước dưới đây dùng gói miễn phí. Lưu ý: Vercel chỉ cho dùng gói miễn phí (Hobby) cho mục đích cá nhân hoặc phi thương mại. Nếu lớp của bạn có thu học phí, hãy đọc <https://vercel.com/legal/terms> và cân nhắc gói trả phí.

**Ba thông tin bí mật.** Bạn sẽ tạo ba giá trị sau. Lưu chúng trong trình quản lý mật khẩu hoặc sổ tay riêng.

| Tên | Là gì |
|---|---|
| `GOOGLE_API_KEY` | Chìa khóa để trang web đọc thư mục Google Drive |
| `LINK_SECRET` | Chuỗi ngẫu nhiên dùng để tạo link cho từng lớp |
| `TEACHER_PIN` | Mã PIN để chỉ mình bạn tạo được link |

Không gửi ba giá trị này cho ai. Không dán chúng vào Zalo, email hay khung chat AI. Hãy che chúng lại khi chụp màn hình.

**Về tên nút.** Tên nút trên Google Cloud, GitHub và Vercel được ghi bằng tiếng Anh, giống trên màn hình. Các trang này hay đổi giao diện. Nếu không thấy đúng tên, hãy tìm nút có nghĩa gần nhất.

## Phần 1. Sắp xếp Google Drive

Cấu trúc nên dùng:

```
IELTS (thư mục gốc)      Bị hạn chế
├── Lớp sáng 2-4-6       Bất kỳ ai có đường liên kết, Người xem
├── Lớp tối 3-5-7        Bất kỳ ai có đường liên kết, Người xem
└── Teacher only         Bị hạn chế (đáp án, đề chưa phát)
```

1. Mở <https://drive.google.com>. Bấm **Mới**, chọn **Thư mục mới**, đặt tên `IELTS`, bấm **Tạo**.
2. Mở thư mục `IELTS`. Tạo bên trong mỗi lớp một thư mục, và một thư mục `Teacher only`. Tên thư mục lớp chính là tên học viên sẽ thấy trên trang web.
3. Kiểm tra thư mục gốc: bấm chuột phải vào `IELTS`, chọn **Chia sẻ**. Trong cửa sổ hiện ra, mục **Quyền truy cập chung** phải ghi **Bị hạn chế**. Bấm **Xong**.
4. Chia sẻ từng thư mục lớp: bấm chuột phải vào thư mục lớp, chọn **Chia sẻ**. Ở mục **Quyền truy cập chung**, bấm mũi tên xuống, chọn **Bất kỳ ai có đường liên kết**. Ô bên cạnh phải ghi **Người xem**. Bấm **Xong**.
5. Không chia sẻ thư mục `Teacher only`. Mục **Quyền truy cập chung** của nó phải là **Bị hạn chế**.

Vì sao thư mục gốc phải bị hạn chế? Vì thư mục con nhận quyền chia sẻ của thư mục chứa nó. Nếu mở công khai `IELTS`, người có link sẽ xem được mọi lớp và cả `Teacher only`.

Mọi thứ nằm trong thư mục lớp đều có thể bị người có link xem được. Đáp án phải để trong `Teacher only`.

## Phần 2. Lấy GOOGLE_API_KEY

1. Mở <https://console.cloud.google.com> và đăng nhập Gmail. Lần đầu, trang sẽ hỏi quốc gia và điều khoản sử dụng. Google có thể yêu cầu bật xác minh 2 bước cho Gmail trước khi cho vào.
2. Nếu trang mời dùng thử hoặc nhập thẻ ngân hàng, hãy bỏ qua. Việc này không cần thẻ.
3. Tạo dự án: mở <https://console.cloud.google.com/projectcreate>. Ở ô **Project name**, gõ `ielts-library`. Bấm **Create** và đợi vài giây.
4. Nhìn thanh trên cùng: ô chọn dự án phải ghi `ielts-library`. Nếu không, bấm vào ô đó và chọn `ielts-library`.
5. Bật Google Drive API: mở <https://console.cloud.google.com/apis/library/drive.googleapis.com>. Trang hiện tên **Google Drive API**. Bấm **Enable**. Khi bật xong, trang chuyển sang màn hình quản lý.
6. Mở <https://console.cloud.google.com/apis/credentials>. Bấm **Create credentials** ở phía trên, chọn **API key**.
7. Trong cửa sổ tạo key:
   - Ở ô tên, gõ `ielts-library`.
   - Ở phần **API restrictions**, chọn **Restrict key** nếu có, rồi chọn duy nhất **Google Drive API** trong danh sách.
   - Ở phần **Application restrictions**, để **None**.
   - Nếu có ô nói về **service account**, không đánh dấu.
8. Bấm **Create**. Cửa sổ hiện một chuỗi dài gồm chữ và số. Bấm nút sao chép và lưu lại. Đây là `GOOGLE_API_KEY`.
9. Nếu cửa sổ tạo key không có phần **API restrictions**: ở trang **Credentials**, bấm vào tên key vừa tạo, chọn **Restrict key**, chọn **Google Drive API**, bấm **Save**.

Nếu không tìm thấy **Google Drive API** trong danh sách, bước 5 chưa xong hoặc bạn đang ở nhầm dự án.

## Phần 3. Tạo LINK_SECRET và TEACHER_PIN

1. Mở <https://bitwarden.com/password-generator/>. Trang này tạo chuỗi ngẫu nhiên ngay trên máy bạn, không cần tài khoản.
2. Tạo `LINK_SECRET`: chọn kiểu mật khẩu (Password), kéo độ dài lên **64**, bật chữ hoa, chữ thường và số, tắt ký tự đặc biệt. Sao chép và lưu lại.
3. Tạo `TEACHER_PIN`: đặt độ dài **16**, cũng chỉ gồm chữ và số. Sao chép và lưu lại.

`LINK_SECRET` phải có ít nhất 32 ký tự. Đừng tự nghĩ ra và đừng nhờ AI tạo. Chỉ dùng chữ và số, vì ký tự như `#` hay `$` có thể gây lỗi.

## Phần 4. Sao chép mã nguồn và đưa trang web lên mạng

Nút dưới đây làm hai việc: tạo một bản sao mã nguồn trong GitHub của bạn, rồi đưa trang web lên Vercel.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library&project-name=ielts-library&repository-name=ielts-library&env=GOOGLE_API_KEY,LINK_SECRET,TEACHER_PIN&envDescription=Xem%20ph%E1%BA%A7n%202%20v%C3%A0%203%20c%E1%BB%A7a%20h%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn.%20LINK_SECRET%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2032%20k%C3%BD%20t%E1%BB%B1.&envLink=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library%2Fblob%2Fmain%2FHUONG-DAN-CAI-DAT.md)

1. Đăng nhập GitHub trong cùng trình duyệt.
2. Bấm nút **Deploy** ở trên. Vercel mở ra. Nếu chưa có tài khoản, chọn đăng ký cho dự án cá nhân, rồi chọn **Continue with GitHub** và đồng ý kết nối.
3. Trang hỏi nơi tạo bản sao (Git repository). Chọn GitHub và tên tài khoản của bạn. Nếu được hỏi quyền, bấm **Install** hoặc **Authorize** để Vercel tạo được bản sao. Giữ tên `ielts-library` và để bản sao ở chế độ riêng tư (private). Bấm **Create**.
4. Trang hiện ba ô `GOOGLE_API_KEY`, `LINK_SECRET`, `TEACHER_PIN`. Dán đúng giá trị vào từng ô, không thêm dấu cách hay dấu ngoặc.
5. Bấm **Deploy** và đợi vài phút. Khi xong, trang hiện lời chúc mừng và ảnh thu nhỏ của trang web.
6. Bấm **Continue to Dashboard**. Ở mục **Domains**, bạn thấy địa chỉ kết thúc bằng `.vercel.app`. Đây là địa chỉ trang web, hãy lưu lại.
7. Mở địa chỉ đó. Thanh trên cùng phải hiện "Thư viện lớp IELTS", bên dưới là khung "Mở lớp của bạn".

Chỉ dùng địa chỉ ngắn ở mục **Domains**. Địa chỉ dài, có thêm chuỗi ký tự lạ, là bản nội bộ. Học viên mở địa chỉ đó sẽ phải đăng nhập Vercel.

**Cách khác, nếu nút Deploy không chạy**

1. Mở <https://github.com/thinhnglee/ielts-library>. Bấm **Use this template**, chọn **Create a new repository**, đặt tên `ielts-library`, chọn **Private**, bấm nút tạo. Nút này chỉ có khi chủ mã nguồn đã bật chế độ mẫu.
2. Mở <https://vercel.com/new>, tìm `ielts-library` trong danh sách, bấm **Import**.
3. Mở phần **Environment Variables**, thêm đủ ba tên và giá trị, rồi bấm **Deploy**. Làm tiếp từ bước 6 ở trên.

## Phần 5. Tạo link cho từng lớp

1. Trong Google Drive, bấm chuột phải vào thư mục lớp, chọn **Chia sẻ**, bấm **Sao chép đường liên kết**.
2. Mở địa chỉ trang web của bạn, thêm `/new` vào cuối. Ví dụ `https://ten-cua-ban.vercel.app/new`. Trang hiện "Tạo link cho lớp" và một khung trắng có ba ô để điền.
3. Dán link vào ô **Link thư mục lớp**.
4. Nên dán thêm link thư mục `IELTS` vào ô **Link thư mục gốc** để kiểm tra.
5. Nhập PIN, bấm **Kiểm tra và tạo link**.
6. Kết quả đúng nằm trong các khung trắng: tên lớp, số tài liệu, và dòng "Thư mục gốc đã được khóa đúng." nếu bạn đã làm bước 4. Khung nền vàng là cảnh báo. Hãy làm theo lời nhắc trong khung hoặc xem Phần 7, rồi bấm lại nút. Chưa gửi link khi còn khung vàng.
7. Bấm **Sao chép link** và gửi link cho lớp.
8. Mở thử link đó trong cửa sổ ẩn danh để thấy đúng những gì học viên thấy.

Làm lại cho từng lớp. Link không đổi, nên bạn chỉ cần gửi một lần. Ai có link cũng xem được. Hãy nhắc học viên không gửi link ra ngoài lớp.

## Phần 6. Dùng hằng ngày

Sau mỗi buổi, tải tài liệu vào thẳng thư mục của lớp trên Google Drive. Học viên tải lại trang là thấy ngay. Bạn không cần làm gì trên trang web. Trang không đọc các thư mục nằm bên trong thư mục lớp.

**Học viên thấy gì**

- Trên cùng là tên lớp, rồi đến khung "Buổi mới nhất" có nút **Mở buổi học**.
- Ô tìm theo tên tài liệu. Bấm nút **Lọc** bên cạnh để chọn kỹ năng hoặc loại tài liệu. Khi đang lọc, nút ghi số bộ lọc đang dùng, ví dụ **Lọc (1)**.
- Danh sách các buổi. Mỗi dòng có ô ngày tháng, số tài liệu theo loại, ví dụ "2 bài nghe · 1 PDF · 1 ảnh", và nhãn kỹ năng. Bấm vào dòng để mở buổi đó.

**Đặt tên file để đúng ngày**

| Tên file | Trang web hiểu là |
|---|---|
| `26122026.mp3` | Buổi 26/12/2026. Tám số ngày, tháng, năm phải đứng đầu tên |
| `2026-12-26 Từ vựng.pdf` | Buổi 26/12/2026. Dạng năm-tháng-ngày đứng ở đâu cũng được |
| `Bài tập.pdf` | Không có ngày, tính theo ngày tải lên |

Ngày trong tên chỉ được dùng khi nằm trong khoảng 60 ngày trước đến 30 ngày sau ngày tải lên. Ngoài khoảng đó, trang dùng ngày tải lên.

**Đặt tên file để đúng kỹ năng**

Thêm một chữ và dấu gạch ngang ở đầu tên: `L -` là Listening, `R -` là Reading, `W -` là Writing, `S -` là Speaking. File âm thanh tự vào Listening. File khác không có chữ đầu sẽ vào "Tài liệu khác".

Muốn có cả kỹ năng và ngày, viết ngày kiểu năm-tháng-ngày: `R - 2026-12-26 Passage 2.pdf`. Không viết `R - 26122026.pdf`. Tám số này không đứng đầu tên, nên trang web không đọc là ngày.

File Google Tài liệu (Google Docs) trong thư mục lớp sẽ hiện đầu tiên, ở mục "Ghi chú buổi học".

**Lớp mới:** tạo thư mục mới, chia sẻ như Phần 1, tạo link như Phần 5.

**Lớp kết thúc:** đổi thư mục lớp về **Bị hạn chế**. Link của lớp đó sẽ ngừng hoạt động.

## Phần 7. Lỗi thường gặp

| Bạn thấy | Cách xử lý |
|---|---|
| Mở `/new` hiện "Không tìm thấy trang" | Thiếu `TEACHER_PIN`. Thêm biến rồi chạy lại bản mới, xem bên dưới |
| "Mã PIN không đúng" | Nhập lại, chú ý chữ hoa, chữ thường và dấu cách thừa |
| "Ứng dụng chưa được cài đặt xong" | Thiếu `GOOGLE_API_KEY`, hoặc `LINK_SECRET` ngắn hơn 32 ký tự |
| "Chưa đọc được thư mục lớp" | Thư mục lớp chưa ở chế độ **Bất kỳ ai có đường liên kết**. Làm lại bước 4 của Phần 1 |
| "Chưa kiểm tra được thư mục lớp" | Đợi một phút rồi thử lại. Nếu vẫn lỗi, key sai, chưa bật Google Drive API, hoặc key bị giới hạn nhầm. Làm lại Phần 2 |
| "Thư mục gốc đang công khai" | Đổi thư mục gốc về **Bị hạn chế**, rồi kiểm tra lại từng thư mục lớp |
| Học viên mở link thấy "Không tìm thấy trang" | Link bị sao chép thiếu, hoặc `LINK_SECRET` đã đổi. Tạo lại link ở `/new` |
| Học viên thấy trang đăng nhập Vercel | Bạn đã dùng địa chỉ dài. Tạo lại link từ địa chỉ ngắn ở mục **Domains** |
| "Lớp chưa có tài liệu" | File đang nằm trong thư mục con. Chuyển ra thẳng thư mục lớp |
| File hiện sai ngày | Sửa tên file theo Phần 6 rồi tải lại trang |

**Sửa một biến trên Vercel**

1. Mở <https://vercel.com>, chọn dự án `ielts-library`.
2. Vào **Settings**, chọn **Environment Variables**. Thêm hoặc sửa biến, bấm **Save**.
3. Thay đổi chưa có tác dụng ngay. Vào **Deployments**, ở dòng trên cùng bấm dấu ba chấm, chọn **Redeploy**, rồi bấm **Redeploy** lần nữa.

**Nếu lỡ để lộ thông tin bí mật**

- `GOOGLE_API_KEY`: ở trang **Credentials** của Google Cloud, xóa key cũ, tạo key mới theo Phần 2, sửa biến trên Vercel.
- `TEACHER_PIN`: tạo PIN mới và sửa biến trên Vercel.
- `LINK_SECRET`: tạo chuỗi mới và sửa biến trên Vercel. Mọi link cũ sẽ hỏng. Bạn phải tạo và gửi lại link cho tất cả các lớp.

## Phần 8. Tùy chỉnh trang web (không bắt buộc)

Bạn có thể đổi tên, màu, logo, danh mục, liên hệ và chân trang trong file `config.json`.

1. Mở bản sao `ielts-library` trong GitHub của bạn. Bấm vào file `config.json`.
2. Bấm biểu tượng bút chì (**Edit this file**).
3. Sửa phần chữ trong dấu ngoặc kép. Giữ nguyên dấu ngoặc kép, dấu phẩy và tên mục bên trái.
4. Bấm **Commit changes**, rồi bấm **Commit changes** lần nữa.
5. Đợi vài phút để Vercel tạo bản mới, rồi tải lại trang web.

Nếu một mục bị sai, trang web dùng giá trị mặc định cho mục đó. Nếu cả file bị hỏng, trang web dùng toàn bộ giá trị mặc định.

Mọi nội dung trong `config.json` đều công khai. Không ghi `GOOGLE_API_KEY`, `LINK_SECRET` hay `TEACHER_PIN` vào file này.
