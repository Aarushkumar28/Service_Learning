# UI adoption plan — beUI Native + Teal on Cool theme + transitions.dev + Liquid Glass

Status: IMPLEMENTED — Phases 0–4 and 6 complete (automated gates green); Phase 5 device QA pending (see "Implementation record" below)

**Current palette (2026-12-22 update):** the user-supplied palette — black `#000000`, prussian blue `#14213d`, orange `#fca311`, alabaster grey `#e5e5e5`, white `#ffffff` — is now applied with the 60-30-10 rule. See "Palette update (2026-12-22)" in the Implementation record; the Teal on Cool tables below are kept as historical plan.
Sources:
- beUI Native: https://beui.dev/react-native · setup https://beui.dev/docs/native-setup.md · index https://beui.dev/native/r
- Theme: "beUI theme: Teal on Cool" (CSS tokens supplied by user)
- transitions.dev: https://transitions.dev (66 transitions: 51 free / 15 Pro; CLI + agent skill; web CSS snippets)
- Liquid Glass UI skill: https://liquidglass.onemorethink.dev (WebGL2 glass components, React 19 + Tailwind v4 + `@/` alias)

## Goal

Replace the hand-rolled UI primitives (`src/ui/*`) with beUI Native components skinned with the **Teal on Cool** theme, audited against transitions.dev motion recipes, while keeping teacher flows, accessibility, and the dual-runner test suite (`bun test` + `npm test`) intact.

Two hard constraints discovered:
- **transitions.dev is a web CSS/React library.** Its CLI (`npx transitions-dev add ...`) emits DOM/CSS classes and `prefers-reduced-motion` media queries — not React Native styles. Use its skill/recipes as the motion rubric, not as CSS injected into the RN app.
- **Liquid Glass is web-only.** It needs DOM, Tailwind v4, WebGL2, Radix/UI SDK (`@ui-sdk/core`, `@ui-sdk/react`), `three`, shadcn alias `@/` and a web surface. This app is React Native/Expo with no web target (`react-dom`/`react-native-web` absent). **Do not install Liquid Glass into native RN components**; it is a separate, explicitly-scoped web track (see "Liquid Glass track").

## Component audit (beUI Native, 62 free components)

| Group | Components | Fit for this app |
|---|---|---|
| Actions (4) | `button`, `card`, `expandable-control`, `menu` | **Add `button`, `card`** |
| Forms (12) | `input`, `select`, `radio`, `range-slider`, `switch`, `checkbox`, `wheel-picker`, `otp-input`, `keypad`, `slide-button`, `multi-select`, `color-picker` | **Add `input`**; others deferred |
| Navigation/lists (5) | `tabs`, `bouncy-accordion`, `swipeable-list`, `swipe-deck`, `sortable-stack` | **Add `tabs`** |
| Motion (11) | `alert`, `animated-badge`, `loader`, `text-animation`, `number`, `toast`, `bottom-sheet`, `morphing-modal`, `avatar-group`, `image-viewer`, `before-after` | **Add `alert`, `animated-badge`**; `toast` deferred (needs gesture-handler/screens/svg) |
| Micro-interactions (11 native / 28 web) | `like-button`, `bookmark-button`, `star-rating`, `copy-button`, `follow-button`, `confetti`, `upvote-button`, `notification-bell`, `lock-toggle`, `mute-toggle`, `add-to-cart` | See "Micro-interactions audit" below; core install unchanged, optional `confetti` / `copy-button` |
| Charts (3) | `donut`, `line-chart`, `sparkline` | Rejected — no data series |
| AI agents (16) | `message`, `prompt-input`, `streaming-response`, … | Rejected — prototype is local, no AI |

### Install set (Phase 2)

```bash
bunx beui-native add button input tabs card alert animated-badge
```

Required libs for native components: `react-native-reanimated`, `react-native-worklets`, `uniwind`, `tailwindcss`.
No `react-native-gesture-handler` needed for this core set (only `select`/`toast`/`bottom-sheet`/`range-slider`/`slide-button`/`wheel-picker` need it). No `loader` install (StatefulButton has Spinner); no `toast` (extra gesture-handler + react-native-screens + react-native-svg; inline Alert covers failures). Micro-interactions are optional extras (see below); if any icon-based one is adopted, add `react-native-svg`, and `react-native-gesture-handler` only for `star-rating`.

## Replacement map

Existing component APIs and `accessibilityLabel`s stay stable so `src/App.test.tsx` and `src/preview/__tests__/WorksheetPreviewPanel.test.tsx` keep driving real flows.

