# IELTS Class Library

A read-only Next.js app that shows a class's Google Drive folder as a list of sessions. Google Drive is the only data store.

## Status

- Phase 1 (done): file name rules, `lib/parse.ts`.
- Phase 2 (done): reading Drive, `lib/drive.ts`, plus a check page at `/debug/<folderId>`.
- Phase 3 (done): student pages, class and session, in `app/_student`. Check route: `/preview/<folderId>` and `/preview/<folderId>/<YYYY-MM-DD>`. All wording is in `lib/text.ts`; grouping and filtering are in `lib/view.ts`.
- Phase 4 (done): signed student links `/k/<folderId>/<sig>` and the link maker at `/new`, which also checks Drive sharing.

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
