# Changelog

## 0.3.0
- The course/lesson list is now read from SpotPlayer's local database file (`sp5.db`) instead of the app.spotplayer.ir page, which is no longer available. The user picks the file manually.
- The database is opened read-only, fully in the browser (bundled sql.js 1.13.0, MIT). Only the `courses` table is queried; the `licenses` and `configs` tables are never read. The file is not stored, uploaded or logged, and its in-memory copy is zeroed after reading.
- Removed the content script, `activeTab`, `scripting` and the `app.spotplayer.ir` host permission; the extension now needs no permissions.
- `.gitignore` now blocks `*.db` and related files.

## 0.2.3
- Fixed quarantine record ID handling so Spot file IDs remain strings during restore and record deletion.
- Sorted quarantine records by quarantine time.

## 0.2.2
- Improved lesson extraction reliability and quarantine history refresh/error feedback.

## 0.2.1
- Added fallback injection of the content script when the popup cannot message it.
- Improved quarantine restore permission handling and history rendering.
- Added optional local Vazirmatn font loading.

## 0.2.0
- Initial Chrome extension MVP with lesson extraction, local file comparison, CSV export, quarantine, and restore history.