| Current | beUI Native component | Mapping |
|---|---|---|
| `src/ui/app-button.tsx` (`AppButton`) | `Button` + `StatefulButton` (`src/components/button`) | primary → `variant="primary"`, secondary → `variant="secondary"`, `size="lg"` (48 pt). `loading` → `StatefulButton state="loading" loadingText={title}` with `accessibilityState={{ ...state, busy }}`; pass `accessibilityLabel`. |
| `src/ui/field.tsx` (`Field`) | `Input` (`src/components/input`) | Input owns label + 44 pt field + error shake/ring/announcement. Wrapper keeps `hint` text below (Input has no hint prop) and hides hint when `error` is set (`null` → `undefined`). Multiline: pass `multiline` + `classNames.field` for 96 pt min-height and `textAlignVertical: 'top'`. |
| `src/ui/template-picker.tsx` (`TemplatePicker`) | `Tabs` pill variant (`src/components/tabs`) | `value={templateId}` / `onValueChange`, `TabsList` + `TabsTrigger value={option.id}`. Keep `accessibilityLabel={`Template: ${option.id}`}` and selected state. Validate long labels at XL text size (Tabs scrolls horizontally; fallback `segment` variant). |
| `src/ui/section.tsx` (`Section`) | `Card` (`src/components/card`) | Wrap each section body in `Card size="compact"`, keep existing uppercase section label. Use `variant="muted"` (surface tint) or `outlined` after theme contrast check. |
| `src/ui/pressable-scale.tsx` + `src/ui/use-reduced-motion.ts` | `Button` (beUI ships spring press + reduced-motion hook) | Delete once `AppButton` and preview back button use beUI `Button`. Preview back button → `Button variant="ghost" size="md"`. |
| Preview status text "PDF ready to share." | `AnimatedBadge` (`src/components/animated-badge`) | `status="success"`, label rolls in when PDF exists. |
| Native `Alert.alert` (generate/share failure, sharing unavailable) | `Alert` (`src/components/alert`) inline banner | App-level `errorMessage` state + `Alert variant="destructive"` (`AlertIcon`/`AlertTitle`/`AlertDescription`/`AlertClose`) near actions; clears on dismiss/next success. |
| `ActivityIndicator` in `AppButton` | built into `StatefulButton` | No separate loader. |

Deferred/rejected: `select`/`radio`/`menu` (3 templates → Tabs clearer), `range-slider` (exact numeric inputs needed; possible later for copies 1–20), `switch`/`checkbox` (no booleans yet), `slide-button` (drag friction + motor-accessibility), `text-animation`/`number` (decorative; motion frequency gate), `bottom-sheet`/`morphing-modal` (single screen), `toast`, lists/products/charts. AI agents.

## beUI micro-interactions audit (micro transitions)

beUI publishes micro-interactions twice: 11 React Native ports (`bunx beui-native add <slug>`) and 28 web-only React components (`npx shadcn@latest add @beui/<slug>`). This app is React Native, so only the 11 native ones are installable; web-only ones are mapped to existing native components instead of pulling in a web surface.

| Native micro-interaction | What it does | Deps | Fit / decision |
|---|---|---|---|
| `confetti` | One-call paper burst on success | reanimated, worklets, react-native-screens, uniwind (no svg) | **Included (approved)**: `<ConfettiHost />` mounted once at root inside `SafeAreaProvider`; `confetti()` fires after PDF export resolves (`App.tsx`). Respects reduced motion; hidden from screen readers; `AnimatedBadge` remains the status. |
| `copy-button` | Copy icon → drawn check / "Copied" | reanimated, worklets, react-native-svg, uniwind | **Optional, only if a copy affordance is added**: e.g. "Copy worksheet HTML" in a dev/preview action (not teacher-facing today) — otherwise skip. `onCopy` returned promise drives confirmation; announces "Copied". |
| `bookmark-button` | Save toggle + ribbon drop | reanimated, worklets, react-native-svg, uniwind | **Deferred**: could pin a template, but no persistence/saved-presets requirement; would expand scope. |
| `add-to-cart` | Button morphs into quantity stepper with rolling count | reanimated, worklets, react-native-svg, uniwind | **Rejected for "Copies"**: stepper semantics include bin-at-1 / allowing 0, while copies must stay 1–20; numeric `Input` stays correct. Revisit only with a dedicated quantity stepper. |
| `like-button`, `upvote-button`, `star-rating`, `follow-button`, `notification-bell`, `lock-toggle`, `mute-toggle` | Social/feedback toggles | mostly react-native-svg; `star-rating` also gesture-handler | **Rejected** — no matching domain (no likes/ratings/notifications/locks/audio in this prototype). |

