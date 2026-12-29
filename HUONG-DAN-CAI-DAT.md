# Hướng dẫn cài đặt Thư viện lớp IELTS

Dành cho giảng viên, không cần biết lập trình. Bạn làm mọi việc trong trình duyệt, không cần cài gì lên máy. Nên dùng máy tính. Thời gian khoảng 45 đến 60 phút.

Khi xong, bạn có một trang web riêng. Bạn tải tài liệu lên Google Drive như bình thường. Học viên mở một link để xem tài liệu theo từng buổi học.

Muốn có trợ lý AI đi cùng từng bước, xem [TRO-LY-AI.md](TRO-LY-AI.md).

**Cách đọc.** Mỗi bước là một việc. Dòng "Bạn sẽ thấy" cho biết màn hình đúng sau bước đó. Cuối mỗi phần có mục "Xong khi". Chỉ sang phần sau khi mọi ý trong mục này đều đúng.

| Phần | Việc cần làm |
|---|---|
| [Chuẩn bị](#chuẩn-bị) | Tài khoản và điều cần biết |
| [Phần 1](#phần-1-sắp-xếp-google-drive) | Sắp xếp Google Drive |
| [Phần 2](#phần-2-lấy-google_api_key) | Lấy `GOOGLE_API_KEY` |
| [Phần 3](#phần-3-tạo-link_secret-và-teacher_pin) | Tạo `LINK_SECRET` và `TEACHER_PIN` |
| [Phần 4](#phần-4-đưa-trang-web-lên-mạng) | Đưa trang web lên mạng |
| [Phần 5](#phần-5-tạo-link-cho-từng-lớp) | Tạo link cho từng lớp |
| [Phần 6](#phần-6-dùng-hằng-ngày) | Dùng hằng ngày |
| [Phần 7](#phần-7-lỗi-thường-gặp) | Lỗi thường gặp |
| [Phần 8](#phần-8-tùy-chỉnh-trang-web-không-bắt-buộc) | Tùy chỉnh trang web (không bắt buộc) |

## Chuẩn bị

**Tài khoản**

- Gmail. Nên dùng Gmail cá nhân, vì tài khoản trường hoặc công ty có thể bị chặn chia sẻ ra ngoài.
- GitHub, đăng ký miễn phí tại <https://github.com/signup>. Đây là nơi giữ bản sao mã nguồn.
- Vercel, sẽ tạo ở Phần 4. Đây là nơi chạy trang web.

**Chi phí.** Các bước dưới đây dùng gói miễn phí. Lưu ý: Vercel chỉ cho dùng gói miễn phí (Hobby) cho mục đích cá nhân hoặc phi thương mại. Nếu lớp của bạn có thu học phí, hãy đọc <https://vercel.com/legal/terms> và cân nhắc gói trả phí.

**Ba thông tin bí mật.** Bạn sẽ tạo ba giá trị sau. Lưu chúng trong trình quản lý mật khẩu hoặc sổ tay riêng.

| Tên | Là gì |
|---|---|
| `GOOGLE_API_KEY` | Chìa khóa để trang web đọc thư mục Google Drive |
| `LINK_SECRET` | Chuỗi ngẫu nhiên dùng để tạo link cho từng lớp |
| `TEACHER_PIN` | Mã PIN để chỉ mình bạn tạo được link |

Không gửi ba giá trị này cho ai. Không dán chúng vào Zalo, email hay khung chat AI. Hãy che chúng lại khi chụp màn hình.

**Tên nút.** Tên nút trên Google Cloud, GitHub và Vercel được ghi bằng tiếng Anh, giống trên màn hình. Các trang này hay đổi giao diện. Nếu không thấy đúng tên, hãy tìm nút có nghĩa gần nhất.

**Dành cho người phát triển.** Dự án cần Node 22.18 trở lên. Lệnh `npm ci` cài đúng các phiên bản trong file `package-lock.json`. Giảng viên không cần làm việc này.

**Xong khi**

- [ ] Bạn đăng nhập được Gmail và GitHub.
- [ ] Bạn có chỗ an toàn để lưu ba giá trị bí mật.

## Phần 1. Sắp xếp Google Drive

Cấu trúc nên dùng:

```
IELTS (thư mục gốc)      Bị hạn chế
├── Lớp sáng 2-4-6       Bất kỳ ai có đường liên kết, Người xem
├── Lớp tối 3-5-7        Bất kỳ ai có đường liên kết, Người xem
└── Teacher only         Bị hạn chế (đáp án, đề chưa phát)
```

**Tạo thư mục**

1. Mở <https://drive.google.com>.
   Bạn sẽ thấy: Các file trong Drive của bạn.
2. Bấm **Mới**, chọn **Thư mục mới**.
   Bạn sẽ thấy: Ô để nhập tên thư mục.
3. Gõ `IELTS`, bấm **Tạo**.
   Bạn sẽ thấy: Thư mục `IELTS` trong danh sách.
4. Bấm đúp vào thư mục `IELTS`.
   Bạn sẽ thấy: Một thư mục trống.
5. Tạo cho mỗi lớp một thư mục, làm như bước 2 và 3. Tên thư mục là tên lớp mà học viên sẽ thấy.
   Bạn sẽ thấy: Các thư mục lớp nằm trong `IELTS`.
6. Tạo thêm thư mục `Teacher only`, cũng trong `IELTS`.
   Bạn sẽ thấy: `Teacher only` nằm cạnh các thư mục lớp.

**Khóa thư mục gốc trước**

Làm đúng thứ tự: Khóa thư mục gốc trước, chia sẻ từng lớp sau. Khóa thư mục gốc có thể khóa luôn các thư mục lớp bên trong. Nếu thư mục gốc của bạn có tên khác, ví dụ `data`, hãy làm giống như với `IELTS`.

7. Quay lại Drive của bạn. Bấm chuột phải vào `IELTS`, chọn **Chia sẻ**.
   Bạn sẽ thấy: Cửa sổ chia sẻ, có mục **Quyền truy cập chung**.
8. Xem mục **Quyền truy cập chung**. Nếu mục này chưa ghi **Bị hạn chế**, hãy đổi lại.
   Bạn sẽ thấy: Chữ **Bị hạn chế**.
9. Bấm **Xong**.
   Bạn sẽ thấy: Cửa sổ đóng lại.

**Chia sẻ từng thư mục lớp sau**

10. Bấm chuột phải vào một thư mục lớp, chọn **Chia sẻ**.
    Bạn sẽ thấy: Cửa sổ chia sẻ của thư mục lớp đó.
11. Ở mục **Quyền truy cập chung**, bấm mũi tên xuống, chọn **Bất kỳ ai có đường liên kết**.
    Bạn sẽ thấy: Chữ **Bất kỳ ai có đường liên kết**, ô bên cạnh ghi **Người xem**.
12. Bấm **Xong**.
    Bạn sẽ thấy: Cửa sổ đóng lại.
13. Làm lại bước 10 đến 12 cho các lớp còn lại, kể cả lớp đã chia sẻ trước đây. Không chia sẻ `Teacher only`.
    Bạn sẽ thấy: Mọi thư mục lớp đều đã được chia sẻ.

Khi có trang web, bạn sẽ kiểm tra lại từng lớp ở trang `/new` (Phần 5). Mỗi khi đổi quyền của thư mục gốc, hãy làm lại bước 10 đến 13, rồi kiểm tra ở `/new`.

Vì sao thư mục gốc phải bị hạn chế? Vì thư mục con nhận quyền chia sẻ của thư mục chứa nó. Nếu mở công khai `IELTS`, người có link sẽ xem được mọi lớp và cả `Teacher only`.

Ai có link cũng xem được mọi thứ trong thư mục lớp. Hãy để đáp án trong `Teacher only`.

**Xong khi**

- [ ] `IELTS` ghi **Bị hạn chế**.
- [ ] Mỗi thư mục lớp ghi **Bất kỳ ai có đường liên kết** và **Người xem**.
- [ ] `Teacher only` ghi **Bị hạn chế**.

## Phần 2. Lấy GOOGLE_API_KEY

Việc này không cần thẻ ngân hàng. Nếu trang mời dùng thử hoặc nhập thẻ, hãy bỏ qua.

**Tạo dự án**

1. Mở <https://console.cloud.google.com> và đăng nhập Gmail.
   Bạn sẽ thấy: Trang Google Cloud. Lần đầu, trang có thể hỏi quốc gia và điều khoản, hoặc yêu cầu bật xác minh 2 bước.
2. Mở <https://console.cloud.google.com/projectcreate>.
   Bạn sẽ thấy: Ô **Project name**.
3. Gõ `ielts-library`, bấm **Create**.
   Bạn sẽ thấy: Thông báo đang tạo dự án. Đợi vài giây.
4. Bấm ô chọn dự án ở thanh trên cùng, chọn `ielts-library`.
   Bạn sẽ thấy: Ô này ghi `ielts-library`.

**Bật Google Drive API**

5. Mở <https://console.cloud.google.com/apis/library/drive.googleapis.com>.
   Bạn sẽ thấy: Tên **Google Drive API** và nút **Enable**.
6. Bấm **Enable**.
   Bạn sẽ thấy: Trang quản lý của Google Drive API.

**Tạo key**

7. Mở <https://console.cloud.google.com/apis/credentials>.
   Bạn sẽ thấy: Trang **Credentials**.
8. Bấm **Create credentials**, chọn **API key**.
   Bạn sẽ thấy: Cửa sổ tạo key.
9. Ở ô tên, gõ `ielts-library`. Nếu cửa sổ bắt chọn API, chọn duy nhất **Google Drive API**. Nếu có ô nói về **service account**, không đánh dấu.
   Bạn sẽ thấy: Tên vừa gõ.
10. Bấm **Create**.
    Bạn sẽ thấy: Một chuỗi dài gồm chữ và số. Đây là `GOOGLE_API_KEY`.
11. Bấm nút sao chép, rồi lưu chuỗi đó vào chỗ an toàn.
    Bạn sẽ thấy: Key `ielts-library` trong danh sách của trang **Credentials**.

**Giới hạn key**

12. Trong danh sách, bấm vào tên key `ielts-library`.
    Bạn sẽ thấy: Trang cài đặt của key.
13. Ở phần **API restrictions**, chọn **Restrict key**.
    Bạn sẽ thấy: Ô để chọn API.
14. Chọn duy nhất **Google Drive API**.
    Bạn sẽ thấy: Chỉ có **Google Drive API** được chọn.
15. Ở phần **Application restrictions**, chọn **None**.
    Bạn sẽ thấy: **None** được chọn.
16. Bấm **Save**.
    Bạn sẽ thấy: Thông báo đã lưu. Thay đổi có thể cần vài phút để có tác dụng.

Không chọn giới hạn theo trang web (**Websites**). Giới hạn này chỉ dùng khi trình duyệt gọi Google Drive. Ở đây, máy chủ của trang web gọi Google Drive, nên chọn **Websites** sẽ làm key bị từ chối.

Nếu không tìm thấy **Google Drive API** trong danh sách, bước 6 chưa xong hoặc bạn đang ở nhầm dự án.

**Xong khi**

- [ ] Bạn đã lưu `GOOGLE_API_KEY`.
- [ ] Key chọn **Restrict key** và chỉ có **Google Drive API**.
- [ ] **Application restrictions** ghi **None**.

## Phần 3. Tạo LINK_SECRET và TEACHER_PIN

1. Mở <https://bitwarden.com/password-generator/>.
   Bạn sẽ thấy: Một chuỗi ngẫu nhiên. Trang này tạo chuỗi ngay trên máy bạn, không cần tài khoản.
2. Chọn kiểu mật khẩu (**Password**), bật chữ hoa, chữ thường và số, tắt ký tự đặc biệt.
   Bạn sẽ thấy: Chuỗi chỉ còn chữ và số.
3. Kéo độ dài lên **64**.
   Bạn sẽ thấy: Chuỗi dài 64 ký tự.
4. Sao chép chuỗi đó, lưu lại với tên `LINK_SECRET`.
   Bạn sẽ thấy: Chuỗi nằm trong chỗ lưu của bạn.
5. Đổi độ dài thành **16**.
   Bạn sẽ thấy: Một chuỗi mới, ngắn hơn.
6. Sao chép chuỗi mới, lưu lại với tên `TEACHER_PIN`.
   Bạn sẽ thấy: Hai chuỗi khác nhau trong chỗ lưu của bạn.

Đừng tự nghĩ ra hai giá trị này và đừng nhờ AI tạo. Chỉ dùng chữ và số, vì ký tự như `#` hay `$` có thể gây lỗi.

**Xong khi**

- [ ] `LINK_SECRET` có 64 ký tự. Ít nhất phải là 32.
- [ ] `TEACHER_PIN` có 16 ký tự ngẫu nhiên. Ít nhất phải là 12. Nếu ngắn hơn, trang `/new` chỉ hiện hướng dẫn cài đặt, không có ô để điền.
- [ ] Bạn đã lưu đủ ba giá trị bí mật.

## Phần 4. Đưa trang web lên mạng

Nút dưới đây làm hai việc. Nó tạo một bản sao mã nguồn trong GitHub của bạn, rồi đưa trang web lên Vercel.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fdrive-class-library&project-name=ielts-library&repository-name=ielts-library&env=GOOGLE_API_KEY,LINK_SECRET,TEACHER_PIN&envDescription=Xem%20ph%E1%BA%A7n%202%20v%C3%A0%203%20c%E1%BB%A7a%20h%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn.%20LINK_SECRET%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2032%20k%C3%BD%20t%E1%BB%B1.%20TEACHER_PIN%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2012%20k%C3%BD%20t%E1%BB%B1%20ng%E1%BA%ABu%20nhi%C3%AAn.&envLink=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fdrive-class-library%2Fblob%2Fmain%2FHUONG-DAN-CAI-DAT.md)

1. Đăng nhập GitHub trong cùng trình duyệt.
   Bạn sẽ thấy: Trang chủ GitHub của bạn.
2. Bấm nút **Deploy** ở trên.
   Bạn sẽ thấy: Trang Vercel. Nếu chưa có tài khoản, trang sẽ mời đăng ký.
3. Nếu được mời đăng ký, chọn loại dành cho dự án cá nhân, rồi chọn **Continue with GitHub**.
   Bạn sẽ thấy: Trang tạo dự án mới.
4. Ở phần nơi lưu bản sao (**Git repository**), chọn GitHub và tên tài khoản của bạn. Nếu được hỏi quyền, bấm **Install** hoặc **Authorize**.
   Bạn sẽ thấy: Tên tài khoản của bạn và tên `ielts-library`.
5. Giữ bản sao ở chế độ riêng tư (**Private**), bấm **Create**.
   Bạn sẽ thấy: Ba ô `GOOGLE_API_KEY`, `LINK_SECRET` và `TEACHER_PIN`.
6. Dán đúng giá trị vào từng ô. Không thêm dấu cách hay dấu ngoặc.
   Bạn sẽ thấy: Cả ba ô đều có giá trị.
7. Bấm **Deploy** và đợi vài phút.
   Bạn sẽ thấy: Lời chúc mừng và ảnh thu nhỏ của trang web.
8. Bấm **Continue to Dashboard**.
   Bạn sẽ thấy: Mục **Domains**, có địa chỉ kết thúc bằng `.vercel.app`.
9. Lưu địa chỉ ngắn đó, rồi mở nó.
   Bạn sẽ thấy: "Thư viện lớp IELTS" ở trên cùng, bên dưới là khung "Mở lớp của bạn".

Chỉ dùng địa chỉ ngắn ở mục **Domains**. Địa chỉ dài, có thêm chuỗi ký tự lạ, là bản nội bộ. Học viên mở địa chỉ đó sẽ phải đăng nhập Vercel.

**Cách khác, nếu nút Deploy không chạy**

1. Mở <https://github.com/thinhnglee/drive-class-library>.
   Bạn sẽ thấy: Danh sách file và nút **Use this template**. Nút này chỉ có khi chủ mã nguồn đã bật chế độ mẫu.
2. Bấm **Use this template**, chọn **Create a new repository**.
   Bạn sẽ thấy: Trang tạo bản sao.
3. Đặt tên `ielts-library`, chọn **Private**, bấm nút tạo.
   Bạn sẽ thấy: Bản sao trong tài khoản của bạn.
4. Mở <https://vercel.com/new>, tìm `ielts-library`, bấm **Import**.
   Bạn sẽ thấy: Trang cài đặt dự án.
5. Mở phần **Environment Variables**, thêm đủ ba tên và ba giá trị.
   Bạn sẽ thấy: Ba dòng `GOOGLE_API_KEY`, `LINK_SECRET` và `TEACHER_PIN`.
6. Làm tiếp từ bước 7 ở trên.

**Xong khi**

- [ ] Địa chỉ `.vercel.app` hiện khung "Mở lớp của bạn".
- [ ] Thêm `/new` vào cuối địa chỉ thì hiện "Tạo link cho lớp" và ba ô để điền.

## Phần 5. Tạo link cho từng lớp

1. Trong Google Drive, bấm chuột phải vào thư mục lớp, chọn **Chia sẻ**.
   Bạn sẽ thấy: Cửa sổ chia sẻ.
2. Bấm **Sao chép đường liên kết**.
   Bạn sẽ thấy: Thông báo đã sao chép.
3. Mở địa chỉ trang web của bạn, thêm `/new` vào cuối. Ví dụ `https://ten-cua-ban.vercel.app/new`.
   Bạn sẽ thấy: "Tạo link cho lớp" và một khung trắng có ba ô để điền.
4. Dán link vào ô **Link thư mục lớp**.
   Bạn sẽ thấy: Link bắt đầu bằng `https://drive.google.com`.
5. Sao chép link của thư mục `IELTS` theo cách tương tự, dán vào ô **Link thư mục gốc**. Ô này không bắt buộc, nhưng nên điền để kiểm tra.
   Bạn sẽ thấy: Hai ô có hai link khác nhau.
6. Nhập PIN, bấm **Kiểm tra và tạo link**.
   Bạn sẽ thấy: Tên lớp và số tài liệu. Nếu đã điền link thư mục gốc, có thêm dòng "Thư mục gốc đã được khóa đúng."
7. Nếu có khung nền vàng, đó là cảnh báo. Làm theo lời nhắc trong khung hoặc xem Phần 7, rồi bấm lại nút.
   Bạn sẽ thấy: Không còn khung vàng.
8. Xem ô **Link gửi cho học viên**, rồi bấm **Sao chép link**.
   Bạn sẽ thấy: Link có `/class/` trong địa chỉ, và dòng "Đã sao chép link."
9. Mở link đó trong cửa sổ ẩn danh.
   Bạn sẽ thấy: Trang lớp, giống như học viên thấy.
10. Gửi link cho lớp.
    Bạn sẽ thấy: Tin nhắn có link trong nhóm lớp.

Làm lại cho từng lớp. Ai có link cũng xem được. Hãy nhắc học viên không gửi link ra ngoài lớp.

**Giữ link.** Hãy giữ lại link, ví dụ ghim trong nhóm Zalo. Nếu mất link, hãy mở lại trang `/new` và tạo lại. Cùng một thư mục luôn cho cùng một link. Nếu `LINK_SECRET` bị đổi, mọi link sẽ ngừng hoạt động.

**Xong khi**

- [ ] Mỗi lớp có một link riêng.
- [ ] Mỗi link mở được trong cửa sổ ẩn danh và hiện đúng tên lớp.
- [ ] Trang `/new` không còn khung vàng.

## Phần 6. Dùng hằng ngày

**Sau mỗi buổi học**

1. Đặt tên file theo các bảng bên dưới.
   Bạn sẽ thấy: Tên file có ngày và kỹ năng.
2. Tải file vào thẳng thư mục của lớp trên Google Drive. Trang web không đọc các thư mục nằm bên trong thư mục lớp.
   Bạn sẽ thấy: File nằm trong thư mục lớp.
3. Mở link lớp, hoặc tải lại trang nếu đang mở.
   Bạn sẽ thấy: Tài liệu mới trong đúng buổi học. Bạn không cần làm gì trên trang web.

**Đặt tên file để đúng ngày**

| Tên file | Trang web hiểu là |
|---|---|
| `26122026.mp3` | Buổi 26/12/2026. Tám số ngày, tháng, năm phải đứng đầu tên |
| `2026-12-26 Từ vựng.pdf` | Buổi 26/12/2026. Dạng năm-tháng-ngày đứng ở đâu cũng được |
| `Bài tập.pdf` | Không có ngày, tính theo ngày tải lên |

Ngày trong tên chỉ được dùng khi nằm trong khoảng 60 ngày trước đến 30 ngày sau ngày tải lên. Ngoài khoảng đó, trang web dùng ngày tải lên.

**Đặt tên file để đúng kỹ năng**

| Đầu tên file | Kỹ năng |
|---|---|
| `L -` | Listening |
| `R -` | Reading |
| `W -` | Writing |
| `S -` | Speaking |
| Không có, file âm thanh | Listening |
| Không có, file khác | Tài liệu khác |
| Google Tài liệu (Google Docs), có hay không có chữ đầu | Ghi chú buổi học |

Muốn có cả kỹ năng và ngày, viết ngày kiểu năm-tháng-ngày: `R - 2026-12-26 Passage 2.pdf`. Không viết `R - 26122026.pdf`. Tám số này không đứng đầu tên, nên trang web không đọc là ngày.

**Ví dụ tên file đúng và sai**

Giả sử buổi học là ngày 28/12/2026 và bạn tải file lên ngày 29/12/2026.

| Tên file | Đúng hay sai | Vào buổi | Vào mục | Vì sao |
|---|---|---|---|---|
| `28122026 L - Part 1.mp3` | Đúng | 28/12/2026 | Listening | Tám số đứng đầu tên. File âm thanh tự vào Listening |
| `28122026.mp3` | Đúng | 28/12/2026 | Listening | Tám số đứng đầu tên |
| `R - 2026-12-28 Passage 2.pdf` | Đúng | 28/12/2026 | Reading | Có `R -` ở đầu và ngày kiểu năm-tháng-ngày |
| `28122026 R - Passage 2.pdf` | Sai mục | 28/12/2026 | Tài liệu khác | `R -` không đứng đầu tên |
| `bai nghe.mp3` | Sai ngày | 29/12/2026 | Listening | Tên không có ngày, nên dùng ngày tải lên |
| `R - 28122026.pdf` | Sai ngày | 29/12/2026 | Reading | Tám số không đứng đầu tên |
| `28-12-2026 Part 1.mp3` | Sai ngày | 29/12/2026 | Listening | Có dấu gạch thì phải viết `2026-12-28` |
| `281226 Part 1.mp3` | Sai ngày | 29/12/2026 | Listening | Chỉ có sáu số, thiếu hai số của năm |
| `28122025 Part 1.mp3` | Sai ngày | 29/12/2026 | Listening | Gõ nhầm năm, ngày cách quá xa ngày tải lên |

File Google Tài liệu (Google Docs) trong thư mục lớp luôn hiện đầu tiên, ở mục "Ghi chú buổi học", kể cả khi tên có `L -` hay `R -`.

**Học viên thấy gì**

- Trên cùng là tên trang web và tên lớp, rồi đến khung "Buổi mới nhất" có nút **Mở buổi học**.
- Ô tìm theo tên tài liệu. Bấm nút **Lọc** bên cạnh để chọn kỹ năng hoặc loại tài liệu. Khi đang lọc, nút ghi số bộ lọc đang dùng, ví dụ **Lọc (1)**.
- Danh sách các buổi. Mỗi dòng có ô ngày tháng, số tài liệu theo loại, ví dụ "2 bài nghe · 1 PDF · 1 ảnh", và nhãn kỹ năng. Bấm vào dòng để mở buổi đó.

**Khi có lớp mới:** Tạo thư mục mới, chia sẻ như Phần 1, tạo link như Phần 5.

**Khi lớp kết thúc:** Đổi thư mục lớp về **Bị hạn chế**. Học viên mở link của lớp đó sẽ thấy "Chưa tải được tài liệu".

**Các trang và cách bật, tắt**

Chỉ nên mở những trang đang cần. Khi tắt, `/new`, `/preview/...` và `/debug/...` hiện "Không tìm thấy trang". Lớp đã khóa hiện "Chưa tải được tài liệu".

| Trang | Ai dùng | Mặc định | Cách bật hoặc tắt |
|---|---|---|---|
| `/` (trang chủ) | Mọi người | Bật | Luôn bật. Trang này chỉ nhắc học viên mở link lớp |
| `/class/...` (trang lớp và từng buổi học) | Học viên có link | Bật | Tắt một lớp: Đổi thư mục lớp về **Bị hạn chế**. Học viên sẽ thấy "Chưa tải được tài liệu". Bật lại: Chia sẻ như Phần 1 |
| `/new` (tạo link) | Giảng viên | Bật nếu `TEACHER_PIN` có ít nhất 12 ký tự | Tắt: Xóa `TEACHER_PIN` trên Vercel, rồi **Redeploy**. Bật lại: Thêm `TEACHER_PIN`, rồi **Redeploy**. Nếu PIN ngắn hơn 12 ký tự, trang vẫn mở nhưng chỉ hiện hướng dẫn cài đặt, không có ô để điền |
| `/preview/...` và `/debug/...` (kiểm tra) | Người phát triển | Tắt | Chỉ bật trên máy tính cá nhân, bằng `DEBUG_PAGE=1` trong file `.env.local`. Không bao giờ thêm `DEBUG_PAGE` trên Vercel |

Nên tắt `/new` khi không cần tạo link. Link đã gửi vẫn hoạt động.

Link lớp tạo trước đây có `/k/` trong địa chỉ. Link đó vẫn mở đúng lớp và tự chuyển sang `/class/`. Bạn không cần gửi lại link.

1. Kiểm tra bạn đã lưu `TEACHER_PIN` ở chỗ an toàn.
   Bạn sẽ thấy: Mã PIN trong chỗ lưu của bạn.
2. Trên Vercel, mở danh sách biến theo bước 1 và 2 của mục "Sửa một biến trên Vercel" ở Phần 7.
   Bạn sẽ thấy: `TEACHER_PIN` trong danh sách.
3. Ở dòng `TEACHER_PIN`, bấm dấu ba chấm, chọn xóa (**Remove** hoặc **Delete**), rồi xác nhận.
   Bạn sẽ thấy: `TEACHER_PIN` không còn trong danh sách.
4. Làm bước 4 và 5 của mục "Sửa một biến trên Vercel" để chạy lại trang web.
   Bạn sẽ thấy: Bản mới chạy xong.
5. Mở `/new`.
   Bạn sẽ thấy: "Không tìm thấy trang".

**Xong khi**

- [ ] File mới hiện đúng ngày và đúng kỹ năng trên trang lớp.
- [ ] Trên Vercel không có biến `DEBUG_PAGE`.
- [ ] Nếu không cần tạo link, `/new` hiện "Không tìm thấy trang".

## Phần 7. Lỗi thường gặp

| Bạn thấy | Cách xử lý |
|---|---|
| Mở `/new` hiện "Không tìm thấy trang" | Trang đang tắt vì không có `TEACHER_PIN`. Muốn bật, hãy thêm biến theo mục "Sửa một biến trên Vercel" |
| "Chưa tạo được link vì TEACHER_PIN quá ngắn" | Tạo PIN mới có ít nhất 12 ký tự ngẫu nhiên theo Phần 3, rồi sửa biến trên Vercel |
| "Mã PIN không đúng" | Nhập lại. Sau mỗi lần sai, trang chờ khoảng 1 giây. Chú ý chữ hoa, chữ thường và dấu cách thừa |
| "Ứng dụng chưa được cài đặt xong" | Thiếu `GOOGLE_API_KEY`, hoặc `LINK_SECRET` ngắn hơn 32 ký tự |
| "Chưa đọc được thư mục lớp" | Thư mục lớp chưa ở chế độ **Bất kỳ ai có đường liên kết**. Lỗi này hay gặp sau khi khóa thư mục gốc. Làm lại bước 10 đến 12 của Phần 1 |
| "Chưa kiểm tra được thư mục lớp" | Đợi một phút rồi thử lại. Nếu vẫn lỗi, làm lại Phần 2. Key có thể sai, bị giới hạn nhầm, hoặc chưa bật Google Drive API |
| "Thư mục gốc đang công khai" | Làm lại bước 7 đến 13 của Phần 1, đúng thứ tự: Khóa thư mục gốc trước, chia sẻ lại từng lớp sau. Rồi kiểm tra từng lớp ở `/new` |
| Học viên mở link thấy "Không tìm thấy trang" | Link bị sao chép thiếu, hoặc `LINK_SECRET` đã đổi. Tạo lại link ở `/new` |
| Học viên mở link thấy "Chưa tải được tài liệu" | Thư mục lớp có thể đã bị khóa. Làm lại bước 10 đến 12 của Phần 1. Nếu vẫn lỗi, đợi một phút, rồi kiểm tra `GOOGLE_API_KEY` theo Phần 2 |
| Học viên thấy trang đăng nhập Vercel | Bạn đã dùng địa chỉ dài. Tạo lại link từ địa chỉ ngắn ở mục **Domains** |
| "Lớp chưa có tài liệu" | File đang nằm trong thư mục con. Chuyển ra thẳng thư mục lớp |
| File hiện sai ngày | Sửa tên file theo Phần 6 rồi tải lại trang |

**Sửa một biến trên Vercel**

1. Mở <https://vercel.com>, chọn dự án `ielts-library`.
   Bạn sẽ thấy: Trang của dự án.
2. Vào **Settings**, chọn **Environment Variables**.
   Bạn sẽ thấy: Danh sách biến.
3. Thêm hoặc sửa biến, bấm **Save**.
   Bạn sẽ thấy: Biến trong danh sách. Thay đổi chưa có tác dụng ngay.
4. Vào **Deployments**. Ở dòng trên cùng, bấm dấu ba chấm, chọn **Redeploy**.
   Bạn sẽ thấy: Cửa sổ xác nhận.
5. Bấm **Redeploy** lần nữa và đợi vài phút.
   Bạn sẽ thấy: Bản mới chạy xong.

**Nếu lỡ để lộ thông tin bí mật**

- `GOOGLE_API_KEY`: Ở trang **Credentials** của Google Cloud, xóa key cũ. Tạo key mới theo Phần 2, rồi sửa biến trên Vercel.
- `TEACHER_PIN`: Tạo PIN mới theo Phần 3, rồi sửa biến trên Vercel.
- `LINK_SECRET`: Tạo chuỗi mới theo Phần 3, rồi sửa biến trên Vercel. Mọi link cũ sẽ hỏng. Bạn phải tạo và gửi lại link cho tất cả các lớp.

**Xong khi**

- [ ] Trang web không còn hiện lỗi bạn gặp.

## Phần 8. Tùy chỉnh trang web (không bắt buộc)

Bạn có thể đổi tên, màu, logo, danh mục, liên hệ và chân trang trong file `config.json`.

1. Mở bản sao `ielts-library` trong GitHub của bạn.
   Bạn sẽ thấy: Danh sách file.
2. Bấm vào file `config.json`.
   Bạn sẽ thấy: Nội dung file.
3. Bấm biểu tượng bút chì ở góc trên bên phải.
   Bạn sẽ thấy: Nội dung file sửa được.
4. Sửa giá trị bên phải dấu hai chấm. Giữ nguyên tên mục, dấu ngoặc kép và dấu phẩy.
   Bạn sẽ thấy: Giá trị mới.
5. Bấm **Commit changes**, rồi bấm lại lần nữa trong cửa sổ xác nhận.
   Bạn sẽ thấy: File `config.json` với giá trị mới.
6. Đợi vài phút để Vercel tạo bản mới, rồi tải lại trang web.
   Bạn sẽ thấy: Thay đổi của bạn trên trang web.

| Mục | Dùng để |
|---|---|
| `name` | Tên trang web |
| `description` | Dòng giới thiệu ở trang chủ |
| `teacher` | Tên giảng viên ở chân trang |
| `logo` | Logo. Dùng link `https`, hoặc tải ảnh vào thư mục `public` rồi ghi `/ten-file.png`. Ảnh trong `public` phải có đuôi png, jpg, jpeg, webp, gif hoặc svg. Tên file không có dấu tiếng Việt và dấu cách |
| `color` | Màu chính, ví dụ `#0b6e4f`. Màu phải đủ đậm để dễ đọc |
| `language` | Ngôn ngữ: `vi` hoặc `en` |
| `categories` | Danh mục (`name`) và chữ ở đầu tên file (`prefix`). Bộ lọc tự đổi theo. File âm thanh không có chữ đầu vào danh mục có `"audio": true`. Tối đa 12 danh mục. Tên tối đa 30 ký tự. Chữ đầu tối đa 10 ký tự, chỉ gồm chữ và số, bắt đầu bằng chữ cái. Không được trùng nhau |
| `contact` | Số điện thoại, email, link Zalo và trang web ở chân trang |
| `footer` | Dòng cuối chân trang |
| `features` | Bật (`true`) hoặc tắt (`false`): Buổi mới nhất, ô tìm kiếm, nút Lọc, nút Tải về |

Nếu một mục bị sai, trang web dùng giá trị mặc định cho mục đó. Riêng `categories`, chỉ cần một danh mục sai là cả danh sách trở về mặc định. Nếu cả file bị hỏng, trang web dùng toàn bộ giá trị mặc định.

Tắt nút Tải về chỉ ẩn nút. Học viên vẫn tải được từ Google Drive.

Mọi nội dung trong `config.json` đều có thể hiện công khai. Không ghi `GOOGLE_API_KEY`, `LINK_SECRET` hay `TEACHER_PIN` vào file này.

**Xong khi**

- [ ] Trang web hiện đúng thay đổi của bạn.
- [ ] Một link lớp cũ vẫn mở được.
