# e02s06 integrator follow-up: reachable live preview

<!-- story: e02s06 -->

## Goal

Make the preview added in PR #11 reachable and usable end to end: edit a
worksheet, preview the exact HTML, then export and share the PDF from the
preview. Issue #10 left `App.tsx` wiring out of scope for the isolated slice;
this follow-up owns that integration.

## UX (approved by user)

Full-screen preview mode. The form shows a **Preview** button. Pressing it
switches to a preview screen with **Back to editing**, **Generate PDF**, and
**Share PDF** (only after a PDF exists). Back returns to the form with every
input intact. Full-screen avoids nesting a scrollable WebView inside the form's
ScrollView.

## Design

- `src/templates/build-template.ts` (new, pure): `parsePairs`,
  `parseComparisons`, `buildTemplate`, `templateHasContent`. Keeps `App.tsx`
  below the 300-line limit and makes the parsing rules testable on their own.
- `src/preview/WorksheetPreviewPanel.tsx` (new): action bar plus
  `WorksheetPreview`; receives callbacks so it stays presentation-only.
- `src/App.tsx`: one `buildWorksheetHtml()` used by both preview and PDF
  export, so the previewed string is byte-identical to the exported string.
  `previewHtml` state selects preview mode.
- `src/preview/WorksheetPreview*.tsx`: the renderer fills its container
  (`flex: 1`) so the preview is readable full screen.

## Tasks

| Task | Verify | Status |
|------|--------|--------|
| T1 extract template building | `bun test src/templates && npm test -- src/templates` | passing |
| T2 preview panel | `bun test src/preview && npm test -- src/preview` | passing |
| T3 wire preview into App | `bun test && npm test && bun run lint && bun run build` | passing |

## Evidence (2026-12-20)

- `bun test`: 63 pass, 0 fail (14 files)
- `npm test`: 63 pass (14 suites)
- `bun run lint`: clean
- `bun run build` (`tsc --noEmit`): clean
- `bunx expo install --check`: dependencies up to date (expo ~58.1.4, expo-file-system ~58.0.18)
- Device UAT: pending


## Acceptance

- Preview renders the exact HTML string later exported to the PDF (one builder).
- Empty content still alerts "Missing content" and never opens the preview.
- Back returns to the form with inputs intact.
- Share is reachable from the preview after exporting.
- No child data, no network; the preview works offline from local HTML.

## Manual UAT (device)

1. `bun start`, open in Expo Go, choose a template.
2. Tap **Preview**: the worksheet appears, portrait width fits, long
   multi-version worksheets scroll to the last version.
3. Change the font size, preview again: the preview updates.
4. Tap **Generate PDF** from the preview, then **Share PDF**.
5. Tap **Back to editing**: inputs are unchanged.