Web-only micro-interactions and their native equivalents (no install here):
- `download-button`, `send-button`, `refresh-button` → native `StatefulButton` loading → success check (Generate PDF).
- `share-button` → `AppButton` / `Button` with Share action (plus native system share sheet already in use).
- `status-icon`, `message-status` → `AnimatedBadge` (`loading` / `success` / `danger`) and `Alert`.
- `text-morph` → `StatefulButton`'s cascade label swap.
- `copy-button` (web), `delete-button`, `click-burst`, `clap-button`, `reaction-picker`, `poll-vote`, `click-burst`, `confetti` (web canvas) → not portable to RN; skip or use the native equivalents above.

If adopted, install extras with `bunx beui-native add confetti` (and `copy-button` if used); both are already covered by the Uniwind/Tailwind/reanimated/worklets setup; `confetti` adds `react-native-screens` (already commonly required by Expo navigation; verify before install); `copy-button` adds `react-native-svg`. Add test mocks for `react-native-svg` / `react-native-screens` only when the corresponding component is installed.

## One-time beUI Native setup (Phase 1)

1. Install with Bun (single `bun.lock`; no `package-lock.json`):
   - `bunx expo install react-native-reanimated react-native-worklets`
   - `bun add uniwind tailwindcss`
2. Create `global.css` at project root: `@import "tailwindcss"; @import "uniwind"; @import "./src/styles/theme.css";`
3. `metro.config.js`: wrap default Expo config with `withUniwindConfig(config, { cssEntryFile: "./global.css", dtsFile: "./src/uniwind-types.d.ts" })` as outermost wrapper.
4. Import `../global.css` from `src/App.tsx` (root component; root `App.tsx` only re-exports it). Wrap in `GestureHandlerRootView` only if a gesture-handler component is added later.
5. Add `src/env.d.ts` (`declare module '*.css';`) if TS can't resolve the CSS import.
6. Babel: Expo SDK preset includes Worklets plugin for Reanimated 4 — verify via build/tests.
7. `app.json`: `"userInterfaceStyle": "light"` → `"automatic"` so the theme's dark variant is reachable.
8. Optional docs only: `npx skills add Jakubantalik/transitions.dev` to read the free transitions library skill locally (does **not** add CSS to the app). Never run `npx transitions-dev add` into the native app.

## Theme: "Teal on Cool" (replaces previous palette plan)

User-supplied theme source tokens (adopted as the visual identity):

```css
:root {
  --background: oklch(99% 0.004 250);
  --foreground: oklch(16% 0.012 250);
  --card: oklch(96.8% 0.007 250);
  --muted-foreground: oklch(50% 0.016 250);
  --border: oklch(16% 0.012 250 / 0.07);
  --border-strong: oklch(16% 0.012 250 / 0.13);
  --primary: oklch(60% 0.11 185);
  --primary-foreground: oklch(99% 0 0);
  --accent: oklch(60% 0.11 185);
  --accent-fg: oklch(99% 0 0);
  --ring: oklch(60% 0.11 185 / 0.5);
}
.dark {
  --background: oklch(19.5% 0.008 250);
  --foreground: oklch(96% 0.006 250);
  --card: oklch(22.5% 0.01 250);
  --muted-foreground: oklch(64% 0.014 250);
  --border: oklch(96% 0.01 250 / 0.06);
  --border-strong: oklch(96% 0.01 250 / 0.11);
  --primary: oklch(75% 0.12 185);
  --primary-foreground: oklch(18% 0.02 185);
  --accent: oklch(75% 0.12 185);
  --accent-fg: oklch(18% 0.02 185);
  --ring: oklch(75% 0.12 185 / 0.5);
}
```

Translated to Uniwind/beUI Native `src/styles/theme.css` (same values, Native names + `@variant light`/`@variant dark`):

