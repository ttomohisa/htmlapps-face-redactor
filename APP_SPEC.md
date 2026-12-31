# App specification

- **Name:** Face Redactor / 顔ぼかし
- **Version:** 1.2.3
- **Primary artifact:** `dist/index.html`
- **Runtime model:** fully client-side; no application-server upload
- **Network policy:** `connect-src 'none'`
- **Supported input:** JPEG, PNG, WebP, and preview-only video input
- **Supported image export:** JPEG, PNG, WebP
- **Core requirement:** automatic detection must always be presented as fallible; manual masks remain available.

## UX rules

- Light theme only.
- The opening view offers one file picker with drop and paste support. A short guide explains detection, manual editing and review before saving or sharing.
- The editing toolbar sits below the canvas. Zoom and file replacement are above the canvas, and the video timeline stays with the preview.
- Face detection exposes simple face-size and confidence presets first; numeric/NMS controls remain under Advanced settings.
- Detection settings and mask review share the right column on desktop and open as bottom sheets on phones.
- Edit in the mask list brings the selected outline into view. Deletion from the list, canvas and Delete key participates in Undo and Redo. Each row discloses its explicitly labeled original-image crop under More.
- Mobile editing surface is shown before secondary settings, with bottom-bar actions for Mask, Stamp, Settings, Masks and More. More contains Undo, Redo, Share and Clear. The list badge counts non-stamp masks. Placement instructions replace file metadata while a mobile placement tool is active.
- Japanese/English switch is available without reloading.
- Destructive clear action requires confirmation.
- Save and Share both require an explicit whole-image review acknowledgement each time.
- Status feedback is visible as a toast on small screens.

## Header normalization (1.0.1)

- The language button shows EN in Japanese and JA in English. Its title and accessible name describe the destination in the current UI language.
- The circled question mark opens Help with a localized accessible name. About this app shows the version, license and UTC build time, with expandable sections for the app license and third-party licenses. The desktop footer shows the version with a leading v. Hide the footer on narrow screens and when a phone is held in landscape. About this app is available in both orientations.

## Responsive Help, Clear, Replace, Save and Share overlays

Help and Clear session sit above the header and mobile actions, isolate the background with its prior inert and scroll-lock states restored afterward, confine Tab/Shift+Tab, and dismiss on Escape or a direct backdrop press. Help returns to its trigger; Clear returns to the current visible More trigger when its closed-menu item cannot receive focus. Newer modal ownership suppresses stale focus return. Confirming Clear returns focus to the initial file picker.

Save and Share use the same focus, background-isolation and dismissal lifecycle. Save returns focus to the visible export trigger and Share returns to the current More trigger. The title and actions stay outside a viewport-bounded scrolling body so review and output settings remain reachable at high zoom. The explicit whole-image acknowledgement and filename, format, quality and scale controls are preserved.

Each render starts from a cleared canvas before the source and masks are redrawn. Repeated previews, size estimates and exports preserve unmasked source transparency without accumulating old mask paint.

## Shared local-processing wording

The Japanese label 完全ローカル処理 uses the English text Fully local processing. Preserve the existing responsive visibility, functional bottom controls, and Help behavior. Detailed privacy/network explanations are unchanged.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.2.1 — Interaction requirements

Refresh status and toast text on language changes without repeating face detection or changing the detected count.

## v1.2.2 — Interaction requirements

When another image or video cannot be opened, the current source, masks and edit history stay available. Confirm before replacing manual edits.

## v1.2.3 — Redaction and output review

- Fit the source to the 640 × 640 YuNet input without stretching it. Keep the origin at top left and map both boxes and landmarks back to source pixels.
- Clip mask bounds to the source image. Blur an independent crop and replace the selected pixels. The blur radius increases with the shorter side of masks larger than 100 px. Preserve transparency outside the mask.
- Cover the full rectangle behind emoji and image masks with the fill colour, including when no image is available. Stamps are annotations. Keep rectangles as the default and flag exposed corners when the user selects an oval.
- Use the same filename, format, quality, scale and whole-image review dialog for Save and Share. Only the latest successfully encoded file may be accepted. A redraw invalidates the review. Trigger Web Share directly from the confirmation click.
- If the input MIME type is empty, try JPEG, PNG and WebP extensions and verify that the browser can decode the image. Confirm replacements in the app with focus on Cancel. On dismissal, release only the candidate media and return focus to Change file.
