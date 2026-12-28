# IELTS Class Library

Trang web giúp học viên xem tài liệu lớp IELTS theo từng buổi học. Giảng viên chỉ cần tải file lên Google Drive.

- [Hướng dẫn cài đặt cho giảng viên](HUONG-DAN-CAI-DAT.md): làm trong trình duyệt, không cần biết lập trình.
- [Nhờ trợ lý AI hướng dẫn](TRO-LY-AI.md): lời nhắc để dán vào Claude hoặc ChatGPT.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library&project-name=ielts-library&repository-name=ielts-library&env=GOOGLE_API_KEY,LINK_SECRET,TEACHER_PIN&envDescription=Xem%20ph%E1%BA%A7n%202%20v%C3%A0%203%20c%E1%BB%A7a%20h%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn.%20LINK_SECRET%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2032%20k%C3%BD%20t%E1%BB%B1.&envLink=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library%2Fblob%2Fmain%2FHUONG-DAN-CAI-DAT.md)

Đọc hướng dẫn trước khi bấm nút, vì cần chuẩn bị `GOOGLE_API_KEY`, `LINK_SECRET` và `TEACHER_PIN`.

The rest of this file is for developers. A read-only Next.js app that shows a class's Google Drive folder as a list of sessions. Google Drive is the only data store.

## Status

- Phase 1 (done): file name rules, `lib/parse.ts`.
- Phase 2 (done): reading Drive, `lib/drive.ts`, plus a check page at `/debug/<folderId>`.
- Phase 3 (done): student pages, class and session, in `app/_student`. The class page has the latest session, a search box with a "Lọc" button (skill and file type), and session rows with a date tile and file counts. Check route: `/preview/<folderId>` and `/preview/<folderId>/<YYYY-MM-DD>`. All wording is in `lib/text.ts`; grouping and filtering are in `lib/view.ts`.
- Phase 4 (done): signed student links `/k/<folderId>/<sig>` and the link maker at `/new`, which also checks Drive sharing and shows problems as yellow warnings. The home page only tells students to open their class link.

## Run

Needs Node 22.18 or newer (it runs the TypeScript tests directly).

    npm install
    npm test          # no Google key needed
    npm run dev

To check a real folder, set these in `.env.local` (never commit it):

    GOOGLE_API_KEY=...
    LINK_SECRET=...   # at least 32 random characters
    TEACHER_PIN=...
    DEBUG_PAGE=1

Then open `http://localhost:3000/debug/<folderId>` or `http://localhost:3000/preview/<folderId>`. If the share link has `resourcekey=...`, add `?rk=<that value>`. Remove `DEBUG_PAGE` afterwards; without it these pages return 404.

## Rules

- Date: a name starting with exactly 8 digits is read as DDMMYYYY; otherwise a YYYY-MM-DD in the name is used. The date must fall within 60 days before or 30 days after the upload, otherwise the upload day in Vietnam time (UTC+7) is used.
- Type comes from the MIME type. An optional "L - ", "R - ", "W - " or "S - " prefix sets the skill; audio defaults to Listening, everything else to General.
- Drive: lists the folder with an API key (works only for folders shared "Anyone with the link"), follows every page, sends the resource key header when the folder has one, and restarts once if Drive rejects a page token. The app never downloads file bytes; students open files in Drive's own viewer.
- Links: `<sig>` is the base64url HMAC-SHA256 of the folder ID with `LINK_SECRET`; a wrong one gives 404. One link cannot be withdrawn on its own: stop sharing the folder, or change `LINK_SECRET`, which breaks every link.
- Sharing: each class folder is shared "Anyone with the link", Viewer; the root folder stays restricted. `/new` checks both.
- Caching: none. Drive is read fresh on every page load, so a new upload shows on the next reload.

Variables for Vercel are listed in `env.example`.

## License

[MIT](LICENSE)