| Native token | Source token | Light | Dark |
|---|---|---|---|
| `--color-background` | `--background` | `oklch(99% 0.004 250)` | `oklch(19.5% 0.008 250)` |
| `--color-surface` | `--card` | `oklch(96.8% 0.007 250)` | `oklch(22.5% 0.01 250)` |
| `--color-foreground` | `--foreground` | `oklch(16% 0.012 250)` | `oklch(96% 0.006 250)` |
| `--color-muted` | `--muted-foreground` | `oklch(50% 0.016 250)` | `oklch(64% 0.014 250)` |
| `--color-border` | `--border` | `oklch(16% 0.012 250 / 0.07)` | `oklch(96% 0.01 250 / 0.06)` |
| `--color-border-strong` | `--border-strong` | `oklch(16% 0.012 250 / 0.13)` | `oklch(96% 0.01 250 / 0.11)` |
| `--color-primary` | `--primary` | `oklch(60% 0.11 185)` | `oklch(75% 0.12 185)` |
| `--color-on-primary` | `--primary-foreground` / `--accent-fg` | see contrast override | `oklch(18% 0.02 185)` |
| `--color-success` | *(not in supplied theme — add)* | derive cool green, verify ≥4.5:1 | derive light green, verify |
| `--color-warning` | *(not in supplied theme — add)* | derive amber, verify | derive light amber, verify |
| `--color-destructive` | *(not in supplied theme — add)* | accessible red (e.g. beUI default `#dc2626`) | accessible red (`#f87171`) |
| `--font-mono` | *(setup requirement)* | ios `Menlo`, android `monospace` | same |

Note: the supplied CSS has `.dark` class-based tokens; Uniwind needs `@variant dark` blocks exactly as in the beUI Native setup docs. Keep spacing/type scale in `src/ui/theme.ts`; add a sync test comparing theme CSS hex/oklch values against a TS token map so they cannot drift.

### Contrast audit of the supplied theme (computed approximations)

| Pair | Ratio | Verdict |
|---|---|---|
| light fg on light bg | 18.9:1 | pass |
| light muted on light bg / surface | 5.82 / 5.46:1 | pass |
| dark fg on dark bg | 16.3:1 | pass |
| dark muted on dark bg | 5.44:1 | pass |
| dark primary + dark primary-foreground | 8.87:1 | pass |
| **light primary + white primary-foreground** | **3.71:1** | **fail for normal text** (passes only ≥3:1 large/UI) |
| **light border 7% / border-strong 13% vs bg** | **~1.07 / 1.14:1** | **fail 3:1 for input boundary** |

Accessibility gates while keeping Teal on Cool as the identity:
- **Light primary button label**: keep `--primary` at `oklch(60% 0.11 185)` and set light `--color-on-primary` to the dark ink `oklch(16% 0.012 250)` (5.22:1), **or** darken light primary to `oklch(54% 0.11 185)` to keep white text (4.68:1). Default recommendation: dark ink on light primary (preserves brand token exactly); document in theme.css.
- **Input idle border**: beUI Input consumes `bg-border` for its idle border; theme `border` is decorative and fails 3:1. Customize the copied beUI Input locally (beUI source is ours; only Liquid Glass files are untouchable) to use `bg-muted` (5.82:1 light / 5.44:1 dark) or a dedicated `--color-field-border` token ~`oklch(65% 0.016 250)` (3.14:1 light) / dark equivalent. Keep decorative `--color-border` for card dividers/outlines.
- **Input placeholder** uses `text-muted/60`; verify ≥4.5:1 and override `classNames` or local Input source if needed.
- Verify `--color-success`/`--color-warning` tokens once chosen; Alert uses them as text colors.

## transitions.dev integration (web snippets → RN motion rubric)

What transitions.dev ships: 66 transitions (51 free, 15 Pro), installable via `npx transitions-dev add <name>` as self-contained CSS (`:root` custom props + `t-*` classes + `@media (prefers-reduced-motion: reduce)`), a React/CSS cookbook, and agent skills (`npx skills add Jakubantalik/transitions.dev`). The CSS cannot run in React Native (no CSS classes/keyframes on native `View`); re-implementing snippets as Reanimated worklets is the viable transfer, but most needed behaviors already ship in beUI Native — do not duplicate.

Mapping of relevant free transitions to what we adopt:

| transitions.dev recipe | beUI Native equivalent (already included) | Action |
|---|---|---|
| Button press and hover | `Button` spring press (`pressScale`, reduced-motion dim) | Use beUI; no extra code |
| Button loading (label → spinner → check, width locked) | `StatefulButton` (spinner/check icons, width spring, rollout) | Use `StatefulButton` for Generate PDF loading |
| Success check | `StatefulButton` success icon / `Alert` drawn path | Covered |
| Error state shake | `Input` error shake (6/4/2 over 450 ms) + error ring | Covered |
| Tabs sliding | `Tabs` gliding indicator (pill/segment/underline) | Use `Tabs` for template picker |
| Spinner / spinner-to-check | `StatefulButton` Spinner + CheckIcon | Covered |
| Focus ring | RN native focus behavior / Input focus ring | No web focus-ring CSS in RN |
| Toast open/close, Modal open/close, Drawer/sheet, Toggle, Checkbox check, Radio, Number pop-in / spinning counter, Progress bar, Skeleton loader, Floating label, Text states swap, Chip add/remove | `Toast`, `MorphingModal`/`BottomSheet`, `Switch`, `Checkbox`, `Radio`, `Number`, (`Loader`), `Input` | Deferred/rejected with the same beUI decisions; revisit only if a flow needs them |
| Confetti burst, 3D tilt, Like button, etc. | — | Rejected — decorative/no domain |

