# BookLend (Expo + Firebase)

BookLend is a React Native/Expo app for managing a book list backed by Firebase Firestore. You can add, edit, delete, borrow, and return books; covers are pulled from random placeholders for quick visuals.

## Features
- Add and edit books (title, author).
- Delete books.
- Borrow/return toggle stored in Firestore.
- Gradient header and card-style list UI.

## Prerequisites
- Node.js and npm
- Expo CLI (auto-installed via `npx expo`)
- Expo Go on a device or an Android/iOS emulator
- Firebase project with Firestore enabled (config lives in `firebase.js`; replace with your own if desired)

## Setup
1) Install deps (includes `expo-linear-gradient`):
```bash
npm install
```
2) (Optional) Swap `firebase.js` config with your project keys.

## Run the app
```bash
npx expo start --tunnel
```
- Scan the QR with Expo Go, or press `a` (Android) / `w` (web).
- If the bundle is stale, reload (`r` twice) or clear cache:
```bash
npx expo start --tunnel -c
```

## Tech stack
- React Native (Expo SDK 54)
- Firebase (Firestore)
- expo-linear-gradient for header background

## Project structure (key files)
- `App.js` – UI + CRUD + borrow/return.
- `firebase.js` – Firebase initialization (Firestore/Auth/Storage exports).
- `app.json` – Expo project settings.

## Notes
- Uses random placeholder covers from `picsum.photos`.
- Ensure Firestore rules permit needed CRUD ops.
- If you see "Unable to resolve expo-linear-gradient", install it with:
```bash
npx expo install expo-linear-gradient
```

