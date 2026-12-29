# Contributing

This file is for developers. Teachers can start from the [README](README.md).

This is a read-only Next.js app. It shows a class's Google Drive folder as a list of sessions. All data stays in Google Drive.

The feature set is complete on purpose. Bug fixes, security updates and clearer guides are welcome. For a new feature, open an issue first.

## Pages

| Address | What it shows | On by default | How to turn it on or off |
|---|---|---|---|
| `/` | Tells students to open their class link. It shows no class data | Yes | Always on |
| `/class/<folderId>/<sig>` | Class page for students: Latest session, search box, "Lọc" button (category and file type), session list | Yes | To close one class, stop sharing its Drive folder. Students then see "Chưa tải được tài liệu". To open it, share the folder again |
| `/class/<folderId>/<sig>/<YYYY-MM-DD>` | One session with its files | Yes | Same as the class page |
| `/k/...` | Old class links. They redirect to `/class/...` for good | Yes | Always on |
| `/new` | Link maker for the teacher. Also checks Drive sharing and shows problems as yellow warnings | Only if `TEACHER_PIN` has at least 12 random characters | To close it, remove `TEACHER_PIN` on Vercel and redeploy. Links already sent still work. To open it, add `TEACHER_PIN` and redeploy. With a shorter PIN, the page shows only setup instructions, with no form |
| `/preview/<folderId>` | Class page without a signed link, for developers | No | Set `DEBUG_PAGE=1` in `.env.local` and use `npm run dev`. A deployed site ignores `DEBUG_PAGE` |

Keep only the pages you need open. When `/new` and `/preview` are off, they return 404.

## Run

You need Node 22.18 or newer. The tests are run on Node 26, set in `.nvmrc`. `npm ci` installs the exact versions in `package-lock.json`.

1. Run `npm ci`.
   You should see: Packages added, with no errors.
2. Run `npm test`. This needs no Google key.
   You should see: `fail 0`.
3. Copy `env.example` to `.env.local` and fill in the values. Never commit this file. Set `DEBUG_PAGE=1` only to use `/preview`, and never on Vercel.
   You should see: `git status` does not list `.env.local`.
4. Run `npm run dev`.
   You should see: `Ready` and the address `http://localhost:3000`.
5. Open `http://localhost:3000/preview/<folderId>` with the ID of a shared class folder. If the share link has `resourcekey=...`, add `?rk=<that value>`.
   You should see: The class page.
6. Remove `DEBUG_PAGE` when you finish, then restart the app.
   You should see: `/preview` returns 404.

**Done when:** The tests pass, the class page opens, and `/preview` is off again.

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

- Date: If a name starts with exactly 8 digits, or has them right after a category prefix, they are read as DDMMYYYY. DD-MM-YYYY and DD.MM.YYYY work too. If not, a YYYY-MM-DD in the name is used. The date must be within 300 days before or 30 days after the upload. If not, the upload day in Vietnam time (UTC+7) is used.
- Spaces at the start are ignored, and long dashes count as "-".
- Type comes from the MIME type. An optional prefix such as "L - ", first or right after the date, sets the category. The categories and prefixes are in `config.json`. Audio without a prefix goes to the category with `"audio": true`. Google Docs always go to "Ghi chú buổi học", with or without a prefix. Other files without a prefix go to "Tài liệu khác".
- Drive: The app lists the folder with an API key. This works only for folders shared "Anyone with the link". It reads every page of results, and starts again once if Drive rejects a page token. It sends the resource key header when the folder has one. It never downloads files. Students open them in Google Drive.
- Links: `<sig>` is the base64url HMAC-SHA256 of the folder ID with `LINK_SECRET`. A wrong one gives 404. To turn off one link, stop sharing its folder. Changing `LINK_SECRET` breaks every link. Keep the redirect from `/k` to `/class` in `next.config.ts`, because old links use it.
- Sharing: Each class folder is shared "Anyone with the link", Viewer. The root folder stays restricted. `/new` checks that the app can read the class folder. It checks that the root folder is locked only when the root link is filled in. It cannot tell Viewer from Editor.
- Caching: None. Drive is read fresh on every page load, so a new upload shows on the next reload.

Variables for Vercel are listed in `env.example`.

## For AI coding agents

**Project map**

| Path | What is there |
|---|---|
| `lib/text.ts` | All words on the pages, in Vietnamese and English |
| `config.json`, `lib/config.ts` | Settings, and the code that checks them |
| `next.config.ts` | Reads `config.json` at build time and passes the checked values to the app |
| `lib/drive.ts` | Google Drive API calls |
| `lib/parse.ts` | Dates, file types and categories of files, and grouping files into sessions |
| `lib/view.ts` | Months and sections on the pages, search and filters |
| `lib/sign.ts`, `lib/check.ts` | Signed links, the PIN and who may open `/preview`, and the sharing checks for `/new` |
| `setup/google.sh` | The Google setup command for teachers, run in Cloud Shell. The guide quotes its messages |
| `docs/` | The picture in the README. It shows a made-up class |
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