Motion review rules adopted from transitions.dev (applied when auditing beUI output, not overriding beUI internals):
- Press feedback on press-in (not release), exits faster than entrances, animate only `transform`/`opacity` (plus color) on the UI thread.
- One motion token scale per app (beUI `src/styles/motion.ts` stays the single source; do not mix transitions.dev CSS custom props into native code).
- Every transition respects system Reduce Motion (beUI hooks already do; verify in QA). Web `prefers-reduced-motion` guards are irrelevant on native — RN uses `AccessibilityInfo`.
- Motion frequency gate: daily interactions use platform/beUI defaults; no decorative loops.

Optional Phase 4 "motion audit" uses the transitions.dev recipes/skill as a checklist against the finished flows; no `transitions-dev` files are added to the repo unless we later add a web target.

## Liquid Glass track (web-only — out of native app scope)

Skill prerequisites confirmed: React 19, Tailwind CSS v4, `@/` alias, web DOM, WebGL2, `@ui-sdk/core` + `@ui-sdk/react`, `three` (for controls), shadcn CLI pinned `npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/<item>.json`. Components live in `components/liquid-glass/` byte-for-byte, never edited; imports come from each component's own file (only `GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassSlideToConfirm`, `GlassCard`, `GlassButtonGroup` come from the index).

Decision for this app: **do not install in the React Native app.** Reasons:
- Native RN views cannot run WebGL2 shaders, CSS `backdrop-filter`, Radix/UI SDK DOM components, or `className` Tailwind.
- A WebView wrapper for controls would break native accessibility/keyboard/focus, duplicate the design system, and add a web/WebGL dependency for core form controls — violates the native-fidelity laws and "no internet services for core generation".
- Worksheet HTML is printed via expo-print: glass refraction does not print or belong in a printable worksheet.
- Lacking a web target: no `react-dom` / `react-native-web` / web Metro config / shadcn `components.json` / `@/` alias (tsconfig has none; source root is `src/`).

If a web surface exists later (separate track, needs explicit approval):
- Phase W1: add a web target (separate Vite/Next app or Expo Web with `react-dom` + `react-native-web`), Tailwind v4, shadcn init, `@/*` alias to source, `components.json`; keep native app untouched.
- Phase W2: install only needed items with the pinned CLI, e.g. `GlassTabs` for template selection, `GlassButton` for actions, `GlassInput` for fields, `GlassToaster` for confirmations; never re-implement/edit `components/liquid-glass/*`; follow verb routing, layout rules (40/48 px rows, glass only on controls, plain panels), one `GlassActionButton` per screen, pre-finish checklist from the skill.
- Phase W3: use Teal on Cool CSS tokens for the web surface too; account for WebGL2 fallback behavior built into the kit (no custom fallback); verify contrast and reduced-motion freeze.
- Do not use `GlassCard` for layout panels, `GlassBadge` for multi-word status, or `GlassSlideToConfirm` for primary actions (friction/a11y).

## Test & tooling impact (must pass in bun AND jest)

Existing tests hand-mock `react-native` and rely on host nodes exposing `accessibilityLabel`, `value`, `onChangeText`, `onPress`, `accessibilityState`. New mocks needed in `App.test.tsx` and `WorksheetPreviewPanel.test.tsx`:
- `react-native-reanimated`: `Animated.View`, `Animated.createAnimatedComponent` (identity), `useSharedValue` (`{ value }`), `useAnimatedStyle` (`() => ({})`), `withSpring`/`withTiming`/`withSequence`/`withRepeat`/`cancelAnimation`, `interpolateColor`, `Easing`, `ReduceMotion`; callbacks fire immediately so presence/exit states don't hang timers.
- `react-native-worklets`: `scheduleOnRN`.
- `uniwind`: `useResolveClassNames` returning resolved `{ color, backgroundColor, borderColor, fontSize }`; `useUniwind` returning `{ theme: 'light' }`.
- Extend `react-native` mock: `AccessibilityInfo.announceForAccessibility`, plus any extra host export generated components import.
- Wrapper contract checks: Generate button exposes `accessibilityState` `{busy:true}` while printing and `{busy:false}` after; Letters input exposes `value`/`onChangeText`; `Template: <id>` triggers expose `onPress`/`accessibilityLabel`; content error string remains findable as text child.
- Theme sync test: TS token map vs `src/styles/theme.css` values, including dark tokens.

