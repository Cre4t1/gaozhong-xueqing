# AGENTS.md

Repository guidance for developers and AI coding assistants working on `gaozhong-xueqing` (Android app `com.gaozhong.xueqing`).

> If a gitignored `LOCAL_ENV.md` exists in the repository root on the developer's machine, read it first for local shell/SDK/CLI path hints.

---

## 1. Project Overview
- **Current Version**: `v1.4.2` (`versionCode 7`)
- **Stack**: Vite + TypeScript + Tailwind CSS + Capacitor Android + native Java plugins + offline-bundled KaTeX.
- **Built-in Curriculum**: All **9 Jiangsu 2026 New Gaokao subjects** offline (`49` textbooks, `457` knowledge points, `915` structured `solvingMethods`). Never break existing knowledge point IDs.
- **Design Tone**: Single bright `日光琉璃` theme (Material 3 Expressive × translucent glass).

---

## 2. Target User & Strict Anti-Requirements (NEVER violate)
The primary user is a high-school student's parent (**"懒人家长"**, assumed not to remember high-school subjects). Minimize taps and cognitive load. Never reintroduce:
1. Built-in question bank or phone quiz practice.
2. Subjective mastery self-rating buttons (`已掌握 / 模糊 / 不会`).
3. Mistake-reason tags (`计算粗心 / 概念不清`).
4. Dark mode (single bright `日光琉璃` theme only).
5. Keyword search boxes (in KP picker or mistake cabinet) or monthly/weekly archive folder trees.
6. Print layout sliders or column toggles (keep 1-tap A4 export).
7. Backend server, user accounts, or extra cloud vendor APIs — the app is offline-first and relies on **only one** user-configured OpenAI-compatible multimodal LLM API key stored locally on device; KaTeX stays 100% offline bundled.
8. Changes that alter or remove the Settings page DeepSeek preset (`deepseek-flash`).

Avoid adding extra confirmation dialogs or fiddly parent steps (for example, do not add a manual extra verification step button to recognized answers).

---

## 3. Repository Map
- **Frontend entry & state**:
  - `src/main.ts` — app bootstrap, global style setup, and `window.__handleHardwareBack` layer unwinding.
  - `src/app/state.ts` — central in-memory app state, selectors, and capture/queue types.
  - `src/db/storage.ts` — IndexedDB persistence (with a dedicated image store loaded on demand) and sanitized ZIP backup/restore (strips plaintext `apiKey` on export, preserves existing local `apiKey` when importing an empty key, validates before atomic replacement).
  - `src/utils/latex.ts` — `renderMixedLatex` and `renderAnswerKey` (separates `答案` vs `思路`, groups multi-part `(1)(2)(3)` answers).
  - `src/utils/sanitize.ts` — safe image DataURL / CSS color validators.
  - `src/utils/imageEnhance.ts` — offline canvas image compression and scan bleaching.
- **Services**:
  - `src/services/llm.ts` — multi-question & single-question multimodal recognition, truncation salvage, anti-hallucination prompt rules (merge multi-part big questions; flag missing signs/premises instead of fabricating proofs), and batch cross-subject KP matching.
  - `src/services/paperBuilder.ts` — KP-diversity-first paper builder (`MAX_PER_PRIMARY_KP = 2`, replacement avoids KPs already on the current paper).
  - `src/services/printExport.ts` — paginated 288-DPI A4 HTML generator for native PDF export and Web print fallback.
- **UI Modules**:
  - `src/ui/sheet.ts`, `src/ui/diagramEditor.ts`
  - `src/ui/tabs/{dashboard,graph,capture,paper}.ts`
  - `src/ui/sheets/{kpSheets,mistakeSheets,printPreview,settingsSheets}.ts`
- **Built-in Curriculum Data**:
  - `src/data/` — 9 subject textbook/KP/method definitions.
- **Android Native Code** (`android/app/src/main/java/com/gaozhong/xueqing/`):
  - `MainActivity.java` — plugin registration + `OnBackPressedCallback` → `window.__handleHardwareBack`.
  - `InstantCameraActivity.java` — CameraX fullscreen viewfinder with persistent `划框单题 / 整页全拍` toggle, unobstructed default preview, freehand swipe-to-box down to 1–2 lines, edge/corner fine-tuning, redraw outside box, zoom stops/pinch, tap-to-focus, torch, and `2400×1800` preferred capture.
  - `FastCapturePlugin.java` — off-UI-thread EXIF rotation, viewport crop mapping, downsampling, Base64 encoding, and persisted system-camera fallback path.
  - `NativePrintPlugin.java` — 288-DPI (`3×`, `2382×3369`) opaque offscreen WebView → `PdfDocument` multi-page A4 PDF share, plus system `PrintManager` fallback.
  - `ShareFilePlugin.java` — ZIP backup sharing and old temp backup cleanup.
- **Android Security & Build Config**:
  - `android/app/src/main/AndroidManifest.xml` (`usesCleartextTraffic="false"`, `allowBackup="false"`).
  - `android/app/src/main/res/xml/file_paths.xml` (preserve `camera_pictures`, `backups`, `exports`).
  - `android/app/proguard-rules.pro` (keep native Capacitor plugins and CameraX classes).

---

## 4. Development, Testing & Release Workflow
1. **Local Verification Sequence**:
   - Typecheck: `tsc --noEmit`
   - Web build: `npm run build`
   - Sync Android assets: `npx cap sync android`
   - Android build: run Gradle `assembleDebug assembleRelease --no-daemon`
2. **Test APK Naming & Signing**:
   - Copy the Debug-signed APK to the repo root as `gaozhong-xueqing-vX.Y.Z.apk` (never `-debug.apk`). Keep Debug signing for seamless overwrite installs during testing, while always verifying `assembleRelease` (R8) succeeds cleanly.
3. **Commit & Release Gate**:
   - **NEVER commit, tag, push, or publish a GitHub Release until the user explicitly confirms after real-device testing.**
4. **Publishing a Release**:
   - Update `README.md` if user-facing behavior or APK version filename changed.
   - Remove stale local `gaozhong-xueqing-v*.apk` files from earlier versions.
   - Stage only the intended tracked files, commit cleanly, create an annotated `vX.Y.Z` tag, and push `main` + tag.
   - Write UTF-8 release notes to a temporary file outside tracked files and pass `--notes-file` when creating the GitHub Release; verify the uploaded APK asset shows `state: "uploaded"` and the rendered markdown body is clean.
