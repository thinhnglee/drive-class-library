# IELTS Class Library

Trang web giúp học viên xem tài liệu lớp IELTS theo từng buổi học. Giảng viên chỉ cần tải file lên Google Drive.

- [Hướng dẫn cài đặt cho giảng viên](HUONG-DAN-CAI-DAT.md): làm trong trình duyệt, không cần biết lập trình.
- [Nhờ trợ lý AI hướng dẫn](TRO-LY-AI.md): lời nhắc để dán vào Claude hoặc ChatGPT.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library&project-name=ielts-library&repository-name=ielts-library&env=GOOGLE_API_KEY,LINK_SECRET,TEACHER_PIN&envDescription=Xem%20ph%E1%BA%A7n%202%20v%C3%A0%203%20c%E1%BB%A7a%20h%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn.%20LINK_SECRET%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2032%20k%C3%BD%20t%E1%BB%B1.&envLink=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fielts-library%2Fblob%2Fmain%2FHUONG-DAN-CAI-DAT.md)

Hãy đọc hướng dẫn trước khi bấm nút. Bạn cần chuẩn bị `GOOGLE_API_KEY`, `LINK_SECRET` và `TEACHER_PIN`.

The rest of this file is for developers. This is a read-only Next.js app. It shows a class's Google Drive folder as a list of sessions. All data stays in Google Drive.

## Status

- Phase 1 (done): file name rules, `lib/parse.ts`.
- Phase 2 (done): reading Drive, `lib/drive.ts`, plus a check page at `/debug/<folderId>`.
- Phase 3 (done): student pages, class and session, in `app/_student`. The class page has the latest session, a search box with a "Lọc" button (skill and file type), and session rows with a date tile and file counts. Check route: `/preview/<folderId>` and `/preview/<folderId>/<YYYY-MM-DD>`. All wording is in `lib/text.ts`; grouping and filtering are in `lib/view.ts`.
- Phase 4 (done): signed student links `/k/<folderId>/<sig>` and the link maker at `/new`, which also checks Drive sharing and shows problems as yellow warnings. The home page only tells students to open their class link.

## Customize

Edit `config.json`. A missing or wrong field uses its default, and the build log names it. If the file is missing or broken, all defaults are used.

| Field | What it sets | Rules |
|---|---|---|
| `name` | Product name | Up to 60 characters. Empty: the default name |
| `description` | Text on the home page and in link previews | Up to 200 characters |
| `teacher` | Teacher name in the footer | Up to 60 characters |
| `logo` | Logo in the header | A file in `public/`, such as `/logo.png`, or an `https` link. Empty: the book icon |
| `color` | Main color | `#` and 6 digits, such as `#0b6e4f`. Must be dark enough to read |
| `language` | App language | `vi` or `en` |
| `categories` | Categories for sorting files and for the "Lọc" filter | 1 to 12 items. Each has a unique `name` and `prefix`. One may have `"audio": true` |
| `contact` | `phone`, `email`, `zalo`, `website` in the footer | `zalo` starts with `https://zalo.me/`. `website` starts with `https://` |
| `footer` | Last line of the footer | Up to 200 characters |
| `features` | `latest`, `search`, `filter`, `download` | `true` or `false` |

- To redeploy, commit the change to `main`. Vercel then builds a new version. On your computer, restart `npm run dev`.
- Everything in `config.json` is public. Never put a secret in it. `GOOGLE_API_KEY`, `LINK_SECRET`, `TEACHER_PIN` and `DEBUG_PAGE` stay in environment variables. The app ignores them in this file, but they would still be in the Git history.
- `"download": false` only hides the button. Students can still download from Google Drive.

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

Then open `http://localhost:3000/debug/<folderId>` or `http://localhost:3000/preview/<folderId>`. If the share link has `resourcekey=...`, add `?rk=<that value>`. Remove `DEBUG_PAGE` when you finish. Without it, these pages return 404.

## Rules

- Date: if a name starts with exactly 8 digits, they are read as DDMMYYYY. If not, a YYYY-MM-DD in the name is used. The date must be within 60 days before or 30 days after the upload. If not, the upload day in Vietnam time (UTC+7) is used.
- Type comes from the MIME type. An optional prefix such as "L - " sets the category. The categories and prefixes are in `config.json`. Audio without a prefix goes to the category with `"audio": true`. Other files go to "Tài liệu khác".
- Drive: the app lists the folder with an API key. This works only for folders shared "Anyone with the link". It reads every page of results, and starts again once if Drive rejects a page token. It sends the resource key header when the folder has one. It never downloads files. Students open them in Google Drive.
- Links: `<sig>` is the base64url HMAC-SHA256 of the folder ID with `LINK_SECRET`. A wrong one gives 404. To turn off one link, stop sharing its folder. Changing `LINK_SECRET` breaks every link.
- Sharing: each class folder is shared "Anyone with the link", Viewer. The root folder stays restricted. `/new` checks both.
- Caching: none. Drive is read fresh on every page load, so a new upload shows on the next reload.

Variables for Vercel are listed in `env.example`.

## License

[MIT](LICENSE)
