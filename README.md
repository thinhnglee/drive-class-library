# IELTS Class Library

Trang web giúp học viên xem tài liệu lớp IELTS theo từng buổi học. Giảng viên chỉ cần tải file lên Google Drive.

- [Hướng dẫn cài đặt cho giảng viên](HUONG-DAN-CAI-DAT.md): Làm trong trình duyệt, không cần biết lập trình.
- [Nhờ trợ lý AI hướng dẫn](TRO-LY-AI.md): Lời nhắc để dán vào Claude hoặc ChatGPT.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fdrive-class-library&project-name=ielts-library&repository-name=ielts-library&env=GOOGLE_API_KEY,LINK_SECRET,TEACHER_PIN&envDescription=Xem%20ph%E1%BA%A7n%202%20v%C3%A0%203%20c%E1%BB%A7a%20h%C6%B0%E1%BB%9Bng%20d%E1%BA%ABn.%20LINK_SECRET%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2032%20k%C3%BD%20t%E1%BB%B1.%20TEACHER_PIN%20c%E1%BA%A7n%20%C3%ADt%20nh%E1%BA%A5t%2012%20k%C3%BD%20t%E1%BB%B1%20ng%E1%BA%ABu%20nhi%C3%AAn.&envLink=https%3A%2F%2Fgithub.com%2Fthinhnglee%2Fdrive-class-library%2Fblob%2Fmain%2FHUONG-DAN-CAI-DAT.md)

Hãy đọc hướng dẫn trước khi bấm nút. Bạn cần chuẩn bị `GOOGLE_API_KEY`, `LINK_SECRET` và `TEACHER_PIN`.

The rest of this file is for developers. This is a read-only Next.js app. It shows a class's Google Drive folder as a list of sessions. All data stays in Google Drive.

## Pages

| Address | What it shows |
|---|---|
| `/` | Tells students to open their class link |
| `/class/<folderId>/<sig>` | Class page for students: Latest session, search box, "Lọc" button (category and file type), session list |
| `/class/<folderId>/<sig>/<YYYY-MM-DD>` | One session with its files |
| `/k/...` | Old class links. They redirect to `/class/...` for good |
| `/new` | Link maker for the teacher. Needs `TEACHER_PIN`, at least 12 random characters. If it is shorter, the page shows only setup instructions, with no form. Without it, the page returns 404. Also checks Drive sharing and shows problems as yellow warnings |
| `/preview/<folderId>`, `/debug/<folderId>` | Check pages for developers. They work only with `DEBUG_PAGE=1` |

Keep only the pages you need open. When `/new`, `/preview` and `/debug` are off, they return 404. A class whose folder is locked still opens, but shows "Chưa tải được tài liệu".

| Page | Who uses it | On by default | How to turn it on or off |
|---|---|---|---|
| `/` | Everyone | Yes | Always on. It shows no class data |
| `/class/...` | Students with a link | Yes | To close one class, stop sharing its Drive folder. Students then see "Chưa tải được tài liệu". To open it, share the folder again |
| `/new` | Teacher | Only if `TEACHER_PIN` has at least 12 characters | To close it, remove `TEACHER_PIN` on Vercel and redeploy. Links already sent still work. To open it, add `TEACHER_PIN` and redeploy. With a PIN shorter than 12 characters, the page opens but shows only setup instructions |
| `/preview/...`, `/debug/...` | Developers | No | Set `DEBUG_PAGE=1` in `.env.local` on your own computer. Never set it on Vercel |

## Run

You need Node 22.18 or newer. The tests are run on Node 26, set in `.nvmrc`. `npm ci` installs the exact versions in `package-lock.json`.

1. Run `npm ci`.
   You should see: Packages added, with no errors.
2. Run `npm test`. This needs no Google key.
   You should see: `fail 0`.
3. Copy `env.example` to `.env.local` and fill in the values. Never commit this file. Set `DEBUG_PAGE=1` only to use the check pages, and never on Vercel.
   You should see: `git status` does not list `.env.local`.
4. Run `npm run dev`.
   You should see: `Ready` and the address `http://localhost:3000`.
5. Open `http://localhost:3000/preview/<folderId>` with the ID of a shared class folder. If the share link has `resourcekey=...`, add `?rk=<that value>`.
   You should see: The class page.
6. Remove `DEBUG_PAGE` when you finish, then restart the app.
   You should see: `/preview` and `/debug` return 404.

**Done when:** The tests pass, the class page opens, and the check pages are off again.

## Customize

1. Edit `config.json`. Use the table below.
   You should see: Valid JSON, with quotes and commas in place.
2. Run `npm test`.
   You should see: `fail 0`. If a field is wrong, the test "the config.json in the project is valid" names it.
3. Restart `npm run dev`, or commit the change to `main` to redeploy on Vercel.
   You should see: Your change on the site. Vercel needs a few minutes.

