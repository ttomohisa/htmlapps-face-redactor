# Changelog

## 1.2.3 - 2026-12-31

- 強いぼかしで元の顔が見えやすくなる問題を修正しました。大きなマスクほど広い範囲をぼかします。
- 絵文字・画像マスクの下地を塗りつぶし、丸・楕円を選んだときは四隅に関する注意を表示します。画像スタンプの再描画が止まらない問題も修正しました。
- 保存と共有のどちらでも、出力設定と画像全体を確認してから書き出すようにしました。
- 写真の縦横比を保って顔を検出します。ファイルの種類が空でも拡張子から画像を読み込み、編集中の差し替えはアプリ内で確認します。

- Blur each mask separately so increasing the strength keeps details obscured, including on small images. Scale the blur radius for larger masks.
- Put a solid backing behind emoji and image masks, flag exposed oval corners and stop image stamps from continuously repainting.
- Require a fresh whole-image review for both Save and Share. Send the file prepared with the selected output settings.
- Preserve the source aspect ratio for detection, recognize supported image extensions when the MIME type is missing and confirm replacements in the app.

## 1.2.2 - 2026-12-28

- When another image or video cannot be opened, the current source, masks and edit history stay available. Confirm before replacing manual edits.

## 1.2.1 - 2026-12-26

- Refresh status and toast text on language changes without repeating face detection or changing the detected count.
- PCのフッターに版と本体ライセンスを表示。ヘルプ末尾から版、ソースコードの入手先、ライセンス原文をオフラインで確認できるようにしました。
- 公開ビルド情報をコピーするボタンを追加。クリップボードが使えない場合は手動でコピーできます。

## 1.2.0 - 2026-12-09

スマホの下部バーから設定とマスク一覧を開けるようにしました。「一覧」にはマスク件数が表示され、マスクやスタンプを選ぶと画像の上に操作方法が表示されます。読み込めないファイルは選び直せます。

- Reset placement tools on file replacement and offer a retry for undecodable images or videos. Resume automatic detection when a replacement finishes loading during an earlier detection.
- Close the Cloudflare preview through a verified default-branch workflow when a same-repository PR closes.
- On phones, open settings and the mask list from the bottom editing bar in either orientation. Editing a listed mask returns to the preview. Undo and Redo are available under More.

## 1.1.0 - 2026-12-09

顔ぼかしの開始画面と編集画面をBrowser Kittyのデザインに統一しました。スマホでも顔の検出、手動マスクの調整、保存前の確認を行えます。

- Choose, drop or paste a file from the opening screen. The editor groups zoom above the preview, effects below it, and detection and mask review alongside it or below it on a phone.
- Choose **Edit** in the mask list to bring its outline into view. Undo and redo cover deletion from the list, canvas and keyboard.
- Save an original face or region from its explicitly labeled **More** action. Use the header's Save action for the full redacted image.
- Open the question-mark button for bilingual Help, the UTC build time and offline licenses. The informational footer is hidden on phones in both orientations.
- Publish versioned standalone HTML, self-extracting HTML, the full distribution ZIP and SHA-256 checksums from the verified release commit.

## 1.0.3 - 2026-10-10

- Keep Help and Clear above the header and mobile action bar, with background interaction/scroll isolation and keyboard focus confinement.
- Restore visible opener focus after Cancel, Close, Escape and backdrop dismissal while preserving prior inert/scroll state and newer modal ownership.
- Keep the narrow title/version visible; preserve the existing Help scroll shell and local detector assets.
- Bound Save to the viewport with a scrolling review/settings body and reachable title/actions; share modal focus, Escape/Cancel/backdrop dismissal and scroll isolation while retaining the explicit review gate and output options.
- Restore export focus after Save and remove deferred filename selection that could override newer focus.
- Clear the render canvas before drawing the source, preserving unmasked alpha through repeated previews, estimates and saves.

### Earlier changes included in 1.0.3

