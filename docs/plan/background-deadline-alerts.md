# Future Plan: Background Deadline Alerts & Over-App Popups

> **Status:** Planned (Not yet implemented). This document is a future engineering reference for Lira360's notification, in-app popup, and background deadline alert system.

---

## 1. Goal

Deliver reliable, 100% on-device task deadline alerts and in-app popups—including showing alerts **over other running apps even when Lira360 is closed ("non-live")**—without running a battery-draining background loop.

---

## 2. Architecture Overview (1000-Foot View)

```mermaid
flowchart TD
    TS["TypeScript UI (src/)\nTask Deadline Created / Edited"] -->|"TurboModule Call"| SPEC["NativeNotifications Spec\n(schedule / cancel / permissions)"]
    SPEC -->|"JSI"| MOD["Kotlin: android/modules/notifications/\nNotificationScheduler + AlarmManager"]

    MOD -.->|"App can be closed;\nOS sleeps until exact deadline"| BR["Kotlin: DeadlineReceiver\n(BroadcastReceiver)"]
    BOOT["Kotlin: BootCompletedReceiver\n(Reschedules alarms after reboot)"] -.->|"restores from Room"| MOD

    BR -->|"Option A (Default)"| HU["NotificationManager (IMPORTANCE_HIGH)\nFloating Heads-Up Banner + Done / Snooze"]
    BR -->|"Option B (User enabled Overlay)"| OV["Kotlin OverlayService\nWindowManager (TYPE_APPLICATION_OVERLAY)"]

    HU -->|"Tap body"| ACT["MainActivity.kt (singleTask)\nonNewIntent -> Deep-link Tab"]
    HU -->|"Done / Snooze"| DB["Kotlin: LiraDatabase (Room)"]
    OV -->|"Done / Snooze"| DB

    DASH["DashboardScreen (App Open)"] -->|"confirm / toast"| AP["AlertProvider (useAlert)\nThemed AlertModal & ToastBanner"]
```

---

## 3. Three Delivery Layers

### Layer 1: In-App Alert Popups (App Open)
* **Location:** `src/shared/ui/` (`AlertProvider.tsx`, `AlertModal.tsx`, `ToastBanner.tsx`).
* **Why custom instead of `Alert.alert()`:** Matches Lira360's `ThemeProvider` tokens (`colors.elevated`, `colors.lime`, `colors.border`) in both light and dark modes.
* **Pattern:**
  * Wrap `Root.tsx` in `<AlertProvider>` with a small FIFO queue.
  * Expose `useAlert()` so any screen (`Home`, `Spaces`, `Goals`, `Me`) can trigger themed confirmations (e.g., delete goal, reset profile) or non-blocking toast banners.
  * Needs **zero** Android/Gradle changes (TypeScript only).

### Layer 2: Non-Live Background Scheduling (App Closed)
* **Location:** `android/modules/notifications/` (mirroring `android/modules/storage/`).
* **Why `AlarmManager` instead of a persistent service:** Android Doze mode kills long-running background loops. Scheduling an OS alarm lets the app stay completely closed while Android wakes the receiver at the exact deadline timestamp.
* **Core pieces:**
  1. `AlarmManager.setExactAndAllowWhileIdle(...)` triggered when a task/goal deadline is saved.
  2. `DeadlineReceiver : BroadcastReceiver` to wake up at the deadline.
  3. `BootCompletedReceiver` (`RECEIVE_BOOT_COMPLETED`) to re-read pending deadlines from `LiraDatabase` (Room) and reschedule alarms after a phone reboot.

### Layer 3: Over-Other-Apps Popups (Option A vs. Option B)

#### Option A: Heads-Up Notification Banner (Default — Recommended)
* **Behavior:** Drops a floating banner **over whatever app is currently open** (YouTube, WhatsApp, etc.) with inline **Mark Done** and **Snooze** action buttons.
* **Implementation:**
  * Create a high-priority `NotificationChannel` (`NotificationManager.IMPORTANCE_HIGH`).
  * Optional `setFullScreenIntent(...)` for critical deadlines when the device screen is locked.
  * Tapping the notification opens `MainActivity.kt` (`singleTask` launchMode already configured in `AndroidManifest.xml`), passing the target tab index (`Goals` / `Home`) via `onNewIntent` / initial props.
* **Permissions:**
  * `POST_NOTIFICATIONS` (Android 13+ runtime prompt, requested in context from **Me → Settings**).
  * `SCHEDULE_EXACT_ALARM` (or `USE_EXACT_ALARM` if eligible).

#### Option B: Custom Floating Overlay Card (`SYSTEM_ALERT_WINDOW`)
* **Behavior:** Draws a custom floating Lira360 card directly on top of any other app (similar to chat heads or a floating timer) with **Mark Done**, **Snooze 10m**, and **Dismiss**.
* **Why it must be Kotlin/Native UI:** Android 10+ blocks launching a normal `Activity` from the background, and the React Native JS runtime may not be alive when the app is closed. Therefore, the overlay view must be rendered directly in Kotlin via `WindowManager.addView(...)` with `WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY` inside a short-lived `Service`.
* **Permissions & UX:**
  * Declare `<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />`.
  * Android **never** allows silent granting—provide an optional **"Urgent Focus Popup (Display over other apps)"** toggle in **Me → Settings** that opens `Settings.ACTION_MANAGE_OVERLAY_PERMISSION` if the user opts in, and gracefully falls back to **Option A** if permission is not granted.

---

## 4. Android Manifest & Gradle Considerations

1. **Manifest additions (when implementing):**
   * `POST_NOTIFICATIONS`
   * `SCHEDULE_EXACT_ALARM`
   * `RECEIVE_BOOT_COMPLETED`
   * `SYSTEM_ALERT_WINDOW` (only if Option B is shipped)
2. **Gradle / Kotlin module:**
   * Register `NotificationsPackage()` in `MainApplication.kt` alongside `LocalStorePackage()`.
   * Keep `src/specs/NativeNotifications.ts` as the single Codegen TurboModule boundary.
   * Requires a Gradle build (`:app:assembleDebug`) after adding the Kotlin module.

---

## 5. Recommended Implementation Phases

1. **Phase 1 — In-App `AlertProvider` & `ToastBanner` (TypeScript only):** Immediate UX upgrade with zero native rebuild.
2. **Phase 2 — `android/modules/notifications/` + Option A (Heads-Up + Action Buttons + `BootCompletedReceiver`):** Covers 90% of deadline use cases and passes Play Store review cleanly.
3. **Phase 3 — Option B (`OverlayService` + `SYSTEM_ALERT_WINDOW` toggle in Me → Settings):** Optional power-user mode for persistent floating deadline cards over other apps.