| Field | What it sets | Rules |
|---|---|---|
| `name` | Product name | Up to 60 characters. Empty: The default name |
| `description` | Text on the home page and in link previews | Up to 200 characters |
| `teacher` | Teacher name in the footer | Up to 60 characters |
| `logo` | Logo in the header | A file in `public/`, such as `/logo.png`, or an `https` link. A file in `public/` must be png, jpg, jpeg, webp, gif or svg, and its name must have no accents or spaces. Empty: The book icon |
| `color` | Main color | `#` and 6 digits, such as `#0b6e4f`. Must be dark enough to read |
| `language` | App language | `vi` or `en` |
| `categories` | Categories for sorting files and for the "Lọc" filter | 1 to 12 items. Each has a unique `name` (up to 30 characters) and `prefix` (up to 10 letters or digits, starting with a letter). One wrong item resets the whole list to the default. One may have `"audio": true` |
| `contact` | `phone`, `email`, `zalo`, `website` in the footer | `zalo` starts with `https://zalo.me/`. `website` starts with `https://` |
| `footer` | Last line of the footer | Up to 200 characters |
| `features` | `latest`, `search`, `filter`, `download` | `true` or `false` |

- A missing or wrong field uses its default. The build log names a wrong field, but not a missing one. If the file is missing or broken, all defaults are used.
- Everything in `config.json` is public. Never put a secret in it. `GOOGLE_API_KEY`, `LINK_SECRET`, `TEACHER_PIN` and `DEBUG_PAGE` stay in environment variables. The app ignores them in this file, but they would still be in the Git history.
- `"download": false` only hides the button. Students can still download from Google Drive.

**Done when:** The site shows your change, the build log has no `config.json` warning, and an old class link still opens.

## Rules

- Date: If a name starts with exactly 8 digits, they are read as DDMMYYYY. If not, a YYYY-MM-DD in the name is used. The date must be within 60 days before or 30 days after the upload. If not, the upload day in Vietnam time (UTC+7) is used.
- Type comes from the MIME type. An optional prefix such as "L - " sets the category. The categories and prefixes are in `config.json`. Audio without a prefix goes to the category with `"audio": true`. Google Docs always go to "Ghi chú buổi học", with or without a prefix. Other files without a prefix go to "Tài liệu khác".
- Drive: The app lists the folder with an API key. This works only for folders shared "Anyone with the link". It reads every page of results, and starts again once if Drive rejects a page token. It sends the resource key header when the folder has one. It never downloads files. Students open them in Google Drive.
- Links: `<sig>` is the base64url HMAC-SHA256 of the folder ID with `LINK_SECRET`. A wrong one gives 404. To turn off one link, stop sharing its folder. Changing `LINK_SECRET` breaks every link. Keep the redirect from `/k` to `/class` in `next.config.ts`, because old links use it.
- Sharing: Each class folder is shared "Anyone with the link", Viewer. The root folder stays restricted. `/new` checks that the app can read the class folder. It checks that the root folder is locked only when the root link is filled in. It cannot tell Viewer from Editor.
- Caching: None. Drive is read fresh on every page load, so a new upload shows on the next reload.

Variables for Vercel are listed in `env.example`.

## For AI coding agents

**Project map**

| Path | What is there |
|---|---|
| `lib/text.ts` | All words on the pages, in Vietnamese and English. Only `/debug` has its own |
| `config.json`, `lib/config.ts` | Settings, and the code that checks them |
| `next.config.ts` | Reads `config.json` at build time and passes the checked values to the app |
| `lib/drive.ts` | Google Drive API calls |
| `lib/parse.ts` | Dates, file types and categories of files, and grouping files into sessions |
| `lib/view.ts` | Months and sections on the pages, search and filters |
| `lib/sign.ts`, `lib/check.ts` | Signed links and the PIN, and the sharing checks for `/new` |
| `app/` | Pages. Shared parts and `student.css` are in `app/_student/` |
| `tests/` | Tests for `lib/`, the `/new` action and the `/k` redirect. They use made-up data and no network |

**Commands**

- `npm test`: Must show `fail 0`.
- `npm run build`: Must finish with no error and no `config.json` warning.
- `npm run dev`: Local app at `http://localhost:3000`.

**Rules**

1. Never read, print or copy `.env.local`. To test, set made-up values in environment variables.
2. Keep secrets in environment variables only. Never put them in code, `config.json`, tests, logs or commits.
3. Keep the MVP scope. Do not add an admin page, a database, a new service or a new library.
4. Do not change signing, the PIN check or the sharing checks unless the task asks for it.
5. Put all page text in `lib/text.ts`, in both languages. Use short, simple sentences and proper capitals. Write Vietnamese with full marks.
6. Keep the pages usable at 360 px. Tap targets are at least 44 px and text contrast is at least 4.5:1.
7. Use made-up names, files and folder IDs in tests and docs.
8. If you change words on a page, update the guides that quote them.

**Done when:** `npm test` and `npm run build` pass, the guides match the app, and `git status` shows only the files you meant to change.

## License

[MIT](LICENSE)
