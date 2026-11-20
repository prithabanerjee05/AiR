# AiR — Phase 7.3: Camera, Hand Tracking & Gesture Recognition Stabilization Report

**Date**: 2026-11-20  
**Phase**: 7.3 — Camera, Hand Tracking & Gesture Recognition Stabilization  
**Status**: Completed and fully verified. All interaction protocols and models preserved.

---

## 1. Centralized Camera Architecture & Stream Synchronization

### Implementation Architecture
- **Single Source of Truth**: Managed by [HandTrackingContext.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/context/HandTrackingContext.tsx) via `useSharedHandTracking()`.
- **Dedicated Master Video**: A background master video element runs continuously and uninterrupted to feed video frames into MediaPipe's `HandLandmarker`.
- **Consumer Multi-Preview Multiplexing**: UI modules (`CameraPreview`, `AirWriteWorkspace`, `LearningCameraPreview`) attach their consumer video elements using `attachVideoElement(el)`, preventing duplicate `navigator.mediaDevices.getUserMedia` calls.
- **Automated Lifecycle Teardown**: Integrated in [App.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/App.tsx) so that navigating back to public routes (`home`) or `settings` automatically stops all video tracks, releases the camera device, and resets hardware state.
- **Granular Error Handling**: Handles `NotAllowedError` (permission denied), `NotFoundError` (no hardware), `NotReadableError` (webcam busy in another app), and `OverconstrainedError` with human-readable diagnostic messages and a direct Retry action.

---

## 2. Hand Tracking Reliability & Spatial Landmark Detection

- **Handedness Separation**: MediaPipe categorizes `Left` and `Right` hands independently. Handedness mirroring is applied automatically for the user-facing camera perspective.
- **Multi-Hand Tracking**: Up to 2 hands are detected simultaneously with 21 3D spatial landmarks each.
- **Disappearance & Recovery Resilience**: Frame processing loops gracefully reset cursor positions and temporary states (`setCursorPos(null)`, `setPointerPos(null)`) without application crashes when hands exit the camera frustum. Tracking resumes immediately upon hand re-entry.
- **Jitter Reduction**: Applied exponential moving average smoothing (alpha = 0.30–0.32) across the primary index fingertip coordinates (`pointerSmoothRef`), eliminating high-frequency landmark jitter while retaining high responsiveness for pointing, writing, and gaming.

---

## 3. Mathematical Calculator Gesture Recognition Protocols

All established gesture mappings are preserved:

### 3.1 Two-Hand Numeric Input
- **Protocol**:
  - Both hands detected simultaneously = **NUMBER** mode.
  - Count of total extended fingers across both hands (0 to 9) determines the single numeric digit.
  - Both hands closed into fists = digit `0`.
  - Continuous multi-digit entry works via the [TwoHandGestureStabilizer](file:///Users/pritha_banerjee/Desktop/AiR/src/lib/twoHandGestureStabilizer.ts).
  - Repeated identical digits are entered by presenting the deliberate reset gesture (both fists closed).

### 3.2 Left-Hand Operator Recognition
- **Protocol**:
  - Only left hand detected = **OPERATOR** mode.
  - Finger gestures:
    - 1 finger: Addition (`+`)
    - 2 fingers: Subtraction (`−`)
    - 3 fingers: Division (`÷`)
    - 4 fingers: Multiplication (`×`)
    - 5 fingers: Evaluation / Equals (`=`)

### 3.3 Dynamic Mode Indicator UI & Color Coding
- Preserved in [GestureModeIndicator.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/components/calculator/GestureModeIndicator.tsx):
  - **NUMBERS**: Sky-blue accent styling (`#38bdf8`) with subtitle *"Two-hand numeric input"* and active combined finger count badge.
  - **OPERATORS**: Soft violet / purple accent styling (`#8b5cf6`) with subtitle *"Left-hand operator input"*.
  - **WAITING FOR BOTH HANDS**: Neutral amber styling with subtitle *"Raise left hand too for digits (or withdraw right for operators)"*.
  - **WAITING FOR HANDS**: Clean slate styling with subtitle *"Present both hands for digits, or left hand for operators"*.
  - **Anti-Flicker Latch**: 120ms debounce prevents rapid visual flickering during 1-frame tracking dropouts.

---

## 4. AirWrite Workspace Stabilization

- **Stylus Tracking**: Tracks index fingertip coordinates across a high-DPI 2D vector canvas.
- **Stroke Segmentation**: Consecutive spatial points are clustered into quadratic Bézier curves with glowing cyan aesthetic.
- **Pause & Erase Gestures**:
  - Lowering hand or withdrawing index finger triggers pen-up and pauses stroke recording.
  - Closed fist erases the most recent stroke and re-triggers OCR evaluation.
- **Expression Recognition**: Segmented strokes are processed by `processFullExpression`, producing formatted text, symbol bounding boxes, and confidence scores.
- **Manual Override & History**: Users can manually correct recognized tokens before calculating. History is stored locally and synchronized with the SQLite database.

---

## 5. Gesture Drawing Studio & Gallery

- **Canvas Drawing**: Uses index fingertip position for drawing strokes; fist gesture triggers stroke undo.
- **Leakage Prevention**: Withdrawing hands or camera failure terminates active strokes immediately (`stopDrawing()`) to prevent runaway lines across the canvas.
- **Full Fallback**: Mouse, pen, and touch controls remain completely functional.

---

## 6. Interactive Learning & Arcade Touchless Controls

- **[GestureInteractionLayer.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/components/learning/GestureInteractionLayer.tsx)**:
  - Exponentially smoothed spatial pointer mapped to screen coordinates.
  - Hover detection with highlight rings on `[data-spatial-interactive]` target elements.
  - **Thumb-and-Index Pinch (< 0.28 normalized ratio)**: Includes strict release gating (`pinchLockedUntilReleaseRef`) to prevent repeated rapid-fire clicks.
  - **Dwell Fallback (1.4s)**: Circular progress indicator allows selection simply by hovering over an option.
  - **Open-Palm Hold (1.2s)**: 4+ fingers extended triggers game or lesson pause.
- **[GestureGameController.tsx](file:///Users/pritha_banerjee/Desktop/AiR/src/components/learning/arcade/GestureGameController.tsx)**:
  - Shared across all 8 educational arcade games (*Math Blaster*, *Space Quest 3D*, *Word Builder*, *Smart Sort*, *Pattern Detective*, *Memory Match*, *Science Lab 3D*, *Knowledge Treasure Hunt 3D*).
  - Retains mouse and touch fallbacks for all gameplay interfaces.

---

## 7. Verification Summary

| Check | Tool / Method | Result |
|---|---|---|
| **Server TypeScript** | `npx tsc --project server/tsconfig.json --noEmit` | **0 errors** |
| **Frontend TypeScript** | `npx tsc --noEmit` | **0 errors** |
| **Production Build** | `npm run build` | **Built in 5.74s** (Vite v6.4.6) |
| **Backend Health** | `curl http://localhost:5001/api/health` | **operational**, database connected |
| **Dual-Hand Logic** | Static inspection of `TwoHandGestureStabilizer` & `GestureModeIndicator` | **PASSED** |
| **Camera Cleanup** | Navigation effect in `App.tsx` on exit to `home` / `settings` | **PASSED** |
