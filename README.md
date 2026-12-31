# Face Redactor

[![Build standalone HTML](https://github.com/ttomohisa/htmlapps-face-redactor/actions/workflows/build-standalone.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-face-redactor/actions/workflows/build-standalone.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-face-redactor/face-redactor.html)

[日本語版 README](README.ja.md)

A privacy-focused, single-HTML app for detecting and hiding faces in images directly in the browser. Pixelation, blur, solid fill, eye bars, emoji, custom images, and manual masks are all processed locally on your device.

## 🚀 Live demo

### [Open Face Redactor on GitHub Pages](https://ttomohisa.github.io/htmlapps-face-redactor/face-redactor.html)

GitHub Pages delivers the initial HTML. After it loads, face detection, masking, editing, and image export run locally in the browser. Images you select are not uploaded by the app.

[![Face Redactor screenshot](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-face-redactor/face-redactor.html)

## Features

- **Detect faces locally** — YuNet runs through ONNX Runtime Web without sending the selected image to a server.
- **Handle small and distant faces** — Switch the minimum face size between 12 / 24 / 48 px and tune detection confidence when needed.
- **Fix misses manually** — Draw, move, resize, enable/disable, and delete masks for faces or any other area you want to hide.
- **Choose how identities are hidden** — Pixelation, blur, solid fill, eye bars, emoji, and custom-image overlays are available.
- **Add lightweight annotations** — Place emoji, text, or image stamps, with undo and redo while editing.
- **Export without leaving the browser** — Save JPEG / PNG / WebP, adjust quality and scale, review the output file size, or share on supported devices.
- **Mobile-friendly editing** — Touch controls, zoom/pan, a compact sticky header, and a bottom action bar keep the main actions reachable on phones.
- **Single-HTML and privacy-focused** — ONNX Runtime Web and the YuNet model are embedded, and runtime network access is blocked with Content Security Policy.

> Face detection is not perfect. Always review the entire image before exporting and add manual masks when something was missed.

## Quick start

### Use the web demo

Just [open the demo](https://ttomohisa.github.io/htmlapps-face-redactor/face-redactor.html). No installation or account is required.

### Use the download file

1. Download the regular or self-extracting HTML from the assets on the [latest release](https://github.com/ttomohisa/htmlapps-face-redactor/releases/latest).
2. Open it in a current Chromium-based browser, Firefox, or Safari.
3. Add an image and start editing. A local web server is not required for the downloaded HTML file.

### Build the standalone files

1. Download or clone this repository.
2. On Windows, run `build-standalone.bat`.
3. Open `dist/index.html`.
4. For the smaller portable wrapper, use `dist/index.self-extract.html`.

Python, Node.js, and a local web server are not required. The build uses Windows PowerShell.

A normal build creates:

```text
dist/
├─ index.html
├─ index.self-extract.html
├─ self-extract-manifest.json
└─ .nojekyll
```

## Usage

1. Add an image with the file picker, drag and drop, or clipboard paste.
2. By default, faces are detected when an image opens. To detect again on a phone, open **Settings** in the bottom bar. Choose **Face size** and **Detection confidence**, then run **Find faces**. Start with Standard for both.
3. For small or distant faces, try **Small faces (12 px)**. Use **More faces** when you want more candidates.
4. For anything the detector missed, choose **Add Mask** below the preview (or **Mask** in the phone action bar), then drag over the image.
5. In the panel below the preview, choose pixelation, blur, fill, or another effect and adjust the visible controls.
6. Compare the **Faces & masks** list with the whole image to check for missed faces. The list appears on the right on desktop. On phones, tap **Masks** in the bottom bar to open the list. Its badge counts detected and manual masks, including disabled masks. Stamps are excluded.
7. Choose **Save image** (**Save** on phones) or **More → Share** on supported devices. Set the output filename, format (JPEG / PNG / WebP), quality and image size.
8. Check **I reviewed the whole image**, then press **Save** or **Share**. Each new export requires a fresh review.

### Choosing an effect

- For full coverage of a face or text, use **Solid fill** with **Rectangle**. An oval leaves the corners exposed. An eye bar covers only the area around the eyes.
- At the same strength, blur covers a wider area on larger masks. Check the result carefully because people may still be identifiable after blur or pixelation.
- Emoji and custom image masks have a solid background that covers transparent areas. Use **Add Stamp** for decoration.

### Smallest face

The **Smallest face** setting controls how small a face can be before the detector ignores it.

| Preset | Value | Best for |
| --- | ---: | --- |
| Small faces | 12 px | Group photos, crowds, distant faces |
| Standard | 24 px | Most photos |
| Large faces only | 48 px | Close-up portraits and faster detection |

A smaller value can find more distant faces, but may also increase processing time and false positives.

### Manual masks

Use **Add Mask** whenever automatic detection misses a face or when you want to hide something other than a face. Drag on the image to create a mask, then move or resize it directly on the canvas. Choose **Edit** in the mask list to bring its blue outline into view. Individual masks can be enabled, disabled, or deleted. Use **Undo** to restore a deleted mask.

To save the original face or manually marked region, open **More** on its row and choose **Save original unredacted face** or **Save original unredacted region**. To save the full redacted image, use the save button in the header.

**Enable all masks** restores every disabled non-stamp mask in one action. The review pane shows enabled and disabled counts. Individual checkbox changes and Enable all masks can be undone and redone; stamps are not changed. Counts describe mask state, not whether every face or identifying detail is covered. Always review the whole image.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `D` | Detect faces again |
| `M` | Toggle manual-mask mode |
| `Delete` | Delete the selected mask |
| `Space` | Play / pause video preview |

## Development and build layout

```text
.
├─ face-redactor.html               # Checked-in standalone app
├─ src/index.template.html          # Application source template
├─ assets/screenshot-en.png            # README screenshot
├─ app.config.json                  # App metadata and build settings
├─ dependencies.json                # External build dependencies (currently none)
├─ build-standalone.bat             # Windows build entry point
├─ build-standalone.ps1             # Standalone HTML builder
├─ scripts/
│  ├─ build-self-extract.ps1        # Self-extracting HTML builder
│  ├─ verify-self-extract.ps1       # Self-extract verification
│  └─ check-repository.ps1          # Repository/build validation
├─ dist/                            # Generated build output
└─ .github/workflows/
   └─ build-standalone.yml          # CI build validation
```

After editing `src/index.template.html`, rebuild and copy `dist/index.html` to `face-redactor.html`. Open **Help & notes** → **About this app** to see the UTC build time and read the licenses offline.

### Build

Run:

```bat
build-standalone.bat
```

or from PowerShell:

```powershell
.\build-standalone.ps1
```

To build only `dist/index.html` and skip the self-extracting version:

```powershell
.\build-standalone.ps1 -SkipSelfExtract
```

ONNX Runtime Web and the YuNet model are already embedded in the source HTML. The ONNX Runtime WASM payload is stored as gzip-compressed Base64 and decompressed locally at startup with the browser `DecompressionStream` API.

### Releases

Increase the version in `app.config.json`, add its release notes under the matching version in `CHANGELOG.md`, and merge into `main`. After verification, the build workflow tags the merged commit as `v<version>` and publishes both HTML variants, the distribution ZIP and `SHA256SUMS.txt` on GitHub Releases. Changes with the same version run the normal build. To resume interrupted publication, rerun the failed jobs from the original **Build standalone HTML** workflow run.

## Privacy and runtime network protection

The app is designed to keep selected media on the device.

- Selected images and videos are not uploaded by the app.
- ONNX Runtime Web and the YuNet face-detection model are embedded in the HTML.
- Content Security Policy includes `connect-src 'none'`, blocking runtime network connections.
- `wasm-unsafe-eval` / `unsafe-eval` are allowed only so ONNX Runtime Web can compile and execute its embedded WebAssembly backend; they do not allow network access.
- The self-extracting version restores the compressed app locally with the browser `DecompressionStream` API.

When hosted on a website, the browser still downloads the initial HTML. After that, selected media stays local unless you explicitly invoke a browser sharing feature.

## Limitations

- Face detection can miss faces or produce false positives, so manual review is required.
- Very small, occluded, blurred, rotated, or unusual-angle faces can be harder to detect.
- Lowering the smallest-face size can increase processing time and false positives.
- Video files can be loaded and previewed, but redacted video export is not available in the current version.
- Large images can consume substantial device memory and take longer on lower-powered devices.
- Web Share API availability depends on the browser and operating system.
- `index.self-extract.html` requires `DecompressionStream` support.

## Dependencies

| Library / model | Version | License | Purpose |
| --- | ---: | --- | --- |
| ONNX Runtime Web | 1.27.0 | MIT | Local neural-network inference in the browser |
| YuNet face detection model | OpenCV Zoo | MIT | Face detection |

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party license details.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. When reporting a bug, include reproduction steps and browser/device information when possible.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).


## Mask review regression tests

Run `node --test tests/mask-review.test.cjs` with Node.js 20 or later. These tests execute the actual application handlers with minimal DOM/canvas adapters and do not initialize the embedded detector.

For real synthetic preview and decoded-PNG checks, install `@napi-rs/canvas` in a separate test-tools directory and set `FACE_REDACTOR_CANVAS` to its resolved module path before running the same command. Without that optional test-only module, the PNG test is explicitly skipped. Set `FACE_REDACTOR_HTML` to test `face-redactor.html`, `dist/index.html`, or `dist/index.self-extract.html`; the test unpacks the latter. No runtime dependency is added to the app.

After building the HTML, run `node scripts/mobile-label.browser.cjs` with Playwright and Chromium installed. The browser checks exercise the editor, sample blur and overlay pixels, and decode a PNG sent to a local Web Share stub. Model accuracy, complete coverage and the operating system’s share sheet still require manual verification.

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard. Review the separate credits and licenses for bundled software or assets.

## v1.2.1

Refresh status and toast text on language changes without repeating face detection or changing the detected count.

## v1.2.2

When another image or video cannot be opened, the current source, masks and edit history stay available. Confirm before replacing manual edits.

## v1.2.3

Face detection preserves the photo's aspect ratio. This version improves blur and review before sharing. If a file has no MIME type, the app tries to decode images with a `.jpg`, `.jpeg`, `.png` or `.webp` extension. File replacement uses an in-app confirmation.