## Phases

0. **Baseline** — run preflight (`bun test && npm test && bun run lint && bun run build`); record pass counts.
1. **Runtime + theme setup** — install reanimated/worklets/uniwind/tailwindcss; `global.css`; `src/styles/theme.css` with Teal on Cool tokens + contrast overrides; `metro.config.js`; `env.d.ts`; root CSS import; `app.json` automatic theme; test mocks; theme-sync test; optionally load transitions.dev skill docs. Preflight green **before** UI changes.
2. **Add beUI components** — `bunx beui-native add button input tabs card alert animated-badge`; overwrite generated default theme.css with Teal on Cool mapping; local Input idle-border accessibility tweak; review generated `src/components/*`, `src/hooks/*`, `src/primitives/*`, `src/styles/motion.ts`; ensure no stray `package-lock.json`.
3. **Replace wrappers (test after each)** — `app-button.tsx` → Button/StatefulButton; `field.tsx` → Input; `template-picker.tsx` → Tabs; `section.tsx` → Card; `WorksheetPreviewPanel.tsx` → Button back + AnimatedBadge; `App.tsx` → inline Alert errors; delete `pressable-scale.tsx` + `use-reduced-motion.ts`. Optional micro-transition layer: `ConfettiHost` + `confetti()` on PDF success (if approved) and/or `CopyButton` only if a copy affordance is added.
4. **Motion audit (transitions.dev rubric)** — verify press-in feedback, loading→success state, Input shake, Tabs glide, reduced-motion collapse, no duplicate animation; record passing mapping table in this spec.
5. **Device verification** — Expo Go iOS + Android, light + dark, XL text, VoiceOver/TalkBack, keyboard/multiline, Reduce Motion, contrast tokens recheck (light primary label, field border, placeholders, success/warning). Screenshot/record flows.
6. **Close-out** — preflight green; `bunx expo install --check`; update `specs/e02s06-ui-polish.md` design-system notes + verification results; Liquid Glass track logged as deferred web-only (unless separately approved).

## Risks / open questions

- beUI Native tested on Expo SDK 57 / RN 0.86; app is SDK 58 / RN 0.88 — verify Reanimated 4.5 / Worklets 0.10 / Uniwind 1.12 compatibility in Phase 1.
- Uniwind generates `src/uniwind-types.d.ts` on Metro start; `tsc --noEmit` needs it present.
- CLI may invoke npm install (`uniwind`, `tailwindcss`); watch for unwanted `package-lock.json`.
- Teal on Cool's light primary+white and subtle borders fail WCAG as supplied; the two accessibility overrides above must be confirmed or alternative values chosen.
- Supplied theme lacks success/warning/destructive tokens required by beUI Input/Alert; add cool-palette values and verify contrast.
- Tabs horizontal scroll vs wrapping chips at large text size; Input is pill-shaped fixed 44 pt (multiline override needed); StatefulButton swaps label while loading (pass `loadingText={title}`).
- Liquid Glass cannot run natively; any glass UI requires a new web target and extra deps — explicitly out of scope until approved.
- transitions.dev CSS is not portable to RN; only its motion recipes/rubric transfer, mapped to existing beUI Native behavior.

## Implementation record (2026-12-22)

Branch `feat/beui-native-migration` (uncommitted at time of writing).

### Dependencies added

- `react-native-reanimated@4.7.1`, `react-native-worklets@0.13.3` (Expo SDK 58 compatible via `bunx expo install`).
- `uniwind@1.14.1`, `tailwindcss@^4.3.5`.
- `react-native-screens@~4.31.0` (for `confetti` overlay).
- Single lockfile `bun.lock`; no `package-lock.json`. Babel unchanged (Expo preset already handles Worklets).

### Installed beUI Native components

`bunx beui-native add button input tabs card alert animated-badge confetti --no-install` →
`src/components/{button,input,tabs,card,alert,animated-badge,confetti}/`, plus shared `src/hooks/`, `src/primitives/`, `src/styles/motion.ts`. CLI preserved `src/styles/theme.css`.

### Theme (`src/styles/theme.css` + `src/styles/theme-tokens.ts`)

