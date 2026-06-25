# FormFit

A real-time AI-powered exercise form analysis application built with React Native and Expo. FormFit uses on-device pose detection to analyze movement mechanics during workouts and provides instant feedback to help users train with correct form.

---

## Overview

FormFit runs MediaPipe pose landmark detection entirely on-device, requiring no internet connection during workouts. The app tracks joint angles frame-by-frame through the camera feed and compares them against exercise-specific thresholds to detect form errors in real time.

---

## Features

- Live pose detection via camera using MediaPipe
- Real-time joint angle calculation and form scoring
- Exercise-specific analysis logic (squat, deadlift, etc.)
- Visual skeleton overlay rendered with React Native Skia
- Rep counting with phase detection
- Session stats tracking with AsyncStorage
- Dark UI with fluid animations via Reanimated

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 55) |
| Navigation | Expo Router (file-based) |
| Pose Detection | MediaPipe via `@raznak/react-native-mediapipe` |
| Camera | React Native Vision Camera v5 |
| Graphics | Shopify React Native Skia |
| Animations | React Native Reanimated 4 |
| Storage | AsyncStorage |
| Language | TypeScript |

---

## Prerequisites

- Node.js 18+
- Expo CLI
- Android Studio (for Android) or Xcode (for iOS)
- A physical device is strongly recommended — the camera and pose model do not run in simulators

---

## Getting Started

**1. Clone the repository**

```bash
git clone https://github.com/oguzgucuk/FormFit.git
cd FormFit
```

**2. Install dependencies**

```bash
npm install
```

**3. Run a development build**

The app uses native modules (camera, MediaPipe) that require a dev build — Expo Go will not work.

```bash
# Android
npx expo run:android

# iOS
npx expo run:ios
```

To start the Metro bundler only (after a build is already installed on the device):

```bash
npx expo start
```

---

## Project Structure

```
src/
├── app/              # Expo Router screens and layouts
├── components/       # Shared UI components (PoseOverlay, FeedbackBar, etc.)
├── constants/        # Design tokens (colors, spacing, typography)
├── context/          # React context providers (StatsContext)
├── data/             # Exercise definitions and configuration
├── features/         # Feature-scoped screen logic
│   └── exercise/     # Camera + analysis screen
├── hooks/            # Custom hooks (useExerciseAnalysis, useStats)
├── types/            # TypeScript type definitions
└── utils/            # Pure utility functions
```

---

## Permissions

The app requires the following permissions, declared in `app.json`:

- **Camera** — for live pose detection
- **Microphone** — declared as a dependency of the camera plugin (not actively used)

---

## Building for Production

This project is configured with EAS Build.

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure your account
eas login

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

---

## License

MIT
