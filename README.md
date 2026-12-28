# IELTS Class Library

A read-only Next.js app that shows a class's Google Drive folder as a list of sessions. Google Drive is the only data store.

## Status

- Phase 1 (done): file name rules, `lib/parse.ts`.
- Phase 2 (done): reading Drive, `lib/drive.ts`, plus a check page at `/debug/<folderId>`.
- Phase 3 (done): student pages at the temporary route `/preview/<folderId>` (class) and `/preview/<folderId>/<YYYY-MM-DD>` (session). All wording is in `lib/text.ts`; grouping and filtering are in `lib/view.ts`.
- Phase 4 (next): signed links in place of `/preview`.

## Run

Needs Node 22.18 or newer (it runs the TypeScript tests directly).

    npm install
    npm test          # no Google key needed
    npm run dev

To check a real folder, set these in `.env.local` (never commit it):

    GOOGLE_API_KEY=...
    DEBUG_PAGE=1

Then open `http://localhost:3000/debug/<folderId>` or `http://localhost:3000/preview/<folderId>`. If the share link has `resourcekey=...`, add `?rk=<that value>`. Remove `DEBUG_PAGE` afterwards; without it these pages return 404.

## Rules

- Date: a name starting with exactly 8 digits is read as DDMMYYYY; otherwise a YYYY-MM-DD in the name is used. The date must fall within 60 days before or 30 days after the upload, otherwise the upload day in Vietnam time (UTC+7) is used.
- Type comes from the MIME type. An optional "L - ", "R - ", "W - " or "S - " prefix sets the skill; audio defaults to Listening, everything else to General.
- Drive: lists the folder with an API key (works only for folders shared "Anyone with the link"), follows every page, sends the resource key header when the folder has one, and restarts once if Drive rejects a page token. The app never downloads file bytes; students open files in Drive's own viewer.
- Caching: none. Drive is read fresh on every page load, so a new upload shows on the next reload.

Variables for Vercel are listed in `env.example`.
