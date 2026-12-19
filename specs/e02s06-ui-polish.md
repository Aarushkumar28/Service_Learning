# e02s06 UI polish

<!-- story: e02s06 -->

Follow-up to `specs/e02s06-integration-plan.md`. Four batches selected by the user
after a code-level design review against the Apple HIG (React Native translation)
and the better-ui polish rules.

## Batches

1. **Accessibility essentials** — 44pt minimum controls, 3:1+ field borders,
   safe areas (`react-native-safe-area-context`), keyboard-aware scrolling,
   press states, native roles on text inputs.
2. **Actions & feedback** — one primary action per screen, secondary actions in
   text style, busy state while the PDF generates, inline content validation
   instead of an alert, "PDF ready to share." status.
3. **Visual system** — semantic light/dark palette, 17pt body scale, sectioned
   form (Template / Content / Layout / Copies), shared spacing and radius tokens.
4. **Motion** — press scale 0.96 over 150ms ease-out on actions, skipped under
   Reduce Motion.

## Design system

- `src/ui/theme.ts` — palette, spacing, radius, type scale; `useTheme()` follows
  the system appearance.
- `src/ui/app-button.tsx` — primary/secondary variants, loading state.
- `src/ui/field.tsx` — label, 44pt input, hint or error.
- `src/ui/section.tsx`, `src/ui/template-picker.tsx` — grouping and selection.
- `src/ui/pressable-scale.tsx`, `src/ui/use-reduced-motion.ts` — motion with an
  accessibility gate.

Contrast (computed from hex values): border `#78787D` on background `#F6F3EE` =
3.96:1 and on white = 4.39:1; accent `#1F6F5C` with white text = 6.02:1;
secondary text `#5C574E` on white = 7.18:1.

## Verification

- `bun test`: 64 pass · `npm test`: 64 pass
- `bun run lint`: clean · `bun run build`: clean
- `bunx expo install --check`: dependencies up to date

## Device UAT (pending)

1. Open the app: title and form sit inside the safe area, in light and dark mode.
2. Tap each template chip: pressed feedback, selected state visible.
3. Clear the Letters field and tap Preview: inline error under the field, no navigation.
4. Tap Generate PDF: button shows a spinner and cannot be double-tapped.
5. In the preview: Back to editing returns with inputs intact; Generate PDF shows
   the busy state; Share PDF appears with "PDF ready to share."
6. Rotate and raise the system text size: nothing clips; the template row wraps.
7. Turn on Reduce Motion: buttons no longer scale on press.
