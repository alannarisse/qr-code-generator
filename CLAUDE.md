# QR Code Generator

An Expo React Native app that generates QR codes from URLs and allows users to download them. Works on iOS, Android, and web.

## Tech Stack

- Expo SDK 54
- React Native with TypeScript
- react-native-qrcode-svg for QR generation
- expo-file-system for temporary file storage
- expo-sharing for native sharing/download

## Project Structure

- `App.tsx` - Main application component containing all UI and logic

## Features

- URL input with validation
  - Requires http:// or https:// prefix
  - Shows error if field is empty or URL is invalid
  - Red asterisk indicates required field
- Optional file name field
  - Sanitizes input: removes special characters, converts spaces to dashes
  - Defaults to "qrcode" if not provided
- QR code generation from valid URLs
- Download functionality:
  - Web: Direct file download
  - Mobile: Native share sheet for saving/sharing

## Commands

```bash
npm run web      # Run in browser
npm run ios      # Run on iOS simulator
npm run android  # Run on Android emulator
```