- Teal on Cool translated to Uniwind tokens with `@variant light` / `@variant dark`; native `--font-mono` per platform.
- Light `--color-on-primary` = dark ink `oklch(16% 0.012 250)` (5.22:1; white was 3.71:1); dark unchanged (8.87:1).
- Added `--color-field-border` (light `oklch(60% 0.016 250)` ≈3.83:1 on bg / 3.59:1 on surface; dark `oklch(52% 0.014 250)` ≈3.32:1 / 3.11:1) for 3:1 control boundaries.
- Added `--color-destructive` (light `#b91c1c` 6.29:1; dark `#f87171` 6.61:1), `--color-success` (light `oklch(52% 0.12 155)` 5.05:1; dark `oklch(70% 0.15 155)` 7.29:1), `--color-warning` (light `oklch(50% 0.13 70)` 5.98:1; dark `oklch(78% 0.15 80)` 8.99:1).
- `src/styles/__tests__/theme-sync.test.ts` asserts light/dark CSS declarations equal `themeTokens` (3 tests).
- `src/ui/theme.ts` palette updated to Teal on Cool hex equivalents for remaining screen chrome.

### Local tweaks to copied beUI source (accessibility / layout)

- `src/components/input/input.tsx`: idle border `bg-field-border`, focus border `bg-primary`, focus ring `bg-primary/15`, placeholder `text-muted` (full contrast); multiline support (96 pt box, `rounded-2xl`, top-aligned text, matching ring radius).
- `src/components/button/button.styles.ts`: secondary/outline borders use `border-field-border`.

### Wrapper & screen changes

- `AppButton` → `Button` / `StatefulButton` (`state="loading"`, `loadingText={title}`, busy semantics, `self-stretch`).
- `Field` → `Input` + hint `Text` below (hidden when error set); multiline via local `Input` support.
- `TemplatePicker` → `Tabs` pill + `TabsList` + `TabsTrigger`; keeps `Template: <id>` labels.
- `Section` → `Card variant="muted" size="compact"` + `CardContent` with uppercase muted heading.
- `InlineAlert` (`src/ui/inline-alert.tsx`) → beUI `Alert variant="destructive"` with icon/title/description/close; replaces `Alert.alert` in form and preview (optional `alert`/`onDismissAlert` props on `WorksheetPreviewPanel`).
- Preview back button → `Button variant="ghost" size="md"`; status → `AnimatedBadge status="success"` ("PDF ready to share.").
- `ConfettiHost` at root; `confetti()` after PDF export resolves.
- Deleted `src/ui/pressable-scale.tsx` and `src/ui/use-reduced-motion.ts`.

### Runtime / test config

- `global.css` imports Tailwind, Uniwind, `src/styles/theme.css`; imported from `src/App.tsx`.
- `metro.config.js` uses `withUniwindConfig(config, { cssEntryFile: './global.css', dtsFile: './src/uniwind-types.d.ts' })`.
- `app.json`: `userInterfaceStyle: "automatic"`, `backgroundColor: "#fafcfe"`.
- `tsconfig.json`: `types: ["jest", "node"]`; `src/env.d.ts` declares `*.css`; `src/uniwind-types.d.ts` generated via `bunx uniwind generate-artifacts`.
- Jest maps `\.css$` to `__mocks__/style-mock.js`; real Expo app still bundles 0-byte web CSS file in `expo export` (native uses Uniwind runtime).
- Test mocks added for Reanimated, Worklets `scheduleOnRN`, Uniwind `useResolveClassNames`/`useUniwind`, `AccessibilityInfo.announceForAccessibility`, `Platform.select`, `useWindowDimensions`, `react-native-screens` `FullWindowOverlay`; `press` helpers pass `{ defaultPrevented: false }` for `TabsTrigger`.
- New tests: inline generation-failure alert + dismiss, sharing-unavailable alert, preview alert dismiss, plus 3 theme-sync tests.

### Motion audit (transitions.dev rubric)

| Recipe | Implemented behavior | Result |
|---|---|---|
| Button press-in feedback | beUI `Button` spring press scale; reduced-motion dim | Pass |
| Button loading → success | `StatefulButton` spinner + cascade label, width lock | Pass (loading used for Generate PDF) |
| Success check / status | `AnimatedBadge` roll + drawn check (small/status text) | Pass |
| Error state shake | `Input` error shake + error ring + announcement | Pass |
| Tabs sliding | `Tabs` pill gliding indicator, no overshoot | Pass |
| Focus ring | `Input` focus border + 2 pt primary ring | Pass |
| Confetti success moment | `confetti()` once after PDF export resolves; reduced-motion aware | Pass |
| Reduce Motion | beUI hooks + `ReduceMotion.System`; no custom motion code left | Pass (code); device QA pending |
| Motion token scale | Single `src/styles/motion.ts`; no transitions.dev CSS added | Pass |

