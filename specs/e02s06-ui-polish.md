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

## Device UAT (legacy checklist, completed 2026-12-05)

1. Open the app: title and form sit inside the safe area, in light and dark mode.
2. Tap each template chip: pressed feedback, selected state visible.
3. Clear the Letters field and tap Preview: inline error under the field, no navigation.
4. Tap Generate PDF: button shows a spinner and cannot be double-tapped.
5. In the preview: Back to editing returns with inputs intact; Generate PDF shows
   the busy state; Share PDF appears with "PDF ready to share."
6. Rotate and raise the system text size: nothing clips; the template row wraps.
7. Turn on Reduce Motion: buttons no longer scale on press.

## Follow-up — beUI Native + Teal on Cool migration (2026-12-22)

Design system moved to beUI Native components on the **Teal on Cool** theme with Uniwind/Tailwind v4 (plan and full record in `specs/tech-architecture/BEUI_NATIVE_PLAN_LATEST.md`).

### Design system

- `global.css` + `src/styles/theme.css` — palette applied with 60-30-10 via Uniwind `@variant light`/`@variant dark` (updated 2026-12-22): light 60% white canvas / 30% alabaster surfaces + prussian ink / 10% orange accent; dark 60% prussian canvas / 30% black surfaces + white-alabaster ink / 10% orange accent. Contrast overrides: black `--color-on-primary` on orange (10.39:1), accessible `--color-field-border`, accessible `--color-destructive`/`--color-success`/`--color-warning`; ink focus border (orange fails 3:1 on light surfaces).
- **Light mode only (2026-12-22):** `app.json` `userInterfaceStyle: "light"`, `Uniwind.setTheme('light')` at startup in `src/App.tsx`, and `useTheme()` returns the light palette (`isDark: false`); dark tokens remain in theme data but are unreachable while locked.
- `src/styles/theme-tokens.ts` — TS mirror; `src/styles/__tests__/theme-sync.test.ts` enforces CSS/TS parity.
- `src/ui/theme.ts` — Teal on Cool hex palette for screen chrome (background, preview frame, top bar).
- `src/components/*` — copied beUI Native source: `button` (`Button`, `StatefulButton`), `input`, `tabs`, `card`, `alert`, `animated-badge`, `confetti`; shared `src/hooks/*`, `src/primitives/*`, `src/styles/motion.ts`.
- `src/ui/app-button.tsx`, `field.tsx`, `template-picker.tsx`, `section.tsx`, `inline-alert.tsx` — wrappers keeping prior APIs/accessibility labels.
- Local beUI source tweaks: Input accessible idle/focus border + multiline 96 pt box; Button secondary/outline `border-field-border`.
- Deleted `src/ui/pressable-scale.tsx` and `src/ui/use-reduced-motion.ts` (beUI motion + reduced-motion hooks own this now).
- Inline `Alert` replaces native `Alert.alert` for generation/share failures; `AnimatedBadge` shows "PDF ready to share."; `confetti()` fires on successful PDF export. Liquid Glass deferred as web-only; transitions.dev used as motion rubric only.

### Verification (automated)

- `bun test`: 70 pass / 0 fail · `npm test`: 70 pass / 15 suites
- `bun run lint`: clean · `bun run build`: clean
- `bunx expo export --platform android`: bundles successfully (1273 modules)
- `bunx expo install --check`: dependencies up to date

### Device UAT (pending)

See "Pending Phase 5 device QA" in `specs/tech-architecture/BEUI_NATIVE_PLAN_LATEST.md` (light-mode lock, XL text, VoiceOver/TalkBack, keyboard/multiline, Reduce Motion, PDF/alert/confetti flows).