- Added Enable all masks and enabled/disabled counts in the bilingual mask review pane. Stamps are excluded; counts do not certify complete coverage.
- Made individual checkbox and bulk enabled-state edits undoable in one step, while preserving Redo for no-ops.
- Clear previous-source history and pending gestures when accepting replacement media, and discard stale detector results/errors after replacement or session clear.
- Release a canceled pointer edit without leaving mask-state actions blocked.

- Rebalanced the desktop editing float into a fixed three-column layout.
- Restyled the fully-local indicator as a badge and added a concise app description to the header.
- Removed the duplicate language switch from Help and fixed the desktop More menu stacking order.

- Fixed the canvas floating editor so controls wrap within the available canvas width instead of being clipped, and widened the mask-shape selector.
- Rebuilt the top-left brand area to match the Browser Kitty app pattern with a 38 px app icon, app name, version badge, and compact local-processing subtitle.
- Renamed the prominent privacy label from “端末内処理” to “完全ローカル処理”.
- Fixed the Help & Notes dialog layout so its steps and notices remain vertically stacked on both desktop and mobile.
- Rebuilt the desktop floating editor as a single horizontal toolbar and separated zoom controls to prevent overlap.
- Matched the header language/help controls to the Browser-Kitty reference pattern with a direct language toggle and information icon.
- Added extra mobile end-of-page clearance so the final mask-review card remains fully visible above the fixed action bar, and moved toasts above the bar.
- Added an editable output filename to the save dialog with automatic extension updates when the export format changes.
- Replaced clipped inline info bubbles with viewport-aware tooltips and moved mask padding into the always-available canvas quick controls.
- Simplified the desktop header to Undo / Redo / Help / More / Save and moved mask, stamp, and effect controls into the canvas editing panel.
- Reworked face detection into simple face-size and confidence presets, with numeric/NMS options under Advanced settings.
- Reduced the mobile bottom action bar from six actions to four primary actions, moving Redo / Share / Clear into a compact More menu.
- Focused the right pane on mask review and moved shortcut/privacy reference information into Help instead of the main workspace.
- Consolidated export settings into the save dialog and added a required whole-image review checkbox before saving.
- Added workflow highlighting for Add media → Find faces → Edit → Review & save and refreshed the repository screenshot.
- Reduced the standalone HTML size by storing the embedded ONNX Runtime WASM as gzip-compressed Base64 and unpacking it locally at startup.
- Removed the leftover build/debug banner from the top of the application UI.
- Completed Japanese localization across controls, dialogs, status messages, tooltips, face lists, and mobile actions.
- Reworked the smartphone layout using the htmlapps-template mobile visual language: light cards, compact sticky header, and a bottom editing action bar.
- Added quick face-detection controls with Smallest face presets (12 / 24 / 48 px), confidence presets, and one-tap re-detection.

## 1.0.2 - 2026-10-09

- Add a genuine English screenshot for the app catalog and documentation.

## 1.0.1 - 2026-10-07

- Normalize the header language switch to EN / JA with localized destination tooltips and accessible names.
- Keep Help labels localized and synchronize the three-part app version without changing local-processing behavior.

## 1.0.0

- Fixed self-extract CSP so ONNX Runtime Web can compile WebAssembly while runtime network access remains blocked.
- Made the self-extract loading screen safe for Windows PowerShell 5.1 by removing non-ASCII literals from the PowerShell source.
- Stopped shipping generated `dist/index.html` and `dist/index.self-extract.html` in the source archive; build them locally instead.
- Restored template-compatible self-extract output (`dist/index.self-extract.html`) from the standard build command.
- Kept the self-extract build compatible with older Windows PowerShell by avoiding `Get-FileHash` and `::new()`.
- Replaced the build-time `Get-FileHash` dependency with a .NET SHA-256 implementation for older Windows PowerShell environments.
- Reworked Private Face Redactor as Face Redactor for Browser-Kitty.
- Preserved automatic/local face detection, manual masks, effects, stamps, undo/redo, zoom/pan, sharing and export.
- Rebuilt the UI around the light `htmlapps-template` style.
- Added Japanese/English switching, help/notes, mobile toast feedback and clipboard image paste.
- Added an explicit pre-save missed-face review reminder.