### Verification (automated gates)

- `bun test`: 70 pass / 0 fail across 15 files.
- `npm test`: 70 pass / 15 suites.
- `bun run lint`: clean.
- `bun run build` (`tsc --noEmit`): clean.
- `bunx uniwind generate-artifacts --css ./global.css --dts ./src/uniwind-types.d.ts`: succeeds.
- `bunx expo export --platform android --output-dir /tmp/opencode/worksheet-export`: succeeds (1273 modules, 3.1 MB Hermes bytecode bundle).
- `bunx expo install --check`: dependencies up to date.

### Pending Phase 5 device QA (Expo Go, iOS + Android)

1. Light mode locked: system dark appearance does not flip the app to dark; backgrounds, cards, inputs, primary/secondary buttons readable with dark ink on orange primary.
2. XL text size: template tabs scroll/remain tappable; button labels and alert text do not clip; multiline Pairs/Comparisons fields show 96 pt box, top-aligned.
3. VoiceOver / TalkBack: template triggers announce selected state; Generate/Share announce labels and busy/disabled state; InlineAlert title/description/close dismiss reachable; confetti hidden from screen readers.
4. Keyboard: multiline fields scroll above keyboard; focus ring visible.
5. Reduce Motion enabled: button/card/tabs/alerts/confetti/input shake suppressed or static; status badge still announces.
6. PDF flow: Generate shows loading state, then success badge + confetti only on success; failure shows inline destructive alert and can be dismissed; Share unavailable shows inline alert.
7. Contrast spot-check on device: field borders, placeholders, destructive/success/warning text in both modes.

### Liquid Glass

Deferred as a separate web-only track (logged above); not installed in the native app.

### Palette update (2026-12-22) — Prussian Blue / Orange, 60-30-10

Replaces the Teal on Cool token values in `src/styles/theme.css`, `src/styles/theme-tokens.ts`, and `src/ui/theme.ts`; `app.json` `backgroundColor` is now `#ffffff`.

Supplied palette: black `#000000`, prussian blue `#14213d`, orange `#fca311`, alabaster grey `#e5e5e5`, white `#ffffff`.

60-30-10 allocation:
- **Light:** 60% white `#ffffff` canvas (`--color-background`); 30% alabaster `#e5e5e5` surfaces (`--color-surface`) + prussian `#14213d` ink (`--color-foreground`); 10% orange `#fca311` accent (`--color-primary` — primary buttons, selected tab indicator, focus halo).
- **Dark:** 60% prussian `#14213d` canvas (`--color-background`); 30% black `#000000` surfaces (`--color-surface`) + white `#ffffff` / alabaster `#e5e5e5` ink; 10% orange accent.

Derived/semantic tokens (contrast checked):
- Light muted `#5c5f69` (prussian/white mix): 6.4:1 on white, 5.08:1 on alabaster.
- Light borders `#e1e1e2` / `#ccccce`; field border `#777981`: 4.32:1 white, 3.43:1 alabaster.
- Light on-primary `#000000`: 10.39:1 on orange (white text on orange is 2.02:1).
- Light destructive `#b91c1c` (6.47:1 white / 5.14:1 alabaster), success `#166534` (7.13 / 5.66), warning `#92400e` (7.09 / 5.63).
- Dark muted `#e5e5e5`; borders `#3d4252` / `#535662`; field border `#70727a` (3.34:1 prussian, 4.39:1 black).
- Dark destructive `#f87171` (5.77 prussian / 7.59 black), success `#34d399` (8.31 / 10.92), warning `#fbbf24` (9.57 / 12.58).
- Input focus boundary changed locally from `bg-primary` to `bg-foreground` (orange on light surfaces is ~2:1, below the 3:1 non-text requirement); focus halo stays `bg-primary/15`.
- Note: beUI Alert `info` / AnimatedBadge `info`/`loading` variants use `text-primary` on light surfaces (orange ~2:1); the app uses destructive Alert and success badge only. Revisit if info/loading tones are adopted.

Light mode lock (2026-12-22, per follow-up request):
- `app.json`: `userInterfaceStyle: "light"`.
- `src/App.tsx`: `Uniwind.setTheme('light')` at startup so Uniwind tokens and `Appearance` stay light regardless of system setting.
- `src/ui/theme.ts`: `useTheme()` returns the light palette only (`isDark: false`); dark hex mirror removed. Dark tokens remain in `theme.css`/`theme-tokens.ts` only as future-use data (unreachable while the app is locked to light).
