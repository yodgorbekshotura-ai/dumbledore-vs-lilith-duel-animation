# Magic Castle: Android widget and wallpaper

A free, offline app for one person's phone. It gives the home screen the
control-panel look from a launcher ad, without ads, accounts or a subscription.
Approved in chat on 2026-12-28.
The same day the look changed on request: photo-real fantasy scenes and jewel colours in place
of drawn art and white, plus a live wallpaper with embers and touch sparks.

## What it does

- One resizable home screen widget (4 columns, about 5-6 rows): round buttons,
  wide pills, a castle banner with the clock.
- The owner can add gallery pictures, each with a chosen sound, and remove them again.
- Every picture has its own sound when touched; an on/off button, and quiet on silent or vibrate.
- A live wallpaper with twelve scenes, or any of them as a still picture.
- Direct: flashlight, volume up/down, silent mode (after a one-time permission).
- Opens a screen: airplane mode, Bluetooth, mobile data, alarms, calculator, contacts.

## Limits

- Android 8 (API 26) and up. No internet permission.
- No film logo, stills or lettering. Picture sources are in `winter-castle-app/PICTURES.md`.
- Ordinary apps can't switch airplane mode or mobile data, so those buttons open
  settings. Labels never claim an on/off state the app can't read.
- It doesn't replace the swipe-down panel.

## Approaches

1. Native Java app with no libraries (picked): small, works offline, real widget.
2. Theme pack for a launcher such as KWGT: needs another app, paid for imports.
3. Web page on the home screen: can't be a widget or reach the flashlight.

## Plan

- [x] Pictures in `res/drawable-nodpi`; `MagicScene` moves them for `MagicView` and `MagicWallpaper`.
- [x] `CastleWidget` (layout, volume), `OpenActivity` (opens screens with
      fallbacks, silent mode), `TorchService` (keeps the light on), `MainActivity`.
- [x] Robolectric tests: every button is wired, fallbacks, silent mode with and
      without permission, torch on/off, no-flash phones, small and large sizes.
- [x] Signed APK, checked with `apksigner`.
